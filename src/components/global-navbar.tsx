'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';

interface NavItem {
  label: string;
  href: string;
}

const navItems: NavItem[] = [
  { label: 'Editorial', href: '#editorial' },
  { label: 'Trending', href: '#curation' },
  { label: 'Premium', href: '#premium' },
  { label: 'Journal', href: '#journal' }
];

function NavLinkLine({ item, onClick }: { item: NavItem; onClick?: () => void }) {
  return (
    <motion.div className="relative" initial="rest" whileHover="hover" animate="rest">
      <Link className="relative text-[0.68rem] font-medium uppercase tracking-[0.34em] text-stone-700 transition-colors hover:text-[#0B0B0B]" href={item.href} onClick={onClick}>
        {item.label}
      </Link>
      <motion.span
        className="absolute -bottom-2 left-0 h-px w-full origin-left bg-[#D4AF37]"
        variants={{ rest: { scaleX: 0 }, hover: { scaleX: 1 } }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      />
    </motion.div>
  );
}

export function GlobalNavbar() {
  const { mobileMenuOpen, toggleMobileMenu, closeMobileMenu, openCart, cartCount } = useApp();

  return (
    <>
      <motion.header
        className="fixed left-1/2 top-4 z-50 w-[min(calc(100%-1.5rem),76rem)] -translate-x-1/2 rounded-full border border-white/60 bg-white/70 px-4 py-3 text-[#0B0B0B] shadow-[0_24px_70px_rgba(0,0,0,0.14)] backdrop-blur-xl md:px-6"
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex items-center justify-between gap-5">
          <Link className="flex items-center gap-3" href="/">
            <span className="grid size-9 place-items-center rounded-full border border-[#D4AF37]/60 bg-[#0B0B0B] text-[0.72rem] font-semibold tracking-[0.18em] text-[#F9F8F6]">PF</span>
            <span className="hidden font-serif text-lg tracking-[0.16em] sm:block">Punjab Fashion</span>
          </Link>

          <nav className="hidden items-center gap-8 lg:flex">
            {navItems.map((item) => <NavLinkLine item={item} key={item.href} />)}
          </nav>

          <div className="flex items-center gap-2">
            <button className="grid size-10 place-items-center rounded-full border border-stone-300/80 bg-white/40 transition hover:border-[#D4AF37]" aria-label="Search">
              <Search strokeWidth={1.4} size={17} />
            </button>
            <button className="relative grid size-10 place-items-center rounded-full border border-stone-300/80 bg-white/40 transition hover:border-[#D4AF37]" aria-label="Open cart" onClick={openCart}>
              <ShoppingBag strokeWidth={1.4} size={17} />
              {cartCount > 0 && <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-[#0B0B0B] text-[0.62rem] text-[#F9F8F6]">{cartCount}</span>}
            </button>
            <button className="grid size-10 place-items-center rounded-full border border-stone-300/80 bg-white/40 transition hover:border-[#D4AF37] lg:hidden" aria-label="Open menu" onClick={toggleMobileMenu}>
              {mobileMenuOpen ? <X strokeWidth={1.4} size={18} /> : <Menu strokeWidth={1.4} size={18} />}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.button
              aria-label="Close menu overlay"
              className="fixed inset-0 z-30 bg-[#0B0B0B]/45 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28 }}
              onClick={closeMobileMenu}
            />
            <motion.aside
              className="fixed inset-y-0 right-0 z-40 w-[min(86vw,25rem)] border-l border-white/10 bg-[#0B0B0B]/95 px-8 py-28 text-[#F9F8F6] shadow-2xl backdrop-blur-xl lg:hidden"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <nav className="flex flex-col gap-7">
                {navItems.map((item, index) => (
                  <motion.div
                    key={item.href}
                    initial={{ x: 18, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 12, opacity: 0 }}
                    transition={{ delay: index * 0.06 }}
                  >
                    <Link className="font-serif text-3xl text-[#F9F8F6]" href={item.href} onClick={closeMobileMenu}>
                      {item.label}
                    </Link>
                  </motion.div>
                ))}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
