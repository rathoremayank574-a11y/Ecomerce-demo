'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { CuratedProduct } from '@/lib/products';

interface EditorialHeroProps {
  product: CuratedProduct;
}

const reveal = {
  hidden: { y: 28, opacity: 0 },
  visible: { y: 0, opacity: 1 }
};

export function EditorialHero({ product }: EditorialHeroProps) {
  return (
    <section id="editorial" className="relative min-h-screen overflow-hidden bg-[#0B0B0B] pt-28">
      <Image
        src={product.images[0]}
        alt={product.title}
        fill
        priority
        sizes="100vw"
        className="object-cover opacity-62"
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,11,11,0.96)_0%,rgba(11,11,11,0.74)_42%,rgba(11,11,11,0.24)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0B0B0B] to-transparent" />

      <motion.div
        className="relative z-10 mx-auto grid min-h-[calc(100vh-7rem)] w-[min(100%-2rem,78rem)] items-center"
        initial="hidden"
        animate="visible"
        transition={{ staggerChildren: 0.11 }}
      >
        <div className="max-w-4xl">
          <motion.p variants={reveal} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }} className="mb-5 text-[0.72rem] font-medium uppercase tracking-[0.45em] text-[#D4AF37]">
            {product.brand} / {product.marketplaceSource}
          </motion.p>
          <motion.h1 variants={reveal} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className="max-w-5xl font-serif text-[clamp(4rem,12vw,10.5rem)] leading-[0.82] tracking-normal text-[#F9F8F6]">
            Punjab Fashion
          </motion.h1>
          <motion.p variants={reveal} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className="mt-7 max-w-2xl text-base leading-8 text-[#F9F8F6]/78 md:text-lg">
            A headless luxury affiliate engine curating the sharpest Punjabi-inspired silhouettes, premium streetwear, and editorial drops from global marketplaces.
          </motion.p>

          <motion.div variants={reveal} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className="mt-10 flex flex-wrap items-center gap-4">
            <motion.div whileHover={{ y: -3, scale: 1.015 }} whileTap={{ scale: 0.98 }} className="relative rounded-full p-px">
              <motion.span
                className="absolute inset-0 rounded-full bg-[linear-gradient(110deg,transparent,rgba(212,175,55,0.95),transparent)]"
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
              />
              <Link href="#curation" className="relative z-10 inline-flex items-center gap-3 rounded-full bg-[#F9F8F6] px-6 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.28em] text-[#0B0B0B]">
                Enter the edit <ArrowUpRight strokeWidth={1.4} size={16} />
              </Link>
            </motion.div>
            <Link href={product.maskedTrackingUrl} className="text-[0.72rem] font-medium uppercase tracking-[0.3em] text-[#F9F8F6]/72 underline decoration-[#D4AF37]/70 underline-offset-8 transition hover:text-[#F9F8F6]">
              Shop hero piece
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
