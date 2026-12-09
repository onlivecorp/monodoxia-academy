import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../i18n/LanguageContext';

export const DEFAULT_PAGE_HERO_IMAGES = {
  services: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1800&q=80',
  academy: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1800&q=80',
  coaches: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1800&q=80',
  events: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1800&q=80',
  community: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1800&q=80',
  about: '/images/about-main.jpg',
  contact: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1800&q=80',
  club: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=1800&q=80',
  search: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1800&q=80'
};

const LOCAL_HERO_FALLBACKS = ['/images/hero-main.jpg', '/images/about-main.jpg'];

function normalizeHeroUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (s.startsWith('http://') || s.startsWith('https://') || s.startsWith('data:')) {
    return s;
  }
  return s.startsWith('/') ? s : `/${s}`;
}

export default function PageHero({
  badge,
  title,
  description,
  breadcrumbs = [],
  adminCmsBlock,
  defaultHeroKey,
  heroImage,
  children
}) {
  const { navigateTo, currentUser, canAccessAdmin, setAdminModalOpen, setAdminModalTab, homeContent } = useApp();
  const { t } = useLanguage();
  const isAdminUser = currentUser?.role === 'Admin' || Boolean(canAccessAdmin?.(currentUser));

  const blockData = adminCmsBlock ? homeContent?.[adminCmsBlock] : null;
  const themeKey = defaultHeroKey || adminCmsBlock || '';

  const candidateImages = useMemo(() => {
    const list = [];
    const pushUnique = (val) => {
      const normalized = normalizeHeroUrl(val);
      if (normalized && !list.includes(normalized)) {
        list.push(normalized);
      }
    };
    if (heroImage) pushUnique(heroImage);
    if (blockData?.hero_image) pushUnique(blockData.hero_image);
    if (DEFAULT_PAGE_HERO_IMAGES[themeKey]) pushUnique(DEFAULT_PAGE_HERO_IMAGES[themeKey]);
    LOCAL_HERO_FALLBACKS.forEach(pushUnique);
    return list;
  }, [heroImage, blockData?.hero_image, themeKey]);

  const [fallbackIdx, setFallbackIdx] = useState(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    setFallbackIdx(0);
    setHeroImgFailed(false);
  }, [candidateImages]);

  const effectiveHeroImage = candidateImages[fallbackIdx] || '';

  const handleHeroImgError = () => {
    if (fallbackIdx + 1 < candidateImages.length) {
      setFallbackIdx(prev => prev + 1);
    } else {
      setHeroImgFailed(true);
    }
  };

  const hasHeroImage = Boolean(effectiveHeroImage) && !heroImgFailed;
  const overlayOpacity = blockData?.hero_overlay_opacity !== undefined && blockData?.hero_overlay_opacity !== null
    ? Math.max(0, Math.min(100, Number(blockData.hero_overlay_opacity)))
    : 55;

  const handleAdminEdit = () => {
    if (setAdminModalTab) setAdminModalTab('pages');
    setAdminModalOpen(true);
  };

  return (
    <div
      className={`relative overflow-hidden border-b border-[#c5a059]/30 pt-10 pb-14 sm:pt-16 sm:pb-20 ${
        hasHeroImage
          ? 'bg-[#050d1b]'
          : 'bg-gradient-to-br from-[#071326] via-[#0c1f3d] to-[#050d1b]'
      }`}
    >
      {/* Background Photography & Multi-layered Luxury Overlay */}
      {hasHeroImage && (
        <>
          <img
            key={effectiveHeroImage}
            src={effectiveHeroImage}
            alt=""
            loading="eager"
            decoding="async"
            referrerPolicy={effectiveHeroImage.startsWith('http') ? 'no-referrer' : undefined}
            onError={handleHeroImgError}
            className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01] pointer-events-none transition-opacity duration-500"
          />
          {/* Dynamic CMS Overlay Tint */}
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-300"
            style={{ backgroundColor: `rgba(5, 13, 27, ${overlayOpacity / 100})` }}
          />
          {/* Directional Readability Vignette (Strong left scrim for white text contrast) */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#040b18]/90 via-[#071326]/75 to-[#071326]/35 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#040b18]/85 via-transparent to-[#040b18]/50 pointer-events-none" />
        </>
      )}

      {/* Subtle Ambient Gold Accents */}
      <div className="absolute -top-28 right-0 w-[34rem] h-[22rem] rounded-full bg-[#c5a059]/12 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#c5a059]/70 via-[#e5c57d]/40 to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Navigation Breadcrumb Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
          <nav className="flex items-center gap-2 text-xs font-medium text-slate-200/90">
            <button
              onClick={() => navigateTo('home')}
              className="flex items-center gap-1 transition-colors group cursor-pointer hover:text-[#e5c57d]"
            >
              <span className="material-symbols-outlined text-[15px] group-hover:-translate-x-0.5 transition-transform">arrow_back</span>
              <span>{t('common_home') || 'Ana Səhifə'}</span>
            </button>
            {breadcrumbs.map((bc, idx) => (
              <React.Fragment key={idx}>
                <span className="text-slate-400/70">/</span>
                {bc.page ? (
                  <button
                    onClick={() => navigateTo(bc.page)}
                    className="transition-colors cursor-pointer hover:text-[#e5c57d]"
                  >
                    {bc.label}
                  </button>
                ) : (
                  <span className="font-semibold text-[#e5c57d]">{bc.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>

          {/* Admin shortcut if logged in */}
          {isAdminUser && (
            <button
              onClick={handleAdminEdit}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer bg-white/12 backdrop-blur-md text-[#e5c57d] border border-[#e5c57d]/40 hover:bg-white/20 shadow-sm"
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
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold tracking-[0.18em] uppercase mb-5 bg-[#c5a059]/20 backdrop-blur-md border border-[#e5c57d]/45 text-[#e5c57d] shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-[#e5c57d] animate-pulse" />
              <span>{badge}</span>
            </div>
          )}

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl xl:text-[3.2rem] font-semibold tracking-tight leading-[1.16] mb-5 text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]">
            {title}
          </h1>

          {description && (
            <p className="text-base sm:text-lg leading-relaxed mb-6 max-w-2xl text-slate-200/95 font-light drop-shadow-[0_1px_6px_rgba(0,0,0,0.3)]">
              {description}
            </p>
          )}

          {children && (
            <div className="[&_.border-t]:border-white/20 [&_.bg-white\/70]:bg-white/90 [&_.bg-white\/70]:border-white/50 [&_.bg-white\/70]:shadow-lg">
              {children}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
