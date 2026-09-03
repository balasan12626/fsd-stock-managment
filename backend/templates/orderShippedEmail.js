const { emailHeader, emailFooter, ctaButton, orderTimeline, wrapEmail } = require('./emailComponents');

module.exports = function orderShippedEmail(order) {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

    return {
        subject: `Your order ${order.orderId} has shipped 🚚`,
        html: wrapEmail(`
            ${emailHeader('ORDER SHIPPED')}
            <div style="padding:36px 40px;">
                <h2 style="color:#1e293b;margin:0 0 8px;font-size:22px;">Hi ${order.customerName || 'Valued Customer'},</h2>
                <p style="color:#475569;font-size:15px;line-height:1.6;margin:0 0 24px;">
                    Your order is on its way! Here are your shipment details.
                </p>
                <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:20px;margin-bottom:24px;">
                    <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
                        <span style="color:#1d4ed8;font-size:13px;font-weight:600;">ORDER ID</span>
                        <span style="color:#1d4ed8;font-size:13px;font-weight:700;">${order.orderId}</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
                        <span style="color:#1d4ed8;font-size:13px;font-weight:600;">SHIPPED ON</span>
                        <span style="color:#1d4ed8;font-size:13px;">${new Date(order.shippedAt || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    </div>
                    ${order.courier ? `<div style="display:flex;justify-content:space-between;margin-bottom:8px;">
                        <span style="color:#1d4ed8;font-size:13px;font-weight:600;">COURIER</span>
                        <span style="color:#1d4ed8;font-size:13px;">${order.courier}</span>
                    </div>` : ''}
                    ${order.trackingNumber ? `<div style="display:flex;justify-content:space-between;">
                        <span style="color:#1d4ed8;font-size:13px;font-weight:600;">TRACKING #</span>
                        <span style="color:#1d4ed8;font-size:13px;font-weight:700;">${order.trackingNumber}</span>
                    </div>` : ''}
                </div>

                <h3 style="color:#1e293b;font-size:16px;margin:24px 0 12px;">Tracking Progress</h3>
                ${orderTimeline('Shipped')}

                ${ctaButton('TRACK MY ORDER', `${frontendUrl}/orders/${order.orderId}`)}
            </div>
            ${emailFooter()}`)
    };
};
