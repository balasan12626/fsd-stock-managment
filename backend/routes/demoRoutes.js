/**
 * Demo Routes — full working API backed by in-memory store.
 * No AWS, no DynamoDB, no S3. Perfect for client demonstrations.
 */
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const store = require('../data/demoStore');
const { generateToken, verifyToken } = require('../utils/tokenUtils');
const logger = require('../utils/logger');
const { success, error } = require('../utils/response');

// ─── Auth helpers ─────────────────────────────────────────────────────────────
function authSeller(req) {
    const h = req.headers.authorization;
    if (!h?.startsWith('Bearer ')) return null;
    try {
        const p = verifyToken(h.slice(7));
        if (p.role !== 'seller') return null;
        return store.getSeller(p.sellerId);
    } catch { return null; }
}

function authCustomer(req) {
    const h = req.headers.authorization;
    if (!h?.startsWith('Bearer ')) return null;
    try {
        const p = verifyToken(h.slice(7));
        if (p.role !== 'customer') return null;
        return store.getCustomerById(p.customerId);
    } catch { return null; }
}

function authAny(req) {
    const h = req.headers.authorization;
    if (!h?.startsWith('Bearer ')) return null;
    try { return verifyToken(h.slice(7)); } catch { return null; }
}

function authAdmin(req) {
    const h = req.headers.authorization;
    if (!h?.startsWith('Bearer ')) return null;
    try {
        const p = verifyToken(h.slice(7));
        if (!['admin', 'superadmin'].includes(p.role)) return null;
        return p;
    } catch { return null; }
}

// ─── Health ───────────────────────────────────────────────────────────────────
router.get('/health', (_req, res) => res.json({ success: true, status: 'Operational', mode: 'DEMO', version: '2.0.0 — StockPilot AI' }));

