import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { getLocalized, translateStatus, translatePrice } from '../../i18n/localize';
import { useApp } from '../../context/AppContext';

// Curated high quality covers for each development category
export const CATEGORY_FALLBACK_COVERS = {
  'child-psychology': 'https://images.unsplash.com/photo-1502086223501-7ea6ecd79368?auto=format&fit=crop&w=800&q=80',
  'family': 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=800&q=80',
  'psychology': 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
  'eq': 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
  'coaching': 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80',
  'meditation': 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80',
  'mindfulness': 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80',
  'personal-growth': 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=800&q=80',
  'crisis-support': 'https://images.unsplash.com/photo-1516585427167-9f4af9627e6c?auto=format&fit=crop&w=800&q=80',
  'communication': 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80',
  'spiritual': 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=800&q=80'
};

const DEFAULT_COURSE_FALLBACK = '/images/about-main.jpg';

export default function CourseCard({ course: c, variant = 'page' }) {
  const { t, currentLang, defaultLang } = useLanguage();
  const {
    openPlayer,
    openApplication,
    openCourseDetail,
    currentUser,
    applicationsList = [],
    progress = {},
    getCategoryLabel
  } = useApp();

  const rawImage = (c?.image || c?.coverImage || c?.cover_image || '').trim();
  const normalizedCustomImage = rawImage
    ? (rawImage.startsWith('http://') || rawImage.startsWith('https://') || rawImage.startsWith('data:')
        ? rawImage
        : (rawImage.startsWith('/') ? rawImage : `/${rawImage}`))
    : '';

  const categoryFallback = CATEGORY_FALLBACK_COVERS[c?.category] || CATEGORY_FALLBACK_COVERS['psychology'] || DEFAULT_COURSE_FALLBACK;

  const [imgSrc, setImgSrc] = useState(normalizedCustomImage || categoryFallback);
  const [imgFailed, setImgFailed] = useState(false);
  const hasCoverImage = !imgFailed;

  useEffect(() => {
    setImgSrc(normalizedCustomImage || categoryFallback);
    setImgFailed(false);
  }, [normalizedCustomImage, categoryFallback]);

  if (!c) return null;

  const handleImgError = () => {
    if (imgSrc !== categoryFallback) {
      setImgSrc(categoryFallback);
    } else if (imgSrc !== DEFAULT_COURSE_FALLBACK) {
      setImgSrc(DEFAULT_COURSE_FALLBACK);
    } else {
      setImgFailed(true);
    }
  };

  const courseTitle = getLocalized(c, 'title', currentLang, defaultLang) || c.title;
  const courseDesc = getLocalized(c, 'description', currentLang, defaultLang) || c.description;
  const courseBadge = getLocalized(c, 'badge', currentLang, defaultLang) || c.badge;
  const courseDuration = getLocalized(c, 'duration', currentLang, defaultLang) || c.duration;
  const courseStatus = translateStatus(c.status, currentLang);
  const coursePrice = translatePrice(c.price, currentLang);
  const categoryLabel = getCategoryLabel ? getCategoryLabel(c.category, currentLang) : c.category;

  const prog = progress?.[c.id]?.percent || 0;
  const userApp = currentUser
    ? applicationsList.find(a => a.userId === currentUser.id && a.targetId === c.id && !a.archived)
    : null;

  const isWidget = variant === 'widget';
  const rawStatusLower = String(c.status || '').toLowerCase().trim();
  const isClosedStatus = rawStatusLower.includes('bağlan') || rawStatusLower.includes('tam dol') || rawStatusLower.includes('deaktiv') || rawStatusLower.includes('closed');
  const isActiveStatus = rawStatusLower.includes('aktiv');
  const statusPillClass = isClosedStatus
    ? 'bg-white/95 text-rose-700 border-rose-200'
    : (isActiveStatus
      ? 'bg-white/95 text-emerald-800 border-emerald-200'
      : 'bg-white/95 text-[#775a19] border-[#c5a059]/40');
  const statusDotClass = isClosedStatus
    ? 'bg-rose-500'
    : (isActiveStatus ? 'bg-emerald-500' : 'bg-[#c5a059]');

  const detailCueLabel = currentLang === 'en' ? 'Details' : currentLang === 'tr' ? 'Detaylı' : currentLang === 'ru' ? 'Подробнее' : 'Ətraflı';

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => openCourseDetail && openCourseDetail(c)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openCourseDetail && openCourseDetail(c);
        }
      }}
      className={`group relative cursor-pointer bg-white rounded-3xl border border-[#c5a059]/25 hover:border-[#c5a059]/60 shadow-[0_8px_30px_-8px_rgba(7,19,38,0.06)] hover:shadow-[0_20px_45px_-12px_rgba(7,19,38,0.14)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden ${c.featured ? 'ring-1 ring-[#c5a059]/40' : ''
        }`}
    >
      {/* Top Gold Gradient Stripe on Featured or Hover */}
      <div className={`h-1.5 w-full bg-gradient-to-r from-[#c5a059] via-[#e5c57d] to-[#775a19] ${c.featured ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} transition-opacity duration-300`} />

      {/* Course Cover Image (Guaranteed layout with custom or fallback cover) */}
      <div className={`relative w-full ${isWidget ? 'h-48' : 'h-48 sm:h-56'} overflow-hidden bg-gradient-to-br from-[#071326] via-[#0f2444] to-[#1c355e]`}>
        {!imgFailed ? (
          <img
            src={imgSrc}
            alt={courseTitle}
            referrerPolicy={imgSrc.startsWith('http') ? 'no-referrer' : undefined}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={handleImgError}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white/90">
            <span className="material-symbols-outlined text-4xl text-[#e5c57d] mb-2">school</span>
            <span className="text-xs font-semibold text-[#e5c57d] tracking-wider uppercase font-sans">
              {categoryLabel || 'Monodoxia Academy'}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
        {courseStatus && (
          <span className={`absolute top-3.5 right-3.5 z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border backdrop-blur-md shadow-sm ${statusPillClass}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${statusDotClass}`} />
            <span>{courseStatus}</span>
          </span>
        )}
      </div>

      <div className={`p-7 ${isWidget ? 'sm:p-8' : 'sm:p-9'} flex-1 flex flex-col justify-between`}>
        <div>
          {/* Top Badges & Duration */}
          <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              {courseBadge && (
                <span className={`px-3 py-1 rounded-full ${c.badgeClass || 'bg-[#c5a059]/15 border border-[#c5a059]/35 text-[#775a19]'} text-[11px] font-bold tracking-wider uppercase font-sans`}>
                  {courseBadge}
                </span>
              )}
              {categoryLabel && (
                <span className="px-2.5 py-1 rounded-full bg-[#f1f5f9] text-[#475569] text-[11px] font-medium tracking-wide">
                  {categoryLabel}
                </span>
              )}
              {c.featured && (
                <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-700 border border-amber-500/30 text-[11px] font-semibold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[13px]">star</span>
                  <span>{t('course_featured') || 'Seçilmiş'}</span>
                </span>
              )}
            </div>

            {courseDuration && (
              <div className="flex items-center gap-1.5 text-xs text-[#64748b] font-medium shrink-0">
                <span className="material-symbols-outlined text-[16px] text-[#775a19]">schedule</span>
                <span>{courseDuration}</span>
              </div>
            )}
          </div>

          {/* Title */}
          <h3 className="font-serif text-2xl sm:text-[1.65rem] text-[#071326] group-hover:text-[#775a19] transition-colors leading-[1.3] mb-3 font-medium">
            {courseTitle}
          </h3>

          {/* Description */}
          {courseDesc && (
            <p className="text-sm text-[#475569] leading-relaxed mb-6 font-light line-clamp-3">
              {courseDesc}
            </p>
          )}

          {/* Instructor & Fallback Status (when no cover image) */}
          {(c.instructor || (!hasCoverImage && courseStatus)) && (
            <div className="flex items-center justify-between text-xs py-3 border-t border-[#f1f5f9] mb-4">
              {c.instructor ? (
                <span className="text-slate-600">
                  Aparıcı Kouç: <strong className="text-[#070f1e] font-semibold">{c.instructor}</strong>
                </span>
              ) : <span />}
              {!hasCoverImage && courseStatus && (
                <span className={`inline-flex items-center gap-1.5 font-semibold px-2.5 py-0.5 rounded-full border ${statusPillClass}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${statusDotClass}`} />
                  <span>{courseStatus}</span>
                </span>
              )}
            </div>
          )}
        </div>

        {/* Card Footer & Action */}
        <div className="space-y-4 pt-4 border-t border-[#e2d9c8]/60">
          <div className="flex items-center justify-between pt-2 gap-2">
            {coursePrice ? (
              <span className="font-serif text-2xl font-bold text-[#070f1e]">{coursePrice}</span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold tracking-[0.12em] uppercase text-[#775a19] group-hover:text-[#070f1e] transition-colors">
                <span>{detailCueLabel}</span>
                <span className="material-symbols-outlined text-[14px] group-hover:translate-x-0.5 transition-transform">open_in_new</span>
              </span>
            )}

            {(() => {
              if (prog > 0 || userApp?.status === 'Təsdiqləndi' || userApp?.status === 'Tamamlandı') {
                return (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openPlayer(c.id);
                    }}
                    className="px-6 py-2.5 rounded-lg bg-[#070f1e] hover:bg-[#112240] text-white text-xs font-semibold tracking-wide border border-[#c5a059]/40 transition-all duration-200 flex items-center gap-1.5 shadow-md cursor-pointer"
                  >
                    <span>{prog > 0 ? t('course_continue') : 'Dərslərə Başla'}</span>
                    <span className="material-symbols-outlined text-[16px] text-[#c5a059]">play_circle</span>
                  </button>
                );
              }

              if (userApp) {
                const statusColor = userApp.status === 'Baxılır'
                  ? 'bg-amber-100 text-amber-800 border-amber-200'
                  : (userApp.status === 'Gözləmədə' ? 'bg-purple-100 text-purple-800 border-purple-200' : 'bg-blue-100 text-blue-800 border-blue-200');

                return (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openApplication(c, 'course');
                    }}
                    className={`px-4 py-2.5 rounded-lg text-xs font-bold border transition-colors flex items-center gap-1.5 cursor-pointer ${statusColor}`}
                  >
                    <span className="material-symbols-outlined text-[15px]">pending_actions</span>
                    <span>Müraciət: {userApp.status}</span>
                  </button>
                );
              }

              return (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openApplication(c, 'course');
                  }}
                  className="px-6 py-2.5 rounded-lg bg-[#070f1e] hover:bg-[#112240] text-white text-xs font-semibold tracking-wide border border-[#c5a059]/40 shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Müraciət Et</span>
                  <span className="material-symbols-outlined text-[16px] text-[#c5a059]">arrow_forward</span>
                </button>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
}

