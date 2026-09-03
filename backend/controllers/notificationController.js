const { success, error } = require('../utils/response');
const { getSellerNotifications, markNotificationRead } = require('../services/notificationService');
const { dynamoDB } = require('../config/awsConfig');
const { UpdateCommand, ScanCommand } = require('@aws-sdk/lib-dynamodb');

const getNotifications = async (req, res) => {
    try {
        const sellerId = req.seller?.sellerId || req.user?.sellerId;
        const notifications = await getSellerNotifications(sellerId);
        const unreadCount = notifications.filter(n => !n.isRead).length;
        return success(res, { notifications, unreadCount });
    } catch (err) {
        return error(res, 'Failed to fetch notifications.', 500);
    }
};

const markRead = async (req, res) => {
    try {
        const { notificationId } = req.params;
        await markNotificationRead(notificationId);
        return success(res, {}, 'Notification marked as read.');
    } catch (err) {
        return error(res, 'Failed to mark notification.', 500);
    }
};

const markAllRead = async (req, res) => {
    try {
        const sellerId = req.seller?.sellerId;
        const result = await dynamoDB.send(new ScanCommand({
            TableName: 'Notifications',
            FilterExpression: 'sellerId = :sid AND isRead = :f',
            ExpressionAttributeValues: { ':sid': sellerId, ':f': false }
        }));
        const unread = result.Items || [];
        await Promise.all(unread.map(n => markNotificationRead(n.notificationId)));
        return success(res, { updated: unread.length }, 'All notifications marked as read.');
    } catch (err) {
        return error(res, 'Failed to mark all notifications.', 500);
    }
};

module.exports = { getNotifications, markRead, markAllRead };
