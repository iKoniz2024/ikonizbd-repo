'use client';

import React, { useRef } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'framer-motion';

interface TiltProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
  scale?: number;
  flip?: boolean;
}

const SPRING = { stiffness: 170, damping: 20, mass: 0.15 };

/**
 * 3D tilt card with a cursor-following light beam (instead of the old
 * fixed specular ellipse + sky shadow).
 */
export function Tilt({
  children,
  className = '',
  maxTilt = 12,
  glare = true,
  scale = 1.02,
  flip = false,
}: TiltProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const rotateX = useSpring(0, SPRING);
  const rotateY = useSpring(0, SPRING);
  const lift = useSpring(0, SPRING);
  const hoverScale = useSpring(1, SPRING);
  const beamX = useSpring(50, SPRING);
  const beamY = useSpring(50, SPRING);

  const beam = useMotionTemplate`radial-gradient(520px circle at ${beamX}% ${beamY}%, rgba(255,255,255,0.28), rgba(78,165,255,0.16) 34%, transparent 66%)`;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rotateX.set((0.5 - py) * maxTilt * 2);
    rotateY.set((px - 0.5) * maxTilt * 2);
    lift.set(-4);
    hoverScale.set(scale);
    beamX.set(px * 100);
    beamY.set(py * 100);
  };

  const handleLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    lift.set(0);
    hoverScale.set(1);
    beamX.set(50);
    beamY.set(50);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseEnter={() => {
        lift.set(-4);
        hoverScale.set(scale);
      }}
      onMouseLeave={handleLeave}
      style={{
        rotateX,
        rotateY,
        y: lift,
        scale: hoverScale,
        transformPerspective: 1000,
      }}
      className={`group relative will-change-transform ${flip ? '-scale-x-100' : ''} ${className}`}
    >
      <div style={{ transformStyle: 'preserve-3d' }} className="h-full w-full">
        {children}
      </div>

      {glare && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ backgroundImage: beam }}
        />
      )}
    </motion.div>
  );
}
