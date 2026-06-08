import dotenv from 'dotenv';
dotenv.config();
import slugify from 'slugify';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Product from './models/Product.js';
import Category from './models/Category.js';
import Coupon from './models/Coupon.js';
import Blog from './models/Blog.js';
import Banner from './models/Banner.js';

const img = (name) => `https://images.unsplash.com/${name}?auto=format&fit=crop&w=1100&q=80`;
const products = [
  ['Punjabi Swag Hoodie', 'Punjabi Hoodies', 2499, 1799, img('photo-1556821840-3a63f95609a7'), true, true, true],
  ['Sher-e-Punjab Oversized Tee', 'Oversized T-Shirts', 1499, 999, img('photo-1521572163474-6864f9cf17ab'), true, false, true],
  ['Amritsar Denim Jacket', 'Denim Jackets', 3999, 2999, img('photo-1543076447-215ad9ba6923'), false, true, false],
  ['Golden Jutti Sneakers', 'Sneakers', 3299, 2599, img('photo-1542291026-7eec264c27ff'), true, false, false],
  ['Patiala Cargo Pants', 'Cargo Pants', 2299, 1699, img('photo-1473966968600-fa801b869a1a'), false, true, true],
  ['Modern Kurta Set', 'Traditional Punjabi Wear', 3499, 2799, img('photo-1617137968427-85924c800a22'), true, true, false],
  ['Black Gold Bomber', 'Denim Jackets', 4599, 3499, img('photo-1591047139829-d91aecb6caea'), false, false, true],
  ['Ludhiana Street Tee', 'Oversized T-Shirts', 1299, 899, img('photo-1503342217505-b0a15ec3261c'), false, true, false]
];

await connectDB();
await Promise.all([User.deleteMany(), Product.deleteMany(), Category.deleteMany(), Coupon.deleteMany(), Blog.deleteMany(), Banner.deleteMany()]);
await User.create({ name: 'Punjab Fashion Admin', email: 'admin@punjabfashion.com', password: 'Admin@12345', role: 'admin' });
await Category.insertMany([...new Set(products.map((p) => p[1]))].map((name) => ({ name, slug: slugify(name, { lower: true }), description: `Premium ${name} by Punjab Fashion.` })));
await Product.insertMany(products.map(([name, category, price, discountPrice, image, featured, trending, bestSeller], i) => ({
  name,
  slug: slugify(name, { lower: true }),
  category,
  price,
  discountPrice,
  images: [image, image],
  description: `${name} blends Punjabi confidence with modern streetwear cuts, premium fabric, and everyday comfort.`,
  sizes: ['S', 'M', 'L', 'XL', 'XXL'],
  colors: ['Black', 'White', 'Gold', 'Dark Red'],
  stock: 20 + i,
  badge: i % 2 ? 'New Drop' : 'Best Seller',
  tags: ['punjabi', 'streetwear', 'luxury'],
  featured,
  trending,
  bestSeller,
  newArrival: i > 3,
  reviews: [{ name: 'Aman', rating: 5, comment: 'Premium feel and perfect fit.' }]
})));
await Coupon.create({ code: 'SWAG10', type: 'percent', value: 10, active: true });
await Blog.insertMany([
  { title: 'How to Style Punjabi Streetwear', slug: 'style-punjabi-streetwear', excerpt: 'Layer hoodies, denim, and gold accents with confidence.', content: 'Punjabi streetwear is about bold identity, clean silhouettes, and confident details.', image: img('photo-1483985988355-763728e1935b') },
  { title: 'Size Guide for Oversized Fits', slug: 'size-guide-oversized-fits', excerpt: 'Choose comfort without losing shape.', content: 'For a relaxed oversized fit, stay true to size. For a sharper look, size down once.', image: img('photo-1445205170230-053b83016050') }
]);
await Banner.create({
  title: 'Golden Drop Sale',
  subtitle: 'Premium Punjabi streetwear with weekly new arrivals.',
  image: img('photo-1483985988355-763728e1935b'),
  ctaText: 'Shop Collection',
  ctaLink: '/shop',
  placement: 'hero',
  sortOrder: 1
});
console.log('Seeded Punjab Fashion demo data');
process.exit(0);
