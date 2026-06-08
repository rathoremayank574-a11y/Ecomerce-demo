import type { Metadata } from 'next';
import { ReactNode } from 'react';
import './globals.css';
import { CartDrawer } from '@/components/cart-drawer';
import { CheckoutModal } from '@/components/checkout-modal';
import { GlobalNavbar } from '@/components/global-navbar';
import { Providers } from '@/components/providers';

export const metadata: Metadata = {
  title: 'Punjab Fashion | Curated Luxury Affiliate Commerce',
  description: 'A high-fashion editorial commerce experience curating premium Punjabi-inspired and global luxury style drops.',
  metadataBase: new URL('https://punjabfashion.local')
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <Providers>
          <GlobalNavbar />
          {children}
          <CartDrawer />
          <CheckoutModal />
        </Providers>
      </body>
    </html>
  );
}
