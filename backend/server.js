const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

// ── Existing controllers ───────────────────────────────────────────────────
const sellerController = require('./controllers/sellerController');
const { addProduct, updateProduct, deleteProduct, getSellerProducts } = require('./controllers/productController');
const { registerAdmin, loginAdmin, getAdminProfile, getAllAdmins, updateAdminStatus } = require('./controllers/adminController');
const { getAllProducts, getAllSellers, getProductWithSeller, getDashboardStats, deleteProductAsAdmin, getAllCustomers, deleteCustomer, deleteSeller } = require('./controllers/adminDashboardController');
const { getSellerTransactions, postTransaction } = require('./controllers/transactionsController');
const { protect, authorize } = require('./middleware/authMiddleware');
const adminMiddleware = require('./middleware/adminMiddleware');
const upload = require('./middleware/uploadMiddleware');
const { loginLimiter, apiLimiter } = require('./middleware/rateLimitMiddleware');
const { registerValidation, loginValidation } = require('./middleware/validationMiddleware');
const xss = require('xss-clean');
const cookieParser = require('cookie-parser');

// ── New routes ─────────────────────────────────────────────────────────────
const customerRoutes = require('./routes/customerRoutes');
const publicRoutes = require('./routes/publicRoutes');
const orderRoutes = require('./routes/orderRoutes');
const supplierRoutes = require('./routes/supplierRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const automationRoutes = require('./routes/automationRoutes');
const returnsRoutes = require('./routes/returnsRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

// ── Services ───────────────────────────────────────────────────────────────
const { verifyEmailConnection } = require('./services/emailService');
const logger = require('./utils/logger');

const app = express();

// ── Security middleware ────────────────────────────────────────────────────
const allowedOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',').map(o => o.trim())
    : ['http://localhost:3000', 'http://127.0.0.1:3000'];

app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
            fontSrc: ["'self'", 'https://fonts.gstatic.com'],
            imgSrc: ["'self'", 'data:', 'https:', 'http:'],
            connectSrc: ["'self'", 'https:', 'http:']
        }
    }
}));

app.use(cors({
    origin: (origin, cb) => {
        if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') return cb(null, true);
        cb(new Error(`CORS: origin ${origin} not allowed`));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
    credentials: true
}));

app.use(xss());
app.use(cookieParser());
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use('/api/', apiLimiter);

// ── Structured request logger ──────────────────────────────────────────────
app.use((req, _res, next) => {
    logger.info(`${req.method} ${req.url}`);
    next();
});

// ── Health check ───────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
    res.json({ success: true, status: 'Operational', timestamp: new Date().toISOString(), version: '2.0.0 — StockPilot AI' });
});

// ── Seller Auth ────────────────────────────────────────────────────────────
app.post('/api/seller/register', upload.single('logo'), registerValidation, sellerController.registerSeller);
app.post('/api/seller/login', loginLimiter, loginValidation, sellerController.loginSeller);
app.get('/api/seller/profile', protect, authorize('seller'), sellerController.getSellerProfile);
app.post('/api/seller/refresh-token', protect, authorize('seller'), sellerController.refreshToken);

// ── Product routes ─────────────────────────────────────────────────────────
app.post('/api/seller/products', protect, authorize('seller', 'admin'), upload.array('images', 5), addProduct);
app.post('/api/seller/products/bulk', protect, authorize('seller', 'admin'), sellerController.bulkAddProducts);
app.get('/api/seller/products/:sellerId', protect, authorize('seller', 'admin'), getSellerProducts);
app.put('/api/seller/products/update', protect, authorize('seller'), updateProduct);
app.delete('/api/product/delete/:productId', protect, authorize('seller'), deleteProduct);
app.get('/api/product/seller-products', protect, authorize('seller'), getSellerProducts);

// ── Transaction routes ─────────────────────────────────────────────────────
app.get('/api/transactions/seller', protect, authorize('seller'), getSellerTransactions);
app.post('/api/transactions', protect, authorize('seller', 'customer'), postTransaction);

// ── Admin Auth ─────────────────────────────────────────────────────────────
app.post('/api/admin/register', registerValidation, registerAdmin);
app.post('/api/admin/login', loginLimiter, loginValidation, loginAdmin);
app.get('/api/admin/profile', adminMiddleware, getAdminProfile);
app.get('/api/admin/manage/all', adminMiddleware, getAllAdmins);
app.put('/api/admin/manage/status/:adminId', adminMiddleware, updateAdminStatus);

// ── Admin Dashboard ────────────────────────────────────────────────────────
app.get('/api/admin/products', adminMiddleware, getAllProducts);
app.get('/api/admin/sellers', adminMiddleware, getAllSellers);
app.get('/api/admin/products/:productId', adminMiddleware, getProductWithSeller);
app.get('/api/admin/stats', adminMiddleware, getDashboardStats);
app.delete('/api/admin/products/:productId', adminMiddleware, deleteProductAsAdmin);
app.get('/api/admin/customers', adminMiddleware, getAllCustomers);
app.delete('/api/admin/customers/:email', adminMiddleware, deleteCustomer);
app.delete('/api/admin/sellers/:sellerId', adminMiddleware, deleteSeller);

// ── New feature routes ─────────────────────────────────────────────────────
app.use('/api/orders', orderRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/automation', automationRoutes);
app.use('/api/returns', returnsRoutes);
app.use('/api/analytics', analyticsRoutes);

// ── Customer + Public routes (preserved) ───────────────────────────────────
app.use('/api/public', publicRoutes);
app.use('/api/customer', customerRoutes);

// ── Global error handler ───────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
    logger.error('Unhandled error:', err);
    res.status(err.status || 500).json({
        success: false,
        message: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
        ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
    });
});

// ── Start ─────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
    logger.info(`🚀 StockPilot AI backend running on port ${PORT}`);
    verifyEmailConnection().catch(() => {});
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        logger.error(`Port ${PORT} is already in use.`);
        process.exit(1);
    } else {
        logger.error('Server error:', err);
    }
});
