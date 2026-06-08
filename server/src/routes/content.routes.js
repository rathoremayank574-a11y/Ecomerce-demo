import express from 'express';
import Blog from '../models/Blog.js';
import Category from '../models/Category.js';
import Banner from '../models/Banner.js';
import { sendEmail } from '../utils/email.js';

const router = express.Router();

router.get('/categories', async (_req, res, next) => {
  try { res.json(await Category.find().sort('name')); } catch (err) { next(err); }
});

router.get('/blogs', async (_req, res, next) => {
  try { res.json(await Blog.find({ published: true }).sort('-createdAt')); } catch (err) { next(err); }
});

router.get('/banners', async (_req, res, next) => {
  try { res.json(await Banner.find({ active: true }).sort('sortOrder')); } catch (err) { next(err); }
});

router.post('/contact', async (req, res, next) => {
  try {
    await sendEmail({ to: process.env.SMTP_USER || 'demo@punjabfashion.com', subject: `Contact: ${req.body.subject}`, html: `<p>${req.body.name} (${req.body.email})</p><p>${req.body.message}</p>` });
    res.json({ message: 'Message sent' });
  } catch (err) { next(err); }
});

router.post('/newsletter', async (req, res, next) => {
  try {
    await sendEmail({ to: req.body.email, subject: 'Welcome to Punjab Fashion', html: '<h1>Welcome to the Punjab Fashion circle.</h1>' });
    res.json({ message: 'Subscribed' });
  } catch (err) { next(err); }
});

export default router;
