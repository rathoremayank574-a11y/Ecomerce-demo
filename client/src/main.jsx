import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ArrowUp, BarChart3, Bot, Boxes, ClipboardList, Edit3, Filter, Heart, Image, Menu, MessageCircle, Moon, PackagePlus, RefreshCw, Save, Search, ShieldCheck, ShoppingBag, Sun, TicketPercent, Trash2, User, Users, X } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import './styles.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const money = (n) => `INR ${Number(n || 0).toLocaleString('en-IN')}`;
const fallbackImages = [
  'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=1000&q=80'
];
const demoProducts = [
  { _id: 'd1', name: 'Punjabi Swag Hoodie', slug: 'punjabi-swag-hoodie', category: 'Punjabi Hoodies', price: 2499, discountPrice: 1799, images: [fallbackImages[0]], sizes: ['S', 'M', 'L', 'XL'], colors: ['Black', 'Gold'], stock: 24, badge: 'Best Seller', description: 'Premium hoodie with Punjabi confidence and streetwear comfort.', reviews: [{ rating: 5, comment: 'Luxury feel.' }] },
  { _id: 'd2', name: 'Sher-e-Punjab Oversized Tee', slug: 'sher-e-punjab-oversized-tee', category: 'Oversized T-Shirts', price: 1499, discountPrice: 999, images: [fallbackImages[1]], sizes: ['S', 'M', 'L', 'XL'], colors: ['White', 'Dark Red'], stock: 31, badge: 'New Drop', description: 'Oversized cotton tee for daily Punjabi swag.', reviews: [{ rating: 5, comment: 'Perfect fit.' }] },
  { _id: 'd3', name: 'Amritsar Denim Jacket', slug: 'amritsar-denim-jacket', category: 'Denim Jackets', price: 3999, discountPrice: 2999, images: [fallbackImages[2]], sizes: ['M', 'L', 'XL'], colors: ['Black'], stock: 12, badge: 'Trending', description: 'Structured denim with premium trims.', reviews: [{ rating: 4, comment: 'Looks sharp.' }] }
];

async function api(path, options = {}) {
  const token = localStorage.getItem('pf_token');
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers }
    });
  } catch {
    throw new Error('Backend server is not running. Start it with npm.cmd run dev.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

const AppContext = createContext(null);
function useApp() { return useContext(AppContext); }

function AppProvider({ children }) {
  const [theme, setTheme] = useState(localStorage.getItem('pf_theme') || 'dark');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('pf_user') || 'null'));
  const [cart, setCart] = useState(JSON.parse(localStorage.getItem('pf_cart') || '[]'));
  const [wishlist, setWishlist] = useState(JSON.parse(localStorage.getItem('pf_wishlist') || '[]'));
  const [recent, setRecent] = useState(JSON.parse(localStorage.getItem('pf_recent') || '[]'));
  const [toast, setToast] = useState('');
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('pf_theme', theme); }, [theme]);
  useEffect(() => localStorage.setItem('pf_cart', JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem('pf_wishlist', JSON.stringify(wishlist)), [wishlist]);
  useEffect(() => localStorage.setItem('pf_recent', JSON.stringify(recent)), [recent]);
  const notify = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2400); };
  const addToCart = (product, options = {}) => {
    setCart((items) => {
      const key = `${product._id}-${options.size || product.sizes?.[0] || 'M'}-${options.color || product.colors?.[0] || 'Black'}`;
      const exists = items.find((item) => item.key === key);
      if (exists) return items.map((item) => item.key === key ? { ...item, qty: item.qty + 1 } : item);
      return [...items, { key, product: product._id, slug: product.slug, name: product.name, image: product.images?.[0], price: product.discountPrice || product.price, size: options.size || product.sizes?.[0] || 'M', color: options.color || product.colors?.[0] || 'Black', qty: 1 }];
    });
    notify('Added to cart');
  };
  const toggleWishlist = async (product) => {
    const exists = wishlist.some((item) => item._id === product._id);
    const next = exists ? wishlist.filter((item) => item._id !== product._id) : [product, ...wishlist].slice(0, 24);
    setWishlist(next);
    notify(exists ? 'Removed from wishlist' : 'Saved to wishlist');
    if (user && !String(product._id).startsWith('d')) {
      api(`/auth/wishlist/${product._id}`, { method: 'PATCH' }).catch(() => {});
    }
  };
  const value = useMemo(() => ({ theme, setTheme, user, setUser, cart, setCart, wishlist, setWishlist, recent, setRecent, addToCart, toggleWishlist, notify }), [theme, user, cart, wishlist, recent]);
  return <AppContext.Provider value={value}>{children}<Toast message={toast} /></AppContext.Provider>;
}

function Toast({ message }) { return <AnimatePresence>{message && <motion.div className="toast" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}>{message}</motion.div>}</AnimatePresence>; }

function Layout() {
  const { cart, theme, setTheme, user } = useApp();
  const [open, setOpen] = useState(false);
  const nav = ['Shop', 'Categories', 'Blog', 'About', 'Contact', 'FAQ'];
  return <><header className="nav"><Link to="/" className="brand"><span>PF</span><div>Punjab Fashion<small>Wear Your Punjabi Swag</small></div></Link><nav className={open ? 'show' : ''}>{nav.map((n) => <NavLink key={n} to={`/${n.toLowerCase()}`}>{n}</NavLink>)}<NavLink to="/admin">Admin</NavLink></nav><div className="nav-actions"><button className="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle theme">{theme === 'dark' ? <Sun /> : <Moon />}</button><Link className="icon" to="/wishlist" aria-label="Wishlist"><Heart /></Link><Link className="icon bag" to="/cart" aria-label="Cart"><ShoppingBag /><b>{cart.length}</b></Link><Link className="icon" to={user ? '/dashboard' : '/login'} aria-label="Account"><User /></Link><button className="icon mobile" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button></div></header><main><OutletShim /></main><Footer /><Floaters /></>;
}
function OutletShim() { return <RoutesView />; }

