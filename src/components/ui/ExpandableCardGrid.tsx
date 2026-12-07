'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Magnet } from '@/components/motion/Magnet';

export function ExpandableCardGrid({
  items,
  initialLimit = 6,
  className = 'grid gap-5 md:grid-cols-2 xl:grid-cols-3',
}: {
  items: React.ReactNode[];
  initialLimit?: number;
  className?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const hasMore = items.length > initialLimit;
  const visibleItems = expanded ? items : items.slice(0, initialLimit);

  return (
    <>
      <div className={className}>{visibleItems}</div>

      {hasMore && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 flex justify-center"
        >
          <Magnet strength={0.25}>
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-full bg-[#207BFF] px-7 py-3 text-xs font-bold tracking-wider text-white shadow-md shadow-[#207BFF]/25 transition-all duration-300 hover:scale-[1.03] hover:bg-[#4EA5FF] active:scale-[0.98] cursor-pointer sm:text-sm"
            >
              <span>{expanded ? 'Show Less' : 'Show More'}</span>
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </Magnet>
        </motion.div>
      )}
    </>
  );
}
