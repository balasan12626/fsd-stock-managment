const { dynamoDB } = require('../config/awsConfig');
const { PutCommand, GetCommand, UpdateCommand, ScanCommand, DeleteCommand } = require('@aws-sdk/lib-dynamodb');
const { v4: uuidv4 } = require('uuid');
const { success, error } = require('../utils/response');
const { createAuditLog } = require('../services/auditService');

const createSupplier = async (req, res) => {
    try {
        const sellerId = req.seller.sellerId;
        const { companyName, contactPerson, email, phone, address, products, averageDeliveryDays } = req.body;
        if (!companyName || !email) return error(res, 'Company name and email are required.', 400);

        const supplierId = uuidv4();
        const item = {
            supplierId, sellerId, companyName, contactPerson: contactPerson || '', email, phone: phone || '',
            address: address || '', products: products || [], averageDeliveryDays: averageDeliveryDays || 7,
            status: 'Active', totalPurchases: 0, lastPurchase: null,
            createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
        };
        await dynamoDB.send(new PutCommand({ TableName: 'Suppliers', Item: item }));
        return success(res, { supplier: item }, 'Supplier created.', 201);
    } catch (err) {
        return error(res, 'Failed to create supplier.', 500, err.message);
    }
};

const getSuppliers = async (req, res) => {
    try {
        const sellerId = req.seller.sellerId;
        const result = await dynamoDB.send(new ScanCommand({ TableName: 'Suppliers', FilterExpression: 'sellerId = :sid', ExpressionAttributeValues: { ':sid': sellerId } }));
        return success(res, { suppliers: result.Items || [] });
    } catch (err) {
        return error(res, 'Failed to fetch suppliers.', 500);
    }
};

const updateSupplier = async (req, res) => {
    try {
        const { supplierId } = req.params;
        const updates = req.body;
        const exprParts = Object.keys(updates).filter(k => !['supplierId', 'sellerId'].includes(k)).map(k => `#${k} = :${k}`);
        const exprNames = Object.fromEntries(Object.keys(updates).filter(k => !['supplierId', 'sellerId'].includes(k)).map(k => [`#${k}`, k]));
        const exprValues = Object.fromEntries(Object.keys(updates).filter(k => !['supplierId', 'sellerId'].includes(k)).map(k => [`:${k}`, updates[k]]));
        exprParts.push('#ua = :ua'); exprNames['#ua'] = 'updatedAt'; exprValues[':ua'] = new Date().toISOString();

        const result = await dynamoDB.send(new UpdateCommand({ TableName: 'Suppliers', Key: { supplierId }, UpdateExpression: `SET ${exprParts.join(', ')}`, ExpressionAttributeNames: exprNames, ExpressionAttributeValues: exprValues, ReturnValues: 'ALL_NEW' }));
        return success(res, { supplier: result.Attributes }, 'Supplier updated.');
    } catch (err) {
        return error(res, 'Failed to update supplier.', 500, err.message);
    }
};

const deleteSupplier = async (req, res) => {
    try {
        const { supplierId } = req.params;
        await dynamoDB.send(new DeleteCommand({ TableName: 'Suppliers', Key: { supplierId } }));
        return success(res, {}, 'Supplier deleted.');
    } catch (err) {
        return error(res, 'Failed to delete supplier.', 500);
    }
};

// Purchase Orders
const createPurchaseOrder = async (req, res) => {
    try {
        const sellerId = req.seller.sellerId;
        const { supplierId, productId, currentStock, recommendedQuantity, approvedQuantity, expectedDelivery, totalCost } = req.body;

        const purchaseOrderId = `PO-${Date.now()}-${uuidv4().slice(0, 4).toUpperCase()}`;
        const item = {
            purchaseOrderId, sellerId, supplierId: supplierId || null, productId, currentStock: currentStock || 0,
            recommendedQuantity: recommendedQuantity || 0, approvedQuantity: approvedQuantity || recommendedQuantity || 0,
            expectedDelivery: expectedDelivery || null, totalCost: totalCost || 0,
            status: 'Recommended', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
        };
        await dynamoDB.send(new PutCommand({ TableName: 'PurchaseOrders', Item: item }));
        return success(res, { purchaseOrder: item }, 'Purchase order created.', 201);
    } catch (err) {
        return error(res, 'Failed to create purchase order.', 500, err.message);
    }
};

const getPurchaseOrders = async (req, res) => {
    try {
        const sellerId = req.seller.sellerId;
        const result = await dynamoDB.send(new ScanCommand({ TableName: 'PurchaseOrders', FilterExpression: 'sellerId = :sid', ExpressionAttributeValues: { ':sid': sellerId } }));
        const orders = (result.Items || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        return success(res, { purchaseOrders: orders });
    } catch (err) {
        return error(res, 'Failed to fetch purchase orders.', 500);
    }
};

const updatePurchaseOrderStatus = async (req, res) => {
    try {
        const { purchaseOrderId } = req.params;
        const { status, approvedQuantity } = req.body;
        const validStatuses = ['Recommended', 'Approved', 'Ordered', 'Received', 'Cancelled'];
        if (!validStatuses.includes(status)) return error(res, 'Invalid status.', 400);

        const updateVals = { ':status': status, ':now': new Date().toISOString() };
        let updateExpr = 'SET #st = :status, updatedAt = :now';
        const exprNames = { '#st': 'status' };
        if (approvedQuantity !== undefined) { updateExpr += ', approvedQuantity = :aq'; updateVals[':aq'] = approvedQuantity; }

        const result = await dynamoDB.send(new UpdateCommand({ TableName: 'PurchaseOrders', Key: { purchaseOrderId }, UpdateExpression: updateExpr, ExpressionAttributeNames: exprNames, ExpressionAttributeValues: updateVals, ReturnValues: 'ALL_NEW' }));

        // If received, update inventory
        if (status === 'Received') {
            const po = result.Attributes;
            const { recordInventoryTransaction, TRANSACTION_TYPES } = require('../services/inventoryService');
            await recordInventoryTransaction({ sellerId: po.sellerId, productId: po.productId, type: TRANSACTION_TYPES.STOCK_IN, quantity: po.approvedQuantity, reason: `Purchase Order ${purchaseOrderId} received` });
            await dynamoDB.send(new UpdateCommand({ TableName: 'Products', Key: { productId: po.productId }, UpdateExpression: 'SET #q = #q + :qty, updatedAt = :now', ExpressionAttributeNames: { '#q': 'quantity' }, ExpressionAttributeValues: { ':qty': po.approvedQuantity, ':now': new Date().toISOString() } }));
        }

        return success(res, { purchaseOrder: result.Attributes }, `Purchase order ${status}.`);
    } catch (err) {
        return error(res, 'Failed to update purchase order.', 500, err.message);
    }
};

module.exports = { createSupplier, getSuppliers, updateSupplier, deleteSupplier, createPurchaseOrder, getPurchaseOrders, updatePurchaseOrderStatus };
