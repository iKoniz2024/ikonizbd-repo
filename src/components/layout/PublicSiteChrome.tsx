'use client';

import React from 'react';
import { usePathname } from 'next/navigation';

/**
 * Renders public site chrome (navbar, footer, floating buttons/modals)
 * only outside `/admin` routes so Admin Login and Admin Dashboard use
 * their own dedicated interface.
 */
export function PublicSiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith('/admin')) {
    return null;
  }
  return <>{children}</>;
}
