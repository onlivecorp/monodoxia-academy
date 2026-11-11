import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { getLocalized } from '../i18n/localize';
import { useApp } from '../context/AppContext';
import PageHero from '../components/PageHero';
import EventCard from '../components/cards/EventCard';

export default function EventsPage() {
  const { t, currentLang, defaultLang } = useLanguage();
  const {
    eventsList,
    homeContent,
    openApplication,
    currentUser,
    applicationsList
  } = useApp();

  const events = homeContent?.events || {};
  const [filterType, setFilterType] = useState('all');

  const normalizeStr = (str) => {
    return (str || '')
      .toLocaleLowerCase('az-AZ')
      .replace(/i̇/g, 'i')
      .replace(/ı/g, 'i')
      .replace(/ə/g, 'e')
      .replace(/ö/g, 'o')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ç/g, 'c')
      .replace(/ğ/g, 'g')
      .trim();
  };

  const filteredEvents = eventsList.filter(e => {
    if (filterType === 'all') return true;
    const badge = normalizeStr(e.typeBadge);
    const title = normalizeStr(e.title);
    const desc = normalizeStr(e.desc);

    if (filterType === 'ferdi') {
      return badge.includes('ferdi') || badge.includes('individual') || title.includes('ferdi') || desc.includes('ferdi');
    }
    if (filterType === 'qrup') {
      return badge.includes('qrup') || badge.includes('group') || badge.includes('vebinar') || badge.includes('seminar') || badge.includes('masterklas') || title.includes('qrup');
    }
    if (filterType === 'korporativ') {
      return badge.includes('korporativ') || badge.includes('corporate') || badge.includes('sirket') || title.includes('korporativ') || desc.includes('korporativ');
    }

    const filter = normalizeStr(filterType);
    return badge.includes(filter) || filter.includes(badge);
  });

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#071326]">
      {/* Editorial Page Hero */}
      <PageHero
        badge={getLocalized(events, 'badge', currentLang, defaultLang) || t('events_badge') || 'Canlı Təqvim'}
        title={getLocalized(events, 'title', currentLang, defaultLang) || t('events_title') || 'Yaxınlaşan Təlimlər və Masterklaslar'}
        description={getLocalized(events, 'desc', currentLang, defaultLang) || t('events_desc') || 'Canlı interaktiv vebinarlar, psixoloji emalatxanalar və aparıcı mentorlarla açıq təlimlər.'}
        breadcrumbs={[{ label: t('nav_events') || 'Təlimlər' }]}
        adminCmsBlock="events"
      >
        <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-8 pt-6 border-t border-[#c5a059]/20">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/70 backdrop-blur-sm border border-[#c5a059]/30 text-xs text-[#071326] shadow-sm">
            <span className="material-symbols-outlined text-[#775a19] text-[18px]">
              {events.heroBadge1Icon || 'calendar_month'}
            </span>
            <span className="font-medium">{getLocalized(events, 'heroBadge1Text', currentLang, defaultLang) || t('events_calendar_btn') || 'Canlı Təqvim Qrafiki'}</span>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/70 backdrop-blur-sm border border-[#c5a059]/30 text-xs text-[#071326] shadow-sm">
            <span className="material-symbols-outlined text-[#775a19] text-[18px]">
              {events.heroBadge2Icon || 'co_present'}
            </span>
            <span className="font-medium">{getLocalized(events, 'heroBadge2Text', currentLang, defaultLang) || 'İnteraktiv Q&A Sessiyaları'}</span>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/70 backdrop-blur-sm border border-[#c5a059]/30 text-xs text-[#071326] shadow-sm">
            <span className="material-symbols-outlined text-[#775a19] text-[18px]">
              {events.heroBadge3Icon || 'mic'}
            </span>
            <span className="font-medium">{getLocalized(events, 'heroBadge3Text', currentLang, defaultLang) || t('event_speaker_badge') || 'Spikerlik İmkanı'}</span>
          </div>
        </div>
      </PageHero>

      {/* Main Section */}
      <section className="py-14 sm:py-20 relative overflow-hidden">
        {/* Subtle Ambient Radial Glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[950px] h-[650px] bg-gradient-to-b from-[#c5a059]/7 via-transparent to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          {/* Filter Bar */}
          <div className="bg-white/80 backdrop-blur-md border border-[#c5a059]/25 rounded-2xl p-4 sm:p-5 shadow-[0_10px_30px_-10px_rgba(7,19,38,0.05)] mb-12 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-semibold text-[#071326] mr-1 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[17px] text-[#775a19]">filter_list</span>
                <span>{t('event_type_filter') || 'Təlim növü:'}</span>
              </span>
              {[
                { id: 'all', label: t('event_all') || 'Bütün Təlimlər' },
                { id: 'ferdi', label: t('event_individual') || 'Fərdi Təlimlər' },
                { id: 'qrup', label: t('event_group') || 'Qrup Təlimləri' },
                { id: 'korporativ', label: t('event_corporate') || 'Korporativ Təlimlər' }
              ].map(tab => {
                const isActive = filterType === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setFilterType(tab.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-r from-[#071326] to-[#0c2242] text-[#e5c57d] shadow-md border border-[#c5a059]/40'
                        : 'bg-[#faf8f5] text-[#475569] hover:text-[#071326] hover:bg-white border border-[#e2e8f0]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 text-xs text-[#64748b] self-end sm:self-center">
              <span className="material-symbols-outlined text-[16px] text-[#775a19]">event_available</span>
              <span>{t('event_active_count') || 'Aktiv təlimlər:'} <strong className="text-[#071326] font-semibold text-sm">{filteredEvents.length}</strong></span>
            </div>
          </div>

          {/* Events Grid */}
          {filteredEvents.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#c5a059]/30 p-12 sm:p-16 text-center max-w-lg mx-auto shadow-[0_15px_40px_-15px_rgba(7,19,38,0.07)] mb-16">
              <div className="w-16 h-16 rounded-2xl bg-[#c5a059]/15 text-[#775a19] flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-3xl">event_busy</span>
              </div>
              <h3 className="font-serif text-xl font-medium text-[#071326] mb-2">
                {t('event_no_events') || 'Bu kateqoriyada aktiv təlim tapılmadı'}
              </h3>
              <p className="text-sm text-[#64748b] mb-6 max-w-sm mx-auto leading-relaxed font-light">
                {t('event_no_events_desc') || 'Yaxın günlərdə yeni canlı sessiyalar və emalatxanalar elan olunacaqdır.'}
              </p>
              <button
                onClick={() => setFilterType('all')}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#071326] to-[#0c2242] text-[#e5c57d] text-xs font-semibold tracking-wider uppercase shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
              >
                {t('event_show_all') || 'Bütün Təlimləri Göstər'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
              {filteredEvents.map(e => (
                <EventCard key={e.id} event={e} variant="page" />
              ))}
            </div>
          )}

          {/* Interactive Speaker & Partnership Capsule Banner */}
          <div className="rounded-3xl bg-gradient-to-br from-[#071326] via-[#0a1932] to-[#040e1c] border border-[#c5a059]/30 p-8 sm:p-12 shadow-2xl relative overflow-hidden text-white flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="absolute -top-24 -left-24 w-72 h-72 bg-[#c5a059]/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#c5a059]/20 border border-[#c5a059]/40 text-[#e5c57d] text-xs font-semibold tracking-widest uppercase mb-3">
                <span className="material-symbols-outlined text-[15px]">campaign</span>
                <span>{getLocalized(events, 'speakerBadge', currentLang, defaultLang) || 'Təlimçi & Əməkdaşlıq'}</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-medium text-white mb-2 leading-tight">
                {getLocalized(events, 'speakerTitle', currentLang, defaultLang) || 'Monodoxia Platformasında Öz Vebinarını və ya Təlimini Təşkil Et'}
              </h3>
              <p className="text-xs sm:text-sm text-[#cbd5e1] font-light leading-relaxed">
                {getLocalized(events, 'speakerDesc', currentLang, defaultLang) || 'Psixologiya, nevrobiologiya, kouçinq və fərdi inkişaf sahəsində təcrübənizi 12,000+ nəfərlik auditoriyamızla bölüşmək üçün spiker kimi müraciət edin.'}
              </p>
            </div>

            <button
              onClick={() => openApplication({ id: 'speaker-app', title: 'Təlimçi və Əməkdaşlıq Müraciəti' }, 'event')}
              className="relative z-10 px-8 py-4 rounded-xl bg-gradient-to-r from-[#c5a059] via-[#e5c57d] to-[#b38f46] text-[#071326] font-semibold text-xs sm:text-sm tracking-wider uppercase shadow-lg shadow-[#c5a059]/20 hover:shadow-xl hover:shadow-[#c5a059]/35 hover:scale-[1.02] active:scale-[0.98] transition-all shrink-0 cursor-pointer"
            >
              {getLocalized(events, 'speakerBtnText', currentLang, defaultLang) || 'Spiker kimi Müraciət Et'}
            </button>
          </div>

        </div>
      </section>
    </div>
  );
}

