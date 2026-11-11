import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { getLocalized } from '../i18n/localize';
import { useApp } from '../context/AppContext';
import CoachCard from './cards/CoachCard';

export default function Coaches() {
  const { t, currentLang, defaultLang } = useLanguage();
  const { openBooking, coachesList, homeContent, usersList = [], currentUser, openExpert } = useApp();
  const coaches = homeContent?.coaches || {};

  const badgeText = getLocalized(coaches, 'badge', currentLang, defaultLang) || (coaches.badge !== undefined && coaches.badge !== null && String(coaches.badge).trim() !== '' ? coaches.badge : t('experts_badge'));
  const titleText = getLocalized(coaches, 'title', currentLang, defaultLang) || (coaches.title !== undefined && coaches.title !== null && String(coaches.title).trim() !== '' ? coaches.title : t('experts_title'));
  const descText = getLocalized(coaches, 'desc', currentLang, defaultLang) || (coaches.desc !== undefined && coaches.desc !== null && String(coaches.desc).trim() !== '' ? coaches.desc : t('experts_desc'));

  return (
    <section className="relative overflow-hidden py-16 md:py-24 bg-[#fbf9f5] border-b border-[#e2d9c8]/70" id="koucinq">
      {/* AMBIENT BACKGROUND GLOW */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[42rem] h-[28rem] rounded-full bg-gradient-to-b from-[#c5a059]/10 via-[#c5a059]/5 to-transparent blur-3xl" />
        <div 
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #070f1e 1px, transparent 0)`,
            backgroundSize: '36px 36px'
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 md:px-12">
        {/* HEADER */}
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[#c5a059]/40 bg-white/70 backdrop-blur-md shadow-sm anim-badge">
            <span className="w-1.5 h-1.5 rounded-full bg-[#9e782f]"></span>
            <span className="text-[11px] sm:text-xs font-semibold text-[#775a19] tracking-[0.2em] uppercase font-sans">
              {badgeText}
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] text-[#070f1e] font-serif font-medium tracking-tight leading-[1.2] anim-coaches-title">
            {titleText}
          </h2>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal anim-subtext">
            {descText}
          </p>
        </div>

        {/* COACHES GRID */}
        {coachesList && coachesList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {coachesList.map(c => (
              <CoachCard key={c.id} coach={c} variant="widget" />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 px-8 rounded-2xl border border-[#e2d9c8]/80 bg-white/80 backdrop-blur-md max-w-xl mx-auto space-y-4 shadow-xl">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#fbf9f5] to-[#f5f0e6] border border-[#c5a059]/35 text-[#8a6a1f] mx-auto flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-[32px]">workspace_premium</span>
            </div>
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#c5a059]/15 text-[#775a19] text-[10px] font-semibold tracking-widest uppercase mb-3">
                {t('expert_academic_accreditation') || 'Akademik Akkreditasiya'}
              </span>
              <h3 className="font-serif text-2xl font-bold text-[#070f1e]">{t('expert_forming_title') || 'Ekspert Heyəti Formalaşdırılır'}</h3>
              <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto leading-relaxed font-normal">
                {t('expert_forming_desc') || 'Monodoxia Academy ekspert heyəti qeydiyyatdan keçmiş və beynəlxalq sertifikatlaşdırılmış mütəxəssis üzvlər arasından təyin olunur. Tezliklə təsdiqlənmiş kouçlarımız burada təqdim olunacaqdır.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
