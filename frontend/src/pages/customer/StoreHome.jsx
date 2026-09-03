import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Search, Package, Star, Filter, ChevronRight, User, LogOut, ShoppingBag, Loader2, AlertCircle } from 'lucide-react';
import { customerAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const CATEGORIES = ['All', 'Monitors', 'Peripherals', 'Audio', 'Beverages', 'Oils & Condiments'];

const BADGE_COLORS = {
    'In Stock': 'bg-green-500/20 text-green-400',
    'Low Stock': 'bg-orange-500/20 text-orange-400',
    'Out of Stock': 'bg-red-500/20 text-red-400'
};

function ProductCard({ product, onAddToCart }) {
    const [adding, setAdding] = useState(false);
    const stockBadge = product.quantity === 0 ? 'Out of Stock' : product.quantity <= (product.lowStockThreshold || 10) ? 'Low Stock' : 'In Stock';

    const handleAdd = async (e) => {
        e.preventDefault();
        if (product.quantity === 0) return;
        setAdding(true);
        await onAddToCart(product);
        setTimeout(() => setAdding(false), 600);
    };

    return (
        <Link to={`/shop/product/${product.productId}`} className="group block bg-gray-900 border border-white/5 rounded-2xl overflow-hidden hover:border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-200 hover:-translate-y-0.5">
            <div className="relative aspect-[4/3] bg-gray-800 overflow-hidden">
                {product.imageUrls?.[0] ? (
                    <img src={product.imageUrls[0]} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-12 h-12 text-gray-600" />
                    </div>
                )}
                <div className="absolute top-3 left-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${BADGE_COLORS[stockBadge]}`}>{stockBadge}</span>
                </div>
                {product.category && (
                    <div className="absolute top-3 right-3">
                        <span className="px-2 py-0.5 bg-black/50 backdrop-blur-sm rounded-full text-xs text-gray-300">{product.category}</span>
                    </div>
                )}
            </div>

            <div className="p-4">
                <div className="text-xs text-gray-500 mb-1">{product.brand || product.seller?.companyName || ''}</div>
                <h3 className="font-semibold text-sm text-white leading-snug mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">{product.title}</h3>

                <div className="flex items-center gap-1 mb-3">
                    {[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />)}
                    <span className="text-xs text-gray-500 ml-1">(4.8)</span>
                </div>

                <div className="flex items-center justify-between">
                    <div>
                        <div className="text-lg font-black text-white">₹{(product.price || 0).toLocaleString('en-IN')}</div>
                        {product.quantity > 0 && <div className="text-xs text-gray-600">{product.quantity} in stock</div>}
                    </div>
                    <button onClick={handleAdd} disabled={product.quantity === 0 || adding}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${product.quantity === 0 ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20'}`}>
                        {adding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShoppingCart className="w-3.5 h-3.5" />}
                        {adding ? 'Added!' : 'Add'}
                    </button>
                </div>
            </div>
        </Link>
    );
}

export default function StoreHome() {
    const { isAuthenticated, isCustomer, user, logout } = useAuth();
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [cartCount, setCartCount] = useState(0);
    const [toast, setToast] = useState('');

    useEffect(() => {
        customerAPI.getProducts().then(r => {
            const prods = r.data?.data || r.data || [];
            setProducts(Array.isArray(prods) ? prods : []);
        }).catch(() => setErr('Failed to load products.')).finally(() => setLoading(false));

        if (isAuthenticated() && isCustomer()) {
            customerAPI.cart.get().then(r => {
                const items = r.data?.data || r.data || [];
                setCartCount(Array.isArray(items) ? items.reduce((s, i) => s + (i.quantity || 1), 0) : 0);
            }).catch(() => {});
        }
    }, []);

    const handleAddToCart = async (product) => {
        if (!isAuthenticated() || !isCustomer()) {
            navigate('/shop/login');
            return;
        }
        try {
            await customerAPI.cart.add(product, 1);
            setCartCount(c => c + 1);
            setToast(`${product.title} added to cart!`);
            setTimeout(() => setToast(''), 2500);
        } catch (e) {
            setToast(e.response?.data?.message || 'Failed to add to cart.');
            setTimeout(() => setToast(''), 2500);
        }
    };

    const filtered = products.filter(p => {
        const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase()) || (p.brand || '').toLowerCase().includes(search.toLowerCase());
        const matchCat = category === 'All' || p.category === category;
        return matchSearch && matchCat;
    });

    return (
        <div className="min-h-screen bg-gray-950 text-white">
            {/* Toast */}
            {toast && (
                <div className="fixed top-4 right-4 z-50 bg-gray-800 border border-white/10 text-white px-4 py-3 rounded-xl shadow-2xl text-sm font-medium animate-fade-in">
                    {toast}
                </div>
            )}

            {/* Header */}
            <header className="sticky top-0 z-30 bg-gray-950/90 backdrop-blur-xl border-b border-white/5">
                <div className="max-w-7xl mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-4">
                    <Link to="/" className="flex items-center gap-2 flex-shrink-0">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                            <Package className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-bold text-white hidden sm:block">StockPilot <span className="text-blue-400">Store</span></span>
                    </Link>

                    <div className="flex-1 max-w-lg">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                            <input value={search} onChange={e => setSearch(e.target.value)}
                                placeholder="Search products, brands..."
                                className="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-blue-500 transition-all" />
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {isAuthenticated() && isCustomer() ? (
                            <>
                                <Link to="/shop/orders" className="text-gray-400 hover:text-white text-sm hidden sm:block">My Orders</Link>
                                <button onClick={() => { logout(); }} className="text-gray-400 hover:text-white">
                                    <LogOut className="w-4 h-4" />
                                </button>
                            </>
                        ) : (
                            <Link to="/shop/login" className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors">
                                <User className="w-4 h-4" /> Sign In
                            </Link>
                        )}
                        <Link to="/shop/cart" className="relative flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm font-semibold transition-all">
                            <ShoppingCart className="w-4 h-4" />
                            <span className="hidden sm:block">Cart</span>
                            {cartCount > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 bg-orange-500 rounded-full text-xs font-bold flex items-center justify-center">{cartCount}</span>}
                        </Link>
                    </div>
                </div>
            </header>

            {/* Hero Banner */}
            <div className="bg-gradient-to-br from-gray-900 to-gray-950 border-b border-white/5 py-12 px-4 text-center">
                <div className="max-w-2xl mx-auto">
                    <span className="inline-block px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-xs font-semibold mb-4">Premium Products. Verified Sellers.</span>
                    <h1 className="text-3xl md:text-4xl font-black mb-3">Discover Top Products</h1>
                    <p className="text-gray-400">Shop electronics, beverages, and more from verified sellers with fast delivery.</p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
                {/* Category filters */}
                <div className="flex flex-wrap gap-2 mb-8">
                    {CATEGORIES.map(c => (
                        <button key={c} onClick={() => setCategory(c)}
                            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${category === c ? 'bg-blue-600 text-white' : 'bg-white/5 border border-white/10 text-gray-400 hover:bg-white/10'}`}>
                            {c}
                        </button>
                    ))}
                </div>

                {/* Products */}
                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="bg-gray-900 border border-white/5 rounded-2xl overflow-hidden animate-pulse">
                                <div className="aspect-[4/3] bg-gray-800" />
                                <div className="p-4 space-y-3">
                                    <div className="h-4 bg-gray-800 rounded w-3/4" />
                                    <div className="h-3 bg-gray-800 rounded w-1/2" />
                                    <div className="h-6 bg-gray-800 rounded w-1/3" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : err ? (
                    <div className="text-center py-20">
                        <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
                        <p className="text-red-400">{err}</p>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-20 text-gray-600">
                        <Package className="w-12 h-12 mx-auto mb-4 opacity-30" />
                        <p className="text-lg font-semibold">No products found</p>
                        <p className="text-sm mt-1">Try a different search or category.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {filtered.map(p => (
                            <ProductCard key={p.productId} product={p} onAddToCart={handleAddToCart} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
