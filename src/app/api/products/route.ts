import { NextResponse } from 'next/server';
import { getCuratedProducts } from '@/lib/products';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(): Promise<NextResponse> {
  const products = await getCuratedProducts();
  return NextResponse.json({ products });
}
