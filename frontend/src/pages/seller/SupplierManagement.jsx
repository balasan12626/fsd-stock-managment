import React, { useState, useEffect } from 'react';
import { Package, ShoppingBag, BarChart2, Zap, Plus, Edit, Trash2, CheckCircle, Clock, X, Truck } from 'lucide-react';
import PortalLayout from '../../components/PortalLayout';
import { supplierAPI } from '../../services/api';

const menuItems = [
    { path: '/sell/dashboard', label: 'Dashboard', icon: <Package className="w-5 h-5" /> },
    { path: '/sell/orders', label: 'Orders', icon: <ShoppingBag className="w-5 h-5" /> },
    { path: '/sell/analytics', label: 'Analytics', icon: <BarChart2 className="w-5 h-5" /> },
    { path: '/sell/suppliers', label: 'Suppliers', icon: <Truck className="w-5 h-5" /> },
    { path: '/sell/automation', label: 'Automation', icon: <Zap className="w-5 h-5" /> }
];

const PO_STATUS_COLORS = {
    Recommended: 'bg-yellow-100 text-yellow-800',
    Approved: 'bg-blue-100 text-blue-800',
    Ordered: 'bg-purple-100 text-purple-800',
    Received: 'bg-green-100 text-green-800',
    Cancelled: 'bg-red-100 text-red-800'
};

