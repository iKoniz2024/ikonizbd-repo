'use client';

import React, { useState, useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useModal } from '@/lib/context/ModalContext';
import type { ContactSettings } from '@/lib/contact';
import { NavbarSearchBox } from '@/components/layout/NavbarSearchBox';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sun,
  Moon,
  Menu,
  X,
  Sparkles,
  PhoneCall,
  User,
} from 'lucide-react';

const NAV_LINKS = [
  { name: 'Home', href: '/' },
  { name: 'Services & Pricing', href: '/services' },
  { name: 'Portfolio', href: '/portfolio' },
  { name: 'About Us', href: '/about-us' },
  { name: 'Contact Us', href: '/contact-us' },
];

const STICKY_SHOW_THRESHOLD = 260;
const STICKY_HIDE_THRESHOLD = 200;

export function Header({ initialSettings }: { initialSettings?: ContactSettings } = {}) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { openQuoteModal } = useModal();
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const [showSticky, setShowSticky] = useState(false);
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const [navFromPath, setNavFromPath] = useState<string | null>(null);
  const isMobileMenuOpen = mobileMenuPath === pathname;
  const isNavigating = navFromPath !== null && navFromPath === pathname;

  const companyName = initialSettings?.companyName || 'Ikoniz Limited';
  const companyLogo = initialSettings?.companyLogo || '';
  const primaryPhone = initialSettings?.primaryPhone ?? '+880 1720-547987';
  const phoneHref = primaryPhone.replace(/[^\d+]/g, '');

  useEffect(() => {
    let ticking = false;
    const updateScrollState = () => {
      const y = window.scrollY;
      setShowSticky((prev) => {
        if (!prev && y >= STICKY_SHOW_THRESHOLD) return true;
        if (prev && y < STICKY_HIDE_THRESHOLD) return false;
        return prev;
      });
      ticking = false;
    };

    updateScrollState();
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollState);
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (href: string) => {
    setMobileMenuPath(null);
    if (pathname !== href) {
      setNavFromPath(pathname);
    }
  };

  const renderNavbarInner = (variant: 'primary' | 'sticky') => (
    <>
      {isNavigating && (
        <div
          className="absolute top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-[#207BFF] via-[#4EA5FF] to-[#207BFF] shadow-[0_0_10px_rgba(78,165,255,0.85)] animate-pulse z-50 pointer-events-none"
          aria-hidden="true"
        />
      )}

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          {/* Left: Clean Minimal Brand */}
          <Link href="/" className="flex items-center gap-2.5 group min-w-0 shrink-0">
            {companyLogo ? (
              <div className="w-9 h-9 rounded-full bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 flex items-center justify-center shadow-xs overflow-hidden shrink-0 group-hover:scale-105 transition-transform">
                <Image
                  src={companyLogo}
                  alt={`${companyName} logo`}
                  width={36}
                  height={36}
                  priority
                  loading="eager"
                  unoptimized={companyLogo.startsWith('data:') || companyLogo.endsWith('.svg')}
                  className="w-full h-full object-contain p-1"
                />
              </div>
            ) : (
              <div className="w-9 h-9 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center shadow-xs shrink-0 group-hover:scale-105 transition-transform">
                <Sparkles className="w-4 h-4" />
              </div>
            )}
            <span className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
              {companyName}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-0.5 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-1.5 border border-slate-200/80 dark:border-slate-800 shadow-sm relative"
          >
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  prefetch={true}
                  onClick={() => handleNavClick(link.href)}
                  className={`relative px-2.5 xl:px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-semibold transition-colors duration-200 whitespace-nowrap ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:text-[#207BFF] dark:hover:text-[#4EA5FF]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`${variant}-navActivePill`}
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#207BFF] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{link.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Search Box, Circular Icon Pills & Pill CTA */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <NavbarSearchBox
              isActiveInstance={
                (variant === 'sticky' && showSticky) || (variant === 'primary' && !showSticky)
              }
              className="hidden lg:block w-32 xl:w-48 2xl:w-52"
            />

            {primaryPhone && (
              <a
                href={`tel:${phoneHref}`}
                title={`Call ${primaryPhone}`}
                aria-label={`Call ${primaryPhone}`}
                className="hidden xl:flex w-10 h-10 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-xs items-center justify-center text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600 transition-colors"
              >
                <PhoneCall className="w-4 h-4" />
              </a>
            )}

            {mounted && (
              <button
                type="button"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="w-10 h-10 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-center text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600 transition-colors"
                aria-label="Toggle Theme"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>
            )}

            <Link
              href="/admin"
              className="w-10 h-10 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-center text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600 transition-colors"
              title="Admin Panel"
              aria-label="Admin Panel"
            >
              <User className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={() => openQuoteModal()}
              className="inline-flex items-center justify-center px-4 lg:px-5 py-2.5 rounded-full bg-[#207BFF] hover:bg-[#4EA5FF] text-white text-xs lg:text-sm font-bold shadow-sm shadow-[#207BFF]/25 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <span>Get a Quote</span>
            </button>
          </div>

          {/* Mobile & Tablet Controls */}
          <div className="flex items-center gap-2 lg:hidden shrink-0">
            <button
              type="button"
              onClick={() => openQuoteModal()}
              className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 rounded-full bg-[#207BFF] hover:bg-[#4EA5FF] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Get a Quote</span>
            </button>
            {mounted && (
              <button
                type="button"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="w-9 h-9 rounded-full bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-center text-slate-700 dark:text-slate-200"
                aria-label="Toggle Theme"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>
            )}
            <Link
              href="/admin"
              className="w-9 h-9 rounded-full bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-center text-slate-700 dark:text-slate-200"
              title="Admin Panel"
              aria-label="Admin Panel"
            >
              <User className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuPath(isMobileMenuOpen ? null : pathname)}
              className="w-9 h-9 rounded-full bg-[#207BFF] text-white shadow-xs flex items-center justify-center"
              aria-label={isMobileMenuOpen ? 'Close Mobile Menu' : 'Open Mobile Menu'}
            >
              {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            key={`mobile-menu-${variant}`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden mt-2 mx-4 overflow-hidden rounded-3xl bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 shadow-xl"
          >
            <div className="px-4 pt-3 pb-5 space-y-1.5">
              <div className="pb-2">
                <NavbarSearchBox
                  onNavigate={() => setMobileMenuPath(null)}
                  className="w-full"
                />
              </div>
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  prefetch={true}
                  onClick={() => handleNavClick(link.href)}
                  className={`block px-4 py-2.5 rounded-full text-sm font-semibold transition-colors duration-200 ${
                    pathname === link.href
                      ? 'bg-[#207BFF] text-white'
                      : 'text-slate-800 dark:text-slate-200 hover:bg-[#F5F7FA] dark:hover:bg-slate-900'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-900 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuPath(null);
                    openQuoteModal();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-[#207BFF] hover:bg-[#4EA5FF] text-white font-bold text-sm shadow-sm"
                >
                  <span>Get a Quote</span>
                </button>
                {primaryPhone && (
                  <a
                    href={`tel:${phoneHref}`}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                  >
                    <PhoneCall className="w-4 h-4" />
                    <span>Call Us: {primaryPhone}</span>
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );

  return (
    <>
      {/* Primary Navbar: visible at top of page, scrolls naturally out of view */}
      <header className="absolute top-0 left-0 right-0 z-40 py-3.5">
        {renderNavbarInner('primary')}
      </header>

      {/* Secondary Sticky Navbar: identical design sliding down smoothly after scrolling */}
      <AnimatePresence>
        {showSticky && (
          <motion.header
            key="sticky-navbar"
            initial={{ y: '-100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '-100%', opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-0 left-0 right-0 z-40 bg-[#F5F7FA]/85 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-800/60 shadow-sm py-3.5"
          >
            {renderNavbarInner('sticky')}
          </motion.header>
        )}
      </AnimatePresence>
    </>
  );
}
