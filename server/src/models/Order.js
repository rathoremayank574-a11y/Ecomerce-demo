import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: String,
  image: String,
  size: String,
  color: String,
  price: Number,
  qty: Number
});

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  items: [orderItemSchema],
  address: Object,
  subtotal: Number,
  discount: { type: Number, default: 0 },
  total: Number,
  coupon: String,
  paymentMethod: { type: String, enum: ['razorpay', 'cod', 'demo', 'upi'], default: 'demo' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  orderStatus: { type: String, enum: ['placed', 'packed', 'shipped', 'out-for-delivery', 'delivered', 'returned'], default: 'placed' },
  trackingNumber: String,
  razorpayOrderId: String,
  razorpayPaymentId: String,
  invoiceNumber: String
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);
