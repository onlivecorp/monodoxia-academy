import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { useApp } from '../context/AppContext';

export default function NotFoundPage() {
  const { t } = useLanguage();
  const { navigateTo, setSearchModalOpen } = useApp();

  return (
    <div className="min-h-[70vh] bg-[#faf8f5] flex items-center justify-center px-4 py-16 sm:py-24 relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#c5a059]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-lg w-full text-center bg-white p-8 sm:p-12 rounded-3xl border border-[#c5a059]/30 shadow-[0_20px_50px_rgba(7,15,30,0.08)]">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#c5a059]/15 border border-[#c5a059]/30 text-xs font-semibold text-[#775a19] tracking-wider uppercase mb-6 font-sans">
          <span className="material-symbols-outlined text-[16px]">error_outline</span>
          <span>404 Xətası</span>
        </div>

        {/* 404 Big Heading */}
        <h1 className="font-serif text-6xl sm:text-7xl font-bold text-[#071326] mb-3 tracking-tight">
          404
        </h1>

        <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#071326] mb-3">
          Səhifə Tapılmadı
        </h2>

        <p className="text-sm sm:text-base text-slate-600 mb-8 font-normal leading-relaxed">
          Axtardığınız səhifə mövcud deyil, ünvanı dəyişdirilib və ya müvəqqəti olaraq silinib.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-[#071326] to-[#0c2242] text-[#e5c57d] hover:text-white text-xs font-semibold tracking-wider uppercase shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">home</span>
            <span>Ana Səhifə</span>
          </button>

          <button
            type="button"
            onClick={() => setSearchModalOpen(true)}
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-[#c5a059]/40 hover:border-[#c5a059] bg-[#faf8f5] hover:bg-white text-[#775a19] text-xs font-semibold tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">search</span>
            <span>Qlobal Axtarış</span>
          </button>
        </div>
      </div>
    </div>
  );
}
