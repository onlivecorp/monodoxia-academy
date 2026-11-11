import React, { useState, useEffect } from 'react';
import { useSEOContext } from '../../core/SEOContext';
import SerpPreview from '../../components/SerpPreview';
import CharCounter from '../../components/CharCounter';
import SeoScoreBadge from '../../components/SeoScoreBadge';
import { PAGE_DEFINITIONS } from '../../../../utils/pageRouter';

const AVAILABLE_PAGES = PAGE_DEFINITIONS.map(p => ({
  id: p.id,
  name: p.label,
  defaultPath: p.defaultSlug ? `/${p.defaultSlug}` : '/'
}));

export default function MetaManagerModule() {
  const { seoPages, savePageSEO, loading } = useSEOContext();

  const [selectedPage, setSelectedPage] = useState('home');
  const [activeLang, setActiveLang] = useState('az'); // az | en | ru | tr

  const [formData, setFormData] = useState({
    title_az: '',
    title_en: '',
    title_ru: '',
    title_tr: '',
    description_az: '',
    description_en: '',
    description_ru: '',
    description_tr: '',
    keywords: '',
    og_title: '',
    og_description: '',
    og_image: '',
    canonical_url: '',
    robots_meta: 'index, follow',
    schema_json: '',
    priority: '0.8',
    changefreq: 'weekly'
  });

  // Load existing SEO values when selectedPage or seoPages change
  useEffect(() => {
    const existing = (seoPages || []).find(p => p.page_key === selectedPage);
    if (existing) {
      setFormData({
        title_az: existing.title_az || '',
        title_en: existing.title_en || '',
        title_ru: existing.title_ru || '',
        title_tr: existing.title_tr || '',
        description_az: existing.description_az || '',
        description_en: existing.description_en || '',
        description_ru: existing.description_ru || '',
        description_tr: existing.description_tr || '',
        keywords: existing.keywords || '',
        og_title: existing.og_title || '',
        og_description: existing.og_description || '',
        og_image: existing.og_image || '',
        canonical_url: existing.canonical_url || '',
        robots_meta: existing.robots_meta || 'index, follow',
        schema_json: existing.schema_json || '',
        priority: existing.priority || '0.8',
        changefreq: existing.changefreq || 'weekly'
      });
    } else {
      // Defaults based on standard page definitions
      const pageDef = AVAILABLE_PAGES.find(p => p.id === selectedPage);
      setFormData({
        title_az: pageDef ? `${pageDef.name} | Monodoxia Academy` : 'Monodoxia Academy',
        title_en: pageDef ? `${pageDef.name} | Monodoxia Academy` : 'Monodoxia Academy',
        title_ru: pageDef ? `${pageDef.name} | Monodoxia Academy` : 'Monodoxia Academy',
        title_tr: pageDef ? `${pageDef.name} | Monodoxia Academy` : 'Monodoxia Academy',
        description_az: '',
        description_en: '',
        description_ru: '',
        description_tr: '',
        keywords: '',
        og_title: '',
        og_description: '',
        og_image: '',
        canonical_url: '',
        robots_meta: 'index, follow',
        schema_json: '',
        priority: selectedPage === 'home' ? '1.0' : '0.8',
        changefreq: 'weekly'
      });
    }
  }, [selectedPage, seoPages]);

  const handleChange = (field, val) => {
    setFormData(prev => ({ ...prev, [field]: val }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await savePageSEO({
      page_key: selectedPage,
      ...formData
    });
  };

  const activeTitle = formData[`title_${activeLang}`] || formData.title_az || '';
  const activeDesc = formData[`description_${activeLang}`] || formData.description_az || '';
  const currentPageInfo = AVAILABLE_PAGES.find(p => p.id === selectedPage);

  return (
    <div className="space-y-6">
      {/* Top Header & Page Selector */}
      <div className="bg-surface rounded-xl border border-outline-variant p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary">title</span>
            <span>Səhifə Meta & Axtarış Teqləri İdarəçisi</span>
          </h2>
          <p className="text-xs text-on-surface-variant mt-1">
            Hər səhifə üçün unikal Title, Description, Open Graph və Canonical URL parametrlərini redaktə edin.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-xs font-semibold text-on-surface-variant whitespace-nowrap">
            Səhifə seçin:
          </label>
          <select
            value={selectedPage}
            onChange={(e) => setSelectedPage(e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-outline-variant bg-surface text-sm font-medium text-primary focus:border-secondary focus:ring-1 focus:ring-secondary outline-none cursor-pointer"
          >
            {AVAILABLE_PAGES.map(p => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.defaultPath})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Grid: Form Left, Previews & Score Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Language tabs & Inputs */}
        <div className="lg:col-span-7 bg-surface rounded-xl border border-outline-variant p-4 sm:p-6 shadow-xs">
          {/* Language Selector */}
          <div className="flex items-center justify-between border-b border-outline-variant pb-3 mb-5">
            <div className="flex items-center gap-1.5">
              {['az', 'en', 'ru', 'tr'].map(lang => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setActiveLang(lang)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
                    activeLang === lang
                      ? 'bg-secondary text-white shadow-xs'
                      : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
            <span className="text-[11px] font-mono text-secondary uppercase tracking-wider">
              DİL: {activeLang.toUpperCase()}
            </span>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            {/* Meta Title */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-primary">
                  Meta Başlıq (Title) [{activeLang.toUpperCase()}]
                </label>
                <CharCounter current={formData[`title_${activeLang}`]?.length || 0} min={40} max={65} />
              </div>
              <input
                type="text"
                value={formData[`title_${activeLang}`] || ''}
                onChange={(e) => handleChange(`title_${activeLang}`, e.target.value)}
                placeholder="Məs: Monodoxia Academy | Fərdi İnkişaf və Psixologiya"
                className="w-full px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm text-primary focus:border-secondary focus:ring-1 focus:ring-secondary outline-none transition-all"
              />
              <span className="text-[11px] text-on-surface-variant mt-1 block">
                Google nəticələrində göy rəngli əsas kliklənən başlıq (Tövsiyə: 50-60 simvol).
              </span>
            </div>

            {/* Meta Description */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-primary">
                  Meta Təsvir (Description) [{activeLang.toUpperCase()}]
                </label>
                <CharCounter current={formData[`description_${activeLang}`]?.length || 0} min={120} max={165} />
              </div>
              <textarea
                rows={3}
                value={formData[`description_${activeLang}`] || ''}
                onChange={(e) => handleChange(`description_${activeLang}`, e.target.value)}
                placeholder="Məs: Akademik psixologiya, daxili müdriklik və fərdi kouçinq təlimləri ilə həyatınızı dəyişin..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm text-primary focus:border-secondary focus:ring-1 focus:ring-secondary outline-none transition-all resize-y"
              />
              <span className="text-[11px] text-on-surface-variant mt-1 block">
                Google və sosial şəbəkələrdə başlıq altında çıxan xülasə mətni (Tövsiyə: 150-160 simvol).
              </span>
            </div>

            {/* Keywords */}
            <div>
              <label className="text-xs font-semibold text-primary mb-1 block">
                Açar Sözlər (Keywords, vergüllə ayırın)
              </label>
              <input
                type="text"
                value={formData.keywords || ''}
                onChange={(e) => handleChange('keywords', e.target.value)}
                placeholder="psixologiya, koucinq, ferdi inkisaf, monodoxia"
                className="w-full px-3.5 py-2 rounded-lg border border-outline-variant bg-surface text-sm text-primary focus:border-secondary focus:ring-1 focus:ring-secondary outline-none"
              />
            </div>

            {/* Social Sharing (Open Graph) Fields */}
            <div className="pt-3 border-t border-outline-variant/60 space-y-3">
              <h3 className="text-xs font-bold text-secondary uppercase tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">share</span>
                <span>Sosial Şəbəkə Kartı (Open Graph & Twitter)</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-on-surface-variant mb-1 block">
                    Xüsusi OG Başlıq (Boşdursa Title götürülür)
                  </label>
                  <input
                    type="text"
                    value={formData.og_title || ''}
                    onChange={(e) => handleChange('og_title', e.target.value)}
                    placeholder="Sosial başlıq..."
                    className="w-full px-3 py-2 rounded-lg border border-outline-variant bg-surface text-xs text-primary focus:border-secondary outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-on-surface-variant mb-1 block">
                    OG Şəkil URL (Önizləmə şəkli)
                  </label>
                  <input
                    type="text"
                    value={formData.og_image || ''}
                    onChange={(e) => handleChange('og_image', e.target.value)}
                    placeholder="/images/hero-main.jpg və ya tam https://..."
                    className="w-full px-3 py-2 rounded-lg border border-outline-variant bg-surface text-xs text-primary focus:border-secondary outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Advanced Directives */}
            <div className="pt-3 border-t border-outline-variant/60 space-y-3">
              <h3 className="text-xs font-bold text-secondary uppercase tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">tune</span>
                <span>Texniki Tənzimləmələr</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-on-surface-variant mb-1 block">
                    Robots Direktivi
                  </label>
                  <select
                    value={formData.robots_meta || 'index, follow'}
                    onChange={(e) => handleChange('robots_meta', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-outline-variant bg-surface text-xs text-primary focus:border-secondary outline-none cursor-pointer"
                  >
                    <option value="index, follow">index, follow (İndekslə)</option>
                    <option value="noindex, follow">noindex, follow (Gizlət, linkləri izlə)</option>
                    <option value="noindex, nofollow">noindex, nofollow (Tam blokla)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-on-surface-variant mb-1 block">
                    Sitemap Prioriteti
                  </label>
                  <select
                    value={formData.priority || '0.8'}
                    onChange={(e) => handleChange('priority', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-outline-variant bg-surface text-xs text-primary focus:border-secondary outline-none cursor-pointer"
                  >
                    <option value="1.0">1.0 (Ən yüksək - Ana Səhifə)</option>
                    <option value="0.9">0.9 (Kurslar & Təlimlər)</option>
                    <option value="0.8">0.8 (Əsas bölmələr)</option>
                    <option value="0.7">0.7 (Məqalələr & Ekspertlər)</option>
                    <option value="0.5">0.5 (Köməkçi səhifələr)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-on-surface-variant mb-1 block">
                    Dəyişmə Tezliyi
                  </label>
                  <select
                    value={formData.changefreq || 'weekly'}
                    onChange={(e) => handleChange('changefreq', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-outline-variant bg-surface text-xs text-primary focus:border-secondary outline-none cursor-pointer"
                  >
                    <option value="daily">daily (Gündəlik)</option>
                    <option value="weekly">weekly (Həftəlik)</option>
                    <option value="monthly">monthly (Aylıq)</option>
                    <option value="yearly">yearly (İllik)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-on-surface-variant mb-1 block">
                  Kanonik URL (Canonical Override)
                </label>
                <input
                  type="text"
                  value={formData.canonical_url || ''}
                  onChange={(e) => handleChange('canonical_url', e.target.value)}
                  placeholder={`https://monodoxia.academy${currentPageInfo?.defaultPath || '/'}`}
                  className="w-full px-3 py-2 rounded-lg border border-outline-variant bg-surface text-xs text-primary focus:border-secondary outline-none"
                />
              </div>
            </div>

            {/* Save Button */}
            <div className="pt-4 flex items-center justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 rounded-lg bg-secondary text-white font-semibold text-sm hover:bg-secondary/90 transition-all shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-[18px]">save</span>
                <span>{loading ? 'Yadda saxlanılır...' : 'SEO Parametrlərini Yadda Saxla'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Live SERP Preview & SEO Score */}
        <div className="lg:col-span-5 space-y-6">
          <SerpPreview
            title={activeTitle}
            description={activeDesc}
            url={`https://monodoxia.academy${currentPageInfo?.defaultPath || '/'}`}
            siteName="Monodoxia Academy"
          />

          <SeoScoreBadge
            title={activeTitle}
            description={activeDesc}
            keywords={formData.keywords}
            ogImage={formData.og_image}
            canonical={formData.canonical_url}
            schema={formData.schema_json}
          />
        </div>
      </div>
    </div>
  );
}