function RoutesView() {
  return <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/shop" element={<Shop />} />
    <Route path="/product/:slug" element={<ProductDetails />} />
    <Route path="/categories" element={<Categories />} />
    <Route path="/cart" element={<Cart />} />
    <Route path="/checkout" element={<Protected><Checkout /></Protected>} />
    <Route path="/login" element={<Auth />} />
    <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
    <Route path="/track" element={<Track />} />
    <Route path="/wishlist" element={<Wishlist />} />
    <Route path="/about" element={<StaticPage type="about" />} />
    <Route path="/contact" element={<Contact />} />
    <Route path="/privacy" element={<Policy title="Privacy Policy" />} />
    <Route path="/refund" element={<Policy title="Refund Policy" />} />
    <Route path="/terms" element={<Policy title="Terms & Conditions" />} />
    <Route path="/admin" element={<Protected admin><Admin /></Protected>} />
    <Route path="/blog" element={<Blog />} />
    <Route path="/faq" element={<FAQ />} />
    <Route path="/payment-success" element={<Result success />} />
    <Route path="/payment-failed" element={<Result />} />
  </Routes>;
}

function Protected({ children, admin }) {
  const { user, notify } = useApp();
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== 'admin') { notify('Admin access required'); return <Navigate to="/dashboard" replace />; }
  return children;
}

function useProducts(params = '') {
  const [state, setState] = useState({ items: demoProducts, total: demoProducts.length, pages: 1 });
  useEffect(() => { api(`/products${params}`).then(setState).catch(() => setState({ items: demoProducts, total: demoProducts.length, pages: 1 })); }, [params]);
  return state;
}

function Home() {
  const [home, setHome] = useState({ featured: demoProducts, trending: demoProducts, bestSellers: demoProducts, newArrivals: demoProducts });
  const [banners, setBanners] = useState([]);
  useEffect(() => { api('/products/collections/home').then(setHome).catch(() => {}); }, []);
  useEffect(() => { api('/banners').then(setBanners).catch(() => {}); }, []);
  const heroBanner = banners.find((b) => b.placement === 'hero') || banners[0];
  return <><section className="hero" style={heroBanner?.image ? { backgroundImage: `linear-gradient(90deg,rgba(0,0,0,.92),rgba(0,0,0,.35)),url(${heroBanner.image})` } : undefined}><Particles /><motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }}><p className="eyebrow">Luxury Punjabi Streetwear</p><h1>{heroBanner?.title || 'Punjab Fashion'}</h1><p>{heroBanner?.subtitle || 'Wear Your Punjabi Swag with bold silhouettes, gold details, and modern comfort built for every street and celebration.'}</p><div className="hero-actions"><Link className="btn gold" to={heroBanner?.ctaLink || '/shop'}>{heroBanner?.ctaText || 'Shop Collection'}</Link><Link className="btn ghost" to="/categories">Explore Categories</Link></div></motion.div><AutoBanner banners={banners} /></section><HomepageBanners banners={banners.filter((b) => b.placement !== 'hero')} /><ProductSection title="Featured Products" items={home.featured} /><ProductSection title="Trending Collection" items={home.trending} /><Offer /><ProductSection title="Best Sellers" items={home.bestSellers} /><ProductSection title="New Arrivals" items={home.newArrivals} /><Categories compact /><Reviews /><Instagram /><Newsletter /></>;
}
function Particles() { return <div className="particles">{Array.from({ length: 18 }).map((_, i) => <i key={i} style={{ '--x': `${(i * 17) % 100}%`, '--d': `${4 + (i % 5)}s` }} />)}</div>; }
function AutoBanner({ banners = [] }) {
  const slides = banners.length ? banners.map((b) => b.subtitle || b.title) : ['Flat 10% off with SWAG10', 'COD + Razorpay Demo Payment', 'Premium Drops Every Week'];
  const [idx, setIdx] = useState(0);
  useEffect(() => { setIdx(0); const t = setInterval(() => setIdx((v) => (v + 1) % slides.length), 2600); return () => clearInterval(t); }, [slides.length]);
  return <div className="banner"><AnimatePresence mode="wait"><motion.strong key={idx} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{slides[idx]}</motion.strong></AnimatePresence></div>;
}

function HomepageBanners({ banners }) {
  if (!banners.length) return null;
  return <section className="section"><div className="grid homepage-banners">{banners.map((b) => <Link className="home-banner glass" to={b.ctaLink || '/shop'} key={b._id || b.title}><img src={b.image || fallbackImages[0]} alt="" /><div><b>{b.title}</b><span>{b.subtitle}</span></div></Link>)}</div></section>;
}

function ProductSection({ title, items }) { return <section className="section"><div className="section-head"><h2>{title}</h2><Link to="/shop">View all</Link></div><div className="grid products">{items?.map((p) => <ProductCard key={p._id} product={p} />)}</div></section>; }
function ProductCard({ product }) {
  const { addToCart, toggleWishlist, wishlist } = useApp();
  const saved = wishlist.some((item) => item._id === product._id);
  return <motion.article className="product glass" whileHover={{ y: -6 }}><Link to={`/product/${product.slug}`} className="photo"><img src={product.images?.[0] || fallbackImages[0]} alt={product.name} loading="lazy" /><span>{product.badge || 'Premium'}</span></Link><div><p>{product.category}</p><h3>{product.name}</h3><div className="price"><b>{money(product.discountPrice || product.price)}</b>{product.discountPrice && <del>{money(product.price)}</del>}</div><div className="card-actions"><button onClick={() => addToCart(product)}>Add to Cart</button><button className={`icon small ${saved ? 'saved' : ''}`} onClick={() => toggleWishlist(product)} aria-label="Wishlist"><Heart /></button></div></div></motion.article>;
}

