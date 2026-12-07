'use client';

import React from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'framer-motion';

export type SpotlightTheme =
  | 'sky'
  | 'amber'
  | 'indigo'
  | 'emerald'
  | 'purple'
  | 'cyan'
  | 'rose'
  | 'rainbow';

export type SpotlightMode = 'auto' | 'hover';

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  theme?: SpotlightTheme;
  mode?: SpotlightMode;
  borderWidth?: number;
  borderRadius?: string;
  innerRadius?: string;
  speed?: string; // ambient breath duration, e.g. '4s'
  glowOpacity?: number;
  classNameInner?: string;
  active?: boolean;
}

const THEME_COLORS: Record<SpotlightTheme, [string, string]> = {
  sky: ['#207BFF', '#4EA5FF'],
  cyan: ['#22d3ee', '#38bdf8'],
  amber: ['#f59e0b', '#facc15'],
  indigo: ['#6366f1', '#818cf8'],
  emerald: ['#10b981', '#38bdf8'],
  purple: ['#a855f7', '#c084fc'],
  rose: ['#f43f5e', '#fb7185'],
  rainbow: ['#38bdf8', '#a855f7'],
};

/**
 * Card with a static gradient hairline border and a soft ambient wash
 * that breathes. In hover mode a pointer-tracked spotlight blooms inside.
 * (Replaces the old rotating conic-beam borders.)
 */
export function SpotlightCard({
  children,
  className = '',
  theme = 'sky',
  mode = 'auto',
  borderWidth = 2,
  borderRadius = 'rounded-3xl',
  innerRadius = 'rounded-[calc(1.5rem-2px)]',
  speed = '4s',
  glowOpacity = 0.65,
  classNameInner = '',
  active = true,
}: SpotlightCardProps) {
  const [c1, c2] = THEME_COLORS[theme] || THEME_COLORS.sky;
  const mx = useSpring(50, { stiffness: 140, damping: 20 });
  const my = useSpring(50, { stiffness: 140, damping: 20 });
  const isHoverMode = mode === 'hover';

  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${mx}% ${my}%, ${c1}44, ${c2}18 40%, transparent 70%)`;

  if (!active) {
    return <div className={className}>{children}</div>;
  }

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - rect.left) / rect.width) * 100);
    my.set(((e.clientY - rect.top) / rect.height) * 100);
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={() => {
        mx.set(50);
        my.set(50);
      }}
      className={`group relative ${borderRadius} overflow-hidden transition-shadow duration-300 hover:shadow-[0_18px_50px_-24px_rgba(56,189,248,0.45)] ${
        isHoverMode ? 'border border-slate-200/90 dark:border-slate-800/90' : ''
      } ${className}`}
      style={{
        padding: `${borderWidth}px`,
        background: `linear-gradient(160deg, ${c1}66, ${c2}22 40%, rgba(148,163,184,0.14) 70%, ${c1}44)`,
      }}
    >
      {/* Ambient breathing wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(120% 90% at 50% -10%, ${c1}${isHoverMode ? '26' : '3a'}, transparent 60%)`,
          opacity: glowOpacity,
          animation: `breathe ${speed} ease-in-out infinite`,
        }}
      />

      {/* Pointer-tracked spotlight (hover mode) */}
      {isHoverMode && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ backgroundImage: spotlight }}
        />
      )}

      {/* Static hairline highlight along the top edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-px h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${c1}99, transparent)` }}
      />

      <div
        className={`relative ${innerRadius} ${
          classNameInner.includes('bg-') ? '' : 'bg-white dark:bg-slate-900'
        } h-full w-full flex flex-col justify-between overflow-hidden z-0 transition-colors ${classNameInner}`}
      >
        {children}
      </div>
    </div>
  );
}
