import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Package, ShoppingBag, TrendingUp, Users, AlertTriangle, DollarSign,
    BarChart2, Zap, Bell, Settings, LogOut, Menu, X, Sparkles, ChevronRight,
    ArrowUpRight, ArrowDownRight, Sun, Moon, Loader2, RefreshCw
} from 'lucide-react';
import { Line, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, LineElement, PointElement, ArcElement, Tooltip, Legend, Filler } from 'chart.js';
import { analyticsAPI, orderAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import NotificationPanel from '../components/NotificationPanel';
import AICopilot from '../components/AICopilot';

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, ArcElement, Tooltip, Legend, Filler);

const NAV_ITEMS = [
    { path: '/sell/dashboard', label: 'Dashboard', icon: BarChart2 },
    { path: '/sell/orders', label: 'Orders', icon: ShoppingBag },
    { path: '/sell/analytics', label: 'Analytics', icon: TrendingUp },
    { path: '/sell/suppliers', label: 'Suppliers', icon: Package },
    { path: '/sell/automation', label: 'Automation', icon: Zap },
    { path: '/sell/reports', label: 'Reports', icon: BarChart2 },
    { path: '/sell/transactions', label: 'Transactions', icon: DollarSign },
];

const KPICard = ({ title, value, sub, subUp, icon: Icon, color, bg, loading }) => (
    <div className={`rounded-2xl p-5 border ${bg} flex flex-col gap-3`}>
        <div className="flex items-center justify-between">
            <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}>
                <Icon className="w-5 h-5" />
            </div>
            {sub && !loading && (
                <div className={`flex items-center gap-1 text-xs font-semibold ${subUp ? 'text-green-400' : 'text-red-400'}`}>
                    {subUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {sub}
                </div>
            )}
        </div>
        {loading ? (
            <div className="space-y-2">
                <div className="h-7 w-24 rounded-lg bg-white/5 animate-pulse" />
                <div className="h-4 w-16 rounded bg-white/5 animate-pulse" />
            </div>
        ) : (
            <>
                <div className="text-2xl font-black text-white">{value}</div>
                <div className="text-xs text-gray-500">{title}</div>
            </>
        )}
    </div>
);

