import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true },
  type: { type: String, enum: ['percent', 'flat'], default: 'percent' },
  value: { type: Number, required: true },
  active: { type: Boolean, default: true },
  expiresAt: Date
}, { timestamps: true });

export default mongoose.model('Coupon', couponSchema);