// ─── Seller Auth ──────────────────────────────────────────────────────────────
router.post('/seller/register', async (req, res) => {
    try {
        const { companyName, gstNumber, email, phone, address, password } = req.body;
        if (!companyName || !email || !password) return error(res, 'companyName, email and password are required.', 400);
        if (store.getSellerByEmail(email)) return error(res, 'Email already registered.', 409);
        const hashed = await bcrypt.hash(password, 10);
        const seller = { sellerId: uuidv4(), companyName, gstNumber: gstNumber || '', email, phone: phone || '', address: address || '', password: hashed, logoUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(companyName)}&background=3b82f6&color=fff&size=128`, role: 'seller', createdAt: new Date().toISOString() };
        store.saveSeller(seller);
        const token = generateToken({ sellerId: seller.sellerId, email, companyName, role: 'seller' });
        return success(res, { token, seller: { ...seller, password: undefined } }, 'Registered.', 201);
    } catch (e) { return error(res, 'Registration failed.', 500, e.message); }
});

router.post('/seller/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return error(res, 'Email and password required.', 400);
        const seller = store.getSellerByEmail(email);
        if (!seller) return error(res, 'Invalid credentials.', 400);
        const ok = await bcrypt.compare(password, seller.password);
        if (!ok) return error(res, 'Invalid credentials.', 400);
        const token = generateToken({ sellerId: seller.sellerId, email, companyName: seller.companyName, role: 'seller' });
        return success(res, { token, seller: { ...seller, password: undefined } });
    } catch (e) { return error(res, 'Login failed.', 500, e.message); }
});

router.get('/seller/profile', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    return success(res, { seller: { ...s, password: undefined } });
});

// ─── Admin Auth ───────────────────────────────────────────────────────────────
router.post('/admin/register', async (req, res) => {
    const { email, password, name } = req.body;
    if (!email || !password) return error(res, 'Email and password required.', 400);
    const hashed = await bcrypt.hash(password, 10);
    const admin = { adminId: uuidv4(), email, password: hashed, name: name || 'Admin', role: 'admin', status: 'active', createdAt: new Date().toISOString() };
    store.saveAdmin(admin);
    const token = generateToken({ adminId: admin.adminId, email, role: 'admin' });
    return success(res, { token, admin: { ...admin, password: undefined } }, 'Admin created.', 201);
});

router.post('/admin/login', async (req, res) => {
    const { email, password } = req.body;
    const admin = store.getAdmin(email);
    if (!admin) return error(res, 'Invalid credentials.', 400);
    const ok = await bcrypt.compare(password, admin.password);
    if (!ok) return error(res, 'Invalid credentials.', 400);
    const token = generateToken({ adminId: admin.adminId, email, role: 'admin' });
    return success(res, { token, admin: { ...admin, password: undefined } });
});

router.get('/admin/profile', (req, res) => {
    const a = authAdmin(req);
    if (!a) return error(res, 'Unauthorized.', 401);
    return success(res, { admin: { ...a, password: undefined } });
});

// ─── Customer Auth ────────────────────────────────────────────────────────────
router.post('/customer/register', async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return error(res, 'Name, email and password required.', 400);
    if (store.getCustomer(email)) return error(res, 'Email already registered.', 409);
    const hashed = await bcrypt.hash(password, 10);
    const cust = { customerId: uuidv4(), name, email, password: hashed, phone: '', role: 'customer', isVerified: true, createdAt: new Date().toISOString() };
    store.saveCustomer(cust);
    const token = generateToken({ customerId: cust.customerId, email, name, role: 'customer' });
    return success(res, { token, user: { name, email, customerId: cust.customerId } }, 'Registered.', 201);
});

router.post('/customer/login', async (req, res) => {
    const { email, password } = req.body;
    const c = store.getCustomer(email);
    if (!c) return error(res, 'Invalid credentials.', 400);
    const ok = await bcrypt.compare(password, c.password);
    if (!ok) return error(res, 'Invalid credentials.', 400);
    const token = generateToken({ customerId: c.customerId, email, name: c.name, role: 'customer' });
    return success(res, { token, user: { name: c.name, email, customerId: c.customerId } });
});

router.post('/customer/verify-email', (req, res) => success(res, {}, 'Verified.'));

// ─── Products (public) ────────────────────────────────────────────────────────
router.get('/customer/products', (_req, res) => {
    const products = store.getAllProducts().map(p => {
        const seller = store.getSeller(p.sellerId);
        return { ...p, seller: { companyName: seller?.companyName, email: seller?.email, logo: seller?.logoUrl } };
    });
    return success(res, products);
});

router.get('/customer/products/:productId', (req, res) => {
    const p = store.getProduct(req.params.productId);
    if (!p) return error(res, 'Product not found.', 404);
    const seller = store.getSeller(p.sellerId) || {};
    return success(res, { ...p, seller: { companyName: seller.companyName, email: seller.email, logo: seller.logoUrl, rating: 4.8 } });
});

router.get('/public/stats', (_req, res) => {
    return success(res, { stats: { activeSellers: store.sellers.length, newProducts: store.products.length } });
});

router.get('/public/recommend/:productId', (req, res) => {
    const p = store.getProduct(req.params.productId);
    const cat = p?.category;
    const recs = store.getAllProducts().filter(x => x.productId !== req.params.productId && (!cat || x.category === cat)).slice(0, 4);
    return success(res, { recommendations: recs });
});

// ─── Cart ─────────────────────────────────────────────────────────────────────
router.get('/customer/cart', (req, res) => {
    const c = authCustomer(req);
    if (!c) return error(res, 'Unauthorized.', 401);
    return success(res, store.getCart(c.email));
});

router.post('/customer/cart', (req, res) => {
    const c = authCustomer(req);
    if (!c) return error(res, 'Unauthorized.', 401);
    const { product, quantity } = req.body;
    let items = store.getCart(c.email);
    const idx = items.findIndex(i => i.productId === product.productId);
    if (idx >= 0) items[idx].quantity += quantity;
    else items.push({ ...product, quantity });
    store.saveCart(c.email, items);
    return success(res, items);
});

router.delete('/customer/cart/:productId', (req, res) => {
    const c = authCustomer(req);
    if (!c) return error(res, 'Unauthorized.', 401);
    const items = store.getCart(c.email).filter(i => i.productId !== req.params.productId);
    store.saveCart(c.email, items);
    return success(res, items);
});

// ─── Orders (customer) ────────────────────────────────────────────────────────
router.post('/customer/orders', (req, res) => {
    const c = authCustomer(req);
    if (!c) return error(res, 'Unauthorized.', 401);
    const { items, paymentMethod, shippingAddress } = req.body;
    if (!items?.length) return error(res, 'No items.', 400);

    // stock check + deduct
    for (const item of items) {
        const p = store.getProduct(item.productId);
        if (!p) return error(res, `Product ${item.productId} not found.`, 404);
        if (p.quantity < item.quantity) return error(res, `Insufficient stock for ${p.title}. Available: ${p.quantity}`, 400);
        store.saveProduct({ ...p, quantity: p.quantity - item.quantity, soldQuantity: (p.soldQuantity || 0) + item.quantity, updatedAt: new Date().toISOString() });
    }

    const orderId = `ORD-${Date.now().toString().slice(-4)}-${uuidv4().slice(0, 3).toUpperCase()}`;
    const subtotal = items.reduce((s, i) => s + (i.price || 0) * (i.quantity || 1), 0);
    const tax = Math.round(subtotal * 0.18 * 100) / 100;
    const shippingCharge = subtotal > 500 ? 0 : 49;
    const grandTotal = subtotal + tax + shippingCharge;
    const now = new Date().toISOString();

    const order = {
        orderId, customerId: c.customerId, customerEmail: c.email, customerName: c.name, customerPhone: c.phone || '',
        sellerId: items[0]?.sellerId || '', items, subtotal, tax, shippingCharge, discount: 0, grandTotal, totalAmount: grandTotal,
        paymentMethod: paymentMethod || 'COD', paymentStatus: paymentMethod === 'COD' ? 'Pending' : 'Paid',
        status: 'Placed',
        statusHistory: [{ status: 'Placed', timestamp: now, actorRole: 'customer', actorId: c.customerId }],
        shippingAddress: shippingAddress || {}, createdAt: now, updatedAt: now,
        confirmedAt: null, shippedAt: null, deliveredAt: null, cancelledAt: null, trackingNumber: null, courier: null
    };
    store.saveOrder(order);
    store.saveCart(c.email, []);

    // Notify seller
    store.saveNotification({ notificationId: uuidv4(), sellerId: order.sellerId, type: 'NEW_ORDER', title: 'New Order Received', message: `Order ${orderId} from ${c.name} — ₹${grandTotal.toLocaleString('en-IN')}`, isRead: false, createdAt: now });

    return success(res, { order }, 'Order placed.', 201);
});

router.get('/customer/orders', (req, res) => {
    const c = authCustomer(req);
    if (!c) return error(res, 'Unauthorized.', 401);
    const orders = store.getOrdersByEmail(c.email).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return success(res, orders);
});

// ─── Orders (unified) ─────────────────────────────────────────────────────────
router.get('/orders/my', (req, res) => {
    const c = authCustomer(req);
    if (!c) return error(res, 'Unauthorized.', 401);
    const { status, page = 1, limit = 20 } = req.query;
    let orders = store.getOrdersByEmail(c.email);
    if (status && status !== 'All') orders = orders.filter(o => o.status === status);
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const start = (page - 1) * limit;
    return success(res, { orders: orders.slice(start, start + parseInt(limit)), total: orders.length });
});

router.get('/orders/seller/list', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    const { status, page = 1, limit = 20, search } = req.query;
    let orders = store.getSellerOrders(s.sellerId);
    if (status && status !== 'All') orders = orders.filter(o => o.status === status);
    if (search) { const q = search.toLowerCase(); orders = orders.filter(o => o.orderId.toLowerCase().includes(q) || (o.customerName || '').toLowerCase().includes(q)); }
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const start = (page - 1) * parseInt(limit);
    return success(res, { orders: orders.slice(start, start + parseInt(limit)), total: orders.length });
});

router.get('/orders/admin/all', (req, res) => {
    const a = authAdmin(req);
    if (!a) return error(res, 'Unauthorized.', 401);
    const { status, page = 1, limit = 20, search } = req.query;
    let orders = store.getAllOrders();
    if (status && status !== 'All') orders = orders.filter(o => o.status === status);
    if (search) { const q = search.toLowerCase(); orders = orders.filter(o => o.orderId.toLowerCase().includes(q) || (o.customerName || '').toLowerCase().includes(q)); }
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const start = (page - 1) * parseInt(limit);
    return success(res, { orders: orders.slice(start, start + parseInt(limit)), total: orders.length });
});

router.get('/orders/:orderId', (req, res) => {
    const actor = authAny(req);
    if (!actor) return error(res, 'Unauthorized.', 401);
    const order = store.getOrder(req.params.orderId);
    if (!order) return error(res, 'Order not found.', 404);
    if (actor.role === 'customer' && order.customerId !== actor.customerId) return error(res, 'Unauthorized.', 403);
    return success(res, { order });
});

router.put('/orders/:orderId/status', (req, res) => {
    const actor = authAny(req);
    if (!actor || actor.role === 'customer') return error(res, 'Unauthorized.', 401);
    const { status, cancellationReason, trackingNumber, courier } = req.body;
    const order = store.getOrder(req.params.orderId);
    if (!order) return error(res, 'Order not found.', 404);
    const VALID = ['Placed', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
    if (!VALID.includes(status)) return error(res, 'Invalid status.', 400);
    if (status === 'Confirmed' && order.status === 'Confirmed') return error(res, 'Already confirmed.', 400);

    const now = new Date().toISOString();
    const histEntry = { status, timestamp: now, actorRole: actor.role, actorId: actor.sellerId || actor.adminId || 'system', note: cancellationReason || null };
    const updated = {
        ...order, status, updatedAt: now,
        statusHistory: [...(order.statusHistory || []), histEntry],
        ...(status === 'Confirmed' && { confirmedAt: now }),
        ...(status === 'Shipped' && { shippedAt: now, trackingNumber: trackingNumber || null, courier: courier || null }),
        ...(status === 'Delivered' && { deliveredAt: now }),
        ...(status === 'Cancelled' && { cancelledAt: now, cancellationReason: cancellationReason || 'No reason provided' })
    };
    store.saveOrder(updated);

    // restore stock on cancel
    if (status === 'Cancelled') {
        for (const item of order.items || []) {
            const p = store.getProduct(item.productId);
            if (p) store.saveProduct({ ...p, quantity: p.quantity + item.quantity, soldQuantity: Math.max(0, (p.soldQuantity || 0) - item.quantity), updatedAt: now });
        }
    }

    // audit log
    store.saveAuditLog({ auditLogId: uuidv4(), actorId: actor.sellerId || actor.adminId || 'system', actorRole: actor.role, action: `ORDER_STATUS_${status.toUpperCase()}`, resourceType: 'Order', resourceId: req.params.orderId, before: { status: order.status }, after: { status }, timestamp: now });

    logger.info(`[DEMO] Order ${req.params.orderId} → ${status}`);
    return success(res, { order: updated }, `Order ${status}.`);
});

// Invoice (demo PDF response)
router.get('/orders/:orderId/invoice', (req, res) => {
    const actor = authAny(req);
    if (!actor) return error(res, 'Unauthorized.', 401);
    const order = store.getOrder(req.params.orderId);
    if (!order) return error(res, 'Order not found.', 404);

    // Generate real PDF
    try {
        const { generateInvoicePdf } = require('../services/invoiceService');
        generateInvoicePdf(order).then(buf => {
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename="Invoice-${order.orderId}.pdf"`);
            res.send(buf);
        }).catch(() => res.status(500).json({ success: false, message: 'Invoice generation failed.' }));
    } catch {
        return error(res, 'Invoice service unavailable.', 500);
    }
});

