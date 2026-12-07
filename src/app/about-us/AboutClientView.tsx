'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowRight, Award, Clock, Globe, Mail, MapPin, Phone, Target } from 'lucide-react';
import type { AboutSettings } from '@/lib/about';
import type { OfficeLocation } from '@/lib/contact';
import { Reveal } from '@/components/motion/Reveal';
import { InView } from '@/components/motion/InView';
import { SplitText } from '@/components/motion/SplitText';
import { Magnet } from '@/components/motion/Magnet';
import { DynamicLucideIcon } from '@/components/ui/DynamicLucideIcon';
import { SocialIcon } from '@/components/ui/SocialIcons';

const EASE = [0.32, 0.72, 0, 1] as const;
const VIEWPORT = { once: false, amount: 0.15 } as const;

/** Canonical About page section order (design layout) */
const SECTION_ORDER = [
  'hero',
  'story',
  'values',
  'team',
  'locations',
  'cta',
] as const;

type SectionId = (typeof SECTION_ORDER)[number];

interface AboutClientViewProps {
  settings: AboutSettings;
  profileLocations: OfficeLocation[];
  mapLink?: string;
  heroImage?: string;
}

function isRemoteMedia(src: string) {
  return src.startsWith('/api/media');
}

function splitHighlightRanges(wordCount: number) {
  if (wordCount < 3) return { start: 0, end: wordCount };
  const start = Math.max(1, Math.floor(wordCount / 3));
  const end = Math.min(wordCount - 1, start + Math.max(1, Math.floor(wordCount / 4)));
  return { start, end: Math.max(end, start + 1) };
}

function highlightTitle(title: string) {
  const words = title.trim().split(/\s+/);
  const { start, end } = splitHighlightRanges(words.length);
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

function GradientSplitTitle({ text, delay = 0.1 }: { text: string; delay?: number }) {
  const words = text.trim().split(/\s+/);
  const { start, end } = splitHighlightRanges(words.length);

  return (
    <motion.span
      className="inline-block"
      initial="hidden"
      whileInView="show"
      viewport={{ once: false, amount: 0.25 }}
      variants={{ hidden: {}, show: { transition: { delayChildren: delay, staggerChildren: 0.06 } } }}
      aria-label={text}
    >
      {words.map((word, i) => {
        const highlighted = i >= start && i < end;
        return (
          <span
            key={`${word}-${i}`}
            className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]"
            aria-hidden="true"
          >
            <motion.span
              className={`inline-block will-change-transform ${highlighted
                ? 'bg-gradient-to-r from-[#207BFF] to-[#4EA5FF] bg-clip-text text-transparent dark:from-[#4EA5FF] dark:to-[#207BFF]'
                : ''
                }`}
              variants={{
                hidden: { y: '112%', opacity: 0, filter: 'blur(5px)' },
                show: {
                  y: '0%',
                  opacity: 1,
                  filter: 'blur(0px)',
                  transition: { duration: 0.85, ease: EASE },
                },
              }}
            >
              {word}
              {i < words.length - 1 ? '\u00A0' : ''}
            </motion.span>
          </span>
        );
      })}
    </motion.span>
  );
}

function SectionHeading({
  badge,
  title,
  subtitle,
  align = 'left',
  index,
  invert = false,
}: {
  badge?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  index?: string;
  invert?: boolean;
}) {
  const centered = align === 'center';
  return (
    <header className={centered ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
      <div
        className={`flex items-center gap-3 ${centered ? 'justify-center' : ''}`}
      >
        {badge && (
          <span
            className={`font-badge ${invert ? 'text-[#4EA5FF]' : 'text-[#207BFF] dark:text-[#4EA5FF]'
              }`}
          >
            {badge}
          </span>
        )}
        {index && (
          <>
            <span
              className={`h-px w-10 ${invert ? 'bg-white/20' : 'bg-slate-200 dark:bg-slate-700'}`}
            />
            <span
              className={`text-[10px] font-black tabular-nums tracking-[0.2em] ${invert ? 'text-white/35' : 'text-slate-400 dark:text-slate-500'
                }`}
            >
              {index}
            </span>
          </>
        )}
      </div>
      <h2
        className={`mt-4 text-3xl font-black tracking-tight sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12] ${invert ? 'text-white' : 'text-slate-900 dark:text-white'
          }`}
      >
        <SplitText text={title} mode="word" stagger={0.05} delay={0.05} />
      </h2>
      {subtitle && (
        <p
          className={`mt-4 text-sm leading-relaxed sm:text-base ${invert ? 'text-slate-300' : 'text-slate-600 dark:text-slate-300'
            }`}
        >
          {subtitle}
        </p>
      )}
    </header>
  );
}

function parseStatTokens(raw: string) {
  const tokens: Array<{ start: number; end: number; target: number; decimals: number; useCommas: boolean }> = [];
  const regex = /\d[\d,]*(?:\.\d+)?/g;
  let match: RegExpExecArray | null = regex.exec(raw);
  while (match !== null) {
    const str = match[0];
    const dotIdx = str.indexOf('.');
    const decimals = dotIdx >= 0 ? str.length - dotIdx - 1 : 0;
    const useCommas = str.includes(',');
    const target = Number(str.replace(/,/g, ''));
    if (Number.isFinite(target)) {
      tokens.push({ start: match.index, end: match.index + str.length, target, decimals, useCommas });
    }
    match = regex.exec(raw);
  }
  return tokens;
}

function formatTokenValue(value: number, decimals: number, useCommas: boolean) {
  const fixed = decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
  if (!useCommas) return fixed;
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
}

function AnimatedStatValue({ value, className = '' }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (!isInView) return;
    const tokens = parseStatTokens(value);
    if (tokens.length === 0) return;

    const duration = 1600;
    let startTime = 0;
    let rafId = 0;

    const tick = (now: number) => {
      if (!startTime) startTime = now;
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);

      let out = '';
      let cursor = 0;
      for (const token of tokens) {
        out += value.slice(cursor, token.start);
        const current = progress >= 1 ? token.target : token.target * eased;
        out += formatTokenValue(current, token.decimals, token.useCommas);
        cursor = token.end;
      }
      out += value.slice(cursor);
      setDisplayValue(out);
      if (progress < 1) rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isInView, value]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {displayValue}
    </span>
  );
}

