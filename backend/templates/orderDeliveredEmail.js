const { emailHeader, emailFooter, ctaButton, orderTimeline, wrapEmail } = require('./emailComponents');

module.exports = function orderDeliveredEmail(order) {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

    return {
        subject: `Your order ${order.orderId} has been delivered 🎉`,
        html: wrapEmail(`
            ${emailHeader('ORDER DELIVERED')}
            <div style="padding:36px 40px;">
                <h2 style="color:#1e293b;margin:0 0 8px;font-size:22px;">Hi ${order.customerName || 'Valued Customer'},</h2>
                <p style="color:#475569;font-size:15px;line-height:1.6;margin:0 0 24px;">
                    Your order has been delivered. We hope you love your purchase!
                </p>

                <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:20px;margin-bottom:24px;">
                    <div style="display:flex;justify-content:space-between;">
                        <span style="color:#166534;font-size:13px;font-weight:600;">ORDER ID</span>
                        <span style="color:#166534;font-size:13px;font-weight:700;">${order.orderId}</span>
                    </div>
                </div>

                ${orderTimeline('Delivered')}

                <div style="text-align:center;margin:24px 0;">
                    <p style="color:#475569;font-size:15px;margin:0 0 16px;">Enjoying your purchase? Leave a review!</p>
                    ${ctaButton('RATE YOUR ORDER', `${frontendUrl}/orders/${order.orderId}`)}
                </div>
            </div>
            ${emailFooter()}`)
    };
};