// ─── Products (seller) ────────────────────────────────────────────────────────
router.get('/product/seller-products', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    const products = store.getSellerProducts(s.sellerId).map(p => ({ ...p, isLowStock: p.quantity <= (p.lowStockThreshold || 10) }));
    return success(res, products);
});

router.get('/seller/products/:sellerId', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    const products = store.getSellerProducts(req.params.sellerId).map(p => ({ ...p, isLowStock: p.quantity <= (p.lowStockThreshold || 10) }));
    return success(res, products);
});

router.post('/seller/products', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    const { title, description, price, quantity, category, expiryDate, brand, sku, costPrice, lowStockThreshold } = req.body;
    if (!title || !price || !quantity) return error(res, 'title, price, quantity required.', 400);
    const product = {
        productId: uuidv4(), sellerId: s.sellerId, title, description: description || '', category: category || 'General',
        brand: brand || '', sku: sku || `SKU-${Date.now()}`, price: parseFloat(price), costPrice: parseFloat(costPrice) || 0,
        quantity: parseInt(quantity), reservedQuantity: 0, soldQuantity: 0, lowStockThreshold: parseInt(lowStockThreshold) || 10,
        expiryDate: expiryDate || null,
        imageUrls: ['https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80'],
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
    };
    store.saveProduct(product);
    return success(res, { productId: product.productId }, 'Product added.', 201);
});

