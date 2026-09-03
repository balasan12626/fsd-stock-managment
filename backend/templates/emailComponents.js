/**
 * Shared HTML email building blocks (inline CSS for Gmail/Outlook compatibility)
 */

const formatCurrency = (amount) => {
    const n = parseFloat(amount) || 0;
    return `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const emailHeader = (title = 'StockPilot AI') => `
<div style="background:linear-gradient(135deg,#1a1a2e 0%,#16213e 100%);padding:40px 40px 30px;text-align:center;border-radius:12px 12px 0 0;">
  <div style="display:inline-flex;align-items:center;gap:10px;margin-bottom:16px;">
    <div style="width:40px;height:40px;background:#3b82f6;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;">
      <span style="color:#fff;font-size:20px;font-weight:bold;">S</span>
    </div>
    <span style="color:#ffffff;font-size:22px;font-weight:700;letter-spacing:1px;">StockPilot AI</span>
  </div>
  <div style="display:inline-block;background:#3b82f6;color:#ffffff;font-size:13px;font-weight:700;letter-spacing:3px;padding:6px 20px;border-radius:20px;">${title}</div>
</div>`;

const emailFooter = () => `
<div style="background:#f8fafc;padding:30px 40px;text-align:center;border-top:1px solid #e2e8f0;border-radius:0 0 12px 12px;">
  <p style="color:#64748b;font-size:13px;margin:0 0 8px;">Need help? Contact us at <a href="mailto:support@stockpilot.ai" style="color:#3b82f6;text-decoration:none;">support@stockpilot.ai</a></p>
  <p style="color:#94a3b8;font-size:12px;margin:0;">© ${new Date().getFullYear()} StockPilot AI — Intelligent Inventory & Commerce Automation Platform. All rights reserved.</p>
  <p style="color:#cbd5e1;font-size:11px;margin:8px 0 0;">This is an automated transactional email. Please do not reply directly.</p>
</div>`;

const ctaButton = (text, url) => `
<div style="text-align:center;margin:28px 0;">
  <a href="${url}" style="background:#3b82f6;color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:8px;font-weight:700;font-size:15px;display:inline-block;letter-spacing:0.5px;">${text}</a>
</div>`;

const productTable = (items) => {
    const rows = items.map(item => `
    <tr>
      <td style="padding:12px 16px;border-bottom:1px solid #e2e8f0;color:#1e293b;font-size:14px;">${item.title || item.name || 'Product'}</td>
      <td style="padding:12px 16px;border-bottom:1px solid #e2e8f0;color:#475569;font-size:14px;text-align:center;">${item.quantity}</td>
      <td style="padding:12px 16px;border-bottom:1px solid #e2e8f0;color:#475569;font-size:14px;text-align:right;">${formatCurrency(item.price)}</td>
      <td style="padding:12px 16px;border-bottom:1px solid #e2e8f0;color:#1e293b;font-size:14px;text-align:right;font-weight:600;">${formatCurrency((parseFloat(item.price) || 0) * (item.quantity || 1))}</td>
    </tr>`).join('');

    return `
<table style="width:100%;border-collapse:collapse;margin:20px 0;">
  <thead>
    <tr style="background:#f1f5f9;">
      <th style="padding:12px 16px;text-align:left;font-size:13px;color:#64748b;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">Product</th>
      <th style="padding:12px 16px;text-align:center;font-size:13px;color:#64748b;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">Qty</th>
      <th style="padding:12px 16px;text-align:right;font-size:13px;color:#64748b;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">Unit Price</th>
      <th style="padding:12px 16px;text-align:right;font-size:13px;color:#64748b;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">Total</th>
    </tr>
  </thead>
  <tbody>${rows}</tbody>
</table>`;
};

const priceSummary = ({ subtotal = 0, discount = 0, tax = 0, shipping = 0, grandTotal = 0 }) => `
<div style="background:#f8fafc;border-radius:8px;padding:20px;margin:20px 0;">
  <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
    <span style="color:#64748b;font-size:14px;">Subtotal</span>
    <span style="color:#1e293b;font-size:14px;">${formatCurrency(subtotal)}</span>
  </div>
  ${discount > 0 ? `<div style="display:flex;justify-content:space-between;margin-bottom:10px;">
    <span style="color:#16a34a;font-size:14px;">Discount</span>
    <span style="color:#16a34a;font-size:14px;">-${formatCurrency(discount)}</span>
  </div>` : ''}
  <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
    <span style="color:#64748b;font-size:14px;">Tax</span>
    <span style="color:#1e293b;font-size:14px;">${formatCurrency(tax)}</span>
  </div>
  <div style="display:flex;justify-content:space-between;margin-bottom:16px;padding-bottom:16px;border-bottom:1px solid #e2e8f0;">
    <span style="color:#64748b;font-size:14px;">Shipping</span>
    <span style="color:#1e293b;font-size:14px;">${shipping === 0 ? 'Free' : formatCurrency(shipping)}</span>
  </div>
  <div style="display:flex;justify-content:space-between;">
    <span style="color:#1e293b;font-size:16px;font-weight:700;">Grand Total</span>
    <span style="color:#3b82f6;font-size:18px;font-weight:800;">${formatCurrency(grandTotal)}</span>
  </div>
</div>`;

const orderTimeline = (currentStatus) => {
    const steps = ['Placed', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Delivered'];
    const currentIdx = steps.findIndex(s => s.toLowerCase() === (currentStatus || '').toLowerCase());

    const stepHtml = steps.map((step, idx) => {
        const done = idx < currentIdx;
        const active = idx === currentIdx;
        const color = done ? '#16a34a' : active ? '#3b82f6' : '#cbd5e1';
        const bg = done ? '#dcfce7' : active ? '#dbeafe' : '#f1f5f9';
        const symbol = done ? '✓' : active ? '●' : '○';
        return `<div style="text-align:center;flex:1;">
          <div style="width:32px;height:32px;background:${bg};border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 6px;color:${color};font-weight:700;font-size:14px;">${symbol}</div>
          <div style="font-size:11px;color:${color};font-weight:${active ? '700' : '500'};">${step}</div>
        </div>`;
    }).join('<div style="flex:0 0 20px;height:2px;background:#e2e8f0;align-self:flex-start;margin-top:16px;"></div>');

    return `<div style="display:flex;align-items:flex-start;justify-content:space-between;margin:20px 0;">${stepHtml}</div>`;
};

const wrapEmail = (bodyHtml) => `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<title>StockPilot AI</title>
</head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Oxygen,Ubuntu,Cantarell,sans-serif;">
  <div style="max-width:620px;margin:40px auto;background:#ffffff;border-radius:12px;box-shadow:0 4px 24px rgba(0,0,0,0.08);overflow:hidden;">
    ${bodyHtml}
  </div>
</body>
</html>`;

module.exports = { emailHeader, emailFooter, ctaButton, productTable, priceSummary, orderTimeline, wrapEmail, formatCurrency };
