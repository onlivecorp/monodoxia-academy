import React from 'react';
import Field from '../../shared/AdminField';
import ImageField from '../../shared/AdminImageField';
import { getHeroMediaStyles, parseVideoUrl } from '../../../utils/heroMediaHelper';
import { STROKE_WIDTH_OPTIONS, STROKE_COLOR_OPTIONS } from '../cmsMediaConstants';

export default function CmsHeroSection({
  cmsHero,
  setCmsHero,
  cmsLang,
  saveBlock,
  showToast
}) {
const strokeWidthOptions = STROKE_WIDTH_OPTIONS;
const strokeColorOptions = STROKE_COLOR_OPTIONS;
        const heroStyles = getHeroMediaStyles(cmsHero);
        const heroVideo = parseVideoUrl(cmsHero.videoUrl);
        const isVideoMode = cmsHero.mediaType === 'video';

        const framePresets = [
          { id: 'arch', label: 'Klassik Tağ (Arch)', icon: 'architecture', desc: 'Monodoxia imza tağvarisi (160px tağ)' },
          { id: 'rounded', label: 'Modern Yuvarlaq', icon: 'rounded_corner', desc: '24px zərif künclər' },
          { id: 'rectangle', label: 'Düzbucaqlı (Kəskin)', icon: 'crop_square', desc: '0px kəskin künclər' },
          { id: 'pill', label: 'Kapsul / Oval', icon: 'capsule', desc: 'Tam dairəvi kapsul (9999px)' },
          { id: 'circle', label: 'Tam Dairəvi', icon: 'circle', desc: '1:1 nisbətində tam dairə' },
          { id: 'none', label: 'Framesiz (Çərçivəsiz)', icon: 'layers_clear', desc: 'Altlıqsız təmiz media' }
        ];

        const radiusOptions = [
          { id: 'arch', label: 'Tağvari (160px tağ)' },
          { id: 'none', label: '0px (Kəskin)' },
          { id: 'sm', label: '8px (Kiçik)' },
          { id: 'md', label: '16px (Orta)' },
          { id: 'lg', label: '24px (Böyük)' },
          { id: 'xl', label: '36px (Geniş)' },
          { id: 'full', label: '9999px (Kapsul)' },
          { id: 'custom', label: 'Xüsusi (Slider)' }
        ];

        const widthOptions = [
          { id: 'sm', label: 'Kompakt (384px)' },
          { id: 'md', label: 'Standart (448px)' },
          { id: 'lg', label: 'Geniş (512px)' },
          { id: 'xl', label: 'Böyük (576px)' },
          { id: 'full', label: '100% (Tam En)' },
          { id: 'custom', label: 'Xüsusi En (px)' }
        ];

        const aspectOptions = [
          { id: '4/5', label: '4:5 (Standart Portret)' },
          { id: '1/1', label: '1:1 (Kvadrat)' },
          { id: '16/9', label: '16:9 (Geniş Ekran / Video)' },
          { id: '3/4', label: '3:4 (Klassik Portret)' },
          { id: 'auto', label: 'Auto (Orijinal Nisbət)' }
        ];

        const handleHeroVideoUpload = (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          if (file.size > 50 * 1024 * 1024) {
            showToast('Video fayl ölçüsü 50MB-dan çox ola bilməz', 'error');
            return;
          }
          const reader = new FileReader();
          reader.onload = (event) => {
            setCmsHero(p => ({ ...p, videoUrl: event.target.result, mediaType: 'video' }));
            showToast('Video faylı uğurla yükləndi!', 'success');
          };
          reader.readAsDataURL(file);
        };

        const defaultHeroSlides = {
          az: ['Potensialını kəşf et.', 'Daxili gücünü tap.', 'Şüurlu gələcək qur.', 'Öz zirvənə çat.'],
          en: ['Unlock your potential.', 'Awaken inner clarity.', 'Architect your future.', 'Master your mind.'],
          ru: ['Раскрой свой потенциал.', 'Обрети внутреннюю силу.', 'Строй осознанное будущее.', 'Достигни своих вершин.'],
          tr: ['Potansiyelini keşfet.', 'İçsel gücünü bul.', 'Bilinçli gelecek kur.', 'Kendi zirvene ulaş.']
        };

        const getHeroSlidesList = (langCode) => {
          const trans = cmsHero.translations || {};
          let raw = langCode === 'az'
            ? (trans.az?.rotatingTitles !== undefined ? trans.az.rotatingTitles : cmsHero.rotatingTitles)
            : trans[langCode]?.rotatingTitles;

          if (Array.isArray(raw)) {
            const list = raw.map(s => String(s).trim()).filter(Boolean);
            if (list.length > 0) return list;
          } else if (typeof raw === 'string' && raw.trim() !== '') {
            const list = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
            if (list.length > 0) return list;
          }
          return defaultHeroSlides[langCode] || defaultHeroSlides.az;
        };

        const currentHeroSlides = getHeroSlidesList(cmsLang);

        const updateHeroSlidesList = (langCode, newList) => {
          const newlineStr = newList.join('\n');
          setCmsHero(prev => {
            const prevTrans = prev?.translations || {};
            if (langCode === 'az') {
              return {
                ...prev,
                rotatingTitles: newlineStr,
                translations: {
                  ...prevTrans,
                  az: { ...(prevTrans.az || {}), rotatingTitles: newlineStr }
                }
              };
            }
            return {
              ...prev,
              translations: {
                ...prevTrans,
                [langCode]: { ...(prevTrans[langCode] || {}), rotatingTitles: newlineStr }
              }
            };
          });
        };

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {/* YUXARI TEZ YADDA SAXLA VƏ MƏLUMAT ZOLAĞI */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              padding: '12px 16px',
              background: 'linear-gradient(135deg, #070f1e 0%, #0d1e38 100%)',
              borderRadius: '10px',
              color: '#ffffff',
              boxShadow: '0 4px 14px rgba(7, 15, 30, 0.15)'
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="material-symbols-outlined" style={{ color: '#c5a059', fontSize: '20px' }}>tune</span>
                  <span style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '0.3px' }}>Hero Başlıq, Mətn və Düymə Tənzimləmələri</span>
                </div>
                <p style={{ margin: '3px 0 0', fontSize: '11px', color: '#cbd5e1' }}>
                  Ana səhifənin sol Hero blokundakı bütün elementləri (etiket, başlıqlar, fırlanma, təsvir, CTA düymələri) tam fərdiləşdirin
                </p>
              </div>
              <button
                type="button"
                onClick={() => saveBlock('hero', cmsHero)}
                className="admin-btn-primary"
                style={{
                  background: 'linear-gradient(135deg, #c5a059 0%, #e2c275 100%)',
                  color: '#070f1e',
                  fontWeight: 800,
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 18px',
                  borderRadius: '6px',
                  boxShadow: '0 2px 8px rgba(197, 160, 89, 0.35)'
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '17px' }}>save</span>
                <span>Dəyişiklikləri Yadda Saxla</span>
              </button>
            </div>

            {/* SOL HERO BLOKU CANLI ÖNİZLƏMƏSİ (REAL-TIME PREVIEW) */}
            <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px', border: '1.5px solid #e2d9c8', background: '#ffffff' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', paddingBottom: '8px', borderBottom: '1px solid #f1ece1' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span className="material-symbols-outlined" style={{ color: '#c5a059', fontSize: '18px' }}>visibility</span>
                  <h5 style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a', margin: 0 }}>Canlı Önizləmə (Sol Hero Bloku)</h5>
                </div>
                <span style={{ fontSize: '11px', color: '#775a19', fontWeight: 600, background: '#fdfbf7', padding: '2px 8px', borderRadius: '4px', border: '1px solid #e2d9c8' }}>
                  Dili dəyişdikdə və ya mətn yazdıqda anında yenilənir
                </span>
              </div>

              {/* MİNİ HERO ÖNİZLƏMƏ KARTİ */}
              <div style={{
                background: '#fbf9f5',
                border: '1px solid #e2d9c8',
                borderRadius: '10px',
                padding: '24px 20px',
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px'
              }}>
                {/* AMBIENT GLOW */}
                <div style={{
                  position: 'absolute',
                  top: '-30px',
                  left: '-30px',
                  width: '180px',
                  height: '180px',
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(197, 160, 89, 0.15) 0%, transparent 70%)',
                  pointerEvents: 'none'
                }} />

                {/* 1. PREVIEW BADGE */}
                {cmsHero.showBadge !== false && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', alignSelf: 'flex-start' }}>
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '4px 12px',
                      borderRadius: '999px',
                      border: cmsHero.badgeStyle === 'dark' ? '1px solid rgba(197, 160, 89, 0.6)' : cmsHero.badgeStyle === 'gold' ? '1px solid #c5a059' : cmsHero.badgeStyle === 'minimal' ? '1px solid #e2d9c8' : '1px solid rgba(197, 160, 89, 0.4)',
                      background: cmsHero.badgeStyle === 'dark' ? '#070f1e' : cmsHero.badgeStyle === 'gold' ? 'rgba(197, 160, 89, 0.15)' : cmsHero.badgeStyle === 'minimal' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(255, 255, 255, 0.9)',
                      color: cmsHero.badgeStyle === 'dark' ? '#f5e6c8' : '#775a19',
                      fontSize: '11px',
                      fontWeight: 700,
                      letterSpacing: '1px',
                      textTransform: 'uppercase',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
                    }}>
                      {cmsHero.showBadgeBeacon !== false && (
                        <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#c5a059', display: 'inline-block' }} />
                      )}
                      <span>
                        {cmsHero.translations?.[cmsLang]?.badge || cmsHero.badge || 'FƏRDİ İNKİŞAF VƏ PSİXOLOGİYA MƏRKƏZİ'}
                      </span>
                      {cmsHero.showBadgeIcon !== false && (
                        <span className="material-symbols-outlined" style={{ fontSize: '13px', color: '#c5a059' }}>
                          {cmsHero.badgeIcon || 'sparkles'}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* 2. PREVIEW HEADLINE */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  <div style={{
                    fontSize: cmsHero.headlineSize === 'compact' ? '24px' : cmsHero.headlineSize === 'large' ? '32px' : '28px',
                    fontFamily: 'serif',
                    fontWeight: 600,
                    color: '#070f1e',
                    lineHeight: 1.2
                  }}>
                    {cmsHero.translations?.[cmsLang]?.title1 || cmsHero.title1 || 'Özünü tanı.'}
                  </div>
                  <div style={{
                    fontSize: cmsHero.headlineSize === 'compact' ? '24px' : cmsHero.headlineSize === 'large' ? '32px' : '28px',
                    fontFamily: 'serif',
                    fontStyle: cmsHero.title2Italic !== false ? 'italic' : 'normal',
                    fontWeight: cmsHero.title2Italic !== false ? 400 : 600,
                    color: cmsHero.title2Shimmer !== false ? '#c5a059' : (cmsHero.title2Color || '#775a19'),
                    lineHeight: 1.2
                  }}>
                    {cmsHero.translations?.[cmsLang]?.title2 || cmsHero.title2 || 'Özünü inkişaf etdir.'}
                  </div>
                  <div style={{
                    fontSize: cmsHero.headlineSize === 'compact' ? '24px' : cmsHero.headlineSize === 'large' ? '32px' : '28px',
                    fontFamily: 'serif',
                    fontWeight: 600,
                    color: '#070f1e',
                    lineHeight: 1.2,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <span style={{ transition: 'color 0.2s' }}>
                      {cmsHero.enableRotatingTitles === true || Boolean(cmsHero.rotatingTitles)
                        ? (currentHeroSlides[heroPreviewSlideIdx % Math.max(1, currentHeroSlides.length)] || currentHeroSlides[0] || cmsHero.title3 || 'Şüurlu gələcək qur.')
                        : (cmsHero.translations?.[cmsLang]?.title3 || cmsHero.title3 || 'Şüurlu gələcək qur.')}
                    </span>
                    {(cmsHero.enableRotatingTitles === true || Boolean(cmsHero.rotatingTitles)) && cmsHero.showRotatingSyncIcon !== false && (
                      <button
                        type="button"
                        onClick={() => setHeroPreviewSlideIdx(prev => (prev + 1) % Math.max(1, currentHeroSlides.length))}
                        title="Növbəti slaydı önizlə (dəyişmək üçün klikləyin)"
                        style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 0 }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: '18px', color: '#c5a059', background: 'rgba(197, 160, 89, 0.15)', borderRadius: '50%', padding: '3px' }}>
                          sync
                        </span>
                      </button>
                    )}
                  </div>

                  {/* PREVIEW ROTATING INDICATOR */}
                  {(cmsHero.enableRotatingTitles === true || Boolean(cmsHero.rotatingTitles)) && cmsHero.showRotatingIndicator !== false && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '6px' }}>
                      <div style={{ width: '28px', height: '2px', background: 'linear-gradient(to right, #c5a059, transparent)', borderRadius: '2px' }} />
                      <div style={{ display: 'flex', gap: '4px' }}>
                        {currentHeroSlides.map((_, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setHeroPreviewSlideIdx(i)}
                            style={{
                              width: (heroPreviewSlideIdx % Math.max(1, currentHeroSlides.length)) === i ? '18px' : '6px',
                              height: '6px',
                              borderRadius: '3px',
                              border: 'none',
                              padding: 0,
                              cursor: 'pointer',
                              background: (heroPreviewSlideIdx % Math.max(1, currentHeroSlides.length)) === i ? '#c5a059' : '#e2d9c8',
                              transition: 'all 0.2s'
                            }}
                            title={`Slayd ${i + 1}`}
                          />
                        ))}
                      </div>
                      <span style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '1.5px', textTransform: 'uppercase', color: '#775a19' }}>
                        {cmsHero.translations?.[cmsLang]?.rotatingBadgeText || cmsHero.rotatingBadgeText || 'DAİMİ İNKİŞAF'}
                      </span>
                    </div>
                  )}
                </div>

                {/* 3. PREVIEW DESCRIPTION */}
                {cmsHero.showDesc !== false && (
                  <p style={{
                    margin: 0,
                    fontSize: cmsHero.descSize === 'sm' ? '13px' : cmsHero.descSize === 'lg' ? '16px' : '14px',
                    color: '#475569',
                    lineHeight: 1.6,
                    maxWidth: cmsHero.descWidth === '2xl' ? '680px' : cmsHero.descWidth === 'full' ? '100%' : '540px'
                  }}>
                    {cmsHero.translations?.[cmsLang]?.desc || cmsHero.desc || 'Monodoxia Academy — akademik psixoloji tədqiqatları, qədim daxili müdrikliyi və müasir fərdi kouçinq metodologiyasını bir araya gətirən elit inkişaf ekosistemidir.'}
                  </p>
                )}

                {/* 4. PREVIEW CTA BUTTONS */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', paddingTop: '4px' }}>
                  {cmsHero.showBtnPrimary !== false && (
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 20px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 700,
                      background: cmsHero.btnPrimaryStyle === 'gold'
                        ? 'linear-gradient(135deg, #c5a059 0%, #d4af37 100%)'
                        : cmsHero.btnPrimaryStyle === 'outline'
                        ? 'transparent'
                        : '#070f1e',
                      color: cmsHero.btnPrimaryStyle === 'gold' ? '#070f1e' : cmsHero.btnPrimaryStyle === 'outline' ? '#070f1e' : '#ffffff',
                      border: cmsHero.btnPrimaryStyle === 'outline' ? '2px solid #070f1e' : '1px solid rgba(197, 160, 89, 0.4)',
                      boxShadow: '0 4px 10px rgba(7, 15, 30, 0.12)'
                    }}>
                      <span>{cmsHero.translations?.[cmsLang]?.btnPrimaryText || cmsHero.btnPrimaryText || 'Akademiyanı kəşf et'}</span>
                      {cmsHero.btnPrimaryShowIcon !== false && (
                        <span className="material-symbols-outlined" style={{ fontSize: '16px', color: cmsHero.btnPrimaryStyle === 'gold' ? '#070f1e' : '#c5a059' }}>
                          {cmsHero.btnPrimaryIcon || 'north_east'}
                        </span>
                      )}
                    </div>
                  )}

                  {cmsHero.showBtnSecondary !== false && (
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 18px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 700,
                      background: cmsHero.btnSecondaryStyle === 'light' ? '#f4efe6' : cmsHero.btnSecondaryStyle === 'outline' ? 'transparent' : 'rgba(255, 255, 255, 0.85)',
                      color: '#070f1e',
                      border: cmsHero.btnSecondaryStyle === 'outline' ? '2px solid #c5a059' : '1px solid rgba(197, 160, 89, 0.6)',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
                    }}>
                      <span>{cmsHero.translations?.[cmsLang]?.btnSecondaryText || cmsHero.btnSecondaryText || 'Zənginlər Klubu ilə tanış ol'}</span>
                      {cmsHero.btnSecondaryShowIcon !== false && (
                        <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#775a19' }}>
                          {cmsHero.btnSecondaryIcon || 'arrow_forward'}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 1. ÜST ETİKET (TOP BADGE) XÜSUSİYYƏTLƏRİ */}
            <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid #e2e8f0', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="material-symbols-outlined" style={{ color: '#c5a059', fontSize: '20px' }}>verified</span>
                  <h5 style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a', margin: 0 }}>1. Üst Etiket (Top Badge) Xüsusiyyətləri</h5>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#334155', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={cmsHero.showBadge !== false}
                    onChange={e => setCmsHero(p => ({ ...p, showBadge: e.target.checked }))}
                  />
                  <span>Etiketi Saytda Göstər</span>
                </label>
              </div>

              {cmsHero.showBadge !== false && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <Field label="Üst Etiket Mətni" block={cmsHero} setBlock={setCmsHero} fieldKey="badge" placeholder="FƏRDİ İNKİŞAF VƏ PSİXOLOGİYA MƏRKƏZİ" />

                  {/* BADGE ICON & TOGGLES */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', background: '#fafaf9', padding: '12px', borderRadius: '8px', border: '1px solid #e7e5e4' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label className="admin-label" style={{ margin: 0 }}>Etiket İkonu (Material Symbol)</label>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <input
                          type="text"
                          className="admin-input"
                          value={cmsHero.badgeIcon || 'sparkles'}
                          onChange={e => setCmsHero(p => ({ ...p, badgeIcon: e.target.value }))}
                          placeholder="sparkles, verified, psychology..."
                          style={{ flex: 1 }}
                        />
                        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#c5a059' }}>
                          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                            {cmsHero.badgeIcon || 'sparkles'}
                          </span>
                        </span>
                      </div>
                      {/* SÜRƏTLİ İKON SEÇİMLƏRİ */}
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '4px' }}>
                        {['sparkles', 'verified', 'psychology', 'star', 'workspace_premium', 'school'].map(ic => (
                          <button
                            key={ic}
                            type="button"
                            onClick={() => setCmsHero(p => ({ ...p, badgeIcon: ic }))}
                            style={{
                              padding: '2px 6px',
                              borderRadius: '4px',
                              fontSize: '10px',
                              border: (cmsHero.badgeIcon || 'sparkles') === ic ? '1px solid #c5a059' : '1px solid #e2e8f0',
                              background: (cmsHero.badgeIcon || 'sparkles') === ic ? '#fffbeb' : '#ffffff',
                              color: '#475569',
                              cursor: 'pointer'
                            }}
                          >
                            {ic}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* BADGE STİLİ VƏ AÇARLAR */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <label className="admin-label" style={{ margin: 0 }}>Etiket Dizayn Stili</label>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px' }}>
                        {[
                          { id: 'glass', label: 'Ağ Şüşə (Defolt)' },
                          { id: 'gold', label: 'Zərif Qızılı' },
                          { id: 'dark', label: 'Tünd Elit' },
                          { id: 'minimal', label: 'Minimalist' }
                        ].map(st => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => setCmsHero(p => ({ ...p, badgeStyle: st.id }))}
                            style={{
                              padding: '6px 8px',
                              borderRadius: '6px',
                              fontSize: '11px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              border: (cmsHero.badgeStyle || 'glass') === st.id ? '1.5px solid #c5a059' : '1px solid #cbd5e1',
                              background: (cmsHero.badgeStyle || 'glass') === st.id ? '#fffbeb' : '#ffffff',
                              color: (cmsHero.badgeStyle || 'glass') === st.id ? '#92400e' : '#475569'
                            }}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>

                      <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', marginTop: '4px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={cmsHero.showBadgeBeacon !== false}
                            onChange={e => setCmsHero(p => ({ ...p, showBadgeBeacon: e.target.checked }))}
                          />
                          <span>Pulsasiya edən nöqtə</span>
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={cmsHero.showBadgeIcon !== false}
                            onChange={e => setCmsHero(p => ({ ...p, showBadgeIcon: e.target.checked }))}
                          />
                          <span>İkonu göstər</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 2. BAŞLIQLAR (HEADLINE) VƏ TİPOGRAFİYA XÜSUSİYYƏTLƏRİ */}
            <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid #e2e8f0', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="material-symbols-outlined" style={{ color: '#c5a059', fontSize: '20px' }}>format_size</span>
                  <h5 style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a', margin: 0 }}>2. Əsas Başlıqlar (3 Sətir) və Tipografiya</h5>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>Şrift Ölçüsü:</span>
                  {[
                    { id: 'compact', label: 'Yığcam' },
                    { id: 'normal', label: 'Standart (Defolt)' },
                    { id: 'large', label: 'Böyük' }
                  ].map(sz => (
                    <button
                      key={sz.id}
                      type="button"
                      onClick={() => setCmsHero(p => ({ ...p, headlineSize: sz.id }))}
                      style={{
                        padding: '3px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        border: (cmsHero.headlineSize || 'normal') === sz.id ? '1.5px solid #c5a059' : '1px solid #cbd5e1',
                        background: (cmsHero.headlineSize || 'normal') === sz.id ? '#fffbeb' : '#ffffff',
                        color: (cmsHero.headlineSize || 'normal') === sz.id ? '#92400e' : '#475569'
                      }}
                    >
                      {sz.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* SƏTİR 1 */}
              <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a' }}>1-ci Başlıq Sətri</span>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={cmsHero.title1Animation !== false}
                      onChange={e => setCmsHero(p => ({ ...p, title1Animation: e.target.checked }))}
                    />
                    <span>Sözbəsöz Kinetik Açılma Animasiyası</span>
                  </label>
                </div>
                <Field label="Başlıq Sətir 1 Mətni" block={cmsHero} setBlock={setCmsHero} fieldKey="title1" placeholder="Özünü tanı." />
              </div>

              {/* SƏTİR 2 (İTALİK VƏ QIZILI ŞİMMER) */}
              <div style={{ background: '#fffdfa', padding: '12px', borderRadius: '8px', border: '1px solid #f1ece1', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 800, color: '#775a19' }}>2-ci Başlıq Sətri (Vurğu Sətri)</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 600, color: '#775a19', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={cmsHero.title2Shimmer !== false}
                        onChange={e => setCmsHero(p => ({ ...p, title2Shimmer: e.target.checked }))}
                      />
                      <span>✨ Qızılı Maye Şimmer Effekti</span>
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={cmsHero.title2Italic !== false}
                        onChange={e => setCmsHero(p => ({ ...p, title2Italic: e.target.checked }))}
                      />
                      <span><i>Italic (Kursiv)</i></span>
                    </label>
                  </div>
                </div>
                <Field label="Başlıq Sətir 2 Mətni" block={cmsHero} setBlock={setCmsHero} fieldKey="title2" placeholder="Özünü inkişaf etdir." />
              </div>

              {/* SƏTİR 3 (SABİT MƏTN) */}
              <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a' }}>3-cü Başlıq Sətri (Sabit və ya Əsas Hədəf)</span>
                  <span style={{ fontSize: '11px', color: '#64748b' }}>
                    {cmsHero.enableRotatingTitles === true || Boolean(cmsHero.rotatingTitles) ? 'Dinamik fırlanan siyahı ilə bərabər işləyir' : 'Sabit 3-cü sətir kimi göstərilir'}
                  </span>
                </div>
                <Field label="Başlıq Sətir 3 Mətni" block={cmsHero} setBlock={setCmsHero} fieldKey="title3" placeholder="Şüurlu gələcək qur." />
              </div>
            </div>

            {/* 3. DİNAMİK / FIRLANAN BAŞLIQ VƏ İNDİKATOR ZOLAĞI AYARLARI */}
            <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid #e2e8f0', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="material-symbols-outlined" style={{ color: '#c5a059', fontSize: '20px' }}>sync</span>
                  <div>
                    <h5 style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a', margin: 0 }}>3. Kinetik Slayd Başlıqları (Fırlanan Yazılar)</h5>
                    <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#64748b' }}>
                      3-cü sətirdə növbə ilə fırlanan hər bir slayd yazısını aşağıda istədiyiniz kimi redaktə edin və ya yenisini əlavə edin
                    </p>
                  </div>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 700, color: '#1e293b', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={cmsHero.enableRotatingTitles === true || Boolean(cmsHero.rotatingTitles)}
                    onChange={e => setCmsHero(p => ({ ...p, enableRotatingTitles: e.target.checked }))}
                  />
                  <span>Slayd Başlıqlarını Aktiv Et</span>
                </label>
              </div>

              {(cmsHero.enableRotatingTitles === true || Boolean(cmsHero.rotatingTitles)) ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {/* SLIDES HEADER TOOLBAR */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '8px',
                    padding: '8px 12px',
                    background: '#f8fafc',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a' }}>
                        Dövriyyə Slaydları ({currentHeroSlides.length} ədəd)
                      </span>
                      <span style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        padding: '2px 7px',
                        borderRadius: '4px',
                        background: '#fef3c7',
                        color: '#92400e',
                        textTransform: 'uppercase'
                      }}>
                        {cmsLang.toUpperCase()} dili üçün
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        type="button"
                        onClick={() => {
                          const defs = defaultHeroSlides[cmsLang] || defaultHeroSlides.az;
                          updateHeroSlidesList(cmsLang, [...defs]);
                          showToast('Standart Monodoxia slaydları bərpa edildi', 'info');
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '4px 10px',
                          fontSize: '11px',
                          fontWeight: 600,
                          borderRadius: '5px',
                          border: '1px solid #cbd5e1',
                          background: '#ffffff',
                          color: '#475569',
                          cursor: 'pointer'
                        }}
                        title="Standart slayd mətnlərini bərpa et"
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: '15px', color: '#c5a059' }}>restart_alt</span>
                        <span>Standart Slaydları Bərpa Et</span>
                      </button>

                      {cmsLang !== 'az' && (
                        <button
                          type="button"
                          onClick={() => {
                            const azSlides = getHeroSlidesList('az');
                            updateHeroSlidesList(cmsLang, [...azSlides]);
                            showToast(`AZ slaydları ${cmsLang.toUpperCase()} dilinə kopyalandı`, 'info');
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '4px 10px',
                            fontSize: '11px',
                            fontWeight: 600,
                            borderRadius: '5px',
                            border: '1px solid #fef3c7',
                            background: '#fffbeb',
                            color: '#b45309',
                            cursor: 'pointer'
                          }}
                        >
                          <span>🇦🇿 AZ-dən Kopyala</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* SLIDES INTERACTIVE LIST */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {currentHeroSlides.map((slideText, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          background: '#ffffff',
                          border: '1px solid #e2e8f0',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
                        }}
                      >
                        {/* INDEX BADGE */}
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '28px',
                          height: '28px',
                          borderRadius: '6px',
                          background: '#070f1e',
                          color: '#c5a059',
                          fontSize: '12px',
                          fontWeight: 800,
                          flexShrink: 0
                        }}>
                          {idx + 1}
                        </span>

                        {/* INPUT */}
                        <input
                          type="text"
                          value={slideText}
                          onChange={e => {
                            const copy = [...currentHeroSlides];
                            copy[idx] = e.target.value;
                            updateHeroSlidesList(cmsLang, copy);
                          }}
                          className="admin-input"
                          style={{ flex: 1, padding: '7px 12px', fontSize: '13px', fontWeight: 600 }}
                          placeholder={`Slayd ${idx + 1} mətni (məsələn: Öz zirvənə çat.)...`}
                        />

                        {/* PREVIEW BUTTON */}
                        <button
                          type="button"
                          onClick={() => setHeroPreviewSlideIdx(idx)}
                          style={{
                            border: '1px solid #e2e8f0',
                            background: (heroPreviewSlideIdx % Math.max(1, currentHeroSlides.length)) === idx ? '#fffbeb' : '#ffffff',
                            color: (heroPreviewSlideIdx % Math.max(1, currentHeroSlides.length)) === idx ? '#b45309' : '#64748b',
                            borderRadius: '5px',
                            padding: '4px 8px',
                            fontSize: '11px',
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '3px',
                            cursor: 'pointer'
                          }}
                          title="Bu slaydı canlı önizləmədə göstər"
                        >
                          <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>visibility</span>
                          <span>Bax</span>
                        </button>

                        {/* MOVE UP */}
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            if (idx === 0) return;
                            const copy = [...currentHeroSlides];
                            const temp = copy[idx];
                            copy[idx] = copy[idx - 1];
                            copy[idx - 1] = temp;
                            updateHeroSlidesList(cmsLang, copy);
                          }}
                          style={{
                            border: '1px solid #e2e8f0',
                            background: idx === 0 ? '#f8fafc' : '#ffffff',
                            color: idx === 0 ? '#cbd5e1' : '#475569',
                            borderRadius: '5px',
                            width: '28px',
                            height: '28px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: idx === 0 ? 'not-allowed' : 'pointer'
                          }}
                          title="Yuxarı qaldır"
                        >
                          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>arrow_upward</span>
                        </button>

                        {/* MOVE DOWN */}
                        <button
                          type="button"
                          disabled={idx === currentHeroSlides.length - 1}
                          onClick={() => {
                            if (idx === currentHeroSlides.length - 1) return;
                            const copy = [...currentHeroSlides];
                            const temp = copy[idx];
                            copy[idx] = copy[idx + 1];
                            copy[idx + 1] = temp;
                            updateHeroSlidesList(cmsLang, copy);
                          }}
                          style={{
                            border: '1px solid #e2e8f0',
                            background: idx === currentHeroSlides.length - 1 ? '#f8fafc' : '#ffffff',
                            color: idx === currentHeroSlides.length - 1 ? '#cbd5e1' : '#475569',
                            borderRadius: '5px',
                            width: '28px',
                            height: '28px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: idx === currentHeroSlides.length - 1 ? 'not-allowed' : 'pointer'
                          }}
                          title="Aşağı endir"
                        >
                          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>arrow_downward</span>
                        </button>

                        {/* DELETE */}
                        <button
                          type="button"
                          onClick={() => {
                            const copy = currentHeroSlides.filter((_, i) => i !== idx);
                            updateHeroSlidesList(cmsLang, copy.length > 0 ? copy : ['Şüurlu gələcək qur.']);
                            showToast('Slayd yazısı çıxarıldı', 'info');
                          }}
                          style={{
                            border: '1px solid #fee2e2',
                            background: '#fef2f2',
                            color: '#dc2626',
                            borderRadius: '5px',
                            width: '28px',
                            height: '28px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer'
                          }}
                          title="Bu slaydı sil"
                        >
                          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>delete</span>
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* ADD NEW SLIDE BUTTON */}
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        const copy = [...currentHeroSlides, `Yeni Hədəf ${currentHeroSlides.length + 1}`];
                        updateHeroSlidesList(cmsLang, copy);
                        showToast('Yeni slayd yazısı əlavə edildi', 'success');
                      }}
                      className="admin-btn-secondary"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '9px 18px',
                        fontSize: '12px',
                        fontWeight: 700,
                        color: '#775a19',
                        borderColor: '#c5a059',
                        background: '#fdfbf7',
                        borderRadius: '6px'
                      }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: '18px', color: '#c5a059' }}>add_circle</span>
                      <span>+ Yeni Slayd Başlığı Əlavə Et</span>
                    </button>
                  </div>

                  {/* SPEED & INDICATOR TOGGLES */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', background: '#fafaf9', padding: '14px', borderRadius: '8px', border: '1px solid #e7e5e4', marginTop: '4px' }}>
                    <Field
                      label="İndikator Alt Mətni"
                      block={cmsHero}
                      setBlock={setCmsHero}
                      fieldKey="rotatingBadgeText"
                      placeholder="DAİMİ İNKİŞAF"
                      helpText="Nöqtələrin sağındakı qızılı etiket mətni"
                    />

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <label className="admin-label" style={{ margin: 0 }}>Dəyişmə İntervalı (Sürət)</label>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px' }}>
                        {[
                          { val: 2500, label: '2.5 san' },
                          { val: 3800, label: '3.8 san' },
                          { val: 5000, label: '5.0 san' },
                          { val: 7000, label: '7.0 san' }
                        ].map(it => (
                          <button
                            key={it.val}
                            type="button"
                            onClick={() => setCmsHero(p => ({ ...p, rotationInterval: it.val }))}
                            style={{
                              padding: '5px 4px',
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: 700,
                              cursor: 'pointer',
                              border: (Number(cmsHero.rotationInterval) || 3800) === it.val ? '1.5px solid #c5a059' : '1px solid #cbd5e1',
                              background: (Number(cmsHero.rotationInterval) || 3800) === it.val ? '#fffbeb' : '#ffffff',
                              color: (Number(cmsHero.rotationInterval) || 3800) === it.val ? '#92400e' : '#475569'
                            }}
                          >
                            {it.label}
                          </button>
                        ))}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingTop: '4px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={cmsHero.showRotatingIndicator !== false}
                            onChange={e => setCmsHero(p => ({ ...p, showRotatingIndicator: e.target.checked }))}
                          />
                          <span>İndikator Zolağını və Nöqtələrini Göstər</span>
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={cmsHero.showRotatingSyncIcon !== false}
                            onChange={e => setCmsHero(p => ({ ...p, showRotatingSyncIcon: e.target.checked }))}
                          />
                          <span>Başlıq yanındakı 'Dəyişdir' (Sync) Düyməsini Göstər</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>
                  Fırlanan başlıqlar rejimi deaktivdir. Başlıq 3-cü sətri sabit göstəriləcək.
                </p>
              )}
            </div>

            {/* 4. TƏSVİR (DESCRIPTION) XÜSUSİYYƏTLƏRİ */}
            <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid #e2e8f0', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="material-symbols-outlined" style={{ color: '#c5a059', fontSize: '20px' }}>notes</span>
                  <h5 style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a', margin: 0 }}>4. Hero Əsas Təsvir (Açıqlama Mətni)</h5>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#334155', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={cmsHero.showDesc !== false}
                    onChange={e => setCmsHero(p => ({ ...p, showDesc: e.target.checked }))}
                  />
                  <span>Təsviri Göstər</span>
                </label>
              </div>

              {cmsHero.showDesc !== false && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <Field label="Hero Təsviri (Desc)" block={cmsHero} setBlock={setCmsHero} fieldKey="desc" multiline rows={3} placeholder="Monodoxia Academy — akademik psixoloji tədqiqatları..." />

                  {/* ÖLÇÜ VƏ GENİŞLİK NİZAMLAMASI */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', background: '#f8fafc', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#334155' }}>Mətn Ölçüsü:</span>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px' }}>
                        {[
                          { id: 'sm', label: '15px (Kiçik)' },
                          { id: 'normal', label: '17px (Standart)' },
                          { id: 'lg', label: '19px (Geniş)' }
                        ].map(sz => (
                          <button
                            key={sz.id}
                            type="button"
                            onClick={() => setCmsHero(p => ({ ...p, descSize: sz.id }))}
                            style={{
                              padding: '5px 4px',
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              border: (cmsHero.descSize || 'normal') === sz.id ? '1.5px solid #c5a059' : '1px solid #cbd5e1',
                              background: (cmsHero.descSize || 'normal') === sz.id ? '#fffbeb' : '#ffffff',
                              color: (cmsHero.descSize || 'normal') === sz.id ? '#92400e' : '#475569'
                            }}
                          >
                            {sz.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#334155' }}>Maksimum Sətir Genişliyi:</span>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px' }}>
                        {[
                          { id: 'xl', label: 'max-w-xl (Standart)' },
                          { id: '2xl', label: 'max-w-2xl (Geniş)' },
                          { id: 'full', label: '100% (Tam En)' }
                        ].map(wd => (
                          <button
                            key={wd.id}
                            type="button"
                            onClick={() => setCmsHero(p => ({ ...p, descWidth: wd.id }))}
                            style={{
                              padding: '5px 4px',
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              border: (cmsHero.descWidth || 'xl') === wd.id ? '1.5px solid #c5a059' : '1px solid #cbd5e1',
                              background: (cmsHero.descWidth || 'xl') === wd.id ? '#fffbeb' : '#ffffff',
                              color: (cmsHero.descWidth || 'xl') === wd.id ? '#92400e' : '#475569'
                            }}
                          >
                            {wd.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 5. FƏALİYYƏT DÜYMƏLƏRİ (CTA BUTTONS) XÜSUSİYYƏTLƏRİ */}
            <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="material-symbols-outlined" style={{ color: '#c5a059', fontSize: '20px' }}>smart_button</span>
                  <h5 style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a', margin: 0 }}>5. Çağırış Düymələri (CTA Buttons) Xüsusiyyətləri</h5>
                </div>
                <span className="admin-count-badge">2 Fəaliyyət Düyməsi</span>
              </div>

              {/* ƏSAS DÜYMƏ (1-Cİ DÜYMƏ) */}
              <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 800, color: '#070f1e', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#070f1e', display: 'inline-block' }} />
                    Əsas Düymə (1-ci CTA Düyməsi)
                  </span>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={cmsHero.showBtnPrimary !== false}
                      onChange={e => setCmsHero(p => ({ ...p, showBtnPrimary: e.target.checked }))}
                    />
                    <span>1-ci Düyməni Göstər</span>
                  </label>
                </div>

                {cmsHero.showBtnPrimary !== false && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                      <Field label="1-ci Düymə Mətni" block={cmsHero} setBlock={setCmsHero} fieldKey="btnPrimaryText" placeholder="Akademiyanı kəşf et" />
                      <Field label="Keçid Linki (Səhifə ID və ya URL)" block={cmsHero} setBlock={setCmsHero} fieldKey="btnPrimaryLink" placeholder="/akademiya və ya akademiya" />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', paddingTop: '4px' }}>
                      {/* DÜYMƏ STİLİ */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>Dizayn Stili:</span>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px' }}>
                          {[
                            { id: 'dark', label: 'Tünd Göy' },
                            { id: 'gold', label: 'Qızılı Qradiyent' },
                            { id: 'outline', label: 'Haşiyəli' }
                          ].map(bst => (
                            <button
                              key={bst.id}
                              type="button"
                              onClick={() => setCmsHero(p => ({ ...p, btnPrimaryStyle: bst.id }))}
                              style={{
                                padding: '5px 4px',
                                borderRadius: '4px',
                                fontSize: '11px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                border: (cmsHero.btnPrimaryStyle || 'dark') === bst.id ? '1.5px solid #070f1e' : '1px solid #cbd5e1',
                                background: (cmsHero.btnPrimaryStyle || 'dark') === bst.id ? '#070f1e' : '#ffffff',
                                color: (cmsHero.btnPrimaryStyle || 'dark') === bst.id ? '#ffffff' : '#334155'
                              }}
                            >
                              {bst.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* İKON VƏ SEÇİM */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>İkon:</span>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: '#64748b', cursor: 'pointer' }}>
                            <input
                              type="checkbox"
                              checked={cmsHero.btnPrimaryShowIcon !== false}
                              onChange={e => setCmsHero(p => ({ ...p, btnPrimaryShowIcon: e.target.checked }))}
                            />
                            <span>İkonu Göstər</span>
                          </label>
                        </div>
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                          {['north_east', 'arrow_forward', 'rocket_launch', 'school', 'explore', 'star'].map(ic => (
                            <button
                              key={ic}
                              type="button"
                              onClick={() => setCmsHero(p => ({ ...p, btnPrimaryIcon: ic }))}
                              style={{
                                padding: '3px 8px',
                                borderRadius: '4px',
                                fontSize: '11px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '3px',
                                border: (cmsHero.btnPrimaryIcon || 'north_east') === ic ? '1.5px solid #c5a059' : '1px solid #cbd5e1',
                                background: (cmsHero.btnPrimaryIcon || 'north_east') === ic ? '#fffbeb' : '#ffffff',
                                color: '#334155',
                                cursor: 'pointer'
                              }}
                            >
                              <span className="material-symbols-outlined" style={{ fontSize: '14px', color: '#c5a059' }}>{ic}</span>
                              <span>{ic}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* YENİ TAB CHECKBOX */}
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 600, color: '#475569', cursor: 'pointer', paddingTop: '2px' }}>
                      <input
                        type="checkbox"
                        checked={cmsHero.btnPrimaryNewTab === true}
                        onChange={e => setCmsHero(p => ({ ...p, btnPrimaryNewTab: e.target.checked }))}
                      />
                      <span>Linki yeni tabda (target="_blank") aç</span>
                    </label>
                  </div>
                )}
              </div>

              {/* İKİNCİ DÜYMƏ (2-Cİ DÜYMƏ) */}
              <div style={{ background: '#fffdfa', padding: '14px', borderRadius: '8px', border: '1px solid #f1ece1', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 800, color: '#775a19', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#c5a059', display: 'inline-block' }} />
                    İkinci Düymə (2-ci CTA Düyməsi)
                  </span>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={cmsHero.showBtnSecondary !== false}
                      onChange={e => setCmsHero(p => ({ ...p, showBtnSecondary: e.target.checked }))}
                    />
                    <span>2-ci Düyməni Göstər</span>
                  </label>
                </div>

                {cmsHero.showBtnSecondary !== false && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                      <Field label="2-ci Düymə Mətni" block={cmsHero} setBlock={setCmsHero} fieldKey="btnSecondaryText" placeholder="Zənginlər Klubu ilə tanış ol" />
                      <Field label="Keçid Linki (Səhifə ID və ya URL)" block={cmsHero} setBlock={setCmsHero} fieldKey="btnSecondaryLink" placeholder="/club və ya club" />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', paddingTop: '4px' }}>
                      {/* DÜYMƏ STİLİ */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>Dizayn Stili:</span>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px' }}>
                          {[
                            { id: 'glass', label: 'Ağ Şüşə' },
                            { id: 'outline', label: 'Qızılı Haşiyə' },
                            { id: 'light', label: 'Krem Fon' }
                          ].map(bst => (
                            <button
                              key={bst.id}
                              type="button"
                              onClick={() => setCmsHero(p => ({ ...p, btnSecondaryStyle: bst.id }))}
                              style={{
                                padding: '5px 4px',
                                borderRadius: '4px',
                                fontSize: '11px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                border: (cmsHero.btnSecondaryStyle || 'glass') === bst.id ? '1.5px solid #c5a059' : '1px solid #cbd5e1',
                                background: (cmsHero.btnSecondaryStyle || 'glass') === bst.id ? '#fffbeb' : '#ffffff',
                                color: (cmsHero.btnSecondaryStyle || 'glass') === bst.id ? '#92400e' : '#334155'
                              }}
                            >
                              {bst.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* İKON VƏ SEÇİM */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>İkon:</span>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: '#64748b', cursor: 'pointer' }}>
                            <input
                              type="checkbox"
                              checked={cmsHero.btnSecondaryShowIcon !== false}
                              onChange={e => setCmsHero(p => ({ ...p, btnSecondaryShowIcon: e.target.checked }))}
                            />
                            <span>İkonu Göstər</span>
                          </label>
                        </div>
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                          {['arrow_forward', 'groups', 'chat', 'info', 'workspace_premium', 'help'].map(ic => (
                            <button
                              key={ic}
                              type="button"
                              onClick={() => setCmsHero(p => ({ ...p, btnSecondaryIcon: ic }))}
                              style={{
                                padding: '3px 8px',
                                borderRadius: '4px',
                                fontSize: '11px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '3px',
                                border: (cmsHero.btnSecondaryIcon || 'arrow_forward') === ic ? '1.5px solid #c5a059' : '1px solid #cbd5e1',
                                background: (cmsHero.btnSecondaryIcon || 'arrow_forward') === ic ? '#fffbeb' : '#ffffff',
                                color: '#334155',
                                cursor: 'pointer'
                              }}
                            >
                              <span className="material-symbols-outlined" style={{ fontSize: '14px', color: '#c5a059' }}>{ic}</span>
                              <span>{ic}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* YENİ TAB CHECKBOX */}
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 600, color: '#475569', cursor: 'pointer', paddingTop: '2px' }}>
                      <input
                        type="checkbox"
                        checked={cmsHero.btnSecondaryNewTab === true}
                        onChange={e => setCmsHero(p => ({ ...p, btnSecondaryNewTab: e.target.checked }))}
                      />
                      <span>Linki yeni tabda (target="_blank") aç</span>
                    </label>
                  </div>
                )}
              </div>
            </div>

            {/* HERO STATİSTİKA ZOLAĞI (STATS STRIP) */}
            <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid #e2e8f0', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <h5 style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span className="material-symbols-outlined" style={{ color: '#c5a059', fontSize: '18px' }}>analytics</span>
                    Hero Statistika Zolağı (3 Əsas Göstərici)
                  </h5>
                  <p style={{ fontSize: '11px', color: '#64748b', margin: '2px 0 0' }}>
                    Hero bölməsinin aşağısında yerləşən rəqəmsal nailiyyət və etibar göstəriciləri
                  </p>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#334155', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={cmsHero.showStats !== false}
                    onChange={e => setCmsHero(p => ({ ...p, showStats: e.target.checked }))}
                  />
                  <span>Statistikanı Göstər</span>
                </label>
              </div>

              {cmsHero.showStats !== false && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                  {/* STAT 1 */}
                  <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a' }}>1-ci Göstərici</span>
                    <Field label="Rəqəm / Mətn" block={cmsHero} setBlock={setCmsHero} fieldKey="stat1Num" placeholder="12,000+" />
                    <Field label="İzah Mətni" block={cmsHero} setBlock={setCmsHero} fieldKey="stat1Label" placeholder="Fərdi Tələbə" />
                  </div>

                  {/* STAT 2 */}
                  <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 800, color: '#775a19' }}>2-ci Göstərici (Qızılı)</span>
                    <Field label="Rəqəm / Faiz" block={cmsHero} setBlock={setCmsHero} fieldKey="stat2Num" placeholder="98%" />
                    <Field label="İzah Mətni" block={cmsHero} setBlock={setCmsHero} fieldKey="stat2Label" placeholder="Məmnuniyyət" />
                  </div>

                  {/* STAT 3 */}
                  <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a' }}>3-cü Göstərici</span>
                    <Field label="Rəqəm / Sertifikat" block={cmsHero} setBlock={setCmsHero} fieldKey="stat3Num" placeholder="ICF & PhD" />
                    <Field label="İzah Mətni" block={cmsHero} setBlock={setCmsHero} fieldKey="stat3Label" placeholder="Sertifikatlı Kouçlar" />
                  </div>
                </div>
              )}
            </div>

            {/* HERO SAĞ MEDIA (ŞƏKİL / VİDEO, FRAME, STROKE, RADIUS, ÖLÇÜ) */}
            <div className="admin-card-elevated" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1.5px solid #e2e8f0', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <h5 style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="material-symbols-outlined" style={{ color: '#c5a059' }}>photo_library</span>
                    Hero Sağ Əsas Media (Şəkil / Video) İdarəetməsi
                  </h5>
                  <p style={{ fontSize: '12px', color: '#64748b', margin: '3px 0 0' }}>
                    Sağ tərəfdəki vizual blokun media formatı, çərçivə stili, stroke ölçüsü, radiusu və ölçülərini tənzimləyin
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, padding: '3px 8px', borderRadius: '4px', background: isVideoMode ? '#eff6ff' : '#fef3c7', color: isVideoMode ? '#1d4ed8' : '#92400e', border: isVideoMode ? '1px solid #bfdbfe' : '1px solid #fde68a' }}>
                    {isVideoMode ? '🎥 Video Rejimi' : '🖼️ Şəkil Rejimi'}
                  </span>
                  {heroStyles.isFrameless && (
                    <span style={{ fontSize: '11px', fontWeight: 700, padding: '3px 8px', borderRadius: '4px', background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1' }}>
                      ✨ Framesiz
                    </span>
                  )}
                </div>
              </div>

              {/* 1. MEDIA NÖVÜ SEÇİMİ */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label className="admin-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#c5a059' }}>perm_media</span>
                  Media Növü (Şəkil və ya Video)
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setCmsHero(p => ({ ...p, mediaType: 'image' }))}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: !isVideoMode ? '2px solid #c5a059' : '1px solid #cbd5e1',
                      background: !isVideoMode ? '#fffdf7' : '#ffffff',
                      color: !isVideoMode ? '#92400e' : '#475569',
                      boxShadow: !isVideoMode ? '0 2px 6px rgba(197,160,89,0.18)' : 'none',
                      transition: 'all 0.15s'
                    }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>image</span>
                    <span>Şəkil (Image)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCmsHero(p => ({ ...p, mediaType: 'video' }))}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: isVideoMode ? '2px solid #2563eb' : '1px solid #cbd5e1',
                      background: isVideoMode ? '#eff6ff' : '#ffffff',
                      color: isVideoMode ? '#1e40af' : '#475569',
                      boxShadow: isVideoMode ? '0 2px 6px rgba(37,99,235,0.18)' : 'none',
                      transition: 'all 0.15s'
                    }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>videocam</span>
                    <span>Video (YouTube / MP4 / Vimeo)</span>
                  </button>
                </div>
              </div>

              {/* MEDIA MƏNBƏYİ: ŞƏKİL VƏ YA VİDEO */}
              {!isVideoMode ? (
                /* ŞƏKİL SAHƏSİ */
                <div style={{ background: '#fdfbf7', padding: '14px', borderRadius: '8px', border: '1px solid #f1ece1' }}>
                  <ImageField
                    label="Hero Sağ Əsas Şəkil URL və ya Fayl"
                    value={cmsHero.image}
                    onChange={v => setCmsHero(p => ({ ...p, image: v }))}
                  />
                  <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => setCmsHero(p => ({ ...p, image: "/images/hero-main.jpg" }))}
                      className="admin-btn-secondary"
                      style={{ fontSize: '11px', padding: '4px 10px' }}
                    >
                      Klassik Monodoxia Şəkli (Defolt)
                    </button>
                  </div>
                </div>
              ) : (
                /* VİDEO SAHƏSİ */
                <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div>
                    <label className="admin-label" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span>Video URL və ya Video Fayl Yüklə</span>
                      <span style={{ fontSize: '10px', color: '#64748b' }}>YouTube, Vimeo və ya birbaşa .mp4/.webm</span>
                    </label>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                      <input
                        type="text"
                        placeholder="https://www.youtube.com/watch?v=... və ya video.mp4"
                        value={cmsHero.videoUrl || ''}
                        onChange={e => setCmsHero(p => ({ ...p, videoUrl: e.target.value, mediaType: 'video' }))}
                        className="admin-input"
                        style={{ flex: 1 }}
                      />
                      <label className="admin-btn-secondary" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#2563eb' }}>video_file</span>
                        <span>Fayl Yüklə</span>
                        <input type="file" accept="video/mp4,video/webm,video/ogg,video/quicktime" style={{ display: 'none' }} onChange={handleHeroVideoUpload} />
                      </label>
                      {cmsHero.videoUrl && (
                        <button
                          type="button"
                          onClick={() => setCmsHero(p => ({ ...p, videoUrl: '' }))}
                          className="admin-btn-danger"
                          style={{ padding: '6px 10px', fontSize: '11px' }}
                        >
                          Sil
                        </button>
                      )}
                    </div>
                  </div>

                  {/* TEZ NÜMUNƏ DÜYMƏLƏRİ */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>Sürətli sınaq üçün:</span>
                    <button
                      type="button"
                      onClick={() => {
                        setCmsHero(p => ({ ...p, videoUrl: 'https://www.youtube.com/watch?v=inpok4MKVLM', mediaType: 'video' }));
                        showToast('YouTube video linki seçildi', 'info');
                      }}
                      className="admin-btn-secondary"
                      style={{ fontSize: '11px', padding: '3px 8px' }}
                    >
                      ▶️ YouTube Dərs Videosu
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCmsHero(p => ({ ...p, videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-waves-in-the-water-1164-large.mp4', mediaType: 'video' }));
                        showToast('Sakitləşdirici MP4 video seçildi', 'info');
                      }}
                      className="admin-btn-secondary"
                      style={{ fontSize: '11px', padding: '3px 8px' }}
                    >
                      🌊 Sakitləşdirici Dalğalar (MP4)
                    </button>
                  </div>

                  {/* VİDEO POSTER ŞƏKLİ */}
                  <div style={{ borderTop: '1px dashed #cbd5e1', paddingTop: '10px' }}>
                    <ImageField
                      label="Video Örtük Şəkli (Poster / Thumbnail - opsional)"
                      value={cmsHero.videoPoster || ''}
                      onChange={v => setCmsHero(p => ({ ...p, videoPoster: v }))}
                    />
                  </div>

                  {/* VİDEO PARAMETRLƏRİ */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '8px', paddingTop: '6px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={cmsHero.videoAutoplay !== false}
                        onChange={e => setCmsHero(p => ({ ...p, videoAutoplay: e.target.checked }))}
                      />
                      <span>Avtomatik Oxut (Autoplay)</span>
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={cmsHero.videoMuted !== false}
                        onChange={e => setCmsHero(p => ({ ...p, videoMuted: e.target.checked }))}
                      />
                      <span>Səssiz (Muted)</span>
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={cmsHero.videoLoop !== false}
                        onChange={e => setCmsHero(p => ({ ...p, videoLoop: e.target.checked }))}
                      />
                      <span>Təkrarla (Loop)</span>
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={cmsHero.videoControls === true}
                        onChange={e => setCmsHero(p => ({ ...p, videoControls: e.target.checked }))}
                      />
                      <span>Pleyer Düymələri (Controls)</span>
                    </label>
                  </div>
                </div>
              )}

              {/* 2. FRAME STİLİ VƏ FRAMESİZ REJİMİ */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                  <label className="admin-label" style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: 0 }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#c5a059' }}>filter_frames</span>
                    Frame Stili (Çərçivə Forması)
                  </label>
                  {/* FRAMESİZ TOGGLE SWITCH */}
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    background: heroStyles.isFrameless ? '#fef3c7' : '#f1f5f9',
                    border: heroStyles.isFrameless ? '1.5px solid #d4af37' : '1px solid #cbd5e1',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: heroStyles.isFrameless ? '#92400e' : '#475569'
                  }}>
                    <input
                      type="checkbox"
                      checked={heroStyles.isFrameless}
                      onChange={e => {
                        const val = e.target.checked;
                        setCmsHero(p => ({
                          ...p,
                          isFrameless: val,
                          frameStyle: val ? 'none' : (p.frameStyle === 'none' ? 'arch' : (p.frameStyle || 'arch'))
                        }));
                      }}
                      style={{ cursor: 'pointer' }}
                    />
                    <span>Framesiz Rejim (Çərçivə lövhəsiz)</span>
                  </label>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px' }}>
                  {framePresets.map(fp => {
                    const isSelected = (!heroStyles.isFrameless && (cmsHero.frameStyle || 'arch') === fp.id) || (heroStyles.isFrameless && fp.id === 'none');
                    return (
                      <button
                        key={fp.id}
                        type="button"
                        onClick={() => {
                          if (fp.id === 'none') {
                            setCmsHero(p => ({ ...p, isFrameless: true, frameStyle: 'none' }));
                          } else {
                            setCmsHero(p => ({
                              ...p,
                              isFrameless: false,
                              frameStyle: fp.id,
                              borderRadius: fp.id === 'arch' ? 'arch' : (fp.id === 'rectangle' ? 'none' : (fp.id === 'pill' ? 'full' : (fp.id === 'circle' ? 'full' : (p.borderRadius || 'arch'))))
                            }));
                          }
                        }}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'flex-start',
                          padding: '10px 12px',
                          borderRadius: '8px',
                          textAlign: 'left',
                          cursor: 'pointer',
                          border: isSelected ? '2px solid #c5a059' : '1px solid #e2e8f0',
                          background: isSelected ? '#fffdf7' : '#ffffff',
                          color: isSelected ? '#0f172a' : '#475569',
                          boxShadow: isSelected ? '0 2px 6px rgba(197,160,89,0.15)' : 'none',
                          transition: 'all 0.15s'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '12px', color: isSelected ? '#92400e' : '#1e293b' }}>
                          <span className="material-symbols-outlined" style={{ fontSize: '16px', color: isSelected ? '#c5a059' : '#64748b' }}>{fp.icon}</span>
                          <span>{fp.label}</span>
                        </div>
                        <span style={{ fontSize: '10px', color: '#64748b', marginTop: '3px' }}>{fp.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. STROKE ÖLÇÜSÜ (QALINLIĞI) VƏ RƏNGİ */}
              <div style={{ background: '#fafaf9', padding: '12px 14px', borderRadius: '8px', border: '1px solid #e7e5e4', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                  <label className="admin-label" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#c5a059' }}>border_style</span>
                    Stroke Ölçüsü (Qalınlığı): <strong>{cmsHero.strokeWidth !== undefined ? cmsHero.strokeWidth : 1}px</strong>
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {strokeWidthOptions.map(sw => (
                      <button
                        key={sw.val}
                        type="button"
                        onClick={() => setCmsHero(p => ({ ...p, strokeWidth: sw.val }))}
                        style={{
                          padding: '4px 8px',
                          borderRadius: '4px',
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          border: (cmsHero.strokeWidth !== undefined ? cmsHero.strokeWidth : 1) === sw.val ? '1.5px solid #c5a059' : '1px solid #cbd5e1',
                          background: (cmsHero.strokeWidth !== undefined ? cmsHero.strokeWidth : 1) === sw.val ? '#fffbeb' : '#ffffff',
                          color: (cmsHero.strokeWidth !== undefined ? cmsHero.strokeWidth : 1) === sw.val ? '#92400e' : '#475569'
                        }}
                      >
                        {sw.val}px
                      </button>
                    ))}
                  </div>
                </div>

                {/* STROKE RƏNGİ */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '11px', fontWeight: 600, color: '#475569' }}>Stroke Rəngi:</span>
                  {strokeColorOptions.map(sc => (
                    <button
                      key={sc.val}
                      type="button"
                      onClick={() => setCmsHero(p => ({ ...p, strokeColor: sc.val }))}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        border: (cmsHero.strokeColor || 'rgba(197, 160, 89, 0.4)') === sc.val ? '1.5px solid #0f172a' : '1px solid #cbd5e1',
                        background: '#ffffff',
                        color: '#334155'
                      }}
                    >
                      <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: sc.val === 'transparent' ? '#ffffff' : sc.val, border: '1px solid #94a3b8', display: 'inline-block' }} />
                      <span>{sc.label}</span>
                    </button>
                  ))}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginLeft: 'auto' }}>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>Özəl Rəng:</span>
                    <input
                      type="color"
                      value={cmsHero.strokeColor?.startsWith('#') ? cmsHero.strokeColor : '#c5a059'}
                      onChange={e => setCmsHero(p => ({ ...p, strokeColor: e.target.value }))}
                      style={{ width: '28px', height: '28px', padding: 0, border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                    />
                  </div>
                </div>
              </div>

              {/* 4. BORDER RADIUS VƏ ÖLÇÜLƏR (EN & NİSBƏT) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
                {/* BORDER RADIUS */}
                <div style={{ background: '#ffffff', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label className="admin-label" style={{ margin: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#c5a059' }}>rounded_corner</span>
                      Border Radius (Künc Yuvarlaqlığı)
                    </span>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#92400e' }}>
                      {cmsHero.borderRadius === 'custom' ? `${cmsHero.customBorderRadius || 24}px` : (cmsHero.borderRadius || 'arch')}
                    </span>
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))', gap: '6px' }}>
                    {radiusOptions.map(ro => {
                      const isSel = (cmsHero.borderRadius || 'arch') === ro.id;
                      return (
                        <button
                          key={ro.id}
                          type="button"
                          onClick={() => setCmsHero(p => ({ ...p, borderRadius: ro.id }))}
                          style={{
                            padding: '5px 8px',
                            borderRadius: '4px',
                            fontSize: '11px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            border: isSel ? '1.5px solid #c5a059' : '1px solid #cbd5e1',
                            background: isSel ? '#fffbeb' : '#ffffff',
                            color: isSel ? '#92400e' : '#475569'
                          }}
                        >
                          {ro.label}
                        </button>
                      );
                    })}
                  </div>
                  {cmsHero.borderRadius === 'custom' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                      <input
                        type="range"
                        min="0"
                        max="200"
                        value={cmsHero.customBorderRadius !== undefined ? cmsHero.customBorderRadius : 24}
                        onChange={e => setCmsHero(p => ({ ...p, customBorderRadius: Number(e.target.value) }))}
                        style={{ flex: 1, cursor: 'pointer' }}
                      />
                      <span style={{ fontSize: '12px', fontWeight: 700, minWidth: '45px', textAlign: 'right' }}>
                        {cmsHero.customBorderRadius !== undefined ? cmsHero.customBorderRadius : 24}px
                      </span>
                    </div>
                  )}
                </div>

                {/* ŞƏKİL / MEDIA ÖLÇÜSÜ */}
                <div style={{ background: '#ffffff', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label className="admin-label" style={{ margin: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#c5a059' }}>aspect_ratio</span>
                      Şəkil / Media Ölçüsü (En & Nisbət)
                    </span>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#92400e' }}>
                      {cmsHero.mediaWidth || 'md'} · {cmsHero.aspectRatio || '4/5'}
                    </span>
                  </label>

                  {/* EN SEÇİMLƏRİ */}
                  <div>
                    <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Maksimal En:</span>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))', gap: '4px' }}>
                      {widthOptions.map(wo => {
                        const isSel = (cmsHero.mediaWidth || 'md') === wo.id;
                        return (
                          <button
                            key={wo.id}
                            type="button"
                            onClick={() => setCmsHero(p => ({ ...p, mediaWidth: wo.id }))}
                            style={{
                              padding: '4px 6px',
                              borderRadius: '4px',
                              fontSize: '10px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              border: isSel ? '1.5px solid #c5a059' : '1px solid #cbd5e1',
                              background: isSel ? '#fffbeb' : '#ffffff',
                              color: isSel ? '#92400e' : '#475569'
                            }}
                          >
                            {wo.label}
                          </button>
                        );
                      })}
                    </div>
                    {cmsHero.mediaWidth === 'custom' && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                        <input
                          type="range"
                          min="260"
                          max="700"
                          value={cmsHero.customMediaWidth || 448}
                          onChange={e => setCmsHero(p => ({ ...p, customMediaWidth: Number(e.target.value) }))}
                          style={{ flex: 1, cursor: 'pointer' }}
                        />
                        <span style={{ fontSize: '11px', fontWeight: 700, minWidth: '45px', textAlign: 'right' }}>
                          {cmsHero.customMediaWidth || 448}px
                        </span>
                      </div>
                    )}
                  </div>

                  {/* NİSBƏT SEÇİMLƏRİ */}
                  <div>
                    <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Nisbət (Aspect Ratio):</span>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(70px, 1fr))', gap: '4px' }}>
                      {aspectOptions.map(ao => {
                        const isSel = (cmsHero.aspectRatio || '4/5') === ao.id;
                        return (
                          <button
                            key={ao.id}
                            type="button"
                            onClick={() => setCmsHero(p => ({ ...p, aspectRatio: ao.id }))}
                            style={{
                              padding: '4px 6px',
                              borderRadius: '4px',
                              fontSize: '10px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              border: isSel ? '1.5px solid #c5a059' : '1px solid #cbd5e1',
                              background: isSel ? '#fffbeb' : '#ffffff',
                              color: isSel ? '#92400e' : '#475569'
                            }}
                          >
                            {ao.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* 5. ŞƏKİL ÜZƏRİNDƏKİ SİTAT (QUOTE) VƏ ARXA PARILTI */}
              <div style={{ background: '#fdfcf7', padding: '12px', borderRadius: '8px', border: '1px solid #f1ece1', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 700, color: '#334155', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={cmsHero.showQuote !== false}
                      onChange={e => setCmsHero(p => ({ ...p, showQuote: e.target.checked }))}
                    />
                    <span>Şəkil / Video Üzərində Sitat Qutusunu Göstər</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 700, color: '#334155', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={cmsHero.showGlow !== false}
                      onChange={e => setCmsHero(p => ({ ...p, showGlow: e.target.checked }))}
                    />
                    <span>Arxa Fon Parıltısını (Glow) Aktiv Et</span>
                  </label>
                </div>

                {cmsHero.showQuote !== false && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                    <Field label="Şəkil Üzərində Sitat" block={cmsHero} setBlock={setCmsHero} fieldKey="quote" />
                    <Field label="Sitat Alt Yazısı" block={cmsHero} setBlock={setCmsHero} fieldKey="quoteSub" />
                  </div>
                )}
              </div>

              {/* MEDIA ÜZƏRİNDƏKİ ÜZƏN STATUS NİŞANI (FLOATING BADGE) */}
              <div style={{ background: '#0f172a', padding: '14px', borderRadius: '8px', border: '1px solid #1e293b', display: 'flex', flexDirection: 'column', gap: '10px', color: '#f8fafc' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 700, color: '#f8fafc', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={cmsHero.showMediaBadge !== false}
                      onChange={e => setCmsHero(p => ({ ...p, showMediaBadge: e.target.checked }))}
                    />
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '18px', color: '#c5a059' }}>verified</span>
                      Media Üzərindəki Üzən Status Nişanını Göstər
                    </span>
                  </label>
                  <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                    Şəklin yuxarı sol küncündəki tünd qızılı etiket
                  </span>
                </div>

                {cmsHero.showMediaBadge !== false && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', paddingTop: '4px' }}>
                    <Field label="Nişan Mətni" block={cmsHero} setBlock={setCmsHero} fieldKey="mediaBadgeText" placeholder="Beynəlxalq Standart" />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      <label style={{ fontSize: '11px', fontWeight: 600, color: '#94a3b8' }}>Nişan İkonu (Material Icon)</label>
                      <input
                        type="text"
                        className="admin-input"
                        value={cmsHero.mediaBadgeIcon || 'verified'}
                        onChange={e => setCmsHero(p => ({ ...p, mediaBadgeIcon: e.target.value }))}
                        placeholder="verified, stars, workspace_premium"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* 6. CANLI İNTERAKTİV ÖNİZLƏMƏ (LIVE PREVIEW) */}
              <div style={{
                background: '#ffffff',
                border: '1.5px solid #e2e8f0',
                borderRadius: '10px',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '18px', color: '#c5a059' }}>visibility</span>
                    Canlı Önizləmə (Real-time Preview)
                  </span>
                  <span style={{ fontSize: '11px', color: '#64748b' }}>
                    Seçilmiş stil: <strong>{heroStyles.frameStyle}</strong> · Stroke: <strong>{heroStyles.strokeWidth}px</strong> · Nisbət: <strong>{heroStyles.aspectRatio}</strong>
                  </span>
                </div>

                <div style={{
                  background: '#f8fafc',
                  border: '1px dashed #cbd5e1',
                  borderRadius: '8px',
                  padding: '24px 16px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  minHeight: '260px',
                  overflow: 'hidden',
                  position: 'relative'
                }}>
                  {/* PREVIEW WRAPPER */}
                  <div style={{
                    position: 'relative',
                    width: '100%',
                    maxWidth: heroStyles.maxWidth === '100%' ? '360px' : `min(340px, ${heroStyles.maxWidth})`
                  }}>
                    {/* HALO GLOW */}
                    {cmsHero.showGlow !== false && (
                      <div style={{
                        position: 'absolute',
                        inset: '-10px',
                        background: 'rgba(197, 160, 89, 0.15)',
                        borderRadius: '9999px',
                        filter: 'blur(20px)',
                        pointerEvents: 'none'
                      }} />
                    )}

                    {/* OUTER CONTAINER */}
                    <div
                      style={{
                        position: 'relative',
                        boxShadow: '0 14px 28px rgba(0,0,0,0.12)',
                        overflow: 'hidden',
                        borderRadius: heroStyles.outerRadius,
                        border: heroStyles.strokeWidth > 0 ? `${heroStyles.strokeWidth}px solid ${heroStyles.strokeColor}` : 'none',
                        background: heroStyles.isFrameless ? 'transparent' : '#ffffff',
                        padding: heroStyles.isFrameless ? '0px' : '8px'
                      }}
                    >
                      {/* FLOATING BADGE PREVIEW */}
                      {cmsHero.showMediaBadge !== false && (
                        <div style={{
                          position: 'absolute',
                          top: '12px',
                          left: '12px',
                          zIndex: 20,
                          background: 'rgba(7, 15, 30, 0.88)',
                          backdropFilter: 'blur(4px)',
                          border: '1px solid rgba(197, 160, 89, 0.5)',
                          padding: '3px 8px',
                          borderRadius: '999px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          color: '#fff',
                          fontSize: '9px',
                          fontWeight: 700,
                          letterSpacing: '0.5px',
                          textTransform: 'uppercase',
                          pointerEvents: 'none'
                        }}>
                          <span className="material-symbols-outlined" style={{ fontSize: '12px', color: '#c5a059' }}>
                            {cmsHero.mediaBadgeIcon || 'verified'}
                          </span>
                          <span>{cmsHero.mediaBadgeText || 'Beynəlxalq Standart'}</span>
                        </div>
                      )}

                      {/* INNER MEDIA CONTAINER */}
                      <div
                        style={{
                          borderRadius: heroStyles.innerRadius,
                          overflow: 'hidden',
                          width: '100%',
                          aspectRatio: heroStyles.aspectRatio === 'auto' ? undefined : heroStyles.aspectRatio,
                          background: '#e2e8f0',
                          position: 'relative'
                        }}
                      >
                        {isVideoMode && cmsHero.videoUrl ? (
                          heroVideo.type === 'youtube' || heroVideo.type === 'vimeo' ? (
                            <iframe
                              src={heroVideo.embedUrl}
                              title="Preview Video"
                              style={{ width: '100%', height: '100%', border: 'none' }}
                            />
                          ) : (
                            <video
                              src={heroVideo.rawUrl || cmsHero.videoUrl}
                              poster={cmsHero.videoPoster || cmsHero.image}
                              autoPlay={cmsHero.videoAutoplay !== false}
                              loop={cmsHero.videoLoop !== false}
                              muted={cmsHero.videoMuted !== false}
                              controls={cmsHero.videoControls === true}
                              playsInline
                              style={{ width: '100%', height: '100%', objectFit: heroStyles.objectFit }}
                            />
                          )
                        ) : (
                          <img
                            src={
                              (cmsHero.image && !cmsHero.image.includes('googleusercontent.com')) ? cmsHero.image : "/images/hero-main.jpg"
                            }
                            alt="Hero Preview"
                            style={{ width: '100%', height: '100%', objectFit: heroStyles.objectFit }}
                          />
                        )}
                      </div>

                      {/* QUOTE OVERLAY PREVIEW */}
                      {cmsHero.showQuote !== false && (
                        <div style={{
                          position: 'absolute',
                          bottom: '12px',
                          left: '12px',
                          right: '12px',
                          background: 'rgba(255, 255, 255, 0.95)',
                          backdropFilter: 'blur(6px)',
                          padding: '8px 10px',
                          borderRadius: '6px',
                          border: '1px solid rgba(197, 160, 89, 0.4)',
                          textAlign: 'center',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                        }}>
                          <div style={{ fontStyle: 'italic', fontSize: '11px', color: '#c5a059', fontWeight: 600 }}>
                            "{cmsHero.quote || 'Daxili səssizlikdə bütün cavablar aşkarlanır.'}"
                          </div>
                          <div style={{ fontSize: '8px', letterSpacing: '1px', textTransform: 'uppercase', color: '#64748b', marginTop: '2px' }}>
                            {cmsHero.quoteSub || 'Monodoxia Fəlsəfəsi'}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* YADDA SAXLA DÜYMƏSİ */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '8px', borderTop: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '12px', color: '#64748b' }}>
                  Dəyişikliklər həm veb saytda canlı görünəcək, həm də yadda saxlanılacaq.
                </span>
                <button
                  type="button"
                  onClick={() => saveBlock('hero', cmsHero)}
                  className="admin-btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 24px', fontSize: '13px' }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>save</span>
                  <span>Hero Tənzimləmələrini Yadda Saxla</span>
                </button>
              </div>
            </div>
          </div>
        );
}
