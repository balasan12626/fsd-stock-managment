const { emailHeader, emailFooter, ctaButton, wrapEmail } = require('./emailComponents');

module.exports = function orderCancelledEmail(order) {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

    return {
        subject: `Order ${order.orderId} has been cancelled`,
        html: wrapEmail(`
            ${emailHeader('ORDER CANCELLED')}
            <div style="padding:36px 40px;">
                <h2 style="color:#1e293b;margin:0 0 8px;font-size:22px;">Hi ${order.customerName || 'Valued Customer'},</h2>
                <p style="color:#475569;font-size:15px;line-height:1.6;margin:0 0 24px;">
                    Your order <strong>${order.orderId}</strong> has been cancelled.
                    ${order.cancellationReason ? `<br/>Reason: <em>${order.cancellationReason}</em>` : ''}
                </p>
                ${order.paymentStatus === 'Paid' ? `<div style="background:#fef3c7;border:1px solid #fcd34d;border-radius:8px;padding:16px;margin-bottom:24px;">
                    <p style="color:#92400e;font-size:14px;margin:0;font-weight:600;">Refund Information</p>
                    <p style="color:#78350f;font-size:13px;margin:8px 0 0;line-height:1.5;">A refund will be processed to your original payment method within 5-7 business days.</p>
                </div>` : ''}
                ${ctaButton('BROWSE PRODUCTS', `${frontendUrl}/shop`)}
            </div>
            ${emailFooter()}`)
    };
};
