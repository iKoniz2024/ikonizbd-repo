'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

type MaskDirection = 'up' | 'down' | 'left' | 'right';

interface ImageMaskRevealProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  direction?: MaskDirection;
  delay?: number;
  duration?: number;
  kenBurns?: boolean;
  priority?: boolean;
  sizes?: string;
}

/**
 * Scroll-triggered image reveal: a clip-path curtain wipes the image in,
 * paired with a subtle zoom settle for a cinematic editorial feel.
 */
export function ImageMaskReveal({
  src,
  alt,
  className = '',
  imgClassName = '',
  direction = 'up',
  delay = 0,
  duration = 1100,
  kenBurns = false,
  priority = false,
  sizes = '(max-width: 768px) 100vw, 50vw',
}: ImageMaskRevealProps) {
  const [revealed, setRevealed] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.18, rootMargin: '0px 0px -60px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const clip = {
    up: 'inset(100% 0 0 0)',
    down: 'inset(0 0 100% 0)',
    left: 'inset(0 100% 0 0)',
    right: 'inset(0 0 0 100%)',
  }[direction];

  const isUnoptimized = src.startsWith('/api/media') || src.startsWith('/images/');

  return (
    <div
      ref={ref}
      className={`relative overflow-hidden ${className}`}
      style={{
        clipPath: revealed ? 'inset(0 0 0 0)' : clip,
        transition: `clip-path ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
        willChange: 'clip-path',
      }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        loading="eager"
        sizes={sizes}
        unoptimized={isUnoptimized}
        className={`object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          revealed ? 'scale-100' : 'scale-110'
        } ${kenBurns && revealed ? 'animate-ken-burns-slow' : ''} ${imgClassName}`}
      />
    </div>
  );
}
