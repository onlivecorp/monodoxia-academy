import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { getLocalized } from '../i18n/localize';
import { useApp } from '../context/AppContext';
import PageHero from '../components/PageHero';
import CourseCard from '../components/cards/CourseCard';
import AreaDetailPage from './AreaDetailPage';
import { AREAS } from '../data/mockData';

export default function ServicesPage() {
  const { t, currentLang, defaultLang } = useLanguage();
  const {
    coursesList = [],
    homeContent = {},
    areasList = [],
    categoriesList = [],
    getCategoryLabel,
    openApplication,
    activeAreaId,
    openAreaDetail,
    closeAreaDetail,
    navigateTo
  } = useApp();

  const areas = homeContent?.areas || {};
  const academy = homeContent?.academy || {};

  const rawActiveAreas = (areas?.items && Array.isArray(areas.items) && areas.items.length > 0)
    ? areas.items
    : (Array.isArray(areasList) && areasList.length > 0 ? areasList : (AREAS || []));

  const activeAreas = Array.isArray(rawActiveAreas)
    ? rawActiveAreas.filter(a => a && typeof a === 'object')
    : [];

  const [courseFilter, setCourseFilter] = useState('all');
  const [courseSearch, setCourseSearch] = useState('');

  const courseCategories = (Array.isArray(categoriesList) ? categoriesList : [])
    .filter(c => c && typeof c === 'object' && (c.type === 'course' || c.type === 'all'));

  const safeCourses = Array.isArray(coursesList)
    ? coursesList.filter(c => c && typeof c === 'object')
    : [];

  const filteredCourses = safeCourses.filter(c => {
    if (!c) return false;
    const matchesFilter = courseFilter === 'all' || c.category === courseFilter;
    const title = (getLocalized && getLocalized(c, 'title', currentLang, defaultLang)) || c.title || '';
    const desc = (getLocalized && getLocalized(c, 'description', currentLang, defaultLang)) || c.description || '';
    const instructor = c.instructor || '';
    const query = (courseSearch || '').trim().toLowerCase();
    const matchesSearch = !query ||
      String(title).toLowerCase().includes(query) ||
      String(desc).toLowerCase().includes(query) ||
      String(instructor).toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  });

  const areasBadge = (getLocalized && getLocalized(areas, 'badge', currentLang, defaultLang, t ? t('areas_badge') : '')) || (t ? t('areas_badge') : '') || 'İnkişaf Sahələri';
  const areasTitle = (getLocalized && getLocalized(areas, 'title', currentLang, defaultLang, t ? t('areas_title') : '')) || (t ? t('areas_title') : '') || '8 Fərqli İnkişaf İstiqaməti';
  const areasDesc = (getLocalized && getLocalized(areas, 'desc', currentLang, defaultLang, t ? t('areas_desc') : '')) || (t ? t('areas_desc') : '') || 'Şüur, emosiyalar, münasibətlər və daxili balans üzrə ixtisaslaşmış akademik metodologiyalar.';

  if (activeAreaId) {
    return <AreaDetailPage areaId={activeAreaId} onBack={closeAreaDetail} />;
  }

  const handleAreaClick = (e, targetLink) => {
    if (!targetLink || typeof targetLink !== 'string') return;
    if (targetLink.startsWith('#')) {
      const id = targetLink.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      if (id === 'proqramlar' || id === 'akademiya') {
        e.preventDefault();
        const progsEl = document.getElementById('butun-proqramlar');
        if (progsEl) progsEl.scrollIntoView({ behavior: 'smooth' });
      }
    } else if (targetLink.includes('monodoxia.com/haqqimizda') || targetLink.endsWith('/haqqimizda')) {
      e.preventDefault();
      if (navigateTo) navigateTo('haqqimizda');
    } else if (targetLink.startsWith('/') || ['akademiya', 'club', 'coaching', 'community', 'events', 'haqqimizda'].includes(targetLink)) {
      e.preventDefault();
      const clean = targetLink.replace(/^\//, '');
      if (navigateTo) navigateTo(clean);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#071326]">
      {/* Page Hero */}
      <PageHero
        badge={(t && t('services_hero_badge')) || 'Monodoxia Xidmətləri'}
        title={(t && t('services_hero_title')) || 'Xidmətlərimiz və Tədris Proqramları'}
        description={(t && t('services_hero_desc')) || 'Şəxsi inkişafın 8 əsas istiqaməti üzrə hazırlanmış xidmətlər və bütün akademik tədris proqramları kataloqu.'}
        breadcrumbs={[{ label: (t && t('nav_services')) || 'Xidmətlərimiz' }]}
        adminCmsBlock="academy"
      />

      {/* SECTION 1: 8 FƏRQLİ İNKİŞAF İSTİQAMƏTİ */}
      <section className="relative overflow-hidden py-16 md:py-24 bg-[#fbf9f5] border-b border-[#e2d9c8]/70" id="inkisaf-istiqametleri">
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[42rem] h-[28rem] rounded-full bg-gradient-to-b from-[#c5a059]/10 via-[#c5a059]/5 to-transparent blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[#c5a059]/40 bg-white/70 backdrop-blur-md shadow-sm transition-all duration-300">
              <span className="w-1.5 h-1.5 rounded-full bg-[#9e782f]"></span>
              <span className="text-[11px] sm:text-xs font-semibold text-[#775a19] tracking-[0.2em] uppercase font-sans">
                {areasBadge}
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] text-[#070f1e] font-serif font-medium tracking-tight leading-[1.2]">
              {areasTitle}
            </h2>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
              {areasDesc}
            </p>
          </div>

          {/* DYNAMIC AREAS GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {activeAreas.map((a, idx) => {
              if (!a) return null;
              const rawBtnText = (getLocalized && getLocalized(a, 'btnText', currentLang, defaultLang)) || '';
              const isLegacyExplore = ['kəşf et', 'explore', 'keşfet', 'исследовать', 'узнать больше'].includes(String(rawBtnText).trim().toLowerCase());
              const btnLabel = (!rawBtnText || isLegacyExplore)
                ? ((t && (t('area_apply_btn') || t('course_apply_btn'))) || 'Müraciət et')
                : rawBtnText;
              const itemNumber = (getLocalized && getLocalized(a, 'number', currentLang, defaultLang)) || a?.number || `0${idx + 1}.`;
              const itemTitle = (getLocalized && getLocalized(a, 'title', currentLang, defaultLang)) || a?.title || '';
              const itemDesc = (getLocalized && getLocalized(a, 'desc', currentLang, defaultLang)) || a?.desc || '';
              const itemIcon = a?.icon || 'psychology';
              const itemKey = a?.id || `area-${idx}`;

              const handleApplyArea = () => {
                if (openApplication) {
                  openApplication(
                    {
                      ...a,
                      id: itemKey,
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

              return (
                <div
                  key={itemKey}
                  onClick={() => openAreaDetail && openAreaDetail(a)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openAreaDetail && openAreaDetail(a);
                    }
                  }}
                  className="group relative bg-white/85 hover:bg-white p-7 rounded-2xl border border-[#e2d9c8]/75 hover:border-[#c5a059]/70 shadow-sm hover:shadow-2xl hover:shadow-[#c5a059]/12 transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between overflow-hidden cursor-pointer"
                >
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#c5a059] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  <div>
                    <div className="flex items-start justify-between gap-2 mb-5">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#fbf9f5] to-[#f5f0e6] group-hover:bg-gradient-to-br group-hover:from-[#070f1e] group-hover:to-[#112240] border border-[#c5a059]/30 group-hover:border-[#070f1e] text-[#8a6a1f] group-hover:text-[#c5a059] flex items-center justify-center transition-all duration-300 shadow-sm">
                        <span className="material-symbols-outlined text-[24px] transition-transform duration-300 group-hover:scale-110">
                          {itemIcon}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#fbf9f5] border border-[#c5a059]/25 text-[10px] font-semibold tracking-wider uppercase text-[#775a19] opacity-80 group-hover:opacity-100 group-hover:border-[#c5a059]/60 transition-all">
                        <span>{(t && t('common_details')) || 'Ətraflı'}</span>
                        <span className="material-symbols-outlined text-[13px]">open_in_new</span>
                      </span>
                    </div>

                    <span className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#775a19] mb-1.5 font-sans">
                      {itemNumber}
                    </span>

                    <h3 className="font-serif text-xl font-semibold text-[#070f1e] group-hover:text-[#775a19] transition-colors mb-3 leading-snug">
                      {itemTitle}
                    </h3>

                    <p className="text-sm text-slate-600 leading-relaxed font-normal mb-6">
                      {itemDesc}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="w-full inline-flex items-center justify-between text-xs font-semibold tracking-wider text-[#070f1e] group-hover:text-[#775a19] uppercase pt-4 border-t border-[#e2d9c8]/50 group-hover:border-[#c5a059]/50 transition-all duration-300 cursor-pointer text-left"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleApplyArea();
                    }}
                  >
                    <span>{btnLabel}</span>
                    <span className="material-symbols-outlined text-[16px] text-[#c5a059] transition-transform duration-300 group-hover:translate-x-1">
                      arrow_forward
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 2: BÜTÜN PROQRAMLAR */}
      <section className="relative overflow-hidden py-16 md:py-24 bg-white" id="butun-proqramlar">
        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          <div className="text-center max-w-2xl mx-auto space-y-4 mb-12">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[#c5a059]/40 bg-white/70 backdrop-blur-md shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-[#9e782f]"></span>
              <span className="text-[11px] sm:text-xs font-semibold text-[#775a19] tracking-[0.2em] uppercase font-sans">
                {(t && t('services_programs_badge')) || 'Akademik Tədris'}
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] text-[#070f1e] font-serif font-medium tracking-tight leading-[1.2]">
              {(t && t('services_programs_title')) || 'Bütün Proqramlar və Kurslar'}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-3xl mx-auto font-light leading-relaxed">
              {(t && t('services_programs_desc')) || 'Öz sahəsində ixtisaslaşmış mütəxəssislərin hazırladığı sertifikatlı tədris modulları və praktiki dərslər.'}
            </p>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="bg-[#faf8f5] border border-[#c5a059]/25 rounded-2xl p-4 sm:p-5 shadow-sm mb-10 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
            <div className="relative flex-1 max-w-full md:max-w-md">
              <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-[#775a19]">search</span>
              <input
                type="text"
                placeholder={(getLocalized && getLocalized(academy, 'searchPlaceholder', currentLang, defaultLang)) || 'Kurs və ya kouç axtar...'}
                value={courseSearch}
                onChange={e => setCourseSearch(e.target.value)}
                className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl bg-white border border-[#c5a059]/30 focus:border-[#775a19] focus:ring-2 focus:ring-[#c5a059]/20 outline-none transition-all placeholder-[#94a3b8] text-[#071326]"
              />
              {courseSearch && (
                <button
                  onClick={() => setCourseSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#071326] transition-colors p-1"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              )}
            </div>

            <div className="relative w-full md:w-80 shrink-0">
              <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-[#775a19] pointer-events-none">
                filter_list
              </span>
              <select
                value={courseFilter}
                onChange={e => setCourseFilter(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl bg-white border border-[#c5a059]/30 focus:border-[#775a19] focus:ring-2 focus:ring-[#c5a059]/20 outline-none transition-all text-[#071326] font-medium appearance-none cursor-pointer hover:border-[#c5a059]/60"
              >
                <option value="all">
                  {(t && t('filter_all')) || 'Bütün Proqramlar'}
                </option>
                {courseCategories.map((cat, idx) => {
                  const catKey = cat?.key || cat?.id || `cat-${idx}`;
                  const label = (getCategoryLabel ? getCategoryLabel(catKey, currentLang) : (cat?.name || catKey)) || catKey;
                  return (
                    <option key={catKey} value={catKey}>
                      {label}
                    </option>
                  );
                })}
              </select>
              <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-[18px] text-[#775a19] pointer-events-none">
                expand_more
              </span>
            </div>
          </div>

          {/* Results Summary Bar */}
          <div className="flex items-center justify-between mb-8 px-1 text-xs text-[#64748b]">
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-[#775a19]">school</span>
              <span>{(t && t('academy_found_programs')) || 'Tapılan proqramlar:'} <strong className="text-[#071326] font-semibold text-sm">{filteredCourses.length}</strong></span>
            </span>
            {(courseFilter !== 'all' || courseSearch) && (
              <button
                onClick={() => { setCourseFilter('all'); setCourseSearch(''); }}
                className="text-[#775a19] hover:text-[#071326] font-medium flex items-center gap-1 hover:underline cursor-pointer"
              >
                <span className="material-symbols-outlined text-[14px]">refresh</span>
                <span>{(getLocalized && getLocalized(academy, 'resetFilterBtnText', currentLang, defaultLang)) || (t && t('reset_filter')) || 'Filteri sıfırla'}</span>
              </button>
            )}
          </div>

          {/* Courses Grid */}
          {filteredCourses.length === 0 ? (
            <div className="relative overflow-hidden p-10 sm:p-14 rounded-2xl bg-white border border-[#e2d9c8]/80 shadow-md text-center max-w-xl mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#fbf9f5] to-[#f5f0e6] border border-[#c5a059]/35 text-[#8a6a1f] flex items-center justify-center mx-auto mb-4 shadow-sm">
                <span className="material-symbols-outlined text-[32px]">school</span>
              </div>
              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#070f1e] mb-2">
                {(getLocalized && getLocalized(academy, 'emptyTitle', currentLang, defaultLang)) || 'Uyğun proqram tapılmadı'}
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed mb-6">
                Axtarış sorğunuz üzrə kurs tapılmadı. Zəhmət olmasa filtrləri dəyişin və ya sıfırlayın.
              </p>
              <button
                onClick={() => { setCourseFilter('all'); setCourseSearch(''); }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#070f1e] text-white text-xs font-semibold tracking-wide shadow-md hover:bg-[#112240] transition-colors"
              >
                <span>{(t && t('reset_filter')) || 'Bütün Proqramları Göstər'}</span>
                <span className="material-symbols-outlined text-[16px]">restart_alt</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredCourses.map((c, idx) => (
                <CourseCard key={c?.id || `course-${idx}`} course={c} variant="page" />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