function Shop() {
  const [params, setParams] = useSearchParams();
  const products = useProducts(`?${params.toString()}`);
  const update = (k, v) => { const next = new URLSearchParams(params); v ? next.set(k, v) : next.delete(k); next.set('page', '1'); setParams(next); };
  return <section className="page"><h1>Shop Punjab Fashion</h1><div className="filters glass"><label><Search /> <input placeholder="Search products" onChange={(e) => update('search', e.target.value)} /></label><select onChange={(e) => update('category', e.target.value)}><option value="">All Categories</option>{['Punjabi Hoodies', 'Oversized T-Shirts', 'Denim Jackets', 'Sneakers', 'Cargo Pants', 'Traditional Punjabi Wear'].map((c) => <option key={c}>{c}</option>)}</select><select onChange={(e) => update('size', e.target.value)}><option value="">All Sizes</option>{['S', 'M', 'L', 'XL', 'XXL'].map((s) => <option key={s}>{s}</option>)}</select><select onChange={(e) => update('sort', e.target.value)}><option value="newest">Newest</option><option value="priceLow">Price Low</option><option value="priceHigh">Price High</option><option value="rating">Rating</option></select><input type="range" min="500" max="5000" onChange={(e) => update('max', e.target.value)} /></div><div className="grid products">{products.items.map((p) => <ProductCard key={p._id} product={p} />)}</div><div className="pagination">{Array.from({ length: products.pages }).map((_, i) => <button key={i} onClick={() => { const next = new URLSearchParams(params); next.set('page', i + 1); setParams(next); }}>{i + 1}</button>)}</div></section>;
}

function ProductDetails() {
  const { slug } = useParams();
  const { addToCart, setRecent, toggleWishlist, wishlist } = useApp();
  const [data, setData] = useState({ product: demoProducts.find((p) => p.slug === slug) || demoProducts[0], related: demoProducts });
  const [size, setSize] = useState('M');
  const [color, setColor] = useState('Black');
  const nav = useNavigate();
  useEffect(() => { api(`/products/${slug}`).then(setData).catch(() => {}); }, [slug]);
  const p = data.product;
  useEffect(() => setRecent((r) => [p, ...r.filter((x) => x._id !== p._id)].slice(0, 4)), [p._id]);
  const saved = wishlist.some((item) => item._id === p._id);
  return <section className="page details"><div className="gallery glass"><img src={p.images?.[0]} alt={p.name} /><div>{p.images?.map((img) => <img key={img} src={img} alt="" />)}</div></div><div className="buybox"><p className="eyebrow">{p.category}</p><h1>{p.name}</h1><div className="price big"><b>{money(p.discountPrice || p.price)}</b><del>{p.discountPrice ? money(p.price) : ''}</del></div><p>{p.description}</p><p className="stock">{p.stock > 0 ? `In stock: ${p.stock}` : 'Out of stock'}</p><Option title="Size" values={p.sizes} value={size} setValue={setSize} /><Option title="Color" values={p.colors} value={color} setValue={setColor} /><div className="hero-actions"><button className="btn gold" onClick={() => addToCart(p, { size, color })}>Add to Cart</button><button className="btn dark" onClick={() => { addToCart(p, { size, color }); nav('/checkout'); }}>Buy Now</button><button className="btn ghost" onClick={() => toggleWishlist(p)}>{saved ? 'Saved' : 'Wishlist'}</button></div><div className="reviews"><h3>Reviews & Ratings</h3>{p.reviews?.map((r, i) => <p key={i}>5/5 {r.comment}</p>)}</div></div><ProductSection title="Related Products" items={data.related} /></section>;
}
function Option({ title, values = [], value, setValue }) { return <div className="option"><b>{title}</b><div>{values.map((v) => <button className={value === v ? 'active' : ''} key={v} onClick={() => setValue(v)}>{v}</button>)}</div></div>; }

function Cart() {
  const { cart, setCart } = useApp();
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  return <section className="page split"><div><h1>Your Cart</h1>{cart.map((i) => <div className="line glass" key={i.key}><img src={i.image} alt="" /><div><h3>{i.name}</h3><p>{i.size} / {i.color}</p><b>{money(i.price)}</b></div><input type="number" min="1" value={i.qty} onChange={(e) => setCart(cart.map((x) => x.key === i.key ? { ...x, qty: Number(e.target.value) } : x))} /><button className="icon" onClick={() => setCart(cart.filter((x) => x.key !== i.key))}><Trash2 /></button></div>)}</div><aside className="summary glass"><h2>Order Summary</h2><p>Subtotal <b>{money(subtotal)}</b></p><Link className="btn gold" to="/checkout">Checkout</Link></aside></section>;
}

