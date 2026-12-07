import React from 'react';

type MotifProps = { className?: string };

const line = {
  fill: 'none' as const,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

export function MotifWaveStack({ className = '' }: MotifProps) {
  return (
    <svg viewBox="0 0 240 160" className={className} aria-hidden="true">
      <path d="M8 118 C42 44 78 42 112 116 S178 168 232 50" stroke="currentColor" strokeOpacity=".28" strokeWidth="1.2" {...line} />
      <path d="M8 104 C48 32 86 58 118 104 S180 148 232 68" stroke="currentColor" strokeOpacity=".48" strokeWidth="1.4" {...line} />
      <path d="M8 88 C54 22 92 72 126 94 S184 126 232 88" stroke="#38bdf8" strokeOpacity=".9" strokeWidth="2" {...line} />
      <circle cx="126" cy="94" r="5" fill="#38bdf8" />
      <circle cx="126" cy="94" r="12" stroke="#38bdf8" strokeOpacity=".38" {...line} />
    </svg>
  );
}

export function MotifContour({ className = '' }: MotifProps) {
  return (
    <svg viewBox="0 0 240 170" className={className} aria-hidden="true">
      {[12, 24, 36, 48].map((inset) => (
        <ellipse key={inset} cx={120 - inset * 0.2} cy="84" rx={92 - inset} ry={58 - inset * 0.45} stroke="currentColor" strokeOpacity={0.18 + inset * 0.008} strokeWidth="1.2" {...line} />
      ))}
      <ellipse cx="120" cy="84" rx="14" ry="10" stroke="#38bdf8" strokeWidth="2" {...line} />
      <circle cx="120" cy="84" r="3" fill="#38bdf8" />
      <path d="M120 84 L176 42" stroke="#38bdf8" strokeOpacity=".75" strokeWidth="1.5" {...line} />
    </svg>
  );
}

export function MotifIsoCube({ className = '' }: MotifProps) {
  return (
    <svg viewBox="0 0 200 180" className={className} aria-hidden="true">
      <path d="M100 18 L164 56 V132 L100 170 L36 132 V56 Z" stroke="currentColor" strokeOpacity=".42" strokeWidth="1.4" {...line} />
      <path d="M100 18 V94 L164 132 M100 94 L36 132 M100 94 L100 170" stroke="#38bdf8" strokeOpacity=".82" strokeWidth="2" {...line} />
      <circle cx="100" cy="94" r="4" fill="#38bdf8" />
      <circle cx="100" cy="94" r="11" stroke="#38bdf8" strokeOpacity=".32" {...line} />
    </svg>
  );
}

export function MotifFilmStrip({ className = '' }: MotifProps) {
  return (
    <svg viewBox="0 0 200 170" className={className} aria-hidden="true">
      <rect x="54" y="12" width="92" height="146" rx="46" stroke="currentColor" strokeOpacity=".38" strokeWidth="1.4" {...line} />
      <rect x="72" y="30" width="56" height="110" rx="28" stroke="#38bdf8" strokeOpacity=".72" strokeWidth="1.8" {...line} />
      <circle cx="100" cy="85" r="17" stroke="currentColor" strokeOpacity=".5" strokeWidth="1.4" {...line} />
      <path d="M100 68 V102 M83 85 H117" stroke="#38bdf8" strokeOpacity=".9" strokeWidth="1.8" {...line} />
      <circle cx="100" cy="85" r="4" fill="#38bdf8" />
    </svg>
  );
}

export function MotifPriceTag({ className = '' }: MotifProps) {
  return (
    <svg viewBox="0 0 200 170" className={className} aria-hidden="true">
      <path d="M28 64 L84 18 H166 L178 112 L118 152 L28 118 Z" stroke="currentColor" strokeOpacity=".38" strokeWidth="1.4" {...line} />
      <path d="M28 64 H138 L178 112" stroke="#38bdf8" strokeOpacity=".82" strokeWidth="2" {...line} />
      {[58, 74, 90, 106, 122].map((x) => (
        <path key={x} d={`M${x} 38 V128`} stroke="currentColor" strokeOpacity={x === 90 ? '.75' : '.32'} strokeWidth={x === 90 ? '2' : '1.2'} {...line} />
      ))}
      <circle cx="84" cy="18" r="5" fill="#38bdf8" />
    </svg>
  );
}

export function MotifNodeMap({ className = '' }: MotifProps) {
  return (
    <svg viewBox="0 0 230 160" className={className} aria-hidden="true">
      {[[28,118],[74,44],[138,74],[196,34],[196,118],[96,132]].map(([x,y], i) => (
        <circle key={i} cx={x} cy={y} r={i === 2 ? 7 : 4} fill={i === 2 ? '#38bdf8' : 'currentColor'} fillOpacity={i === 2 ? 1 : .5} />
      ))}
      <path d="M28 118 L74 44 L138 74 L196 34 M138 74 L196 118 L96 132 L28 118" stroke="currentColor" strokeOpacity=".38" strokeWidth="1.3" {...line} />
      <path d="M74 44 L96 132 M138 74 L96 132" stroke="#38bdf8" strokeOpacity=".68" strokeWidth="1.6" {...line} />
      <circle cx="138" cy="74" r="16" stroke="#38bdf8" strokeOpacity=".32" strokeDasharray="3 5" {...line} />
    </svg>
  );
}

export function MotifKeyShield({ className = '' }: MotifProps) {
  return (
    <svg viewBox="0 0 180 180" className={className} aria-hidden="true">
      <circle cx="90" cy="90" r="72" stroke="currentColor" strokeOpacity=".28" strokeWidth="1.4" strokeDasharray="5 8" {...line} />
      <circle cx="90" cy="90" r="52" stroke="currentColor" strokeOpacity=".38" strokeWidth="1.4" {...line} />
      <path d="M90 54 L118 68 V96 C118 119 106 136 90 146 C74 136 62 119 62 96 V68 Z" stroke="#38bdf8" strokeOpacity=".82" strokeWidth="2" {...line} />
      <circle cx="90" cy="94" r="12" stroke="#38bdf8" strokeWidth="2" {...line} />
      <path d="M90 106 V126" stroke="#38bdf8" strokeWidth="3" {...line} />
    </svg>
  );
}

export function MotifClauseBraces({ className = '' }: MotifProps) {
  return (
    <svg viewBox="0 0 220 170" className={className} aria-hidden="true">
      <path d="M42 24 C26 24 26 70 26 85 C26 100 26 146 42 146 M178 24 C194 24 194 70 194 85 C194 100 194 146 178 146" stroke="#38bdf8" strokeOpacity=".75" strokeWidth="2" {...line} />
      {[48, 74, 100, 126].map((y, i) => (
        <g key={y}>
          <circle cx="58" cy={y} r="3" fill={i === 0 ? '#38bdf8' : 'currentColor'} fillOpacity={i === 0 ? 1 : .4} />
          <path d={`M70 ${y} H${150 - i * 14}`} stroke="currentColor" strokeOpacity=".42" strokeWidth="1.5" {...line} />
        </g>
      ))}
    </svg>
  );
}

export function MotifCornerTicks({ className = '' }: MotifProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <path d="M12 48 V12 H48 M72 12 H108 V48 M108 72 V108 H72 M48 108 H12 V72" stroke="currentColor" strokeOpacity=".48" strokeWidth="1.5" {...line} />
      <circle cx="60" cy="60" r="23" stroke="#38bdf8" strokeOpacity=".7" strokeDasharray="3 5" {...line} />
      <circle cx="60" cy="60" r="4" fill="#38bdf8" />
    </svg>
  );
}

export function MotifDialTicks({ className = '' }: MotifProps) {
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden="true">
      <circle cx="80" cy="80" r="58" stroke="currentColor" strokeOpacity=".22" strokeWidth="1.3" {...line} />
      {Array.from({ length: 20 }).map((_, i) => {
        const a = (i / 20) * Math.PI * 2;
        return (
          <path key={i} d={`M${80 + Math.cos(a) * 49} ${80 + Math.sin(a) * 49} L${80 + Math.cos(a) * (i % 5 === 0 ? 58 : 54)} ${80 + Math.sin(a) * (i % 5 === 0 ? 58 : 54)}`} stroke={i % 5 === 0 ? '#38bdf8' : 'currentColor'} strokeOpacity={i % 5 === 0 ? '.9' : '.38'} strokeWidth={i % 5 === 0 ? '2' : '1.2'} {...line} />
        );
      })}
      <path d="M80 80 L112 48" stroke="#38bdf8" strokeWidth="2" {...line} />
      <circle cx="80" cy="80" r="5" fill="#38bdf8" />
    </svg>
  );
}
