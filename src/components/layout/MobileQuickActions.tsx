'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Phone, MessageCircle, FileText } from 'lucide-react';
import { useModal } from '@/lib/context/ModalContext';
import type { ContactSettings } from '@/lib/contact';

/**
 * Persistent mobile action bar — one tap to call, chat on WhatsApp,
 * or open the quote/order form (works for local & international clients).
 */
export function MobileQuickActions({ initialSettings }: { initialSettings?: ContactSettings } = {}) {
  const { openQuoteModal } = useModal();
  const pathname = usePathname();
  const phone = initialSettings?.primaryPhone ?? '+8801720547987';
  const phoneHref = phone.replace(/[^\d+]/g, '');
  const whatsappChannel = (initialSettings?.channels || [])
    .filter((channel) => channel.type === 'whatsapp' && channel.isActive)
    .sort((a, b) => a.order - b.order)[0];
  const whatsappNumber = (initialSettings?.primaryWhatsapp ?? whatsappChannel?.value ?? '').replace(/\D/g, '');
  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hi ${initialSettings?.companyName || 'Ikoniz'}, I would like to ask about your services.`)}`
    : '';
  const phoneEnabled = Boolean(phoneHref);
  const actionCount = 1 + Number(phoneEnabled) + Number(Boolean(whatsappHref));

  // Keep the admin workspace unobstructed
  if (pathname?.startsWith('/admin')) return null;

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-40 lg:hidden">
      <div className={`mx-3 mb-3 rounded-2xl bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-[0_10px_40px_rgba(15,23,42,0.18)] grid ${actionCount === 3 ? 'grid-cols-3' : 'grid-cols-2'} overflow-hidden animate-rise-in`}>
        {phoneEnabled && (
          <a
            href={`tel:${phoneHref}`}
            className="flex flex-col items-center justify-center gap-0.5 py-2.5 text-slate-700 dark:text-slate-200 active:bg-slate-100 dark:active:bg-slate-900 transition-colors"
            aria-label="Call the studio"
          >
            <Phone className="w-4 h-4 text-[#207BFF] dark:text-[#4EA5FF]" />
            <span className="text-[10px] font-bold tracking-wider">Call</span>
          </a>
        )}

        {whatsappHref && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-0.5 py-2.5 text-slate-700 dark:text-slate-200 active:bg-slate-100 dark:active:bg-slate-900 transition-colors border-x border-slate-200/80 dark:border-slate-800"
            aria-label="Chat on WhatsApp"
          >
            <MessageCircle className="w-4 h-4 text-emerald-600" />
            <span className="text-[10px] font-bold tracking-wider">WhatsApp</span>
          </a>
        )}

        <button
          type="button"
          onClick={() => openQuoteModal()}
          className="flex flex-col items-center justify-center gap-0.5 py-2.5 bg-gradient-to-r from-[#207BFF] to-[#4EA5FF] text-white active:opacity-90 transition-opacity cursor-pointer"
          aria-label="Request a quote"
        >
          <FileText className="w-4 h-4" />
          <span className="text-[10px] font-bold tracking-wider">Get Quote</span>
        </button>
      </div>
    </div>
  );
}
