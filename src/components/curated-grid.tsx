'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Heart, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';
import { CuratedProduct } from '@/lib/products';
import { useApp } from '@/context/AppContext';
import { useMemo, useState } from 'react';

interface CuratedGridProps {
  products: CuratedProduct[];
}

function money(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(value);
}

export function CuratedGrid({ products }: CuratedGridProps) {
  const categories = useMemo(() => Array.from(new Set(products.map((product) => product.presentationCategory))), [products]);
  const [activeCategory, setActiveCategory] = useState(categories[0] ?? 'The Heritage Editorial');
  const filteredProducts = products.filter((product) => product.presentationCategory === activeCategory);
  const { addToCart, toggleWishlist, isWishlisted } = useApp();

  return (
    <section id="curation" className="relative bg-[#F9F8F6] px-4 py-20 text-[#0B0B0B] md:px-8 lg:py-28">
      <div className="mx-auto w-[min(100%,78rem)]">
        <motion.div
          className="mb-12 grid gap-5 md:grid-cols-[0.9fr_1.1fr]"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-120px' }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <div>
            <p className="mb-4 text-[0.7rem] font-semibold uppercase tracking-[0.4em] text-[#D4AF37]">Curated commerce</p>
            <h2 className="font-serif text-5xl leading-[0.95] md:text-7xl">The Premium Edit</h2>
          </div>
          <p className="max-w-2xl self-end text-sm leading-7 text-stone-600 md:text-base">
            Every product card routes through a masked affiliate URL, captures click analytics, and redirects with a fast server-side 307 to the final marketplace.
          </p>
        </motion.div>

        <div className="mb-8 flex gap-2 overflow-x-auto border-b border-[#0B0B0B]/10 pb-3">
          {categories.map((category) => (
            <button
              className="relative shrink-0 rounded-full px-5 py-3 text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-stone-500 transition hover:text-[#0B0B0B]"
              key={category}
              onClick={() => setActiveCategory(category)}
            >
              {activeCategory === category && (
                <motion.span
                  className="absolute inset-0 rounded-full bg-[#0B0B0B]"
                  layoutId="category-tab"
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                />
              )}
              <span className={`relative z-10 ${activeCategory === category ? 'text-[#F9F8F6]' : ''}`}>{category}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-px bg-[#0B0B0B]/10 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product, index) => {
            const wishlisted = isWishlisted(product.id);
            return (
            <motion.article
              className="group relative bg-[#F9F8F6] p-3"
              key={product.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ delay: index * 0.045, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              layout
            >
              <div className="block">
                <div className="relative aspect-[4/5.35] overflow-hidden bg-[#0B0B0B]">
                  <Image
                    src={product.images[0]}
                    alt={product.title}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition duration-700 ease-out group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-3">
                    <span className="rounded-full bg-[#F9F8F6]/86 px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[#0B0B0B] backdrop-blur-md">
                      {product.luxuryCategory}
                    </span>
                    {product.isTrending && (
                      <span className="rounded-full border border-[#D4AF37]/60 bg-[#0B0B0B]/58 px-3 py-1 text-[0.62rem] uppercase tracking-[0.18em] text-[#F9F8F6] backdrop-blur-md">
                        Trending
                      </span>
                    )}
                  </div>
                  <div className="absolute right-3 top-14 grid gap-2 opacity-100 sm:opacity-0 sm:transition sm:duration-300 sm:group-hover:opacity-100">
                    <motion.button
                      className="grid size-10 place-items-center rounded-full bg-[#F9F8F6]/88 text-[#0B0B0B] backdrop-blur-md"
                      whileTap={{ scale: 0.82 }}
                      animate={wishlisted ? { scale: [1, 1.22, 1] } : { scale: 1 }}
                      onClick={() => toggleWishlist(product)}
                      aria-label="Add to wishlist"
                    >
                      <Heart className={wishlisted ? 'fill-[#D4AF37] text-[#D4AF37]' : ''} strokeWidth={1.4} size={17} />
                    </motion.button>
                    <motion.button
                      className="grid size-10 place-items-center rounded-full bg-[#D4AF37] text-[#0B0B0B] shadow-lg"
                      whileTap={{ scale: 0.88 }}
                      onClick={() => addToCart(product)}
                      aria-label="Quick buy"
                    >
                      <ShoppingBag strokeWidth={1.4} size={17} />
                    </motion.button>
                  </div>
                  <motion.div
                    className="absolute inset-x-0 bottom-0 translate-y-full bg-[#0B0B0B]/88 p-4 text-[#F9F8F6] backdrop-blur-xl transition duration-500 group-hover:translate-y-0"
                    aria-hidden="true"
                  >
                    <Link href={product.maskedTrackingUrl} className="flex items-center justify-between gap-4">
                      <span className="text-[0.68rem] font-semibold uppercase tracking-[0.28em]">Shop on {product.marketplaceSource}</span>
                      <ArrowUpRight strokeWidth={1.4} size={17} />
                    </Link>
                  </motion.div>
                </div>
                <div className="flex min-h-40 flex-col justify-between px-1 py-5">
                  <div>
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.26em] text-stone-500">{product.brand}</p>
                    <h3 className="mt-3 font-serif text-2xl leading-none">{product.title}</h3>
                  </div>
                  <div className="mt-5 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[0.68rem] uppercase tracking-[0.22em] text-stone-500">{product.stockStatus.replaceAll('_', ' ')}</p>
                      <p className="mt-1 text-sm font-semibold">{money(product.discountPrice ?? product.basePrice)}</p>
                    </div>
                    {product.discountPrice && <del className="text-xs text-stone-400">{money(product.basePrice)}</del>}
                  </div>
                </div>
              </div>
            </motion.article>
          );})}
        </div>
      </div>
    </section>
  );
}
