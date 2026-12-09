import React, { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { getLocalized, translateStatus, translatePrice } from '../i18n/localize';
import { useApp } from '../context/AppContext';
import PageHero from '../components/PageHero';
import { COURSES } from '../data/mockData';
import { getCourseDetail } from '../data/courseDetailsData';

const COURSE_UI_LABELS = {
  az: {
    backToAll: 'Bütün Proqramlara Qayıt',
    applyBtn: 'Müraciət Et',
    startBtn: 'Dərslərə Başla',
    overviewBadge: 'Proqram Haqqında',
    overviewHeading: 'Tədris Məzmunu və Akademik Yanaşma',
    methodologyTitle: 'Tədris Metodologiyası',
    modulesBadge: 'Tədris Planı',
    modulesHeading: 'Proqramın Struktur Modulları',
    whoForTitle: 'Kimlər Üçün Uyğundur?',
    outcomesTitle: 'Əldə Edəcəyiniz Nəticələr',
    categoryLabel: 'İstiqamət',
    instructorLabel: 'Aparıcı Kouç',
    durationLabel: 'Format & Müddət',
    priceLabel: 'Proqram Dəyəri',
    ctaBadge: 'Qeydiyyat və İştirak',
    ctaTitle: 'Bu proqrama qoşulmağa hazırsınız?',
    ctaDesc: 'Yerlərin sayı məhdud ola bilər. Qeydiyyat üçün dərhal müraciət göndərin — koordinatorumuz sizinlə ən qısa zamanda əlaqə saxlayacaq.',
    otherProgramsTitle: 'Digər Proqramlar və Kurslar',
    appliedStatus: 'Qeydiyyatdan keçmisiniz'
  },
  en: {
    backToAll: 'Back to All Programs',
    applyBtn: 'Apply Now',
    startBtn: 'Start Lessons',
    overviewBadge: 'Program Overview',
    overviewHeading: 'Curriculum Depth & Academic Approach',
    methodologyTitle: 'Teaching Methodology',
    modulesBadge: 'Curriculum Plan',
    modulesHeading: 'Program Modules',
    whoForTitle: 'Who Is This For?',
    outcomesTitle: 'Key Learning Outcomes',
    categoryLabel: 'Category',
    instructorLabel: 'Lead Instructor',
    durationLabel: 'Format & Duration',
    priceLabel: 'Program Fee',
    ctaBadge: 'Enrollment & Intake',
    ctaTitle: 'Ready to join this program?',
    ctaDesc: 'Submit your application in seconds. Our academic coordinator will contact you with schedule and enrollment details.',
    otherProgramsTitle: 'Explore Other Programs',
    appliedStatus: 'Enrolled'
  },
  tr: {
    backToAll: 'Tüm Programlara Dön',
    applyBtn: 'Başvur',
    startBtn: 'Derslere Başla',
    overviewBadge: 'Program Hakkında',
    overviewHeading: 'Eğitim İçeriği ve Akademik Yaklaşım',
    methodologyTitle: 'Eğitim Metodolojisi',
    modulesBadge: 'Müfredat',
    modulesHeading: 'Program Modülleri',
    whoForTitle: 'Kimler İçin Uygundur?',
    outcomesTitle: 'Kazanacağınız Sonuçlar',
    categoryLabel: 'Kategori',
    instructorLabel: 'Eğitmen / Koç',
    durationLabel: 'Format & Süre',
    priceLabel: 'Program Ücreti',
    ctaBadge: 'Kayıt ve Katılım',
    ctaTitle: 'Bu programa katılmaya hazır mısınız?',
    ctaDesc: 'Başvurunuzu hemen iletin. Koordinatörümüz takvim ve kayıt detayları için en kısa sürede sizinle iletişime geçecektir.',
    otherProgramsTitle: 'Diğer Programlar ve Kurslar',
    appliedStatus: 'Kayıtlı'
  },
  ru: {
    backToAll: 'Ко всем программам',
    applyBtn: 'Подать заявку',
    startBtn: 'Начать уроки',
    overviewBadge: 'О программе',
    overviewHeading: 'Содержание курса и научный подход',
    methodologyTitle: 'Методология обучения',
    modulesBadge: 'Учебный план',
    modulesHeading: 'Модули программы',
    whoForTitle: 'Для кого подходит?',
    outcomesTitle: 'Ключевые результаты',
    categoryLabel: 'Направление',
    instructorLabel: 'Ведущий коуч',
    durationLabel: 'Формат и длительность',
    priceLabel: 'Стоимость программы',
    ctaBadge: 'Регистрация и участие',
    ctaTitle: 'Готовы присоединиться к программе?',
    ctaDesc: 'Оставьте заявку прямо сейчас — наш координатор свяжется с вами и предоставит расписание и детали участия.',
    otherProgramsTitle: 'Другие программы и курсы',
    appliedStatus: 'Вы записаны'
  }
};

export default function CourseDetailPage({ courseId, onBack }) {
  const { t, currentLang, defaultLang } = useLanguage();
  const {
    coursesList = [],
    currentUser,
    applicationsList = [],
    openApplication,
    openPlayer,
    openCourseDetail,
    getCategoryLabel,
    navigateTo
  } = useApp();

  const labels = COURSE_UI_LABELS[currentLang] || COURSE_UI_LABELS.az;

  const safeCourses = (Array.isArray(coursesList) && coursesList.length > 0 ? coursesList : COURSES)
    .filter(c => c && typeof c === 'object');

  const matchedCourse =
    safeCourses.find(c => String(c.id) === String(courseId)) ||
    COURSES.find(c => String(c.id) === String(courseId)) ||
    safeCourses[0];

  const courseDetail = getCourseDetail(matchedCourse, currentLang, defaultLang);

  const courseTitle = (getLocalized && getLocalized(matchedCourse, 'title', currentLang, defaultLang)) || matchedCourse?.title || '';
  const courseDesc = (getLocalized && getLocalized(matchedCourse, 'description', currentLang, defaultLang)) || matchedCourse?.description || '';
  const courseBadge = (getLocalized && getLocalized(matchedCourse, 'badge', currentLang, defaultLang)) || matchedCourse?.badge || '';
  const courseDuration = (getLocalized && getLocalized(matchedCourse, 'duration', currentLang, defaultLang)) || matchedCourse?.duration || '';
  const courseStatus = translateStatus(matchedCourse?.status || 'Qrup qəbulu aktivdir', currentLang);
  const coursePrice = translatePrice(matchedCourse?.price || '', currentLang);
  const categoryLabel = getCategoryLabel ? getCategoryLabel(matchedCourse?.category, currentLang) : (matchedCourse?.category || '');

  const [imgSrc, setImgSrc] = useState(courseDetail?.image || '/images/about-main.jpg');

  useEffect(() => {
    setImgSrc(courseDetail?.image || '/images/about-main.jpg');
  }, [courseDetail?.image, courseId]);

  const userApp = currentUser && matchedCourse
    ? applicationsList.find(a => a.userId === currentUser.id && a.targetId === matchedCourse.id && !a.archived)
    : null;

  const isClosedStatus = String(matchedCourse?.status || '').toLowerCase().match(/bağlan|tam dol|deaktiv|closed/);
  const canStartLms = Boolean(
    currentUser &&
    (currentUser.role === 'Admin' || userApp?.status === 'Təsdiqləndi') &&
    Array.isArray(matchedCourse?.modules) &&
    matchedCourse.modules.length > 0
  );

  const handlePrimaryAction = () => {
    if (!matchedCourse) return;
    if (canStartLms && openPlayer) {
      openPlayer(matchedCourse.id);
    } else if (openApplication) {
      openApplication(matchedCourse, 'course');
    }
  };

  const handleBackClick = () => {
    if (onBack) {
      onBack();
    } else if (navigateTo) {
      navigateTo('services');
    }
  };

  const otherCourses = safeCourses.filter(c => c && String(c.id) !== String(matchedCourse?.id)).slice(0, 8);

  const infoCards = [
    categoryLabel && { icon: 'category', label: labels.categoryLabel, value: categoryLabel },
    (courseDuration || courseDetail?.formatLabel) && { icon: 'schedule', label: labels.durationLabel, value: courseDuration || courseDetail.formatLabel },
    matchedCourse?.instructor && { icon: 'person', label: labels.instructorLabel, value: matchedCourse.instructor },
    (coursePrice || courseStatus) && { icon: 'payments', label: coursePrice ? labels.priceLabel : 'Status', value: coursePrice || courseStatus }
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#071326]">
      {/* Page Hero with Course Image */}
      <PageHero
        badge={courseBadge || categoryLabel || courseDetail?.formatLabel}
        title={courseTitle}
        description={courseDesc}
        heroImage={imgSrc}
        breadcrumbs={[
          { label: (t && t('nav_services')) || 'Xidmətlərimiz', page: 'services' },
          { label: courseTitle }
        ]}
      >
        <div className="flex flex-wrap items-center gap-3 mt-7 pt-5 border-t border-white/15">
          {canStartLms ? (
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#c5a059] via-[#e5c57d] to-[#b38f46] text-[#071326] text-xs sm:text-sm font-bold tracking-wider uppercase shadow-lg shadow-[#c5a059]/25 hover:scale-[1.02] transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">play_circle</span>
              <span>{(t && t('course_start_btn')) || labels.startBtn}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={Boolean(isClosedStatus && !userApp)}
              onClick={handlePrimaryAction}
              className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs sm:text-sm font-bold tracking-wider uppercase transition-all ${
                isClosedStatus && !userApp
                  ? 'bg-slate-600/60 text-slate-300 cursor-not-allowed'
                  : 'bg-gradient-to-r from-[#c5a059] via-[#e5c57d] to-[#b38f46] text-[#071326] shadow-lg shadow-[#c5a059]/25 hover:scale-[1.02] cursor-pointer'
              }`}
            >
              <span>
                {userApp
                  ? `${labels.appliedStatus}${userApp.status ? ` (${userApp.status})` : ''}`
                  : (courseStatus && isClosedStatus ? courseStatus : ((t && t('course_apply_btn')) || labels.applyBtn))}
              </span>
              <span className="material-symbols-outlined text-[17px]">{userApp ? 'verified' : 'send'}</span>
            </button>
          )}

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

      {/* QUICK KEY INFO STRIP */}
      {infoCards.length > 0 && (
        <section className="py-6 bg-white border-b border-[#e2d9c8]/70">
          <div className="max-w-7xl mx-auto px-6 md:px-12">
            <div className={`grid grid-cols-1 sm:grid-cols-2 ${infoCards.length >= 4 ? 'lg:grid-cols-4' : infoCards.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-4`}>
              {infoCards.map((card, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3.5 p-4 rounded-2xl bg-[#fbf9f5] border border-[#e2d9c8]/80"
                >
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#c5a059]/35 text-[#775a19] flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]">{card.icon}</span>
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold tracking-[0.15em] text-[#775a19] uppercase">
                      {card.label}
                    </span>
                    <span className="block font-serif text-sm sm:text-base font-semibold text-[#070f1e] truncate">
                      {card.value}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 1: FEATURED IMAGE + COMPREHENSIVE OVERVIEW */}
      <section className="py-14 md:py-20 bg-[#fbf9f5] border-b border-[#e2d9c8]/70">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Editorial Visual Image Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden border border-[#c5a059]/35 shadow-2xl shadow-[#071326]/10 bg-[#071326] aspect-[4/3] group">
                <img
                  src={imgSrc}
                  alt={courseTitle}
                  referrerPolicy={imgSrc.startsWith('http') ? 'no-referrer' : undefined}
                  onError={() => {
                    if (imgSrc !== '/images/about-main.jpg') {
                      setImgSrc('/images/about-main.jpg');
                    }
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071326]/85 via-[#071326]/15 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#c5a059]/20 backdrop-blur-md border border-[#c5a059]/50 text-[#e5c57d] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[22px]">school</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold tracking-[0.2em] text-[#e5c57d] uppercase">
                        {categoryLabel || courseDetail?.formatLabel}
                      </span>
                      <span className="text-sm font-serif font-semibold text-white line-clamp-1">
                        {courseTitle}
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

              {courseDesc && (
                <p className="text-base sm:text-lg text-[#071326] font-medium leading-relaxed">
                  {courseDesc}
                </p>
              )}

              <div className="space-y-4 text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                {courseDetail?.overview?.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              {courseDetail?.methodology && (
                <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#c5a059]/35 shadow-sm flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#070f1e] to-[#112240] text-[#e5c57d] flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]">science</span>
                  </div>
                  <div>
                    <h4 className="font-serif text-base font-bold text-[#070f1e] mb-1">
                      {labels.methodologyTitle}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {courseDetail.methodology}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: PROGRAM CURRICULUM MODULES */}
      {courseDetail?.modules?.length > 0 && (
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
              {courseDetail.modules.map((mod, idx) => (
                <div
                  key={idx}
                  className="p-7 rounded-2xl bg-[#fbf9f5] border border-[#e2d9c8]/80 hover:border-[#c5a059]/70 transition-all duration-300 shadow-sm hover:shadow-lg flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#c5a059]/35 text-[#775a19] font-serif font-bold text-sm flex items-center justify-center shrink-0 shadow-2xs">
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <div>
                    <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#070f1e] mb-2">
                      {mod.title}
                    </h3>
                    {mod.desc && (
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {mod.desc}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 3: WHO IS IT FOR & KEY OUTCOMES */}
      {(courseDetail?.whoFor?.length > 0 || courseDetail?.outcomes?.length > 0) && (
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
                  {courseDetail?.whoFor?.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm sm:text-base text-slate-700 leading-relaxed">
                      <span className="material-symbols-outlined text-[20px] text-[#c5a059] shrink-0 mt-0.5">
                        check_circle
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Outcomes */}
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
                  {courseDetail?.outcomes?.map((item, idx) => (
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
      )}

      {/* SECTION 4: CTA & QUICK SWITCHER */}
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
              <div className="pt-2 flex flex-wrap justify-center gap-4">
                <button
                  type="button"
                  disabled={Boolean(!canStartLms && isClosedStatus && !userApp)}
                  onClick={handlePrimaryAction}
                  className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-gradient-to-r from-[#c5a059] via-[#e5c57d] to-[#b38f46] text-[#071326] font-bold text-xs sm:text-sm tracking-wider uppercase shadow-lg shadow-[#c5a059]/25 hover:scale-[1.02] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <span>
                    {canStartLms
                      ? ((t && t('course_start_btn')) || labels.startBtn)
                      : (userApp
                        ? labels.appliedStatus
                        : ((t && t('course_apply_btn')) || labels.applyBtn))}
                  </span>
                  <span className="material-symbols-outlined text-[18px]">
                    {canStartLms ? 'play_arrow' : 'send'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick Switcher to Other Programs */}
          {otherCourses.length > 0 && (
            <div>
              <h3 className="font-serif text-2xl font-semibold text-[#070f1e] mb-6 text-center">
                {labels.otherProgramsTitle}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {otherCourses.map((other, idx) => {
                  const otherTitle = (getLocalized && getLocalized(other, 'title', currentLang, defaultLang)) || other?.title || '';
                  const otherCat = getCategoryLabel ? getCategoryLabel(other?.category, currentLang) : (other?.category || '');
                  return (
                    <button
                      key={other.id || idx}
                      type="button"
                      onClick={() => openCourseDetail && openCourseDetail(other)}
                      className="text-left p-5 rounded-2xl bg-white hover:bg-[#070f1e] border border-[#e2d9c8] hover:border-[#c5a059] text-[#070f1e] hover:text-white transition-all duration-200 shadow-xs hover:shadow-lg group cursor-pointer flex items-center gap-3.5"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#fbf9f5] group-hover:bg-[#c5a059]/20 border border-[#c5a059]/30 text-[#775a19] group-hover:text-[#e5c57d] flex items-center justify-center shrink-0 transition-colors">
                        <span className="material-symbols-outlined text-[20px]">school</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="block text-[10px] font-bold tracking-[0.12em] text-[#775a19] group-hover:text-[#e5c57d] uppercase truncate">
                          {otherCat}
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
