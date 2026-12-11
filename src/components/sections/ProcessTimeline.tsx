'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Layers,
  Send,
  ShieldCheck,
  Sparkles,
  Upload,
  Wand2,
} from 'lucide-react';
import type { ProcessSettings, ProcessStep } from '@/lib/homepage';
import { Magnet } from '@/components/motion/Magnet';
import { Tilt } from '@/components/motion/Tilt';
import { ParallaxLayer } from '@/components/motion/Parallax';

const FALLBACK_ICONS = [Upload, FileText, Wand2, ShieldCheck, Send];

function renderStepIcon(iconName: string | undefined, index: number) {
  const key = (iconName || '').toLowerCase().trim();
  const className = 'h-5 w-5';
  if (key.includes('upload')) return <Upload className={className} />;
  if (key.includes('file') || key.includes('brief') || key.includes('doc')) return <FileText className={className} />;
  if (key.includes('wand') || key.includes('edit') || key.includes('magic')) return <Wand2 className={className} />;
  if (key.includes('shield') || key.includes('check') || key.includes('qa')) return <ShieldCheck className={className} />;
  if (key.includes('send') || key.includes('deliver')) return <Send className={className} />;
  if (key.includes('clip')) return <ClipboardCheck className={className} />;
  if (key.includes('layer')) return <Layers className={className} />;
  if (key.includes('spark')) return <Sparkles className={className} />;
  if (key.includes('circle')) return <CheckCircle2 className={className} />;
  const FallbackIcon = FALLBACK_ICONS[index % FALLBACK_ICONS.length];
  return <FallbackIcon className={className} />;
}

function StepItem({
  step,
  index,
  total,
  progress,
}: {
  step: ProcessStep;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const label = step.step || String(index + 1).padStart(2, '0');

  const stepPos = total > 1 ? index / (total - 1) : 0;
  const startFill = Math.max(0, stepPos - 0.14);
  const endFill = Math.min(1, stepPos + 0.02);

  const inputRange = index === 0 ? [0, 0.08] : [startFill, endFill];

  // Smoothly interpolates 0 -> 1 as the scroll progress bar reaches this step
  const fillOpacity = useTransform(
    progress,
    inputRange,
    index === 0 ? [0.45, 1] : [0, 1]
  );
  const badgeScale = useTransform(progress, inputRange, [0.94, 1.04]);
  const cardOpacity = useTransform(
    progress,
    inputRange,
    index === 0 ? [0.6, 1] : [0.35, 1]
  );
  const cardY = useTransform(progress, inputRange, [14, 0]);
  const cardScale = useTransform(progress, inputRange, [0.97, 1]);

  return (
    <li className="relative flex flex-col items-center text-center">
      {/* Step Number Circle with Synchronized Gradual Color Fill */}
      <motion.div
        style={{ scale: badgeScale }}
        className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border-2 border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Inactive Number */}
        <span className="text-sm font-extrabold tabular-nums text-slate-500 dark:text-slate-400">
          {label}
        </span>

        {/* Active Blue Fill Layer (gradually fades in synced with progress bar) */}
        <motion.div
          style={{ opacity: fillOpacity }}
          className="absolute -inset-0.5 flex items-center justify-center rounded-full bg-[#207BFF] text-white shadow-[0_8px_20px_rgba(32,123,255,0.35)] ring-4 ring-[#4EA5FF]/25 dark:bg-[#4EA5FF] dark:text-slate-950 dark:ring-[#207BFF]/30"
        >
          <span className="text-sm font-extrabold tabular-nums">{label}</span>
        </motion.div>
      </motion.div>

      {/* Step Card synced with the step number animation */}
      <Tilt maxTilt={5} scale={1.02} glare={false} className="mt-5 w-full rounded-2xl">
        <motion.div
          style={{ opacity: cardOpacity, y: cardY, scale: cardScale }}
          className="flex flex-col items-center rounded-2xl px-3 py-2"
        >
          {/* Step Icon Box */}
          <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5F7FA] text-slate-400 shadow-2xs dark:bg-slate-800/70 dark:text-slate-500">
            {renderStepIcon(step.icon, index)}
            <motion.div
              style={{ opacity: fillOpacity }}
              className="absolute inset-0 flex items-center justify-center rounded-xl bg-[#F5F7FA] text-[#207BFF] ring-1 ring-[#4EA5FF]/40 dark:bg-[#207BFF]/15 dark:text-[#4EA5FF] dark:ring-[#4EA5FF]/35"
            >
              {renderStepIcon(step.icon, index)}
            </motion.div>
          </div>

          {/* Step Title & Description */}
          <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white sm:text-lg">
            {step.title}
          </h3>
          {step.desc && (
            <p className="mt-2 max-w-[230px] text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
              {step.desc}
            </p>
          )}
        </motion.div>
      </Tilt>
    </li>
  );
}