router.put('/seller/products/update', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    const { productId, ...updates } = req.body;
    const p = store.getProduct(productId);
    if (!p || p.sellerId !== s.sellerId) return error(res, 'Not found.', 404);
    store.saveProduct({ ...p, ...updates, updatedAt: new Date().toISOString() });
    return success(res, {}, 'Product updated.');
});

router.delete('/product/delete/:productId', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    store.deleteProduct(req.params.productId);
    return success(res, {}, 'Product deleted.');
});

// ─── Transactions ─────────────────────────────────────────────────────────────
router.get('/transactions/seller', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    const txns = store.getSellerTransactions(s.sellerId).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    return success(res, txns);
});

router.post('/transactions', (req, res) => {
    const actor = authAny(req);
    if (!actor) return error(res, 'Unauthorized.', 401);
    const { productId, type, quantity, reason } = req.body;
    const txn = { transactionId: uuidv4(), sellerId: actor.sellerId || '', productId, type: type || 'ADJUSTMENT', quantity: parseInt(quantity) || 0, reason: reason || '', timestamp: new Date().toISOString() };
    store.saveTransaction(txn);
    return success(res, txn, 'Transaction recorded.', 201);
});

// ─── Analytics ────────────────────────────────────────────────────────────────
router.get('/analytics/stats', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    const sid = s.sellerId;

    const products = store.getSellerProducts(sid);
    const allOrders = store.getSellerOrders(sid);
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const delivered = allOrders.filter(o => o.status === 'Delivered');
    const totalRevenue = delivered.reduce((s, o) => s + (parseFloat(o.grandTotal || o.totalAmount) || 0), 0);
    const monthRevenue = delivered.filter(o => new Date(o.createdAt) >= monthStart).reduce((s, o) => s + (parseFloat(o.grandTotal || o.totalAmount) || 0), 0);
    const todayRevenue = delivered.filter(o => new Date(o.createdAt) >= todayStart).reduce((s, o) => s + (parseFloat(o.grandTotal || o.totalAmount) || 0), 0);
    const totalUnitsSold = delivered.reduce((s, o) => s + (o.items || []).reduce((ss, i) => ss + (i.quantity || 0), 0), 0);
    const avgOrderValue = delivered.length ? totalRevenue / delivered.length : 0;
    const uniqueCustomers = new Set(allOrders.map(o => o.customerEmail)).size;
    const lowStockProducts = products.filter(p => p.quantity <= (p.lowStockThreshold || 10));
    const expiringProducts = products.filter(p => p.expiryDate && new Date(p.expiryDate) <= new Date(Date.now() + 30 * 86400000));
    const topProduct = [...products].sort((a, b) => (b.soldQuantity || 0) - (a.soldQuantity || 0))[0] || null;

    const categoryRevenue = {};
    delivered.forEach(o => (o.items || []).forEach(i => { const c = i.category || 'General'; categoryRevenue[c] = (categoryRevenue[c] || 0) + (parseFloat(i.price) || 0) * (i.quantity || 1); }));

    const revenueTrend = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(now - (6 - i) * 86400000);
        const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
        const dayEnd = new Date(dayStart.getTime() + 86400000);
        const rev = delivered.filter(o => { const t = new Date(o.createdAt); return t >= dayStart && t < dayEnd; }).reduce((s, o) => s + (parseFloat(o.grandTotal || o.totalAmount) || 0), 0);
        return { date: dayStart.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }), revenue: Math.round(rev * 100) / 100 };
    });

    return success(res, {
        totalRevenue: Math.round(totalRevenue), monthRevenue: Math.round(monthRevenue), todayRevenue: Math.round(todayRevenue),
        totalOrders: allOrders.length, monthOrders: allOrders.filter(o => new Date(o.createdAt) >= monthStart).length,
        todayOrders: allOrders.filter(o => new Date(o.createdAt) >= todayStart).length,
        pendingOrders: allOrders.filter(o => o.status === 'Placed').length,
        activeOrders: allOrders.filter(o => !['Delivered', 'Cancelled'].includes(o.status)).length,
        cancelledOrders: allOrders.filter(o => o.status === 'Cancelled').length,
        deliveredOrders: delivered.length,
        totalUnitsSold, avgOrderValue: Math.round(avgOrderValue), totalCustomers: uniqueCustomers,
        totalProducts: products.length, lowStockCount: lowStockProducts.length,
        lowStockProducts: lowStockProducts.map(p => ({ productId: p.productId, title: p.title, quantity: p.quantity, threshold: p.lowStockThreshold || 10 })),
        expiringCount: expiringProducts.length,
        topProduct: topProduct ? { title: topProduct.title, soldQuantity: topProduct.soldQuantity || 0, productId: topProduct.productId } : null,
        categoryRevenue, revenueTrend
    });
});

