'use client';

import { createContext, ReactNode, useContext, useMemo, useState } from 'react';
import { CuratedProduct } from '@/lib/products';

export interface CartLine {
  product: CuratedProduct;
  quantity: number;
}

export interface DemoReceipt {
  orderId: string;
  total: number;
  itemCount: number;
  createdAt: string;
}

interface AppContextValue {
  mobileMenuOpen: boolean;
  cartOpen: boolean;
  checkoutOpen: boolean;
  wishlistIds: string[];
  cartLines: CartLine[];
  receipt: DemoReceipt | null;
  cartCount: number;
  subtotal: number;
  discount: number;
  total: number;
  openMobileMenu: () => void;
  closeMobileMenu: () => void;
  toggleMobileMenu: () => void;
  openCart: () => void;
  closeCart: () => void;
  openCheckout: () => void;
  closeCheckout: () => void;
  toggleWishlist: (product: CuratedProduct) => void;
  isWishlisted: (productId: string) => boolean;
  addToCart: (product: CuratedProduct, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  createReceipt: () => DemoReceipt;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used inside AppProvider.');
  }
  return context;
}

function linePrice(line: CartLine): number {
  return (line.product.discountPrice ?? line.product.basePrice) * line.quantity;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [cartLines, setCartLines] = useState<CartLine[]>([]);
  const [receipt, setReceipt] = useState<DemoReceipt | null>(null);

  const subtotal = cartLines.reduce((sum, line) => sum + line.product.basePrice * line.quantity, 0);
  const totalBeforeDemoDiscount = cartLines.reduce((sum, line) => sum + linePrice(line), 0);
  const discount = Math.max(subtotal - totalBeforeDemoDiscount, 0);
  const total = Math.max(totalBeforeDemoDiscount, 0);
  const cartCount = cartLines.reduce((sum, line) => sum + line.quantity, 0);

  const value = useMemo<AppContextValue>(() => ({
    mobileMenuOpen,
    cartOpen,
    checkoutOpen,
    wishlistIds,
    cartLines,
    receipt,
    cartCount,
    subtotal,
    discount,
    total,
    openMobileMenu: () => setMobileMenuOpen(true),
    closeMobileMenu: () => setMobileMenuOpen(false),
    toggleMobileMenu: () => setMobileMenuOpen((current) => !current),
    openCart: () => setCartOpen(true),
    closeCart: () => setCartOpen(false),
    openCheckout: () => setCheckoutOpen(true),
    closeCheckout: () => setCheckoutOpen(false),
    toggleWishlist: (product) => {
      setWishlistIds((current) => current.includes(product.id)
        ? current.filter((id) => id !== product.id)
        : [...current, product.id]);
    },
    isWishlisted: (productId) => wishlistIds.includes(productId),
    addToCart: (product, quantity = 1) => {
      setCartLines((current) => {
        const existing = current.find((line) => line.product.id === product.id);
        if (existing) {
          return current.map((line) => line.product.id === product.id
            ? { ...line, quantity: line.quantity + quantity }
            : line);
        }
        return [...current, { product, quantity }];
      });
      setCartOpen(true);
    },
    removeFromCart: (productId) => {
      setCartLines((current) => current.filter((line) => line.product.id !== productId));
    },
    updateQuantity: (productId, quantity) => {
      setCartLines((current) => current
        .map((line) => line.product.id === productId ? { ...line, quantity: Math.max(1, quantity) } : line)
        .filter((line) => line.quantity > 0));
    },
    clearCart: () => setCartLines([]),
    createReceipt: () => {
      const nextReceipt = {
        orderId: `PF-${Date.now().toString().slice(-8)}`,
        total,
        itemCount: cartCount,
        createdAt: new Date().toLocaleString('en-IN')
      };
      setReceipt(nextReceipt);
      setCartLines([]);
      return nextReceipt;
    }
  }), [cartCount, cartLines, cartOpen, checkoutOpen, discount, mobileMenuOpen, receipt, subtotal, total, wishlistIds]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
