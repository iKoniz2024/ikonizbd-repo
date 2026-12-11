'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useModal } from '@/lib/context/ModalContext';
import {
  X,
  UploadCloud,
  CheckCircle2,
  ShieldCheck,
  Send,
  Loader2,
} from 'lucide-react';

const SERVICES_LIST = [
  'Color Correction',
  'Simple Retouch',
  'Pro Level Retouching',
  'Ghost Mannequin & Apparel',
  'High End / Extra Level',
  'Jewelry & Luxury Macro',
];

export function QuoteModal({ defaultEmail }: { defaultEmail?: string } = {}) {
  const { isQuoteModalOpen, closeQuoteModal, selectedService } = useModal();
  const [servicesList, setServicesList] = useState<string[]>(SERVICES_LIST);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    company: '',
    service: '',
    imageCount: 'Sample Test / 1-25 Photos',
    turnaroundTime: 'Standard (24-48 Hours)',
    instructions: '',
    driveLink: '',
  });

  const currentService = formData.service || selectedService || servicesList[0] || SERVICES_LIST[0];

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleClose = React.useCallback(() => {
    setSubmitted(false);
    setError('');
    setFormData((prev) => ({ ...prev, service: '' }));
    closeQuoteModal();
  }, [closeQuoteModal]);

  // Dynamically fetch services from database only when user actually opens the modal
  React.useEffect(() => {
    if (!isQuoteModalOpen) return;
    let active = true;
    async function fetchServices() {
      try {
        const res = await fetch('/api/services', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.services) && data.services.length > 0 && active) {
            const dbTitles = data.services
              .filter((s: { isActive?: boolean; title?: string }) => s.isActive !== false && s.title)
              .map((s: { title: string }) => s.title);

            if (dbTitles.length > 0) {
              setServicesList(dbTitles);
            }
          }
        }
      } catch {
        // Fallback to initial SERVICES_LIST
      }
    }
    fetchServices();
    return () => {
      active = false;
    };
  }, [isQuoteModalOpen]);

  // Escape closes the modal and lock background page scroll while open
  useEffect(() => {
    if (!isQuoteModalOpen) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isQuoteModalOpen, handleClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          service: currentService,
          source: 'Custom Quote Modal',
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSubmitted(true);
      } else {
        setError(data.message || 'Something went wrong. Please try again.');
      }
    } catch {
      setError(`Network connection error. Please try again or email ${defaultEmail || 'info@ikoniz.com'}.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isQuoteModalOpen && (
        <motion.div
          key="quote-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
          className="fixed inset-0 z-50 overflow-hidden bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 34, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-2xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
          >
        {/* Header */}
        <div className="shrink-0 bg-gradient-to-r from-slate-950 via-[#0b1f3f] to-slate-950 text-white p-4 sm:p-8 relative border-b border-[#207BFF]/25">
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5 text-white" />
          </button>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#207BFF]/20 border border-[#4EA5FF]/35 text-[#4EA5FF] text-xs font-semibold backdrop-blur-sm mb-3">
            <span>Zero Obligation • Tailored Production Estimate</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Request a Custom Quote & Proposal
          </h2>
          <p className="text-slate-300 text-sm mt-1">
            Tell us about your imagery volume and technical specifications. Get custom pricing and guaranteed turnaround SLAs.
          </p>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-4 sm:p-8">
          {submitted ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#F5F7FA] dark:bg-[#207BFF]/15 text-[#207BFF] dark:text-[#4EA5FF] mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                Request Received Successfully!
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm max-w-md mx-auto">
                Thank you, <strong>{formData.fullName}</strong>. Our technical solutions team is already reviewing your details.
                You will receive your custom proposal and roadmap at <strong>{formData.email}</strong> shortly.
              </p>
              <div className="pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    closeQuoteModal();
                  }}
                  className="px-6 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold text-sm hover:opacity-90 transition-opacity"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 text-xs rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sarah Jenkins"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-[#207BFF] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Business Email *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. sarah@brand.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-[#207BFF] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Phone / WhatsApp (Optional)
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. +1 (555) 000-0000"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-[#207BFF] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Company / Brand Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Zenith Apparel Studio"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-[#207BFF] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Primary Service
                  </label>
                  <select
                    value={currentService}
                    onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-[#207BFF] outline-none"
                  >
                    {servicesList.map((srv) => (
                      <option key={srv} value={srv}>
                        {srv}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Photo Volume / Batch
                  </label>
                  <select
                    value={formData.imageCount}
                    onChange={(e) => setFormData({ ...formData, imageCount: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-[#207BFF] outline-none"
                  >
                    <option value="Sample Test / 1-25 Photos">Sample Test / 1 - 25 Photos</option>
                    <option value="26 - 100 Photos">26 - 100 Photos</option>
                    <option value="100+ Commercial Batch">100+ Commercial Batch</option>
                    <option value="Dedicated Studio Retainer">Dedicated Studio Retainer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Turnaround Time
                  </label>
                  <select
                    value={formData.turnaroundTime}
                    onChange={(e) => setFormData({ ...formData, turnaroundTime: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-[#207BFF] outline-none"
                  >
                    <option value="Rush (12-24 Hours)">Rush (12-24 Hours)</option>
                    <option value="Standard (24-48 Hours)">Standard (24-48 Hours)</option>
                    <option value="Batch (3-5 Days)">Batch (3-5 Days)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Raw Assets / Sample Links (Google Drive, WeTransfer, Dropbox)
                </label>
                <div className="relative">
                  <input
                    type="url"
                    placeholder="https://drive.google.com/... or WeTransfer link"
                    value={formData.driveLink}
                    onChange={(e) => setFormData({ ...formData, driveLink: e.target.value })}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-[#207BFF] outline-none"
                  />
                  <UploadCloud className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Retouching Instructions & Notes
                </label>
                <textarea
                  rows={3}
                  placeholder="Specify skin texture, background color, clipping path, color grading notes..."
                  value={formData.instructions}
                  onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-[#207BFF] outline-none"
                />
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-[#207BFF] dark:text-[#4EA5FF] shrink-0" />
                  <span>Strict NDA & enterprise data security.</span>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-[#207BFF] to-[#4EA5FF] text-white font-bold hover:from-[#4EA5FF] hover:to-[#207BFF] disabled:opacity-70 text-sm shadow-lg shadow-[#207BFF]/25 transition-all cursor-pointer hover:scale-105"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Submit Project Request</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
          </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
