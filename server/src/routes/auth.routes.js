import express from 'express';
import { body, validationResult } from 'express-validator';
import { v4 as uuid } from 'uuid';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { signToken } from '../utils/token.js';
import { sendEmail } from '../utils/email.js';

const router = express.Router();
const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email, role: user.role, wishlist: user.wishlist || [] });

router.post('/register',
  body('name').trim().notEmpty(),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ message: 'Please enter valid registration details' });
      const exists = await User.findOne({ email: req.body.email });
      if (exists) return res.status(409).json({ message: 'Email already registered' });
      const user = await User.create({ ...req.body, referralCode: uuid().slice(0, 8).toUpperCase() });
      res.status(201).json({ token: signToken(user), user: publicUser(user) });
    } catch (err) { next(err); }
  });

router.post('/login', body('email').isEmail(), body('password').notEmpty(), async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email }).select('+password');
    if (!user || !(await user.comparePassword(req.body.password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) { next(err); }
});

router.post('/forgot-password', async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (user) {
      user.resetOtp = String(Math.floor(100000 + Math.random() * 900000));
      user.resetOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
      await user.save();
      await sendEmail({ to: user.email, subject: 'Punjab Fashion password OTP', html: `<h2>Your OTP is ${user.resetOtp}</h2>` });
    }
    res.json({ message: 'If the account exists, an OTP was sent' });
  } catch (err) { next(err); }
});

router.post('/verify-otp', async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email, resetOtp: req.body.otp, resetOtpExpires: { $gt: new Date() } }).select('+password');
    if (!user) return res.status(400).json({ message: 'Invalid or expired OTP' });
    user.password = req.body.password;
    user.resetOtp = undefined;
    user.resetOtpExpires = undefined;
    await user.save();
    res.json({ message: 'Password updated' });
  } catch (err) { next(err); }
});

router.get('/me', protect, (req, res) => res.json({ user: publicUser(req.user) }));

router.patch('/wishlist/:productId', protect, async (req, res, next) => {
  try {
    const id = req.params.productId;
    const has = req.user.wishlist.some((p) => p.toString() === id);
    const update = has ? { $pull: { wishlist: id } } : { $addToSet: { wishlist: id } };
    const user = await User.findByIdAndUpdate(req.user._id, update, { new: true });
    res.json({ wishlist: user.wishlist });
  } catch (err) { next(err); }
});

export default router;