router.get('/analytics/forecast', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    const { productId } = req.query;
    const p = productId ? store.getProduct(productId) : null;

    const txns = store.getSellerTransactions(s.sellerId).filter(t => t.type === 'SALE' && (!productId || t.productId === productId));
    const totalQty = txns.reduce((s, t) => s + Math.abs(t.quantity), 0);
    const avgDailySales = txns.length > 0 ? Math.round((totalQty / 30) * 10) / 10 : 2.5;
    const currentStock = p?.quantity || 0;
    const daysUntilStockout = avgDailySales > 0 ? Math.floor(currentStock / avgDailySales) : 999;
    const predicted7Day = Math.round(avgDailySales * 7);
    const predicted30Day = Math.round(avgDailySales * 30);
    const recommendedReorder = Math.max(10, predicted30Day - currentStock + Math.round(avgDailySales * 7));

    const forecast = Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.now() + (i + 1) * 86400000).toISOString().split('T')[0],
        predicted_quantity: Math.max(0, Math.round(avgDailySales + (Math.random() - 0.5) * avgDailySales * 0.4))
    }));

    return success(res, {
        productId, currentStock, avgDailySales, predicted7Day, predicted30Day,
        daysUntilStockout: daysUntilStockout > 365 ? null : daysUntilStockout,
        recommendedReorder: Math.round(recommendedReorder),
        stockoutRisk: daysUntilStockout < 7 ? 'HIGH' : daysUntilStockout < 14 ? 'MEDIUM' : 'LOW',
        forecast,
        explanation: p ? `At ${avgDailySales} units/day, "${p.title}" has ~${daysUntilStockout} days of stock. Reorder ${Math.round(recommendedReorder)} units to cover the next 30 days.` : 'Product-level forecast requires a productId.'
    });
});

router.get('/analytics/report', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    const products = store.getSellerProducts(s.sellerId);
    const txns = store.getSellerTransactions(s.sellerId).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 20);
    const totalRevenue = products.reduce((s, p) => s + ((p.soldQuantity || 0) * (p.price || 0)), 0);
    const lowStockItems = products.filter(p => p.quantity < 10);
    const categoryStats = {};
    products.forEach(p => { const c = p.category || 'General'; categoryStats[c] = (categoryStats[c] || 0) + (p.soldQuantity || 0); });
    return success(res, { report: { totalRevenue, totalQuantity: products.reduce((s, p) => s + (p.quantity || 0), 0), productCount: products.length, lowStockCount: lowStockItems.length, lowStockItems: lowStockItems.map(p => ({ productId: p.productId, title: p.title, quantity: p.quantity })), recentTransactions: txns, categoryDistribution: categoryStats } });
});