export default function SupplierManagement() {
    const [tab, setTab] = useState('suppliers');
    const [suppliers, setSuppliers] = useState([]);
    const [purchaseOrders, setPurchaseOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ companyName: '', contactPerson: '', email: '', phone: '', address: '', averageDeliveryDays: 7 });
    const [saving, setSaving] = useState(false);

    const fetchAll = async () => {
        setLoading(true);
        try {
            const [sRes, poRes] = await Promise.all([supplierAPI.getAll(), supplierAPI.getPurchaseOrders()]);
            setSuppliers(sRes.data.data?.suppliers || []);
            setPurchaseOrders(poRes.data.data?.purchaseOrders || []);
        } catch {} finally { setLoading(false); }
    };

    useEffect(() => { fetchAll(); }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await supplierAPI.create(form);
            setShowModal(false);
            setForm({ companyName: '', contactPerson: '', email: '', phone: '', address: '', averageDeliveryDays: 7 });
            fetchAll();
        } catch (err) { alert(err.response?.data?.message || 'Failed.'); } finally { setSaving(false); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this supplier?')) return;
        try { await supplierAPI.delete(id); fetchAll(); } catch { alert('Failed.'); }
    };

    const updatePOStatus = async (id, status) => {
        try { await supplierAPI.updatePurchaseOrderStatus(id, { status }); fetchAll(); } catch { alert('Failed.'); }
    };

    return (
        <PortalLayout menuItems={menuItems} userType="Seller">
            <div className="max-w-6xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold">Supplier Management</h1>
                        <p className="text-secondary mt-1">Manage suppliers and purchase orders</p>
                    </div>
                    {tab === 'suppliers' && (
                        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-accent-primary text-white rounded-xl font-semibold text-sm hover:bg-blue-600 transition-all">
                            <Plus className="w-4 h-4" /> Add Supplier
                        </button>
                    )}
                </div>

                {/* Tabs */}
                <div className="flex gap-4 mb-6 border-b border-glass">
                    {[['suppliers', 'Suppliers'], ['purchase-orders', 'Purchase Orders']].map(([key, label]) => (
                        <button key={key} onClick={() => setTab(key)} className={`pb-3 text-sm font-semibold transition-colors ${tab === key ? 'text-accent-primary border-b-2 border-accent-primary' : 'text-secondary hover:text-primary'}`}>{label}</button>
                    ))}
                </div>

                {loading ? (
                    <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-20 rounded-xl bg-white/5 animate-pulse" />)}</div>
                ) : tab === 'suppliers' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {suppliers.length === 0 ? (
                            <div className="col-span-full text-center py-16 text-secondary">
                                <Truck className="w-10 h-10 mx-auto mb-3 opacity-30" />
                                <p>No suppliers yet. Add your first supplier.</p>
                            </div>
                        ) : suppliers.map(s => (
                            <div key={s.supplierId} className="glass-panel border border-glass rounded-2xl p-5">
                                <div className="flex items-start justify-between mb-3">
                                    <div>
                                        <h3 className="font-semibold">{s.companyName}</h3>
                                        <p className="text-xs text-secondary">{s.contactPerson}</p>
                                    </div>
                                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${s.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'}`}>{s.status}</span>
                                </div>
                                <div className="space-y-1 text-sm text-secondary mb-4">
                                    <p>📧 {s.email}</p>
                                    {s.phone && <p>📞 {s.phone}</p>}
                                    <p>🚚 Avg delivery: {s.averageDeliveryDays} days</p>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => handleDelete(s.supplierId)} className="flex items-center gap-1 px-3 py-1.5 text-red-400 border border-red-400/30 rounded-lg text-xs hover:bg-red-500/10 transition-all">
                                        <Trash2 className="w-3 h-3" /> Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="glass-panel border border-glass rounded-2xl overflow-hidden">
                        {purchaseOrders.length === 0 ? (
                            <div className="text-center py-16 text-secondary">
                                <Package className="w-10 h-10 mx-auto mb-3 opacity-30" />
                                <p>No purchase orders yet.</p>
                            </div>
                        ) : (
                            <table className="w-full">
                                <thead className="border-b border-glass">
                                    <tr>{['PO ID', 'Product', 'Recommended', 'Approved', 'Status', 'Actions'].map(h => <th key={h} className="px-4 py-4 text-left text-xs font-semibold text-secondary uppercase">{h}</th>)}</tr>
                                </thead>
                                <tbody className="divide-y divide-glass">
                                    {purchaseOrders.map(po => (
                                        <tr key={po.purchaseOrderId} className="hover:bg-white/5">
                                            <td className="px-4 py-3 font-mono text-xs text-accent-primary">{po.purchaseOrderId}</td>
                                            <td className="px-4 py-3 text-sm">{po.productId}</td>
                                            <td className="px-4 py-3 text-sm">{po.recommendedQuantity}</td>
                                            <td className="px-4 py-3 text-sm font-semibold">{po.approvedQuantity}</td>
                                            <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${PO_STATUS_COLORS[po.status]}`}>{po.status}</span></td>
                                            <td className="px-4 py-3">
                                                <div className="flex gap-2">
                                                    {po.status === 'Recommended' && <button onClick={() => updatePOStatus(po.purchaseOrderId, 'Approved')} className="px-2 py-1 bg-blue-600 text-white rounded text-xs font-semibold">Approve</button>}
                                                    {po.status === 'Approved' && <button onClick={() => updatePOStatus(po.purchaseOrderId, 'Ordered')} className="px-2 py-1 bg-purple-600 text-white rounded text-xs font-semibold">Mark Ordered</button>}
                                                    {po.status === 'Ordered' && <button onClick={() => updatePOStatus(po.purchaseOrderId, 'Received')} className="px-2 py-1 bg-green-600 text-white rounded text-xs font-semibold">Mark Received</button>}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}
            </div>

            {/* Add Supplier Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
                    <div className="bg-gray-900 border border-glass rounded-2xl w-full max-w-lg p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold">Add Supplier</h2>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white/10 rounded-lg"><X className="w-5 h-5" /></button>
                        </div>
                        <form onSubmit={handleCreate} className="space-y-4">
                            {[['companyName', 'Company Name *'], ['contactPerson', 'Contact Person'], ['email', 'Email *'], ['phone', 'Phone'], ['address', 'Address']].map(([field, label]) => (
                                <div key={field}>
                                    <label className="block text-sm font-medium mb-1">{label}</label>
                                    <input type={field === 'email' ? 'email' : 'text'} required={label.includes('*')} value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                                        className="w-full p-3 rounded-xl bg-white/5 border border-glass text-sm outline-none focus:border-accent-primary" />
                                </div>
                            ))}
                            <div>
                                <label className="block text-sm font-medium mb-1">Avg Delivery Days</label>
                                <input type="number" min="1" value={form.averageDeliveryDays} onChange={e => setForm(f => ({ ...f, averageDeliveryDays: parseInt(e.target.value) }))}
                                    className="w-full p-3 rounded-xl bg-white/5 border border-glass text-sm outline-none focus:border-accent-primary" />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 border border-glass rounded-xl text-sm hover:bg-white/10 transition-all">Cancel</button>
                                <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-accent-primary text-white rounded-xl text-sm font-semibold hover:bg-blue-600 transition-all disabled:opacity-50">
                                    {saving ? 'Adding...' : 'Add Supplier'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </PortalLayout>
    );
}
