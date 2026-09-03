import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Package, CheckCircle, Clock, Truck, Home, Download, ArrowLeft } from 'lucide-react';
import { orderAPI } from '../../services/api';

const STATUS_STEPS = ['Placed', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Delivered'];

export default function OrderTracking() {
    const { orderId } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        (async () => {
            try {
                const res = await orderAPI.getById(orderId);
                setOrder(res.data.data?.order || null);
            } catch (e) {
                setError(e.response?.data?.message || 'Order not found.');
            } finally {
                setLoading(false);
            }
        })();
    }, [orderId]);

    const downloadInvoice = async () => {
        try {
            const res = await orderAPI.downloadInvoice(orderId);
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const a = document.createElement('a');
            a.href = url; a.download = `Invoice-${orderId}.pdf`; a.click();
        } catch { alert('Failed to download invoice.'); }
    };

    if (loading) return (
        <div className="min-h-screen bg-gray-950 flex items-center justify-center">
            <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full" />
        </div>
    );

    if (error || !order) return (
        <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center text-white gap-4">
            <Package className="w-12 h-12 opacity-30" />
            <p className="text-lg text-gray-400">{error || 'Order not found'}</p>
            <Link to="/shop/orders" className="px-6 py-2 bg-blue-600 rounded-xl text-sm font-semibold">View All Orders</Link>
        </div>
    );

    const currentIdx = order.status === 'Cancelled' ? -1 : STATUS_STEPS.indexOf(order.status);

    return (
        <div className="min-h-screen bg-gray-950 text-white">
            <div className="max-w-3xl mx-auto px-4 py-12">
                {/* Back */}
                <Link to="/shop/orders" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors text-sm">
                    <ArrowLeft className="w-4 h-4" /> Back to Orders
                </Link>

                {/* Header */}
                <div className="flex items-start justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold">Order Tracking</h1>
                        <p className="text-gray-400 font-mono mt-1">{order.orderId}</p>
                    </div>
                    <div className="text-right">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${order.status === 'Delivered' ? 'bg-green-900 text-green-300' : order.status === 'Cancelled' ? 'bg-red-900 text-red-300' : 'bg-blue-900 text-blue-300'}`}>
                            {order.status}
                        </span>
                    </div>
                </div>

                {/* Timeline */}
                {order.status !== 'Cancelled' ? (
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-6">
                        <h2 className="text-sm font-semibold text-gray-400 mb-6 uppercase tracking-wider">Order Progress</h2>
                        <div className="flex items-start justify-between relative">
                            <div className="absolute top-4 left-4 right-4 h-0.5 bg-gray-800" />
                            <div className="absolute top-4 left-4 h-0.5 bg-blue-500 transition-all" style={{ width: `${Math.max(0, currentIdx / (STATUS_STEPS.length - 1)) * 100}%` }} />
                            {STATUS_STEPS.map((step, i) => {
                                const done = i < currentIdx;
                                const active = i === currentIdx;
                                const histItem = (order.statusHistory || []).find(h => h.status === step);
                                return (
                                    <div key={step} className="flex flex-col items-center gap-2 relative z-10" style={{ width: `${100 / STATUS_STEPS.length}%` }}>
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${done ? 'bg-green-500' : active ? 'bg-blue-500' : 'bg-gray-800 border border-gray-700'}`}>
                                            {done ? <CheckCircle className="w-4 h-4 text-white" /> : <span className="w-2 h-2 rounded-full bg-current" />}
                                        </div>
                                        <div className="text-center">
                                            <p className={`text-xs font-semibold ${done || active ? 'text-white' : 'text-gray-500'}`}>{step}</p>
                                            {histItem && <p className="text-xs text-gray-500 mt-0.5">{new Date(histItem.timestamp).toLocaleDateString('en-IN')}</p>}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <div className="bg-red-950 border border-red-900 rounded-2xl p-6 mb-6">
                        <p className="text-red-400 font-semibold">Order Cancelled</p>
                        {order.cancellationReason && <p className="text-red-300 text-sm mt-1">{order.cancellationReason}</p>}
                    </div>
                )}

                {/* Tracking info */}
                {order.trackingNumber && (
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-6">
                        <h2 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">Shipment Details</h2>
                        <div className="flex gap-8">
                            <div><p className="text-xs text-gray-500">Courier</p><p className="font-medium mt-1">{order.courier || '—'}</p></div>
                            <div><p className="text-xs text-gray-500">Tracking #</p><p className="font-mono font-medium mt-1">{order.trackingNumber}</p></div>
                            {order.shippedAt && <div><p className="text-xs text-gray-500">Shipped</p><p className="font-medium mt-1">{new Date(order.shippedAt).toLocaleDateString('en-IN')}</p></div>}
                        </div>
                    </div>
                )}

                {/* Order Details */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-6">
                    <h2 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wider">Order Details</h2>
                    <div className="space-y-3 mb-4">
                        {(order.items || []).map((item, i) => (
                            <div key={i} className="flex justify-between items-center py-3 border-b border-gray-800 last:border-0">
                                <div>
                                    <p className="font-medium text-sm">{item.title || item.name}</p>
                                    <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                                </div>
                                <p className="font-semibold text-sm">₹{((parseFloat(item.price) || 0) * (item.quantity || 1)).toLocaleString('en-IN')}</p>
                            </div>
                        ))}
                    </div>
                    <div className="space-y-2 text-sm pt-2">
                        <div className="flex justify-between text-gray-400"><span>Subtotal</span><span>₹{(order.subtotal || 0).toLocaleString('en-IN')}</span></div>
                        <div className="flex justify-between text-gray-400"><span>Tax</span><span>₹{(order.tax || 0).toLocaleString('en-IN')}</span></div>
                        <div className="flex justify-between text-gray-400"><span>Shipping</span><span>{order.shippingCharge === 0 ? 'Free' : `₹${order.shippingCharge}`}</span></div>
                        <div className="flex justify-between font-bold text-base border-t border-gray-800 pt-2 mt-2">
                            <span>Grand Total</span>
                            <span className="text-blue-400">₹{(order.grandTotal || order.totalAmount || 0).toLocaleString('en-IN')}</span>
                        </div>
                    </div>
                </div>

                {/* Shipping Address */}
                {order.shippingAddress && (
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-6">
                        <h2 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">Shipping Address</h2>
                        <div className="flex items-start gap-3">
                            <Home className="w-4 h-4 text-gray-500 mt-0.5" />
                            <div className="text-sm text-gray-300 leading-relaxed">
                                {[order.shippingAddress.street || order.shippingAddress.address, order.shippingAddress.city, order.shippingAddress.state, order.shippingAddress.pincode || order.shippingAddress.zip, order.shippingAddress.country || 'India'].filter(Boolean).join(', ')}
                            </div>
                        </div>
                    </div>
                )}

                {/* Invoice */}
                {['Confirmed', 'Processing', 'Packed', 'Shipped', 'Delivered'].includes(order.status) && (
                    <button onClick={downloadInvoice} className="w-full flex items-center justify-center gap-2 py-3 border border-gray-700 rounded-2xl text-sm font-semibold hover:bg-white/5 transition-all">
                        <Download className="w-4 h-4" /> Download Invoice
                    </button>
                )}
            </div>
        </div>
    );
}
