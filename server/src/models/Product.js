import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: String,
  rating: { type: Number, min: 1, max: 5 },
  comment: String
}, { timestamps: true });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  category: { type: String, required: true },
  description: String,
  images: [String],
  price: { type: Number, required: true },
  discountPrice: Number,
  sizes: [String],
  colors: [String],
  stock: { type: Number, default: 0 },
  badge: String,
  tags: [String],
  featured: Boolean,
  trending: Boolean,
  bestSeller: Boolean,
  newArrival: Boolean,
  reviews: [reviewSchema]
}, { timestamps: true });

productSchema.virtual('rating').get(function rating() {
  if (!this.reviews?.length) return 0;
  return this.reviews.reduce((sum, r) => sum + r.rating, 0) / this.reviews.length;
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

export default mongoose.model('Product', productSchema);
