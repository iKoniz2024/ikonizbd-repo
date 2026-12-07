'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useModal } from '@/lib/context/ModalContext';
import type { ContactSettings } from '@/lib/contact';

interface GetInTouchPreFooterProps {
  settings?: ContactSettings;
  title?: string;
  subtitle?: string;
}

export function GetInTouchPreFooter({
  settings: _settings,
  title = 'Looking for the Best Digital & Creative Solutions?',
  subtitle = 'From creative production and visual branding to full-service digital solutions, we will help you scale your business.',
}: GetInTouchPreFooterProps) {
  const { openQuoteModal } = useModal();

  return (
    <div className="w-full relative z-20 overflow-hidden select-none">
      {/* Scroll-triggered entrance: Hidden initially, floats up when reaching footer */}
      <motion.div
        initial={{ opacity: 0, y: 70, scale: 0.98 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: false, amount: 0.25 }}
        transition={{
          duration: 0.75,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="w-full relative bg-gradient-to-r from-[#060c1a] via-[#0c1d3d] to-[#060c1a] text-white border-y border-[#207BFF]/20 shadow-2xl py-9 sm:py-11 lg:py-13"
      >
        {/* Subtle geometric angular facets / decorative lighting matching reference */}
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 relative z-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8">
            
            {/* Left Content: Title + Subtitle */}
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight">
                {title}
              </h2>
              <p className="text-xs sm:text-sm lg:text-[15px] text-slate-300/85 mt-2 max-w-2xl font-normal leading-relaxed">
                {subtitle}
              </p>
            </div>

            {/* Right Action: Pill Button matching the user's reference image */}
            <div className="shrink-0 flex items-center justify-center">
              <button
                type="button"
                onClick={() => openQuoteModal()}
                className="inline-flex items-center justify-center px-9 sm:px-11 py-3.5 sm:py-4 rounded-full bg-gradient-to-r from-[#207BFF] to-[#4EA5FF] hover:from-[#4EA5FF] hover:to-[#207BFF] text-white font-bold text-sm sm:text-base tracking-wide shadow-[0_10px_30px_-5px_rgba(32,123,255,0.55)] hover:shadow-[0_15px_35px_-5px_rgba(78,165,255,0.75)] hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
              >
                Get a quote
              </button>
            </div>

          </div>
        </div>
      </motion.div>
    </div>
  );
}
