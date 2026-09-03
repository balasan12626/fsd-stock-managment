const { emailHeader, emailFooter, ctaButton, wrapEmail } = require('./emailComponents');

module.exports = function expiryAlertEmail({ seller, products }) {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

    const rows = products.map(p => {
        const daysLeft = Math.ceil((new Date(p.expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
        const color = daysLeft <= 1 ? '#dc2626' : daysLeft <= 7 ? '#ea580c' : '#d97706';
        return `<tr>
            <td style="padding:12px 16px;border-bottom:1px solid #e2e8f0;font-size:14px;color:#1e293b;">${p.title}</td>
            <td style="padding:12px 16px;border-bottom:1px solid #e2e8f0;font-size:14px;color:#475569;text-align:center;">${p.quantity}</td>
            <td style="padding:12px 16px;border-bottom:1px solid #e2e8f0;font-size:14px;color:${color};font-weight:700;text-align:center;">${daysLeft <= 0 ? 'EXPIRED' : `${daysLeft} days`}</td>
            <td style="padding:12px 16px;border-bottom:1px solid #e2e8f0;font-size:14px;color:#475569;text-align:center;">${p.expiryDate}</td>
        </tr>`;
    }).join('');

    return {
        subject: `⚠️ Expiry Alert — ${products.length} product(s) expiring soon`,
        html: wrapEmail(`
            ${emailHeader('EXPIRY ALERT')}
            <div style="padding:36px 40px;">
                <h2 style="color:#1e293b;margin:0 0 8px;font-size:22px;">Hi ${seller.companyName || 'Seller'},</h2>
                <p style="color:#475569;font-size:15px;line-height:1.6;margin:0 0 24px;">
                    The following products are approaching their expiry date and may require immediate action.
                </p>
                <table style="width:100%;border-collapse:collapse;margin:16px 0;">
                    <thead>
                        <tr style="background:#fef3c7;">
                            <th style="padding:12px 16px;text-align:left;font-size:13px;color:#92400e;font-weight:700;">Product</th>
                            <th style="padding:12px 16px;text-align:center;font-size:13px;color:#92400e;font-weight:700;">Stock</th>
                            <th style="padding:12px 16px;text-align:center;font-size:13px;color:#92400e;font-weight:700;">Days Left</th>
                            <th style="padding:12px 16px;text-align:center;font-size:13px;color:#92400e;font-weight:700;">Expiry Date</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
                ${ctaButton('MANAGE PRODUCTS', `${frontendUrl}/sell/dashboard`)}
            </div>
            ${emailFooter()}`)
    };
};
