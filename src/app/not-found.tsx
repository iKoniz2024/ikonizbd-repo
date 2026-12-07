import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="relative min-h-[78vh] flex flex-col items-center justify-center px-4 text-center bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
      <div
        className="relative w-20 h-20 rounded-3xl bg-gradient-to-br from-[#207BFF] to-[#4EA5FF] text-white flex items-center justify-center font-black text-3xl mb-6 shadow-2xl shadow-[#207BFF]/30 animate-rise-in"
        style={{ animationDelay: '0.05s', animationFillMode: 'both' }}
      >
        404
      </div>

      <h1
        className="text-3xl sm:text-4xl font-black tracking-tight mb-3 animate-rise-in"
        style={{ animationDelay: '0.18s', animationFillMode: 'both' }}
      >
        Page Not Found
      </h1>

      <p
        className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-9 leading-relaxed animate-rise-in"
        style={{ animationDelay: '0.3s', animationFillMode: 'both' }}
      >
        The page you requested could not be found or has been moved. Explore our digital services or return to the homepage.
      </p>

      <div
        className="flex flex-wrap items-center justify-center gap-3 animate-rise-in"
        style={{ animationDelay: '0.42s', animationFillMode: 'both' }}
      >
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#207BFF] hover:bg-[#4EA5FF] text-white font-bold text-xs tracking-wider shadow-lg shadow-[#207BFF]/25 transition-all duration-300 hover:scale-105 active:scale-95"
        >
          <Home className="w-4 h-4" />
          <span>Return Home</span>
        </Link>
        <Link
          href="/services"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F5F7FA] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs tracking-wider transition-all duration-300 hover:scale-105 active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Browse Services</span>
        </Link>
      </div>
    </div>
  );
}
