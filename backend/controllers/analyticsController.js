/**
 * Analytics Controller — real DynamoDB data only. No mocked/fabricated values.
 */
const { dynamoDB } = require('../config/awsConfig');
const { ScanCommand, QueryCommand, GetCommand } = require('@aws-sdk/lib-dynamodb');
const axios = require('axios');
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// ─── Seller Dashboard Stats ──────────────────────────────────────────────────

const getSellerStats = async (req, res) => {
    try {
        const sellerId = req.seller.sellerId;

        const [productsRes, ordersRes, transRes] = await Promise.all([
            dynamoDB.send(new ScanCommand({ TableName: 'Products', FilterExpression: 'sellerId = :sid', ExpressionAttributeValues: { ':sid': sellerId } })),
            dynamoDB.send(new ScanCommand({ TableName: 'Orders' })),
            dynamoDB.send(new ScanCommand({ TableName: 'Transactions', FilterExpression: 'sellerId = :sid', ExpressionAttributeValues: { ':sid': sellerId } }))
        ]);

        const products = productsRes.Items || [];
        const allOrders = ordersRes.Items || [];
        const transactions = transRes.Items || [];

        // Filter orders that include this seller
        const sellerOrders = allOrders.filter(o => o.sellerId === sellerId || (o.items || []).some(i => i.sellerId === sellerId));

        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

        const activeOrders = sellerOrders.filter(o => !['Delivered', 'Cancelled'].includes(o.status));
        const pendingOrders = sellerOrders.filter(o => o.status === 'Placed');
        const todayOrders = sellerOrders.filter(o => new Date(o.createdAt) >= todayStart);
        const monthOrders = sellerOrders.filter(o => new Date(o.createdAt) >= monthStart);

        const deliveredOrders = sellerOrders.filter(o => o.status === 'Delivered');

        const totalRevenue = deliveredOrders.reduce((s, o) => s + (parseFloat(o.grandTotal || o.totalAmount) || 0), 0);
        const monthRevenue = deliveredOrders.filter(o => new Date(o.createdAt) >= monthStart)
            .reduce((s, o) => s + (parseFloat(o.grandTotal || o.totalAmount) || 0), 0);
        const todayRevenue = deliveredOrders.filter(o => new Date(o.createdAt) >= todayStart)
            .reduce((s, o) => s + (parseFloat(o.grandTotal || o.totalAmount) || 0), 0);

        const totalUnitsSold = deliveredOrders.reduce((s, o) => s + (o.items || []).reduce((ss, i) => ss + (i.quantity || 0), 0), 0);
        const avgOrderValue = deliveredOrders.length > 0 ? totalRevenue / deliveredOrders.length : 0;

        const uniqueCustomers = new Set(sellerOrders.map(o => o.customerEmail)).size;

        const lowStockProducts = products.filter(p => parseInt(p.quantity) <= (parseInt(p.lowStockThreshold) || 10));
        const expiringProducts = products.filter(p => {
            if (!p.expiryDate) return false;
            const daysLeft = Math.ceil((new Date(p.expiryDate) - now) / 86400000);
            return daysLeft <= 30;
        });

        // Top product by sold quantity
        const topProduct = [...products].sort((a, b) => (b.soldQuantity || 0) - (a.soldQuantity || 0))[0] || null;

        // Category breakdown
        const categoryRevenue = {};
        deliveredOrders.forEach(o => {
            (o.items || []).forEach(item => {
                if (item.sellerId === sellerId || !sellerOrders.some(x => x.sellerId)) {
                    const cat = item.category || 'General';
                    categoryRevenue[cat] = (categoryRevenue[cat] || 0) + (parseFloat(item.price) || 0) * (item.quantity || 1);
                }
            });
        });

        // Revenue trend (last 7 days)
        const revenueTrend = Array.from({ length: 7 }, (_, i) => {
            const d = new Date(now - (6 - i) * 86400000);
            const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
            const dayEnd = new Date(dayStart.getTime() + 86400000);
            const rev = deliveredOrders.filter(o => {
                const t = new Date(o.createdAt);
                return t >= dayStart && t < dayEnd;
            }).reduce((s, o) => s + (parseFloat(o.grandTotal || o.totalAmount) || 0), 0);
            return { date: dayStart.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }), revenue: Math.round(rev * 100) / 100 };
        });

        return success(res, {
            totalRevenue: Math.round(totalRevenue * 100) / 100,
            monthRevenue: Math.round(monthRevenue * 100) / 100,
            todayRevenue: Math.round(todayRevenue * 100) / 100,
            totalOrders: sellerOrders.length,
            monthOrders: monthOrders.length,
            todayOrders: todayOrders.length,
            pendingOrders: pendingOrders.length,
            activeOrders: activeOrders.length,
            cancelledOrders: sellerOrders.filter(o => o.status === 'Cancelled').length,
            deliveredOrders: deliveredOrders.length,
            totalUnitsSold,
            avgOrderValue: Math.round(avgOrderValue * 100) / 100,
            totalCustomers: uniqueCustomers,
            totalProducts: products.length,
            lowStockCount: lowStockProducts.length,
            lowStockProducts: lowStockProducts.map(p => ({ productId: p.productId, title: p.title, quantity: p.quantity, threshold: p.lowStockThreshold || 10 })),
            expiringCount: expiringProducts.length,
            topProduct: topProduct ? { title: topProduct.title, soldQuantity: topProduct.soldQuantity || 0, productId: topProduct.productId } : null,
            categoryRevenue,
            revenueTrend
        });
    } catch (err) {
        logger.error('[ANALYTICS] Stats failed:', err);
        return error(res, 'Failed to fetch analytics.', 500, err.message);
    }
};