router.post('/analytics/copilot', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    const { question } = req.body;
    if (!question) return error(res, 'Question required.', 400);

    const products = store.getSellerProducts(s.sellerId);
    const orders = store.getSellerOrders(s.sellerId);
    const lowStock = products.filter(p => p.quantity <= (p.lowStockThreshold || 10));
    const topSelling = [...products].sort((a, b) => (b.soldQuantity || 0) - (a.soldQuantity || 0)).slice(0, 3);
    const delivered = orders.filter(o => o.status === 'Delivered');
    const totalRevenue = delivered.reduce((s, o) => s + (parseFloat(o.grandTotal || o.totalAmount) || 0), 0);
    const q = question.toLowerCase();
    let answer = '';

    if (q.includes('reorder') || q.includes('low stock')) {
        answer = lowStock.length ? `Reorder these now:\n${lowStock.map(p => `• ${p.title} — ${p.quantity} left (threshold: ${p.lowStockThreshold || 10})`).join('\n')}` : '✅ All products are sufficiently stocked!';
    } else if (q.includes('best') || q.includes('top') || q.includes('fastest')) {
        answer = `Top selling products:\n${topSelling.map((p, i) => `${i + 1}. ${p.title} — ${p.soldQuantity || 0} units sold (₹${((p.soldQuantity || 0) * p.price).toLocaleString('en-IN')} revenue)`).join('\n')}`;
    } else if (q.includes('slow') || q.includes('dead')) {
        const slow = products.filter(p => (p.soldQuantity || 0) < 5);
        answer = slow.length ? `Slow-moving products:\n${slow.map(p => `• ${p.title} — ${p.soldQuantity || 0} units sold`).join('\n')}` : '✅ No slow-moving products!';
    } else if (q.includes('revenue') || q.includes('money')) {
        answer = `Total revenue from delivered orders: ₹${totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}.\n\nTop earner: ${topSelling[0]?.title || 'N/A'} with ₹${((topSelling[0]?.soldQuantity || 0) * (topSelling[0]?.price || 0)).toLocaleString('en-IN')} in revenue.`;
    } else if (q.includes('summary') || q.includes('today') || q.includes('focus')) {
        const pending = orders.filter(o => o.status === 'Placed').length;
        answer = `📊 Business Summary:\n• ${products.length} products in catalog\n• ${orders.length} total orders (${pending} pending your action)\n• ₹${totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })} total revenue\n• ${lowStock.length} items need restocking\n\nFocus: ${pending > 0 ? `Confirm ${pending} pending order${pending > 1 ? 's' : ''} first.` : 'No immediate action required.'}`;
    } else if (q.includes('expir')) {
        const exp = products.filter(p => p.expiryDate && new Date(p.expiryDate) <= new Date(Date.now() + 30 * 86400000));
        answer = exp.length ? `Products expiring within 30 days:\n${exp.map(p => `• ${p.title} — expires ${p.expiryDate} (${p.quantity} units remaining)`).join('\n')}` : '✅ No products expiring in the next 30 days.';
    } else if (q.includes('customer')) {
        const customers = new Set(orders.map(o => o.customerEmail));
        answer = `You have ${customers.size} unique customers across ${orders.length} orders.\nTop customers bring repeat orders. Consider personalized follow-ups for customers who haven't ordered in 30+ days.`;
    } else {
        answer = `Based on your current data:\n• ${products.length} products, ${orders.length} orders\n• ₹${totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })} revenue\n• ${lowStock.length} low-stock alerts\n\nAsk me: "What should I reorder?", "Show top products", "Business summary", or "Which products are expiring?"`;
    }

    return success(res, { answer });
});

router.get('/analytics/admin/seller-performance', (req, res) => {
    const a = authAdmin(req);
    if (!a) return error(res, 'Unauthorized.', 401);
    const report = store.sellers.map((s, i) => {
        const products = store.getSellerProducts(s.sellerId);
        const orders = store.getSellerOrders(s.sellerId);
        const revenue = orders.filter(o => o.status === 'Delivered').reduce((sum, o) => sum + (parseFloat(o.grandTotal || o.totalAmount) || 0), 0);
        return { ...s, password: undefined, totalProducts: products.length, totalOrders: orders.length, totalRevenue: revenue, rank: i + 1 };
    }).sort((a, b) => b.totalRevenue - a.totalRevenue).map((s, i) => ({ ...s, rank: i + 1 }));
    return success(res, { report });
});

// ─── Notifications ────────────────────────────────────────────────────────────
router.get('/notifications', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    const notifications = store.getSellerNotifications(s.sellerId);
    return success(res, { notifications, unreadCount: notifications.filter(n => !n.isRead).length });
});

router.put('/notifications/read-all', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    store.getSellerNotifications(s.sellerId).forEach(n => store.updateNotification(n.notificationId, { isRead: true, readAt: new Date().toISOString() }));
    return success(res, {}, 'All marked read.');
});