export function ProcessTimeline({ process }: { process: ProcessSettings }) {
  const sectionRef = useRef<HTMLElement>(null);
  const steps = [...(process.steps || [])]
    .filter((step) => step.isActive !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 75%', 'end 65%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.4,
  });

  if (steps.length === 0) return null;

  const edgeInsetPercent = 100 / (2 * steps.length);

  return (
    <section
      ref={sectionRef}
      aria-label="Workflow steps"
      className="overflow-x-clip bg-white py-20 dark:bg-slate-950 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-3.5 sm:px-10 lg:px-12">
        <ParallaxLayer yRange={[-100, 100]}>
        <header className="mx-auto max-w-3xl text-center">
          {process.badge && (
            <motion.p
              initial={{ opacity: 0, y: -14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="font-badge text-[#207BFF] dark:text-[#4EA5FF]"
            >
              {process.badge}
            </motion.p>
          )}
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.6, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-[42px]"
          >
            {process.title}
          </motion.h2>
          {process.subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base"
            >
              {process.subtitle}
            </motion.p>
          )}
        </header>
        </ParallaxLayer>

        {/* Stepper Track + Steps Grid */}
        <ParallaxLayer yRange={[120, -120]}>
        <div className="relative mt-14">
          {/* Desktop Horizontal Progress Track Connecting Step Circles */}
          {steps.length > 1 && (
            <div
              aria-hidden="true"
              style={{
                left: `${edgeInsetPercent}%`,
                right: `${edgeInsetPercent}%`,
              }}
              className="pointer-events-none absolute top-6 hidden h-[2px] -translate-y-1/2 overflow-hidden bg-slate-200 dark:bg-slate-800 lg:block"
            >
              <motion.div
                style={{ scaleX: smoothProgress, transformOrigin: 'left' }}
                className="h-full w-full bg-gradient-to-r from-[#207BFF] to-[#4EA5FF]"
              />
            </div>
          )}

          <ol
            style={{
              ['--step-cols' as string]: steps.length,
            }}
            className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[repeat(var(--step-cols),minmax(0,1fr))] lg:gap-6"
          >
            {steps.map((step, index) => (
              <StepItem
                key={step.id || step.step || index}
                step={step}
                index={index}
                total={steps.length}
                progress={smoothProgress}
              />
            ))}
          </ol>
        </div>
        </ParallaxLayer>

        {/* Optional CMS CTA Row */}
        {process.ctaText && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="mt-14 flex flex-col items-center justify-center gap-4 text-center sm:flex-row"
          >
            <Magnet strength={0.28}>
              <Link
                href={process.ctaLink || '/contact-us'}
                className="inline-flex items-center gap-2 rounded-lg bg-[#207BFF] px-6 py-3 text-xs font-bold text-white shadow-[0_12px_28px_rgba(32,123,255,0.28)] transition-all duration-300 hover:scale-[1.03] hover:bg-[#4EA5FF] dark:bg-[#4EA5FF] dark:text-slate-950 dark:hover:bg-[#207BFF] dark:hover:text-white sm:text-sm"
              >
                <span>{process.ctaText}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Magnet>
          </motion.div>
        )}
      </div>
    </section>
  );
}
