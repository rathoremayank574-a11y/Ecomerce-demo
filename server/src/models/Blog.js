import mongoose from 'mongoose';

const blogSchema = new mongoose.Schema({
  title: String,
  slug: { type: String, unique: true },
  excerpt: String,
  content: String,
  image: String,
  published: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Blog', blogSchema);
