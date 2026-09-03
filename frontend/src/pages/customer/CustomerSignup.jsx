import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Eye, EyeOff, Loader2, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function CustomerSignup() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErr('');
        setLoading(true);
        try {
            const res = await api.post('/customer/register', form);
            const data = res.data?.data || res.data;
            await login(form.email, form.password, 'customer');
            navigate('/shop');
        } catch (e) {
            setErr(e.response?.data?.message || e.message || 'Registration failed.');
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
                        <h1 className="text-2xl font-black text-white mb-1">Create Account</h1>
                        <p className="text-gray-400 text-sm">Join to browse and order products</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {[['name', 'Full Name', 'text', 'Arjun Menon'], ['email', 'Email', 'email', 'you@example.com']].map(([field, label, type, ph]) => (
                            <div key={field}>
                                <label className="block text-sm font-medium text-gray-300 mb-1.5">{label}</label>
                                <input type={type} required value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                                    placeholder={ph}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-600 focus:outline-none focus:border-blue-500 transition-all text-sm" />
                            </div>
                        ))}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1.5">Password</label>
                            <div className="relative">
                                <input type={showPw ? 'text' : 'password'} required value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                                    placeholder="Create a strong password" minLength={6}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-600 focus:outline-none focus:border-blue-500 transition-all text-sm pr-11" />
                                <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                        {err && <p className="text-red-400 text-sm p-3 bg-red-500/10 border border-red-500/20 rounded-xl">{err}</p>}
                        <button type="submit" disabled={loading}
                            className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold transition-all disabled:opacity-60">
                            {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Creating account...</> : <>Create Account <ArrowRight className="w-4 h-4" /></>}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-sm text-gray-500">
                        Already have an account? <Link to="/shop/login" className="text-blue-400 hover:text-blue-300 font-semibold">Sign in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
