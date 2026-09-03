const { dynamoDB } = require('../config/awsConfig');
const { PutCommand, ScanCommand, UpdateCommand } = require('@aws-sdk/lib-dynamodb');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

async function createNotification({ sellerId, type, title, message, resourceId = null, resourceType = null }) {
    try {
        const item = {
            notificationId: uuidv4(),
            sellerId,
            type,
            title,
            message,
            resourceId,
            resourceType,
            isRead: false,
            createdAt: new Date().toISOString()
        };
        await dynamoDB.send(new PutCommand({ TableName: 'Notifications', Item: item }));
        return item;
    } catch (err) {
        logger.warn('[NOTIFICATION] Failed to create notification:', err.message);
    }
}

async function getSellerNotifications(sellerId) {
    try {
        const result = await dynamoDB.send(new ScanCommand({
            TableName: 'Notifications',
            FilterExpression: 'sellerId = :sid',
            ExpressionAttributeValues: { ':sid': sellerId }
        }));
        return (result.Items || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } catch (err) {
        logger.warn('[NOTIFICATION] Failed to fetch notifications:', err.message);
        return [];
    }
}

async function markNotificationRead(notificationId) {
    try {
        await dynamoDB.send(new UpdateCommand({
            TableName: 'Notifications',
            Key: { notificationId },
            UpdateExpression: 'set isRead = :t, readAt = :time',
            ExpressionAttributeValues: { ':t': true, ':time': new Date().toISOString() }
        }));
    } catch (err) {
        logger.warn('[NOTIFICATION] Failed to mark read:', err.message);
    }
}

module.exports = { createNotification, getSellerNotifications, markNotificationRead };
