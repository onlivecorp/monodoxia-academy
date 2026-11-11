import React, { useMemo } from 'react';

export default function SeoScoreBadge({
  title = '',
  description = '',
  keywords = '',
  ogImage = '',
  canonical = '',
  schema = null
}) {
  const analysis = useMemo(() => {
    let score = 0;
    const tips = [];
    const passed = [];

    // Title checks (30 pts)
    const tLen = (title || '').trim().length;
    if (tLen >= 40 && tLen <= 65) {
      score += 30;
      passed.push('Başlıq uzunluğu optimaldır (40-65 simvol).');
    } else if (tLen > 0 && tLen < 40) {
      score += 15;
      tips.push('Başlıq çox qısadır (ən azı 40 simvol tövsiyə olunur).');
    } else if (tLen > 65) {
      score += 15;
      tips.push('Başlıq 65 simvoldan uzundur, Google nəticəsində kəsilə bilər.');
    } else {
      tips.push('Meta başlıq (Title) daxil edilməyib!');
    }

    // Description checks (30 pts)
    const dLen = (description || '').trim().length;
    if (dLen >= 120 && dLen <= 165) {
      score += 30;
      passed.push('Meta təsvir uzunluğu optimaldır (120-165 simvol).');
    } else if (dLen > 0 && dLen < 120) {
      score += 15;
      tips.push('Meta təsvir qısadır (120-160 simvol aralığı daha yaxşıdır).');
    } else if (dLen > 165) {
      score += 15;
      tips.push('Meta təsvir 165 simvoldan uzundur, axtarışda kəsilə bilər.');
    } else {
      tips.push('Meta təsvir (Description) boşdur!');
    }

    // OG Image (15 pts)
    if (ogImage && ogImage.trim().length > 0) {
      score += 15;
      passed.push('Sosial paylaşım şəkli (OG Image) mövcuddur.');
    } else {
      tips.push('Sosial şəbəkə önizləmə şəkli (OG Image) təyin edilməyib.');
    }

    // Canonical (15 pts)
    if (canonical && canonical.trim().length > 0) {
      score += 15;
      passed.push('Kanonik URL (Canonical) təyin olunub.');
    } else {
      score += 10;
      tips.push('Xüsusi kanonik URL yoxdur (standart link istifadə olunacaq).');
    }

    // Keywords or Schema (10 pts)
    if (keywords && keywords.trim().length > 0) {
      score += 5;
      passed.push('Açar sözlər (Keywords) daxil edilib.');
    }
    if (schema) {
      score += 5;
      passed.push('Xüsusi JSON-LD Structured Data təyin olunub.');
    }

    return { score: Math.min(100, score), tips, passed };
  }, [title, description, keywords, ogImage, canonical, schema]);

  const { score, tips, passed } = analysis;

  let color = 'text-rose-600 bg-rose-50 border-rose-200';
  let label = 'Zəif';
  if (score >= 80) {
    color = 'text-emerald-700 bg-emerald-50 border-emerald-300';
    label = 'Mükəmməl';
  } else if (score >= 50) {
    color = 'text-amber-700 bg-amber-50 border-amber-300';
    label = 'Orta';
  }

  return (
    <div className="rounded-xl border border-outline-variant p-4 bg-surface shadow-xs">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-secondary text-[20px]">speed</span>
          <span className="text-sm font-semibold text-primary">Səhifə SEO Sağlamlıq Balı</span>
        </div>
        <div className={`px-3 py-1 rounded-full border text-xs font-bold flex items-center gap-1.5 ${color}`}>
          <span>{score} / 100</span>
          <span>•</span>
          <span>{label}</span>
        </div>
      </div>

      <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden mb-3">
        <div
          className={`h-full transition-all duration-500 rounded-full ${
            score >= 80 ? 'bg-emerald-500' : score >= 50 ? 'bg-amber-400' : 'bg-rose-500'
          }`}
          style={{ width: `${score}%` }}
        />
      </div>

      {tips.length > 0 && (
        <div className="space-y-1.5 mt-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 block">
            Tövsiyələr və Düzəlişlər:
          </span>
          <ul className="text-xs text-on-surface-variant space-y-1">
            {tips.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <span className="material-symbols-outlined text-[14px] text-amber-500 shrink-0 mt-0.5">info</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {passed.length > 0 && (
        <div className="mt-3 pt-2.5 border-t border-outline-variant/40">
          <div className="flex flex-wrap gap-1.5">
            {passed.map((p, idx) => (
              <span key={idx} className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-100">
                <span className="material-symbols-outlined text-[12px] text-emerald-600">check_circle</span>
                <span>{p}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
