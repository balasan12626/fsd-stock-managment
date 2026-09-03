import React, { useState, useEffect, useRef } from 'react';
import { Bell, Package, ShoppingBag, AlertTriangle, CheckCircle, X } from 'lucide-react';
import { notificationAPI } from '../services/api';

const TYPE_ICONS = {
    NEW_ORDER: <ShoppingBag className="w-4 h-4 text-blue-400" />,
    LOW_STOCK: <AlertTriangle className="w-4 h-4 text-orange-400" />,
    EXPIRY_ALERT: <AlertTriangle className="w-4 h-4 text-yellow-400" />,
    ORDER_CANCELLED: <X className="w-4 h-4 text-red-400" />,
    DEFAULT: <Package className="w-4 h-4 text-gray-400" />
};

export default function NotificationPanel() {
    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unread, setUnread] = useState(0);
    const panelRef = useRef(null);

    const fetchNotifications = async () => {
        try {
            const res = await notificationAPI.getAll();
            setNotifications(res.data.data?.notifications || []);
            setUnread(res.data.data?.unreadCount || 0);
        } catch {}
    };

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const handler = (e) => { if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handleMarkRead = async (id) => {
        await notificationAPI.markRead(id);
        fetchNotifications();
    };

    const handleMarkAll = async () => {
        await notificationAPI.markAllRead();
        fetchNotifications();
    };

    return (
        <div className="relative" ref={panelRef}>
            <button onClick={() => setOpen(o => !o)} className="relative p-2.5 rounded-2xl bg-white/5 border border-glass hover:bg-white/10 transition-all">
                <Bell className="w-5 h-5 text-secondary" />
                {unread > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent-primary rounded-full text-white text-xs flex items-center justify-center font-bold">
                        {unread > 9 ? '9+' : unread}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 mt-2 w-80 bg-gray-900 border border-glass rounded-2xl shadow-2xl z-50">
                    <div className="flex items-center justify-between p-4 border-b border-glass">
                        <h3 className="font-semibold text-sm">Notifications</h3>
                        {unread > 0 && (
                            <button onClick={handleMarkAll} className="text-xs text-accent-primary hover:underline">Mark all read</button>
                        )}
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="text-center py-10 text-secondary">
                                <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
                                <p className="text-sm">No notifications</p>
                            </div>
                        ) : notifications.slice(0, 20).map(n => (
                            <div key={n.notificationId}
                                className={`flex items-start gap-3 p-4 border-b border-glass last:border-0 cursor-pointer hover:bg-white/5 transition-colors ${!n.isRead ? 'bg-blue-500/5' : ''}`}
                                onClick={() => !n.isRead && handleMarkRead(n.notificationId)}>
                                <div className="mt-0.5">{TYPE_ICONS[n.type] || TYPE_ICONS.DEFAULT}</div>
                                <div className="flex-1 min-w-0">
                                    <p className={`text-sm font-medium truncate ${!n.isRead ? 'text-white' : 'text-gray-300'}`}>{n.title}</p>
                                    <p className="text-xs text-secondary mt-0.5 line-clamp-2">{n.message}</p>
                                    <p className="text-xs text-secondary mt-1">{new Date(n.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                                </div>
                                {!n.isRead && <div className="w-2 h-2 rounded-full bg-accent-primary flex-shrink-0 mt-1.5" />}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
