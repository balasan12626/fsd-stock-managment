import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Eye, EyeOff, Loader2, Sparkles, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function CustomerLogin() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState('');

    const fillDemo = () => setForm({ email: 'customer@demo.com', password: 'demo1234' });
    const fillDemo2 = () => setForm({ email: 'customer2@demo.com', password: 'demo1234' });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErr('');
        setLoading(true);
        try {
            await login(form.email, form.password, 'customer');
            navigate('/shop');
        } catch (e) {
            setErr(e.response?.data?.message || e.message || 'Login failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-md">
                <div className="flex items-center justify-center gap-2.5 mb-10">
                    <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center">
                        <ShoppingBag className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-bold text-xl text-white">StockPilot AI</span>
                </div>

                <div className="bg-gray-900 border border-white/10 rounded-2xl p-8">
                    <div className="mb-6">
                        <h1 className="text-2xl font-black text-white mb-1">Customer Login</h1>
                        <p className="text-gray-400 text-sm">Sign in to browse and order products</p>
                    </div>

                    <div className="mb-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                        <p className="text-xs font-semibold text-blue-400 mb-2 flex items-center gap-1">
                            <Sparkles className="w-3 h-3" /> Demo accounts — click to fill
                        </p>
                        <div className="flex gap-2">
                            <button type="button" onClick={fillDemo} className="flex-1 py-2 bg-blue-600/20 border border-blue-500/30 rounded-lg text-xs text-blue-300 hover:bg-blue-600/30 transition-all">Arjun Menon</button>
                            <button type="button" onClick={fillDemo2} className="flex-1 py-2 bg-green-600/20 border border-green-500/30 rounded-lg text-xs text-green-300 hover:bg-green-600/30 transition-all">Kavya Reddy</button>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1.5">Email</label>
                            <input type="email" required value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                                placeholder="customer@demo.com"
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-600 focus:outline-none focus:border-blue-500 transition-all text-sm" />
                        </div>
                        <div className="relative">
                            <label className="block text-sm font-medium text-gray-300 mb-1.5">Password</label>
                            <input type={showPw ? 'text' : 'password'} required value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                                placeholder="••••••••"
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-600 focus:outline-none focus:border-blue-500 transition-all text-sm pr-11" />
                            <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-9 text-gray-500 hover:text-gray-300">
                                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                        {err && <p className="text-red-400 text-sm p-3 bg-red-500/10 border border-red-500/20 rounded-xl">{err}</p>}
                        <button type="submit" disabled={loading}
                            className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold transition-all disabled:opacity-60">
                            {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Signing in...</> : <>Sign In <ArrowRight className="w-4 h-4" /></>}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-sm text-gray-500">
                        New here? <Link to="/shop/signup" className="text-blue-400 hover:text-blue-300 font-semibold">Create account</Link>
                    </p>
                    <p className="mt-3 text-center text-xs text-gray-600">
                        <Link to="/sell/login" className="hover:text-gray-400">Seller Login</Link> · <Link to="/admin/login" className="hover:text-gray-400">Admin Login</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
