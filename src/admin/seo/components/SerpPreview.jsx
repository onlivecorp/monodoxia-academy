import React, { useState } from 'react';

export default function SerpPreview({
  title = '',
  description = '',
  url = 'https://monodoxia.academy',
  siteName = 'Monodoxia Academy'
}) {
  const [device, setDevice] = useState('desktop'); // desktop | mobile

  const displayTitle = title || `${siteName} — Fərdi İnkişaf və Psixologiya Mərkəzi`;
  const displayDesc = description || 'Monodoxia Academy — akademik psixologiya, daxili müdriklik və müasir fərdi kouçinq ekosistemi. Özünü tanı, inkişaf etdir, həyatını dəyiş.';
  const displayUrl = url.replace(/^https?:\/\//, '').replace(/\/$/, '');

  return (
    <div className="bg-surface rounded-xl border border-outline-variant p-4 sm:p-5 shadow-xs">
      <div className="flex items-center justify-between gap-3 mb-3 border-b border-outline-variant/60 pb-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider">
          <span className="material-symbols-outlined text-[18px] text-secondary">visibility</span>
          <span>Google SERP Canlı Önizləmə</span>
        </div>
        <div className="inline-flex rounded-lg border border-outline-variant p-0.5 bg-surface-container-low text-xs">
          <button
            type="button"
            onClick={() => setDevice('desktop')}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1 font-medium transition-all ${
              device === 'desktop'
                ? 'bg-surface text-secondary shadow-xs font-semibold'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]">desktop_windows</span>
            <span>Desktop</span>
          </button>
          <button
            type="button"
            onClick={() => setDevice('mobile')}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1 font-medium transition-all ${
              device === 'mobile'
                ? 'bg-surface text-secondary shadow-xs font-semibold'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]">smartphone</span>
            <span>Mobil</span>
          </button>
        </div>
      </div>

      {/* Google Result Preview Box */}
      <div
        className={`bg-white rounded-lg p-3 sm:p-4 border border-slate-200 font-sans transition-all ${
          device === 'mobile' ? 'max-w-[360px] mx-auto shadow-sm' : 'w-full'
        }`}
      >
        {/* Domain & Favicon */}
        <div className="flex items-center gap-2 mb-1">
          <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200 shrink-0">
            <span className="text-[12px] font-bold text-[#775a19]">M</span>
          </div>
          <div className="flex flex-col min-w-0 leading-tight">
            <span className="text-[13px] font-medium text-[#202124] truncate">{siteName}</span>
            <span className="text-[11px] text-[#4d5156] truncate">https://{displayUrl}</span>
          </div>
        </div>

        {/* Clickable Title (Blue Google link style) */}
        <h3 className="text-[18px] sm:text-[20px] leading-snug font-normal text-[#1a0dab] hover:underline cursor-pointer truncate mt-1">
          {displayTitle}
        </h3>

        {/* Snippet Description */}
        <p className="text-[13px] sm:text-[14px] text-[#4d5156] leading-normal line-clamp-2 mt-1 break-words">
          {displayDesc}
        </p>
      </div>

      <div className="flex items-center justify-between text-[11px] text-on-surface-variant mt-2 pt-2 border-t border-outline-variant/40">
        <span>* Google axtarış nəticələrində görünəcək təxmini fraqment</span>
        <span className="font-mono text-secondary">SERP Simulator v2</span>
      </div>
    </div>
  );
}
