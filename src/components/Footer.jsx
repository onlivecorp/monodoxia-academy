import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { getLocalized } from '../i18n/localize';
import { useApp } from '../context/AppContext';

export default function Footer() {
  const { currentLang, defaultLang, changeLang, supportedLangs, t } = useLanguage();
  const { homeContent, platformSettings, navigateTo, getPageUrl } = useApp();
  const footer = homeContent?.footer || {};
  const contactEmail = getLocalized(footer, 'email', currentLang, defaultLang) || footer.email || platformSettings?.contactEmail || platformSettings?.contact_email || 'contact@monodoxia.academy';
  const contactPhone = getLocalized(footer, 'phone', currentLang, defaultLang) || footer.phone || platformSettings?.contactPhone || platformSettings?.contact_phone || '+994 (12) 490 88 00';

  return (
    <footer className="bg-primary-container text-on-primary-container border-t border-outline">
      <div className="w-full px-gutter md:px-margin py-space-2xl max-w-7xl mx-auto flex flex-col gap-space-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 text-center md:text-left">
          {/* BRAND */}
          <div className="lg:col-span-5 space-y-4 flex flex-col items-center md:items-start">
            <a
              className="inline-block transition-transform hover:scale-105 cursor-pointer"
              href={getPageUrl ? getPageUrl('home') : '/'}
              onClick={(e) => {
                e.preventDefault();
                navigateTo('home');
              }}
            >
              <img
                alt="Monodoxia Academy"
                className="h-10 md:h-12 w-auto object-contain mx-auto md:mx-0"
                src={footer.logoUrl || "/footer_logo.svg"}
                onError={(e) => {
                  if (e.currentTarget.src !== window.location.origin + '/footer_logo.svg') {
                    e.currentTarget.src = '/footer_logo.svg';
                  }
                }}
              />
            </a>
            <p className="font-body-md text-body-md text-on-primary-container max-w-sm leading-relaxed mx-auto md:mx-0">
              {getLocalized(footer, 'desc', currentLang, defaultLang) || t('footer_desc')}
            </p>
            <div className="flex items-center justify-center md:justify-start space-x-4 pt-2">
              <a
                href={`mailto:${contactEmail}`}
                className="text-secondary hover:text-[#e5c57d] transition-colors p-1"
                aria-label="Bizə e-poçt yazın"
                title={contactEmail}
              >
                <span className="material-symbols-outlined text-[20px]">mail</span>
              </a>
              <a
                href={getPageUrl ? getPageUrl('elaqe') : '/elaqe'}
                onClick={(e) => { e.preventDefault(); navigateTo('elaqe'); }}
                className="text-secondary hover:text-[#e5c57d] transition-colors p-1"
                aria-label="Əlaqə səhifəsi"
                title="Bizimlə Əlaqə"
              >
                <span className="material-symbols-outlined text-[20px]">public</span>
              </a>
              <a
                href={getPageUrl ? getPageUrl('haqqimizda') : '/haqqimizda'}
                onClick={(e) => { e.preventDefault(); navigateTo('haqqimizda'); }}
                className="text-secondary hover:text-[#e5c57d] transition-colors p-1"
                aria-label="Monodoxia Fəlsəfəsi"
                title="Fəlsəfəmiz Haqqında"
              >
                <span className="material-symbols-outlined text-[20px]">psychology</span>
              </a>
            </div>
          </div>

          {/* NAV LINKS */}
          <div className="lg:col-span-3 space-y-3 flex flex-col items-center md:items-start text-center md:text-left">
            <div className="font-label-sm text-label-sm text-secondary-fixed tracking-widest uppercase">{t('footer_nav')}</div>
            <ul className="space-y-2 font-body-md text-body-md flex flex-col items-center md:items-start">
              <li>
                <a
                  className="hover:text-on-primary transition-colors text-secondary-fixed font-medium cursor-pointer"
                  href={getPageUrl ? getPageUrl('services') : '/xidmetler'}
                  onClick={(e) => { e.preventDefault(); navigateTo('services'); }}
                >
                  {t('nav_services') || 'Xidmətlərimiz'}
                </a>
              </li>
              <li>
                <a
                  className="hover:text-on-primary transition-colors text-secondary-fixed font-medium cursor-pointer"
                  href={getPageUrl ? getPageUrl('akademiya') : '/akademiya'}
                  onClick={(e) => { e.preventDefault(); navigateTo('akademiya'); }}
                >
                  {t('nav_academy')}
                </a>
              </li>
              <li>
                <a
                  className="text-on-primary-container hover:text-on-primary transition-colors cursor-pointer"
                  href={getPageUrl ? getPageUrl('koucinq') : '/komanda'}
                  onClick={(e) => { e.preventDefault(); navigateTo('koucinq'); }}
                >
                  {t('nav_coaching')}
                </a>
              </li>
              <li>
                <a
                  className="text-on-primary-container hover:text-on-primary transition-colors cursor-pointer"
                  href={getPageUrl ? getPageUrl('club') : '/club'}
                  onClick={(e) => { e.preventDefault(); navigateTo('club'); }}
                >
                  {t('nav_club')}
                </a>
              </li>
              <li>
                <a
                  className="text-on-primary-container hover:text-on-primary transition-colors cursor-pointer"
                  href={getPageUrl ? getPageUrl('tedbirler') : '/tedbirler'}
                  onClick={(e) => { e.preventDefault(); navigateTo('tedbirler'); }}
                >
                  {t('nav_events')}
                </a>
              </li>
              <li>
                <a
                  className="text-on-primary-container hover:text-on-primary transition-colors cursor-pointer"
                  href={getPageUrl ? getPageUrl('icma') : '/bloq'}
                  onClick={(e) => { e.preventDefault(); navigateTo('icma'); }}
                >
                  {t('nav_community')}
                </a>
              </li>
              <li>
                <a
                  className="text-on-primary-container hover:text-on-primary transition-colors cursor-pointer"
                  href={getPageUrl ? getPageUrl('haqqimizda') : '/haqqimizda'}
                  onClick={(e) => { e.preventDefault(); navigateTo('haqqimizda'); }}
                >
                  {t('nav_about')}
                </a>
              </li>
              <li>
                <a
                  className="text-on-primary-container hover:text-on-primary transition-colors cursor-pointer"
                  href={getPageUrl ? getPageUrl('elaqe') : '/elaqe'}
                  onClick={(e) => { e.preventDefault(); navigateTo('elaqe'); }}
                >
                  {t('nav_contact') || 'Əlaqə'}
                </a>
              </li>
            </ul>
          </div>

          {/* CONTACT */}
          <div className="lg:col-span-4 space-y-3.5 flex flex-col items-center md:items-start text-center md:text-left">
            <div className="font-label-sm text-label-sm text-secondary-fixed tracking-widest uppercase">{t('footer_contact_info')}</div>
            <ul className="space-y-3 font-body-md text-body-md text-on-primary-container flex flex-col items-center md:items-start">
              <li className="flex items-start justify-center md:justify-start gap-2.5">
                <span className="material-symbols-outlined text-[19px] text-secondary shrink-0 mt-0.5">location_on</span>
                <span className="leading-snug">
                  {getLocalized(footer, 'address', currentLang, defaultLang) || t('footer_address')}
                </span>
              </li>
              <li className="flex items-center justify-center md:justify-start gap-2.5">
                <span className="material-symbols-outlined text-[19px] text-secondary shrink-0">mail</span>
                <span>
                  {t('footer_contact_label')} <a href={`mailto:${contactEmail}`} className="hover:text-secondary-fixed transition-colors underline underline-offset-2 break-all">{contactEmail}</a>
                </span>
              </li>
              <li className="flex items-center justify-center md:justify-start gap-2.5">
                <span className="material-symbols-outlined text-[19px] text-secondary shrink-0">call</span>
                <span>
                  {t('footer_tel_label')} <a href={`tel:${contactPhone.replace(/\s+/g, '')}`} className="hover:text-secondary-fixed transition-colors font-medium">{contactPhone}</a>
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* BOTTOM BAR */}
        <div className="border-t border-outline/30 pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-on-primary-container gap-4 text-center md:text-left">
          <div>
            {getLocalized(footer, 'copyright', currentLang, defaultLang) || t('footer_copyright')}
          </div>
          <div className="flex items-center space-x-3">
            {(supportedLangs || []).filter(l => l.active !== false && l.enabled !== false).map(lang => (
              <button
                key={lang.code}
                onClick={() => changeLang(lang.code)}
                className={`uppercase font-medium transition-colors ${
                  currentLang === lang.code ? 'text-secondary-fixed font-bold underline' : 'hover:text-on-primary opacity-80'
                }`}
              >
                {lang.code}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}


