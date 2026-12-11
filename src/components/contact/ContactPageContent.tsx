'use client';

import React, { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Headphones,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
} from 'lucide-react';
import { SocialIcon } from '@/components/ui/SocialIcons';
import { SplitText } from '@/components/motion/SplitText';
import { InView } from '@/components/motion/InView';
import { Magnet } from '@/components/motion/Magnet';
import { ParallaxLayer } from '@/components/motion/Parallax';
import type { ContactSettings } from '@/lib/contact';
import type { PageGalleryImage } from '@/lib/page-galleries';

const EASE = [0.32, 0.72, 0, 1] as const;
const VIEWPORT = { once: false, amount: 0.12 } as const;

interface ServiceOption {
  id: string;
  title: string;
}

interface FormValues {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

type FieldErrors = Partial<Record<keyof FormValues, string>>;

export function ContactPageContent({
  settings,
  services = [],
}: {
  settings: ContactSettings;
  galleryImages?: PageGalleryImage[];
  services?: ServiceOption[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 50]);

  // Dynamic CMS contact channels, offices & socials
  const channels = settings.channels
    .filter((channel) => channel.isActive)
    .sort((a, b) => a.order - b.order);
  const offices = settings.offices
    .filter((office) => office.isActive)
    .sort((a, b) => a.order - b.order);
  const socials = settings.socialLinks
    .filter((social) => social.isActive)
    .sort((a, b) => a.order - b.order);

  const emailChannels = channels.filter((c) => c.type === 'email');
  const phoneChannels = channels.filter((c) => c.type === 'phone' || c.type === 'whatsapp');

  const primaryEmailIsListed = emailChannels.some((c) => c.value === settings.primaryEmail);
  const primaryPhoneIsListed = phoneChannels.some((c) => c.value === settings.primaryPhone);
  const primaryWhatsappIsListed = channels.some(
    (c) => c.type === 'whatsapp' && c.value === settings.primaryWhatsapp
  );
  const companyAddressIsListed = offices.some(
    (office) => office.address.trim().toLowerCase() === settings.address.trim().toLowerCase()
  );

  const getChannelHref = (type: 'email' | 'phone' | 'whatsapp', value: string) => {
    if (type === 'email') return `mailto:${value}`;
    if (type === 'whatsapp') return `https://wa.me/${value.replace(/\D/g, '')}`;
    return `tel:${value.replace(/[^\d+]/g, '')}`;
  };

  // Contact form state & validation (integrates with POST /api/contact)
  const [form, setForm] = useState<FormValues>({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState<string>('');

  const serviceOptions = Array.from(
    new Set(services.map((s) => s.title).filter(Boolean))
  );

  const studioHighlights = [
    settings.businessHours
      ? { icon: Clock, text: settings.businessHours }
      : null,
    settings.tagline
      ? { icon: Headphones, text: settings.tagline }
      : null,
    settings.shortDescription
      ? { icon: MessageSquare, text: settings.shortDescription }
      : null,
  ].filter((item): item is { icon: typeof Clock; text: string } => Boolean(item));

  const hasEmails =
    emailChannels.length > 0 || Boolean(settings.primaryEmail && !primaryEmailIsListed);
  const hasPhones =
    phoneChannels.length > 0 ||
    Boolean(settings.primaryPhone && !primaryPhoneIsListed) ||
    Boolean(settings.primaryWhatsapp && !primaryWhatsappIsListed);
  const hasLocations =
    offices.length > 0 ||
    Boolean((settings.address || settings.city || settings.country) && !companyAddressIsListed);

  const validate = (values: FormValues): FieldErrors => {
    const next: FieldErrors = {};
    const trimmedName = values.name.trim();
    const trimmedEmail = values.email.trim();
    const trimmedPhone = values.phone.trim();
    const trimmedMessage = values.message.trim();

    if (!trimmedName) {
      next.name = 'Please enter your name.';
    } else if (trimmedName.length > 100) {
      next.name = 'Name must be 100 characters or fewer.';
    }

    if (!trimmedEmail) {
      next.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      next.email = 'Please enter a valid email address.';
    }

    if (trimmedPhone.length > 50) {
      next.phone = 'Phone number must be 50 characters or fewer.';
    }

    if (!trimmedMessage) {
      next.message = 'Please share a few details about your project.';
    } else if (trimmedMessage.length > 5000) {
      next.message = 'Message must be 5,000 characters or fewer.';
    }

    return next;
  };

  const handleFieldChange = (field: keyof FormValues, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (status === 'error') {
      setStatus('idle');
      setFeedback('');
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setStatus('submitting');
    setFeedback('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          subject: form.subject.trim() || 'General Inquiry',
          message: form.message.trim(),
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
      };

      if (!response.ok || !data.success) {
        setStatus('error');
        setFeedback(
          data.message || 'Unable to send your message right now. Please try again.'
        );
        return;
      }

      setStatus('success');
      setFeedback(data.message || 'Message delivered successfully.');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      setErrors({});
    } catch {
      setStatus('error');
      setFeedback('Network error while sending your message. Please try again.');
    }
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-[#F5F7FA] dark:bg-slate-950">
      {/* ========================================================= */}
      {/* TOP SPLIT: INTRO + SOCIALS (LEFT) & FORM CARD (RIGHT) */}
      {/* BOTTOM ROW: EMAIL US | CALL US | OUR LOCATION */}
      {/* ========================================================= */}
      <section
        ref={sectionRef}
        className="relative px-3 pb-16 pt-28 sm:px-6 sm:pt-32 lg:px-8 lg:pb-24 lg:pt-36"
      >
        {/* Subtle Dot Grid Backdrop */}
        <motion.div
          aria-hidden="true"
          style={{ y: bgY }}
          className="pointer-events-none absolute inset-x-0 top-24 bottom-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:26px_26px] opacity-30 [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] dark:opacity-40"
        />

        <div className="relative mx-auto max-w-6xl">
          {/* Top 2-Column Layout */}
          <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Column: Heading, Highlights & Socials Bar */}
            <ParallaxLayer yRange={[-115, 115]} xRange={[-45, 45]} className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between gap-8">
              <div>
                {settings.pageBadge && (
                  <InView direction="left" delay={0.04} distance={18}>
                    <span className="font-badge inline-block text-[#207BFF] dark:text-[#4EA5FF]">
                      {settings.pageBadge}
                    </span>
                  </InView>
                )}

                <h1 className="mt-2 text-4xl font-black tracking-tight text-slate-900 sm:text-5xl dark:text-white">
                  <SplitText text={settings.pageTitle} mode="word" stagger={0.05} />
                </h1>

                {settings.pageDescription && (
                  <InView direction="up" delay={0.14} distance={18}>
                    <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                      {settings.pageDescription}
                    </p>
                  </InView>
                )}

                {/* Dynamic Studio Highlights from Backend CMS */}
                {studioHighlights.length > 0 && (
                  <ul className="mt-8 space-y-3.5">
                    {studioHighlights.map((item, idx) => {
                      const Icon = item.icon;
                      return (
                        <motion.li
                          key={item.text}
                          initial={{ opacity: 0, x: -16 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={VIEWPORT}
                          transition={{ duration: 0.5, delay: 0.18 + idx * 0.08, ease: EASE }}
                          className="flex items-start gap-3.5"
                        >
                          <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#207BFF] text-white shadow-sm dark:bg-[#4EA5FF] dark:text-slate-950">
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="text-sm font-medium leading-relaxed text-slate-700 dark:text-slate-200">
                            {item.text}
                          </span>
                        </motion.li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Bottom-Left Socials Bar */}
              {socials.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT}
                  transition={{ duration: 0.55, delay: 0.3, ease: EASE }}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white/85 px-4 py-3 shadow-[0_10px_30px_-20px_rgba(15,23,42,0.18)] backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85"
                >
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    Our Socials
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {socials.map((social) => (
                      <a
                        key={social.id}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={social.platform}
                        title={social.platform}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#207BFF] dark:bg-slate-800 dark:hover:bg-[#4EA5FF] dark:hover:text-slate-950"
                      >
                        <SocialIcon
                          platform={social.icon || social.platform}
                          className="h-3.5 w-3.5"
                        />
                      </a>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
            </ParallaxLayer>

            {/* Right Column: Clean Form Card */}
            <ParallaxLayer yRange={[115, -115]} xRange={[45, -45]} className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
            >
              <div className="h-full rounded-3xl border border-white/90 bg-white/80 p-4 shadow-[0_24px_60px_-28px_rgba(15,23,42,0.16)] ring-1 ring-slate-200/70 backdrop-blur-xl sm:p-8 dark:border-slate-800 dark:bg-slate-900/90 dark:ring-slate-800">
                <AnimatePresence mode="wait">
                  {status === 'success' ? (
                    <motion.div
                      key="form-success"
                      initial={{ opacity: 0, scale: 0.96, y: 12 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.4, ease: EASE }}
                      className="flex h-full min-h-[340px] flex-col items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50/70 p-8 text-center dark:border-emerald-900/60 dark:bg-emerald-950/30"
                    >
                      <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/25">
                        <CheckCircle2 className="h-7 w-7" />
                      </span>
                      <h2 className="mt-4 text-xl font-black text-slate-900 dark:text-white">
                        Message Sent Successfully
                      </h2>
                      <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {feedback}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setStatus('idle');
                          setFeedback('');
                        }}
                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#207BFF] px-6 py-2.5 text-xs font-bold tracking-wider text-white transition-colors hover:bg-[#4EA5FF] dark:bg-[#4EA5FF] dark:text-slate-950 dark:hover:bg-[#207BFF] dark:hover:text-white"
                      >
                        Send Another Inquiry
                      </button>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="contact-form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      onSubmit={handleSubmit}
                      noValidate
                      className="space-y-4"
                    >
                      {status === 'error' && feedback && (
                        <motion.div
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                        >
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                          <span>{feedback}</span>
                        </motion.div>
                      )}

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="contact-name"
                            className="block text-xs font-bold text-slate-800 dark:text-slate-200"
                          >
                            Name <span className="text-rose-500">*</span>
                          </label>
                          <input
                            id="contact-name"
                            name="name"
                            type="text"
                            required
                            maxLength={100}
                            value={form.name}
                            onChange={(e) => handleFieldChange('name', e.target.value)}
                            placeholder="Your full name"
                            className={`mt-1.5 w-full rounded-xl border bg-[#F5F7FA] px-4 py-3 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:bg-white focus:ring-2 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-950 ${
                              errors.name
                                ? 'border-rose-400 focus:ring-rose-500/30'
                                : 'border-slate-200/80 focus:border-[#207BFF] focus:ring-[#207BFF]/20 dark:border-slate-800 dark:focus:border-[#4EA5FF]'
                            }`}
                          />
                          {errors.name && (
                            <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                              {errors.name}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="contact-email"
                            className="block text-xs font-bold text-slate-800 dark:text-slate-200"
                          >
                            Email <span className="text-rose-500">*</span>
                          </label>
                          <input
                            id="contact-email"
                            name="email"
                            type="email"
                            required
                            value={form.email}
                            onChange={(e) => handleFieldChange('email', e.target.value)}
                            placeholder="you@studio.com"
                            className={`mt-1.5 w-full rounded-xl border bg-[#F5F7FA] px-4 py-3 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:bg-white focus:ring-2 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-950 ${
                              errors.email
                                ? 'border-rose-400 focus:ring-rose-500/30'
                                : 'border-slate-200/80 focus:border-[#207BFF] focus:ring-[#207BFF]/20 dark:border-slate-800 dark:focus:border-[#4EA5FF]'
                            }`}
                          />
                          {errors.email && (
                            <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                              {errors.email}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="contact-phone"
                            className="block text-xs font-bold text-slate-800 dark:text-slate-200"
                          >
                            Phone <span className="font-normal text-slate-400">(optional)</span>
                          </label>
                          <input
                            id="contact-phone"
                            name="phone"
                            type="tel"
                            maxLength={50}
                            value={form.phone}
                            onChange={(e) => handleFieldChange('phone', e.target.value)}
                            placeholder="+1 (555) 000-0000"
                            className={`mt-1.5 w-full rounded-xl border bg-[#F5F7FA] px-4 py-3 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:bg-white focus:ring-2 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-950 ${
                              errors.phone
                                ? 'border-rose-400 focus:ring-rose-500/30'
                                : 'border-slate-200/80 focus:border-[#207BFF] focus:ring-[#207BFF]/20 dark:border-slate-800 dark:focus:border-[#4EA5FF]'
                            }`}
                          />
                          {errors.phone && (
                            <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                              {errors.phone}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="contact-subject"
                            className="block text-xs font-bold text-slate-800 dark:text-slate-200"
                          >
                            Service
                          </label>
                          {serviceOptions.length > 0 ? (
                            <select
                              id="contact-subject"
                              name="subject"
                              value={form.subject}
                              onChange={(e) => handleFieldChange('subject', e.target.value)}
                              className="mt-1.5 w-full rounded-xl border border-slate-200/80 bg-[#F5F7FA] px-4 py-3 text-sm text-slate-900 outline-none transition-all focus:border-[#207BFF] focus:bg-white focus:ring-2 focus:ring-[#207BFF]/20 dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:focus:border-[#4EA5FF] dark:focus:bg-slate-950"
                            >
                              <option value="">Select a service</option>
                              {serviceOptions.map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              id="contact-subject"
                              name="subject"
                              type="text"
                              maxLength={150}
                              value={form.subject}
                              onChange={(e) => handleFieldChange('subject', e.target.value)}
                              placeholder="Subject"
                              className="mt-1.5 w-full rounded-xl border border-slate-200/80 bg-[#F5F7FA] px-4 py-3 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-[#207BFF] focus:bg-white focus:ring-2 focus:ring-[#207BFF]/20 dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#4EA5FF] dark:focus:bg-slate-950"
                            />
                          )}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between">
                          <label
                            htmlFor="contact-message"
                            className="block text-xs font-bold text-slate-800 dark:text-slate-200"
                          >
                            Message <span className="text-rose-500">*</span>
                          </label>
                          <span className="text-[11px] font-medium tabular-nums text-slate-400">
                            {form.message.length}/5000
                          </span>
                        </div>
                        <textarea
                          id="contact-message"
                          name="message"
                          rows={5}
                          required
                          maxLength={5000}
                          value={form.message}
                          onChange={(e) => handleFieldChange('message', e.target.value)}
                          placeholder="Hello, I would like to discuss a retouching project..."
                          className={`mt-1.5 w-full resize-y rounded-xl border bg-[#F5F7FA] px-4 py-3 text-sm leading-relaxed text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:bg-white focus:ring-2 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-950 ${
                            errors.message
                              ? 'border-rose-400 focus:ring-rose-500/30'
                              : 'border-slate-200/80 focus:border-[#207BFF] focus:ring-[#207BFF]/20 dark:border-slate-800 dark:focus:border-[#4EA5FF]'
                          }`}
                        />
                        {errors.message && (
                          <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                            {errors.message}
                          </p>
                        )}
                      </div>

                      <div className="pt-1">
                        <Magnet strength={0.12} className="w-full">
                          <button
                            type="submit"
                            disabled={status === 'submitting'}
                            className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#207BFF] to-[#4EA5FF] px-6 py-3.5 text-sm font-bold text-white shadow-[0_14px_30px_-10px_rgba(32,123,255,0.45)] transition-all duration-300 hover:from-[#4EA5FF] hover:to-[#207BFF] disabled:cursor-not-allowed disabled:opacity-70"
                          >
                            {status === 'submitting' ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Submitting...</span>
                              </>
                            ) : (
                              <span>Submit</span>
                            )}
                          </button>
                        </Magnet>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
            </ParallaxLayer>
          </div>

          {/* Bottom 3-Card Row: Email Us | Call Us | Our Location */}
          {(hasEmails || hasPhones || hasLocations) && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {/* Card 1: Email Us */}
            {hasEmails && (
            <ParallaxLayer yRange={[110, -110]} className="h-full">
            <motion.article
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.6, delay: 0.08, ease: EASE }}
              className="group rounded-3xl border border-white/90 bg-white/80 p-4 sm:p-6 shadow-[0_18px_40px_-26px_rgba(15,23,42,0.14)] ring-1 ring-slate-200/70 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:ring-[#4EA5FF] dark:border-slate-800 dark:bg-slate-900/85 dark:ring-slate-800 dark:hover:ring-[#4EA5FF]/60"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm transition-transform duration-300 group-hover:scale-105 group-hover:bg-[#207BFF] dark:bg-[#4EA5FF] dark:text-slate-950">
                <Mail className="h-4 w-4" />
              </span>
              <h2 className="mt-5 text-base font-black text-slate-900 dark:text-white">
                Email Us
              </h2>
              <div className="mt-1.5 space-y-1">
                {emailChannels.map((channel) => (
                  <a
                    key={channel.id}
                    href={`mailto:${channel.value}`}
                    className="block truncate text-sm text-slate-600 transition-colors hover:text-[#207BFF] dark:text-slate-300 dark:hover:text-[#4EA5FF]"
                  >
                    {channel.value}
                  </a>
                ))}
                {settings.primaryEmail && !primaryEmailIsListed && (
                  <a
                    href={`mailto:${settings.primaryEmail}`}
                    className="block truncate text-sm text-slate-600 transition-colors hover:text-[#207BFF] dark:text-slate-300 dark:hover:text-[#4EA5FF]"
                  >
                    {settings.primaryEmail}
                  </a>
                )}
              </div>
            </motion.article>
            </ParallaxLayer>
            )}

            {/* Card 2: Call Us */}
            {hasPhones && (
            <ParallaxLayer yRange={[-110, 110]} className="h-full">
            <motion.article
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.6, delay: 0.16, ease: EASE }}
              className="group rounded-3xl border border-white/90 bg-white/80 p-4 sm:p-6 shadow-[0_18px_40px_-26px_rgba(15,23,42,0.14)] ring-1 ring-slate-200/70 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:ring-[#4EA5FF] dark:border-slate-800 dark:bg-slate-900/85 dark:ring-slate-800 dark:hover:ring-[#4EA5FF]/60"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm transition-transform duration-300 group-hover:scale-105 group-hover:bg-[#207BFF] dark:bg-[#4EA5FF] dark:text-slate-950">
                <Phone className="h-4 w-4" />
              </span>
              <h2 className="mt-5 text-base font-black text-slate-900 dark:text-white">
                Call Us
              </h2>
              <div className="mt-1.5 space-y-1">
                {phoneChannels.map((channel) => (
                  <a
                    key={channel.id}
                    href={getChannelHref(channel.type, channel.value)}
                    target={channel.type === 'whatsapp' ? '_blank' : undefined}
                    rel={channel.type === 'whatsapp' ? 'noopener noreferrer' : undefined}
                    className="block truncate text-sm text-slate-600 transition-colors hover:text-[#207BFF] dark:text-slate-300 dark:hover:text-[#4EA5FF]"
                  >
                    {channel.value}
                  </a>
                ))}
                {settings.primaryPhone && !primaryPhoneIsListed && (
                  <a
                    href={`tel:${settings.primaryPhone.replace(/[^\d+]/g, '')}`}
                    className="block truncate text-sm text-slate-600 transition-colors hover:text-[#207BFF] dark:text-slate-300 dark:hover:text-[#4EA5FF]"
                  >
                    {settings.primaryPhone}
                  </a>
                )}
                {settings.primaryWhatsapp && !primaryWhatsappIsListed && (
                  <a
                    href={`https://wa.me/${settings.primaryWhatsapp.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block truncate text-sm text-slate-600 transition-colors hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-400"
                  >
                    WhatsApp: {settings.primaryWhatsapp}
                  </a>
                )}
              </div>
            </motion.article>
            </ParallaxLayer>
            )}

            {/* Card 3: Our Location */}
            {hasLocations && (
            <ParallaxLayer yRange={[140, -140]} className="h-full sm:col-span-2 lg:col-span-1">
            <motion.article
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.6, delay: 0.24, ease: EASE }}
              className="group h-full rounded-3xl border border-white/90 bg-white/80 p-6 shadow-[0_18px_40px_-26px_rgba(15,23,42,0.14)] ring-1 ring-slate-200/70 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:ring-[#4EA5FF] dark:border-slate-800 dark:bg-slate-900/85 dark:ring-slate-800 dark:hover:ring-[#4EA5FF]/60"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm transition-transform duration-300 group-hover:scale-105 group-hover:bg-[#207BFF] dark:bg-[#4EA5FF] dark:text-slate-950">
                <MapPin className="h-4 w-4" />
              </span>
              <h2 className="mt-5 text-base font-black text-slate-900 dark:text-white">
                Our Location
              </h2>
              <div className="mt-1.5 space-y-2">
                {(settings.address || settings.city || settings.country) &&
                  !companyAddressIsListed && (
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {[settings.address, settings.city, settings.country]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  )}
                {offices.map((office) => (
                  <p
                    key={office.id}
                    className="text-sm leading-relaxed text-slate-600 dark:text-slate-300"
                  >
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {office.title}:{' '}
                    </span>
                    {office.address}
                  </p>
                ))}
              </div>
            </motion.article>
            </ParallaxLayer>
            )}
          </div>
          )}
        </div>
      </section>

      {/* ========================================================= */}
      {/* FULL-WIDTH INTERACTIVE MAP SECTION */}
      {/* ========================================================= */}
      {(settings.mapEmbedUrl || settings.mapLink) && (
        <section aria-label="Office map and location" className="relative bg-white dark:bg-slate-950">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.7, ease: EASE }}
            className="relative"
          >
            {settings.mapEmbedUrl && (
              <div className="relative h-[360px] w-full overflow-hidden border-t border-slate-200/80 sm:h-[420px] dark:border-slate-800">
                <iframe
                  title={`${settings.companyName} office map`}
                  src={settings.mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0 grayscale-[25%] contrast-[1.04] transition-all duration-700 hover:grayscale-0"
                />

                <div className="pointer-events-none absolute inset-x-4 bottom-5 mx-auto max-w-6xl sm:inset-x-6 lg:inset-x-8">
                  <div className="pointer-events-auto inline-flex max-w-md flex-col gap-3 rounded-2xl border border-white/70 bg-white/95 p-5 shadow-[0_24px_50px_-14px_rgba(15,23,42,0.22)] backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
                    <div>
                      <p className="text-sm font-black text-slate-900 dark:text-white">
                        {settings.companyName}
                      </p>
                      {(offices[0]?.address || settings.address) && (
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {offices[0]?.address ||
                            [settings.address, settings.city, settings.country]
                              .filter(Boolean)
                              .join(', ')}
                        </p>
                      )}
                    </div>
                    {settings.mapLink && (
                      <a
                        href={settings.mapLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-fit items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#207BFF] dark:bg-[#4EA5FF] dark:text-slate-950"
                      >
                        <span>Open in Google Maps</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}

            {!settings.mapEmbedUrl && settings.mapLink && (
              <div className="mx-auto max-w-6xl px-4 py-10 text-center sm:px-6 lg:px-8">
                <a
                  href={settings.mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#207BFF] dark:bg-[#4EA5FF] dark:text-slate-950"
                >
                  <MapPin className="h-4 w-4" />
                  <span>Open location in Google Maps</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            )}
          </motion.div>
        </section>
      )}
    </main>
  );
}
