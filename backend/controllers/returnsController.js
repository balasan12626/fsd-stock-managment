const { dynamoDB } = require('../config/awsConfig');
const { PutCommand, GetCommand, UpdateCommand, ScanCommand } = require('@aws-sdk/lib-dynamodb');
const { v4: uuidv4 } = require('uuid');
const { success, error } = require('../utils/response');
const { restoreStock } = require('../services/inventoryService');

const createReturn = async (req, res) => {
    try {
        const customer = req.user;
        const { orderId, items, reason } = req.body;

        if (!orderId || !items?.length || !reason) return error(res, 'orderId, items, and reason are required.', 400);

        const orderRes = await dynamoDB.send(new GetCommand({ TableName: 'Orders', Key: { orderId } }));
        if (!orderRes.Item) return error(res, 'Order not found.', 404);
        if (orderRes.Item.customerId !== customer.customerId) return error(res, 'Unauthorized.', 403);
        if (orderRes.Item.status !== 'Delivered') return error(res, 'Only delivered orders can be returned.', 400);

        const returnId = `RET-${Date.now()}-${uuidv4().slice(0, 4).toUpperCase()}`;
        const item = {
            returnId, orderId, customerId: customer.customerId, customerEmail: customer.email,
            items, reason, status: 'Requested',
            statusHistory: [{ status: 'Requested', timestamp: new Date().toISOString() }],
            createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
            refundStatus: null
        };
        await dynamoDB.send(new PutCommand({ TableName: 'Returns', Item: item }));
        return success(res, { return: item }, 'Return request created.', 201);
    } catch (err) {
        return error(res, 'Failed to create return.', 500, err.message);
    }
};

const updateReturnStatus = async (req, res) => {
    try {
        const { returnId } = req.params;
        const { status, note } = req.body;
        const valid = ['Requested', 'Approved', 'Rejected', 'Received', 'Refunded'];
        if (!valid.includes(status)) return error(res, 'Invalid status.', 400);

        const retRes = await dynamoDB.send(new GetCommand({ TableName: 'Returns', Key: { returnId } }));
        if (!retRes.Item) return error(res, 'Return not found.', 404);
        const ret = retRes.Item;

        const now = new Date().toISOString();
        const history = [...(ret.statusHistory || []), { status, timestamp: now, note: note || null }];

        await dynamoDB.send(new UpdateCommand({
            TableName: 'Returns', Key: { returnId },
            UpdateExpression: 'SET #st = :status, statusHistory = :h, updatedAt = :now',
            ExpressionAttributeNames: { '#st': 'status' },
            ExpressionAttributeValues: { ':status': status, ':h': history, ':now': now }
        }));

        // Restore sellable stock on received
        if (status === 'Received') {
            for (const item of ret.items || []) {
                await restoreStock({ productId: item.productId, sellerId: item.sellerId, quantity: item.quantity, orderId: ret.orderId, reason: `Return ${returnId}` });
            }
        }

        return success(res, {}, `Return ${status}.`);
    } catch (err) {
        return error(res, 'Failed to update return.', 500);
    }
};

const getCustomerReturns = async (req, res) => {
    try {
        const result = await dynamoDB.send(new ScanCommand({ TableName: 'Returns', FilterExpression: 'customerId = :cid', ExpressionAttributeValues: { ':cid': req.user.customerId } }));
        return success(res, { returns: result.Items || [] });
    } catch (err) {
        return error(res, 'Failed to fetch returns.', 500);
    }
};

const getSellerReturns = async (req, res) => {
    try {
        const sellerId = req.seller.sellerId;
        // Returns linked to the seller via orderId — scan & match
        const [returnsRes, ordersRes] = await Promise.all([
            dynamoDB.send(new ScanCommand({ TableName: 'Returns' })),
            dynamoDB.send(new ScanCommand({ TableName: 'Orders', FilterExpression: 'sellerId = :sid', ExpressionAttributeValues: { ':sid': sellerId } }))
        ]);
        const sellerOrderIds = new Set((ordersRes.Items || []).map(o => o.orderId));
        const returns = (returnsRes.Items || []).filter(r => sellerOrderIds.has(r.orderId));
        return success(res, { returns });
    } catch (err) {
        return error(res, 'Failed to fetch returns.', 500);
    }
};

module.exports = { createReturn, updateReturnStatus, getCustomerReturns, getSellerReturns };
