import React from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { localizeCoach } from '../../i18n/localize';
import { useApp } from '../../context/AppContext';

export default function CoachCard({ coach: c, variant = 'page' }) {
  const { t, currentLang, defaultLang } = useLanguage();
  const { openBooking, openExpert } = useApp();

  if (!c) return null;

  const loc = localizeCoach(c, currentLang, defaultLang);
  const coachName = loc.name;
  const coachTitle = loc.title;
  const coachDesc = loc.bio || loc.desc;
  const avatarUrl = c.avatar || c.image || '/images/coaches/coach-placeholder.jpg';
  const specialties = Array.isArray(loc.specialties) ? loc.specialties : [];

  return (
    <div className="group relative bg-white rounded-3xl border border-[#c5a059]/25 hover:border-[#c5a059]/60 shadow-[0_8px_30px_-8px_rgba(7,19,38,0.06)] hover:shadow-[0_20px_45px_-12px_rgba(7,19,38,0.14)] hover:-translate-y-1 transition-all duration-300 p-7 sm:p-8 flex flex-col justify-between overflow-hidden">
      {/* Top Ambient Gold Shimmer on Hover */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#c5a059] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" />

      {/* Clickable Info Area */}
      <div
        onClick={() => openExpert(c)}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openExpert(c); } }}
        title="Komanda üzvünün profilini və haqqında məlumatını aç"
      >
        {/* Coach Avatar & Role */}
        <div className="flex items-center gap-4 mb-6">
          <div className="relative shrink-0">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-[#c5a059]/40 p-0.5 bg-gradient-to-br from-[#071326] to-[#0c2242] shadow-md group-hover:border-[#c5a059] transition-all">
              <img
                src={avatarUrl}
                alt={coachName}
                className="w-full h-full object-cover rounded-[14px] group-hover:scale-105 transition-transform duration-300"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(coachName) + '&background=071326&color=c5a059&size=160';
                }}
              />
            </div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center shadow-sm" title="Aktiv Seans Qəbul Edir">
              <span className="material-symbols-outlined text-white text-[12px] font-bold">check</span>
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 mb-1 flex-wrap">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#c5a059]/15 border border-[#c5a059]/35 text-[#775a19] text-[10px] font-bold tracking-wider uppercase font-sans">
                {c.credentials || 'ICF PCC'}
              </span>
              {c.experience && (
                <span className="text-[10px] text-slate-500 font-medium">
                  {c.experience}
                </span>
              )}
            </div>
            <h3 className="font-serif text-lg sm:text-xl font-bold text-[#071326] group-hover:text-[#775a19] transition-colors leading-snug flex items-center gap-1">
              <span className="truncate">{coachName}</span>
              <span className="material-symbols-outlined text-[16px] text-[#c5a059] opacity-70 group-hover:opacity-100 transition-opacity">open_in_new</span>
            </h3>
            <p className="text-xs text-[#775a19] font-semibold uppercase tracking-wider truncate">
              {coachTitle}
            </p>
          </div>
        </div>

        {/* Bio */}
        {coachDesc && (
          <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed font-normal mb-5">
            {coachDesc}
          </p>
        )}

        {/* Specialties Tags */}
        {specialties.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-6">
            {specialties.slice(0, 3).map((spec, i) => (
              <span key={i} className="px-2.5 py-1 rounded-lg bg-[#faf8f5] border border-[#e2d9c8]/70 text-[#475569] text-[11px] font-medium tracking-wide">
                {spec}
              </span>
            ))}
            {specialties.length > 3 && (
              <span className="px-2 py-1 rounded-lg bg-slate-50 text-slate-500 text-[10px] font-medium">
                +{specialties.length - 3}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Booking & Profile CTAs */}
      <div className="pt-5 border-t border-[#e2e8f0] flex flex-col gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openBooking(c.id);
          }}
          className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#071326] to-[#0c2242] text-white hover:text-[#e5c57d] text-xs font-semibold tracking-wider uppercase shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer group/btn"
        >
          <span className="material-symbols-outlined text-[17px] text-[#e5c57d] group-hover/btn:scale-110 transition-transform">calendar_today</span>
          <span>{t('expert_book_coaching_btn') || 'Seans Rezerv Et'}</span>
        </button>
        <button
          type="button"
          onClick={() => openExpert(c)}
          className="w-full py-2 px-3 rounded-xl border border-[#c5a059]/35 hover:border-[#c5a059] bg-[#faf8f5] hover:bg-[#f5efe6] text-[#775a19] text-[11px] font-semibold tracking-wide transition-all flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[15px]">badge</span>
          <span>{t('expert_view_profile') || 'Profilə Bax'}</span>
        </button>
      </div>
    </div>
  );
}

