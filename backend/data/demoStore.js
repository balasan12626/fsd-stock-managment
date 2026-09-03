/**
 * In-Memory Demo Data Store
 * Replaces DynamoDB for demo mode (when DEMO_MODE=true or AWS credentials missing).
 * All data is seeded fresh on server start — great for client demonstrations.
 */

const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

// ─── Seed data ────────────────────────────────────────────────────────────────

const SELLER_ID = 'seller-demo-001';
const SELLER2_ID = 'seller-demo-002';
const CUSTOMER_ID = 'cust-demo-001';
const CUSTOMER2_ID = 'cust-demo-002';

const hashed = bcrypt.hashSync('demo1234', 10);

const SELLERS = [
    {
        sellerId: SELLER_ID,
        companyName: 'TechVault Electronics',
        name: 'Bala Krishnan',
        email: 'seller@demo.com',
        password: hashed,
        phone: '+91 98765 43210',
        address: 'No. 42, Anna Salai, Chennai, Tamil Nadu 600002',
        gstNumber: '33AABCT1234D1Z5',
        logoUrl: 'https://ui-avatars.com/api/?name=TechVault&background=3b82f6&color=fff&size=128',
        role: 'seller',
        createdAt: new Date(Date.now() - 90 * 86400000).toISOString()
    },
    {
        sellerId: SELLER2_ID,
        companyName: 'FreshMart Groceries',
        name: 'Priya Sharma',
        email: 'seller2@demo.com',
        password: hashed,
        phone: '+91 87654 32109',
        address: '15 MG Road, Bengaluru, Karnataka 560001',
        gstNumber: '29AABCF5678E1Z9',
        logoUrl: 'https://ui-avatars.com/api/?name=FreshMart&background=10b981&color=fff&size=128',
        role: 'seller',
        createdAt: new Date(Date.now() - 60 * 86400000).toISOString()
    }
];

const CUSTOMERS = [
    {
        customerId: CUSTOMER_ID,
        email: 'customer@demo.com',
        name: 'Arjun Menon',
        password: hashed,
        phone: '+91 77777 88888',
        role: 'customer',
        isVerified: true,
        createdAt: new Date(Date.now() - 45 * 86400000).toISOString()
    },
    {
        customerId: CUSTOMER2_ID,
        email: 'customer2@demo.com',
        name: 'Kavya Reddy',
        password: hashed,
        phone: '+91 66666 55555',
        role: 'customer',
        isVerified: true,
        createdAt: new Date(Date.now() - 20 * 86400000).toISOString()
    }
];