router.put('/notifications/:notificationId/read', (req, res) => {
    store.updateNotification(req.params.notificationId, { isRead: true, readAt: new Date().toISOString() });
    return success(res, {}, 'Marked read.');
});

// ─── Suppliers + POs ──────────────────────────────────────────────────────────
router.get('/suppliers', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    return success(res, { suppliers: store.getSellerSuppliers(s.sellerId) });
});

router.post('/suppliers', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    const { companyName, contactPerson, email, phone, address, averageDeliveryDays } = req.body;
    if (!companyName || !email) return error(res, 'companyName and email required.', 400);
    const supplier = { supplierId: uuidv4(), sellerId: s.sellerId, companyName, contactPerson: contactPerson || '', email, phone: phone || '', address: address || '', products: [], averageDeliveryDays: averageDeliveryDays || 7, status: 'Active', totalPurchases: 0, lastPurchase: null, createdAt: new Date().toISOString() };
    store.saveSupplier(supplier);
    return success(res, { supplier }, 'Supplier added.', 201);
});

router.put('/suppliers/:supplierId', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    const sup = store.suppliers.find(x => x.supplierId === req.params.supplierId);
    if (!sup) return error(res, 'Not found.', 404);
    store.saveSupplier({ ...sup, ...req.body, supplierId: sup.supplierId, sellerId: sup.sellerId, updatedAt: new Date().toISOString() });
    return success(res, {}, 'Updated.');
});

router.delete('/suppliers/:supplierId', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    store.deleteSupplier(req.params.supplierId);
    return success(res, {}, 'Deleted.');
});

router.get('/suppliers/purchase-orders', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    return success(res, { purchaseOrders: store.getSellerPOs(s.sellerId) });
});

router.post('/suppliers/purchase-orders', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    const po = { purchaseOrderId: `PO-${Date.now()}`, sellerId: s.sellerId, ...req.body, status: 'Recommended', createdAt: new Date().toISOString() };
    store.savePO(po);
    return success(res, { purchaseOrder: po }, 'PO created.', 201);
});

router.put('/suppliers/purchase-orders/:id/status', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    const { status, approvedQuantity } = req.body;
    const po = store.getPO(req.params.id);
    if (!po) return error(res, 'Not found.', 404);
    const updated = { ...po, status, updatedAt: new Date().toISOString(), ...(approvedQuantity !== undefined && { approvedQuantity }) };
    store.savePO(updated);

    if (status === 'Received' && po.productId) {
        const p = store.getProduct(po.productId);
        if (p) {
            store.saveProduct({ ...p, quantity: p.quantity + (updated.approvedQuantity || 0), updatedAt: new Date().toISOString() });
            store.saveTransaction({ transactionId: uuidv4(), sellerId: s.sellerId, productId: po.productId, type: 'STOCK_IN', quantity: updated.approvedQuantity || 0, reason: `PO ${po.purchaseOrderId} received`, timestamp: new Date().toISOString() });
        }
    }
    return success(res, { purchaseOrder: updated }, `PO ${status}.`);
});

// ─── Automation ───────────────────────────────────────────────────────────────
const DEFAULT_AUTOMATION = { orderConfirmationEmail: true, shippingEmail: true, deliveryEmail: true, lowStockAlert: true, expiryAlert: true, aiReorderRecommendation: true, dailySalesReport: false, weeklyBusinessReport: false, customerFollowup: false };

router.get('/automation', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    const settings = store.getAutomation(s.sellerId) || DEFAULT_AUTOMATION;
    return success(res, { settings });
});

router.put('/automation', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    const merged = { ...DEFAULT_AUTOMATION, ...req.body.settings };
    store.saveAutomation(s.sellerId, merged);
    return success(res, { settings: merged }, 'Saved.');
});

// ─── Returns ──────────────────────────────────────────────────────────────────
router.post('/returns', (req, res) => {
    const c = authCustomer(req);
    if (!c) return error(res, 'Unauthorized.', 401);
    const { orderId, items, reason } = req.body;
    const r = { returnId: `RET-${Date.now()}`, orderId, customerId: c.customerId, customerEmail: c.email, items: items || [], reason, status: 'Requested', statusHistory: [{ status: 'Requested', timestamp: new Date().toISOString() }], createdAt: new Date().toISOString(), refundStatus: null };
    store.saveReturn(r);
    return success(res, { return: r }, 'Return requested.', 201);
});

router.get('/returns/my', (req, res) => {
    const c = authCustomer(req);
    if (!c) return error(res, 'Unauthorized.', 401);
    return success(res, { returns: store.getCustomerReturns(c.customerId) });
});

router.get('/returns/seller', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    const sellerOrderIds = new Set(store.getSellerOrders(s.sellerId).map(o => o.orderId));
    return success(res, { returns: store.returns.filter(r => sellerOrderIds.has(r.orderId)) });
});

