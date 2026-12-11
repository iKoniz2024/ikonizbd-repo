'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  ChevronUp,
  Phone,
  MapPin,
  Clock,
  Sparkles
} from 'lucide-react';
import { SocialIcon } from '@/components/ui/SocialIcons';
import type { ContactSettings } from '@/lib/contact';
import type { SerializedService } from '@/lib/cms';

const EMPTY_CONTACT_SETTINGS: ContactSettings = {
  companyName: '',
  tagline: '',
  shortDescription: '',
  pageTitle: '',
  pageBadge: '',
  pageDescription: '',
  primaryEmail: '',
  primaryPhone: '',
  primaryWhatsapp: '',
  businessHours: '',
  companyLogo: '',
  favicon: '/favicon.svg',
  address: '',
  city: '',
  country: '',
  mapLink: '',
  channels: [],
  offices: [],
  socialLinks: [],
};

export function FooterContent({
  settings,
  galleryImages,
}: {
  settings: ContactSettings;
  initialServices?: SerializedService[];
  showGetInTouch?: boolean;
  galleryImages?: string[];
}) {
  const displayGalleryImages =
    galleryImages && galleryImages.length > 0 ? galleryImages.slice(0, 6) : [];
  const activeSocials = (settings.socialLinks || [])
    .filter((s) => s.isActive !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const activeOffices = (settings.offices || [])
    .filter((office) => office.isActive !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const phoneHref = settings.primaryPhone.replace(/[^\d+]/g, '');

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="w-full select-none flex flex-col justify-between flex-grow">
      {/* =========================================================================
          MAIN FOOTER: Matches Navbar Surface & Theme
         ========================================================================= */}
      <div className="w-full bg-[#F5F7FA] dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-t border-slate-200/80 dark:border-slate-800/80 pt-16 pb-14 flex-grow flex flex-col justify-center">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-10 lg:px-12 w-full">

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-14 items-start">

            {/* ----------------- COLUMN 1 (Span 4): Logo, Mission Statement & Socials ----------------- */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-4 space-y-5"
            >

              <Link href="/" className="inline-flex items-center gap-3 group">
                <div className={`w-10 h-10 rounded-xl ${settings.companyLogo ? 'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800' : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'} flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform overflow-hidden`}>
                  {settings.companyLogo ? (
                    <Image
                      src={settings.companyLogo}
                      alt={`${settings.companyName} logo`}
                      width={40}
                      height={40}
                      loading="eager"
                      unoptimized={settings.companyLogo.startsWith('data:') || settings.companyLogo.endsWith('.svg')}
                      className="w-full h-full object-contain p-1"
                    />
                  ) : (
                    <Sparkles className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <div className="text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5 leading-none">
                    <span>{settings.companyName}</span>
                  </div>
                </div>
              </Link>

              <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm font-normal">
                {settings.shortDescription}
              </p>

              <div className="flex items-center gap-3 pt-2">
                {activeSocials.map((soc) => (
                  <a
                    key={soc.id}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-full bg-white dark:bg-white/10 border border-slate-200/80 dark:border-transparent hover:border-transparent hover:bg-gradient-to-r hover:from-[#207BFF] hover:to-[#4EA5FF] text-slate-700 dark:text-slate-300 hover:text-white flex items-center justify-center transition-all duration-200 shadow-xs hover:scale-110"
                    title={soc.platform}
                    aria-label={soc.platform}
                  >
                    <SocialIcon platform={soc.icon || soc.platform} className="w-3.5 h-3.5" />
                  </a>
                ))}
              </div>

            </motion.div>

            {/* ----------------- COLUMN 2 (Span 4): Official info ----------------- */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-4 space-y-4"
            >
              <div className="space-y-1">
                <h4 className="text-sm font-black tracking-wider text-slate-900 dark:text-white">
                  Official info:
                </h4>
                <div className="w-8 h-0.5 bg-[#207BFF] dark:bg-[#4EA5FF] rounded-full" />
              </div>

              <div className="space-y-3.5 text-xs sm:text-[13px] text-slate-700 dark:text-slate-300">

                {activeOffices.map((office) => (
                  <div key={office.id} className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#207BFF] dark:text-[#4EA5FF] shrink-0 mt-0.5" />
                    <div className="leading-snug">
                      <strong className="text-slate-900 dark:text-white block font-semibold">{office.title}</strong>
                      <span className="text-slate-600 dark:text-slate-400 block">{office.address}</span>
                      {office.phone && <a href={`tel:${office.phone.replace(/[^\d+]/g, '')}`} className="text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white block transition-colors">{office.phone}</a>}
                      {office.email && <a href={`mailto:${office.email}`} className="text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white block transition-colors">{office.email}</a>}
                      {office.businessHours && <span className="text-slate-600 dark:text-slate-400 block">{office.businessHours}</span>}
                    </div>
                  </div>
                ))}

                {settings.primaryPhone && (
                  <div className="flex items-start gap-2.5">
                    <Phone className="w-4 h-4 text-[#207BFF] dark:text-[#4EA5FF] shrink-0 mt-0.5" />
                    <a href={`tel:${phoneHref}`} className="text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white transition-colors">
                      {settings.primaryPhone}
                    </a>
                  </div>
                )}

                {settings.primaryEmail && (
                  <div className="flex items-start gap-2.5">
                    <span className="w-4 h-4 text-[#207BFF] dark:text-[#4EA5FF] shrink-0 mt-0.5">@</span>
                    <a href={`mailto:${settings.primaryEmail}`} className="text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white transition-colors">
                      {settings.primaryEmail}
                    </a>
                  </div>
                )}

                {settings.businessHours && (
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-[#207BFF] dark:text-[#4EA5FF] shrink-0 mt-0.5" />
                    <div className="leading-snug">
                      <strong className="text-slate-900 dark:text-white block font-semibold">Open Hours:</strong>
                      <span className="text-slate-600 dark:text-slate-400">{settings.businessHours}</span>
                    </div>
                  </div>
                )}

              </div>
            </motion.div>

            {/* ----------------- COLUMN 3 (Span 4): Gallery 6-Image Grid ----------------- */}
            {displayGalleryImages.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{ duration: 0.6, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-4 space-y-4"
              >
                <div className="space-y-1">
                  <h4 className="text-sm font-black tracking-wider text-slate-900 dark:text-white">
                    Gallery
                  </h4>
                  <div className="w-8 h-0.5 bg-[#207BFF] dark:bg-[#4EA5FF] rounded-full" />
                </div>

                {/* 6-Photo Grid (3 columns x 2 rows) */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {displayGalleryImages.map((imgSrc, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: false, amount: 0.15 }}
                      transition={{ duration: 0.45, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                      className="group relative aspect-square rounded-lg overflow-hidden bg-white dark:bg-slate-800 shadow-sm border border-slate-200/80 dark:border-white/10 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#4EA5FF]/70 hover:shadow-md"
                    >
                      <Image
                        src={imgSrc}
                        alt={`Ikoniz Gallery photo ${idx + 1}`}
                        fill
                        loading="eager"
                        sizes="100px"
                        unoptimized={imgSrc.startsWith('/api/media') || imgSrc.startsWith('http') || imgSrc.startsWith('data:')}
                        className="object-cover object-center group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-[#207BFF]/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

          </div>

        </div>
      </div>

      {/* =========================================================================
          BOTTOM SECTION: Clean Copyright Bar
         ========================================================================= */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full bg-white/80 dark:bg-slate-900/50 text-slate-600 dark:text-slate-400 pt-6 pb-20 lg:pb-6 border-t border-slate-200/80 dark:border-slate-800/80"
      >
        <div className="max-w-7xl mx-auto px-3.5 sm:px-10 lg:px-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-normal">
          <div className="text-center sm:text-left text-slate-600 dark:text-slate-400">
            &copy; {new Date().getFullYear()} {settings.companyName}. All rights reserved.
          </div>
          <div className="flex items-center gap-6 text-slate-600 dark:text-slate-400">
            <Link href="/privacy" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Terms of Service
            </Link>
            {/* <button
              onClick={scrollToTop}
              type="button"
              className="w-8 h-8 rounded-full bg-slate-900 hover:bg-[#207BFF] dark:bg-white/10 dark:hover:bg-[#207BFF] text-white flex items-center justify-center transition-colors cursor-pointer shadow-sm ml-2"
              title="Back to Top"
              aria-label="Back to top"
            >
              <ChevronUp className="w-4 h-4" />
            </button> */}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

interface FooterProps {
  initialSettings?: ContactSettings;
  initialServices?: SerializedService[];
  galleryImages?: string[];
}

export function Footer({ initialSettings, initialServices, galleryImages }: FooterProps = {}) {
  const [fetchedSettings, setFetchedSettings] = useState<ContactSettings>(EMPTY_CONTACT_SETTINGS);
  const settings = initialSettings || fetchedSettings;

  useEffect(() => {
    if (initialSettings) return;

    let isMounted = true;
    fetch('/api/contact-settings', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data.success && data.settings) {
          setFetchedSettings(data.settings);
        }
      })
      .catch(() => { });

    return () => {
      isMounted = false;
    };
  }, [initialSettings]);

  return (
    <footer className="relative z-10 w-full overflow-x-clip select-none bg-[#F5F7FA] dark:bg-slate-950">
      <FooterContent settings={settings} initialServices={initialServices} galleryImages={galleryImages} />
    </footer>
  );
}
