const { emailHeader, emailFooter, ctaButton, wrapEmail, formatCurrency } = require('./emailComponents');

module.exports = function dailyReportEmail({ seller, stats, date }) {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

    return {
        subject: `📊 Daily Sales Report — ${date || new Date().toLocaleDateString('en-IN')}`,
        html: wrapEmail(`
            ${emailHeader('DAILY REPORT')}
            <div style="padding:36px 40px;">
                <h2 style="color:#1e293b;margin:0 0 4px;font-size:22px;">Hi ${seller.companyName || 'Seller'},</h2>
                <p style="color:#64748b;font-size:14px;margin:0 0 28px;">Here's your daily business summary for ${date || new Date().toLocaleDateString('en-IN')}</p>

                <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:24px;">
                    ${[
                        { label: 'Revenue', value: formatCurrency(stats.revenue || 0), color: '#3b82f6' },
                        { label: 'Orders', value: stats.orders || 0, color: '#16a34a' },
                        { label: 'Units Sold', value: stats.unitsSold || 0, color: '#8b5cf6' },
                        { label: 'Avg Order Value', value: formatCurrency(stats.avgOrderValue || 0), color: '#f59e0b' }
                    ].map(k => `<div style="background:#f8fafc;border-radius:8px;padding:16px;text-align:center;">
                        <p style="color:#64748b;font-size:12px;font-weight:600;margin:0 0 6px;text-transform:uppercase;">${k.label}</p>
                        <p style="color:${k.color};font-size:22px;font-weight:800;margin:0;">${k.value}</p>
                    </div>`).join('')}
                </div>

                ${stats.lowStockItems?.length ? `<div style="background:#fff7ed;border-radius:8px;padding:16px;margin-bottom:24px;">
                    <p style="color:#9a3412;font-weight:700;font-size:14px;margin:0 0 8px;">⚠️ Low Stock Items (${stats.lowStockItems.length})</p>
                    ${stats.lowStockItems.map(p => `<p style="color:#c2410c;font-size:13px;margin:4px 0;">${p.title} — ${p.quantity} left</p>`).join('')}
                </div>` : ''}

                ${ctaButton('VIEW FULL DASHBOARD', `${frontendUrl}/sell/dashboard`)}
            </div>
            ${emailFooter()}`)
    };
};
