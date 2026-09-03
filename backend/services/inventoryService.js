const { dynamoDB } = require('../config/awsConfig');
const { GetCommand, UpdateCommand, PutCommand, ScanCommand } = require('@aws-sdk/lib-dynamodb');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

const TRANSACTION_TYPES = {
    INITIAL_STOCK: 'INITIAL_STOCK',
    STOCK_IN: 'STOCK_IN',
    SALE: 'SALE',
    RETURN: 'RETURN',
    ADJUSTMENT: 'ADJUSTMENT',
    DAMAGE: 'DAMAGE',
    EXPIRED: 'EXPIRED'
};

/**
 * Fetch product — tries simple key first, then composite key
 */
async function getProduct(productId, sellerId) {
    try {
        const res = await dynamoDB.send(new GetCommand({ TableName: 'Products', Key: { productId } }));
        if (res.Item) return res.Item;
    } catch (_) {}
    if (sellerId) {
        try {
            const res = await dynamoDB.send(new GetCommand({ TableName: 'Products', Key: { sellerId, productId } }));
            if (res.Item) return res.Item;
        } catch (_) {}
    }
    return null;
}

/**
 * Deduct stock atomically.
 * Returns { success, message } 
 */
async function deductStock({ productId, sellerId, quantity, orderId, reason = 'SALE' }) {
    const product = await getProduct(productId, sellerId);
    if (!product) return { success: false, message: `Product ${productId} not found` };

    const currentQty = parseInt(product.quantity) || 0;
    if (currentQty < quantity) {
        return { success: false, message: `Insufficient stock for ${product.title}. Available: ${currentQty}, Requested: ${quantity}` };
    }

    const key = product.sellerId ? { sellerId: product.sellerId, productId } : { productId };

    try {
        await dynamoDB.send(new UpdateCommand({
            TableName: 'Products',
            Key: key,
            UpdateExpression: 'SET #q = #q - :dec, soldQuantity = if_not_exists(soldQuantity, :zero) + :inc, updatedAt = :t',
            ConditionExpression: '#q >= :dec',
            ExpressionAttributeNames: { '#q': 'quantity' },
            ExpressionAttributeValues: { ':dec': quantity, ':inc': quantity, ':zero': 0, ':t': new Date().toISOString() }
        }));
    } catch (err) {
        if (err.name === 'ConditionalCheckFailedException') {
            return { success: false, message: 'Race condition: stock was updated concurrently. Please retry.' };
        }
        throw err;
    }

    await recordInventoryTransaction({ sellerId: product.sellerId || sellerId, productId, type: TRANSACTION_TYPES.SALE, quantity: -quantity, orderId, reason });
    await checkAndAlertLowStock(product.sellerId || sellerId, productId, currentQty - quantity, product.lowStockThreshold || 10, product.title);

    return { success: true };
}

/**
 * Restore stock (on order cancellation)
 */
async function restoreStock({ productId, sellerId, quantity, orderId, reason = 'Order Cancelled' }) {
    const product = await getProduct(productId, sellerId);
    if (!product) return { success: false, message: `Product ${productId} not found` };
    const key = product.sellerId ? { sellerId: product.sellerId, productId } : { productId };

    await dynamoDB.send(new UpdateCommand({
        TableName: 'Products',
        Key: key,
        UpdateExpression: 'SET #q = #q + :inc, updatedAt = :t',
        ExpressionAttributeNames: { '#q': 'quantity' },
        ExpressionAttributeValues: { ':inc': quantity, ':t': new Date().toISOString() }
    }));

    await recordInventoryTransaction({ sellerId: product.sellerId || sellerId, productId, type: TRANSACTION_TYPES.RETURN, quantity, orderId, reason });
    return { success: true };
}

async function recordInventoryTransaction({ sellerId, productId, type, quantity, orderId = null, reason = '' }) {
    try {
        await dynamoDB.send(new PutCommand({
            TableName: 'Transactions',
            Item: {
                transactionId: uuidv4(),
                sellerId,
                productId,
                type,
                quantity,
                orderId,
                reason,
                timestamp: new Date().toISOString()
            }
        }));
    } catch (err) {
        logger.warn('[INVENTORY] Failed to record transaction:', err.message);
    }
}

async function checkAndAlertLowStock(sellerId, productId, newQty, threshold, title) {
    if (newQty <= threshold) {
        const { createNotification } = require('./notificationService');
        await createNotification({
            sellerId,
            type: 'LOW_STOCK',
            title: `Low Stock: ${title}`,
            message: `${title} is running low — only ${newQty} units remaining (threshold: ${threshold}).`,
            resourceId: productId,
            resourceType: 'Product'
        });
    }
}

async function getExpiringProducts(sellerId, daysAhead = 30) {
    const result = await dynamoDB.send(new ScanCommand({
        TableName: 'Products',
        FilterExpression: 'sellerId = :sid AND attribute_exists(expiryDate)',
        ExpressionAttributeValues: { ':sid': sellerId }
    }));
    const cutoff = new Date(Date.now() + daysAhead * 86400000);
    return (result.Items || []).filter(p => p.expiryDate && new Date(p.expiryDate) <= cutoff);
}

module.exports = { deductStock, restoreStock, recordInventoryTransaction, getExpiringProducts, getProduct, TRANSACTION_TYPES };
