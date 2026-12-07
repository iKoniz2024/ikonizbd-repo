import React from 'react';

export default function Loading() {
  return (
    <div className="relative min-h-[70vh] flex flex-col items-center justify-center p-8 bg-white dark:bg-slate-950 overflow-hidden">
      <div className="relative w-12 h-12">
        <span className="absolute inset-0 rounded-full border-2 border-t-[#207BFF] dark:border-t-[#4EA5FF] border-r-transparent border-b-[#4EA5FF] dark:border-b-[#207BFF] border-l-transparent animate-spin" />
      </div>

      <p className="mt-4 text-sm font-medium text-slate-500 dark:text-slate-400">
        Loading...
      </p>
    </div>
  );
}
