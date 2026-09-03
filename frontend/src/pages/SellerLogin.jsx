import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, Eye, EyeOff, Loader2, Sparkles, ArrowRight, ShieldCheck, BarChart2, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SellerLogin() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState('');

    const fillDemo = () => setForm({ email: 'seller@demo.com', password: 'demo1234' });
    const fill2 = () => setForm({ email: 'seller2@demo.com', password: 'demo1234' });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErr('');
        setLoading(true);
        try {
            await login(form.email, form.password, 'seller');
            navigate('/sell/dashboard');
        } catch (e) {
            setErr(e.response?.data?.message || e.message || 'Login failed. Check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-950 flex">
            {/* Left panel */}
            <div className="hidden lg:flex lg:w-1/2 xl:w-3/5 bg-gradient-to-br from-gray-900 to-gray-950 border-r border-white/5 flex-col justify-between p-12 relative overflow-hidden">
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-blue-600/8 rounded-full blur-[100px]" />
                    <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.03) 1px, transparent 0)', backgroundSize: '40px 40px' }} />
                </div>

                <div className="relative">
                    <Link to="/" className="flex items-center gap-2.5">
                        <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                            <Package className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-bold text-xl text-white">StockPilot <span className="text-blue-400">AI</span></span>
                    </Link>
                </div>

                <div className="relative flex-1 flex flex-col justify-center py-16">
                    <div className="max-w-md">
                        <h2 className="text-5xl font-black text-white leading-tight mb-6">
                            Your AI-powered<br />
                            <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">inventory command</span><br />
                            center awaits.
                        </h2>
                        <p className="text-gray-400 text-lg leading-relaxed mb-10">
                            Manage products, track orders, forecast demand, and automate your entire business workflow — all in one beautiful dashboard.
                        </p>

                        <div className="space-y-4">
                            {[
                                { icon: <BarChart2 className="w-4 h-4 text-blue-400" />, text: 'Real-time analytics from actual order data' },
                                { icon: <Sparkles className="w-4 h-4 text-purple-400" />, text: 'AI demand forecasting & business copilot' },
                                { icon: <Zap className="w-4 h-4 text-yellow-400" />, text: 'Automated emails, alerts, and reorder recommendations' },
                            ].map(({ icon, text }) => (
                                <div key={text} className="flex items-center gap-3">
                                    <div className="w-8 h-8 bg-white/5 border border-white/10 rounded-lg flex items-center justify-center flex-shrink-0">{icon}</div>
                                    <span className="text-gray-400 text-sm">{text}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="relative">
                    <p className="text-gray-600 text-sm">© 2026 StockPilot AI · Full-stack AI Commerce Platform</p>
                </div>
            </div>

            {/* Right panel — Login form */}
            <div className="w-full lg:w-1/2 xl:w-2/5 flex flex-col items-center justify-center px-6 py-12">
                <div className="w-full max-w-md">
                    {/* Mobile logo */}
                    <div className="flex items-center gap-2.5 mb-10 lg:hidden">
                        <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center">
                            <Package className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-bold text-xl">StockPilot AI</span>
                    </div>

                    <div className="mb-8">
                        <h1 className="text-3xl font-black text-white mb-2">Welcome back</h1>
                        <p className="text-gray-400">Sign in to your seller account</p>
                    </div>

                    {/* Demo badges */}
                    <div className="mb-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-2xl">
                        <p className="text-xs font-semibold text-blue-400 mb-3 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" />
                            Demo Credentials — Click to auto-fill
                        </p>
                        <div className="flex gap-2">
                            <button type="button" onClick={fillDemo}
                                className="flex-1 py-2 px-3 bg-blue-600/20 border border-blue-500/30 rounded-xl text-xs font-semibold text-blue-300 hover:bg-blue-600/30 transition-all text-left">
                                <div className="font-bold">TechVault Electronics</div>
                                <div className="opacity-70 mt-0.5">seller@demo.com</div>
                            </button>
                            <button type="button" onClick={fill2}
                                className="flex-1 py-2 px-3 bg-green-600/20 border border-green-500/30 rounded-xl text-xs font-semibold text-green-300 hover:bg-green-600/30 transition-all text-left">
                                <div className="font-bold">FreshMart Groceries</div>
                                <div className="opacity-70 mt-0.5">seller2@demo.com</div>
                            </button>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
                            <input
                                type="email" required value={form.email}
                                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                                placeholder="seller@demo.com"
                                className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-600 focus:outline-none focus:border-blue-500 focus:bg-blue-500/5 transition-all text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
                            <div className="relative">
                                <input
                                    type={showPw ? 'text' : 'password'} required value={form.password}
                                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                                    placeholder="••••••••"
                                    className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-600 focus:outline-none focus:border-blue-500 focus:bg-blue-500/5 transition-all text-sm pr-12"
                                />
                                <button type="button" onClick={() => setShowPw(v => !v)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
                                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        {err && (
                            <div className="p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">{err}</div>
                        )}

                        <button type="submit" disabled={loading}
                            className="w-full flex items-center justify-center gap-2.5 py-3.5 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-base transition-all disabled:opacity-60 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 hover:-translate-y-0.5">
                            {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Signing in...</> : <>Sign In <ArrowRight className="w-4 h-4" /></>}
                        </button>
                    </form>

                    <div className="mt-8 text-center text-sm text-gray-500">
                        New seller?{' '}
                        <Link to="/sell/register" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">Create account</Link>
                    </div>

                    <div className="mt-8 pt-8 border-t border-white/5 flex items-center justify-center gap-6 text-xs text-gray-600">
                        <Link to="/shop/login" className="hover:text-gray-400 transition-colors">Customer Login</Link>
                        <Link to="/admin/login" className="hover:text-gray-400 transition-colors">Admin Login</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
