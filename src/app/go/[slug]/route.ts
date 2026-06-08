import { NextRequest, NextResponse } from 'next/server';
import { Types } from 'mongoose';
import { ClickAnalytics, DeviceType } from '@/models/Analytics';
import { Product, ProductAttrs } from '@/models/Product';
import { connectMongo } from '@/lib/mongodb';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface ProductRedirectRecord extends ProductAttrs {
  _id: Types.ObjectId;
}

interface RouteParams {
  params: Promise<{ slug: string }>;
}

function detectDevice(userAgent: string): DeviceType {
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet/.test(ua)) return 'tablet';
  if (/mobile|iphone|android/.test(ua)) return 'mobile';
  if (ua.length > 0) return 'desktop';
  return 'unknown';
}

export async function GET(request: NextRequest, context: RouteParams): Promise<NextResponse> {
  const { slug } = await context.params;
  let product: ProductRedirectRecord | null = null;

  try {
    await connectMongo();
    product = await Product.findOne({ slug })
      .select('_id originalAffiliateLink marketplaceSource')
      .lean<ProductRedirectRecord | null>();
  } catch (error: unknown) {
    console.error('Affiliate redirect lookup failed', error);
    return NextResponse.redirect(new URL('/?redirect-unavailable=true', request.url), 307);
  }

  if (!product) {
    return NextResponse.redirect(new URL('/?missing-product=true', request.url), 307);
  }

  const userAgent = request.headers.get('user-agent') ?? '';
  const referrer = request.headers.get('referer') ?? 'direct';

  void ClickAnalytics.create({
    productId: product._id,
    targetPlatform: product.marketplaceSource,
    timestamp: new Date(),
    deviceType: detectDevice(userAgent),
    referrer
  }).catch((error: unknown) => {
    console.error('Affiliate click analytics failed', error);
  });

  return NextResponse.redirect(product.originalAffiliateLink, 307);
}