router.put('/returns/:returnId/status', (req, res) => {
    const actor = authAny(req);
    if (!actor) return error(res, 'Unauthorized.', 401);
    const r = store.returns.find(x => x.returnId === req.params.returnId);
    if (!r) return error(res, 'Not found.', 404);
    const updated = { ...r, status: req.body.status, updatedAt: new Date().toISOString() };
    store.saveReturn(updated);
    return success(res, {}, `Return ${req.body.status}.`);
});

// ─── Reviews ──────────────────────────────────────────────────────────────────
router.get('/customer/products/:productId/reviews', (req, res) => success(res, store.getProductReviews(req.params.productId)));
router.post('/customer/products/:productId/reviews', (req, res) => {
    const c = authCustomer(req);
    if (!c) return error(res, 'Unauthorized.', 401);
    const { comment, rating } = req.body;
    if (!comment || !rating) return error(res, 'comment and rating required.', 400);
    const r = { reviewId: uuidv4(), productId: req.params.productId, userId: c.customerId, userName: c.name, email: c.email, comment, rating: Number(rating), createdAt: new Date().toISOString() };
    store.saveReview(r);
    return success(res, { review: r }, 'Review added.', 201);
});

// ─── Admin APIs ───────────────────────────────────────────────────────────────
router.get('/admin/sellers', (req, res) => {
    const a = authAdmin(req);
    if (!a) return error(res, 'Unauthorized.', 401);
    return success(res, { sellers: store.sellers.map(s => ({ ...s, password: undefined })) });
});

router.get('/admin/customers', (req, res) => {
    const a = authAdmin(req);
    if (!a) return error(res, 'Unauthorized.', 401);
    return success(res, { customers: store.customers.map(c => ({ ...c, password: undefined })) });
});

router.get('/admin/products', (req, res) => {
    const a = authAdmin(req);
    if (!a) return error(res, 'Unauthorized.', 401);
    return success(res, { products: store.getAllProducts() });
});

router.get('/admin/stats', (req, res) => {
    const a = authAdmin(req);
    if (!a) return error(res, 'Unauthorized.', 401);
    const orders = store.getAllOrders();
    const revenue = orders.filter(o => o.status === 'Delivered').reduce((s, o) => s + (parseFloat(o.grandTotal || o.totalAmount) || 0), 0);
    return success(res, { totalSellers: store.sellers.length, totalCustomers: store.customers.length, totalProducts: store.getAllProducts().length, totalOrders: orders.length, platformRevenue: revenue, activeProducts: store.getAllProducts().filter(p => p.quantity > 0).length, pendingOrders: orders.filter(o => o.status === 'Placed').length });
});

router.get('/admin/manage/all', (req, res) => {
    const a = authAdmin(req);
    if (!a) return error(res, 'Unauthorized.', 401);
    return success(res, { admins: store.getAllAdmins() });
});

router.get('/admin/orders', (req, res) => {
    const a = authAdmin(req);
    if (!a) return error(res, 'Unauthorized.', 401);
    return success(res, store.getAllOrders());
});

// legacy seller order endpoint used by existing UI
router.get('/seller/orders/:sellerId', (req, res) => {
    const actor = authAny(req);
    if (!actor) return error(res, 'Unauthorized.', 401);
    return success(res, store.getSellerOrders(req.params.sellerId));
});

router.put('/orders/:orderId/status', (req, res) => {
    // alias — delegate to the main handler
    req.url = `/orders/${req.params.orderId}/status`;
    const actor = authAny(req);
    if (!actor || actor.role === 'customer') return error(res, 'Unauthorized.', 401);
    const { status, cancellationReason, trackingNumber, courier } = req.body;
    const order = store.getOrder(req.params.orderId);
    if (!order) return error(res, 'Order not found.', 404);
    const now = new Date().toISOString();
    const histEntry = { status, timestamp: now, actorRole: actor.role, actorId: actor.sellerId || actor.adminId || 'system', note: cancellationReason || null };
    const updated = { ...order, status, updatedAt: now, statusHistory: [...(order.statusHistory || []), histEntry], ...(status === 'Confirmed' && { confirmedAt: now }), ...(status === 'Shipped' && { shippedAt: now, trackingNumber: trackingNumber || null, courier: courier || null }), ...(status === 'Delivered' && { deliveredAt: now }), ...(status === 'Cancelled' && { cancelledAt: now, cancellationReason: cancellationReason || '' }) };
    store.saveOrder(updated);
    return success(res, { order: updated }, `Order ${status}.`);
});

router.post('/seller/products/bulk', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    return success(res, { added: 0 }, 'Bulk add not supported in demo mode. Use single product add.');
});

router.post('/seller/refresh-token', (req, res) => {
    const s = authSeller(req);
    if (!s) return error(res, 'Unauthorized.', 401);
    const token = generateToken({ sellerId: s.sellerId, email: s.email, companyName: s.companyName, role: 'seller' });
    return success(res, { token });
});

module.exports = router;
