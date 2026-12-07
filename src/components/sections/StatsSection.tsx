'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Tilt } from '@/components/motion/Tilt';
import type { HomepageSettings } from '@/lib/homepage';

interface NumericToken {
  start: number;
  end: number;
  target: number;
  decimals: number;
  useCommas: boolean;
}

function parseStatTokens(raw: string): NumericToken[] {
  const tokens: NumericToken[] = [];
  const regex = /\d[\d,]*(?:\.\d+)?/g;
  let match: RegExpExecArray | null = regex.exec(raw);
  while (match !== null) {
    const str = match[0];
    const dotIdx = str.indexOf('.');
    const decimals = dotIdx >= 0 ? str.length - dotIdx - 1 : 0;
    const useCommas = str.includes(',');
    const target = Number(str.replace(/,/g, ''));
    if (Number.isFinite(target)) {
      tokens.push({
        start: match.index,
        end: match.index + str.length,
        target,
        decimals,
        useCommas,
      });
    }
    match = regex.exec(raw);
  }
  return tokens;
}

function formatTokenValue(value: number, decimals: number, useCommas: boolean): string {
  const fixed = decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
  if (!useCommas) return fixed;
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
}

function AnimatedStatValue({ value }: { value: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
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

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isInView, value]);

  return (
    <p
      ref={ref}
      className="bg-gradient-to-r from-white via-[#F5F7FA] to-[#4EA5FF] bg-clip-text text-3xl font-black tracking-tight tabular-nums text-transparent sm:text-4xl"
    >
      {displayValue}
    </p>
  );
}

export function StatsSection({ stats }: { stats: HomepageSettings['stats'] }) {
  if (stats.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-slate-950 via-[#0b1f3f] to-slate-950 py-16">
      <div className="relative mx-auto grid max-w-7xl grid-cols-2 gap-4 px-6 sm:gap-6 sm:px-10 lg:grid-cols-4 lg:px-12">
        {stats.map((stat, index) => (
          <motion.div
            key={`${stat.value}-${stat.label}`}
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.6, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <Tilt maxTilt={7} scale={1.02} className="h-full rounded-2xl">
              <div className="group relative h-full overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-6 text-center backdrop-blur-sm transition-all duration-500 hover:border-[#4EA5FF]/50 hover:bg-white/[0.1] hover:shadow-[0_18px_36px_-14px_rgba(32,123,255,0.35)]">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-[#207BFF] to-[#4EA5FF] transition-transform duration-500 group-hover:scale-x-100"
                />
                <AnimatedStatValue value={stat.value} />
                <p className="mt-2 text-sm font-bold text-white">{stat.label}</p>
                {stat.description && (
                  <p className="mt-1 text-xs text-slate-300">{stat.description}</p>
                )}
              </div>
            </Tilt>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