const PRODUCTS = [
    {
        productId: 'prod-001',
        sellerId: SELLER_ID,
        title: 'Samsung 27" 4K Monitor',
        description: 'Ultra-crisp 27-inch 4K UHD IPS display with 99% sRGB, HDR400, and USB-C connectivity. Ideal for designers and developers.',
        category: 'Monitors',
        brand: 'Samsung',
        sku: 'SAM-MON-4K-27',
        price: 32999,
        costPrice: 24500,
        quantity: 18,
        reservedQuantity: 3,
        soldQuantity: 47,
        lowStockThreshold: 10,
        expiryDate: null,
        imageUrls: [
            'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&q=80',
            'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80'
        ],
        createdAt: new Date(Date.now() - 80 * 86400000).toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        productId: 'prod-002',
        sellerId: SELLER_ID,
        title: 'Logitech MX Keys Wireless Keyboard',
        description: 'Advanced wireless illuminated keyboard with multi-device Bluetooth, smart backlighting, and ergonomic key design. Compatible with Mac and Windows.',
        category: 'Peripherals',
        brand: 'Logitech',
        sku: 'LOG-MX-KEYS-01',
        price: 8499,
        costPrice: 5500,
        quantity: 6,
        reservedQuantity: 1,
        soldQuantity: 83,
        lowStockThreshold: 10,
        expiryDate: null,
        imageUrls: [
            'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80',
            'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=600&q=80'
        ],
        createdAt: new Date(Date.now() - 75 * 86400000).toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        productId: 'prod-003',
        sellerId: SELLER_ID,
        title: 'Sony WH-1000XM5 Headphones',
        description: 'Industry-leading noise cancelling with 30-hr battery life, multipoint connection, and crystal-clear call quality. The ultimate wireless headphones.',
        category: 'Audio',
        brand: 'Sony',
        sku: 'SNY-WH-XM5-BLK',
        price: 24999,
        costPrice: 18000,
        quantity: 24,
        reservedQuantity: 2,
        soldQuantity: 31,
        lowStockThreshold: 8,
        expiryDate: null,
        imageUrls: [
            'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',
            'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&q=80'
        ],
        createdAt: new Date(Date.now() - 70 * 86400000).toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        productId: 'prod-004',
        sellerId: SELLER_ID,
        title: 'Apple Magic Mouse (Space Grey)',
        description: 'Wireless rechargeable mouse with smooth Multi-Touch surface, gesture support, and sleek aluminium design. Works seamlessly with Mac.',
        category: 'Peripherals',
        brand: 'Apple',
        sku: 'APL-MAG-MOUSE-SG',
        price: 6999,
        costPrice: 4800,
        quantity: 42,
        reservedQuantity: 0,
        soldQuantity: 19,
        lowStockThreshold: 12,
        expiryDate: null,
        imageUrls: [
            'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=80'
        ],
        createdAt: new Date(Date.now() - 65 * 86400000).toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        productId: 'prod-005',
        sellerId: SELLER2_ID,
        title: 'Organic Darjeeling Green Tea (500g)',
        description: 'Premium first-flush Darjeeling green tea sourced directly from certified organic farms. Rich in antioxidants with a delicate floral flavour.',
        category: 'Beverages',
        brand: 'TeaRoots',
        sku: 'TRT-DGREEN-500G',
        price: 899,
        costPrice: 350,
        quantity: 120,
        reservedQuantity: 5,
        soldQuantity: 210,
        lowStockThreshold: 30,
        expiryDate: new Date(Date.now() + 45 * 86400000).toISOString().split('T')[0],
        imageUrls: [
            'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&q=80',
            'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=600&q=80'
        ],
        createdAt: new Date(Date.now() - 55 * 86400000).toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        productId: 'prod-006',
        sellerId: SELLER2_ID,
        title: 'Cold-Pressed Virgin Coconut Oil (1L)',
        description: 'Pure, unrefined cold-pressed coconut oil ideal for cooking, skincare, and haircare. No preservatives, no additives — just natural goodness.',
        category: 'Oils & Condiments',
        brand: 'PureHarvest',
        sku: 'PHV-COCO-1L',
        price: 549,
        costPrice: 240,
        quantity: 7,
        reservedQuantity: 2,
        soldQuantity: 178,
        lowStockThreshold: 20,
        expiryDate: new Date(Date.now() + 8 * 86400000).toISOString().split('T')[0],
        imageUrls: [
            'https://images.unsplash.com/photo-1526470498-9ae73c665de8?w=600&q=80'
        ],
        createdAt: new Date(Date.now() - 50 * 86400000).toISOString(),
        updatedAt: new Date().toISOString()
    }
];

// Generate transactions from sold quantities
const TRANSACTIONS = [];
PRODUCTS.forEach(p => {
    for (let i = 0; i < Math.min(p.soldQuantity, 15); i++) {
        TRANSACTIONS.push({
            transactionId: uuidv4(),
            sellerId: p.sellerId,
            productId: p.productId,
            type: 'SALE',
            quantity: -(1 + Math.floor(Math.random() * 3)),
            orderId: `ORD-HIST-${i}`,
            reason: 'Customer order',
            timestamp: new Date(Date.now() - (i * 2 + Math.random() * 3) * 86400000).toISOString()
        });
    }
    TRANSACTIONS.push({
        transactionId: uuidv4(),
        sellerId: p.sellerId,
        productId: p.productId,
        type: 'INITIAL_STOCK',
        quantity: p.quantity + p.soldQuantity,
        reason: 'Initial stock entry',
        timestamp: p.createdAt
    });
});

