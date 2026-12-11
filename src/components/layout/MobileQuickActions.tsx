'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Layers, Briefcase, Users, Mail } from 'lucide-react';
import type { ContactSettings } from '@/lib/contact';

const BOTTOM_NAV_ROUTES = [
  { label: 'Home', href: '/', icon: Home },
  { label: 'Services', href: '/services', icon: Layers },
  { label: 'Portfolio', href: '/portfolio', icon: Briefcase },
  { label: 'About', href: '/about-us', icon: Users },
  { label: 'Contact', href: '/contact-us', icon: Mail },
] as const;

/**
 * Persistent mobile & tablet bottom navigation bar mirroring the top navbar routes
 * for comfortable one-thumb navigation across small and medium screens.
 */
export function MobileQuickActions({
  initialSettings: _initialSettings,
}: { initialSettings?: ContactSettings } = {}) {
  const pathname = usePathname();

  // Keep the admin workspace unobstructed
  if (pathname?.startsWith('/admin')) return null;

  return (
    <nav
      aria-label="Mobile and tablet bottom navigation"
      className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border-t border-slate-200/80 dark:border-slate-800 shadow-[0_-8px_30px_rgba(15,23,42,0.08)]"
    >
      <div className="mx-auto max-w-2xl px-2 sm:px-4 pt-1.5 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="grid grid-cols-5 items-center gap-1">
          {BOTTOM_NAV_ROUTES.map(({ label, href, icon: Icon }) => {
            const isActive =
              href === '/' ? pathname === '/' : pathname?.startsWith(href);

            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 px-1 transition-all duration-200 ${
                  isActive
                    ? 'bg-[#207BFF]/12 text-[#207BFF] dark:bg-[#4EA5FF]/15 dark:text-[#4EA5FF]'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white active:bg-slate-100 dark:active:bg-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-[10px] sm:text-xs font-bold tracking-tight truncate max-w-full">
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
