'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { RefreshCw, Home, AlertTriangle } from 'lucide-react';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log unexpected production error
    console.error('[Production Runtime Error Caught]:', error);
  }, [error]);

  return (
    <div className="relative min-h-[78vh] flex flex-col items-center justify-center px-4 text-center bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute top-16 right-12 w-40 h-36 text-rose-500/20 pattern-slits pointer-events-none hidden sm:block"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.6, rotate: -12 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-16 h-16 rounded-2xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center mb-5 shadow-lg shadow-red-500/10"
      >
        <AlertTriangle className="w-8 h-8" />
      </motion.div>
      <motion.h1
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="text-3xl sm:text-4xl font-black tracking-tight mb-3"
      >
        Something went wrong
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.22, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-9 leading-relaxed"
      >
        We encountered an unexpected error processing your request. Our technical support team has been notified.
        {error?.digest && (
          <span className="block mt-2 font-mono text-xs text-slate-400">
            Error ID: {error.digest}
          </span>
        )}
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.32, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-wrap items-center justify-center gap-3"
      >
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#207BFF] hover:bg-[#4EA5FF] text-white font-bold text-xs tracking-wider shadow-lg shadow-[#207BFF]/25 transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Try Again</span>
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F5F7FA] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs tracking-wider transition-all duration-300 hover:scale-105 active:scale-95"
        >
          <Home className="w-4 h-4" />
          <span>Return Home</span>
        </Link>
      </motion.div>
    </div>
  );
}
