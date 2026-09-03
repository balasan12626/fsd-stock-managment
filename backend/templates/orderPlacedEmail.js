const { emailHeader, emailFooter, ctaButton, productTable, priceSummary, wrapEmail } = require('./emailComponents');

module.exports = function orderPlacedEmail(order) {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const items = order.items || [];
    const subtotal = items.reduce((s, i) => s + (parseFloat(i.price) || 0) * (i.quantity || 1), 0);

    return {
        subject: `We received your order ${order.orderId} 📦`,
        html: wrapEmail(`
            ${emailHeader('ORDER RECEIVED')}
            <div style="padding:36px 40px;">
                <h2 style="color:#1e293b;margin:0 0 8px;font-size:22px;">Hi ${order.customerName || 'Valued Customer'},</h2>
                <p style="color:#475569;font-size:15px;line-height:1.6;margin:0 0 24px;">
                    Thank you for your order! We've received it and it's pending seller confirmation.
                    You'll receive another email once the seller confirms your order.
                </p>
                <div style="background:#f8fafc;border-radius:8px;padding:20px;margin-bottom:24px;">
                    <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
                        <span style="color:#64748b;font-size:13px;font-weight:600;">ORDER ID</span>
                        <span style="color:#1e293b;font-size:13px;font-weight:700;">${order.orderId}</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
                        <span style="color:#64748b;font-size:13px;font-weight:600;">DATE</span>
                        <span style="color:#1e293b;font-size:13px;">${new Date(order.createdAt || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;">
                        <span style="color:#64748b;font-size:13px;font-weight:600;">PAYMENT METHOD</span>
                        <span style="color:#1e293b;font-size:13px;">${order.paymentMethod || 'COD'}</span>
                    </div>
                </div>
                <h3 style="color:#1e293b;font-size:16px;margin:0 0 12px;">Your Items</h3>
                ${productTable(items)}
                ${priceSummary({ subtotal, tax: order.tax || 0, shipping: order.shippingCharge || 0, discount: order.discount || 0, grandTotal: order.grandTotal || order.totalAmount || subtotal })}
                ${ctaButton('VIEW MY ORDER', `${frontendUrl}/orders/${order.orderId}`)}
            </div>
            ${emailFooter()}`)
    };
};
