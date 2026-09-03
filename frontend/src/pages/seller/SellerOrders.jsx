import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Package, Search, Filter, ChevronDown, Eye, CheckCircle, Truck,
    XCircle, Clock, RefreshCw, Download, AlertCircle
} from 'lucide-react';
import PortalLayout from '../../components/PortalLayout';
import { orderAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const STATUS_COLORS = {
    Placed: 'bg-yellow-100 text-yellow-800',
    Confirmed: 'bg-blue-100 text-blue-800',
    Processing: 'bg-purple-100 text-purple-800',
    Packed: 'bg-indigo-100 text-indigo-800',
    Shipped: 'bg-cyan-100 text-cyan-800',
    Delivered: 'bg-green-100 text-green-800',
    Cancelled: 'bg-red-100 text-red-800'
};

const STATUSES = ['All', 'Placed', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];

const menuItems = [
    { path: '/sell/dashboard', label: 'Dashboard', icon: <Package className="w-5 h-5" /> },
    { path: '/sell/orders', label: 'Orders', icon: <Package className="w-5 h-5" /> },
    { path: '/sell/analytics', label: 'Analytics', icon: <Package className="w-5 h-5" /> },
    { path: '/sell/suppliers', label: 'Suppliers', icon: <Package className="w-5 h-5" /> },
    { path: '/sell/automation', label: 'Automation', icon: <Package className="w-5 h-5" /> },
    { path: '/sell/transactions', label: 'Transactions', icon: <Package className="w-5 h-5" /> }
];

export default function SellerOrders() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeStatus, setActiveStatus] = useState('All');
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [cancelReason, setCancelReason] = useState('');
    const [showCancelModal, setShowCancelModal] = useState(false);
    const limit = 20;

    const fetchOrders = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const params = { page, limit, ...(activeStatus !== 'All' && { status: activeStatus }), ...(search && { search }) };
            const res = await orderAPI.getSellerOrders(params);
            setOrders(res.data.data?.orders || []);
            setTotal(res.data.data?.total || 0);
        } catch {
            setError('Failed to load orders.');
        } finally {
            setLoading(false);
        }
    }, [page, activeStatus, search]);

    useEffect(() => { fetchOrders(); }, [fetchOrders]);

    const updateStatus = async (orderId, status, reason = '') => {
        setActionLoading(true);
        try {
            await orderAPI.updateStatus(orderId, { status, ...(reason && { cancellationReason: reason }) });
            await fetchOrders();
            if (selectedOrder?.orderId === orderId) {
                const res = await orderAPI.getById(orderId);
                setSelectedOrder(res.data.data?.order || null);
            }
        } catch (e) {
            alert(e.response?.data?.message || 'Failed to update status.');
        } finally {
            setActionLoading(false);
            setShowCancelModal(false);
        }
    };

    const downloadInvoice = async (orderId) => {
        try {
            const res = await orderAPI.downloadInvoice(orderId);
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const a = document.createElement('a');
            a.href = url;
            a.download = `Invoice-${orderId}.pdf`;
            a.click();
        } catch {
            alert('Failed to download invoice.');
        }
    };

    const nextStatus = (current) => {
        const flow = ['Placed', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Delivered'];
        const idx = flow.indexOf(current);
        return idx >= 0 && idx < flow.length - 1 ? flow[idx + 1] : null;
    };

    return (
        <PortalLayout menuItems={menuItems} userType="Seller">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold">Order Management</h1>
                        <p className="text-secondary mt-1">{total} total orders</p>
                    </div>
                    <button onClick={fetchOrders} className="p-2 rounded-xl border border-glass hover:bg-white/10 transition-all">
                        <RefreshCw className="w-5 h-5" />
                    </button>
                </div>

                {/* Status Filter */}
                <div className="flex flex-wrap gap-2 mb-6">
                    {STATUSES.map(s => (
                        <button key={s} onClick={() => { setActiveStatus(s); setPage(1); }}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${activeStatus === s ? 'bg-accent-primary text-white' : 'bg-white/5 border border-glass hover:bg-white/10'}`}>
                            {s}
                        </button>
                    ))}
                </div>

                {/* Search */}
                <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white/5 border border-glass mb-6 max-w-md">
                    <Search className="w-4 h-4 text-secondary" />
                    <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
                        placeholder="Search by order ID or customer..." className="bg-transparent border-none outline-none text-sm flex-1" />
                </div>

                {/* Orders Table */}
                {loading ? (
                    <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-16 rounded-xl bg-white/5 animate-pulse" />)}</div>
                ) : error ? (
                    <div className="flex items-center gap-3 p-6 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
                        <AlertCircle className="w-5 h-5" />
                        <span>{error}</span>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="text-center py-20 text-secondary">
                        <Package className="w-12 h-12 mx-auto mb-4 opacity-30" />
                        <p className="text-lg">No orders found</p>
                    </div>
                ) : (
                    <div className="glass-panel rounded-2xl overflow-hidden border border-glass">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-glass">
                                    {['Order ID', 'Customer', 'Items', 'Total', 'Status', 'Date', 'Actions'].map(h => (
                                        <th key={h} className="px-4 py-4 text-left text-xs font-semibold text-secondary uppercase tracking-wider">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-glass">
                                {orders.map(order => (
                                    <tr key={order.orderId} className="hover:bg-white/5 transition-colors">
                                        <td className="px-4 py-4 font-mono text-sm font-semibold text-accent-primary">{order.orderId}</td>
                                        <td className="px-4 py-4">
                                            <div className="font-medium text-sm">{order.customerName}</div>
                                            <div className="text-xs text-secondary">{order.customerEmail}</div>
                                        </td>
                                        <td className="px-4 py-4 text-sm text-secondary">{(order.items || []).length} item(s)</td>
                                        <td className="px-4 py-4 font-semibold text-sm">₹{(order.grandTotal || order.totalAmount || 0).toLocaleString('en-IN')}</td>
                                        <td className="px-4 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-700'}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-xs text-secondary">
                                            {new Date(order.createdAt).toLocaleDateString('en-IN')}
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => setSelectedOrder(order)} className="p-1.5 rounded-lg hover:bg-white/10 transition-all" title="View">
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                {nextStatus(order.status) && (
                                                    <button onClick={() => updateStatus(order.orderId, nextStatus(order.status))}
                                                        disabled={actionLoading}
                                                        className="px-3 py-1.5 bg-accent-primary text-white rounded-lg text-xs font-semibold hover:bg-blue-600 transition-all disabled:opacity-50">
                                                        → {nextStatus(order.status)}
                                                    </button>
                                                )}
                                                {!['Delivered', 'Cancelled', 'Shipped'].includes(order.status) && (
                                                    <button onClick={() => { setSelectedOrder(order); setShowCancelModal(true); }}
                                                        className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-400 transition-all" title="Cancel">
                                                        <XCircle className="w-4 h-4" />
                                                    </button>
                                                )}
                                                <button onClick={() => downloadInvoice(order.orderId)} className="p-1.5 rounded-lg hover:bg-white/10 transition-all" title="Invoice">
                                                    <Download className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {/* Pagination */}
                        {total > limit && (
                            <div className="flex items-center justify-between px-4 py-4 border-t border-glass">
                                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-4 py-2 rounded-lg border border-glass text-sm disabled:opacity-40 hover:bg-white/10 transition-all">Previous</button>
                                <span className="text-sm text-secondary">Page {page} · {total} orders</span>
                                <button onClick={() => setPage(p => p + 1)} disabled={page * limit >= total} className="px-4 py-2 rounded-lg border border-glass text-sm disabled:opacity-40 hover:bg-white/10 transition-all">Next</button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Order Detail Modal */}
            {selectedOrder && !showCancelModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.6)' }}>
                    <div className="bg-gray-900 border border-glass rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between p-6 border-b border-glass">
                            <div>
                                <h2 className="text-xl font-bold">{selectedOrder.orderId}</h2>
                                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${STATUS_COLORS[selectedOrder.status]}`}>{selectedOrder.status}</span>
                            </div>
                            <button onClick={() => setSelectedOrder(null)} className="p-2 rounded-lg hover:bg-white/10">✕</button>
                        </div>
                        <div className="p-6 space-y-6">
                            {/* Customer */}
                            <div>
                                <h3 className="text-sm font-semibold text-secondary mb-2 uppercase tracking-wider">Customer</h3>
                                <p className="font-medium">{selectedOrder.customerName}</p>
                                <p className="text-sm text-secondary">{selectedOrder.customerEmail}</p>
                            </div>

                            {/* Items */}
                            <div>
                                <h3 className="text-sm font-semibold text-secondary mb-3 uppercase tracking-wider">Items</h3>
                                <div className="space-y-2">
                                    {(selectedOrder.items || []).map((item, i) => (
                                        <div key={i} className="flex justify-between items-center p-3 rounded-xl bg-white/5">
                                            <span className="text-sm font-medium">{item.title || item.name}</span>
                                            <div className="text-right">
                                                <div className="text-sm font-semibold">×{item.quantity}</div>
                                                <div className="text-xs text-secondary">₹{item.price}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Pricing */}
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between"><span className="text-secondary">Subtotal</span><span>₹{selectedOrder.subtotal?.toLocaleString('en-IN')}</span></div>
                                <div className="flex justify-between"><span className="text-secondary">Tax</span><span>₹{selectedOrder.tax?.toLocaleString('en-IN')}</span></div>
                                <div className="flex justify-between"><span className="text-secondary">Shipping</span><span>{selectedOrder.shippingCharge === 0 ? 'Free' : `₹${selectedOrder.shippingCharge}`}</span></div>
                                <div className="flex justify-between font-bold text-lg border-t border-glass pt-2">
                                    <span>Grand Total</span>
                                    <span className="text-accent-primary">₹{(selectedOrder.grandTotal || selectedOrder.totalAmount || 0).toLocaleString('en-IN')}</span>
                                </div>
                            </div>

                            {/* Status Timeline */}
                            <div>
                                <h3 className="text-sm font-semibold text-secondary mb-3 uppercase tracking-wider">Status History</h3>
                                <div className="space-y-2">
                                    {(selectedOrder.statusHistory || []).map((h, i) => (
                                        <div key={i} className="flex items-start gap-3">
                                            <div className="w-2 h-2 rounded-full bg-accent-primary mt-1.5 flex-shrink-0" />
                                            <div>
                                                <div className="text-sm font-medium">{h.status}</div>
                                                <div className="text-xs text-secondary">{new Date(h.timestamp).toLocaleString('en-IN')}</div>
                                                {h.note && <div className="text-xs text-secondary italic">{h.note}</div>}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-wrap gap-3 pt-2 border-t border-glass">
                                {nextStatus(selectedOrder.status) && (
                                    <button onClick={() => updateStatus(selectedOrder.orderId, nextStatus(selectedOrder.status))}
                                        disabled={actionLoading}
                                        className="flex-1 py-2.5 bg-accent-primary text-white rounded-xl font-semibold text-sm hover:bg-blue-600 transition-all disabled:opacity-50">
                                        Mark as {nextStatus(selectedOrder.status)}
                                    </button>
                                )}
                                <button onClick={() => downloadInvoice(selectedOrder.orderId)}
                                    className="px-4 py-2.5 border border-glass rounded-xl text-sm hover:bg-white/10 transition-all flex items-center gap-2">
                                    <Download className="w-4 h-4" /> Invoice
                                </button>
                                {!['Delivered', 'Cancelled', 'Shipped'].includes(selectedOrder.status) && (
                                    <button onClick={() => setShowCancelModal(true)}
                                        className="px-4 py-2.5 border border-red-500/50 text-red-400 rounded-xl text-sm hover:bg-red-500/10 transition-all">
                                        Cancel Order
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Cancel Modal */}
            {showCancelModal && selectedOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.6)' }}>
                    <div className="bg-gray-900 border border-red-500/30 rounded-2xl w-full max-w-md p-6">
                        <h2 className="text-xl font-bold text-red-400 mb-4">Cancel Order</h2>
                        <p className="text-secondary text-sm mb-4">Please provide a reason for cancellation. Stock will be automatically restored.</p>
                        <textarea value={cancelReason} onChange={e => setCancelReason(e.target.value)}
                            placeholder="e.g. Customer requested cancellation..."
                            className="w-full p-3 rounded-xl bg-white/5 border border-glass text-sm resize-none h-24 outline-none mb-4" />
                        <div className="flex gap-3">
                            <button onClick={() => { setShowCancelModal(false); setCancelReason(''); }} className="flex-1 py-2.5 border border-glass rounded-xl text-sm hover:bg-white/10 transition-all">Back</button>
                            <button onClick={() => updateStatus(selectedOrder.orderId, 'Cancelled', cancelReason)}
                                disabled={!cancelReason.trim() || actionLoading}
                                className="flex-1 py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition-all disabled:opacity-50">
                                {actionLoading ? 'Cancelling...' : 'Confirm Cancel'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </PortalLayout>
    );
}
