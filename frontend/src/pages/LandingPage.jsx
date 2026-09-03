import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    Package, TrendingUp, Zap, Brain, BarChart2, Bell, ShoppingCart,
    ChevronRight, Star, Check, ArrowRight, Play, Sparkles, Shield,
    Database, Globe, Cpu, Mail, Box
} from 'lucide-react';

const TECH_STACK = [
    { name: 'React', color: '#61DAFB', icon: '⚛' },
    { name: 'Node.js', color: '#68A063', icon: '🟢' },
    { name: 'Express', color: '#000', icon: '⚡' },
    { name: 'AWS', color: '#FF9900', icon: '☁' },
    { name: 'DynamoDB', color: '#4053D6', icon: '🗄' },
    { name: 'S3', color: '#569A31', icon: '📦' },
    { name: 'Python', color: '#3776AB', icon: '🐍' },
    { name: 'AI/ML', color: '#8B5CF6', icon: '🤖' },
    { name: 'Nodemailer', color: '#DF3025', icon: '📧' },
];

const FEATURES = [
    { icon: <Brain className="w-6 h-6" />, title: 'AI Demand Forecasting', desc: 'Predict stock needs 7–30 days ahead using machine learning. Never run out of top sellers.', color: 'from-purple-500/20 to-purple-600/10', border: 'border-purple-500/20' },
    { icon: <Zap className="w-6 h-6" />, title: 'Smart Reordering', desc: 'AI recommends reorder quantities based on demand trends, lead times, and supplier performance.', color: 'from-yellow-500/20 to-yellow-600/10', border: 'border-yellow-500/20' },
    { icon: <Mail className="w-6 h-6" />, title: 'Email Automation', desc: 'Order confirmations, shipping alerts, and daily reports sent automatically via Nodemailer.', color: 'from-blue-500/20 to-blue-600/10', border: 'border-blue-500/20' },
    { icon: <BarChart2 className="w-6 h-6" />, title: 'Business Analytics', desc: 'Real-time revenue charts, product performance, and category breakdowns from live data.', color: 'from-green-500/20 to-green-600/10', border: 'border-green-500/20' },
    { icon: <ShoppingCart className="w-6 h-6" />, title: 'Order Management', desc: 'Full lifecycle from Placed → Delivered with timeline, PDF invoices, and customer tracking.', color: 'from-cyan-500/20 to-cyan-600/10', border: 'border-cyan-500/20' },
    { icon: <Bell className="w-6 h-6" />, title: 'Smart Notifications', desc: 'Low stock alerts, new orders, expiry warnings — all delivered in real-time to your dashboard.', color: 'from-pink-500/20 to-pink-600/10', border: 'border-pink-500/20' },
];

const STEPS = [
    { n: '1', title: 'Add Products', desc: 'Upload your catalog with images, SKUs, pricing, and inventory levels' },
    { n: '2', title: 'Receive Orders', desc: 'Customers browse and purchase from your store with real-time checkout' },
    { n: '3', title: 'Track Inventory', desc: 'Every sale automatically deducts stock with full transaction history' },
    { n: '4', title: 'AI Predicts Demand', desc: 'Machine learning forecasts when you\'ll run low on each product' },
    { n: '5', title: 'Automation Acts', desc: 'Alerts, emails, and purchase orders are created without manual work' },
    { n: '6', title: 'Grow Business', desc: 'Analytics dashboard shows revenue trends, top products, and insights' },
];

const STATS = [
    { label: 'Orders Managed', value: '10,000+' },
    { label: 'AI Forecasts Run', value: '50,000+' },
    { label: 'Emails Automated', value: '25,000+' },
    { label: 'Uptime', value: '99.9%' }
];

