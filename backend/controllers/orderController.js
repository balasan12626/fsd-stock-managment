/**
 * Order Management Controller — full lifecycle
 * Placed → Confirmed → Processing → Packed → Shipped → Delivered | Cancelled
 */
const { dynamoDB } = require('../config/awsConfig');
const { PutCommand, GetCommand, UpdateCommand, ScanCommand } = require('@aws-sdk/lib-dynamodb');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');
const { success, error } = require('../utils/response');
const { deductStock, restoreStock } = require('../services/inventoryService');
const emailService = require('../services/emailService');
const { generateInvoicePdf } = require('../services/invoiceService');
const { createNotification } = require('../services/notificationService');
const { createAuditLog } = require('../services/auditService');

const VALID_STATUSES = ['Placed', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
const CANCELLABLE_STATUSES = ['Placed', 'Confirmed', 'Processing'];

// ─── Create Order ────────────────────────────────────────────────────────────

const createOrder = async (req, res) => {
    try {
        const { items, paymentMethod, shippingAddress } = req.body;
        const customer = req.user;

        if (!items || items.length === 0) {
            return error(res, 'No items in order.', 400);
        }

        const orderId = `ORD-${Date.now()}-${uuidv4().slice(0, 4).toUpperCase()}`;

        // Deduct inventory for each item
        const deductResults = [];
        for (const item of items) {
            const result = await deductStock({
                productId: item.productId,
                sellerId: item.sellerId,
                quantity: item.quantity,
                orderId,
                reason: `Order ${orderId}`
            });
            if (!result.success) {
                // Rollback already deducted items
                for (const done of deductResults) {
                    await restoreStock({ productId: done.productId, sellerId: done.sellerId, quantity: done.quantity, orderId, reason: 'Order creation rollback' });
                }
                return error(res, result.message, 400);
            }
            deductResults.push(item);
        }

        const subtotal = items.reduce((s, i) => s + (parseFloat(i.price) || 0) * (i.quantity || 1), 0);
        const tax = Math.round(subtotal * 0.18 * 100) / 100;
        const shippingCharge = subtotal > 500 ? 0 : 49;
        const grandTotal = subtotal + tax + shippingCharge;

        const statusHistory = [{
            status: 'Placed',
            timestamp: new Date().toISOString(),
            actorId: customer.customerId,
            actorRole: 'customer',
            note: 'Order placed by customer'
        }];

        const orderData = {
            orderId,
            customerId: customer.customerId,
            customerEmail: customer.email,
            customerName: customer.name,
            customerPhone: customer.phone || null,
            sellerId: items[0]?.sellerId || null,
            items,
            subtotal,
            tax,
            shippingCharge,
            discount: 0,
            grandTotal,
            totalAmount: grandTotal,
            paymentMethod: paymentMethod || 'COD',
            paymentStatus: paymentMethod === 'COD' ? 'Pending' : 'Paid',
            status: 'Placed',
            statusHistory,
            shippingAddress: shippingAddress || {},
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            confirmedAt: null,
            shippedAt: null,
            deliveredAt: null,
            cancelledAt: null,
            trackingNumber: null,
            courier: null
        };

        await dynamoDB.send(new PutCommand({ TableName: 'Orders', Item: orderData }));

        // Clear cart
        await dynamoDB.send(new PutCommand({ TableName: 'Carts', Item: { email: customer.email, items: [], updatedAt: new Date().toISOString() } }));

        // Notify seller(s)
        const sellerIds = [...new Set(items.map(i => i.sellerId).filter(Boolean))];
        for (const sid of sellerIds) {
            await createNotification({ sellerId: sid, type: 'NEW_ORDER', title: 'New Order Received', message: `Order ${orderId} from ${customer.name}`, resourceId: orderId, resourceType: 'Order' });
        }

        // Send customer confirmation email (async — don't await)
        emailService.sendOrderPlacedEmail(orderData).catch(e => logger.warn('[ORDER] Placed email failed:', e.message));

        return success(res, { order: orderData }, 'Order placed successfully.', 201);
    } catch (err) {
        logger.error('[ORDER] Create order failed:', err);
        return error(res, 'Failed to create order.', 500, err.message);
    }
};

// ─── Update Order Status (seller/admin) ─────────────────────────────────────

const updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status, cancellationReason, trackingNumber, courier } = req.body;
        const actor = req.user || req.seller || req.admin;

        if (!VALID_STATUSES.includes(status)) {
            return error(res, `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`, 400);
        }

        // Fetch current order
        const orderRes = await dynamoDB.send(new GetCommand({ TableName: 'Orders', Key: { orderId } }));
        if (!orderRes.Item) return error(res, 'Order not found.', 404);
        const order = orderRes.Item;

        // Prevent downgrade
        const currentIdx = VALID_STATUSES.indexOf(order.status);
        const newIdx = VALID_STATUSES.indexOf(status);
        if (newIdx < currentIdx && status !== 'Cancelled') {
            return error(res, `Cannot move order from "${order.status}" back to "${status}".`, 400);
        }

        // Prevent cancellation when too late
        if (status === 'Cancelled' && !CANCELLABLE_STATUSES.includes(order.status)) {
            return error(res, `Order cannot be cancelled at status "${order.status}".`, 400);
        }

        // Prevent duplicate confirmation emails
        if (status === 'Confirmed' && order.status === 'Confirmed') {
            return error(res, 'Order is already confirmed.', 400);
        }

        const now = new Date().toISOString();
        const historyEntry = {
            status,
            timestamp: now,
            actorId: actor?.sellerId || actor?.adminId || actor?.customerId || 'system',
            actorRole: actor?.role || 'seller',
            note: cancellationReason || null
        };

        const statusHistory = [...(order.statusHistory || []), historyEntry];

        const updateExpr = [
            '#st = :status',
            'updatedAt = :now',
            'statusHistory = :history'
        ];
        const exprNames = { '#st': 'status' };
        const exprValues = { ':status': status, ':now': now, ':history': statusHistory };

        if (status === 'Confirmed') { updateExpr.push('confirmedAt = :now2'); exprValues[':now2'] = now; }
        if (status === 'Shipped') {
            updateExpr.push('shippedAt = :now3');
            exprValues[':now3'] = now;
            if (trackingNumber) { updateExpr.push('trackingNumber = :tn'); exprValues[':tn'] = trackingNumber; }
            if (courier) { updateExpr.push('courier = :courier'); exprValues[':courier'] = courier; }
        }
        if (status === 'Delivered') { updateExpr.push('deliveredAt = :now4'); exprValues[':now4'] = now; }
        if (status === 'Cancelled') {
            updateExpr.push('cancelledAt = :now5', 'cancellationReason = :cr');
            exprValues[':now5'] = now;
            exprValues[':cr'] = cancellationReason || 'No reason provided';
        }

        const result = await dynamoDB.send(new UpdateCommand({
            TableName: 'Orders',
            Key: { orderId },
            UpdateExpression: `SET ${updateExpr.join(', ')}`,
            ExpressionAttributeNames: exprNames,
            ExpressionAttributeValues: exprValues,
            ReturnValues: 'ALL_NEW'
        }));

        const updatedOrder = result.Attributes;

        // Restore stock on cancellation
        if (status === 'Cancelled') {
            for (const item of order.items || []) {
                await restoreStock({ productId: item.productId, sellerId: item.sellerId, quantity: item.quantity, orderId, reason: `Cancelled: ${cancellationReason || 'unspecified'}` });
            }
        }

        // ── Email triggers ──────────────────────────────────────────────────────
        if (status === 'Confirmed') {
            let invoicePdf = null;
            try { invoicePdf = await generateInvoicePdf(updatedOrder); } catch (e) { logger.warn('[ORDER] Invoice generation failed:', e.message); }
            emailService.sendOrderConfirmedEmail(updatedOrder, invoicePdf).catch(e => logger.warn('[ORDER] Confirmed email failed:', e.message));
        }
        if (status === 'Shipped') {
            emailService.sendOrderShippedEmail(updatedOrder).catch(e => logger.warn('[ORDER] Shipped email failed:', e.message));
        }
        if (status === 'Delivered') {
            emailService.sendOrderDeliveredEmail(updatedOrder).catch(e => logger.warn('[ORDER] Delivered email failed:', e.message));
        }
        if (status === 'Cancelled') {
            emailService.sendOrderCancelledEmail({ ...updatedOrder, cancellationReason }).catch(e => logger.warn('[ORDER] Cancelled email failed:', e.message));
        }

        // Audit log
        await createAuditLog({
            actorId: actor?.sellerId || actor?.adminId || 'system',
            actorRole: actor?.role || 'seller',
            action: `ORDER_STATUS_CHANGED_TO_${status.toUpperCase()}`,
            resourceType: 'Order',
            resourceId: orderId,
            before: { status: order.status },
            after: { status }
        });

        return success(res, { order: updatedOrder }, `Order status updated to ${status}.`);
    } catch (err) {
        logger.error('[ORDER] Update status failed:', err);
        return error(res, 'Failed to update order status.', 500, err.message);
    }
};