// Generate realistic orders
const makeOrder = (id, customerId, customerEmail, customerName, sellerId, items, statusHistory, status, daysAgo) => {
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const tax = Math.round(subtotal * 0.18 * 100) / 100;
    const shippingCharge = subtotal > 500 ? 0 : 49;
    const grandTotal = subtotal + tax + shippingCharge;
    const createdAt = new Date(Date.now() - daysAgo * 86400000).toISOString();
    return {
        orderId: id,
        customerId, customerEmail, customerName,
        customerPhone: '+91 99999 00001',
        sellerId,
        items,
        subtotal, tax, shippingCharge, discount: 0, grandTotal, totalAmount: grandTotal,
        paymentMethod: daysAgo % 3 === 0 ? 'COD' : 'UPI',
        paymentStatus: status === 'Placed' ? 'Pending' : 'Paid',
        status,
        statusHistory,
        shippingAddress: { street: '12 Brigade Road', city: 'Bengaluru', state: 'Karnataka', pincode: '560001', country: 'India' },
        createdAt, updatedAt: new Date(Date.now() - (daysAgo - 1) * 86400000).toISOString(),
        confirmedAt: statusHistory.find(h => h.status === 'Confirmed')?.timestamp || null,
        shippedAt: statusHistory.find(h => h.status === 'Shipped')?.timestamp || null,
        deliveredAt: statusHistory.find(h => h.status === 'Delivered')?.timestamp || null,
        cancelledAt: null, trackingNumber: status === 'Shipped' || status === 'Delivered' ? 'DTDC8829101' : null,
        courier: status === 'Shipped' || status === 'Delivered' ? 'DTDC' : null
    };
};

const hist = (steps, startDaysAgo) => steps.map((s, i) => ({
    status: s, timestamp: new Date(Date.now() - (startDaysAgo - i) * 86400000).toISOString(),
    actorRole: i === 0 ? 'customer' : 'seller', actorId: i === 0 ? CUSTOMER_ID : SELLER_ID
}));

