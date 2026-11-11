import React, { useState } from 'react';
import { useSEOContext } from '../../core/SEOContext';

const SCHEMA_TEMPLATES = {
  organization: {
    name: 'Organization (Təhsil Mərkəzi)',
    json: {
      "@context": "https://schema.org",
      "@type": "EducationalOrganization",
      "name": "Monodoxia Academy",
      "url": "https://monodoxia.academy",
      "logo": "https://monodoxia.academy/assets/header_logo.svg",
      "description": "Monodoxia Academy — akademik psixologiya, daxili müdriklik və fərdi kouçinq ekosistemi.",
      "telephone": "+994 (12) 490 88 00",
      "email": "contact@monodoxia.academy",
      "sameAs": [
        "https://www.instagram.com/monodoxia.academy",
        "https://www.linkedin.com/company/monodoxia-academy"
      ]
    }
  },
  course: {
    name: 'Course (Tədris Proqramı / LMS)',
    json: {
      "@context": "https://schema.org",
      "@type": "Course",
      "name": "Özünü Kəşf Et və Transformasiya",
      "description": "Daxili müdriklik və fərdi inkişaf üzrə dərin akademik modul təlimi.",
      "provider": {
        "@type": "EducationalOrganization",
        "name": "Monodoxia Academy",
        "sameAs": "https://monodoxia.academy"
      },
      "hasCourseInstance": {
        "@type": "CourseInstance",
        "courseMode": "online",
        "inLanguage": "az"
      }
    }
  },
  event: {
    name: 'Event (Masterklas & Canlı Seminar)',
    json: {
      "@context": "https://schema.org",
      "@type": "EducationEvent",
      "name": "Psixologiya və Liderlik Masterklası",
      "startDate": "2026-12-01T19:00:00+04:00",
      "endDate": "2026-12-01T21:00:00+04:00",
      "eventAttendanceMode": "https://schema.org/OnlineEventAttendanceMode",
      "eventStatus": "https://schema.org/EventScheduled",
      "organizer": {
        "@type": "Organization",
        "name": "Monodoxia Academy",
        "url": "https://monodoxia.academy"
      }
    }
  },
  faq: {
    name: 'FAQPage (Suallar və Cavablar)',
    json: {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Monodoxia Academy kurslarına kimlər qoşula bilər?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Fərdi inkişaf, emosional zəka və psixoloji müdriklik əldə etmək istəyən hər kəs qeydiyyatdan keçə bilər."
          }
        }
      ]
    }
  }
};

export default function SchemaManagerModule() {
  const [selectedTemplate, setSelectedTemplate] = useState('organization');
  const [schemaText, setSchemaText] = useState(() =>
    JSON.stringify(SCHEMA_TEMPLATES.organization.json, null, 2)
  );
  const [isValid, setIsValid] = useState(true);
  const [copied, setCopied] = useState(false);

  const handleSelectTemplate = (key) => {
    setSelectedTemplate(key);
    setSchemaText(JSON.stringify(SCHEMA_TEMPLATES[key].json, null, 2));
    setIsValid(true);
  };

  const handleTextChange = (val) => {
    setSchemaText(val);
    try {
      JSON.parse(val);
      setIsValid(true);
    } catch (e) {
      setIsValid(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(schemaText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-surface rounded-xl border border-outline-variant p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary">schema</span>
            <span>JSON-LD Struktur Məlumatları (Schema.org Manager)</span>
          </h2>
          <p className="text-xs text-on-surface-variant mt-1">
            Google Rich Results (zəngin nəticələr, ulduzlar, tədbir tarixləri, kurs kartları) üçün düzgün strukturlaşdırılmış məlumatlar.
          </p>
        </div>

        <a
          href="https://search.google.com/test/rich-results"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low text-xs font-semibold text-primary flex items-center gap-1.5 transition-all self-start md:self-auto"
        >
          <span className="material-symbols-outlined text-[16px] text-secondary">fact_check</span>
          <span>Google Rich Results Test</span>
        </a>
      </div>

      {/* Template Selector Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Object.entries(SCHEMA_TEMPLATES).map(([key, tpl]) => (
          <button
            key={key}
            type="button"
            onClick={() => handleSelectTemplate(key)}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              selectedTemplate === key
                ? 'bg-secondary/10 border-secondary text-secondary shadow-xs font-bold'
                : 'bg-surface border-outline-variant text-on-surface-variant hover:bg-surface-container-low'
            }`}
          >
            <span className="text-xs block font-semibold">{tpl.name}</span>
            <span className="text-[10px] opacity-75 font-mono">schema.org/{key}</span>
          </button>
        ))}
      </div>

      {/* Code Editor & Validator */}
      <div className="bg-surface rounded-xl border border-outline-variant p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-primary uppercase tracking-wider flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px] text-secondary">data_object</span>
            <span>JSON-LD Strukturu</span>
          </label>
          <div className="flex items-center gap-3">
            <span className={`text-[11px] px-2.5 py-0.5 rounded-full border font-semibold ${
              isValid
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-rose-50 text-rose-700 border-rose-200'
            }`}>
              {isValid ? '✓ Düzgün JSON formatı' : '✗ Sintaksis Xətası!'}
            </span>

            <button
              type="button"
              onClick={handleCopy}
              className="text-xs text-secondary hover:text-secondary/80 flex items-center gap-1 font-semibold cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px]">
                {copied ? 'check' : 'content_copy'}
              </span>
              <span>{copied ? 'Kopyalandı!' : 'Kodu Kopyala'}</span>
            </button>
          </div>
        </div>

        <textarea
          rows={14}
          value={schemaText}
          onChange={(e) => handleTextChange(e.target.value)}
          className={`w-full font-mono text-xs p-4 rounded-xl border bg-slate-950 text-amber-300 focus:ring-1 focus:ring-secondary outline-none leading-relaxed selection:bg-secondary/40 ${
            isValid ? 'border-outline-variant' : 'border-rose-500'
          }`}
        />

        <div className="p-3 bg-surface-container-low rounded-lg text-xs text-on-surface-variant flex items-start gap-2">
          <span className="material-symbols-outlined text-[16px] text-secondary shrink-0 mt-0.5">tips_and_updates</span>
          <span>
            Bu JSON-LD skripti səhifə daxilində avtomatik render olunur. İstənilən səhifə üçün Meta Manager modulunun Texniki bölməsində xüsusi schema əlavə edə bilərsiniz.
          </span>
        </div>
      </div>
    </div>
  );
}
