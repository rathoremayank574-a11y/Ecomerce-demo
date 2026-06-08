'use client';

import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';

function money(value: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
}

export function CartDrawer() {
  const { cartOpen, closeCart, cartLines, subtotal, discount, total, updateQuantity, removeFromCart, openCheckout } = useApp();

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.button className="fixed inset-0 z-[55] bg-[#0B0B0B]/45 backdrop-blur-sm" aria-label="Close cart overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeCart} />
          <motion.aside
            className="fixed inset-y-0 right-0 z-[60] flex w-[min(92vw,31rem)] flex-col bg-[#F9F8F6] text-[#0B0B0B] shadow-[0_30px_120px_rgba(0,0,0,0.35)]"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between border-b border-[#0B0B0B]/10 px-6 py-5">
              <div>
                <p className="text-[0.66rem] font-semibold uppercase tracking-[0.32em] text-[#D4AF37]">Presentation cart</p>
                <h2 className="mt-1 font-serif text-3xl">Curated Bag</h2>
              </div>
              <button className="grid size-10 place-items-center rounded-full border border-[#0B0B0B]/10" onClick={closeCart} aria-label="Close cart">
                <X strokeWidth={1.4} size={17} />
              </button>
            </div>

            <div className="flex-1 overflow-auto px-5 py-4">
              {cartLines.length === 0 ? (
                <div className="grid h-full place-items-center text-center">
                  <div>
                    <ShoppingBag className="mx-auto text-[#D4AF37]" strokeWidth={1.3} size={42} />
                    <p className="mt-5 font-serif text-3xl">Your bag is editorially empty.</p>
                    <p className="mt-3 text-sm text-stone-600">Quick Buy from the grid to stage a full checkout demo.</p>
                  </div>
                </div>
              ) : (
                <div className="grid gap-4">
                  {cartLines.map((line) => (
                    <motion.article className="grid grid-cols-[5rem_1fr] gap-4 rounded-2xl border border-[#0B0B0B]/10 bg-white/60 p-3" key={line.product.id} layout>
                      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#0B0B0B]">
                        <Image src={line.product.images[0]} alt={line.product.title} fill sizes="80px" className="object-cover" />
                      </div>
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-[0.62rem] uppercase tracking-[0.22em] text-stone-500">{line.product.brand}</p>
                            <h3 className="mt-1 font-serif text-xl leading-none">{line.product.title}</h3>
                          </div>
                          <button onClick={() => removeFromCart(line.product.id)} aria-label="Remove item">
                            <Trash2 strokeWidth={1.4} size={16} />
                          </button>
                        </div>
                        <div className="mt-5 flex items-center justify-between">
                          <div className="flex items-center rounded-full border border-[#0B0B0B]/10">
                            <button className="grid size-8 place-items-center" onClick={() => updateQuantity(line.product.id, line.quantity - 1)} aria-label="Decrease quantity">
                              <Minus strokeWidth={1.4} size={13} />
                            </button>
                            <span className="min-w-8 text-center text-sm">{line.quantity}</span>
                            <button className="grid size-8 place-items-center" onClick={() => updateQuantity(line.product.id, line.quantity + 1)} aria-label="Increase quantity">
                              <Plus strokeWidth={1.4} size={13} />
                            </button>
                          </div>
                          <b className="text-sm">{money((line.product.discountPrice ?? line.product.basePrice) * line.quantity)}</b>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-[#0B0B0B]/10 px-6 py-5">
              <p className="flex justify-between text-sm text-stone-600"><span>Subtotal</span><b className="text-[#0B0B0B]">{money(subtotal)}</b></p>
              <p className="mt-2 flex justify-between text-sm text-stone-600"><span>Demo discount</span><b className="text-[#0B0B0B]">-{money(discount)}</b></p>
              <p className="mt-4 flex justify-between font-serif text-2xl"><span>Total</span><span>{money(total)}</span></p>
              <button className="mt-5 w-full rounded-full bg-[#0B0B0B] px-6 py-4 text-[0.7rem] font-semibold uppercase tracking-[0.26em] text-[#F9F8F6] disabled:opacity-40" disabled={cartLines.length === 0} onClick={openCheckout}>
                Secure Checkout
              </button>
              <Link className="mt-4 block text-center text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-stone-500 underline underline-offset-4" href="#curation" onClick={closeCart}>
                Continue curation
              </Link>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
