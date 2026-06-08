import express from 'express';
import Razorpay from 'razorpay';
import { v4 as uuid } from 'uuid';
import { protect } from '../middleware/auth.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { sendEmail } from '../utils/email.js';

const router = express.Router();

router.post('/razorpay/create', protect, async (req, res, next) => {
  try {
    const amount = Math.max(1, Number(req.body.amount || 1));
    if (!process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID.includes('xxxxx')) {
      return res.json({ demo: true, id: `order_demo_${Date.now()}`, amount: amount * 100, currency: 'INR' });
    }
    const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
    const order = await razorpay.orders.create({ amount: amount * 100, currency: 'INR', receipt: uuid() });
    res.json(order);
  } catch (err) { next(err); }
});

router.post('/', protect, async (req, res, next) => {
  try {
    const ids = req.body.items.map((item) => item.product);
    const products = await Product.find({ _id: { $in: ids } });
    const items = req.body.items.map((item) => {
      const p = products.find((x) => x._id.toString() === item.product);
      return {
        product: p._id,
        name: p.name,
        image: p.images[0],
        size: item.size,
        color: item.color,
        price: p.discountPrice || p.price,
        qty: Number(item.qty || 1)
      };
    });
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const discount = Number(req.body.discount || 0);
    const order = await Order.create({
      user: req.user._id,
      items,
      address: req.body.address,
      subtotal,
      discount,
      total: Math.max(subtotal - discount, 0),
      coupon: req.body.coupon,
      paymentMethod: req.body.paymentMethod,
      paymentStatus: req.body.paymentMethod === 'cod' ? 'pending' : 'paid',
      trackingNumber: `PF-${Date.now().toString().slice(-8)}`,
      invoiceNumber: `INV-${Date.now().toString().slice(-8)}`,
      razorpayOrderId: req.body.razorpayOrderId,
      razorpayPaymentId: req.body.razorpayPaymentId
    });
    await sendEmail({ to: req.user.email, subject: `Order confirmed ${order.trackingNumber}`, html: `<h1>Sat Sri Akal from Punjab Fashion</h1><p>Your order total is ₹${order.total}.</p>` });
    res.status(201).json(order);
  } catch (err) { next(err); }
});

router.get('/mine', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
    res.json(orders);
  } catch (err) { next(err); }
});

router.get('/track/:trackingNumber', async (req, res, next) => {
  try {
    const order = await Order.findOne({ trackingNumber: req.params.trackingNumber });
    if (!order) return res.status(404).json({ message: 'Tracking number not found' });
    res.json(order);
  } catch (err) { next(err); }
});

export default router;
