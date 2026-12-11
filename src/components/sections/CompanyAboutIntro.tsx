'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Award, MessageCircle, Play, ShieldCheck } from 'lucide-react';
import { Tilt } from '@/components/motion/Tilt';
import { Magnet } from '@/components/motion/Magnet';
import { ParallaxLayer } from '@/components/motion/Parallax';
import type { AboutSettings } from '@/lib/about';
import type { ContactSettings } from '@/lib/contact';
import type { PageGalleryImage } from '@/lib/page-galleries';

const EASE = [0.22, 1, 0.36, 1] as const;
const VIEWPORT = { once: false, amount: 0.15 } as const;

function renderHighlightedTitle(title: string) {
  const words = title.trim().split(/\s+/);
  if (words.length < 4) {
    return title;
  }
  const start = 1;
  const end = Math.min(words.length - 1, 3);
  return (
    <>
      <span>{words.slice(0, start).join(' ')} </span>
      <span className="bg-gradient-to-r from-[#207BFF] to-[#4EA5FF] bg-clip-text text-transparent dark:from-[#4EA5FF] dark:to-[#207BFF]">
        {words.slice(start, end).join(' ')}
      </span>{' '}
      <span>{words.slice(end).join(' ')}</span>
    </>
  );
}

export function CompanyAboutIntro({
  settings,
  contactSettings,
  aboutImage,
  aboutGallery = [],
}: {
  settings: AboutSettings;
  contactSettings: ContactSettings;
  aboutImage?: PageGalleryImage;
  aboutGallery?: PageGalleryImage[];
}) {
  const selectedGalleryImage = aboutImage ?? aboutGallery[0] ?? null;

  const imageUrl =
    selectedGalleryImage?.url ||
    settings.story.image?.trim() ||
    settings.hero.image?.trim() ||
    '';

  const imageAlt =
    selectedGalleryImage?.title ||
    settings.story.title?.trim() ||
    contactSettings.companyName;

  const headingText = settings.story.title?.trim() || settings.hero.title?.trim() || '';
  const paragraphs =
    settings.story.content?.length > 0
      ? settings.story.content.slice(0, 2)
      : settings.hero.description
        ? [settings.hero.description]
        : [];

  const highlights = (settings.values?.items || []).slice(0, 2);
  const whatsappNumber = contactSettings.primaryWhatsapp?.trim() || '';
  const phoneNumber = contactSettings.primaryPhone?.trim() || '';
  const displayNumber = whatsappNumber || phoneNumber;
  const numericPhone = displayNumber.replace(/[^\d]/g, '');
  const contactHref = whatsappNumber
    ? `https://wa.me/${numericPhone}`
    : `tel:${displayNumber.replace(/[^\d+]/g, '')}`;

  const ctaLabel = settings.cta?.btnText?.trim() || 'Contact Us!';

  return (
    <section
      aria-label="About our company"
      className="relative overflow-x-clip bg-white py-20 dark:bg-slate-950 sm:py-24"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-8 sm:gap-12 px-3.5 sm:px-10 lg:grid-cols-12 lg:gap-16 lg:px-12">
        {/* Left Medium-Sized Vertically Centered Image Column */}
        <motion.div
          initial={{ opacity: 0, x: -32 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.75, ease: EASE }}
          className="relative mx-auto flex w-full max-w-[380px] items-center justify-center lg:col-span-5 lg:max-w-[400px]"
        >
          {/* Decorative Dot Grid Behind Top-Right Corner */}
          <ParallaxLayer
            yRange={[-160, 160]}
            xRange={[-85, 85]}
            className="pointer-events-none absolute -top-6 right-0 h-36 w-40 opacity-35 dark:opacity-20 sm:-top-8 sm:-right-5 sm:h-40 sm:w-44"
          >
            <div
              aria-hidden="true"
              style={{
                backgroundImage: 'radial-gradient(#207BFF 1.5px, transparent 1.5px)',
                backgroundSize: '14px 14px',
              }}
              className="h-full w-full"
            />
          </ParallaxLayer>

          <ParallaxLayer yRange={[130, -130]} xRange={[-55, 55]} scaleRange={[0.9, 1.08]} className="relative aspect-square w-full">
          <div className="relative aspect-square w-full">
            <Tilt maxTilt={7} scale={1.015} className="h-full w-full rounded-3xl">
              <div className="group relative h-full w-full overflow-hidden rounded-3xl bg-slate-100 shadow-[0_22px_55px_-15px_rgba(15,23,42,0.22)] ring-1 ring-slate-900/5 dark:bg-slate-900 dark:ring-white/10">
                {imageUrl && (
                  <Image
                    src={imageUrl}
                    alt={imageAlt}
                    fill
                    loading="eager"
                    sizes="(max-width: 1024px) 85vw, 380px"
                    unoptimized={imageUrl.startsWith('/api/media')}
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  />
                )}
              </div>
            </Tilt>

            {/* Animated Living Play / About Link Button: Half Inside, Half Outside Right Edge on sm+ */}
            <div className="absolute bottom-6 right-3 z-20 sm:bottom-10 sm:right-0 sm:translate-x-1/2">
              <div className="relative flex items-center justify-center">
                {/* Expanding Small-to-Big Glowing Circle Balls */}
                <motion.span
                  aria-hidden="true"
                  animate={{
                    scale: [0.55, 1.85, 2.25],
                    opacity: [0.85, 0.45, 0],
                  }}
                  transition={{
                    duration: 2.2,
                    repeat: Infinity,
                    times: [0, 0.72, 1],
                    ease: 'easeOut',
                  }}
                  className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-br from-[#207BFF]/75 to-[#4EA5FF]/75 blur-[3px] shadow-[0_0_28px_rgba(32,123,255,0.75)]"
                />
                <motion.span
                  aria-hidden="true"
                  animate={{
                    scale: [0.55, 1.85, 2.25],
                    opacity: [0.75, 0.4, 0],
                  }}
                  transition={{
                    duration: 2.2,
                    repeat: Infinity,
                    delay: 1.1,
                    times: [0, 0.72, 1],
                    ease: 'easeOut',
                  }}
                  className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-br from-[#4EA5FF]/70 to-[#207BFF]/70 blur-[3px] shadow-[0_0_24px_rgba(78,165,255,0.75)]"
                />

                {/* Subtle Burst Sparkle Balls */}
                {[0, 60, 120, 180, 240, 300].map((deg, idx) => {
                  const rad = (deg * Math.PI) / 180;
                  const burstX = Math.round(Math.cos(rad) * 34);
                  const burstY = Math.round(Math.sin(rad) * 34);
                  return (
                    <motion.span
                      key={deg}
                      aria-hidden="true"
                      animate={{
                        x: [0, burstX * 0.7, burstX],
                        y: [0, burstY * 0.7, burstY],
                        scale: [0.3, 1.15, 0],
                        opacity: [0, 0.95, 0],
                      }}
                      transition={{
                        duration: 2.2,
                        repeat: Infinity,
                        delay: idx % 2 === 0 ? 0.55 : 1.65,
                        ease: 'easeOut',
                      }}
                      className="pointer-events-none absolute h-2 w-2 rounded-full bg-[#4EA5FF] shadow-[0_0_10px_rgba(78,165,255,0.95)]"
                    />
                  );
                })}

                <motion.div
                  animate={{ scale: [1, 1.08, 1], y: [0, -3, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  whileHover={{ scale: 1.14 }}
                  whileTap={{ scale: 0.94 }}
                >
                  <Link
                    href="/about-us"
                    aria-label={`Learn more about ${contactSettings.companyName}`}
                    className="relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#207BFF] to-[#4EA5FF] text-white shadow-[0_0_26px_rgba(32,123,255,0.6)] ring-4 ring-white/90 dark:ring-slate-950/90 sm:h-14 sm:w-14"
                  >
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </Link>
                </motion.div>
              </div>
            </div>
          </div>
          </ParallaxLayer>
        </motion.div>

        {/* Right Content Column */}
        <ParallaxLayer yRange={[-115, 115]} xRange={[60, -60]} className="lg:col-span-7">
        <div>
          {/* Highlighted Heading */}
          {headingText && (
            <motion.h2
              initial={{ opacity: 0, x: 28 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.7, ease: EASE, delay: 0.12 }}
              className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-[42px] lg:leading-[1.15]"
            >
              {renderHighlightedTitle(headingText)}
            </motion.h2>
          )}

          {/* Description with Left Accent Line */}
          {paragraphs.length > 0 && (
            <motion.div
              initial={{ opacity: 0, x: 28 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.7, ease: EASE, delay: 0.2 }}
              className="mt-6 space-y-3 border-l-2 border-[#207BFF] pl-5 text-sm leading-relaxed text-slate-600 dark:border-[#4EA5FF] dark:text-slate-300 sm:text-base"
            >
              {paragraphs.map((paragraph, idx) => (
                <p key={`${idx}-${paragraph.slice(0, 24)}`}>{paragraph}</p>
              ))}
            </motion.div>
          )}

          {/* Two Feature Highlights */}
          {highlights.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.7, ease: EASE, delay: 0.28 }}
              className="mt-8 grid gap-6 border-y border-slate-200/80 py-5 dark:border-slate-800 sm:grid-cols-2"
            >
              {highlights.map((item, idx) => {
                const Icon = idx === 0 ? ShieldCheck : Award;
                return (
                  <div key={item.id || item.title} className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5F7FA] text-[#207BFF] dark:bg-[#207BFF]/15 dark:text-[#4EA5FF]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}

          {/* Contact & WhatsApp Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.7, ease: EASE, delay: 0.35 }}
            className="mt-8 flex flex-wrap items-center gap-6"
          >
            <Magnet strength={0.28}>
              <Link
                href="/contact-us"
                className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#207BFF] to-[#4EA5FF] px-7 py-3.5 text-xs font-bold text-white shadow-[0_12px_28px_rgba(32,123,255,0.3)] transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_14px_32px_rgba(32,123,255,0.45)] active:scale-[0.98] sm:text-sm"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Magnet>

            {displayNumber && (
              <a
                href={contactHref}
                target={whatsappNumber ? '_blank' : undefined}
                rel={whatsappNumber ? 'noopener noreferrer' : undefined}
                className="group flex items-center gap-3.5"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-[#207BFF] shadow-xs transition-colors group-hover:border-[#4EA5FF] group-hover:bg-[#F5F7FA] dark:border-slate-800 dark:bg-slate-900 dark:text-[#4EA5FF]">
                  <MessageCircle className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {whatsappNumber ? 'Chat on WhatsApp' : 'Call Us Directly'}
                  </p>
                  <p className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-base">
                    {displayNumber}
                  </p>
                </div>
              </a>
            )}
          </motion.div>
        </div>
        </ParallaxLayer>
      </div>
    </section>
  );
}
