import { connectMongo } from '@/lib/mongodb';
import { Product, MarketplaceSource, StockStatus } from '@/models/Product';
import { presentationProducts, seedPresentationProducts } from '@/lib/seed';

export interface CuratedProduct {
  id: string;
  title: string;
  slug: string;
  description: string;
  images: string[];
  brand: string;
  luxuryCategory: string;
  presentationCategory: string;
  basePrice: number;
  discountPrice?: number;
  maskedTrackingUrl: string;
  marketplaceSource: MarketplaceSource;
  stockStatus: StockStatus;
  isTrending: boolean;
  isPremium: boolean;
  isHero: boolean;
}

interface ProductLeanRecord {
  _id: { toString: () => string };
  title: string;
  slug: string;
  description: string;
  images: string[];
  brand: string;
  luxuryCategory: string;
  presentationCategory: string;
  basePrice: number;
  discountPrice?: number;
  maskedTrackingUrl: string;
  marketplaceSource: MarketplaceSource;
  stockStatus: StockStatus;
  flags?: {
    isTrending?: boolean;
    isPremium?: boolean;
    isHero?: boolean;
  };
}

const editorialFallback: CuratedProduct[] = presentationProducts.map((product, index) => ({
  id: `fallback-${index + 1}`,
  title: product.title,
  slug: product.slug,
  description: product.description,
  images: product.images,
  brand: product.brand,
  luxuryCategory: product.luxuryCategory,
  presentationCategory: product.presentationCategory,
  basePrice: product.basePrice,
  discountPrice: product.discountPrice,
  maskedTrackingUrl: product.maskedTrackingUrl,
  marketplaceSource: product.marketplaceSource,
  stockStatus: product.stockStatus,
  isTrending: product.flags.isTrending,
  isPremium: product.flags.isPremium,
  isHero: product.flags.isHero
}));

function mapProduct(product: ProductLeanRecord): CuratedProduct {
  return {
    id: product._id.toString(),
    title: product.title,
    slug: product.slug,
    description: product.description,
    images: product.images,
    brand: product.brand,
    luxuryCategory: product.luxuryCategory,
    presentationCategory: product.presentationCategory,
    basePrice: product.basePrice,
    discountPrice: product.discountPrice,
    maskedTrackingUrl: product.maskedTrackingUrl,
    marketplaceSource: product.marketplaceSource,
    stockStatus: product.stockStatus,
    isTrending: Boolean(product.flags?.isTrending),
    isPremium: Boolean(product.flags?.isPremium),
    isHero: Boolean(product.flags?.isHero)
  };
}

export async function getCuratedProducts(): Promise<CuratedProduct[]> {
  try {
    await connectMongo();
    await seedPresentationProducts();
    const products = await Product.find({ 'flags.isPremium': true })
      .sort({ sortRank: 1, createdAt: -1 })
      .limit(12)
      .lean<ProductLeanRecord[]>();

    return products.length > 0 ? products.map(mapProduct) : editorialFallback;
  } catch {
    return editorialFallback;
  }
}
