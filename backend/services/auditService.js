const { dynamoDB } = require('../config/awsConfig');
const { PutCommand } = require('@aws-sdk/lib-dynamodb');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

async function createAuditLog({ actorId, actorRole, action, resourceType, resourceId, before = null, after = null, ip = null }) {
    try {
        await dynamoDB.send(new PutCommand({
            TableName: 'AuditLogs',
            Item: {
                auditLogId: uuidv4(),
                actorId,
                actorRole,
                action,
                resourceType,
                resourceId,
                before: before ? JSON.stringify(before) : null,
                after: after ? JSON.stringify(after) : null,
                ip,
                timestamp: new Date().toISOString()
            }
        }));
    } catch (err) {
        logger.warn('[AUDIT] Failed to create audit log:', err.message);
    }
}

module.exports = { createAuditLog };