function Checkout() {
  const { cart, setCart, notify } = useApp();
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('demo');
  const [address, setAddress] = useState({ name: '', phone: '', line1: '', city: '', state: '', pincode: '' });
  const nav = useNavigate();
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const total = Math.max(subtotal - discount, 0);
  const applyCoupon = async () => { const res = await api('/products/coupon/apply', { method: 'POST', body: JSON.stringify({ code: coupon, subtotal }) }); setDiscount(res.discount); notify('Coupon applied'); };
  const placeOrder = async () => {
    try {
      let razorpayOrderId = '';
      if (paymentMethod === 'razorpay') {
        const rz = await api('/orders/razorpay/create', { method: 'POST', body: JSON.stringify({ amount: total }) });
        razorpayOrderId = rz.id;
      }
      const order = await api('/orders', { method: 'POST', body: JSON.stringify({ items: cart, address, paymentMethod, discount, coupon, razorpayOrderId, razorpayPaymentId: paymentMethod === 'razorpay' ? `pay_demo_${Date.now()}` : '' }) });
      setCart([]);
      nav(`/payment-success?track=${order.trackingNumber}`);
    } catch (e) { notify(e.message); nav('/payment-failed'); }
  };
  return <section className="page split"><div><h1>Checkout</h1><div className="form glass">{Object.keys(address).map((k) => <input key={k} placeholder={k} value={address[k]} onChange={(e) => setAddress({ ...address, [k]: e.target.value })} />)}<div className="option"><b>Payment</b><div>{['demo', 'razorpay', 'upi', 'cod'].map((m) => <button className={paymentMethod === m ? 'active' : ''} key={m} onClick={() => setPaymentMethod(m)}>{m.toUpperCase()}</button>)}</div></div></div></div><aside className="summary glass"><h2>Payable</h2><p>Subtotal <b>{money(subtotal)}</b></p><p>Discount <b>{money(discount)}</b></p><p>Total <b>{money(total)}</b></p><label><input placeholder="Coupon SWAG10" value={coupon} onChange={(e) => setCoupon(e.target.value)} /><button onClick={applyCoupon}>Apply</button></label><button className="btn gold" onClick={placeOrder} disabled={!cart.length}>Place Order</button></aside></section>;
}

function Auth() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', otp: '' });
  const { setUser, notify } = useApp();
  const nav = useNavigate();
  const submit = async (e) => {
    e.preventDefault();
    try {
      if (mode === 'forgot') { await api('/auth/forgot-password', { method: 'POST', body: JSON.stringify(form) }); notify('OTP sent in demo email log'); return setMode('otp'); }
      if (mode === 'otp') { await api('/auth/verify-otp', { method: 'POST', body: JSON.stringify(form) }); notify('Password updated'); return setMode('login'); }
      const res = await api(`/auth/${mode}`, { method: 'POST', body: JSON.stringify(form) });
      localStorage.setItem('pf_token', res.token); localStorage.setItem('pf_user', JSON.stringify(res.user)); setUser(res.user); nav('/dashboard');
    } catch (err) { notify(err.message); }
  };
  return <section className="auth page"><form className="glass form" onSubmit={submit}><h1>{mode === 'register' ? 'Create Account' : mode === 'forgot' ? 'Forgot Password' : mode === 'otp' ? 'OTP Verification' : 'Login'}</h1>{mode === 'register' && <input placeholder="Name" onChange={(e) => setForm({ ...form, name: e.target.value })} />}<input placeholder="Email" type="email" onChange={(e) => setForm({ ...form, email: e.target.value })} />{mode === 'otp' && <input placeholder="OTP" onChange={(e) => setForm({ ...form, otp: e.target.value })} />}{mode !== 'forgot' && <input placeholder="Password" type="password" onChange={(e) => setForm({ ...form, password: e.target.value })} />}<button className="btn gold">Continue</button><p><button type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'Register' : 'Login'}</button><button type="button" onClick={() => setMode('forgot')}>Forgot Password</button></p></form></section>;
}

function Dashboard() {
  const { user, setUser, recent } = useApp();
  const [orders, setOrders] = useState([]);
  useEffect(() => { api('/orders/mine').then(setOrders).catch(() => {}); }, []);
  return <section className="page"><h1>Welcome, {user.name}</h1><div className="grid dash"><div className="glass"><h2>Orders</h2>{orders.map((o) => <p key={o._id}>{o.trackingNumber} - {o.orderStatus} - {money(o.total)}</p>)}</div><div className="glass"><h2>Recently Viewed</h2>{recent.map((p) => <Link key={p._id} to={`/product/${p.slug}`}>{p.name}</Link>)}</div><button className="btn dark" onClick={() => { localStorage.removeItem('pf_token'); localStorage.removeItem('pf_user'); setUser(null); }}>Logout</button></div></section>;
}

