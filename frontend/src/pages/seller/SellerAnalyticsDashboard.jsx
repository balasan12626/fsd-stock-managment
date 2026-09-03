import React, { useState, useEffect } from 'react';
import { TrendingUp, Package, ShoppingBag, Users, AlertTriangle, DollarSign, BarChart2, ArrowUpRight } from 'lucide-react';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Tooltip, Legend, Filler } from 'chart.js';
import PortalLayout from '../../components/PortalLayout';
import { analyticsAPI } from '../../services/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Tooltip, Legend, Filler);

const menuItems = [
    { path: '/sell/dashboard', label: 'Dashboard', icon: <Package className="w-5 h-5" /> },
    { path: '/sell/orders', label: 'Orders', icon: <ShoppingBag className="w-5 h-5" /> },
    { path: '/sell/analytics', label: 'Analytics', icon: <BarChart2 className="w-5 h-5" /> },
    { path: '/sell/suppliers', label: 'Suppliers', icon: <Package className="w-5 h-5" /> },
    { path: '/sell/automation', label: 'Automation', icon: <Package className="w-5 h-5" /> }
];

const StatCard = ({ title, value, subtitle, icon, color }) => (
    <div className="glass-panel rounded-2xl p-6 border border-glass">
        <div className="flex items-center justify-between mb-4">
            <div className={`p-2 rounded-xl ${color}`}>{icon}</div>
            <ArrowUpRight className="w-4 h-4 text-secondary" />
        </div>
        <p className="text-2xl font-bold mb-1">{value}</p>
        <p className="text-sm text-secondary">{title}</p>
        {subtitle && <p className="text-xs text-secondary mt-1">{subtitle}</p>}
    </div>
);

export default function SellerAnalyticsDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        analyticsAPI.getStats().then(r => setStats(r.data.data || null)).catch(() => {}).finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <PortalLayout menuItems={menuItems} userType="Seller">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">{[...Array(8)].map((_, i) => <div key={i} className="h-32 rounded-2xl bg-white/5 animate-pulse" />)}</div>
        </PortalLayout>
    );

    const revenueTrend = stats?.revenueTrend || [];
    const chartDefaults = { backgroundColor: 'transparent', borderColor: '#3b82f6', borderWidth: 2, fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#3b82f6' };

    const revenueChart = {
        labels: revenueTrend.map(r => r.date),
        datasets: [{ label: 'Revenue (₹)', data: revenueTrend.map(r => r.revenue), ...chartDefaults, backgroundColor: 'rgba(59,130,246,0.08)' }]
    };

    const catData = stats?.categoryRevenue || {};
    const catChart = {
        labels: Object.keys(catData),
        datasets: [{ data: Object.values(catData), backgroundColor: ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'] }]
    };

    return (
        <PortalLayout menuItems={menuItems} userType="Seller">
            <div className="max-w-7xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
                    <p className="text-secondary mt-1">Real-time metrics from your store</p>
                </div>

                {/* KPIs */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <StatCard title="Today's Revenue" value={`₹${(stats?.todayRevenue || 0).toLocaleString('en-IN')}`} icon={<DollarSign className="w-5 h-5 text-green-400" />} color="bg-green-500/10" />
                    <StatCard title="Month Revenue" value={`₹${(stats?.monthRevenue || 0).toLocaleString('en-IN')}`} icon={<TrendingUp className="w-5 h-5 text-blue-400" />} color="bg-blue-500/10" />
                    <StatCard title="Total Orders" value={stats?.totalOrders || 0} subtitle={`${stats?.pendingOrders || 0} pending`} icon={<ShoppingBag className="w-5 h-5 text-purple-400" />} color="bg-purple-500/10" />
                    <StatCard title="Customers" value={stats?.totalCustomers || 0} icon={<Users className="w-5 h-5 text-cyan-400" />} color="bg-cyan-500/10" />
                    <StatCard title="Units Sold" value={stats?.totalUnitsSold || 0} icon={<Package className="w-5 h-5 text-yellow-400" />} color="bg-yellow-500/10" />
                    <StatCard title="Avg Order Value" value={`₹${(stats?.avgOrderValue || 0).toLocaleString('en-IN')}`} icon={<BarChart2 className="w-5 h-5 text-indigo-400" />} color="bg-indigo-500/10" />
                    <StatCard title="Low Stock Items" value={stats?.lowStockCount || 0} icon={<AlertTriangle className="w-5 h-5 text-orange-400" />} color="bg-orange-500/10" />
                    <StatCard title="Total Products" value={stats?.totalProducts || 0} icon={<Package className="w-5 h-5 text-pink-400" />} color="bg-pink-500/10" />
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                    <div className="lg:col-span-2 glass-panel rounded-2xl p-6 border border-glass">
                        <h2 className="text-lg font-semibold mb-4">Revenue Trend (Last 7 Days)</h2>
                        {revenueTrend.length > 0 ? (
                            <Line data={revenueChart} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8', callback: v => `₹${v}` } }, x: { grid: { display: false }, ticks: { color: '#94a3b8' } } } }} />
                        ) : <p className="text-secondary text-sm">No revenue data yet.</p>}
                    </div>

                    <div className="glass-panel rounded-2xl p-6 border border-glass">
                        <h2 className="text-lg font-semibold mb-4">Sales by Category</h2>
                        {Object.keys(catData).length > 0 ? (
                            <Doughnut data={catChart} options={{ responsive: true, plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', boxWidth: 12 } } } }} />
                        ) : <p className="text-secondary text-sm">No category data yet.</p>}
                    </div>
                </div>

                {/* Low Stock Alert */}
                {stats?.lowStockProducts?.length > 0 && (
                    <div className="glass-panel rounded-2xl p-6 border border-orange-500/20 mb-6">
                        <h2 className="text-lg font-semibold mb-4 text-orange-400 flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5" /> Low Stock Alert
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {stats.lowStockProducts.map(p => (
                                <div key={p.productId} className="flex items-center justify-between p-3 rounded-xl bg-orange-500/5 border border-orange-500/10">
                                    <span className="text-sm font-medium truncate">{p.title}</span>
                                    <span className="text-orange-400 font-bold text-sm ml-2">{p.quantity} left</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Top Product */}
                {stats?.topProduct && (
                    <div className="glass-panel rounded-2xl p-6 border border-glass">
                        <h2 className="text-lg font-semibold mb-2">🏆 Top Performing Product</h2>
                        <p className="text-2xl font-bold text-accent-primary">{stats.topProduct.title}</p>
                        <p className="text-secondary text-sm mt-1">{stats.topProduct.soldQuantity} units sold</p>
                    </div>
                )}
            </div>
        </PortalLayout>
    );
}
