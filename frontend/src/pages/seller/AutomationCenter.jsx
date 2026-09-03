import React, { useState, useEffect } from 'react';
import { Zap, Package, ShoppingBag, BarChart2, Save, CheckCircle } from 'lucide-react';
import PortalLayout from '../../components/PortalLayout';
import { automationAPI } from '../../services/api';

const menuItems = [
    { path: '/sell/dashboard', label: 'Dashboard', icon: <Package className="w-5 h-5" /> },
    { path: '/sell/orders', label: 'Orders', icon: <ShoppingBag className="w-5 h-5" /> },
    { path: '/sell/analytics', label: 'Analytics', icon: <BarChart2 className="w-5 h-5" /> },
    { path: '/sell/suppliers', label: 'Suppliers', icon: <Package className="w-5 h-5" /> },
    { path: '/sell/automation', label: 'Automation', icon: <Zap className="w-5 h-5" /> }
];

const AUTOMATIONS = [
    { key: 'orderConfirmationEmail', label: 'Order Confirmation Email', description: 'Send confirmation email with invoice when order is confirmed', group: 'Emails' },
    { key: 'shippingEmail', label: 'Shipping Notification Email', description: 'Notify customer when order is shipped', group: 'Emails' },
    { key: 'deliveryEmail', label: 'Delivery Email', description: 'Send delivery confirmation and review request', group: 'Emails' },
    { key: 'lowStockAlert', label: 'Low Stock Alert', description: 'Email alert when product stock falls below threshold', group: 'Inventory' },
    { key: 'expiryAlert', label: 'Expiry Alert', description: 'Alert for products expiring within 30 days', group: 'Inventory' },
    { key: 'aiReorderRecommendation', label: 'AI Reorder Recommendation', description: 'AI-powered purchase order suggestions based on demand forecast', group: 'Inventory' },
    { key: 'dailySalesReport', label: 'Daily Sales Report', description: 'Daily summary email with key metrics', group: 'Reports' },
    { key: 'weeklyBusinessReport', label: 'Weekly Business Report', description: 'Weekly digest with trends and AI insights', group: 'Reports' },
    { key: 'customerFollowup', label: 'Customer Follow-up', description: 'Post-delivery review and satisfaction email', group: 'Customer' }
];

const Toggle = ({ checked, onChange }) => (
    <button onClick={() => onChange(!checked)}
        className={`relative w-12 h-6 rounded-full transition-all duration-300 focus:outline-none ${checked ? 'bg-blue-500' : 'bg-gray-700'}`}>
        <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all duration-300 ${checked ? 'left-7' : 'left-1'}`} />
    </button>
);

export default function AutomationCenter() {
    const [settings, setSettings] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        automationAPI.getSettings().then(r => setSettings(r.data.data?.settings || {})).catch(() => {}).finally(() => setLoading(false));
    }, []);

    const handleToggle = (key, val) => setSettings(s => ({ ...s, [key]: val }));

    const handleSave = async () => {
        setSaving(true);
        try {
            await automationAPI.updateSettings(settings);
            setSaved(true);
            setTimeout(() => setSaved(false), 2500);
        } catch { alert('Failed to save.'); } finally { setSaving(false); }
    };

    const groups = [...new Set(AUTOMATIONS.map(a => a.group))];

    return (
        <PortalLayout menuItems={menuItems} userType="Seller">
            <div className="max-w-3xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold flex items-center gap-3"><Zap className="w-8 h-8 text-yellow-400" />Automation Center</h1>
                        <p className="text-secondary mt-1">Configure which automated actions run for your store</p>
                    </div>
                    <button onClick={handleSave} disabled={saving}
                        className="flex items-center gap-2 px-5 py-2.5 bg-accent-primary text-white rounded-xl font-semibold text-sm hover:bg-blue-600 transition-all disabled:opacity-50">
                        {saved ? <CheckCircle className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                        {saved ? 'Saved!' : saving ? 'Saving...' : 'Save Settings'}
                    </button>
                </div>

                {loading ? (
                    <div className="space-y-4">{[...Array(6)].map((_, i) => <div key={i} className="h-20 rounded-2xl bg-white/5 animate-pulse" />)}</div>
                ) : (
                    <div className="space-y-8">
                        {groups.map(group => (
                            <div key={group}>
                                <h2 className="text-xs font-semibold text-secondary uppercase tracking-wider mb-4">{group}</h2>
                                <div className="space-y-3">
                                    {AUTOMATIONS.filter(a => a.group === group).map(automation => (
                                        <div key={automation.key} className="flex items-center justify-between p-5 glass-panel rounded-2xl border border-glass">
                                            <div className="flex-1 mr-4">
                                                <p className="font-semibold">{automation.label}</p>
                                                <p className="text-sm text-secondary mt-0.5">{automation.description}</p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className={`text-xs font-semibold ${settings[automation.key] ? 'text-green-400' : 'text-gray-500'}`}>
                                                    {settings[automation.key] ? 'ON' : 'OFF'}
                                                </span>
                                                <Toggle checked={!!settings[automation.key]} onChange={val => handleToggle(automation.key, val)} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </PortalLayout>
    );
}