const ORDERS = [
    makeOrder('ORD-1048', CUSTOMER_ID, 'customer@demo.com', 'Arjun Menon', SELLER_ID,
        [{ ...PRODUCTS[0], quantity: 1, price: 32999 }, { ...PRODUCTS[3], quantity: 1, price: 6999 }],
        hist(['Placed', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Delivered'], 14),
        'Delivered', 14),

    makeOrder('ORD-1049', CUSTOMER2_ID, 'customer2@demo.com', 'Kavya Reddy', SELLER_ID,
        [{ ...PRODUCTS[1], quantity: 2, price: 8499 }],
        hist(['Placed', 'Confirmed', 'Processing', 'Packed', 'Shipped'], 5),
        'Shipped', 5),

    makeOrder('ORD-1050', CUSTOMER_ID, 'customer@demo.com', 'Arjun Menon', SELLER_ID,
        [{ ...PRODUCTS[2], quantity: 1, price: 24999 }],
        hist(['Placed', 'Confirmed', 'Processing'], 3),
        'Processing', 3),

    makeOrder('ORD-1051', CUSTOMER2_ID, 'customer2@demo.com', 'Kavya Reddy', SELLER_ID,
        [{ ...PRODUCTS[3], quantity: 1, price: 6999 }, { ...PRODUCTS[1], quantity: 1, price: 8499 }],
        hist(['Placed', 'Confirmed'], 1),
        'Confirmed', 1),

    makeOrder('ORD-1052', CUSTOMER_ID, 'customer@demo.com', 'Arjun Menon', SELLER2_ID,
        [{ ...PRODUCTS[4], quantity: 3, price: 899 }, { ...PRODUCTS[5], quantity: 2, price: 549 }],
        hist(['Placed'], 0),
        'Placed', 0),

    makeOrder('ORD-1053', CUSTOMER2_ID, 'customer2@demo.com', 'Kavya Reddy', SELLER_ID,
        [{ ...PRODUCTS[2], quantity: 1, price: 24999 }],
        [
            { status: 'Placed', timestamp: new Date(Date.now() - 10 * 86400000).toISOString(), actorRole: 'customer' },
            { status: 'Confirmed', timestamp: new Date(Date.now() - 9 * 86400000).toISOString(), actorRole: 'seller' },
            { status: 'Cancelled', timestamp: new Date(Date.now() - 8 * 86400000).toISOString(), actorRole: 'seller', note: 'Out of stock temporarily' }
        ],
        'Cancelled', 8),

    makeOrder('ORD-1054', CUSTOMER_ID, 'customer@demo.com', 'Arjun Menon', SELLER_ID,
        [{ ...PRODUCTS[0], quantity: 1, price: 32999 }],
        hist(['Placed', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Delivered'], 30),
        'Delivered', 30),

    makeOrder('ORD-1055', CUSTOMER2_ID, 'customer2@demo.com', 'Kavya Reddy', SELLER2_ID,
        [{ ...PRODUCTS[5], quantity: 5, price: 549 }],
        hist(['Placed', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Delivered'], 20),
        'Delivered', 20)
];

const NOTIFICATIONS = [
    { notificationId: uuidv4(), sellerId: SELLER_ID, type: 'NEW_ORDER', title: 'New Order Received', message: 'Order ORD-1052 from Arjun Menon — ₹4,794', isRead: false, createdAt: new Date(Date.now() - 2 * 3600000).toISOString() },
    { notificationId: uuidv4(), sellerId: SELLER_ID, type: 'LOW_STOCK', title: 'Low Stock: Logitech MX Keys Keyboard', message: 'Only 6 units remaining (threshold: 10). Consider restocking.', isRead: false, createdAt: new Date(Date.now() - 5 * 3600000).toISOString() },
    { notificationId: uuidv4(), sellerId: SELLER_ID, type: 'ORDER_CONFIRMED', title: 'Order Confirmed', message: 'Order ORD-1051 confirmed successfully. Email sent to customer.', isRead: true, createdAt: new Date(Date.now() - 8 * 3600000).toISOString() },
    { notificationId: uuidv4(), sellerId: SELLER2_ID, type: 'LOW_STOCK', title: 'Low Stock: Coconut Oil', message: 'Only 7 units remaining (threshold: 20). AI recommends reordering 50 units.', isRead: false, createdAt: new Date(Date.now() - 1 * 3600000).toISOString() }
];

const SUPPLIERS = [
    { supplierId: 'sup-001', sellerId: SELLER_ID, companyName: 'Samsung India Electronics', contactPerson: 'Rajiv Kumar', email: 'supply@samsung.in', phone: '+91 11 4444 5555', address: 'DLF Cyber City, Gurugram, Haryana', products: ['prod-001'], averageDeliveryDays: 5, status: 'Active', totalPurchases: 450000, lastPurchase: new Date(Date.now() - 15 * 86400000).toISOString(), createdAt: new Date(Date.now() - 85 * 86400000).toISOString() },
    { supplierId: 'sup-002', sellerId: SELLER_ID, companyName: 'Logitech Authorized Distributor', contactPerson: 'Meena Iyer', email: 'orders@logitechdist.in', phone: '+91 80 2222 3333', address: 'Koramangala, Bengaluru, Karnataka', products: ['prod-002', 'prod-004'], averageDeliveryDays: 4, status: 'Active', totalPurchases: 180000, lastPurchase: new Date(Date.now() - 22 * 86400000).toISOString(), createdAt: new Date(Date.now() - 78 * 86400000).toISOString() },
    { supplierId: 'sup-003', sellerId: SELLER2_ID, companyName: 'Darjeeling Tea Board', contactPerson: 'Suresh Gupta', email: 'bulk@teaboard.in', phone: '+91 354 222 1111', address: 'Chowrasta, Darjeeling, West Bengal', products: ['prod-005'], averageDeliveryDays: 7, status: 'Active', totalPurchases: 85000, lastPurchase: new Date(Date.now() - 10 * 86400000).toISOString(), createdAt: new Date(Date.now() - 55 * 86400000).toISOString() }
];

const PURCHASE_ORDERS = [
    { purchaseOrderId: 'PO-2041', sellerId: SELLER_ID, supplierId: 'sup-001', productId: 'prod-001', currentStock: 18, recommendedQuantity: 30, approvedQuantity: 30, expectedDelivery: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0], totalCost: 735000, status: 'Approved', createdAt: new Date(Date.now() - 2 * 86400000).toISOString() },
    { purchaseOrderId: 'PO-2042', sellerId: SELLER_ID, supplierId: 'sup-002', productId: 'prod-002', currentStock: 6, recommendedQuantity: 50, approvedQuantity: null, expectedDelivery: null, totalCost: 275000, status: 'Recommended', createdAt: new Date(Date.now() - 1 * 86400000).toISOString() },
    { purchaseOrderId: 'PO-2043', sellerId: SELLER2_ID, supplierId: 'sup-003', productId: 'prod-006', currentStock: 7, recommendedQuantity: 80, approvedQuantity: 80, expectedDelivery: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0], totalCost: 19200, status: 'Ordered', createdAt: new Date(Date.now() - 3 * 86400000).toISOString() }
];

const EMAIL_LOGS = [];
const AUDIT_LOGS = [];
const AUTOMATION_SETTINGS = {};
const RETURNS = [];
const ADMINS = [
    { adminId: 'admin-demo-001', email: 'admin@demo.com', password: hashed, name: 'Platform Admin', role: 'admin', status: 'active', createdAt: new Date(Date.now() - 100 * 86400000).toISOString() }
];
const CARTS = {};

// ─── In-memory DB class ───────────────────────────────────────────────────────

class DemoStore {
    constructor() {
        this.sellers = [...SELLERS];
        this.customers = [...CUSTOMERS];
        this.products = [...PRODUCTS];
        this.orders = [...ORDERS];
        this.transactions = [...TRANSACTIONS];
        this.notifications = [...NOTIFICATIONS];
        this.suppliers = [...SUPPLIERS];
        this.purchaseOrders = [...PURCHASE_ORDERS];
        this.emailLogs = [...EMAIL_LOGS];
        this.auditLogs = [...AUDIT_LOGS];
        this.automationSettings = { ...AUTOMATION_SETTINGS };
        this.returns = [...RETURNS];
        this.admins = [...ADMINS];
        this.carts = { ...CARTS };
        this.reviews = [];
    }

    // ── Sellers ──────────────────────────────────────────────────────────────
    getSeller(id) { return this.sellers.find(s => s.sellerId === id); }
    getSellerByEmail(email) { return this.sellers.find(s => s.email === email); }
    saveSeller(s) { const i = this.sellers.findIndex(x => x.sellerId === s.sellerId); i >= 0 ? this.sellers[i] = s : this.sellers.push(s); return s; }

    // ── Customers ──────────────────────────────────────────────────────────────
    getCustomer(email) { return this.customers.find(c => c.email === email); }
    getCustomerById(id) { return this.customers.find(c => c.customerId === id); }
    saveCustomer(c) { const i = this.customers.findIndex(x => x.email === c.email); i >= 0 ? this.customers[i] = c : this.customers.push(c); return c; }

    // ── Products ─────────────────────────────────────────────────────────────
    getAllProducts() { return this.products; }
    getProduct(id) { return this.products.find(p => p.productId === id); }
    getSellerProducts(sellerId) { return this.products.filter(p => p.sellerId === sellerId); }
    saveProduct(p) { const i = this.products.findIndex(x => x.productId === p.productId); i >= 0 ? this.products[i] = p : this.products.push(p); return p; }
    deleteProduct(id) { this.products = this.products.filter(p => p.productId !== id); }

    // ── Orders ───────────────────────────────────────────────────────────────
    getAllOrders() { return this.orders; }
    getOrder(id) { return this.orders.find(o => o.orderId === id); }
    getOrdersByEmail(email) { return this.orders.filter(o => o.customerEmail === email); }
    getSellerOrders(sellerId) { return this.orders.filter(o => o.sellerId === sellerId || (o.items || []).some(i => i.sellerId === sellerId)); }
    saveOrder(o) { const i = this.orders.findIndex(x => x.orderId === o.orderId); i >= 0 ? this.orders[i] = o : this.orders.push(o); return o; }

    // ── Transactions ─────────────────────────────────────────────────────────
    getSellerTransactions(sellerId) { return this.transactions.filter(t => t.sellerId === sellerId); }
    saveTransaction(t) { this.transactions.push(t); return t; }

    // ── Notifications ────────────────────────────────────────────────────────
    getSellerNotifications(sellerId) { return this.notifications.filter(n => n.sellerId === sellerId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); }
    saveNotification(n) { this.notifications.unshift(n); return n; }
    updateNotification(id, updates) { const i = this.notifications.findIndex(n => n.notificationId === id); if (i >= 0) this.notifications[i] = { ...this.notifications[i], ...updates }; }

    // ── Suppliers ────────────────────────────────────────────────────────────
    getSellerSuppliers(sellerId) { return this.suppliers.filter(s => s.sellerId === sellerId); }
    saveSupplier(s) { const i = this.suppliers.findIndex(x => x.supplierId === s.supplierId); i >= 0 ? this.suppliers[i] = s : this.suppliers.push(s); return s; }
    deleteSupplier(id) { this.suppliers = this.suppliers.filter(s => s.supplierId !== id); }

    // ── Purchase Orders ──────────────────────────────────────────────────────
    getSellerPOs(sellerId) { return this.purchaseOrders.filter(p => p.sellerId === sellerId); }
    getPO(id) { return this.purchaseOrders.find(p => p.purchaseOrderId === id); }
    savePO(p) { const i = this.purchaseOrders.findIndex(x => x.purchaseOrderId === p.purchaseOrderId); i >= 0 ? this.purchaseOrders[i] = p : this.purchaseOrders.push(p); return p; }

    // ── Email Logs ───────────────────────────────────────────────────────────
    saveEmailLog(l) { this.emailLogs.push(l); }
    getEmailLog(orderId, type) { return this.emailLogs.find(l => l.orderId === orderId && l.type === type && l.status === 'SENT'); }

    // ── Audit Logs ───────────────────────────────────────────────────────────
    saveAuditLog(l) { this.auditLogs.unshift(l); }
    getAuditLogs() { return this.auditLogs; }

    // ── Automation Settings ──────────────────────────────────────────────────
    getAutomation(sellerId) { return this.automationSettings[sellerId] || null; }
    saveAutomation(sellerId, settings) { this.automationSettings[sellerId] = settings; }

    // ── Returns ──────────────────────────────────────────────────────────────
    getCustomerReturns(customerId) { return this.returns.filter(r => r.customerId === customerId); }
    saveReturn(r) { const i = this.returns.findIndex(x => x.returnId === r.returnId); i >= 0 ? this.returns[i] = r : this.returns.push(r); return r; }

    // ── Carts ────────────────────────────────────────────────────────────────
    getCart(email) { return this.carts[email] || []; }
    saveCart(email, items) { this.carts[email] = items; }

    // ── Reviews ──────────────────────────────────────────────────────────────
    getProductReviews(productId) { return this.reviews.filter(r => r.productId === productId); }
    saveReview(r) { this.reviews.push(r); return r; }

    // ── Admins ───────────────────────────────────────────────────────────────
    getAdmin(email) { return this.admins.find(a => a.email === email); }
    getAllAdmins() { return this.admins.map(a => ({ ...a, password: undefined })); }
    saveAdmin(a) { const i = this.admins.findIndex(x => x.adminId === a.adminId); i >= 0 ? this.admins[i] = a : this.admins.push(a); return a; }
}

const store = new DemoStore();
module.exports = store;
