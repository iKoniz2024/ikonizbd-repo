'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

interface ParallaxLayerProps {
  children: React.ReactNode;
  yRange?: [number, number];
  xRange?: [number, number];
  scaleRange?: [number, number];
  zRange?: [number, number];
  disableZDepth?: boolean;
  className?: string;
  offset?: NonNullable<Parameters<typeof useScroll>[0]>['offset'];
}

/**
 * GPU-accelerated, spring-smoothed 3D scroll parallax layer.
 * As elements travel upward out of the viewport while scrolling down, they recede
 * along the Z-axis (translateZ + scale + subtle rotateX + opacity fade) into 3D depth,
 * and smoothly emerge back forward when reverse-scrolling.
 */
export function ParallaxLayer({
  children,
  yRange = [0, 0],
  xRange = [0, 0],
  scaleRange,
  zRange,
  disableZDepth = false,
  className = '',
  offset = ['start end', 'end start'],
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset,
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 28,
    mass: 0.15,
  });

  const yFactor = prefersReducedMotion ? 0 : isMobile ? 0.55 : 1;
  const xFactor = prefersReducedMotion ? 0 : isMobile ? 0.35 : 1;
  const depthFactor = prefersReducedMotion || disableZDepth ? 0 : isMobile ? 0.6 : 1;

  const y = useTransform(smoothProgress, [0, 1], [
    yRange[0] * yFactor,
    yRange[1] * yFactor,
  ]);
  const x = useTransform(smoothProgress, [0, 1], [
    xRange[0] * xFactor,
    xRange[1] * xFactor,
  ]);

  // 3D Z-axis recession as element travels upward (progress 0.55 -> 1.0)
  const zEnd = zRange ? zRange[1] : -360 * depthFactor;
  const zStart = zRange ? zRange[0] : 0;
  const z = useTransform(
    smoothProgress,
    [0, 0.52, 1],
    [zStart, 0, zEnd]
  );

  const scaleMid = scaleRange ? (scaleRange[0] + scaleRange[1]) / 2 : 1;
  const scaleStart = scaleRange ? scaleRange[0] : 1;
  const scaleEnd = depthFactor > 0 ? 0.72 : scaleRange ? scaleRange[1] : 1;
  const scale = useTransform(
    smoothProgress,
    [0, 0.52, 1],
    prefersReducedMotion ? [1, 1, 1] : [scaleStart, scaleMid, scaleEnd]
  );

  const rotateX = useTransform(
    smoothProgress,
    [0, 0.52, 1],
    depthFactor > 0 ? [0, 0, 10 * depthFactor] : [0, 0, 0]
  );

  const opacity = useTransform(
    smoothProgress,
    [0, 0.58, 0.88, 1],
    depthFactor > 0 ? [1, 1, 0.45, 0.12] : [1, 1, 1, 1]
  );

  return (
    <div
      ref={ref}
      style={{ perspective: 1100, transformStyle: 'preserve-3d' }}
      className={`min-w-0 ${className}`}
    >
      <motion.div
        style={{ y, x, z, scale, rotateX, opacity, transformStyle: 'preserve-3d' }}
        className="w-full min-w-0 h-full will-change-transform transform-gpu"
      >
        {children}
      </motion.div>
    </div>
  );
}
