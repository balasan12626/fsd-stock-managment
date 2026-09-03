const { emailHeader, emailFooter, ctaButton, productTable, priceSummary, orderTimeline, wrapEmail } = require('./emailComponents');

module.exports = function orderConfirmedEmail(order) {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const items = order.items || [];
    const subtotal = items.reduce((s, i) => s + (parseFloat(i.price) || 0) * (i.quantity || 1), 0);
    const addr = order.shippingAddress || {};

    return {
        subject: `Your order ${order.orderId} is confirmed ✅`,
        html: wrapEmail(`
            ${emailHeader('ORDER CONFIRMED')}
            <div style="padding:36px 40px;">
                <h2 style="color:#1e293b;margin:0 0 8px;font-size:22px;">Hi ${order.customerName || 'Valued Customer'},</h2>
                <p style="color:#475569;font-size:15px;line-height:1.6;margin:0 0 24px;">
                    Great news! Your order has been <strong style="color:#16a34a;">confirmed</strong> and is now being prepared for shipment.
                </p>

                <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:20px;margin-bottom:24px;">
                    <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
                        <span style="color:#166534;font-size:13px;font-weight:600;">ORDER ID</span>
                        <span style="color:#166534;font-size:13px;font-weight:700;">${order.orderId}</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
                        <span style="color:#166534;font-size:13px;font-weight:600;">ORDER DATE</span>
                        <span style="color:#166534;font-size:13px;">${new Date(order.createdAt || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
                        <span style="color:#166534;font-size:13px;font-weight:600;">PAYMENT METHOD</span>
                        <span style="color:#166534;font-size:13px;">${order.paymentMethod || 'COD'}</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;">
                        <span style="color:#166534;font-size:13px;font-weight:600;">PAYMENT STATUS</span>
                        <span style="color:#166534;font-size:13px;font-weight:700;">${order.paymentStatus || 'Pending'}</span>
                    </div>
                </div>

                <h3 style="color:#1e293b;font-size:16px;margin:0 0 12px;">Order Items</h3>
                ${productTable(items)}
                ${priceSummary({ subtotal, tax: order.tax || 0, shipping: order.shippingCharge || 0, discount: order.discount || 0, grandTotal: order.grandTotal || order.totalAmount || subtotal })}

                <h3 style="color:#1e293b;font-size:16px;margin:24px 0 12px;">Shipping Address</h3>
                <div style="background:#f8fafc;border-radius:8px;padding:16px;margin-bottom:24px;">
                    <p style="margin:0;color:#1e293b;font-size:14px;line-height:1.6;">
                        ${order.customerName || ''}<br/>
                        ${addr.street || addr.address || ''}<br/>
                        ${addr.city || ''}, ${addr.state || ''} ${addr.pincode || addr.zip || ''}<br/>
                        ${addr.country || 'India'}
                    </p>
                </div>

                <h3 style="color:#1e293b;font-size:16px;margin:24px 0 12px;">Order Tracking</h3>
                ${orderTimeline('Confirmed')}

                ${ctaButton('VIEW MY ORDER', `${frontendUrl}/orders/${order.orderId}`)}

                <p style="color:#94a3b8;font-size:12px;text-align:center;margin:16px 0 0;">
                    You'll receive another email when your order is shipped.
                </p>
            </div>
            ${emailFooter()}`)
    };
};
