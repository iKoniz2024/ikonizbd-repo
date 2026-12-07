'use client';

import React, { useEffect, useRef, useState } from 'react';

export type RevealDirection =
  | 'up'
  | 'down'
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  | 'zoom'
  | 'zoom-in'
  | 'zoom-out'
  | 'flip-3d'
  | 'flip-up'
  | 'flip-down'
  | 'rotate-in'
  | 'swing-in'
  | 'popup'
  | 'fade';

interface ScrollRevealProps {
  children: React.ReactNode;
  direction?: RevealDirection;
  delay?: number; // milliseconds
  duration?: number; // milliseconds
  distance?: number; // pixels
  className?: string;
  once?: boolean;
}

export function ScrollReveal({
  children,
  direction = 'up',
  delay = 0,
  duration = 800,
  distance = 70,
  className = '',
  once = false,
}: ScrollRevealProps) {
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (once) {
            observer.unobserve(element);
          }
        } else if (!once) {
          // If once is false, reset when scrolled out so it animates again on scroll up/down
          setIsVisible(false);
        }
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [once]);

  // Compute initial hidden style based on direction with rich 3D perspective depth
  const getHiddenTransform = (): string => {
    switch (direction) {
      case 'down':
      case 'top':
        return `perspective(1100px) rotateX(14deg) translate3d(0, -${distance}px, -50px)`;
      case 'up':
      case 'bottom':
        return `perspective(1100px) rotateX(-14deg) translate3d(0, ${distance}px, -50px)`;
      case 'left':
        return `perspective(1100px) rotateY(-16deg) translate3d(-${distance}px, 0, -40px)`;
      case 'right':
        return `perspective(1100px) rotateY(16deg) translate3d(${distance}px, 0, -40px)`;
      case 'top-left':
        return `perspective(1100px) rotateX(12deg) rotateY(-12deg) translate3d(-${distance}px, -${distance}px, -40px) scale(0.92)`;
      case 'top-right':
        return `perspective(1100px) rotateX(12deg) rotateY(12deg) translate3d(${distance}px, -${distance}px, -40px) scale(0.92)`;
      case 'bottom-left':
        return `perspective(1100px) rotateX(-12deg) rotateY(-12deg) translate3d(-${distance}px, ${distance}px, -40px) scale(0.92)`;
      case 'bottom-right':
        return `perspective(1100px) rotateX(-12deg) rotateY(12deg) translate3d(${distance}px, ${distance}px, -40px) scale(0.92)`;
      case 'zoom':
      case 'zoom-in':
        return `perspective(1100px) scale(0.75) translateZ(-120px) rotateX(10deg)`;
      case 'zoom-out':
        return `perspective(1100px) scale(1.18) translateZ(80px) rotateX(-10deg)`;
      case 'flip-up':
        return `perspective(1100px) rotateX(-45deg) translate3d(0, -${distance}px, -60px)`;
      case 'flip-down':
      case 'flip-3d':
        return `perspective(1100px) rotateX(45deg) translate3d(0, ${distance}px, -60px)`;
      case 'rotate-in':
        return `perspective(1100px) rotate(-14deg) scale(0.85) translate3d(0, ${distance}px, -50px)`;
      case 'swing-in':
        return `perspective(1100px) rotateY(40deg) translate3d(0, 0, -60px) scale(0.88)`;
      case 'popup':
        return `perspective(900px) scale(0.55) translate3d(0, ${Math.round(distance * 0.6)}px, -140px) rotate(-7deg)`;
      case 'fade':
      default:
        return 'translate3d(0, 0, 0)';
    }
  };

  const currentTransform = isVisible
    ? 'translate3d(0, 0, 0) scale(1) rotateX(0deg) rotate(0deg) rotateY(0deg)'
    : getHiddenTransform();

  return (
    <div
      ref={elementRef}
      style={{
        transform: currentTransform,
        opacity: isVisible ? 1 : 0,
        transition: `transform ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, opacity ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
        willChange: 'transform, opacity',
      }}
      className={`transition-all ${className}`}
    >
      {children}
    </div>
  );
}
