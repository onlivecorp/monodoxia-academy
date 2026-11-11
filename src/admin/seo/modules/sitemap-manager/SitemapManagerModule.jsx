import React, { useState } from 'react';
import { useSEOContext } from '../../core/SEOContext';

export default function SitemapManagerModule() {
  const {
    generateSitemap,
    coursesList,
    eventsList,
    communityTopics,
    coachesList,
    loading
  } = useSEOContext();

  const [lastGenerated, setLastGenerated] = useState(null);
  const [urlCount, setUrlCount] = useState(null);

  const handleGenerate = async () => {
    const res = await generateSitemap();
    if (res && res.status === 'success') {
      setLastGenerated(res.generated_at);
      setUrlCount(res.url_count);
    }
  };

  const activeCoursesCount = (coursesList || []).length;
  const activeEventsCount = (eventsList || []).length;
  const activePostsCount = (communityTopics || []).length;
  const activeCoachesCount = (coachesList || []).length;
  const staticPagesCount = 8;
  const totalEstimatedUrls = staticPagesCount + activeCoursesCount + activeEventsCount + activePostsCount + activeCoachesCount;

  return (
    <div className="space-y-6">
      {/* Top Banner & Generation Button */}
      <div className="bg-surface rounded-xl border border-outline-variant p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary">account_tree</span>
            <span>Sitemap.xml İdarəetməsi və Avtomatik Generasiya</span>
          </h2>
          <p className="text-xs text-on-surface-variant mt-1">
            Saytın bütün səhifələrini, kurslarını, məqalələrini və tədbirlərini axtarış motorlarına təqdim edən dinamik XML xəritəsi.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low text-xs font-semibold text-primary flex items-center gap-1.5 transition-all"
          >
            <span className="material-symbols-outlined text-[16px] text-secondary">open_in_new</span>
            <span>XML Faylına Bax</span>
          </a>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className="px-5 py-2 rounded-lg bg-secondary text-white text-xs font-semibold hover:bg-secondary/90 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-xs"
          >
            <span className="material-symbols-outlined text-[16px]">sync</span>
            <span>{loading ? 'Yaradılır...' : 'Sitemap Generasiya Et'}</span>
          </button>
        </div>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="bg-surface rounded-xl border border-outline-variant p-4 text-center">
          <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider block">
            Əsas Səhifələr
          </span>
          <span className="text-2xl font-bold text-primary mt-1 block">
            {staticPagesCount}
          </span>
          <span className="text-[10px] text-emerald-600 font-medium">100% İndeksdə</span>
        </div>

        <div className="bg-surface rounded-xl border border-outline-variant p-4 text-center">
          <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider block">
            Kurslar
          </span>
          <span className="text-2xl font-bold text-secondary mt-1 block">
            {activeCoursesCount}
          </span>
          <span className="text-[10px] text-on-surface-variant">Dinamik URL</span>
        </div>

        <div className="bg-surface rounded-xl border border-outline-variant p-4 text-center">
          <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider block">
            Tədbirlər
          </span>
          <span className="text-2xl font-bold text-primary mt-1 block">
            {activeEventsCount}
          </span>
          <span className="text-[10px] text-on-surface-variant">Masterklaslar</span>
        </div>

        <div className="bg-surface rounded-xl border border-outline-variant p-4 text-center">
          <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider block">
            Bloq & İcma
          </span>
          <span className="text-2xl font-bold text-secondary mt-1 block">
            {activePostsCount}
          </span>
          <span className="text-[10px] text-on-surface-variant">Məqalələr</span>
        </div>

        <div className="bg-surface rounded-xl border border-outline-variant p-4 text-center col-span-2 sm:col-span-1">
          <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider block">
            Cəmi URL
          </span>
          <span className="text-2xl font-bold text-emerald-600 mt-1 block">
            {urlCount || totalEstimatedUrls}
          </span>
          <span className="text-[10px] text-emerald-600 font-medium">Tam XML Hazırdır</span>
        </div>
      </div>

      {/* Info & Submission */}
      <div className="bg-surface rounded-xl border border-outline-variant p-4 sm:p-6 shadow-xs space-y-4">
        <h3 className="text-xs font-bold text-primary uppercase tracking-wider flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[16px] text-secondary">send</span>
          <span>Axtarış Motorlarına Təqdimat (Search Engine Ping & Submission)</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-lg border border-outline-variant/80 p-4 bg-surface-container-low/40">
            <div className="flex items-center gap-2 mb-2">
              <span className="font-bold text-sm text-primary">Google Search Console</span>
            </div>
            <p className="text-xs text-on-surface-variant mb-3">
              Google-ın saytınızı ən tez zamanda indeksləməsi üçün sitemap linkini Search Console-a əlavə edin:
            </p>
            <div className="p-2 rounded-md bg-surface font-mono text-xs text-secondary border border-outline-variant mb-3 truncate">
              https://monodoxia.academy/sitemap.xml
            </div>
            <a
              href="https://search.google.com/search-console"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:underline"
            >
              <span>Search Console-u Aç</span>
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </a>
          </div>

          <div className="rounded-lg border border-outline-variant/80 p-4 bg-surface-container-low/40">
            <div className="flex items-center gap-2 mb-2">
              <span className="font-bold text-sm text-primary">Bing Webmaster Tools</span>
            </div>
            <p className="text-xs text-on-surface-variant mb-3">
              Bing və Yahoo indeksləməsi üçün eyni sitemap linkini Bing Webmaster panelinə əlavə edə bilərsiniz:
            </p>
            <div className="p-2 rounded-md bg-surface font-mono text-xs text-secondary border border-outline-variant mb-3 truncate">
              https://monodoxia.academy/sitemap.xml
            </div>
            <a
              href="https://www.bing.com/webmasters"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:underline"
            >
              <span>Bing Webmaster-i Aç</span>
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </a>
          </div>
        </div>

        {lastGenerated && (
          <div className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5 flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px]">check_circle</span>
            <span>Son generasiya tarixi: {lastGenerated}. Cəmi {urlCount} link qeydə alındı.</span>
          </div>
        )}
      </div>
    </div>
  );
}
