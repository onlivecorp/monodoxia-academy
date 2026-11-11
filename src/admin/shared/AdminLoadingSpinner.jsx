import React from 'react';

/**
 * Shared loading indicator for lazy admin tabs and async sections.
 */
export default function AdminLoadingSpinner({ message = 'Bölmə yüklənir...' }) {
  return (
    <div className="p-12 text-center text-xs font-mono text-slate-500 flex items-center justify-center gap-2">
      <span className="material-symbols-outlined text-[18px] animate-spin text-[#c5a059]">sync</span>
      <span>{message}</span>
    </div>
  );
}

