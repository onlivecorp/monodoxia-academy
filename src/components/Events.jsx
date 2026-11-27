import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { getLocalized } from '../i18n/localize';
import { useApp } from '../context/AppContext';
import EventCard from './cards/EventCard';

export default function Events() {
  const { t, currentLang, defaultLang } = useLanguage();
  const { eventsList, homeContent, navigateTo } = useApp();
  const events = homeContent?.events || {};

  const badgeText = getLocalized(events, 'badge', currentLang, defaultLang) || (events.badge !== undefined && events.badge !== null && String(events.badge).trim() !== '' ? events.badge : t('events_badge'));
  const titleText = getLocalized(events, 'title', currentLang, defaultLang) || (events.title !== undefined && events.title !== null && String(events.title).trim() !== '' ? events.title : t('events_title'));
  const descText = getLocalized(events, 'desc', currentLang, defaultLang) || (events.desc !== undefined && events.desc !== null && String(events.desc).trim() !== '' ? events.desc : '');
  const calendarBtnText = getLocalized(events, 'calendarBtnText', currentLang, defaultLang) || (events.calendarBtnText !== undefined && events.calendarBtnText !== null && String(events.calendarBtnText).trim() !== '' ? events.calendarBtnText : t('events_calendar_btn'));

  const list = eventsList || [];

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

    const firstCard = el.querySelector('[data-event-slide]');
    if (firstCard) {
      const cardWidth = firstCard.clientWidth + 24; // width + gap
      const newIndex = Math.round(scrollLeft / cardWidth);
      setActiveIndex(Math.max(0, Math.min(newIndex, list.length - 1)));
    }
  }, [list.length]);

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
    const firstCard = el.querySelector('[data-event-slide]');
    const scrollAmount = firstCard ? firstCard.clientWidth + 24 : el.clientWidth * 0.85;
    el.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth'
    });
  };

  const scrollToSlide = (idx) => {
    const el = sliderRef.current;
    if (!el) return;
    const slides = el.querySelectorAll('[data-event-slide]');
    if (slides[idx]) {
      slides[idx].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
    }
  };

  return (
    <section className="relative overflow-hidden py-16 md:py-24 bg-[#fbf9f5] border-b border-[#e2d9c8]/70" id="tedbirler">
      {/* AMBIENT BACKGROUND GLOW */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[42rem] h-[30rem] rounded-full bg-gradient-to-b from-[#c5a059]/10 via-[#c5a059]/5 to-transparent blur-3xl" />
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
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[#c5a059]/40 bg-white/70 backdrop-blur-md shadow-sm mb-2 anim-badge">
              <span className="w-1.5 h-1.5 rounded-full bg-[#9e782f]"></span>
              <span className="text-[11px] sm:text-xs font-semibold text-[#775a19] tracking-[0.2em] uppercase font-sans">
                {badgeText}
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] text-[#070f1e] font-serif font-medium tracking-tight leading-[1.2] anim-events-title">
              {titleText}
            </h2>
            {descText && (
              <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
                {descText}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto shrink-0">
            {/* Slider Navigation Arrows (Previous / Next) */}
            {list.length > 1 && (
              <div className="inline-flex items-center gap-2 mr-1">
                <button
                  type="button"
                  onClick={() => scroll('left')}
                  disabled={!canScrollLeft}
                  aria-label="Əvvəlki tədbir"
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
                  aria-label="Növbəti tədbir"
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

            {/* View Full Calendar Page Button */}
            <button
              onClick={() => navigateTo ? navigateTo('events') : null}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/85 hover:bg-white border border-[#e2d9c8]/80 hover:border-[#c5a059] shadow-sm text-xs font-semibold text-[#070f1e] hover:text-[#775a19] tracking-wider uppercase transition-all duration-200 cursor-pointer"
            >
              <span>{calendarBtnText}</span>
              <span className="material-symbols-outlined text-[16px] text-[#c5a059]">calendar_month</span>
            </button>
          </div>
        </div>

        {/* EVENTS SLIDER (Horizontal carousel, no stacking) */}
        {list.length > 0 ? (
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
              {list.map(e => (
                <div
                  key={e.id}
                  data-event-slide
                  className="w-[88%] sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] shrink-0 snap-start flex flex-col"
                >
                  <EventCard event={e} variant="widget" />
                </div>
              ))}
            </div>

            {/* Pagination Dots (Mobile & Tablet) */}
            {list.length > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                {list.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => scrollToSlide(idx)}
                    aria-label={`Slayd ${idx + 1}`}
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
          <div className="relative overflow-hidden p-12 sm:p-14 rounded-2xl bg-white/85 backdrop-blur-md border border-[#e2d9c8]/80 shadow-xl text-center max-w-xl mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#fbf9f5] to-[#f5f0e6] border border-[#c5a059]/35 text-[#8a6a1f] flex items-center justify-center mx-auto mb-4 shadow-sm">
              <span className="material-symbols-outlined text-[32px]">event_upcoming</span>
            </div>
            <span className="inline-block px-3 py-1 rounded-full bg-[#c5a059]/15 text-[#775a19] text-[10px] font-semibold tracking-widest uppercase mb-3">
              {t('events_empty_tag') || 'Canlı Proqramlar'}
            </span>
            <h4 className="font-serif text-2xl font-bold text-[#070f1e] mb-2">
              {t('events_empty_title') || 'Tezliklə Yeni Vebinar və Tədbirlər'}
            </h4>
            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed mb-6 font-normal">
              {t('events_empty_desc') || 'Yaxın günlərdə yeni canlı ustad dərsləri, interaktiv sual-cavab vebinarları və ekspert seminarları elan olunacaqdır.'}
            </p>
            <button
              onClick={() => navigateTo ? navigateTo('club') : null}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#070f1e] text-white text-xs font-semibold tracking-wide shadow-md hover:bg-[#112240] transition-colors"
            >
              <span>{t('events_join_club_btn') || 'Zənginlər Klubu İcmasına Qoşul'}</span>
              <span className="material-symbols-outlined text-[16px] text-[#c5a059]">arrow_forward</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