function Admin() {
  const blankProduct = { name: '', category: '', description: '', price: '', discountPrice: '', stock: '', badge: '', images: [], sizes: 'S,M,L,XL', colors: 'Black,White,Gold', featured: false, trending: false, bestSeller: false, newArrival: true };
  const blankCoupon = { code: '', type: 'percent', value: '', expiresAt: '', active: true };
  const blankBanner = { title: '', subtitle: '', image: '', ctaText: 'Shop Now', ctaLink: '/shop', placement: 'homepage', active: true, sortOrder: 0 };
  const tabs = [
    ['overview', BarChart3, 'Overview'],
    ['products', PackagePlus, 'Products'],
    ['orders', ClipboardList, 'Orders'],
    ['inventory', Boxes, 'Inventory'],
    ['users', Users, 'Users'],
    ['coupons', TicketPercent, 'Coupons'],
    ['content', Image, 'Content']
  ];
  const [active, setActive] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ revenue: 0, users: 0, products: 0, orders: 0, lowStock: [], salesByDay: [], recentOrders: [] });
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [banners, setBanners] = useState([]);
  const [filter, setFilter] = useState({ q: '', category: '', stock: '' });
  const [product, setProduct] = useState(blankProduct);
  const [editingProductId, setEditingProductId] = useState('');
  const [coupon, setCoupon] = useState(blankCoupon);
  const [banner, setBanner] = useState(blankBanner);
  const { notify } = useApp();

  const loadAdmin = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ search: filter.q, category: filter.category, stock: filter.stock }).toString();
      const [nextStats, nextProducts, nextOrders, nextUsers, nextCoupons, nextBanners] = await Promise.all([
        api('/admin/stats'),
        api(`/admin/products?${qs}`),
        api('/admin/orders'),
        api('/admin/users'),
        api('/admin/coupons'),
        api('/admin/banners')
      ]);
      setStats(nextStats); setProducts(nextProducts); setOrders(nextOrders); setUsers(nextUsers); setCoupons(nextCoupons); setBanners(nextBanners);
    } catch (err) { notify(err.message); } finally { setLoading(false); }
  };
  useEffect(() => { loadAdmin(); }, []);
  useEffect(() => { const t = setTimeout(loadAdmin, 350); return () => clearTimeout(t); }, [filter.q, filter.category, filter.stock]);

  const productPayload = () => ({
    ...product,
    price: Number(product.price || 0),
    discountPrice: Number(product.discountPrice || 0),
    stock: Number(product.stock || 0),
    sizes: String(product.sizes || '').split(',').map((x) => x.trim()).filter(Boolean),
    colors: String(product.colors || '').split(',').map((x) => x.trim()).filter(Boolean),
    images: product.images.filter(Boolean)
  });
  const saveProduct = async (e) => {
    e.preventDefault();
    const path = editingProductId ? `/admin/products/${editingProductId}` : '/admin/products';
    await api(path, { method: editingProductId ? 'PUT' : 'POST', body: JSON.stringify(productPayload()) });
    setProduct(blankProduct); setEditingProductId(''); notify(editingProductId ? 'Product updated' : 'Product added'); loadAdmin();
  };
  const editProduct = (p) => {
    setActive('products'); setEditingProductId(p._id);
    setProduct({ ...blankProduct, ...p, sizes: p.sizes?.join(',') || '', colors: p.colors?.join(',') || '', images: p.images || [] });
    scrollTo({ top: 0, behavior: 'smooth' });
  };
  const deleteProduct = async (id) => { if (confirm('Delete this product?')) { await api(`/admin/products/${id}`, { method: 'DELETE' }); notify('Product deleted'); loadAdmin(); } };
  const uploadImage = (file, setter, field = 'images') => {
    if (!file) return;
    if (file.size > 750000) return notify('Use an image under 750 KB for database upload');
    const reader = new FileReader();
    reader.onload = () => setter((prev) => field === 'images' ? { ...prev, images: [...(prev.images || []), reader.result] } : { ...prev, [field]: reader.result });
    reader.readAsDataURL(file);
  };
  const updateOrder = async (id, patch) => { await api(`/admin/orders/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }); notify('Order updated'); loadAdmin(); };
  const updateUser = async (id, patch) => { await api(`/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }); notify('User updated'); loadAdmin(); };
  const deleteUser = async (id) => { if (confirm('Delete this user?')) { await api(`/admin/users/${id}`, { method: 'DELETE' }); notify('User deleted'); loadAdmin(); } };
  const saveCoupon = async (e) => { e.preventDefault(); await api('/admin/coupons', { method: 'POST', body: JSON.stringify({ ...coupon, value: Number(coupon.value || 0), code: coupon.code.toUpperCase() }) }); setCoupon(blankCoupon); notify('Coupon created'); loadAdmin(); };
  const updateCoupon = async (id, patch) => { await api(`/admin/coupons/${id}`, { method: 'PUT', body: JSON.stringify(patch) }); notify('Coupon updated'); loadAdmin(); };
  const deleteCoupon = async (id) => { if (confirm('Delete this coupon?')) { await api(`/admin/coupons/${id}`, { method: 'DELETE' }); notify('Coupon deleted'); loadAdmin(); } };
  const saveBanner = async (e) => { e.preventDefault(); await api('/admin/banners', { method: 'POST', body: JSON.stringify({ ...banner, sortOrder: Number(banner.sortOrder || 0) }) }); setBanner(blankBanner); notify('Banner saved'); loadAdmin(); };
  const updateBanner = async (id, patch) => { await api(`/admin/banners/${id}`, { method: 'PUT', body: JSON.stringify(patch) }); notify('Banner updated'); loadAdmin(); };
  const deleteBanner = async (id) => { if (confirm('Delete this banner?')) { await api(`/admin/banners/${id}`, { method: 'DELETE' }); notify('Banner deleted'); loadAdmin(); } };
  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))];
  const lowStock = products.filter((p) => Number(p.stock) <= 5);

  return <section className="page admin-page">
    <div className="admin-top">
      <div><p className="eyebrow"><ShieldCheck /> Secure Admin</p><h1>Punjab Fashion Admin</h1><p>Manage products, orders, users, coupons, stock, banners, and sales from one clean dashboard.</p></div>
      <button className="btn dark" onClick={loadAdmin} disabled={loading}><RefreshCw /> {loading ? 'Loading...' : 'Refresh'}</button>
    </div>
    <div className="admin-tabs">{tabs.map(([id, Icon, label]) => <button key={id} className={active === id ? 'active' : ''} onClick={() => setActive(id)}><Icon />{label}</button>)}</div>

    {active === 'overview' && <div className="admin-stack">
      <div className="stats admin-stats">{[['Revenue', money(stats.revenue)], ['Orders', stats.orders], ['Products', stats.products], ['Users', stats.users], ['Active Coupons', stats.coupons || 0], ['Live Banners', stats.banners || 0]].map(([k, v]) => <div className="glass" key={k}><span>{k}</span><b>{v}</b></div>)}</div>
      <div className="admin-grid">
        <div className="glass admin-card"><h2>Sales Analytics</h2><ResponsiveContainer width="100%" height={260}><AreaChart data={stats.salesByDay?.length ? stats.salesByDay : [{ date: 'No data', revenue: 0, orders: 0 }]}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><YAxis /><Tooltip /><Area dataKey="revenue" stroke="#d8ad43" fill="#9d1b22" /><Area dataKey="orders" stroke="#5cc8ff" fill="#5cc8ff44" /></AreaChart></ResponsiveContainer></div>
        <div className="glass admin-card"><h2>Low Stock Alerts</h2>{stats.lowStock?.length ? stats.lowStock.map((p) => <div className="admin-alert" key={p._id}><AlertTriangle /><span>{p.name}</span><b>{p.stock} left</b></div>) : <p className="muted">No low stock products right now.</p>}</div>
      </div>
    </div>}

    {active === 'products' && <div className="admin-stack">
      <AdminFilters filter={filter} setFilter={setFilter} categories={categories} />
      <form className="glass admin-form" onSubmit={saveProduct}><h2>{editingProductId ? 'Edit Product' : 'Add New Product'}</h2><div className="admin-form-grid">{['name', 'category', 'price', 'discountPrice', 'stock', 'badge'].map((k) => <input key={k} placeholder={k} value={product[k] || ''} onChange={(e) => setProduct({ ...product, [k]: e.target.value })} />)}<textarea placeholder="description" value={product.description || ''} onChange={(e) => setProduct({ ...product, description: e.target.value })} /><input placeholder="sizes: S,M,L,XL" value={product.sizes || ''} onChange={(e) => setProduct({ ...product, sizes: e.target.value })} /><input placeholder="colors: Black,Gold" value={product.colors || ''} onChange={(e) => setProduct({ ...product, colors: e.target.value })} /><input placeholder="Image URL" onBlur={(e) => e.target.value && setProduct({ ...product, images: [...product.images, e.target.value] })} /><label className="upload"><Image /> Upload image<input type="file" accept="image/*" onChange={(e) => uploadImage(e.target.files[0], setProduct)} /></label></div><div className="admin-checks">{['featured', 'trending', 'bestSeller', 'newArrival'].map((k) => <label key={k}><input type="checkbox" checked={!!product[k]} onChange={(e) => setProduct({ ...product, [k]: e.target.checked })} />{k}</label>)}</div><div className="thumbs">{product.images?.map((img) => <img key={img} src={img} alt="" />)}</div><button className="btn gold"><Save /> {editingProductId ? 'Save Changes' : 'Add Product'}</button>{editingProductId && <button type="button" className="btn ghost" onClick={() => { setProduct(blankProduct); setEditingProductId(''); }}>Cancel Edit</button>}</form>
      <div className="admin-table glass">{products.map((p) => <div className="admin-row product-row" key={p._id}><img src={p.images?.[0] || fallbackImages[0]} alt="" /><div><b>{p.name}</b><span>{p.category}</span></div><strong>{money(p.discountPrice || p.price)}</strong><span className={p.stock <= 5 ? 'pill warn' : 'pill'}>{p.stock} in stock</span><button onClick={() => editProduct(p)}><Edit3 /></button><button onClick={() => deleteProduct(p._id)}><Trash2 /></button></div>)}</div>
    </div>}

    {active === 'orders' && <div className="admin-stack"><AdminFilters filter={filter} setFilter={setFilter} categories={[]} /><div className="admin-table glass">{orders.filter((o) => `${o.trackingNumber} ${o.user?.email || ''} ${o.orderStatus}`.toLowerCase().includes(filter.q.toLowerCase())).map((o) => <div className="admin-row order-row" key={o._id}><div><b>{o.trackingNumber}</b><span>{o.user?.name || 'Customer'} - {o.user?.email || 'guest'}</span></div><strong>{money(o.total)}</strong><select value={o.orderStatus} onChange={(e) => updateOrder(o._id, { orderStatus: e.target.value })}>{['placed', 'packed', 'shipped', 'out-for-delivery', 'delivered', 'returned'].map((s) => <option key={s}>{s}</option>)}</select><select value={o.paymentStatus} onChange={(e) => updateOrder(o._id, { paymentStatus: e.target.value })}>{['pending', 'paid', 'failed'].map((s) => <option key={s}>{s}</option>)}</select><span>{o.items?.length || 0} items</span></div>)}</div></div>}

    {active === 'inventory' && <div className="admin-stack"><div className="glass admin-card"><h2>Inventory Tracking</h2><p className="muted">Products with 5 or fewer units are highlighted for restocking.</p></div><div className="admin-table glass">{(lowStock.length ? lowStock : products).map((p) => <div className="admin-row product-row" key={p._id}><img src={p.images?.[0] || fallbackImages[0]} alt="" /><div><b>{p.name}</b><span>{p.category}</span></div><input type="number" value={p.stock} onChange={(e) => setProducts(products.map((x) => x._id === p._id ? { ...x, stock: e.target.value } : x))} /><button onClick={() => api(`/admin/products/${p._id}`, { method: 'PUT', body: JSON.stringify({ stock: Number(p.stock) }) }).then(() => { notify('Stock updated'); loadAdmin(); })}><Save /></button><span className={p.stock <= 5 ? 'pill warn' : 'pill'}>{p.stock <= 5 ? 'Low stock' : 'Healthy'}</span></div>)}</div></div>}

    {active === 'users' && <div className="admin-stack"><div className="admin-table glass">{users.map((u) => <div className="admin-row user-row" key={u._id}><div><b>{u.name}</b><span>{u.email}</span></div><select value={u.role} onChange={(e) => updateUser(u._id, { role: e.target.value })}><option>user</option><option>admin</option></select><span>{u.phone || 'No phone'}</span><button onClick={() => deleteUser(u._id)}><Trash2 /></button></div>)}</div></div>}

    {active === 'coupons' && <div className="admin-stack"><form className="glass admin-form compact" onSubmit={saveCoupon}><h2>Create Discount Coupon</h2><input placeholder="SWAG10" value={coupon.code} onChange={(e) => setCoupon({ ...coupon, code: e.target.value })} /><select value={coupon.type} onChange={(e) => setCoupon({ ...coupon, type: e.target.value })}><option value="percent">Percent</option><option value="flat">Flat</option></select><input type="number" placeholder="Value" value={coupon.value} onChange={(e) => setCoupon({ ...coupon, value: e.target.value })} /><input type="date" value={coupon.expiresAt} onChange={(e) => setCoupon({ ...coupon, expiresAt: e.target.value })} /><button className="btn gold"><TicketPercent /> Create Coupon</button></form><div className="admin-table glass">{coupons.map((c) => <div className="admin-row coupon-row" key={c._id}><b>{c.code}</b><span>{c.type} - {c.value}</span><label><input type="checkbox" checked={c.active} onChange={(e) => updateCoupon(c._id, { active: e.target.checked })} /> Active</label><button onClick={() => deleteCoupon(c._id)}><Trash2 /></button></div>)}</div></div>}

    {active === 'content' && <div className="admin-stack"><form className="glass admin-form" onSubmit={saveBanner}><h2>Manage Banners & Homepage</h2><div className="admin-form-grid"><input placeholder="Banner title" value={banner.title} onChange={(e) => setBanner({ ...banner, title: e.target.value })} /><input placeholder="Subtitle" value={banner.subtitle} onChange={(e) => setBanner({ ...banner, subtitle: e.target.value })} /><input placeholder="CTA text" value={banner.ctaText} onChange={(e) => setBanner({ ...banner, ctaText: e.target.value })} /><input placeholder="/shop" value={banner.ctaLink} onChange={(e) => setBanner({ ...banner, ctaLink: e.target.value })} /><select value={banner.placement} onChange={(e) => setBanner({ ...banner, placement: e.target.value })}><option>hero</option><option>homepage</option><option>sale</option></select><input type="number" placeholder="Sort order" value={banner.sortOrder} onChange={(e) => setBanner({ ...banner, sortOrder: e.target.value })} /><input placeholder="Image URL" value={banner.image} onChange={(e) => setBanner({ ...banner, image: e.target.value })} /><label className="upload"><Image /> Upload banner<input type="file" accept="image/*" onChange={(e) => uploadImage(e.target.files[0], setBanner, 'image')} /></label></div>{banner.image && <div className="banner-preview"><img src={banner.image} alt="" /></div>}<button className="btn gold"><Save /> Save Banner</button></form><div className="admin-table glass">{banners.map((b) => <div className="admin-row banner-row" key={b._id}><img src={b.image || fallbackImages[0]} alt="" /><div><b>{b.title}</b><span>{b.placement} - {b.ctaText}</span></div><label><input type="checkbox" checked={b.active} onChange={(e) => updateBanner(b._id, { active: e.target.checked })} /> Active</label><button onClick={() => deleteBanner(b._id)}><Trash2 /></button></div>)}</div></div>}
  </section>;
}

