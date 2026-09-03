const { emailHeader, emailFooter, ctaButton, wrapEmail } = require('./emailComponents');

module.exports = function lowStockEmail({ seller, product, forecast = null }) {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

    return {
        subject: `⚠️ Low Stock Alert — ${product.title}`,
        html: wrapEmail(`
            ${emailHeader('LOW STOCK ALERT')}
            <div style="padding:36px 40px;">
                <h2 style="color:#1e293b;margin:0 0 8px;font-size:22px;">Hi ${seller.companyName || 'Seller'},</h2>
                <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:8px;padding:20px;margin-bottom:24px;">
                    <p style="color:#9a3412;font-size:15px;font-weight:700;margin:0 0 4px;">⚠️ ${product.title} is running low on stock!</p>
                    <p style="color:#c2410c;font-size:13px;margin:0;">Immediate restocking may be required.</p>
                </div>
                <table style="width:100%;border-collapse:collapse;margin:16px 0;">
                    <tr>
                        <td style="padding:10px;background:#f8fafc;color:#64748b;font-size:13px;font-weight:600;">Current Stock</td>
                        <td style="padding:10px;color:#dc2626;font-size:14px;font-weight:700;">${product.quantity} units</td>
                    </tr>
                    <tr>
                        <td style="padding:10px;color:#64748b;font-size:13px;font-weight:600;">Low Stock Threshold</td>
                        <td style="padding:10px;color:#1e293b;font-size:14px;">${product.lowStockThreshold || 10} units</td>
                    </tr>
                    ${forecast ? `<tr>
                        <td style="padding:10px;background:#f8fafc;color:#64748b;font-size:13px;font-weight:600;">Avg Daily Sales</td>
                        <td style="padding:10px;color:#1e293b;font-size:14px;">${forecast.avgDailySales || 'N/A'} units/day</td>
                    </tr>
                    <tr>
                        <td style="padding:10px;color:#64748b;font-size:13px;font-weight:600;">Days Until Stockout</td>
                        <td style="padding:10px;color:#dc2626;font-size:14px;font-weight:700;">${forecast.daysUntilStockout || 'N/A'} days</td>
                    </tr>
                    <tr>
                        <td style="padding:10px;background:#f8fafc;color:#64748b;font-size:13px;font-weight:600;">Recommended Reorder</td>
                        <td style="padding:10px;color:#3b82f6;font-size:14px;font-weight:700;">${forecast.recommendedReorder || 'N/A'} units</td>
                    </tr>` : ''}
                </table>
                ${ctaButton('MANAGE INVENTORY', `${frontendUrl}/sell/dashboard`)}
            </div>
            ${emailFooter()}`)
    };
};
