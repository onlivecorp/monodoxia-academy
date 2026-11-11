import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { getLocalized } from '../../i18n/localize';
import { useApp } from '../../context/AppContext';

export default function EventCard({ event: e, variant = 'page' }) {
  const { t, currentLang, defaultLang } = useLanguage();
  const { openApplication, currentUser, applicationsList = [] } = useApp();

  const rawImage = (e?.image || e?.coverImage || e?.cover_image || '').trim();
  const normalizedImage = (rawImage.startsWith('api.php') || rawImage.startsWith('uploads/'))
    ? `/${rawImage}`
    : rawImage;

  const [imgState, setImgState] = useState({ retryCount: 0, failed: false });

  useEffect(() => {
    setImgState({ retryCount: 0, failed: false });
  }, [normalizedImage]);

  if (!e) return null;

  const hasCoverImage = Boolean(normalizedImage) && (!normalizedImage.startsWith('data:') || normalizedImage.length > 500) && !imgState.failed;
  const imgSrc = imgState.retryCount > 0 && normalizedImage && !normalizedImage.startsWith('data:')
    ? `${normalizedImage}${normalizedImage.includes('?') ? '&' : '?'}retry=${imgState.retryCount}`
    : normalizedImage;

  const occupancy = Math.min(100, Math.round(((e.registered || 0) / (e.capacity || 100)) * 100));
  const isFree = !e.price || ['pulsuz', 'ödənişsiz', '0', '0 ₼', '0 azn'].includes(String(e.price).trim().toLowerCase());

  const userApp = currentUser
    ? applicationsList.find(a => a.userId === currentUser.id && a.targetId === e.id && !a.archived)
    : null;

  const targetType = 'event';

  return (
    <div className="group relative bg-white rounded-3xl border border-[#c5a059]/25 hover:border-[#c5a059]/60 shadow-[0_8px_30px_-8px_rgba(7,19,38,0.06)] hover:shadow-[0_20px_45px_-12px_rgba(7,19,38,0.14)] hover:-translate-y-1 transition-all duration-300 p-7 sm:p-8 flex flex-col justify-between overflow-hidden">
      {/* Top Gold Gradient Stripe on Hover */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#c5a059] via-[#e5c57d] to-[#775a19] opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" />

      <div>
        {/* Event Cover Image (if present) */}
        {hasCoverImage && (
          <div className="h-44 -mx-7 -mt-7 sm:-mx-8 sm:-mt-8 mb-5 rounded-t-3xl overflow-hidden bg-slate-100 relative">
            <img
              key={`${normalizedImage}-${imgState.retryCount}`}
              src={imgSrc}
              alt={e.title}
              referrerPolicy={imgSrc.startsWith('http') ? 'no-referrer' : undefined}
              onError={() => {
                if (imgState.retryCount < 1 && !normalizedImage.startsWith('data:')) {
                  setTimeout(() => {
                    setImgState(prev => (prev.retryCount < 1 ? { retryCount: prev.retryCount + 1, failed: false } : prev));
                  }, 700);
                } else {
                  setImgState(prev => ({ ...prev, failed: true }));
                }
              }}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
          </div>
        )}

        {/* Top Badges & Datetime */}
        <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-[#c5a059]/15 border border-[#c5a059]/35 text-[#775a19] text-[11px] font-bold uppercase tracking-wider font-sans">
              {getLocalized(e, 'typeBadge', currentLang, defaultLang) || e.typeBadge}
            </span>
            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
              isFree
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-300/60'
                : 'bg-amber-50 text-amber-800 border border-amber-300/60'
            }`}>
              {isFree ? 'Ödənişsiz' : e.price}
            </span>
            {e.status && e.status !== 'Aktiv' && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-[#64748b] border border-slate-200">
                {e.status}
              </span>
            )}
          </div>

          <span className="text-xs text-[#64748b] font-medium flex items-center gap-1.5 shrink-0">
            <span className="material-symbols-outlined text-[15px] text-[#775a19]">schedule</span>
            <span>{e.datetime}</span>
          </span>
        </div>

        {/* Title */}
        <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#071326] mb-3 leading-[1.3] group-hover:text-[#775a19] transition-colors">
          {getLocalized(e, 'title', currentLang, defaultLang)}
        </h3>

        {/* Desc */}
        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed mb-6 font-light line-clamp-3">
          {getLocalized(e, 'desc', currentLang, defaultLang)}
        </p>

        {/* Speaker Info Capsule */}
        <div className="p-3.5 rounded-2xl bg-[#faf8f5] border border-[#c5a059]/20 flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#071326] to-[#0c2242] text-[#e5c57d] flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
            {(e.speaker || 'S')[0]}
          </div>
          <div className="min-w-0">
            <span className="text-[10px] text-[#775a19] uppercase tracking-wider block font-semibold">Spiker / Təlimçi</span>
            <span className="text-xs font-bold text-[#071326] truncate block">{e.speaker}</span>
          </div>
        </div>

        {/* Capacity Indicator */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-[11px] text-[#64748b] mb-1.5">
            <span>Qeydiyyat faizi</span>
            <span className="font-semibold text-[#071326]">{e.registered || 0} / {e.capacity || 100} yer ({occupancy}%)</span>
          </div>
          <div className="w-full bg-[#e2e8f0] h-2 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                occupancy > 85 ? 'bg-amber-600' : 'bg-gradient-to-r from-[#c5a059] to-[#775a19]'
              }`}
              style={{ width: `${occupancy}%` }}
            />
          </div>
        </div>
      </div>

      {/* Actions & Accurate Status Presentation */}
      <div className="pt-4 border-t border-[#e2e8f0]">
        {userApp ? (
          <div>
            {['Təsdiqləndi', 'Tamamlandı'].includes(userApp.status) ? (
              <div className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 flex items-center justify-center gap-2 shadow-sm">
                <span className="material-symbols-outlined text-[17px] text-emerald-600">check_circle</span>
                <span>{t('event_registered_confirmed') || 'Qeydiyyatınız Təsdiqlənib'}</span>
              </div>
            ) : ['Yeni', 'Baxılır', 'Gözləmədə'].includes(userApp.status) ? (
              <button
                type="button"
                onClick={() => openApplication(e, targetType)}
                className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <span className="material-symbols-outlined text-[17px] text-amber-600">hourglass_top</span>
                <span>{t('event_registered_pending') || 'Müraciətə Baxılır'}</span>
              </button>
            ) : ['Rədd edildi', 'Ləğv edildi'].includes(userApp.status) ? (
              <div className="space-y-2">
                <div className="w-full py-2 px-3 rounded-lg text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200 flex items-center justify-center gap-1.5">
                  <span className="material-symbols-outlined text-[15px] text-rose-600">cancel</span>
                  <span>{userApp.status}</span>
                </div>
                <button
                  type="button"
                  onClick={() => openApplication(e, targetType)}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#071326] to-[#0c2242] text-white hover:text-[#e5c57d] text-xs font-semibold tracking-wider uppercase transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <span className="material-symbols-outlined text-[16px]">refresh</span>
                  <span>Yenidən Müraciət Et</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openApplication(e, targetType)}
                className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-slate-100 text-[#071326] border border-slate-300 hover:bg-slate-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>{t('profile_app_card_status') || 'Müraciət Statusu'}: {userApp.status}</span>
              </button>
            )}
          </div>
        ) : (
          <div>
            {occupancy >= 100 ? (
              <div className="w-full py-3.5 px-4 rounded-xl bg-slate-100 text-slate-500 text-xs font-semibold tracking-wider uppercase text-center border border-slate-200">
                {t('event_capacity_full') || 'Yerlər Doludur'}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openApplication(e, targetType)}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#071326] to-[#0c2242] text-white hover:text-[#e5c57d] text-xs font-semibold tracking-wider uppercase shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer group/btn"
              >
                <span className="material-symbols-outlined text-[17px] text-[#e5c57d] group-hover/btn:scale-110 transition-transform">how_to_reg</span>
                <span>{t('event_register_cta') || 'Təlimə Qeydiyyatdan Keç'}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

