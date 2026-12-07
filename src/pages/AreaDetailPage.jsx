import React, { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { getLocalized } from '../i18n/localize';
import { useApp } from '../context/AppContext';
import PageHero from '../components/PageHero';
import CourseCard from '../components/cards/CourseCard';
import { AREAS } from '../data/mockData';
import { getAreaDetail, resolveAreaCanonicalKey } from '../data/areaDetailsData';

const DETAIL_UI_LABELS = {
  az: {
    backToAll: 'Bütün İstiqamətlərə Qayıt',
    applyBtn: 'Müraciət et',
    overviewBadge: 'Ətraflı Məlumat',
    overviewHeading: 'İstiqamətin Məramı və Akademik Yanaşma',
    methodologyTitle: 'Tətbiq Edilən Metodologiya',
    modulesBadge: 'Struktur Modullar',
    modulesHeading: 'Əhatə Olunan Əsas Mövzular',
    whoForTitle: 'Kimlər Üçün Uyğundur?',
    outcomesTitle: 'Əldə Edəcəyiniz Nəticələr',
    relatedCoursesBadge: 'Tövsiyə Edilən Proqramlar',
    relatedCoursesHeading: 'Bu İstiqamət Üzrə Kurslar',
    ctaBadge: 'Fərdi və Qrup Qəbulu',
    ctaTitle: 'Bu inkişaf istiqamətində addım atmağa hazırsınız?',
    ctaDesc: 'Mütəxəssislərimizlə fərdi məsləhət, kouçinq seansları və ya strukturlaşdırılmış tədris modulları üçün dərhal müraciət göndərin.',
    otherAreasTitle: 'Digər İnkişaf İstiqamətləri'
  },
  en: {
    backToAll: 'Back to All Pathways',
    applyBtn: 'Apply Now',
    overviewBadge: 'Comprehensive Overview',
    overviewHeading: 'Domain Purpose & Academic Approach',
    methodologyTitle: 'Applied Methodology',
    modulesBadge: 'Curriculum Structure',
    modulesHeading: 'Core Thematic Modules',
    whoForTitle: 'Who Is This For?',
    outcomesTitle: 'Key Transformation Outcomes',
    relatedCoursesBadge: 'Recommended Programs',
    relatedCoursesHeading: 'Related Academy Courses',
    ctaBadge: 'Individual & Group Intake',
    ctaTitle: 'Ready to begin your growth in this direction?',
    ctaDesc: 'Submit a quick application for personalized consultation, coaching sessions, or structured modules with our specialists.',
    otherAreasTitle: 'Explore Other Pathways'
  },
  tr: {
    backToAll: 'Tüm Alanlara Dön',
    applyBtn: 'Başvur',
    overviewBadge: 'Detaylı Bilgi',
    overviewHeading: 'Alan Kapsamı ve Akademik Yaklaşım',
    methodologyTitle: 'Uygulanan Metodoloji',
    modulesBadge: 'Modül Yapısı',
    modulesHeading: 'Temel Odak Konuları',
    whoForTitle: 'Kimler İçin Uygundur?',
    outcomesTitle: 'Kazanacağınız Sonuçlar',
    relatedCoursesBadge: 'Önerilen Programlar',
    relatedCoursesHeading: 'Bu Alanla İlgili Kurslar',
    ctaBadge: 'Bireysel & Grup Başvurusu',
    ctaTitle: 'Bu gelişim alanında adım atmaya hazır mısınız?',
    ctaDesc: 'Uzmanlarımızla bireysel danışmanlık, koçluk seansları veya eğitim modülleri için hemen başvuru yapın.',
    otherAreasTitle: 'Diğer Gelişim Alanları'
  },
  ru: {
    backToAll: 'Ко всем направлениям',
    applyBtn: 'Подать заявку',
    overviewBadge: 'Подробная информация',
    overviewHeading: 'Суть направления и научный подход',
    methodologyTitle: 'Применяемая методология',
    modulesBadge: 'Структура модулей',
    modulesHeading: 'Ключевые темы и направления',
    whoForTitle: 'Для кого подходит?',
    outcomesTitle: 'Ожидаемые результаты',
    relatedCoursesBadge: 'Рекомендуемые программы',
    relatedCoursesHeading: 'Курсы по этому направлению',
    ctaBadge: 'Индивидуальный и групповой прием',
    ctaTitle: 'Готовы сделать шаг в этом направлении?',
    ctaDesc: 'Оставьте быструю заявку для консультации, коучинга или прохождения обучающих модулей с нашими экспертами.',
    otherAreasTitle: 'Другие направления развития'
  }
};

export default function AreaDetailPage({ areaId, onBack }) {
  const { t, currentLang, defaultLang } = useLanguage();
  const {
    homeContent = {},
    areasList = [],
    coursesList = [],
    openApplication,
    openAreaDetail,
    navigateTo
  } = useApp();

  const labels = DETAIL_UI_LABELS[currentLang] || DETAIL_UI_LABELS.az;

  const areas = homeContent?.areas || {};
  const rawActiveAreas = (areas?.items && Array.isArray(areas.items) && areas.items.length > 0)
    ? areas.items
    : (Array.isArray(areasList) && areasList.length > 0 ? areasList : (AREAS || []));

  const activeAreas = Array.isArray(rawActiveAreas)
    ? rawActiveAreas.filter(a => a && typeof a === 'object')
    : [];

  const matchedArea =
    activeAreas.find((a, i) => String(a.id || a.key || `area-${i}`) === String(areaId)) ||
    AREAS.find(a => String(a.id) === String(areaId)) ||
    activeAreas.find(a => resolveAreaCanonicalKey(a) === String(areaId)) ||
    activeAreas[0] ||
    AREAS[0];

  const areaDetail = getAreaDetail(matchedArea, currentLang, defaultLang);

  const itemNumber = (getLocalized && getLocalized(matchedArea, 'number', currentLang, defaultLang)) || matchedArea?.number || '01.';
  const itemTitle = (getLocalized && getLocalized(matchedArea, 'title', currentLang, defaultLang)) || matchedArea?.title || '';
  const itemDesc = (getLocalized && getLocalized(matchedArea, 'desc', currentLang, defaultLang)) || matchedArea?.desc || '';
  const itemIcon = matchedArea?.icon || 'psychology';

  const rawBtnText = (getLocalized && getLocalized(matchedArea, 'btnText', currentLang, defaultLang)) || '';
  const isLegacyExplore = ['kəşf et', 'explore', 'keşfet', 'исследовать', 'узнать больше'].includes(String(rawBtnText).trim().toLowerCase());
  const applyLabel = (!rawBtnText || isLegacyExplore)
    ? ((t && (t('area_apply_btn') || t('course_apply_btn'))) || labels.applyBtn)
    : rawBtnText;

  const [imgSrc, setImgSrc] = useState(areaDetail?.image || '/images/about-main.jpg');

  useEffect(() => {
    setImgSrc(areaDetail?.image || '/images/about-main.jpg');
  }, [areaDetail?.image, areaId]);

  const handleApply = () => {
    if (openApplication && matchedArea) {
      openApplication(
        {
          ...matchedArea,
          id: matchedArea.id || areaId,
          title: itemTitle,
          number: itemNumber,
          icon: itemIcon,
          desc: itemDesc,
          price: ''
        },
        'area',
        { allowGuest: true }
      );
    }
  };

  const handleBackClick = () => {
    if (onBack) {
      onBack();
    } else if (navigateTo) {
      navigateTo('services');
    }
  };

  const relatedCourses = (Array.isArray(coursesList) ? coursesList : []).filter(
    c => c && areaDetail?.relatedCategories?.includes(c.category)
  ).slice(0, 3);

  const otherAreas = activeAreas.filter(a => a && String(a.id) !== String(matchedArea?.id));

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#071326]">
      {/* Page Hero with Area Image */}
      <PageHero
        badge={`${itemNumber} ${areaDetail?.formatBadge || labels.overviewBadge}`}
        title={itemTitle}
        description={areaDetail?.subtitle || itemDesc}
        heroImage={imgSrc}
        breadcrumbs={[
          { label: (t && t('nav_services')) || 'Xidmətlərimiz', page: 'services' },
          { label: itemTitle }
        ]}
      >
        <div className="flex flex-wrap items-center gap-3 mt-7 pt-5 border-t border-white/15">
          <button
            type="button"
            onClick={handleApply}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#c5a059] via-[#e5c57d] to-[#b38f46] text-[#071326] text-xs sm:text-sm font-bold tracking-wider uppercase shadow-lg shadow-[#c5a059]/25 hover:scale-[1.02] transition-all cursor-pointer"
          >
            <span>{applyLabel}</span>
            <span className="material-symbols-outlined text-[17px]">send</span>
          </button>

          <button
            type="button"
            onClick={handleBackClick}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/25 backdrop-blur-md text-xs sm:text-sm font-semibold tracking-wide transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px]">arrow_back</span>
            <span>{labels.backToAll}</span>
          </button>
        </div>
      </PageHero>

      {/* SECTION 1: FEATURED IMAGE + COMPREHENSIVE OVERVIEW */}
      <section className="py-14 md:py-20 bg-[#fbf9f5] border-b border-[#e2d9c8]/70">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Editorial Visual Image Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden border border-[#c5a059]/35 shadow-2xl shadow-[#071326]/10 bg-[#071326] aspect-[4/3] group">
                <img
                  src={imgSrc}
                  alt={itemTitle}
                  referrerPolicy={imgSrc.startsWith('http') ? 'no-referrer' : undefined}
                  onError={() => {
                    if (imgSrc !== '/images/about-main.jpg') {
                      setImgSrc('/images/about-main.jpg');
                    }
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071326]/80 via-[#071326]/15 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#c5a059]/20 backdrop-blur-md border border-[#c5a059]/50 text-[#e5c57d] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[22px]">{itemIcon}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold tracking-[0.2em] text-[#e5c57d] uppercase">
                        {itemNumber}
                      </span>
                      <span className="text-sm font-serif font-semibold text-white line-clamp-1">
                        {itemTitle}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Wide Academic Overview & Methodology */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#c5a059]/40 bg-white shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-[#9e782f]" />
                <span className="text-[11px] font-semibold text-[#775a19] tracking-[0.2em] uppercase">
                  {labels.overviewBadge}
                </span>
              </div>

              <h2 className="font-serif text-2xl sm:text-3xl lg:text-[2.2rem] font-medium text-[#070f1e] leading-snug">
                {labels.overviewHeading}
              </h2>

              <p className="text-base sm:text-lg text-[#071326] font-medium leading-relaxed">
                {itemDesc}
              </p>

              <div className="space-y-4 text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                {areaDetail?.overview?.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              {areaDetail?.methodology && (
                <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#c5a059]/35 shadow-sm flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#070f1e] to-[#112240] text-[#e5c57d] flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]">science</span>
                  </div>
                  <div>
                    <h4 className="font-serif text-base font-bold text-[#070f1e] mb-1">
                      {labels.methodologyTitle}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {areaDetail.methodology}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: CORE THEMATIC MODULES */}
      {areaDetail?.modules?.length > 0 && (
        <section className="py-14 md:py-20 bg-white border-b border-[#e2d9c8]/70">
          <div className="max-w-7xl mx-auto px-6 md:px-12">
            <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#c5a059]/40 bg-[#faf8f5]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#9e782f]" />
                <span className="text-[11px] font-semibold text-[#775a19] tracking-[0.2em] uppercase">
                  {labels.modulesBadge}
                </span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#070f1e]">
                {labels.modulesHeading}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {areaDetail.modules.map((mod, idx) => (
                <div
                  key={idx}
                  className="p-7 rounded-2xl bg-[#fbf9f5] border border-[#e2d9c8]/80 hover:border-[#c5a059]/70 transition-all duration-300 shadow-sm hover:shadow-lg flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#c5a059]/35 text-[#775a19] font-serif font-bold text-sm flex items-center justify-center shrink-0 shadow-2xs">
                    0{idx + 1}
                  </div>
                  <div>
                    <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#070f1e] mb-2">
                      {mod.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {mod.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 3: WHO IS IT FOR & KEY OUTCOMES */}
      <section className="py-14 md:py-20 bg-[#faf8f5] border-b border-[#e2d9c8]/70">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Who Is It For */}
            <div className="p-8 sm:p-10 rounded-3xl bg-white border border-[#e2d9c8]/80 shadow-sm space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#fbf9f5] border border-[#c5a059]/40 text-[#775a19] flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">groups</span>
                </div>
                <h3 className="font-serif text-2xl font-semibold text-[#070f1e]">
                  {labels.whoForTitle}
                </h3>
              </div>

              <ul className="space-y-4">
                {areaDetail?.whoFor?.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm sm:text-base text-slate-700 leading-relaxed">
                    <span className="material-symbols-outlined text-[20px] text-[#c5a059] shrink-0 mt-0.5">
                      check_circle
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Outcomes (Luxury Navy Contrast Card) */}
            <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-[#071326] via-[#0b1c36] to-[#050d1a] border border-[#c5a059]/35 text-white shadow-xl space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#c5a059]/20 border border-[#c5a059]/45 text-[#e5c57d] flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">auto_awesome</span>
                </div>
                <h3 className="font-serif text-2xl font-semibold text-white">
                  {labels.outcomesTitle}
                </h3>
              </div>

              <ul className="space-y-4">
                {areaDetail?.outcomes?.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm sm:text-base text-slate-200 leading-relaxed">
                    <span className="material-symbols-outlined text-[20px] text-[#e5c57d] shrink-0 mt-0.5">
                      verified
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: RELATED ACADEMY COURSES (IF ANY) */}
      {relatedCourses.length > 0 && (
        <section className="py-14 md:py-20 bg-white border-b border-[#e2d9c8]/70">
          <div className="max-w-7xl mx-auto px-6 md:px-12">
            <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#c5a059]/40 bg-[#faf8f5]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#9e782f]" />
                <span className="text-[11px] font-semibold text-[#775a19] tracking-[0.2em] uppercase">
                  {labels.relatedCoursesBadge}
                </span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#070f1e]">
                {labels.relatedCoursesHeading}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {relatedCourses.map((c, idx) => (
                <CourseCard key={c.id || idx} course={c} variant="page" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 5: APPLICATION CTA & OTHER PATHWAYS */}
      <section className="py-14 md:py-20 bg-[#fbf9f5]">
        <div className="max-w-7xl mx-auto px-6 md:px-12 space-y-16">
          {/* CTA Box */}
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#071326] via-[#0a1932] to-[#040e1c] border border-[#c5a059]/35 p-8 sm:p-14 text-center text-white shadow-2xl">
            <div className="max-w-2xl mx-auto space-y-5">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#c5a059]/15 border border-[#c5a059]/40">
                <span className="material-symbols-outlined text-[15px] text-[#e5c57d]">workspace_premium</span>
                <span className="text-[11px] font-semibold tracking-[0.22em] text-[#e5c57d] uppercase">
                  {labels.ctaBadge}
                </span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl font-medium text-white leading-snug">
                {labels.ctaTitle}
              </h3>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-light">
                {labels.ctaDesc}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleApply}
                  className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-gradient-to-r from-[#c5a059] via-[#e5c57d] to-[#b38f46] text-[#071326] font-bold text-xs sm:text-sm tracking-wider uppercase shadow-lg shadow-[#c5a059]/25 hover:scale-[1.02] transition-all cursor-pointer"
                >
                  <span>{applyLabel}</span>
                  <span className="material-symbols-outlined text-[18px]">send</span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick Switcher to Other 7 Directions */}
          {otherAreas.length > 0 && (
            <div>
              <h3 className="font-serif text-2xl font-semibold text-[#070f1e] mb-6 text-center">
                {labels.otherAreasTitle}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {otherAreas.map((other, idx) => {
                  const otherNum = (getLocalized && getLocalized(other, 'number', currentLang, defaultLang)) || other?.number || '';
                  const otherTitle = (getLocalized && getLocalized(other, 'title', currentLang, defaultLang)) || other?.title || '';
                  return (
                    <button
                      key={other.id || idx}
                      type="button"
                      onClick={() => openAreaDetail && openAreaDetail(other.id ? other : { ...other, id: resolveAreaCanonicalKey(other) })}
                      className="text-left p-5 rounded-2xl bg-white hover:bg-[#070f1e] border border-[#e2d9c8] hover:border-[#c5a059] text-[#070f1e] hover:text-white transition-all duration-200 shadow-xs hover:shadow-lg group cursor-pointer flex items-center gap-3.5"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#fbf9f5] group-hover:bg-[#c5a059]/20 border border-[#c5a059]/30 text-[#775a19] group-hover:text-[#e5c57d] flex items-center justify-center shrink-0 transition-colors">
                        <span className="material-symbols-outlined text-[20px]">{other.icon || 'explore'}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="block text-[10px] font-bold tracking-[0.16em] text-[#775a19] group-hover:text-[#e5c57d] uppercase">
                          {otherNum}
                        </span>
                        <span className="font-serif text-sm font-semibold line-clamp-2 leading-snug">
                          {otherTitle}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