function HeroVisual({
  heroImage,
  title,
}: {
  heroImage?: string;
  title: string;
}) {
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-6, 6]), {
    stiffness: 140,
    damping: 22,
  });
  const rotateX = useSpring(useTransform(mouseY, [0, 1], [6, -6]), {
    stiffness: 140,
    damping: 22,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <div
      style={{ perspective: 1100 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative h-full w-full"
    >
      {/* Rotated Architectural Glass Backplate */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, rotate: -4, scale: 0.96 }}
        whileInView={{ opacity: 1, rotate: -2, scale: 1 }}
        viewport={{ once: false, amount: 0.15 }}
        transition={{ duration: 0.9, ease: EASE }}
        className="pointer-events-none absolute -inset-2 rounded-[2rem] border border-[#4EA5FF]/40 bg-gradient-to-br from-[#207BFF]/10 via-[#4EA5FF]/10 to-transparent dark:border-[#4EA5FF]/25"
      />

      {/* Interactive 3D Main Stage */}
      <motion.div
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative h-full w-full"
      >
        {/* Main Editorial Photo Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 18 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.85, ease: EASE }}
          className="group relative h-full min-h-[340px] w-full overflow-hidden rounded-[1.75rem] bg-[#F5F7FA] shadow-[0_28px_60px_-20px_rgba(15,23,42,0.24)] ring-1 ring-slate-900/5 sm:min-h-[420px] lg:min-h-[540px] dark:bg-slate-900 dark:ring-white/10"
        >
          {heroImage ? (
            <Image
              src={heroImage}
              alt={title}
              fill
              priority
              loading="eager"
              sizes="(max-width: 1024px) 100vw, 42vw"
              unoptimized={isRemoteMedia(heroImage)}
              className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-[1.04]"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#F5F7FA] via-white to-[#4EA5FF]/15 dark:from-slate-800 dark:via-slate-900 dark:to-[#0c2348]" />
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}

function ColorfulRocketPaths() {
  return (
    <g transform="scale(0.56) translate(-32, -32)">
      {/* Left & Right Side Fins */}
      <path
        d="M25 18C14 19 7 28 5 39C12 36 17 34 21 31L25 18Z"
        fill="#EF4423"
      />
      <path
        d="M46 39C45 50 36 57 25 59C28 52 30 47 33 43L46 39Z"
        fill="#EF4423"
      />
      {/* Exhaust Flame */}
      <path d="M17 41L9 55L23 47L17 41Z" fill="#FACC15" />
      <path d="M18 42L13 51L22 46L18 42Z" fill="#EF4423" />
      {/* Nozzle Collar */}
      <path d="M16 40L24 48L27 45L19 37L16 40Z" fill="#1E293B" />
      {/* Rocket Body */}
      <path
        d="M19 37C26 22 39 11 55 9C53 25 42 38 27 45L19 37Z"
        fill="#F1F5F9"
      />
      {/* Red Nose Cone */}
      <path
        d="M43 12C47.5 10.2 51.5 9.3 55 9C54.7 12.5 53.8 16.5 52 21L43 12Z"
        fill="#EF4423"
      />
      {/* Porthole Window */}
      <circle cx="39" cy="25" r="7.5" fill="#1E293B" />
      <circle cx="39" cy="25" r="4.8" fill="#0EA5E9" />
    </g>
  );
}

const VALUE_ACCENTS = [
  {
    bar: 'bg-[#207BFF]',
    title: 'text-[#207BFF] dark:text-[#4EA5FF]',
  },
  {
    bar: 'bg-[#4EA5FF]',
    title: 'text-[#4EA5FF] dark:text-[#4EA5FF]',
  },
  {
    bar: 'bg-[#207BFF]',
    title: 'text-[#207BFF] dark:text-[#4EA5FF]',
  },
  {
    bar: 'bg-[#4EA5FF]',
    title: 'text-[#4EA5FF] dark:text-[#4EA5FF]',
  },
] as const;

interface ConnectorPath {
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function ValueStepCard({
  item,
  index,
  total,
  progress,
  cardRef,
}: {
  item: AboutSettings['values']['items'][number];
  index: number;
  total: number;
  progress: MotionValue<number>;
  cardRef: (el: HTMLDivElement | null) => void;
}) {
  const accent = VALUE_ACCENTS[index % VALUE_ACCENTS.length];
  const isEven = index % 2 === 0;

  const stepSpan = total > 1 ? 0.88 / total : 0.4;
  const revealStart = Math.max(0, index * stepSpan - 0.04);
  const revealEnd = Math.min(0.95, revealStart + Math.max(0.14, stepSpan * 0.65));

  const opacity = useTransform(progress, [revealStart, revealEnd], [0.15, 1]);
  const y = useTransform(progress, [revealStart, revealEnd], [26, 0]);
  const scale = useTransform(progress, [revealStart, revealEnd], [0.97, 1]);

  const titleWords = item.title.trim().split(/\s+/);
  const leadWords =
    titleWords.length > 2 ? titleWords.slice(0, 2).join(' ') : titleWords[0] || '';
  const tailWords =
    titleWords.length > 2
      ? titleWords.slice(2).join(' ')
      : titleWords.slice(1).join(' ');

  return (
    <motion.div
      ref={cardRef}
      style={{ opacity, y, scale }}
      className={`relative z-10 w-full md:w-[46%] ${isEven ? 'md:mr-auto' : 'md:ml-auto'
        }`}
    >
      <article className="group flex items-stretch overflow-hidden rounded-2xl bg-white shadow-[0_14px_38px_-22px_rgba(15,23,42,0.16)] ring-1 ring-slate-200/75 transition-shadow duration-500 hover:shadow-[0_22px_48px_-22px_rgba(2,132,199,0.24)] dark:bg-slate-950 dark:ring-slate-800">
        {/* Left Vertical Colored Step Tab */}
        <div
          className={`flex w-11 shrink-0 items-center justify-center ${accent.bar}`}
        >
          <span className="-rotate-90 whitespace-nowrap text-[10px] font-black tracking-[0.22em] text-white">
            Value {String(index + 1).padStart(2, '0')}
          </span>
        </div>

        {/* Card Content */}
        <div className="min-w-0 flex-1 p-5 sm:p-6">
          <h3 className="text-lg font-black leading-snug tracking-tight sm:text-xl">
            <span className={accent.title}>{leadWords}</span>
            {tailWords && (
              <span className="text-slate-900 dark:text-white"> {tailWords}</span>
            )}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {item.description}
          </p>
        </div>
      </article>
    </motion.div>
  );
}

function ValuesFlowSection({
  settings,
  indexLabel,
}: {
  settings: AboutSettings;
  indexLabel?: string;
}) {
  const items = settings.values.items;
  const flowRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const pathRefs = useRef<Array<SVGPathElement | null>>([]);
  const prevProgressRef = useRef(0);

  const [connectors, setConnectors] = useState<ConnectorPath[]>([]);

  const { scrollYProgress } = useScroll({
    target: flowRef,
    offset: ['start 80%', 'end 68%'],
  });

  // Calm, slow spring for gentle scroll-synchronized transitions
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 55,
    damping: 22,
    restDelta: 0.001,
  });

  const rocketX = useMotionValue(0);
  const rocketY = useMotionValue(0);
  const rocketAngle = useMotionValue(0);
  const rocketOpacity = useMotionValue(0);

  useEffect(() => {
    const flowEl = flowRef.current;
    if (!flowEl || items.length < 2) return;

    const updatePaths = () => {
      const nextPaths: ConnectorPath[] = [];

      for (let i = 0; i < items.length - 1; i += 1) {
        const currentEl = cardRefs.current[i];
        const nextEl = cardRefs.current[i + 1];
        if (!currentEl || !nextEl) continue;

        // Use layout offsets (unaffected by Framer Motion transform y/scale)
        const cLeft = currentEl.offsetLeft;
        const cTop = currentEl.offsetTop;
        const cWidth = currentEl.offsetWidth;
        const cHeight = currentEl.offsetHeight;

        const nLeft = nextEl.offsetLeft;
        const nTop = nextEl.offsetTop;
        const nWidth = nextEl.offsetWidth;

        const isEven = i % 2 === 0;
        const x1 = isEven ? cLeft + cWidth : cLeft;
        const y1 = cTop + cHeight * 0.28;
        const x2 = nLeft + nWidth * 0.5;
        const y2 = nTop;

        nextPaths.push({
          d: `M ${x1} ${y1} C ${x2} ${y1}, ${x2} ${y1}, ${x2} ${y2}`,
          x1,
          y1,
          x2,
          y2,
        });
      }

      setConnectors(nextPaths);
    };

    updatePaths();
    const observer = new ResizeObserver(updatePaths);
    observer.observe(flowEl);
    window.addEventListener('resize', updatePaths);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updatePaths);
    };
  }, [items.length]);

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    const segmentCount = connectors.length;
    if (segmentCount === 0) {
      rocketOpacity.set(0);
      return;
    }

    const isReversing = latest < prevProgressRef.current - 0.0005;
    prevProgressRef.current = latest;

    const totalCards = items.length;
    const stepSpan = 0.88 / totalCards;

    let activeSeg = -1;
    let segT = 0;

    for (let i = 0; i < segmentCount; i += 1) {
      const departStart = i * stepSpan + stepSpan * 0.55;
      const arriveEnd = Math.min(0.98, (i + 1) * stepSpan + stepSpan * 0.35);

      if (latest >= departStart && latest <= arriveEnd) {
        activeSeg = i;
        segT = (latest - departStart) / Math.max(0.01, arriveEnd - departStart);
        break;
      }
      if (latest > arriveEnd) {
        activeSeg = i;
        segT = 1;
      }
    }

    if (activeSeg < 0) {
      rocketOpacity.set(0);
      return;
    }

    const pathEl = pathRefs.current[activeSeg];
    if (!pathEl) {
      rocketOpacity.set(0);
      return;
    }

    const totalLen = pathEl.getTotalLength();
    const clampedT = Math.max(0, Math.min(1, segT));
    const currentLen = totalLen * clampedT;
    const point = pathEl.getPointAtLength(currentLen);

    const delta = 2;
    const prevPt = pathEl.getPointAtLength(Math.max(0, currentLen - delta));
    const nextPt = pathEl.getPointAtLength(Math.min(totalLen, currentLen + delta));

    const dx = isReversing ? prevPt.x - nextPt.x : nextPt.x - prevPt.x;
    const dy = isReversing ? prevPt.y - nextPt.y : nextPt.y - prevPt.y;
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI + 40;

    rocketX.set(point.x);
    rocketY.set(point.y);
    rocketAngle.set(angleDeg);

    const fadeEdge =
      clampedT < 0.08
        ? clampedT / 0.08
        : clampedT > 0.94
          ? (1 - clampedT) / 0.06
          : 1;
    rocketOpacity.set(Math.max(0, Math.min(1, fadeEdge)));
  });

  return (
    <section
      id="values"
      className="relative overflow-hidden bg-[#F5F7FA] px-6 py-20 sm:px-8 lg:py-28 dark:bg-slate-900/50"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal direction="up">
          <SectionHeading
            badge={settings.values.badge}
            title={settings.values.title}
            subtitle={settings.values.subtitle}
            align="center"
            index={indexLabel}
          />
        </Reveal>

        <div
          ref={flowRef}
          className="relative mt-14 space-y-10 md:mt-16 md:space-y-14"
        >
          {/* Curved Dashed SVG Connectors & Scroll-Synchronized Rocket (Desktop) */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 !mt-0 hidden h-full w-full overflow-visible md:block"
          >
            {connectors.map((conn, idx) => (
              <g key={`conn-${idx}`}>
                <path
                  ref={(el) => {
                    pathRefs.current[idx] = el;
                  }}
                  d={conn.d}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="5 6"
                  className="text-slate-300 dark:text-slate-700"
                />
                <circle
                  cx={conn.x2}
                  cy={conn.y2}
                  r="3.5"
                  className="fill-[#207BFF]/70"
                />
              </g>
            ))}

            {/* Rocket centered directly on the SVG path */}
            <motion.g
              style={{
                x: rocketX,
                y: rocketY,
                rotate: rocketAngle,
                opacity: rocketOpacity,
              }}
            >
              <ColorfulRocketPaths />
            </motion.g>
          </svg>

          {/* Sequential Zig-Zag Value Cards */}
          {items.map((value, i) => (
            <ValueStepCard
              key={value.id}
              item={value}
              index={i}
              total={items.length}
              progress={smoothProgress}
              cardRef={(el) => {
                cardRefs.current[i] = el;
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function TeamMemberCard({
  member,
  index,
}: {
  member: AboutSettings['team']['members'][number];
  index: number;
}) {
  const memberSocials: Array<{
    key: string;
    platform: string;
    href: string;
    label: string;
  }> = [];

  const seenUrls = new Set<string>();
  const addSocial = (key: string, platform: string, url: string | undefined, label?: string) => {
    const cleanUrl = url?.trim();
    if (!cleanUrl || seenUrls.has(cleanUrl.toLowerCase())) return;
    seenUrls.add(cleanUrl.toLowerCase());
    memberSocials.push({
      key,
      platform,
      href: cleanUrl,
      label: label || platform,
    });
  };

  (member.socialLinks || []).forEach((item, idx) => {
    addSocial(item.id || `dyn-${idx}`, item.platform || 'Website', item.url, item.platform);
  });
  addSocial('li', 'LinkedIn', member.linkedin, 'LinkedIn');
  addSocial('fb', 'Facebook', member.facebook, 'Facebook');
  addSocial('ig', 'Instagram', member.instagram, 'Instagram');
  addSocial('tw', 'Twitter', member.twitter, 'Twitter / X');

  return (
    <Reveal direction="up" delay={index * 100}>
      <article className="group h-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_18px_40px_-28px_rgba(15,23,42,0.18)] transition-all duration-500 hover:-translate-y-1.5 hover:border-[#4EA5FF]/80 hover:shadow-[0_28px_60px_-28px_rgba(32,123,255,0.28)] dark:border-slate-800 dark:bg-slate-950 dark:hover:border-[#4EA5FF]/50">
        {/* Image Area with 3D Flip Social Overlay */}
        <div className="relative aspect-[4/4.2] overflow-hidden bg-slate-200 dark:bg-slate-800">
          {member.photo ? (
            <Image
              src={member.photo}
              alt={member.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              unoptimized={isRemoteMedia(member.photo)}
              className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-110"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#F5F7FA] via-white to-[#4EA5FF]/15 dark:from-slate-800 dark:via-slate-900 dark:to-[#0c2348]" />
          )}

          {(member.bio || memberSocials.length > 0 || member.email) && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-slate-950/80 p-6 text-center opacity-0 backdrop-blur-[2px] transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] [transform:perspective(800px)_rotateY(180deg)_scale(0.5)] group-hover:opacity-100 group-hover:[transform:perspective(800px)_rotateY(0deg)_scale(1)]">
              {member.bio && (
                <p className="line-clamp-4 max-w-xs text-xs leading-relaxed text-slate-200 sm:text-sm">
                  {member.bio}
                </p>
              )}

              {(memberSocials.length > 0 || member.email) && (
                <ul className="flex flex-wrap items-center justify-center gap-3">
                  {memberSocials.map((s) => (
                    <li key={s.key}>
                      <Link
                        href={s.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${member.name} on ${s.label}`}
                        title={s.label}
                        className="flex h-10 w-10 items-center justify-center border border-white/80 text-white transition-all duration-300 hover:border-transparent hover:bg-white hover:text-slate-950"
                      >
                        <SocialIcon platform={s.platform} className="h-4 w-4" />
                      </Link>
                    </li>
                  ))}
                  {member.email && (
                    <li>
                      <a
                        href={`mailto:${member.email}`}
                        aria-label={`Email ${member.name}`}
                        title={`Email ${member.name}`}
                        className="flex h-10 w-10 items-center justify-center border border-white/80 text-white transition-all duration-300 hover:border-transparent hover:bg-white hover:text-slate-950"
                      >
                        <Mail className="h-4 w-4" />
                      </a>
                    </li>
                  )}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Centered Name & Designation */}
        <div className="p-6 text-center">
          <h3 className="text-xl font-black tracking-[0.14em] text-slate-900 dark:text-white">
            {member.name}
          </h3>
          <p className="mt-1.5 text-xs font-extrabold tracking-[0.16em] text-[#207BFF] dark:text-[#4EA5FF]">
            {member.designation}
          </p>
        </div>
      </article>
    </Reveal>
  );
}

interface PurposeCardData {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  contentNode?: React.ReactNode;
}

const HERO_VALUE_COLORS = [
  'text-[#207BFF] dark:text-[#4EA5FF]',
  'text-[#4EA5FF] dark:text-[#4EA5FF]',
  'text-emerald-600 dark:text-emerald-400',
  'text-amber-600 dark:text-amber-400',
] as const;

function HeroPurposeCard({
  card,
  index,
  smoothScrollY,
}: {
  card: PurposeCardData;
  index: number;
  smoothScrollY: MotionValue<number>;
}) {
  const start = 35 + index * 70;
  const end = start + 115;

  const opacity = useTransform(smoothScrollY, [start, end], [0, 1]);
  const y = useTransform(smoothScrollY, [start, end], [44, 0]);
  const scale = useTransform(smoothScrollY, [start, end], [0.94, 1]);
  const Icon = card.icon;

  return (
    <motion.article
      style={{ opacity, y, scale }}
      className="flex h-full flex-col items-center rounded-2xl bg-white p-7 text-center shadow-[0_20px_50px_-20px_rgba(15,23,42,0.18)] ring-1 ring-slate-200/75 sm:p-8 dark:bg-slate-900 dark:ring-slate-800"
    >
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-amber-500 text-white shadow-md shadow-amber-500/25">
        <Icon className="h-6 w-6" />
      </span>
      <h2 className="mt-5 text-lg font-black tracking-tight text-slate-900 dark:text-white">
        {card.title}
      </h2>
      {card.contentNode ? (
        <div className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-300">
          {card.contentNode}
        </div>
      ) : (
        <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-300">
          {card.description}
        </p>
      )}
    </motion.article>
  );
}

function HeroAttachedPurposeCards({ settings }: { settings: AboutSettings }) {
  const { scrollY } = useScroll();
  const smoothScrollY = useSpring(scrollY, {
    stiffness: 70,
    damping: 24,
    restDelta: 0.5,
  });

  const valueTitles = settings.values.items
    .map((item) => item.title.trim())
    .filter(Boolean);

  const whyUsContent = (
    <>
      {settings.values.subtitle && <span>{settings.values.subtitle} </span>}
      {valueTitles.length > 0 && (
        <span>
          Focused on{' '}
          {valueTitles.map((title, idx) => (
            <React.Fragment key={`${title}-${idx}`}>
              <span
                className={`font-bold ${HERO_VALUE_COLORS[idx % HERO_VALUE_COLORS.length]}`}
              >
                {title}
              </span>
              {idx < valueTitles.length - 2
                ? ', '
                : idx === valueTitles.length - 2
                  ? ' & '
                  : '.'}
            </React.Fragment>
          ))}
        </span>
      )}
    </>
  );

  const cards: PurposeCardData[] = [
    {
      id: 'hero-mission',
      title: 'Our Mission',
      description: settings.missionVision.missionDescription,
      icon: Target,
    },
    {
      id: 'hero-vision',
      title: 'Our Vision',
      description: settings.missionVision.visionDescription,
      icon: Globe,
    },
    {
      id: 'hero-why-us',
      title: 'Why Choose Us',
      description:
        settings.values.subtitle || valueTitles.join(', ') || '',
      icon: Award,
      contentNode: whyUsContent,
    },
  ].filter((c) => Boolean(c.description?.trim()));

  if (cards.length === 0) return null;

  return (
    <div className="relative z-20 -mt-16 px-6 pb-6 sm:-mt-24 sm:px-8">
      <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
        {cards.map((card, index) => (
          <HeroPurposeCard
            key={card.id}
            card={card}
            index={index}
            smoothScrollY={smoothScrollY}
          />
        ))}
      </div>
    </div>
  );
}

function StoryChapterCard({
  paragraph,
  badge: _badge,
  index,
  total,
  smoothProgress,
}: {
  paragraph: string;
  badge?: string;
  index: number;
  total: number;
  smoothProgress: MotionValue<number>;
}) {
  const maxIdx = Math.max(1, total - 1);
  const center = total > 1 ? 0.08 + (index / maxIdx) * 0.84 : 0.5;
  const stepGap = total > 1 ? 0.84 / maxIdx : 0.5;

  const y = useTransform(
    smoothProgress,
    [center - stepGap * 1.4, center - stepGap, center, center + stepGap, center + stepGap * 1.4],
    [320, 185, 0, -185, -320]
  );
  const scale = useTransform(
    smoothProgress,
    [center - stepGap, center, center + stepGap],
    [0.92, 1, 0.92]
  );
  const opacity = useTransform(
    smoothProgress,
    [center - stepGap * 1.35, center - stepGap, center, center + stepGap, center + stepGap * 1.35],
    [0, 0.24, 1, 0.24, 0]
  );
  const activeGlow = useTransform(
    smoothProgress,
    [center - stepGap * 0.45, center, center + stepGap * 0.45],
    [0, 1, 0]
  );

  return (
    <motion.article
      style={{ y, scale, opacity }}
      className="absolute inset-x-0 top-1/2 -translate-y-1/2"
    >
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.18)] sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        {/* Active Accent Gradient Border Overlay */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: activeGlow }}
          className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-br from-[#207BFF]/12 via-[#4EA5FF]/10 to-transparent ring-2 ring-[#207BFF]/50 dark:from-[#207BFF]/20 dark:via-[#4EA5FF]/15 dark:ring-[#4EA5FF]/50"
        />

        <div className="relative z-10">
          <div className="flex items-center justify-end gap-3">
            <span className="text-xs font-bold tabular-nums text-slate-400 dark:text-slate-500">
              {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
          </div>

          <p className="mt-4 text-base leading-relaxed text-slate-700 sm:text-lg sm:leading-8 dark:text-slate-200">
            {paragraph}
          </p>
        </div>
      </div>
    </motion.article>
  );
}

function PinnedStorySection({
  settings,
  indexLabel,
}: {
  settings: AboutSettings;
  indexLabel?: string;
}) {
  const chapters = settings.story.content.filter((item) => item.trim().length > 0);
  const containerRef = useRef<HTMLElement>(null);
  const isMountedRef = useRef(false);
  const [activeChapter, setActiveChapter] = useState(0);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 65,
    damping: 22,
    restDelta: 0.001,
  });

  // Subtle title entrance as pinning begins
  const titleY = useTransform(smoothProgress, [0, 0.14], [18, 0]);
  const titleOpacity = useTransform(smoothProgress, [0, 0.12], [0.7, 1]);
  const lineScaleX = useTransform(smoothProgress, [0.04, 0.22], [0, 1]);

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    if (!isMountedRef.current || chapters.length <= 1) return;
    const normalized = Math.max(0, Math.min(1, (latest - 0.08) / 0.84));
    const idx = Math.min(
      chapters.length - 1,
      Math.max(0, Math.round(normalized * (chapters.length - 1)))
    );
    setActiveChapter((prev) => (prev === idx ? prev : idx));
  });

  const runwayHeightVh = Math.max(240, chapters.length * 95);

  return (
    <section
      ref={containerRef}
      id="story"
      style={{ ['--story-runway' as string]: `${runwayHeightVh}vh` }}
      className="relative bg-[#F5F7FA] dark:bg-slate-900/60 lg:h-[var(--story-runway)]"
    >
      {/* Desktop Pinned Viewport */}
      <div className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:items-center lg:overflow-hidden lg:px-8">
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-12">
          {/* Left Column: Pinned Title, Chapter Dial & Connector */}
          <div className="relative lg:col-span-5">
            {settings.story.badge && (
              <div className="flex items-center gap-3">
                {indexLabel && (
                  <span className="text-xs font-black tabular-nums tracking-[0.2em] text-slate-400 dark:text-slate-500">
                    {indexLabel}
                  </span>
                )}
                <span className="h-px w-8 bg-gradient-to-r from-[#207BFF] to-[#4EA5FF]" />
                <span className="text-xs font-bold tracking-[0.22em] text-[#207BFF] dark:text-[#4EA5FF]">
                  {settings.story.badge}
                </span>
              </div>
            )}

            <motion.h2
              style={{ y: titleY, opacity: titleOpacity }}
              className="mt-4 text-3xl font-black leading-[1.08] tracking-tight text-slate-900 xl:text-[2.75rem] dark:text-white"
            >
              {settings.story.title}
            </motion.h2>

            {/* Clean Story Photo Thumbnail + Chapter Progress */}
            <div className="mt-7 flex items-center gap-5">
              {settings.story.image && (
                <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-slate-900/5 dark:bg-slate-950 dark:ring-white/10">
                  <Image
                    src={settings.story.image}
                    alt={settings.story.title}
                    fill
                    sizes="128px"
                    unoptimized={isRemoteMedia(settings.story.image)}
                    className="object-cover"
                  />
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {chapters.map((_, idx) => (
                  <span
                    key={`story-pill-${idx}`}
                    className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-black tracking-wider transition-all duration-300 ${activeChapter === idx
                      ? 'bg-[#207BFF] text-white shadow-sm dark:bg-[#4EA5FF] dark:text-slate-950'
                      : 'bg-white text-slate-500 ring-1 ring-slate-200 dark:bg-slate-950 dark:text-slate-400 dark:ring-slate-800'
                      }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                ))}
              </div>
            </div>

            {/* Horizontal Connector Line to Active Card */}
            <motion.div
              aria-hidden="true"
              style={{ scaleX: lineScaleX, originX: 0 }}
              className="mt-7 hidden h-px w-full bg-gradient-to-r from-[#207BFF] via-[#4EA5FF] to-[#4EA5FF]/20 lg:block"
            />
          </div>

          {/* Right Column: Sequentially Animated Story Cards */}
          <div className="relative h-[440px] lg:col-span-7">
            {chapters.map((paragraph, index) => (
              <StoryChapterCard
                key={`pinned-${index}-${paragraph.slice(0, 20)}`}
                paragraph={paragraph}
                badge={settings.story.badge}
                index={index}
                total={chapters.length}
                smoothProgress={smoothProgress}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Clean Stacked Layout */}
      <div className="px-6 py-20 sm:px-8 lg:hidden">
        <div className="mx-auto max-w-3xl">
          {settings.story.badge && (
            <div className="flex items-center gap-3">
              {indexLabel && (
                <span className="text-xs font-black tabular-nums tracking-[0.2em] text-slate-400 dark:text-slate-500">
                  {indexLabel}
                </span>
              )}
              <span className="h-px w-8 bg-gradient-to-r from-[#207BFF] to-[#4EA5FF]" />
              <span className="text-xs font-bold tracking-[0.22em] text-[#207BFF] dark:text-[#4EA5FF]">
                {settings.story.badge}
              </span>
            </div>
          )}

          <h2 className="mt-4 text-3xl font-black leading-[1.08] tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {settings.story.title}
          </h2>

          {settings.story.image && (
            <div className="relative mt-8 aspect-[16/10] w-full overflow-hidden rounded-2xl bg-white shadow-lg dark:bg-slate-950">
              <Image
                src={settings.story.image}
                alt={settings.story.title}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                unoptimized={isRemoteMedia(settings.story.image)}
                className="object-cover"
              />
            </div>
          )}

          <div className="mt-8 space-y-4">
            {chapters.map((paragraph, index) => (
              <motion.article
                key={`mobile-${index}-${paragraph.slice(0, 20)}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.6, delay: index * 0.1, ease: EASE }}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950"
              >
                <span className="text-[11px] font-black tracking-[0.18em] text-[#207BFF] dark:text-[#4EA5FF]">
                  {settings.story.badge ? `${settings.story.badge} · ` : ''}
                  {String(index + 1).padStart(2, '0')}
                </span>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                  {paragraph}
                </p>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function AboutClientView({
  settings,
  profileLocations,
  mapLink,
  heroImage,
}: AboutClientViewProps) {
  const enabledIds = new Set(
    settings.sections.filter((section) => section.enabled).map((section) => section.id)
  );

  /**
   * Fixed design order driven by enabled CMS sections.
   */
  const orderedIds: SectionId[] = SECTION_ORDER.filter((id) => enabledIds.has(id));

  const sectionIndex = (id: string) => {
    const i = orderedIds.indexOf(id as SectionId);
    return i >= 0 ? String(i + 1).padStart(2, '0') : undefined;
  };

  const heroCtaHref = enabledIds.has('story')
    ? '#story'
    : enabledIds.has('values')
      ? '#values'
      : '#cta';

  const renderSection = (id: SectionId) => {
    if (id === 'hero') {
      return (
        <section
          key={id}
          id={id}
          className="relative overflow-hidden bg-white px-6 pb-24 pt-16 sm:px-8 sm:pt-20 lg:pb-28 lg:pt-24 dark:bg-slate-950"
        >
          <div className="relative mx-auto grid max-w-7xl items-stretch gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-14">
            {/* Left Column: Clean Editorial Photo */}
            <InView
              direction="left"
              delay={0.1}
              distance={36}
              className="lg:col-span-5"
            >
              <HeroVisual heroImage={heroImage} title={settings.hero.title} />
            </InView>

            {/* Right Column: Editorial Copy + Bento Sub-Grid */}
            <div className="flex flex-col justify-between gap-8 lg:col-span-7">
              <div>
                {settings.hero.badge && (
                  <InView direction="right" delay={0.05} distance={24}>
                    <div className="flex items-center gap-3">
                      <span className="h-px w-8 bg-gradient-to-r from-[#207BFF] to-[#4EA5FF]" />
                      <span className="text-xs font-bold tracking-[0.22em] text-[#207BFF] sm:text-sm dark:text-[#4EA5FF]">
                        {settings.hero.badge}
                      </span>
                    </div>
                  </InView>
                )}

                <h1 className="mt-4 text-[2.25rem] font-black leading-[1.06] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] dark:text-white">
                  <GradientSplitTitle text={settings.hero.title} delay={0.12} />
                </h1>

                {settings.hero.subtitle && (
                  <InView direction="right" delay={0.22} distance={26}>
                    <p className="mt-4 text-base font-semibold leading-snug text-slate-700 sm:text-lg dark:text-slate-200">
                      {highlightTitle(settings.hero.subtitle)}
                    </p>
                  </InView>
                )}

                {settings.hero.description && (
                  <InView direction="up" delay={0.32} distance={20}>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base sm:leading-7 dark:text-slate-300">
                      {settings.hero.description}
                    </p>
                  </InView>
                )}

                {settings.cta.btnText && (
                  <InView direction="up" delay={0.42} distance={20}>
                    <div className="mt-6">
                      <Magnet strength={0.22}>
                        <a
                          href={heroCtaHref}
                          className="group inline-flex items-center gap-3 rounded-full bg-[#207BFF] px-6 py-3.5 text-xs font-bold tracking-[0.14em] text-white shadow-[0_16px_36px_-14px_rgba(32,123,255,0.45)] transition-all duration-300 hover:bg-[#4EA5FF] dark:bg-[#4EA5FF] dark:text-slate-950 dark:hover:bg-[#207BFF] dark:hover:text-white"
                        >
                          <span>{settings.cta.btnText}</span>
                          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                        </a>
                      </Magnet>
                    </div>
                  </InView>
                )}
              </div>

              {/* Bottom Bento Sub-Grid: Secondary Image + Stacked Stats */}
              {(settings.story.image || settings.values.items[0] || settings.stats.length > 0) && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {settings.story.image ? (
                    <InView direction="up" delay={0.35} distance={24}>
                      <div className="group relative h-full min-h-[210px] overflow-hidden rounded-[1.5rem] bg-[#F5F7FA] shadow-[0_18px_40px_-24px_rgba(15,23,42,0.2)] ring-1 ring-slate-900/5 dark:bg-slate-900 dark:ring-white/10">
                        <Image
                          src={settings.story.image}
                          alt={settings.story.title}
                          fill
                          sizes="(max-width: 640px) 100vw, 28vw"
                          unoptimized={isRemoteMedia(settings.story.image)}
                          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-[1.05]"
                        />
                      </div>
                    </InView>
                  ) : settings.values.items[0] ? (
                    <InView direction="up" delay={0.35} distance={24}>
                      <div className="flex h-full min-h-[210px] flex-col justify-between rounded-[1.5rem] border border-[#4EA5FF]/35 bg-gradient-to-br from-[#F5F7FA] via-white to-[#4EA5FF]/15 p-6 dark:border-[#4EA5FF]/25 dark:from-slate-900 dark:via-slate-900 dark:to-[#0c2348]">
                        <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#207BFF] to-[#4EA5FF] text-white shadow-sm">
                          <DynamicLucideIcon
                            name={settings.values.items[0].icon}
                            className="h-5 w-5"
                          />
                        </span>
                        <div className="mt-4">
                          <p className="text-base font-black text-slate-900 dark:text-white">
                            {settings.values.items[0].title}
                          </p>
                          {settings.values.items[0].description && (
                            <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                              {settings.values.items[0].description}
                            </p>
                          )}
                        </div>
                      </div>
                    </InView>
                  ) : null}

                  {settings.stats.length > 0 && (
                    <InView direction="up" delay={0.45} distance={24}>
                      <div className="grid h-full grid-cols-1 gap-4 rounded-[1.5rem] border border-slate-200/80 bg-gradient-to-br from-[#F5F7FA] via-white to-[#4EA5FF]/15 p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.16)] sm:grid-cols-2 sm:p-6 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-[#0c2348]">
                        {settings.stats.map((st) => (
                          <div
                            key={`${st.value}-${st.label}`}
                            className="flex flex-col justify-center rounded-xl border border-slate-100 bg-white/80 p-3.5 shadow-xs dark:border-slate-800/80 dark:bg-slate-950/60"
                          >
                            <p className="bg-gradient-to-r from-[#207BFF] to-[#4EA5FF] bg-clip-text text-xl font-black tracking-tight text-transparent sm:text-2xl dark:from-[#4EA5FF] dark:to-[#207BFF]">
                              <AnimatedStatValue value={st.value} />
                            </p>
                            <p className="mt-1 text-[10px] font-bold tracking-[0.14em] text-slate-700 dark:text-slate-200">
                              {st.label}
                            </p>
                            {st.description && (
                              <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                                {st.description}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </InView>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }

    if (id === 'story') {
      return (
        <PinnedStorySection
          key={id}
          settings={settings}
          indexLabel={sectionIndex('story')}
        />
      );
    }

    if (id === 'values') {
      return (
        <ValuesFlowSection
          key={id}
          settings={settings}
          indexLabel={sectionIndex('values')}
        />
      );
    }

    if (id === 'team') {
      return (
        <section
          key={id}
          id={id}
          className="bg-[#F5F7FA] px-6 py-20 sm:px-8 lg:py-28 dark:bg-slate-900/60"
        >
          <div className="mx-auto max-w-7xl">
            <Reveal direction="up">
              <SectionHeading
                badge={settings.team.badge}
                title={settings.team.title}
                subtitle={settings.team.subtitle}
                align="center"
                index={sectionIndex('team')}
              />
            </Reveal>
            <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {settings.team.members
                .filter((member) => member.name.trim())
                .map((member, i) => (
                  <TeamMemberCard key={member.id} member={member} index={i} />
                ))}
            </div>
          </div>
        </section>
      );
    }

    if (id === 'locations') {
      const locIndex = sectionIndex('locations');
      const officeGridCols =
        profileLocations.length === 1
          ? 'max-w-2xl mx-auto'
          : profileLocations.length >= 3
            ? 'md:grid-cols-2 lg:grid-cols-3'
            : 'md:grid-cols-2';

      return (
        <section
          key={id}
          id={id}
          className="relative overflow-hidden bg-white px-6 py-20 sm:px-8 lg:py-28 dark:bg-slate-950"
        >
          <div className="relative mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              {settings.locations.badge && (
                <InView direction="up" delay={0.05} distance={18}>
                  <div className="inline-flex items-center gap-3">
                    {locIndex && (
                      <span className="text-xs font-black tabular-nums tracking-[0.2em] text-slate-400 dark:text-slate-500">
                        {locIndex}
                      </span>
                    )}
                    <span className="h-px w-8 bg-gradient-to-r from-[#207BFF] to-[#4EA5FF]" />
                    <span className="text-xs font-bold tracking-[0.22em] text-[#207BFF] dark:text-[#4EA5FF]">
                      {settings.locations.badge}
                    </span>
                  </div>
                </InView>
              )}

              <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl lg:text-[2.75rem] dark:text-white">
                <GradientSplitTitle text={settings.locations.title} delay={0.1} />
              </h2>

              {settings.locations.subtitle && (
                <InView direction="up" delay={0.18} distance={18}>
                  <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                    {settings.locations.subtitle}
                  </p>
                </InView>
              )}
            </div>

            {profileLocations.length > 0 && (
              <div className={`mt-12 grid gap-6 ${officeGridCols}`}>
                {profileLocations.map((office, i) => (
                  <motion.article
                    key={office.id}
                    initial={{ opacity: 0, y: 24, x: i % 2 === 0 ? -16 : 16 }}
                    whileInView={{ opacity: 1, y: 0, x: 0 }}
                    viewport={VIEWPORT}
                    transition={{ duration: 0.7, delay: i * 0.1, ease: EASE }}
                    className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-gradient-to-br from-[#F5F7FA] via-white to-[#4EA5FF]/10 p-7 shadow-[0_18px_40px_-28px_rgba(15,23,42,0.18)] transition-all duration-500 hover:-translate-y-1 hover:border-[#4EA5FF]/80 hover:shadow-[0_28px_56px_-26px_rgba(32,123,255,0.24)] sm:p-8 dark:border-slate-800 dark:from-slate-900 dark:via-slate-950 dark:to-[#0c2348]/40 dark:hover:border-[#4EA5FF]/50"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-[#207BFF] to-[#4EA5FF] transition-transform duration-500 group-hover:scale-x-100"
                    />

                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#207BFF] to-[#4EA5FF] text-white shadow-md shadow-[#207BFF]/20 transition-transform duration-500 group-hover:scale-105 group-hover:rotate-3">
                            <MapPin className="h-5 w-5" />
                          </span>
                          <h3 className="text-lg font-black leading-snug text-slate-900 sm:text-xl dark:text-white">
                            {office.title}
                          </h3>
                        </div>
                        <span className="text-xs font-black tabular-nums tracking-[0.2em] text-slate-300 dark:text-slate-700">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                      </div>

                      <p className="mt-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {office.address}
                      </p>

                      {office.businessHours && (
                        <p className="mt-3 inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                          <Clock className="h-3.5 w-3.5 shrink-0 text-[#207BFF] dark:text-[#4EA5FF]" />
                          <span>{office.businessHours}</span>
                        </p>
                      )}

                      {(office.phone || office.email) && (
                        <div className="mt-5 flex flex-wrap gap-2.5">
                          {office.phone && (
                            <a
                              href={`tel:${office.phone.replace(/[^\d+]/g, '')}`}
                              className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 transition-colors hover:border-[#4EA5FF] hover:bg-[#F5F7FA] hover:text-[#207BFF] dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-[#4EA5FF]/60 dark:hover:text-[#4EA5FF]"
                            >
                              <Phone className="h-3.5 w-3.5 text-[#207BFF] dark:text-[#4EA5FF]" />
                              <span>{office.phone}</span>
                            </a>
                          )}
                          {office.email && (
                            <a
                              href={`mailto:${office.email}`}
                              className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 transition-colors hover:border-[#4EA5FF] hover:bg-[#F5F7FA] hover:text-[#207BFF] dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-[#4EA5FF]/60 dark:hover:text-[#4EA5FF]"
                            >
                              <Mail className="h-3.5 w-3.5 text-[#207BFF] dark:text-[#4EA5FF]" />
                              <span>{office.email}</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.article>
                ))}
              </div>
            )}

            {mapLink && (
              <Reveal direction="up" className="mt-10 text-center">
                <a
                  href={mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2.5 rounded-full border border-slate-200 bg-white px-6 py-3 text-xs font-black tracking-[0.14em] text-slate-800 shadow-sm transition-all duration-300 hover:border-[#4EA5FF] hover:bg-[#F5F7FA] hover:text-[#207BFF] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#4EA5FF]/60 dark:hover:text-[#4EA5FF]"
                >
                  <MapPin className="h-4 w-4 text-[#207BFF] dark:text-[#4EA5FF]" />
                  <span>Open in Google Maps</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </a>
              </Reveal>
            )}
          </div>
        </section>
      );
    }

    if (id === 'cta') {
      return (
        <section
          key={id}
          id={id}
          className="relative overflow-hidden bg-white px-6 py-20 text-center sm:px-8 lg:py-24 dark:bg-slate-950"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-950 via-[#081730] to-slate-950"
          />
          <Reveal direction="up" className="relative">
            <div className="mx-auto max-w-3xl">
              <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
                <SplitText text={settings.cta.title} mode="word" stagger={0.05} />
              </h2>
              <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {settings.cta.description}
              </p>
              <div className="mt-9 flex justify-center">
                <Magnet strength={0.3}>
                  <Link
                    href={settings.cta.btnLink || '/contact-us'}
                    className="group inline-flex items-center gap-3 rounded-full bg-white px-8 py-3.5 text-sm font-black text-slate-900 shadow-[0_20px_44px_-18px_rgba(255,255,255,0.35)] transition-all duration-300 hover:bg-[#207BFF] hover:text-white hover:shadow-[0_20px_44px_-18px_rgba(32,123,255,0.55)]"
                  >
                    {settings.cta.btnText}
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-white transition-transform duration-300 group-hover:rotate-45 group-hover:bg-white group-hover:text-slate-900 dark:bg-[#207BFF] dark:group-hover:bg-white">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </Link>
                </Magnet>
              </div>
            </div>
          </Reveal>
        </section>
      );
    }

    return null;
  };

  return (
    <main className="relative overflow-x-clip">
      <HeroAttachedPurposeCards settings={settings} />
      {orderedIds.map((id) => renderSection(id))}
    </main>
  );
}
