/**
 * Reusable Nodemailer email service
 * All email sending passes through this module.
 * Controllers must never import nodemailer directly.
 */
const nodemailer = require('nodemailer');
const logger = require('../utils/logger');
const { dynamoDB } = require('../config/awsConfig');
const { PutCommand } = require('@aws-sdk/lib-dynamodb');
const { v4: uuidv4 } = require('uuid');

// Build transporter lazily so missing env vars don't crash startup
let _transporter = null;

function getTransporter() {
    if (_transporter) return _transporter;

    if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
        logger.warn('[EMAIL] SMTP_HOST / SMTP_USER not configured — emails will be logged only.');
        return null;
    }

    _transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587', 10),
        secure: parseInt(process.env.SMTP_PORT || '587', 10) === 465,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        },
        tls: { rejectUnauthorized: false }
    });

    return _transporter;
}

/**
 * Verify SMTP connection on startup.
 * Non-fatal — server continues even if SMTP is not ready.
 */
async function verifyEmailConnection() {
    const t = getTransporter();
    if (!t) return;
    try {
        await t.verify();
        logger.info('[EMAIL] SMTP connection verified ✓');
    } catch (err) {
        logger.warn('[EMAIL] SMTP connection failed — emails will be skipped:', err.message);
        _transporter = null;
    }
}

/**
 * Log email event to DynamoDB EmailLogs table.
 * Non-fatal — failure to log should not propagate.
 */
async function logEmailEvent({ type, recipient, orderId, status, error: errMsg }) {
    try {
        const item = {
            emailLogId: uuidv4(),
            type,
            recipient,
            orderId: orderId || null,
            status,
            sentAt: new Date().toISOString(),
            error: errMsg || null
        };
        await dynamoDB.send(new PutCommand({ TableName: 'EmailLogs', Item: item }));
    } catch (dbErr) {
        logger.warn('[EMAIL LOG] Failed to write EmailLogs:', dbErr.message);
    }
}

/**
 * Core send function.
 * @param {Object} opts
 * @param {string} opts.to - recipient email
 * @param {string} opts.subject
 * @param {string} opts.html
 * @param {string} [opts.type] - email event type e.g. 'ORDER_CONFIRMED'
 * @param {string} [opts.orderId]
 * @param {Buffer|null} [opts.attachment] - PDF buffer
 * @param {string} [opts.attachmentName]
 */
async function sendEmail({ to, subject, html, type = 'GENERAL', orderId = null, attachment = null, attachmentName = null }) {
    const t = getTransporter();

    if (!t) {
        logger.info(`[EMAIL] [MOCK] Would send "${type}" to ${to} | Subject: ${subject}`);
        await logEmailEvent({ type, recipient: to, orderId, status: 'MOCK' });
        return { mocked: true };
    }

    const mailOptions = {
        from: process.env.EMAIL_FROM || `"StockPilot AI" <${process.env.SMTP_USER}>`,
        to,
        subject,
        html,
        attachments: attachment ? [{ filename: attachmentName || 'invoice.pdf', content: attachment, contentType: 'application/pdf' }] : []
    };

    try {
        const info = await t.sendMail(mailOptions);
        logger.info(`[EMAIL] Sent "${type}" to ${to} | ID: ${info.messageId}`);
        await logEmailEvent({ type, recipient: to, orderId, status: 'SENT' });
        return { sent: true, messageId: info.messageId };
    } catch (err) {
        logger.error(`[EMAIL] Failed to send "${type}" to ${to}:`, err.message);
        await logEmailEvent({ type, recipient: to, orderId, status: 'FAILED', error: err.message });
        return { sent: false, error: err.message };
    }
}

// ─── Order Email Helpers ──────────────────────────────────────────────────────

async function sendOrderPlacedEmail(order) {
    const tmpl = require('../templates/orderPlacedEmail')(order);
    return sendEmail({ to: order.customerEmail, subject: tmpl.subject, html: tmpl.html, type: 'ORDER_PLACED', orderId: order.orderId });
}

async function sendOrderConfirmedEmail(order, invoicePdf = null) {
    const tmpl = require('../templates/orderConfirmedEmail')(order);
    return sendEmail({
        to: order.customerEmail,
        subject: tmpl.subject,
        html: tmpl.html,
        type: 'ORDER_CONFIRMED',
        orderId: order.orderId,
        attachment: invoicePdf,
        attachmentName: `Invoice-${order.orderId}.pdf`
    });
}

async function sendOrderShippedEmail(order) {
    const tmpl = require('../templates/orderShippedEmail')(order);
    return sendEmail({ to: order.customerEmail, subject: tmpl.subject, html: tmpl.html, type: 'ORDER_SHIPPED', orderId: order.orderId });
}

async function sendOrderDeliveredEmail(order) {
    const tmpl = require('../templates/orderDeliveredEmail')(order);
    return sendEmail({ to: order.customerEmail, subject: tmpl.subject, html: tmpl.html, type: 'ORDER_DELIVERED', orderId: order.orderId });
}

async function sendOrderCancelledEmail(order) {
    const tmpl = require('../templates/orderCancelledEmail')(order);
    return sendEmail({ to: order.customerEmail, subject: tmpl.subject, html: tmpl.html, type: 'ORDER_CANCELLED', orderId: order.orderId });
}

async function sendLowStockEmail(seller, product, forecast = null) {
    if (!seller.email) return;
    const tmpl = require('../templates/lowStockEmail')({ seller, product, forecast });
    return sendEmail({ to: seller.email, subject: tmpl.subject, html: tmpl.html, type: 'LOW_STOCK' });
}

async function sendExpiryAlertEmail(seller, products) {
    if (!seller.email || !products.length) return;
    const tmpl = require('../templates/expiryAlertEmail')({ seller, products });
    return sendEmail({ to: seller.email, subject: tmpl.subject, html: tmpl.html, type: 'EXPIRY_ALERT' });
}

async function sendDailyReportEmail(seller, stats) {
    if (!seller.email) return;
    const tmpl = require('../templates/dailyReportEmail')({ seller, stats, date: new Date().toLocaleDateString('en-IN') });
    return sendEmail({ to: seller.email, subject: tmpl.subject, html: tmpl.html, type: 'DAILY_REPORT' });
}

module.exports = {
    verifyEmailConnection,
    sendEmail,
    sendOrderPlacedEmail,
    sendOrderConfirmedEmail,
    sendOrderShippedEmail,
    sendOrderDeliveredEmail,
    sendOrderCancelledEmail,
    sendLowStockEmail,
    sendExpiryAlertEmail,
    sendDailyReportEmail
};
