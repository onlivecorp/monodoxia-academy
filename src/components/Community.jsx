import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { getLocalized } from '../i18n/localize';
import { useApp } from '../context/AppContext';

export default function Community() {
  const { t, currentLang, defaultLang } = useLanguage();
  const {
    communityTopics = [],
    likeTopic,
    isTopicLiked,
    openTopicDetail,
    navigateTo
  } = useApp();

  const safeTopics = Array.isArray(communityTopics) ? communityTopics : [];
  const publishedTopics = safeTopics.filter(t => t && t.status !== 'draft');

  // Sort by pinned or latest
  const sortedTopics = [...publishedTopics].sort((a, b) => {
    const aPin = Boolean(a.pinned || (typeof a.badge === 'string' && a.badge.includes('📌')));
    const bPin = Boolean(b.pinned || (typeof b.badge === 'string' && b.badge.includes('📌')));
    if (aPin !== bPin) return aPin ? -1 : 1;
    return 0;
  });

  const sliderRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  const updateScrollState = useCallback(() => {
    const el = sliderRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);

    const firstCard = el.querySelector('[data-blog-slide]');
    if (firstCard) {
      const cardWidth = firstCard.clientWidth + 24; // width + gap
      const newIndex = Math.round(scrollLeft / cardWidth);
      setActiveIndex(Math.max(0, Math.min(newIndex, sortedTopics.length - 1)));
    }
  }, [sortedTopics.length]);

  useEffect(() => {
    updateScrollState();
    const el = sliderRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);
    return () => {
      el.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [updateScrollState]);

  const scroll = (direction) => {
    const el = sliderRef.current;
    if (!el) return;
    const firstCard = el.querySelector('[data-blog-slide]');
    const scrollAmount = firstCard ? firstCard.clientWidth + 24 : el.clientWidth * 0.85;
    el.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth'
    });
  };

  const scrollToSlide = (idx) => {
    const el = sliderRef.current;
    if (!el) return;
    const slides = el.querySelectorAll('[data-blog-slide]');
    if (slides[idx]) {
      slides[idx].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
    }
  };

  return (
    <section className="relative overflow-hidden py-16 md:py-24 bg-[#fbf9f5] border-b border-[#e2d9c8]/70" id="bloq">
      {/* AMBIENT BACKGROUND GLOW */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div className="absolute top-1/2 -right-32 w-[38rem] h-[38rem] rounded-full bg-gradient-to-bl from-[#c5a059]/10 via-[#c5a059]/5 to-transparent blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-gradient-to-tr from-[#0a192f]/5 via-[#c5a059]/5 to-transparent blur-3xl" />
        <div 
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #070f1e 1px, transparent 0)`,
            backgroundSize: '36px 36px'
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 md:px-12">
        {/* SECTION HEADER */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#c5a059]/40 bg-white/70 backdrop-blur-md shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-[#9e782f]"></span>
              <span className="text-[11px] sm:text-xs font-semibold text-[#775a19] tracking-[0.2em] uppercase font-sans">
                {t('nav_community') || 'Bloq'}
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.5rem] text-[#070f1e] font-serif font-medium tracking-tight leading-[1.2]">
              {t('blog_section_title') || 'Bloq Yazıları və İntellektual Məqalələr'}
            </h2>
            <p className="text-base text-slate-600 leading-relaxed font-normal">
              {t('blog_section_desc') || 'Psixologiya, nevrobiologiya, fərdi inkişaf və intellektual mövzularda ekspertlərimizin ən son məqalələri.'}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto shrink-0">
            {/* Slider Navigation Arrows */}
            {sortedTopics.length > 1 && (
              <div className="inline-flex items-center gap-2 mr-1">
                <button
                  type="button"
                  onClick={() => scroll('left')}
                  disabled={!canScrollLeft}
                  aria-label="Əvvəlki məqalə"
                  className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all duration-200 cursor-pointer ${
                    canScrollLeft
                      ? 'bg-white hover:bg-[#070f1e] text-[#070f1e] hover:text-[#e5c57d] border-[#e2d9c8] hover:border-[#070f1e] shadow-sm hover:shadow-md'
                      : 'bg-white/40 text-slate-300 border-[#e2d9c8]/50 cursor-not-allowed opacity-50'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">arrow_back</span>
                </button>
                <button
                  type="button"
                  onClick={() => scroll('right')}
                  disabled={!canScrollRight}
                  aria-label="Növbəti məqalə"
                  className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all duration-200 cursor-pointer ${
                    canScrollRight
                      ? 'bg-white hover:bg-[#070f1e] text-[#070f1e] hover:text-[#e5c57d] border-[#e2d9c8] hover:border-[#070f1e] shadow-sm hover:shadow-md'
                      : 'bg-white/40 text-slate-300 border-[#e2d9c8]/50 cursor-not-allowed opacity-50'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                </button>
              </div>
            )}

            <button
              onClick={() => navigateTo('icma')}
              className="px-5 py-2.5 rounded-xl bg-white/85 hover:bg-white text-[#070f1e] hover:text-[#775a19] border border-[#e2d9c8]/80 hover:border-[#c5a059] text-xs font-semibold tracking-wider uppercase transition-all flex items-center gap-2 cursor-pointer shadow-sm hover:shadow-md"
            >
              <span>{t('blog_view_all') || 'Bütün Yazılar'}</span>
              <span className="material-symbols-outlined text-[16px] text-[#c5a059]">arrow_forward</span>
            </button>
          </div>
        </div>

        {/* BLOG SLIDER (Max 3 visible on desktop, swipeable carousel on mobile/tablet) */}
        {sortedTopics.length > 0 ? (
          <div className="relative">
            <div
              ref={sliderRef}
              className="flex gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory py-3 px-1 no-scrollbar select-none"
              style={{
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
                WebkitOverflowScrolling: 'touch'
              }}
            >
              {sortedTopics.map((post) => {
                const title = getLocalized(post, 'title', currentLang, defaultLang) || post.title;
                const plainSnippet = (post.snippet || post.content || '').replace(/<[^>]*>?/gm, '');
                const cover = (post.coverImage || post.image || '').trim();
                const readDuration = post.readTime || '3 dəqiqə';
                const isLiked = isTopicLiked(post.id);
                const commentsCount = Array.isArray(post.comments)
                  ? post.comments.reduce((acc, c) => acc + 1 + (Array.isArray(c.replies) ? c.replies.length : 0), 0)
                  : (post.repliesCount || 0);

                return (
                  <div
                    key={post.id}
                    data-blog-slide
                    className="w-[88%] sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] shrink-0 snap-start flex flex-col"
                  >
                    <article
                      onClick={() => openTopicDetail(post)}
                      className="group bg-white rounded-3xl border border-[#c5a059]/25 hover:border-[#c5a059]/60 shadow-[0_4px_20px_-4px_rgba(7,19,38,0.05)] hover:shadow-[0_16px_36px_-8px_rgba(7,19,38,0.12)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between h-full overflow-hidden cursor-pointer"
                    >
                      {/* Top Gold Stripe if card has no cover image */}
                      {!cover && (
                        <div className="h-1.5 w-full bg-gradient-to-r from-[#c5a059] via-[#e5c57d] to-[#775a19]" />
                      )}

                      {/* Card Thumbnail */}
                      {cover ? (
                        <div className="relative h-48 w-full overflow-hidden bg-slate-900">
                          <img
                            src={cover}
                            alt={title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                          <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                            <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-[#071326]/85 backdrop-blur-sm text-[#e5c57d] border border-[#c5a059]/40 uppercase tracking-wider">
                              #{post.badge || 'Bloq'}
                            </span>
                          </div>
                        </div>
                      ) : null}

                      {/* Card Content */}
                      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2.5">
                          {!cover && (
                            <div className="flex items-center justify-between mb-1">
                              <span className="px-3 py-0.5 rounded-full text-[10px] font-bold bg-[#c5a059]/15 text-[#775a19] uppercase tracking-wider">
                                #{post.badge || 'Bloq'}
                              </span>
                            </div>
                          )}

                          <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
                            <span>{post.time || post.time_ago || 'İndicə'}</span>
                            <span>•</span>
                            <span>{readDuration} oxu</span>
                          </div>

                          <h3 className="font-serif text-lg sm:text-xl font-medium text-[#071326] group-hover:text-[#775a19] transition-colors leading-snug line-clamp-2">
                            {title}
                          </h3>

                          <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed font-light">
                            {plainSnippet}
                          </p>
                        </div>

                        {/* Author & Footer Meta */}
                        <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-slate-100 text-[#071326] font-bold text-xs flex items-center justify-center border border-slate-200">
                              {(post.author || 'M')[0].toUpperCase()}
                            </div>
                            <span className="font-semibold text-slate-800 text-xs truncate max-w-[120px]">
                              {post.author || 'Müəllif'}
                            </span>
                          </div>

                          <div className="flex items-center gap-3 text-slate-400">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                likeTopic(post.id);
                              }}
                              className={`flex items-center gap-1 transition-colors ${
                                isLiked ? 'text-rose-600 font-bold' : 'hover:text-rose-600'
                              }`}
                            >
                              <span className={`material-symbols-outlined text-[15px] ${isLiked ? 'fill-current' : ''}`}>
                                favorite
                              </span>
                              <span>{post.likes || 0}</span>
                            </button>

                            <div className="flex items-center gap-1">
                              <span className="material-symbols-outlined text-[15px]">chat_bubble</span>
                              <span>{commentsCount}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>

            {/* Pagination Dots */}
            {sortedTopics.length > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                {sortedTopics.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => scrollToSlide(idx)}
                    aria-label={`Məqalə ${idx + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === activeIndex
                        ? 'w-7 bg-[#775a19]'
                        : 'w-2 bg-[#c5a059]/35 hover:bg-[#c5a059]/70'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-[#c5a059]/30 p-12 text-center shadow-sm max-w-xl mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-[#c5a059]/15 text-[#775a19] flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-3xl">article</span>
            </div>
            <h4 className="font-serif text-xl font-medium text-[#071326] mb-2">Bloq Yazıları Hazırlanır</h4>
            <p className="text-sm text-slate-500 font-light">Tezliklə ekspertlərimizin yeni məqalələri burada dərc olunacaqdır.</p>
          </div>
        )}
      </div>
    </section>
  );
}
