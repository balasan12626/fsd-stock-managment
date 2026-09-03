/**
 * PDF Invoice generation using pdfkit.
 * Returns a Buffer containing the PDF.
 */
const PDFDocument = require('pdfkit');
const { v4: uuidv4 } = require('uuid');

function formatCurrency(amount) {
    const n = parseFloat(amount) || 0;
    return `INR ${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function generateInvoicePdf(order) {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ margin: 50, size: 'A4' });
        const buffers = [];
        doc.on('data', chunk => buffers.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(buffers)));
        doc.on('error', reject);

        const invoiceNumber = `INV-${order.orderId}`;
        const issueDate = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

        // ── Header ──────────────────────────────────────────────────────────────
        doc.rect(0, 0, doc.page.width, 100).fill('#1a1a2e');
        doc.fill('#ffffff').fontSize(22).font('Helvetica-Bold').text('STOCKPILOT AI', 50, 30);
        doc.fontSize(10).font('Helvetica').text('Intelligent Inventory & Commerce Platform', 50, 55);
        doc.fill('#3b82f6').fontSize(14).font('Helvetica-Bold').text('TAX INVOICE', doc.page.width - 170, 40);

        doc.fill('#1e293b').moveDown(4);

        // ── Invoice metadata ────────────────────────────────────────────────────
        const col1 = 50, col2 = 300;
        let y = 120;
        const row = (label, value, x, yy) => {
            doc.fill('#64748b').fontSize(9).font('Helvetica-Bold').text(label, x, yy);
            doc.fill('#1e293b').fontSize(10).font('Helvetica').text(String(value || ''), x, yy + 14);
        };

        row('INVOICE NUMBER', invoiceNumber, col1, y);
        row('ORDER ID', order.orderId, col2, y);
        y += 45;
        row('ISSUE DATE', issueDate, col1, y);
        row('PAYMENT STATUS', order.paymentStatus || 'Pending', col2, y);
        y += 45;
        row('PAYMENT METHOD', order.paymentMethod || 'COD', col1, y);

        // Divider
        y += 40;
        doc.moveTo(50, y).lineTo(doc.page.width - 50, y).strokeColor('#e2e8f0').stroke();
        y += 15;

        // ── Bill to ─────────────────────────────────────────────────────────────
        doc.fill('#1e293b').fontSize(12).font('Helvetica-Bold').text('BILL TO', col1, y);
        y += 18;
        const addr = order.shippingAddress || {};
        doc.fill('#475569').fontSize(10).font('Helvetica').text(order.customerName || '', col1, y);
        doc.text(order.customerEmail || '', col1, y + 14);
        doc.text([addr.street || addr.address, addr.city, addr.state, addr.pincode || addr.zip, addr.country || 'India'].filter(Boolean).join(', '), col1, y + 28, { width: 240 });

        y += 80;

        // ── Items table ─────────────────────────────────────────────────────────
        doc.fill('#1e293b').fontSize(12).font('Helvetica-Bold').text('ORDER ITEMS', col1, y);
        y += 20;

        // Table header
        doc.rect(50, y, doc.page.width - 100, 24).fill('#1a1a2e');
        doc.fill('#ffffff').fontSize(9).font('Helvetica-Bold')
            .text('PRODUCT', 55, y + 8)
            .text('QTY', 330, y + 8)
            .text('UNIT PRICE', 380, y + 8)
            .text('TOTAL', 470, y + 8);
        y += 30;

        const items = order.items || [];
        items.forEach((item, idx) => {
            const bg = idx % 2 === 0 ? '#f8fafc' : '#ffffff';
            doc.rect(50, y - 4, doc.page.width - 100, 22).fill(bg);
            doc.fill('#1e293b').fontSize(9).font('Helvetica')
                .text(item.title || item.name || 'Product', 55, y, { width: 260 })
                .text(String(item.quantity || 0), 330, y)
                .text(formatCurrency(item.price), 370, y)
                .text(formatCurrency((parseFloat(item.price) || 0) * (item.quantity || 1)), 455, y);
            y += 22;
        });

        y += 10;
        doc.moveTo(50, y).lineTo(doc.page.width - 50, y).strokeColor('#e2e8f0').stroke();
        y += 15;

        // ── Price summary ────────────────────────────────────────────────────────
        const subtotal = items.reduce((s, i) => s + (parseFloat(i.price) || 0) * (i.quantity || 1), 0);
        const summaryX = 380;
        const addLine = (label, value, bold = false) => {
            doc.fill('#64748b').fontSize(9).font(bold ? 'Helvetica-Bold' : 'Helvetica').text(label, summaryX, y);
            doc.fill(bold ? '#3b82f6' : '#1e293b').fontSize(bold ? 11 : 9).font(bold ? 'Helvetica-Bold' : 'Helvetica').text(value, 470, y);
            y += 18;
        };
        addLine('Subtotal', formatCurrency(subtotal));
        if (order.discount > 0) addLine('Discount', `-${formatCurrency(order.discount)}`);
        addLine('Tax', formatCurrency(order.tax || 0));
        addLine('Shipping', order.shippingCharge > 0 ? formatCurrency(order.shippingCharge) : 'Free');
        y += 5;
        doc.moveTo(summaryX, y).lineTo(doc.page.width - 50, y).strokeColor('#e2e8f0').stroke();
        y += 8;
        addLine('GRAND TOTAL', formatCurrency(order.grandTotal || order.totalAmount || subtotal), true);

        // ── Footer ───────────────────────────────────────────────────────────────
        const footerY = doc.page.height - 80;
        doc.moveTo(50, footerY).lineTo(doc.page.width - 50, footerY).strokeColor('#e2e8f0').stroke();
        doc.fill('#94a3b8').fontSize(8).text(
            'Thank you for your business! For questions, contact support@stockpilot.ai',
            50, footerY + 10, { align: 'center', width: doc.page.width - 100 }
        );
        doc.text(`© ${new Date().getFullYear()} StockPilot AI — All rights reserved`, 50, footerY + 24, { align: 'center', width: doc.page.width - 100 });

        doc.end();
    });
}

module.exports = { generateInvoicePdf };
