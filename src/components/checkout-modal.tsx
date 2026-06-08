'use client';

import { FormEvent, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, CreditCard, Lock, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';

function formatCard(value: string): string {
  return value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
}

function money(value: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
}

export function CheckoutModal() {
  const { checkoutOpen, closeCheckout, total, cartCount, createReceipt, receipt } = useApp();
  const [card, setCard] = useState('4242 4242 4242 4242');
  const [name, setName] = useState('Mayank Rathore');
  const [status, setStatus] = useState<'idle' | 'processing' | 'success'>('idle');

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('processing');
    window.setTimeout(() => {
      createReceipt();
      setStatus('success');
    }, 1500);
  };

  const close = () => {
    closeCheckout();
    window.setTimeout(() => setStatus('idle'), 300);
  };

  return (
    <AnimatePresence>
      {checkoutOpen && (
        <motion.div className="fixed inset-0 z-[70] grid place-items-end bg-[#0B0B0B]/60 p-3 backdrop-blur-md sm:place-items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.section
            className="w-full max-w-xl overflow-hidden rounded-[1.5rem] border border-white/10 bg-[#F9F8F6] text-[#0B0B0B] shadow-[0_30px_100px_rgba(0,0,0,0.38)]"
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 28, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between border-b border-[#0B0B0B]/10 px-6 py-5">
              <div>
                <p className="text-[0.66rem] font-semibold uppercase tracking-[0.32em] text-[#D4AF37]">Demo gateway</p>
                <h2 className="mt-1 font-serif text-3xl">Secure Checkout</h2>
              </div>
              <button className="grid size-10 place-items-center rounded-full border border-[#0B0B0B]/10" onClick={close} aria-label="Close checkout">
                <X strokeWidth={1.4} size={17} />
              </button>
            </div>

            {status === 'success' ? (
              <div className="px-6 py-10 text-center">
                <motion.div className="mx-auto grid size-20 place-items-center rounded-full bg-[#0B0B0B] text-[#D4AF37]" initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                  <Check strokeWidth={1.4} size={34} />
                </motion.div>
                <h3 className="mt-6 font-serif text-4xl">Payment Successful</h3>
                <p className="mt-3 text-sm text-stone-600">A mock receipt has been generated for your live demo.</p>
                <div className="mt-8 rounded-2xl border border-[#0B0B0B]/10 bg-white/60 p-5 text-left">
                  <p className="flex justify-between text-sm"><span>Order ID</span><b>{receipt?.orderId}</b></p>
                  <p className="mt-3 flex justify-between text-sm"><span>Items</span><b>{receipt?.itemCount}</b></p>
                  <p className="mt-3 flex justify-between text-sm"><span>Total Paid</span><b>{money(receipt?.total ?? 0)}</b></p>
                  <p className="mt-3 flex justify-between text-sm"><span>Time</span><b>{receipt?.createdAt}</b></p>
                </div>
                <button className="mt-8 rounded-full bg-[#0B0B0B] px-6 py-3 text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-[#F9F8F6]" onClick={close}>Finish demo</button>
              </div>
            ) : (
              <form className="grid gap-5 px-6 py-6" onSubmit={submit}>
                <div className="rounded-2xl bg-[#0B0B0B] p-5 text-[#F9F8F6]">
                  <div className="flex items-center justify-between">
                    <CreditCard strokeWidth={1.4} />
                    <span className="text-[0.65rem] uppercase tracking-[0.3em] text-[#D4AF37]">Punjab Pay</span>
                  </div>
                  <p className="mt-8 text-xl tracking-[0.16em]">{card || '4242 4242 4242 4242'}</p>
                  <div className="mt-6 flex justify-between text-[0.68rem] uppercase tracking-[0.2em] text-white/60">
                    <span>{name}</span>
                    <span>12/30</span>
                  </div>
                </div>

                <label className="grid gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">
                  Name on card
                  <input className="rounded-xl border border-[#0B0B0B]/10 bg-white px-4 py-3 text-sm normal-case tracking-normal text-[#0B0B0B]" value={name} onChange={(event) => setName(event.target.value)} />
                </label>
                <label className="grid gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">
                  Card number
                  <input className="rounded-xl border border-[#0B0B0B]/10 bg-white px-4 py-3 text-sm normal-case tracking-[0.12em] text-[#0B0B0B]" value={card} onChange={(event) => setCard(formatCard(event.target.value))} />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <input className="rounded-xl border border-[#0B0B0B]/10 bg-white px-4 py-3 text-sm" value="12/30" readOnly aria-label="Expiry date" />
                  <input className="rounded-xl border border-[#0B0B0B]/10 bg-white px-4 py-3 text-sm" value="123" readOnly aria-label="CVV" />
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-[#0B0B0B]/5 p-4">
                  <span className="text-sm text-stone-600">{cartCount} presentation items</span>
                  <b>{money(total)}</b>
                </div>
                <button className="flex items-center justify-center gap-3 rounded-full bg-[#0B0B0B] px-6 py-4 text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-[#F9F8F6]" disabled={status === 'processing'}>
                  {status === 'processing' ? <span className="size-4 animate-spin rounded-full border border-[#D4AF37] border-t-transparent" /> : <Lock strokeWidth={1.4} size={16} />}
                  {status === 'processing' ? 'Verifying with Bank Protocol...' : 'Pay in demo mode'}
                </button>
              </form>
            )}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
