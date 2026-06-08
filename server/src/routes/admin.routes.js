import express from 'express';
import slugify from 'slugify';
import { adminOnly, protect } from '../middleware/auth.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import Coupon from '../models/Coupon.js';
import Blog from '../models/Blog.js';
import Banner from '../models/Banner.js';

const router = express.Router();
router.use(protect, adminOnly);

router.get('/stats', async (_req, res, next) => {
  try {
    const [orders, users, products, lowStock, coupons, banners] = await Promise.all([
      Order.find().sort('-createdAt'),
      User.countDocuments(),
      Product.countDocuments(),
      Product.find({ stock: { $lte: 5 } }).sort('stock').limit(12),
      Coupon.countDocuments({ active: true }),
      Banner.countDocuments({ active: true })
    ]);
    const revenue = orders.reduce((sum, order) => sum + (order.paymentStatus === 'paid' ? order.total : 0), 0);
    const statusCounts = orders.reduce((acc, order) => ({ ...acc, [order.orderStatus]: (acc[order.orderStatus] || 0) + 1 }), {});
    const salesByDay = orders.slice().reverse().reduce((acc, order) => {
      const key = order.createdAt.toISOString().slice(0, 10);
      const existing = acc.find((item) => item.date === key);
      if (existing) {
        existing.revenue += order.paymentStatus === 'paid' ? order.total : 0;
        existing.orders += 1;
      } else {
        acc.push({ date: key, revenue: order.paymentStatus === 'paid' ? order.total : 0, orders: 1 });
      }
      return acc;
    }, []).slice(-14);
    res.json({ revenue, users, products, orders: orders.length, coupons, banners, lowStock, statusCounts, salesByDay, recentOrders: orders.slice(0, 8) });
  } catch (err) { next(err); }
});

router.get('/products', async (req, res, next) => {
  try {
    const { search = '', category = '', stock = '' } = req.query;
    const query = {
      ...(category ? { category } : {}),
      ...(stock === 'low' ? { stock: { $lte: 5 } } : {}),
      ...(search ? { $or: [{ name: new RegExp(search, 'i') }, { category: new RegExp(search, 'i') }, { tags: new RegExp(search, 'i') }] } : {})
    };
    res.json(await Product.find(query).sort('-createdAt'));
  } catch (err) { next(err); }
});

router.post('/products', async (req, res, next) => {
  try {
    const product = await Product.create({ ...req.body, slug: req.body.slug || slugify(req.body.name, { lower: true, strict: true }) });
    res.status(201).json(product);
  } catch (err) { next(err); }
});

router.put('/products/:id', async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (payload.name && !payload.slug) payload.slug = slugify(payload.name, { lower: true, strict: true });
    const product = await Product.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
    res.json(product);
  } catch (err) { next(err); }
});

router.delete('/products/:id', async (req, res, next) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product deleted' });
  } catch (err) { next(err); }
});

router.get('/orders', async (_req, res, next) => {
  try { res.json(await Order.find().populate('user', 'name email').sort('-createdAt')); } catch (err) { next(err); }
});

router.patch('/orders/:id', async (req, res, next) => {
  try { res.json(await Order.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })); } catch (err) { next(err); }
});

router.get('/users', async (_req, res, next) => {
  try { res.json(await User.find().select('-password').sort('-createdAt')); } catch (err) { next(err); }
});

router.patch('/users/:id', async (req, res, next) => {
  try {
    const allowed = { role: req.body.role, phone: req.body.phone };
    res.json(await User.findByIdAndUpdate(req.params.id, allowed, { new: true, runValidators: true }).select('-password'));
  } catch (err) { next(err); }
});

router.delete('/users/:id', async (req, res, next) => {
  try {
    if (req.user._id.toString() === req.params.id) return res.status(400).json({ message: 'You cannot delete your own admin account' });
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) { next(err); }
});

router.get('/coupons', async (_req, res, next) => {
  try { res.json(await Coupon.find().sort('-createdAt')); } catch (err) { next(err); }
});

router.post('/coupons', async (req, res, next) => {
  try { res.status(201).json(await Coupon.create(req.body)); } catch (err) { next(err); }
});

router.put('/coupons/:id', async (req, res, next) => {
  try { res.json(await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })); } catch (err) { next(err); }
});

router.delete('/coupons/:id', async (req, res, next) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ message: 'Coupon deleted' });
  } catch (err) { next(err); }
});

router.get('/banners', async (_req, res, next) => {
  try { res.json(await Banner.find().sort('sortOrder')); } catch (err) { next(err); }
});

router.post('/banners', async (req, res, next) => {
  try { res.status(201).json(await Banner.create(req.body)); } catch (err) { next(err); }
});

router.put('/banners/:id', async (req, res, next) => {
  try { res.json(await Banner.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })); } catch (err) { next(err); }
});

router.delete('/banners/:id', async (req, res, next) => {
  try {
    await Banner.findByIdAndDelete(req.params.id);
    res.json({ message: 'Banner deleted' });
  } catch (err) { next(err); }
});

router.post('/blogs', async (req, res, next) => {
  try { res.status(201).json(await Blog.create({ ...req.body, slug: slugify(req.body.title, { lower: true, strict: true }) })); } catch (err) { next(err); }
});

export default router;