export default function LandingPage() {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const fn = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', fn);
        return () => window.removeEventListener('scroll', fn);
    }, []);

    return (
        <div className="min-h-screen bg-gray-950 text-white overflow-x-hidden">
            {/* Navbar */}
            <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-gray-950/90 backdrop-blur-xl border-b border-white/5 shadow-lg shadow-black/20' : 'bg-transparent'}`}>
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                            <Package className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-bold text-lg tracking-tight">StockPilot <span className="text-blue-400">AI</span></span>
                    </div>
                    <div className="hidden md:flex items-center gap-8 text-sm text-gray-400">
                        <a href="#features" className="hover:text-white transition-colors">Features</a>
                        <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
                        <a href="#tech" className="hover:text-white transition-colors">Technology</a>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link to="/sell/login" className="text-sm text-gray-400 hover:text-white transition-colors hidden sm:block">Sign In</Link>
                        <Link to="/sell/login" className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5">
                            Get Started <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero */}
            <section className="relative min-h-screen flex flex-col items-center justify-center px-6 text-center pt-20">
                {/* Background */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-600/8 rounded-full blur-[120px]" />
                    <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-purple-600/8 rounded-full blur-[80px]" />
                    <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-600/8 rounded-full blur-[80px]" />
                    <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.04) 1px, transparent 0)', backgroundSize: '48px 48px' }} />
                </div>

                <div className="relative z-10 max-w-5xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400 text-xs font-semibold mb-8 tracking-wider uppercase">
                        <Sparkles className="w-3.5 h-3.5" />
                        AI-Powered SaaS Platform
                    </div>

                    <h1 className="text-5xl sm:text-6xl md:text-7xl font-black leading-tight mb-6 tracking-tight">
                        Smart Inventory.<br />
                        <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                            Automated Commerce.
                        </span><br />
                        Powered by AI.
                    </h1>

                    <p className="text-gray-400 text-lg sm:text-xl max-w-3xl mx-auto mb-10 leading-relaxed">
                        Manage inventory, orders, customers and suppliers while AI predicts demand
                        and automation handles repetitive business tasks — all in one platform.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
                        <Link to="/sell/login" className="group flex items-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-semibold text-base transition-all shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:-translate-y-0.5">
                            Start Managing Inventory
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <Link to="/shop" className="flex items-center gap-2 px-8 py-4 border border-white/10 rounded-xl font-semibold text-base hover:bg-white/5 transition-all text-gray-300">
                            <Play className="w-4 h-4" />
                            View Demo Store
                        </Link>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-2xl mx-auto mb-20">
                        {STATS.map(s => (
                            <div key={s.label} className="text-center">
                                <div className="text-2xl font-black text-white">{s.value}</div>
                                <div className="text-xs text-gray-500 mt-1">{s.label}</div>
                            </div>
                        ))}
                    </div>

                    {/* Dashboard Preview Card */}
                    <div className="relative mx-auto max-w-4xl">
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-gray-950 z-10 pointer-events-none" style={{ top: '60%' }} />
                        <div className="border border-white/10 rounded-2xl overflow-hidden bg-gray-900/80 backdrop-blur shadow-2xl shadow-black/50">
                            {/* Fake browser bar */}
                            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-gray-800/50">
                                <div className="flex gap-1.5"><div className="w-3 h-3 rounded-full bg-red-500/60"/><div className="w-3 h-3 rounded-full bg-yellow-500/60"/><div className="w-3 h-3 rounded-full bg-green-500/60"/></div>
                                <div className="flex-1 mx-4 h-6 bg-gray-700/50 rounded text-xs text-gray-500 flex items-center justify-center">stockpilot.ai/sell/dashboard</div>
                            </div>
                            {/* Dashboard preview */}
                            <div className="p-6 bg-gray-900">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <p className="text-gray-400 text-sm">Good morning, Bala 👋</p>
                                        <p className="font-semibold">Here's your store overview</p>
                                    </div>
                                    <div className="flex gap-2">
                                        {['7D','30D','3M'].map(r => <span key={r} className={`px-2 py-1 rounded text-xs ${r==='30D' ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-400'}`}>{r}</span>)}
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                                    {[
                                        { label: 'Revenue', value: '₹1,24,800', sub: '↑ 14.2%', color: 'text-green-400' },
                                        { label: 'Orders', value: '38', sub: '↑ 8.4%', color: 'text-blue-400' },
                                        { label: 'Products', value: '6', sub: '+2 new', color: 'text-purple-400' },
                                        { label: 'Low Stock', value: '2', sub: '⚠ Alert', color: 'text-orange-400' }
                                    ].map(k => (
                                        <div key={k.label} className="bg-white/5 rounded-xl p-3">
                                            <p className="text-gray-500 text-xs mb-1">{k.label}</p>
                                            <p className={`font-bold text-lg ${k.color}`}>{k.value}</p>
                                            <p className="text-gray-600 text-xs mt-0.5">{k.sub}</p>
                                        </div>
                                    ))}
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div className="bg-white/5 rounded-xl p-3 h-28 flex items-end justify-between gap-1">
                                        {[40,65,45,80,55,95,75].map((h,i) => (
                                            <div key={i} className="flex-1 bg-blue-500/30 rounded-t hover:bg-blue-500/50 transition-colors" style={{height:`${h}%`}} />
                                        ))}
                                    </div>
                                    <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-xl p-3">
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="w-6 h-6 bg-blue-500/20 rounded-lg flex items-center justify-center">
                                                <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                                            </div>
                                            <span className="text-xs font-semibold text-blue-400">AI Insights</span>
                                        </div>
                                        <p className="text-xs text-gray-400 leading-relaxed">• Samsung Monitor demand +21%<br/>• 2 products may run out in 7 days<br/>• Consider reordering Keyboard</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section id="features" className="py-24 px-6 max-w-7xl mx-auto">
                <div className="text-center mb-16">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 text-xs text-gray-400 mb-4">Features</div>
                    <h2 className="text-4xl md:text-5xl font-black mb-4">Everything you need to scale</h2>
                    <p className="text-gray-400 text-lg max-w-2xl mx-auto">One platform combining inventory, commerce, AI, and automation — so you can focus on growing.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {FEATURES.map(f => (
                        <div key={f.title} className={`bg-gradient-to-br ${f.color} border ${f.border} rounded-2xl p-6 hover:scale-[1.01] transition-all duration-200`}>
                            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center mb-4 text-white">{f.icon}</div>
                            <h3 className="font-bold text-lg mb-2">{f.title}</h3>
                            <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* How It Works */}
            <section id="how-it-works" className="py-24 px-6">
                <div className="max-w-5xl mx-auto">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 text-xs text-gray-400 mb-4">How It Works</div>
                        <h2 className="text-4xl md:text-5xl font-black mb-4">Six steps to smarter business</h2>
                    </div>
                    <div className="relative">
                        <div className="absolute left-8 top-0 bottom-0 w-px bg-gradient-to-b from-blue-500 via-purple-500 to-transparent" />
                        <div className="space-y-10">
                            {STEPS.map((s, i) => (
                                <div key={s.n} className="flex items-start gap-8 pl-4">
                                    <div className="relative flex-shrink-0">
                                        <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-sm font-black z-10 relative shadow-lg shadow-blue-500/30">{s.n}</div>
                                    </div>
                                    <div className="pb-2">
                                        <h3 className="font-bold text-lg mb-1">{s.title}</h3>
                                        <p className="text-gray-400 text-sm">{s.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Tech Stack */}
            <section id="tech" className="py-24 px-6 max-w-7xl mx-auto">
                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 text-xs text-gray-400 mb-4">Technology</div>
                    <h2 className="text-4xl font-black mb-4">Built with proven technologies</h2>
                    <p className="text-gray-400">Production-grade stack — every component chosen for reliability and scale.</p>
                </div>
                <div className="flex flex-wrap justify-center gap-4">
                    {TECH_STACK.map(t => (
                        <div key={t.name} className="flex items-center gap-2.5 px-5 py-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all">
                            <span className="text-xl">{t.icon}</span>
                            <span className="font-semibold text-sm">{t.name}</span>
                        </div>
                    ))}
                </div>
            </section>

            {/* CTA */}
            <section className="py-24 px-6">
                <div className="max-w-3xl mx-auto text-center">
                    <div className="relative bg-gradient-to-br from-blue-600/20 to-purple-600/20 border border-blue-500/20 rounded-3xl p-12">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-purple-600/5 rounded-3xl" />
                        <div className="relative">
                            <h2 className="text-4xl md:text-5xl font-black mb-4">Ready to automate<br/>your inventory?</h2>
                            <p className="text-gray-400 mb-8 text-lg">Try the demo with pre-loaded products, orders, and AI insights. No account needed.</p>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Link to="/sell/login" className="px-8 py-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-lg transition-all shadow-lg shadow-blue-500/30 hover:-translate-y-0.5">
                                    Launch Demo Dashboard
                                </Link>
                                <Link to="/shop" className="px-8 py-4 border border-white/10 rounded-xl font-bold text-lg hover:bg-white/5 transition-all text-gray-300">
                                    Browse Demo Store
                                </Link>
                            </div>
                            <div className="mt-6 flex items-center justify-center gap-6 text-sm text-gray-500">
                                <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-green-400" />Demo credentials pre-filled</span>
                                <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-green-400" />6 real products loaded</span>
                                <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-green-400" />Live AI analytics</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-white/5 py-10 px-6">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-blue-500 rounded-lg flex items-center justify-center">
                            <Package className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-bold">StockPilot AI</span>
                    </div>
                    <p className="text-gray-600 text-sm">© 2026 StockPilot AI — Intelligent Inventory & Commerce Automation Platform</p>
                    <div className="flex gap-6 text-sm text-gray-500">
                        <Link to="/sell/login" className="hover:text-white transition-colors">Seller Login</Link>
                        <Link to="/shop/login" className="hover:text-white transition-colors">Customer Login</Link>
                        <Link to="/admin/login" className="hover:text-white transition-colors">Admin</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
