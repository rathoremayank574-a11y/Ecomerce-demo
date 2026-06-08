import mongoose, { HydratedDocument, Model, Schema } from 'mongoose';

export type MarketplaceSource = 'Ajio' | 'Luxury Zara' | 'Collective' | 'Tata Cliq Luxury' | 'Shopify' | 'Amazon' | 'Myntra' | 'Farfetch' | 'Other';

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock' | 'preorder';

export interface ProductFlags {
  isTrending: boolean;
  isPremium: boolean;
  isEditorialPick: boolean;
  isHero: boolean;
}

export interface ProductAttrs {
  title: string;
  slug: string;
  description: string;
  images: string[];
  brand: string;
  luxuryCategory: string;
  presentationCategory: string;
  basePrice: number;
  discountPrice?: number;
  originalAffiliateLink: string;
  maskedTrackingUrl: string;
  marketplaceSource: MarketplaceSource;
  stockStatus: StockStatus;
  flags: ProductFlags;
  sortRank: number;
}

export type ProductDocument = HydratedDocument<ProductAttrs>;

const productFlagsSchema = new Schema<ProductFlags>(
  {
    isTrending: { type: Boolean, default: false },
    isPremium: { type: Boolean, default: true },
    isEditorialPick: { type: Boolean, default: false },
    isHero: { type: Boolean, default: false }
  },
  { _id: false }
);

const productSchema = new Schema<ProductAttrs>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true },
    images: [{ type: String, required: true }],
    brand: { type: String, required: true, trim: true },
    luxuryCategory: { type: String, required: true, index: true, trim: true },
    presentationCategory: { type: String, required: true, index: true, trim: true },
    basePrice: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, min: 0 },
    originalAffiliateLink: { type: String, required: true, trim: true },
    maskedTrackingUrl: { type: String, required: true, index: true, trim: true },
    marketplaceSource: {
      type: String,
      enum: ['Ajio', 'Luxury Zara', 'Collective', 'Tata Cliq Luxury', 'Shopify', 'Amazon', 'Myntra', 'Farfetch', 'Other'],
      required: true,
      index: true
    },
    stockStatus: {
      type: String,
      enum: ['in_stock', 'low_stock', 'out_of_stock', 'preorder'],
      default: 'in_stock',
      index: true
    },
    flags: { type: productFlagsSchema, default: () => ({}) },
    sortRank: { type: Number, default: 100, index: true }
  },
  { timestamps: true }
);

productSchema.index({ title: 'text', brand: 'text', luxuryCategory: 'text', presentationCategory: 'text' });
productSchema.index({ 'flags.isTrending': 1, 'flags.isPremium': 1, sortRank: 1 });
productSchema.index({ presentationCategory: 1, sortRank: 1 });

export const Product: Model<ProductAttrs> =
  (mongoose.models.ProductAffiliate as Model<ProductAttrs> | undefined) ??
  mongoose.model<ProductAttrs>('ProductAffiliate', productSchema);
