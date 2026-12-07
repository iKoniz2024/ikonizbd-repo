import React from 'react';

type Props = { className?: string; flip?: boolean };

export function PrivacyVaultCirclesAccent({ className = '' }: Props) {
  return (
    <svg viewBox="0 0 220 150" className={className} aria-hidden="true">
      <circle cx="110" cy="75" r="58" fill="none" stroke="currentColor" strokeOpacity=".28" strokeWidth="1.2" />
      <circle cx="110" cy="75" r="42" fill="none" stroke="#14b8a6" strokeOpacity=".7" strokeDasharray="5 7" />
      <circle cx="110" cy="75" r="25" fill="none" stroke="currentColor" strokeOpacity=".38" />
      <path d="M110 50 L132 62 V82 C132 101 123 115 110 123 C97 115 88 101 88 82 V62 Z" fill="none" stroke="#14b8a6" strokeOpacity=".9" strokeWidth="2" />
      <circle cx="110" cy="82" r="5" fill="#14b8a6" />
      <path d="M110 87 V105" stroke="#14b8a6" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function TermsBlueprintAccent({ className = '' }: Props) {
  return (
    <svg viewBox="0 0 220 150" className={className} aria-hidden="true">
      <rect x="22" y="18" width="176" height="114" rx="10" fill="none" stroke="currentColor" strokeOpacity=".32" strokeWidth="1.2" />
      <path d="M22 46 H198 M22 76 H198 M22 106 H198 M62 18 V132 M110 18 V132 M158 18 V132" stroke="currentColor" strokeOpacity=".16" strokeWidth="1" />
      <path d="M40 118 L86 72 L126 92 L180 38" fill="none" stroke="#6366f1" strokeOpacity=".82" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {[40,86,126,180].map((x, i) => (
        <circle key={x} cx={x} cy={[118,72,92,38][i]} r="4" fill={i === 3 ? '#6366f1' : 'currentColor'} fillOpacity={i === 3 ? 1 : .55} />
      ))}
    </svg>
  );
}

export function HomeViewfinderCornerAccent({ className = '' }: Props) {
  return (
    <svg viewBox="0 0 180 180" className={className} aria-hidden="true">
      <path d="M18 58 V18 H58 M122 18 H162 V58 M162 122 V162 H122 M58 162 H18 V122" fill="none" stroke="currentColor" strokeOpacity=".38" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="90" cy="90" r="38" fill="none" stroke="#38bdf8" strokeOpacity=".48" strokeWidth="1.2" />
      <path d="M90 52 V128 M52 90 H128" stroke="#38bdf8" strokeOpacity=".22" strokeWidth="1" />
      <circle cx="90" cy="90" r="5" fill="#38bdf8" fillOpacity=".9" />
    </svg>
  );
}

export function HomeBezierCornerAccent({ className = '', flip = false }: Props) {
  return (
    <svg viewBox="0 0 170 170" className={`${flip ? '-scale-x-100' : ''} ${className}`} aria-hidden="true">
      <path d="M12 132 C42 132 34 42 74 42 C114 42 108 132 158 132" fill="none" stroke="currentColor" strokeOpacity=".26" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M12 116 C48 116 44 58 82 58 C120 58 122 116 158 116" fill="none" stroke="#6366f1" strokeOpacity=".68" strokeWidth="2" strokeLinecap="round" />
      {[12,74,158].map((x, i) => (
        <circle key={x} cx={x} cy={[132,42,132][i]} r="4" fill={i === 1 ? '#6366f1' : 'currentColor'} fillOpacity={i === 1 ? 1 : .45} />
      ))}
      <circle cx="82" cy="58" r="3" fill="#6366f1" fillOpacity=".8" />
    </svg>
  );
}

export function HomeEditorialQuoteAccent({ className = '' }: Props) {
  return (
    <svg viewBox="0 0 180 150" className={className} aria-hidden="true">
      <path d="M22 76 C22 38 50 18 84 18 C118 18 146 38 146 76 C146 114 118 132 84 132 C50 132 22 114 22 76 Z" fill="none" stroke="currentColor" strokeOpacity=".26" strokeWidth="1.2" />
      <path d="M48 82 C48 58 64 42 84 42 C104 42 120 58 120 82 C120 106 104 120 84 120 C64 120 48 106 48 82 Z" fill="none" stroke="#38bdf8" strokeOpacity=".72" strokeWidth="1.8" />
      <path d="M78 66 C68 66 62 73 62 82 C62 91 68 98 78 98 M102 66 C92 66 86 73 86 82 C86 91 92 98 102 98" fill="none" stroke="#38bdf8" strokeOpacity=".8" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