export default function SellerDashboard() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [recentOrders, setRecentOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showCopilot, setShowCopilot] = useState(false);
    const loc = window.location.pathname;

    const fetchData = async () => {
        setLoading(true);
        try {
            const [statsRes, ordersRes] = await Promise.all([
                analyticsAPI.getStats(),
                orderAPI.getSellerOrders({ limit: 5 })
            ]);
            setStats(statsRes.data?.data || statsRes.data);
            setRecentOrders(ordersRes.data?.data?.orders || []);
        } catch (e) {
            console.error('Dashboard fetch error:', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const handleLogout = () => { logout(); navigate('/sell/login'); };

    const seller = user || {};
    const greeting = () => {
        const h = new Date().getHours();
        if (h < 12) return 'Good morning';
        if (h < 17) return 'Good afternoon';
        return 'Good evening';
    };

    const revenueTrend = stats?.revenueTrend || [];
    const revenueChartData = {
        labels: revenueTrend.map(r => r.date),
        datasets: [{
            label: 'Revenue (₹)',
            data: revenueTrend.map(r => r.revenue),
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59,130,246,0.1)',
            fill: true, tension: 0.4,
            pointRadius: 4, pointBackgroundColor: '#3b82f6',
            borderWidth: 2
        }]
    };

    const catData = stats?.categoryRevenue || {};
    const categoryChart = {
        labels: Object.keys(catData).length ? Object.keys(catData) : ['No data'],
        datasets: [{
            data: Object.values(catData).length ? Object.values(catData) : [1],
            backgroundColor: ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'],
            borderWidth: 0
        }]
    };

    const chartOpts = {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
            y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b', callback: v => `₹${v}` } },
            x: { grid: { display: false }, ticks: { color: '#64748b' } }
        }
    };

    const STATUS_COLORS = { Placed: 'bg-yellow-500/20 text-yellow-400', Confirmed: 'bg-blue-500/20 text-blue-400', Processing: 'bg-purple-500/20 text-purple-400', Packed: 'bg-indigo-500/20 text-indigo-400', Shipped: 'bg-cyan-500/20 text-cyan-400', Delivered: 'bg-green-500/20 text-green-400', Cancelled: 'bg-red-500/20 text-red-400' };

    const sidebar = (
        <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-gray-950 border-r border-white/5 flex flex-col transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
            <div className="p-5 border-b border-white/5">
                <Link to="/" className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/30">
                        <Package className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-bold text-white">StockPilot <span className="text-blue-400">AI</span></span>
                </Link>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-1">
                {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
                    <Link key={path} to={path}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${loc === path ? 'bg-blue-600/15 text-blue-400 border border-blue-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                        <Icon className="w-4 h-4 flex-shrink-0" />
                        {label}
                        {loc === path && <ChevronRight className="w-3.5 h-3.5 ml-auto" />}
                    </Link>
                ))}
            </div>

            <div className="p-3 border-t border-white/5 space-y-1">
                <button onClick={toggleTheme}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all">
                    {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                    {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                </button>
                <button onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all">
                    <LogOut className="w-4 h-4" /> Sign Out
                </button>
            </div>
        </aside>
    );

    return (
        <div className="flex min-h-screen bg-gray-950 text-white">
            {sidebar}

            {/* Overlay for mobile */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
            )}

            {/* Main */}
            <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
                {/* Top bar */}
                <header className="h-16 border-b border-white/5 bg-gray-950/80 backdrop-blur-xl flex items-center justify-between px-4 lg:px-8 sticky top-0 z-20">
                    <div className="flex items-center gap-4">
                        <button className="lg:hidden p-2 rounded-lg hover:bg-white/5" onClick={() => setSidebarOpen(o => !o)}>
                            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </button>
                        <div className="hidden sm:block">
                            <p className="text-sm text-gray-400">{greeting()}, <span className="font-semibold text-white">{seller.companyName || seller.name || 'Seller'} 👋</span></p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button onClick={fetchData} className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors" title="Refresh">
                            <RefreshCw className="w-4 h-4" />
                        </button>
                        <button onClick={() => setShowCopilot(c => !c)}
                            className="flex items-center gap-2 px-3 py-2 bg-blue-500/10 border border-blue-500/20 rounded-xl text-blue-400 hover:bg-blue-500/20 transition-all text-sm font-semibold">
                            <Sparkles className="w-4 h-4" /> AI Copilot
                        </button>
                        <NotificationPanel />
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                            {(seller.companyName || seller.name || 'S')[0].toUpperCase()}
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1 p-4 lg:p-8 space-y-6">
                    {/* KPI Cards */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <KPICard loading={loading} title="Total Revenue" value={`₹${(stats?.totalRevenue || 0).toLocaleString('en-IN')}`} sub="vs last month" subUp icon={DollarSign} color="bg-green-500/20 text-green-400" bg="bg-gray-900 border-white/5" />
                        <KPICard loading={loading} title="Total Orders" value={stats?.totalOrders || 0} sub={`${stats?.pendingOrders || 0} pending`} subUp icon={ShoppingBag} color="bg-blue-500/20 text-blue-400" bg="bg-gray-900 border-white/5" />
                        <KPICard loading={loading} title="Total Products" value={stats?.totalProducts || 0} icon={Package} color="bg-purple-500/20 text-purple-400" bg="bg-gray-900 border-white/5" />
                        <KPICard loading={loading} title="Low Stock Alert" value={stats?.lowStockCount || 0} sub={stats?.lowStockCount > 0 ? 'Needs attention' : 'All good'} subUp={!stats?.lowStockCount} icon={AlertTriangle} color="bg-orange-500/20 text-orange-400" bg="bg-gray-900 border-white/5" />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Revenue Chart */}
                        <div className="lg:col-span-2 bg-gray-900 border border-white/5 rounded-2xl p-5">
                            <div className="flex items-center justify-between mb-5">
                                <div>
                                    <h3 className="font-bold text-base">Revenue Trend</h3>
                                    <p className="text-xs text-gray-500 mt-0.5">Last 7 days from confirmed orders</p>
                                </div>
                                <span className="text-xs bg-green-500/15 text-green-400 px-2.5 py-1 rounded-full font-semibold">Live Data</span>
                            </div>
                            <div style={{ height: '220px' }}>
                                {loading ? (
                                    <div className="h-full flex items-center justify-center">
                                        <Loader2 className="w-6 h-6 animate-spin text-gray-600" />
                                    </div>
                                ) : revenueTrend.length > 0 ? (
                                    <Line data={revenueChartData} options={chartOpts} />
                                ) : (
                                    <div className="h-full flex flex-col items-center justify-center gap-2 text-gray-600">
                                        <TrendingUp className="w-8 h-8 opacity-30" />
                                        <p className="text-sm">No revenue data yet. Create orders to see trends.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Category + AI Insights */}
                        <div className="space-y-4">
                            <div className="bg-gray-900 border border-white/5 rounded-2xl p-5">
                                <h3 className="font-bold text-sm mb-4">Sales by Category</h3>
                                {Object.keys(catData).length > 0 ? (
                                    <div style={{ height: '120px' }}>
                                        <Doughnut data={categoryChart} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: '#94a3b8', boxWidth: 10, font: { size: 11 } } } }, cutout: '70%' }} />
                                    </div>
                                ) : (
                                    <div className="h-28 flex items-center justify-center text-gray-600 text-sm">No category data</div>
                                )}
                            </div>

                            {/* AI Insights */}
                            <div className="bg-gradient-to-br from-blue-600/10 to-purple-600/10 border border-blue-500/20 rounded-2xl p-5">
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="w-7 h-7 bg-blue-500/20 rounded-lg flex items-center justify-center">
                                        <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                                    </div>
                                    <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">AI Insights</span>
                                </div>
                                {loading ? (
                                    <div className="space-y-2">{[...Array(3)].map((_, i) => <div key={i} className="h-3 bg-white/5 rounded animate-pulse" />)}</div>
                                ) : (
                                    <div className="space-y-2 text-xs text-gray-400">
                                        {stats?.lowStockCount > 0 && <p>⚠️ {stats.lowStockCount} product{stats.lowStockCount > 1 ? 's' : ''} need restocking</p>}
                                        {stats?.topProduct && <p>🏆 Top seller: <span className="text-white font-medium">{stats.topProduct.title}</span></p>}
                                        {stats?.pendingOrders > 0 && <p>📦 {stats.pendingOrders} order{stats.pendingOrders > 1 ? 's' : ''} awaiting confirmation</p>}
                                        {stats?.expiringCount > 0 && <p>⏰ {stats.expiringCount} product{stats.expiringCount > 1 ? 's' : ''} expiring within 30 days</p>}
                                        {!stats?.lowStockCount && !stats?.pendingOrders && <p>✅ Everything looks good! Business is running smoothly.</p>}
                                    </div>
                                )}
                                <button onClick={() => setShowCopilot(true)}
                                    className="mt-4 w-full py-2 bg-blue-600/20 border border-blue-500/30 rounded-xl text-xs text-blue-400 font-semibold hover:bg-blue-600/30 transition-all flex items-center justify-center gap-1.5">
                                    <Sparkles className="w-3 h-3" /> Ask AI Copilot
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Recent Orders */}
                    <div className="bg-gray-900 border border-white/5 rounded-2xl overflow-hidden">
                        <div className="flex items-center justify-between p-5 border-b border-white/5">
                            <h3 className="font-bold">Recent Orders</h3>
                            <Link to="/sell/orders" className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-semibold">
                                View all <ChevronRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>
                        {loading ? (
                            <div className="p-5 space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-12 rounded-xl bg-white/5 animate-pulse" />)}</div>
                        ) : recentOrders.length === 0 ? (
                            <div className="text-center py-12 text-gray-600">
                                <ShoppingBag className="w-10 h-10 mx-auto mb-3 opacity-30" />
                                <p className="text-sm">No orders yet. Share your store link to start receiving orders.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                            {['Order ID', 'Customer', 'Items', 'Total', 'Status', 'Date'].map(h => (
                                                <th key={h} className="px-5 py-3">{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {recentOrders.map(order => (
                                            <tr key={order.orderId} className="hover:bg-white/3 transition-colors">
                                                <td className="px-5 py-3.5">
                                                    <Link to={`/sell/orders`} className="font-mono text-sm font-semibold text-blue-400 hover:text-blue-300">{order.orderId}</Link>
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <div className="text-sm font-medium text-white">{order.customerName}</div>
                                                    <div className="text-xs text-gray-500">{order.customerEmail}</div>
                                                </td>
                                                <td className="px-5 py-3.5 text-sm text-gray-400">{(order.items || []).length} item(s)</td>
                                                <td className="px-5 py-3.5 text-sm font-bold">₹{(order.grandTotal || order.totalAmount || 0).toLocaleString('en-IN')}</td>
                                                <td className="px-5 py-3.5">
                                                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[order.status] || 'bg-gray-500/20 text-gray-400'}`}>{order.status}</span>
                                                </td>
                                                <td className="px-5 py-3.5 text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Low Stock Alert */}
                    {stats?.lowStockProducts?.length > 0 && (
                        <div className="bg-orange-500/5 border border-orange-500/20 rounded-2xl p-5">
                            <div className="flex items-center gap-2 mb-4">
                                <AlertTriangle className="w-4 h-4 text-orange-400" />
                                <h3 className="font-bold text-orange-400 text-sm">Low Stock Alert — {stats.lowStockProducts.length} product{stats.lowStockProducts.length > 1 ? 's' : ''} need attention</h3>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                {stats.lowStockProducts.map(p => (
                                    <div key={p.productId} className="flex items-center justify-between p-3 bg-orange-500/5 border border-orange-500/10 rounded-xl">
                                        <span className="text-sm font-medium truncate">{p.title}</span>
                                        <span className="text-orange-400 font-bold text-sm ml-2 flex-shrink-0">{p.quantity} left</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </main>
            </div>

            {showCopilot && <AICopilot onClose={() => setShowCopilot(false)} />}
        </div>
    );
}
