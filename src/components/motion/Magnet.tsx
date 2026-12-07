'use client';

import React, { useRef } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'framer-motion';

interface MagnetProps {
  children: React.ReactNode;
  className?: string;
  strength?: number; // pointer influence (0.1 subtle → 1 aggressive)
  onClick?: () => void;
}

const SPRING = { damping: 16, stiffness: 160, mass: 0.12 };

/**
 * Pointer-reactive button wrapper: instead of sliding toward the cursor,
 * it tilts in 3D and carries a spotlight glow that tracks the pointer.
 */
export function Magnet({
  children,
  className = '',
  strength = 0.35,
  onClick,
}: MagnetProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const rotateX = useSpring(0, SPRING);
  const rotateY = useSpring(0, SPRING);
  const glowX = useSpring(50, SPRING);
  const glowY = useSpring(50, SPRING);

  const glow = useMotionTemplate`radial-gradient(340px circle at ${glowX}% ${glowY}%, rgba(56,189,248,0.26), rgba(99,102,241,0.10) 45%, transparent 68%)`;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rotateX.set((0.5 - py) * 18 * strength);
    rotateY.set((px - 0.5) * 22 * strength);
    glowX.set(px * 100);
    glowY.set(py * 100);
  };

  const handleLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    glowX.set(50);
    glowY.set(50);
  };

  return (
    <motion.div
      ref={ref}
      onClick={onClick}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ rotateX, rotateY, transformPerspective: 700 }}
      whileHover={{ scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className={`group/magnet relative will-change-transform ${className}`}
    >
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/magnet:opacity-100"
        style={{ backgroundImage: glow }}
      />
      <span className="relative block">{children}</span>
    </motion.div>
  );
}