// ─── Get Order (customer/seller/admin) ──────────────────────────────────────

const getOrderById = async (req, res) => {
    try {
        const { orderId } = req.params;
        const result = await dynamoDB.send(new GetCommand({ TableName: 'Orders', Key: { orderId } }));
        if (!result.Item) return error(res, 'Order not found.', 404);
        // Security: customers can only see their own orders
        const actor = req.user || req.seller || req.admin;
        if (actor?.role === 'customer' && result.Item.customerId !== actor.customerId) {
            return error(res, 'Unauthorized.', 403);
        }
        return success(res, { order: result.Item });
    } catch (err) {
        logger.error('[ORDER] Get order failed:', err);
        return error(res, 'Failed to fetch order.', 500);
    }
};

const getCustomerOrders = async (req, res) => {
    try {
        const { page = 1, limit = 20, status } = req.query;
        const email = req.user.email;
        const filterExpr = status && status !== 'All'
            ? 'customerEmail = :email AND #st = :status'
            : 'customerEmail = :email';
        const exprValues = { ':email': email };
        const exprNames = {};
        if (status && status !== 'All') { exprValues[':status'] = status; exprNames['#st'] = 'status'; }

        const result = await dynamoDB.send(new ScanCommand({
            TableName: 'Orders',
            FilterExpression: filterExpr,
            ExpressionAttributeValues: exprValues,
            ...(Object.keys(exprNames).length ? { ExpressionAttributeNames: exprNames } : {})
        }));

        const orders = (result.Items || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        const start = (page - 1) * limit;
        return success(res, { orders: orders.slice(start, start + parseInt(limit)), total: orders.length });
    } catch (err) {
        return error(res, 'Failed to fetch orders.', 500);
    }
};

const getSellerOrders = async (req, res) => {
    try {
        const sellerId = req.seller?.sellerId || req.params.sellerId;
        const { status, page = 1, limit = 20, search } = req.query;

        const result = await dynamoDB.send(new ScanCommand({ TableName: 'Orders' }));
        let orders = (result.Items || []).filter(o => o.sellerId === sellerId || (o.items || []).some(i => i.sellerId === sellerId));

        if (status && status !== 'All') orders = orders.filter(o => o.status === status);
        if (search) {
            const q = search.toLowerCase();
            orders = orders.filter(o => o.orderId.toLowerCase().includes(q) || (o.customerName || '').toLowerCase().includes(q) || (o.customerEmail || '').toLowerCase().includes(q));
        }

        orders = orders.map(o => ({ ...o, items: (o.items || []).filter(i => i.sellerId === sellerId || !o.items.some(ii => ii.sellerId)) }));
        orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        const start = (page - 1) * parseInt(limit);
        return success(res, { orders: orders.slice(start, start + parseInt(limit)), total: orders.length });
    } catch (err) {
        return error(res, 'Failed to fetch seller orders.', 500, err.message);
    }
};

const getAllOrders = async (req, res) => {
    try {
        const { status, page = 1, limit = 20, search } = req.query;
        const result = await dynamoDB.send(new ScanCommand({ TableName: 'Orders' }));
        let orders = result.Items || [];
        if (status && status !== 'All') orders = orders.filter(o => o.status === status);
        if (search) {
            const q = search.toLowerCase();
            orders = orders.filter(o => o.orderId.toLowerCase().includes(q) || (o.customerName || '').toLowerCase().includes(q));
        }
        orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        const start = (page - 1) * parseInt(limit);
        return success(res, { orders: orders.slice(start, start + parseInt(limit)), total: orders.length });
    } catch (err) {
        return error(res, 'Failed to fetch orders.', 500);
    }
};

// ─── Download Invoice ────────────────────────────────────────────────────────

const downloadInvoice = async (req, res) => {
    try {
        const { orderId } = req.params;
        const orderRes = await dynamoDB.send(new GetCommand({ TableName: 'Orders', Key: { orderId } }));
        if (!orderRes.Item) return error(res, 'Order not found.', 404);

        const actor = req.user || req.seller || req.admin;
        if (actor?.role === 'customer' && orderRes.Item.customerId !== actor.customerId) {
            return error(res, 'Unauthorized.', 403);
        }

        const pdfBuffer = await generateInvoicePdf(orderRes.Item);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="Invoice-${orderId}.pdf"`);
        res.send(pdfBuffer);
    } catch (err) {
        logger.error('[INVOICE] Download failed:', err);
        return error(res, 'Failed to generate invoice.', 500);
    }
};

module.exports = { createOrder, updateOrderStatus, getOrderById, getCustomerOrders, getSellerOrders, getAllOrders, downloadInvoice };