function AdminFilters({ filter, setFilter, categories }) {
  return <div className="filters glass admin-filter"><label><Search /> <input placeholder="Search" value={filter.q} onChange={(e) => setFilter({ ...filter, q: e.target.value })} /></label>{categories.length > 0 && <select value={filter.category} onChange={(e) => setFilter({ ...filter, category: e.target.value })}><option value="">All Categories</option>{categories.map((c) => <option key={c}>{c}</option>)}</select>}<select value={filter.stock} onChange={(e) => setFilter({ ...filter, stock: e.target.value })}><option value="">All Stock</option><option value="low">Low Stock</option></select><span><Filter /> Search & filter</span></div>;
}

function Track() {
  const [id, setId] = useState('');
  const [order, setOrder] = useState(null);
  return <section className="page auth"><div className="glass form"><h1>Order Tracking</h1><input placeholder="PF-12345678" value={id} onChange={(e) => setId(e.target.value)} /><button className="btn gold" onClick={() => api(`/orders/track/${id}`).then(setOrder).catch(() => setOrder(null))}>Track</button>{order && <div className="steps">{['placed', 'packed', 'shipped', 'out-for-delivery', 'delivered'].map((s) => <span className={s === order.orderStatus ? 'active' : ''} key={s}>{s}</span>)}</div>}</div></section>;
}
function Wishlist() {
  const { wishlist } = useApp();
  return <section className="page"><h1>Wishlist</h1>{wishlist.length ? <div className="grid products">{wishlist.map((p) => <ProductCard key={p._id} product={p} />)}</div> : <p className="glass empty">Tap the heart on products to save favorites. Wishlist syncs with your account when connected to MongoDB.</p>}</section>;
}
function Categories({ compact }) { const cats = ['Punjabi Hoodies', 'Oversized T-Shirts', 'Denim Jackets', 'Sneakers', 'Cargo Pants', 'Traditional Punjabi Wear']; return <section className={compact ? 'section' : 'page'}><h2>Fashion Categories</h2><div className="grid cats">{cats.map((c, i) => <Link className="cat glass" to={`/shop?category=${encodeURIComponent(c)}`} key={c}><img src={fallbackImages[i % 3]} alt="" /><b>{c}</b></Link>)}</div></section>; }
function Offer() { return <section className="offer"><h2>Golden Drop Sale</h2><p>Use code <b>SWAG10</b> for 10% off premium Punjabi fits.</p><Link className="btn gold" to="/shop">Grab Offer</Link></section>; }
function Reviews() { return <section className="section"><h2>Customer Reviews</h2><div className="grid reviews">{['Premium fabric', 'Fast delivery', 'Perfect oversized fit'].map((r) => <div className="glass" key={r}>5/5<h3>{r}</h3><p>Punjab Fashion feels like a real luxury streetwear label.</p></div>)}</div></section>; }
function Instagram() { return <section className="section"><h2>Instagram Style Wall</h2><div className="insta">{fallbackImages.concat(fallbackImages).map((img, i) => <img src={img} key={i} alt="" loading="lazy" />)}</div></section>; }
function Newsletter() { const [email, setEmail] = useState(''); const { notify } = useApp(); return <section className="newsletter"><h2>Join the Swag Circle</h2><input placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} /><button onClick={() => api('/newsletter', { method: 'POST', body: JSON.stringify({ email }) }).then(() => notify('Subscribed'))}>Subscribe</button></section>; }
function Blog() { const [posts, setPosts] = useState([]); useEffect(() => { api('/blogs').then(setPosts).catch(() => setPosts([{ title: 'Punjabi Streetwear Guide', excerpt: 'How to style premium everyday fits.', image: fallbackImages[1] }])); }, []); return <section className="page"><h1>Blog</h1><div className="grid products">{posts.map((p) => <article className="glass product" key={p.title}><img src={p.image} alt="" /><h3>{p.title}</h3><p>{p.excerpt}</p></article>)}</div></section>; }
function FAQ() { return <StaticPage title="FAQ" body={['How long is delivery? 3-7 business days.', 'Do you support COD? Yes.', 'Which payment modes work? Razorpay demo, UPI demo, and COD.', 'How do I choose a size? Use regular size for oversized, size down for fitted.']} />; }
function StaticPage({ title = 'About Punjab Fashion', body }) { return <section className="page prose"><h1>{title}</h1>{(body || ['Punjab Fashion is a luxury Punjabi streetwear label blending black, white, gold, and dark red styling with modern silhouettes.', 'Our mission is simple: wearable confidence, premium comfort, and Punjabi identity in every drop.', 'Bonus experiences include AI recommendations, voice-search-ready UI, AR try-on demo space, push-notification-ready PWA structure, and multilingual-ready content patterns.']).map((p) => <p className="glass" key={p}>{p}</p>)}</section>; }
function Policy({ title }) { return <StaticPage title={title} body={[`${title} for Punjab Fashion is written for demo deployment. Replace with lawyer-approved policies before production launch.`, 'We protect customer data, process orders securely, and support refunds/returns according to published brand rules.', 'Payments are processed via Razorpay test/demo modes until live credentials are configured.']} />; }
function Contact() { const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' }); const { notify } = useApp(); return <section className="page auth"><div className="form glass"><h1>Contact Punjab Fashion</h1>{Object.keys(form).map((k) => k === 'message' ? <textarea key={k} placeholder={k} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /> : <input key={k} placeholder={k} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />)}<button className="btn gold" onClick={() => api('/contact', { method: 'POST', body: JSON.stringify(form) }).then(() => notify('Message sent'))}>Send</button></div></section>; }
function Result({ success }) { const [params] = useSearchParams(); return <section className="page auth"><div className="glass form"><h1>{success ? 'Payment Successful' : 'Payment Failed'}</h1><p>{success ? `Order placed. Tracking: ${params.get('track')}` : 'Please try again or choose COD.'}</p><Link className="btn gold" to={success ? '/dashboard' : '/checkout'}>{success ? 'Dashboard' : 'Retry'}</Link></div></section>; }

function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ bot: true, text: 'Hello. Welcome to Punjab Fashion. Need help finding your perfect outfit?' }]);
  const [text, setText] = useState('');
  const reply = (q) => q.toLowerCase().includes('size') ? 'For oversized tees, choose your regular size. For a sharper fit, size down once.' : q.toLowerCase().includes('order') ? 'Share your tracking ID on the Order Tracking page and I will help you follow it.' : q.toLowerCase().includes('hoodie') ? 'Try the Punjabi Swag Hoodie in Black/Gold. It is our best seller.' : 'I can help with sizes, delivery, products, returns, and outfit recommendations.';
  const send = () => { if (!text.trim()) return; const q = text; setMessages((m) => [...m, { text: q }, { bot: true, typing: true }]); setText(''); setTimeout(() => setMessages((m) => [...m.filter((x) => !x.typing), { bot: true, text: reply(q) }]), 800); };
  return <div className="chat"><button className="float chatbtn" onClick={() => setOpen(!open)}><Bot /></button><AnimatePresence>{open && <motion.div className="chatbox glass" initial={{ scale: .9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .9, opacity: 0 }}><h3>Punjab AI Stylist</h3><div className="msgs">{messages.map((m, i) => <p className={m.bot ? 'bot' : 'me'} key={i}>{m.typing ? 'AI is typing...' : m.text}</p>)}</div><div><input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="Ask about sizes, delivery..." /><button onClick={send}>Send</button></div><a target="_blank" href={`https://wa.me/${import.meta.env.VITE_WHATSAPP_NUMBER || '919999999999'}?text=${encodeURIComponent('Hello Punjab Fashion, I want to know more about your products.')}`}>Continue on WhatsApp</a></motion.div>}</AnimatePresence></div>;
}
function Floaters() { return <><a className="float whatsapp" target="_blank" href={`https://wa.me/${import.meta.env.VITE_WHATSAPP_NUMBER || '919999999999'}?text=${encodeURIComponent('Hello Punjab Fashion, I want to know more about your products.')}`}><MessageCircle /></a><Chatbot /><button className="float top" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}><ArrowUp /></button></>; }
function Footer() { return <footer><div><b>Punjab Fashion</b><p>Wear Your Punjabi Swag</p></div><div><Link to="/privacy">Privacy</Link><Link to="/refund">Refund</Link><Link to="/terms">Terms</Link><Link to="/track">Track Order</Link></div></footer>; }

createRoot(document.getElementById('root')).render(<BrowserRouter><AppProvider><Layout /></AppProvider></BrowserRouter>);
