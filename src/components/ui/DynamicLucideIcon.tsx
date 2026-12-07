import React from 'react';
import { icons } from 'lucide-react';

const ICON_ALIASES: Record<string, keyof typeof icons> = {
  CheckCircle: 'CircleCheck',
  CheckCircle2: 'CircleCheck',
  Edit3: 'PenLine',
  Zap: 'Zap',
  Sparkles: 'Sparkles',
};

export function resolveLucideIconName(name?: string): keyof typeof icons {
  if (!name) return 'Sparkles';
  if (name in icons) return name as keyof typeof icons;
  if (name in ICON_ALIASES) return ICON_ALIASES[name];
  return 'Sparkles';
}

export function DynamicLucideIcon({
  name,
  className = 'w-5 h-5',
}: {
  name?: string;
  className?: string;
}) {
  const resolvedName = resolveLucideIconName(name);
  const IconComponent = icons[resolvedName] || icons.Sparkles;
  return <IconComponent className={className} aria-hidden="true" />;
}
