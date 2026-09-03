import React, { createContext, useState, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [user, setUser] = useState(() => {
        try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
    });

    /**
     * Overloaded login:
     *   login(email, password, role)         → calls API, stores token+user
     *   login(token, userId, userData)        → legacy direct store
     */
    const login = async (emailOrToken, passwordOrUserId, roleOrUserData) => {
        // Detect new-style call: (email, password, role)
        if (typeof roleOrUserData === 'string' && ['seller', 'customer', 'admin', 'superadmin'].includes(roleOrUserData)) {
            const role = roleOrUserData;
            const email = emailOrToken;
            const password = passwordOrUserId;

            let endpoint;
            if (role === 'seller') endpoint = '/seller/login';
            else if (role === 'customer') endpoint = '/customer/login';
            else endpoint = '/admin/login';

            const res = await api.post(endpoint, { email, password });
            const data = res.data?.data || res.data;
            const newToken = data.token;
            const userData = data.seller || data.user || data.admin || {};
            const finalUser = { ...userData, email, role: userData.role || role };

            localStorage.setItem('token', newToken);
            localStorage.setItem('user', JSON.stringify(finalUser));
            setToken(newToken);
            setUser(finalUser);
            return finalUser;
        }

        // Legacy: login(token, userId, userData)
        const newToken = emailOrToken;
        const userData = roleOrUserData;
        const finalUser = { ...userData, role: userData?.role || (userData?.sellerId ? 'seller' : userData?.adminId ? 'admin' : 'customer') };
        localStorage.setItem('token', newToken);
        if (emailOrToken) localStorage.setItem('userId', passwordOrUserId);
        if (userData) localStorage.setItem('user', JSON.stringify(finalUser));
        setToken(newToken);
        setUser(finalUser);
        return finalUser;
    };

    const logout = () => {
        ['token', 'userId', 'user', 'sellerId', 'seller'].forEach(k => localStorage.removeItem(k));
        setToken(null);
        setUser(null);
    };

    const isAuthenticated = () => !!(token || localStorage.getItem('token'));

    const getRole = () => {
        if (user?.role) return user.role;
        try {
            const u = JSON.parse(localStorage.getItem('user') || '{}');
            return u.role || (u.sellerId ? 'seller' : u.adminId ? 'admin' : u.customerId ? 'customer' : null);
        } catch { return null; }
    };

    const isAdmin = () => ['admin', 'superadmin'].includes(getRole());
    const isSeller = () => getRole() === 'seller';
    const isCustomer = () => getRole() === 'customer';

    return (
        <AuthContext.Provider value={{ token, user, login, logout, isAuthenticated, getRole, isAdmin, isSeller, isCustomer }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};
