import express from 'express';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const { search, category, size, sort = 'newest', page = 1, limit = 8, min = 0, max = 999999 } = req.query;
    const query = {
      price: { $gte: Number(min), $lte: Number(max) },
      ...(category ? { category } : {}),
      ...(size ? { sizes: size } : {}),
      ...(search ? { $or: [{ name: new RegExp(search, 'i') }, { tags: new RegExp(search, 'i') }] } : {})
    };
    const sortMap = { newest: '-createdAt', priceLow: 'discountPrice price', priceHigh: '-discountPrice -price', rating: '-reviews.rating' };
    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      Product.find(query).sort(sortMap[sort] || '-createdAt').skip(skip).limit(Number(limit)),
      Product.countDocuments(query)
    ]);
    res.json({ items, total, page: Number(page), pages: Math.ceil(total / Number(limit)) || 1 });
  } catch (err) { next(err); }
});

router.get('/collections/home', async (_req, res, next) => {
  try {
    const [featured, trending, bestSellers, newArrivals] = await Promise.all([
      Product.find({ featured: true }).limit(8),
      Product.find({ trending: true }).limit(8),
      Product.find({ bestSeller: true }).limit(8),
      Product.find({ newArrival: true }).limit(8)
    ]);
    res.json({ featured, trending, bestSellers, newArrivals });
  } catch (err) { next(err); }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    const related = await Product.find({ category: product.category, _id: { $ne: product._id } }).limit(4);
    res.json({ product, related });
  } catch (err) { next(err); }
});

router.post('/coupon/apply', async (req, res, next) => {
  try {
    const coupon = await Coupon.findOne({ code: String(req.body.code || '').toUpperCase(), active: true });
    if (!coupon || (coupon.expiresAt && coupon.expiresAt < new Date())) return res.status(404).json({ message: 'Invalid coupon' });
    const subtotal = Number(req.body.subtotal || 0);
    const discount = coupon.type === 'percent' ? Math.round(subtotal * (coupon.value / 100)) : coupon.value;
    res.json({ code: coupon.code, discount: Math.min(discount, subtotal) });
  } catch (err) { next(err); }
});

export default router;
