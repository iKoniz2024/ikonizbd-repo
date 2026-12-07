'use client';

import React from 'react';

export type GlowTheme = 'sky' | 'amber' | 'indigo' | 'emerald' | 'purple' | 'cyan' | 'rose' | 'rainbow';
export type GlowMode = 'auto' | 'hover';

interface GlowingBorderCardProps {
  children: React.ReactNode;
  className?: string;
  theme?: GlowTheme;
  mode?: GlowMode; // 'auto' (always active) or 'hover' (activates when mouse hovers)
  borderWidth?: number; // px, default 2
  borderRadius?: string; // tailwind rounded class, default 'rounded-3xl'
  innerRadius?: string; // tailwind rounded class, default 'rounded-[calc(1.5rem-2px)]'
  speed?: string; // animation duration e.g. '3.5s', '4s'
  glowOpacity?: number; // opacity of the ambient blur glow (0 to 1), default 0.65
  classNameInner?: string;
  active?: boolean;
}

const THEME_GRADIENTS: Record<GlowTheme, { beam: string; aura: string }> = {
  sky: {
    beam: 'conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 270deg, #38bdf8 320deg, #60a5fa 360deg)',
    aura: 'conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 270deg, #38bdf8 320deg, #60a5fa 360deg)',
  },
  cyan: {
    beam: 'conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 260deg, #22d3ee 315deg, #38bdf8 360deg)',
    aura: 'conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 260deg, #22d3ee 315deg, #38bdf8 360deg)',
  },
  amber: {
    beam: 'conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 260deg, #f59e0b 315deg, #facc15 360deg)',
    aura: 'conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 260deg, #f59e0b 315deg, #facc15 360deg)',
  },
  indigo: {
    beam: 'conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 260deg, #6366f1 315deg, #818cf8 360deg)',
    aura: 'conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 260deg, #6366f1 315deg, #818cf8 360deg)',
  },
  emerald: {
    beam: 'conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 260deg, #2563eb 315deg, #38bdf8 360deg)',
    aura: 'conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 260deg, #2563eb 315deg, #38bdf8 360deg)',
  },
  purple: {
    beam: 'conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 260deg, #a855f7 315deg, #c084fc 360deg)',
    aura: 'conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 260deg, #a855f7 315deg, #c084fc 360deg)',
  },
  rose: {
    beam: 'conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 260deg, #f43f5e 315deg, #fb7185 360deg)',
    aura: 'conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 260deg, #f43f5e 315deg, #fb7185 360deg)',
  },
  rainbow: {
    beam: 'conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 240deg, #38bdf8 270deg, #a855f7 315deg, #f59e0b 360deg)',
    aura: 'conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 240deg, #38bdf8 270deg, #a855f7 315deg, #f59e0b 360deg)',
  },
};

export function GlowingBorderCard({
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
}: GlowingBorderCardProps) {
  const gradient = THEME_GRADIENTS[theme] || THEME_GRADIENTS.sky;

  if (!active) {
    return <div className={className}>{children}</div>;
  }

  const isHoverMode = mode === 'hover';

  return (
    <div
      className={`relative ${borderRadius} overflow-hidden group shadow-sm hover:shadow-2xl transition-all duration-300 ${
        isHoverMode ? 'border border-slate-200/90 dark:border-slate-800/90' : ''
      } ${className}`}
      style={{ padding: `${borderWidth}px` }}
    >
      {/* Revolving Sharp Conic Beam */}
      <div
        className={`absolute inset-[-150%] animate-border-spin pointer-events-none -z-10 transition-opacity duration-500 ${
          isHoverMode ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'
        }`}
        style={{
          background: gradient.beam,
          animationDuration: speed,
        }}
        aria-hidden="true"
      />

      {/* Revolving Ambient Glow Blur Aura */}
      <div
        className={`absolute inset-[-150%] animate-border-spin pointer-events-none blur-md -z-10 transition-opacity duration-500 ${
          isHoverMode
            ? 'opacity-0 group-hover:opacity-100'
            : 'opacity-100'
        }`}
        style={{
          background: gradient.aura,
          opacity: isHoverMode ? undefined : glowOpacity,
          animationDuration: speed,
        }}
        aria-hidden="true"
      />

      {/* Inner Card Container */}
      <div
        className={`relative ${innerRadius} ${classNameInner.includes('bg-') ? '' : 'bg-white dark:bg-slate-900'} h-full w-full flex flex-col justify-between overflow-hidden z-0 transition-colors ${classNameInner}`}
      >
        {children}
      </div>
    </div>
  );
}