// ─── AI Demand Forecast ──────────────────────────────────────────────────────

const getDemandForecast = async (req, res) => {
    try {
        const sellerId = req.seller.sellerId;
        const { productId, days = 30 } = req.query;

        // Fetch transactions for this seller
        const transResult = await dynamoDB.send(new ScanCommand({
            TableName: 'Transactions',
            FilterExpression: 'sellerId = :sid AND #t = :sale',
            ExpressionAttributeNames: { '#t': 'type' },
            ExpressionAttributeValues: { ':sid': sellerId, ':sale': 'SALE' }
        }));
        let transactions = transResult.Items || [];
        if (productId) transactions = transactions.filter(t => t.productId === productId);

        // Build history
        const history = transactions
            .filter(t => t.timestamp)
            .map(t => ({ date: t.timestamp.split('T')[0], quantity: Math.abs(parseInt(t.quantity) || 0) }));

        // Aggregate by date
        const aggMap = {};
        history.forEach(h => { aggMap[h.date] = (aggMap[h.date] || 0) + h.quantity; });
        const aggregated = Object.entries(aggMap).map(([date, quantity]) => ({ date, quantity })).sort((a, b) => a.date.localeCompare(b.date));

        let forecast = [];
        let message = null;

        if (aggregated.length >= 2) {
            try {
                const aiRes = await axios.post(`${AI_SERVICE_URL}/predict-demand`, { history: aggregated, days: parseInt(days) }, { timeout: 5000 });
                forecast = aiRes.data.forecast || [];
            } catch {
                message = 'AI engine offline — returning basic projection.';
            }
        } else {
            message = 'Not enough sales data for prediction.';
        }

        // Compute per-product stats
        const totalQty = aggregated.reduce((s, h) => s + h.quantity, 0);
        const days30Ago = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
        const recentQty = aggregated.filter(h => h.date >= days30Ago).reduce((s, h) => s + h.quantity, 0);
        const avgDailySales = Math.round((recentQty / 30) * 10) / 10;

        // Get current stock
        let currentStock = null;
        if (productId) {
            const pRes = await dynamoDB.send(new ScanCommand({ TableName: 'Products', FilterExpression: 'productId = :pid', ExpressionAttributeValues: { ':pid': productId } }));
            currentStock = pRes.Items?.[0]?.quantity || 0;
        }

        const predicted7Day = forecast.slice(0, 7).reduce((s, f) => s + f.predicted_quantity, 0);
        const predicted30Day = forecast.reduce((s, f) => s + f.predicted_quantity, 0);
        const daysUntilStockout = avgDailySales > 0 && currentStock !== null ? Math.floor(currentStock / avgDailySales) : null;
        const recommendedReorder = Math.max(0, predicted30Day - (currentStock || 0)) + (avgDailySales * 7);

        return success(res, {
            productId, currentStock, avgDailySales, predicted7Day, predicted30Day,
            daysUntilStockout, recommendedReorder: Math.round(recommendedReorder),
            forecast, message,
            explanation: currentStock !== null && daysUntilStockout !== null
                ? `At current sales velocity (${avgDailySales} units/day), you have ~${daysUntilStockout} days of stock. Reorder ${Math.round(recommendedReorder)} units to cover the next 30 days.`
                : 'Insufficient data for full projection.'
        });
    } catch (err) {
        logger.error('[ANALYTICS] Forecast failed:', err);
        return error(res, 'Failed to generate forecast.', 500);
    }
};

