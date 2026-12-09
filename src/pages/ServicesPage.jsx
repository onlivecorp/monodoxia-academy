import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { getLocalized } from '../i18n/localize';
import { useApp } from '../context/AppContext';
import PageHero from '../components/PageHero';
import CourseCard from '../components/cards/CourseCard';
import AreaDetailPage from './AreaDetailPage';
import CourseDetailPage from './CourseDetailPage';

export default function ServicesPage() {
  const { t, currentLang, defaultLang } = useLanguage();
  const {
    coursesList = [],
    homeContent = {},
    categoriesList = [],
    getCategoryLabel,
    activeAreaId,
    closeAreaDetail,
    activeCourseDetailId,
    closeCourseDetail
  } = useApp();

  const academy = homeContent?.academy || {};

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

  if (activeCourseDetailId) {
    return <CourseDetailPage courseId={activeCourseDetailId} onBack={closeCourseDetail} />;
  }

  if (activeAreaId) {
    return <AreaDetailPage areaId={activeAreaId} onBack={closeAreaDetail} />;
  }

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#071326]">
      {/* Page Hero */}
      <PageHero
        badge={(t && t('services_hero_badge')) || 'Monodoxia Xidmətləri'}
        title={(t && t('services_hero_title')) || 'Xidmətlərimiz və Tədris Proqramları'}
        description={(t && t('services_hero_desc')) || 'Bütün akademik tədris proqramları və kurslar kataloqu.'}
        breadcrumbs={[{ label: (t && t('nav_services')) || 'Xidmətlərimiz' }]}
        adminCmsBlock="services"
        defaultHeroKey="services"
      />

      {/* BÜTÜN PROQRAMLAR */}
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
