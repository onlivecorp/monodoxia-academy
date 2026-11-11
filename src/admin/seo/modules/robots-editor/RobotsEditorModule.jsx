import React, { useState, useEffect } from 'react';
import { useSEOContext } from '../../core/SEOContext';

const PRESETS = [
  {
    id: 'standard',
    name: 'Standart (Tövsiyə olunan)',
    desc: 'Bütün axtarış botlarına açıqdır, admin və api qorunur',
    content: `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api.php

# Sitemaps
Sitemap: https://monodoxia.academy/sitemap.xml
`
  },
  {
    id: 'staging',
    name: 'Tam Bloklama (İndeksdən çıxar)',
    desc: 'Test və ya qapalı texniki işlər üçün bütün botları qadağan edir',
    content: `User-agent: *
Disallow: /
`
  },
  {
    id: 'selective',
    name: 'Seçilmiş Botlar (Google, Bing, Yandex)',
    desc: 'Yalnız əsas axtarış sistemlərinə icazə verir, digər botları limitləyir',
    content: `User-agent: Googlebot
Allow: /
Disallow: /admin
Disallow: /api.php

User-agent: Bingbot
Allow: /
Disallow: /admin
Disallow: /api.php

User-agent: *
Disallow: /admin
Disallow: /api.php

Sitemap: https://monodoxia.academy/sitemap.xml
`
  }
];

export default function RobotsEditorModule() {
  const { robotsTxt, saveRobotsTxtContent, loading } = useSEOContext();
  const [content, setContent] = useState('');

  useEffect(() => {
    if (robotsTxt) setContent(robotsTxt);
  }, [robotsTxt]);

  const handleApplyPreset = (presetContent) => {
    if (window.confirm('Bu şablonu tətbiq etmək istəyirsiniz? Mövcud mətn əvəzlənəcək.')) {
      setContent(presetContent);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await saveRobotsTxtContent(content);
  };

  // Syntax validation
  const hasUserAgent = content.toLowerCase().includes('user-agent:');
  const hasSitemap = content.toLowerCase().includes('sitemap:');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-surface rounded-xl border border-outline-variant p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary">smart_toy</span>
            <span>Robots.txt Fayl Redaktoru</span>
          </h2>
          <p className="text-xs text-on-surface-variant mt-1">
            Axtarış motoru botlarının (Googlebot, Bingbot və s.) saytın hansı bölmələrini gəzə biləcəyini idarə edin.
          </p>
        </div>

        <a
          href="/robots.txt"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low text-xs font-semibold text-primary flex items-center gap-1.5 transition-all self-start md:self-auto"
        >
          <span className="material-symbols-outlined text-[16px] text-secondary">open_in_new</span>
          <span>Canlı robots.txt Aç</span>
        </a>
      </div>

      {/* Presets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {PRESETS.map((p) => (
          <div key={p.id} className="bg-surface rounded-xl border border-outline-variant p-4 flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-bold text-primary">{p.name}</h3>
              <p className="text-[11px] text-on-surface-variant mt-1">{p.desc}</p>
            </div>
            <button
              type="button"
              onClick={() => handleApplyPreset(p.content)}
              className="mt-3 w-full py-1.5 rounded-lg border border-outline-variant text-xs font-semibold text-secondary hover:bg-secondary/10 transition-colors cursor-pointer"
            >
              Şablonu Tətbiq Et
            </button>
          </div>
        ))}
      </div>

      {/* Editor & Validation */}
      <form onSubmit={handleSave} className="bg-surface rounded-xl border border-outline-variant p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-primary uppercase tracking-wider flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px] text-secondary">code</span>
            <span>Robots.txt Məzmunu</span>
          </label>
          <div className="flex items-center gap-2">
            <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${
              hasUserAgent ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
            }`}>
              {hasUserAgent ? '✓ User-agent mövcuddur' : '✗ User-agent çatışmır'}
            </span>
            <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${
              hasSitemap ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}>
              {hasSitemap ? '✓ Sitemap qeyd edilib' : '⚠ Sitemap linki yoxdur'}
            </span>
          </div>
        </div>

        <textarea
          rows={12}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full font-mono text-xs p-4 rounded-xl border border-outline-variant bg-slate-950 text-emerald-400 focus:border-secondary outline-none leading-relaxed selection:bg-secondary/40"
          placeholder="User-agent: *&#10;Allow: /"
          required
        />

        <div className="flex items-center justify-between pt-2">
          <span className="text-[11px] text-on-surface-variant">
            * Dəyişikliklər həm server kök qovluğundakı `robots.txt` faylına, həm də bazaya yazılır.
          </span>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 rounded-lg bg-secondary text-white text-xs font-semibold hover:bg-secondary/90 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-xs"
          >
            <span className="material-symbols-outlined text-[16px]">save</span>
            <span>{loading ? 'Yadda saxlanılır...' : 'Robots.txt Yadda Saxla'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
