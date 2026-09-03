const { dynamoDB } = require('../config/awsConfig');
const { PutCommand, GetCommand } = require('@aws-sdk/lib-dynamodb');
const { success, error } = require('../utils/response');

const DEFAULT_SETTINGS = {
    orderConfirmationEmail: true,
    shippingEmail: true,
    deliveryEmail: true,
    lowStockAlert: true,
    expiryAlert: true,
    aiReorderRecommendation: true,
    dailySalesReport: false,
    weeklyBusinessReport: false,
    customerFollowup: false
};

const getAutomationSettings = async (req, res) => {
    try {
        const sellerId = req.seller.sellerId;
        const result = await dynamoDB.send(new GetCommand({ TableName: 'AutomationSettings', Key: { sellerId } }));
        const settings = result.Item ? result.Item.settings : DEFAULT_SETTINGS;
        return success(res, { settings });
    } catch (err) {
        return error(res, 'Failed to fetch automation settings.', 500);
    }
};

const updateAutomationSettings = async (req, res) => {
    try {
        const sellerId = req.seller.sellerId;
        const { settings } = req.body;
        const merged = { ...DEFAULT_SETTINGS, ...settings };
        await dynamoDB.send(new PutCommand({
            TableName: 'AutomationSettings',
            Item: { sellerId, settings: merged, updatedAt: new Date().toISOString() }
        }));
        return success(res, { settings: merged }, 'Automation settings saved.');
    } catch (err) {
        return error(res, 'Failed to update automation settings.', 500);
    }
};

module.exports = { getAutomationSettings, updateAutomationSettings };