// ─── AI Copilot ─────────────────────────────────────────────────────────────

const aiCopilot = async (req, res) => {
    try {
        const sellerId = req.seller.sellerId;
        const { question } = req.body;
        if (!question) return error(res, 'Question is required.', 400);

        // Fetch seller data
        const [productsRes, ordersRes, transRes] = await Promise.all([
            dynamoDB.send(new ScanCommand({ TableName: 'Products', FilterExpression: 'sellerId = :sid', ExpressionAttributeValues: { ':sid': sellerId } })),
            dynamoDB.send(new ScanCommand({ TableName: 'Orders' })),
            dynamoDB.send(new ScanCommand({ TableName: 'Transactions', FilterExpression: 'sellerId = :sid', ExpressionAttributeValues: { ':sid': sellerId } }))
        ]);

        const products = productsRes.Items || [];
        const allOrders = (ordersRes.Items || []).filter(o => o.sellerId === sellerId || (o.items || []).some(i => i.sellerId === sellerId));
        const transactions = transRes.Items || [];

        // Build context summary
        const context = {
            totalProducts: products.length,
            lowStockProducts: products.filter(p => parseInt(p.quantity) <= (p.lowStockThreshold || 10)).map(p => ({ title: p.title, quantity: p.quantity })),
            topSellingProducts: [...products].sort((a, b) => (b.soldQuantity || 0) - (a.soldQuantity || 0)).slice(0, 5).map(p => ({ title: p.title, soldQuantity: p.soldQuantity || 0 })),
            slowMovingProducts: products.filter(p => (p.soldQuantity || 0) === 0).map(p => ({ title: p.title })),
            totalOrders: allOrders.length,
            pendingOrders: allOrders.filter(o => o.status === 'Placed').length,
            totalRevenue: allOrders.filter(o => o.status === 'Delivered').reduce((s, o) => s + (parseFloat(o.grandTotal || o.totalAmount) || 0), 0),
            expiringProducts: products.filter(p => p.expiryDate && new Date(p.expiryDate) <= new Date(Date.now() + 30 * 86400000)).map(p => ({ title: p.title, expiryDate: p.expiryDate }))
        };

        const q = question.toLowerCase();
        let answer = '';

        if (q.includes('reorder') || q.includes('low stock')) {
            answer = context.lowStockProducts.length
                ? `Reorder these products first: ${context.lowStockProducts.map(p => `${p.title} (${p.quantity} left)`).join(', ')}.`
                : 'All products are sufficiently stocked.';
        } else if (q.includes('fastest') || q.includes('top') || q.includes('best sell')) {
            answer = context.topSellingProducts.length
                ? `Top selling products: ${context.topSellingProducts.map(p => `${p.title} (${p.soldQuantity} sold)`).join(', ')}.`
                : 'No sales recorded yet.';
        } else if (q.includes('slow') || q.includes('not sell')) {
            answer = context.slowMovingProducts.length
                ? `Slow-moving (0 sales): ${context.slowMovingProducts.map(p => p.title).join(', ')}.`
                : 'All products have made at least one sale.';
        } else if (q.includes('revenue')) {
            answer = `Total revenue from delivered orders: ₹${context.totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}.`;
        } else if (q.includes('summary') || q.includes('today')) {
            answer = `Business Summary: ${context.totalProducts} products, ${context.totalOrders} orders (${context.pendingOrders} pending), ₹${context.totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 2 })} total revenue. ${context.lowStockProducts.length} items low on stock.`;
        } else if (q.includes('expir')) {
            answer = context.expiringProducts.length
                ? `Products expiring within 30 days: ${context.expiringProducts.map(p => `${p.title} (${p.expiryDate})`).join(', ')}.`
                : 'No products expiring within 30 days.';
        } else {
            answer = `Based on your inventory: ${context.totalProducts} products, ${context.totalOrders} orders, ${context.lowStockProducts.length} low-stock alerts, and ₹${context.totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 2 })} in revenue.`;
        }

        return success(res, { answer, context });
    } catch (err) {
        logger.error('[COPILOT] Failed:', err);
        return error(res, 'AI Copilot error.', 500);
    }
};

