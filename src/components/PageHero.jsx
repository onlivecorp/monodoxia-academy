import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../i18n/LanguageContext';

export default function PageHero({
  badge,
  title,
  description,
  breadcrumbs = [],
  adminCmsBlock,
  heroImage,
  children
}) {
  const { navigateTo, currentUser, canAccessAdmin, setAdminModalOpen, setAdminModalTab, homeContent } = useApp();
  const { t } = useLanguage();
  const isAdminUser = currentUser?.role === 'Admin' || Boolean(canAccessAdmin?.(currentUser));

  const blockData = adminCmsBlock ? homeContent?.[adminCmsBlock] : null;
  const rawHeroImage = String(heroImage || blockData?.hero_image || '').trim();
  const effectiveHeroImage = (() => {
    if (!rawHeroImage) return '';
    if (rawHeroImage.startsWith('http://') || rawHeroImage.startsWith('https://') || rawHeroImage.startsWith('data:')) {
      return rawHeroImage;
    }
    return rawHeroImage.startsWith('/') ? rawHeroImage : `/${rawHeroImage}`;
  })();

  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    setHeroImgFailed(false);
  }, [effectiveHeroImage]);

  const hasHeroImage = Boolean(effectiveHeroImage) && !heroImgFailed;
  const overlayOpacity = blockData?.hero_overlay_opacity !== undefined && blockData?.hero_overlay_opacity !== null
    ? Math.max(0, Math.min(100, Number(blockData.hero_overlay_opacity)))
    : 45;

  const handleAdminEdit = () => {
    if (setAdminModalTab) setAdminModalTab('pages');
    setAdminModalOpen(true);
  };

  return (
    <div
      className={`relative overflow-hidden border-b border-outline-variant/60 pt-8 pb-12 sm:pt-12 sm:pb-16 ${
        hasHeroImage
          ? 'bg-[#071326]'
          : 'bg-gradient-to-b from-surface-container-low via-surface to-background'
      }`}
    >
      {/* Semi-transparent readability overlay and full background image when custom hero is active */}
      {hasHeroImage ? (
        <>
          <img
            src={effectiveHeroImage}
            alt=""
            loading="eager"
            decoding="async"
            referrerPolicy={effectiveHeroImage.startsWith('http') ? 'no-referrer' : undefined}
            onError={() => setHeroImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none transition-opacity duration-500"
          />
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-300"
            style={{ backgroundColor: `rgba(7, 19, 38, ${overlayOpacity / 100})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071326]/75 via-[#071326]/20 to-[#071326]/40 pointer-events-none" />
        </>
      ) : (
        /* Decorative luxury background glow (default fallback) */
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-64 bg-radial from-secondary/10 via-transparent to-transparent pointer-events-none blur-3xl opacity-70" />
      )}
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Navigation Breadcrumb Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <nav className={`flex items-center gap-2 text-xs font-medium ${hasHeroImage ? 'text-slate-200' : 'text-on-surface-variant'}`}>
            <button
              onClick={() => navigateTo('home')}
              className={`flex items-center gap-1 transition-colors group cursor-pointer ${hasHeroImage ? 'hover:text-[#e5c57d]' : 'hover:text-secondary'}`}
            >
              <span className="material-symbols-outlined text-[15px] group-hover:-translate-x-0.5 transition-transform">arrow_back</span>
              <span>{t('common_home') || 'Ana Səhifə'}</span>
            </button>
            {breadcrumbs.map((bc, idx) => (
              <React.Fragment key={idx}>
                <span className={hasHeroImage ? 'text-slate-400' : 'text-outline-variant'}>/</span>
                {bc.page ? (
                  <button
                    onClick={() => navigateTo(bc.page)}
                    className={`transition-colors cursor-pointer ${hasHeroImage ? 'hover:text-[#e5c57d]' : 'hover:text-secondary'}`}
                  >
                    {bc.label}
                  </button>
                ) : (
                  <span className={`font-semibold ${hasHeroImage ? 'text-[#e5c57d]' : 'text-secondary'}`}>{bc.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>

          {/* Admin shortcut if logged in */}
          {isAdminUser && (
            <button
              onClick={handleAdminEdit}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                hasHeroImage
                  ? 'bg-white/15 backdrop-blur-md text-[#e5c57d] border border-[#e5c57d]/40 hover:bg-white/25'
                  : 'bg-secondary/10 text-secondary border border-secondary/30 hover:bg-secondary/20'
              }`}
              title={t('hero_admin_edit_title') || 'Bu səhifəni Səhifələr İdarəetməsi ekranında redaktə et'}
            >
              <span className="material-symbols-outlined text-[14px]">edit_note</span>
              <span>{t('hero_admin_edit') || 'Admin: Bu Səhifəni Redaktə Et'}</span>
            </button>
          )}
        </div>

        {/* Hero Title & Subtitle */}
        <div className="max-w-3xl">
          {badge && (
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full font-label-sm text-xs font-semibold tracking-wider uppercase mb-4 ${
              hasHeroImage
                ? 'bg-white/15 backdrop-blur-md border border-[#e5c57d]/40 text-[#e5c57d]'
                : 'bg-secondary-container/30 border border-secondary/20 text-secondary'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${hasHeroImage ? 'bg-[#e5c57d]' : 'bg-secondary'}`} />
              <span>{badge}</span>
            </div>
          )}

          <h1 className={`font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-tight mb-4 ${
            hasHeroImage ? 'text-white drop-shadow-sm' : 'text-primary'
          }`}>
            {title}
          </h1>

          {description && (
            <p className={`font-body-lg text-base sm:text-lg leading-relaxed mb-6 max-w-2xl ${
              hasHeroImage ? 'text-slate-100 drop-shadow-xs' : 'text-on-surface-variant'
            }`}>
              {description}
            </p>
          )}

          {children}
        </div>
      </div>
    </div>
  );
}
