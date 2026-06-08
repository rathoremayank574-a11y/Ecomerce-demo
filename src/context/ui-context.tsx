'use client';

import { createContext, ReactNode, useContext, useMemo, useState } from 'react';

interface UIContextValue {
  mobileMenuOpen: boolean;
  openMobileMenu: () => void;
  closeMobileMenu: () => void;
  toggleMobileMenu: () => void;
}

const UIContext = createContext<UIContextValue | null>(null);

export function useUI(): UIContextValue {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error('useUI must be used inside UIProvider.');
  }
  return context;
}

export function UIProvider({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const value = useMemo<UIContextValue>(() => ({
    mobileMenuOpen,
    openMobileMenu: () => setMobileMenuOpen(true),
    closeMobileMenu: () => setMobileMenuOpen(false),
    toggleMobileMenu: () => setMobileMenuOpen((current) => !current)
  }), [mobileMenuOpen]);

  return (
    <UIContext.Provider value={value}>
      {children}
    </UIContext.Provider>
  );
}