// ─── Keep existing exports ──────────────────────────────────────────────────

const getSellerPerformanceReport = async (req, res) => {
    try {
        const [sellersRes, productsRes] = await Promise.all([
            dynamoDB.send(new ScanCommand({ TableName: 'Sellers' })),
            dynamoDB.send(new ScanCommand({ TableName: 'Products' }))
        ]);
        const sellers = sellersRes.Items || [];
        const products = productsRes.Items || [];
        const ranked = sellers.map(seller => {
            const sp = products.filter(p => p.sellerId === seller.sellerId);
            const totalRevenue = sp.reduce((s, p) => s + ((p.soldQuantity || 0) * (p.price || 0)), 0);
            return { ...seller, password: undefined, totalProducts: sp.length, totalRevenue };
        }).sort((a, b) => b.totalRevenue - a.totalRevenue).map((s, i) => ({ ...s, rank: i + 1 }));
        return success(res, { report: ranked });
    } catch (err) {
        return error(res, 'Failed to generate report.', 500);
    }
};

const getSellerDetailedReport = async (req, res) => {
    try {
        const sellerId = req.seller.sellerId;
        const [productsRes, transRes] = await Promise.all([
            dynamoDB.send(new ScanCommand({ TableName: 'Products', FilterExpression: 'sellerId = :sid', ExpressionAttributeValues: { ':sid': sellerId } })),
            dynamoDB.send(new ScanCommand({ TableName: 'Transactions', FilterExpression: 'sellerId = :sid', ExpressionAttributeValues: { ':sid': sellerId } }))
        ]);
        const products = productsRes.Items || [];
        const transactions = (transRes.Items || []).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 20);
        const totalRevenue = products.reduce((s, p) => s + ((p.soldQuantity || 0) * (p.price || 0)), 0);
        const lowStockItems = products.filter(p => parseInt(p.quantity) < 10);
        const categoryStats = {};
        products.forEach(p => { const c = p.category || 'General'; categoryStats[c] = (categoryStats[c] || 0) + (p.soldQuantity || 0); });
        return success(res, { report: { totalRevenue, totalQuantity: products.reduce((s, p) => s + (parseInt(p.quantity) || 0), 0), productCount: products.length, lowStockCount: lowStockItems.length, lowStockItems: lowStockItems.map(p => ({ productId: p.productId, title: p.title, quantity: p.quantity })), recentTransactions: transactions, categoryDistribution: categoryStats } });
    } catch (err) {
        return error(res, 'Failed to generate report.', 500);
    }
};

// ─── Public endpoints (preserved from original) ──────────────────────────────

const getPublicStats = async (req, res) => {
    try {
        const [sellersRes, productsRes] = await Promise.all([
            dynamoDB.send(new ScanCommand({ TableName: 'Sellers', Select: 'COUNT' })),
            dynamoDB.send(new ScanCommand({ TableName: 'Products', Select: 'COUNT' }))
        ]);
        return success(res, {
            stats: {
                activeSellers: sellersRes.Count || 0,
                newProducts: productsRes.Count || 0
            }
        });
    } catch (err) {
        return error(res, 'Stats unavailable.', 500);
    }
};

const getRecommendations = async (req, res) => {
    const { productId } = req.params;
    const { category } = req.query;
    try {
        const aiRes = await axios.get(`${AI_SERVICE_URL}/recommend/${productId}`, { params: { category }, timeout: 3000 });
        return success(res, aiRes.data);
    } catch {
        return success(res, { recommendations: [], note: 'AI engine offline — no fallback IDs returned.' });
    }
};

module.exports = { getSellerStats, getDemandForecast, aiCopilot, getSellerPerformanceReport, getSellerDetailedReport, getPublicStats, getRecommendations };
