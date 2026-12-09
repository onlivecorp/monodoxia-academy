import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../i18n/LanguageContext';

export default function AdminSettingsTab({ setActiveTab }) {
  const { platformSettings = {}, updatePlatformSettings, csrfToken, showToast } = useApp();
  const { supportedLangs = [] } = useLanguage();

  const [smtpForm, setSmtpForm] = useState({
    host: 'smtp.titan.email',
    port: 465,
    encryption: 'ssl',
    username: 'info@monodoxia.com',
    password: '',
    from_email: 'info@monodoxia.com',
    from_name: 'Monodoxia Academy',
    verify_required: true,
    has_password: false
  });
  const [smtpSaving, setSmtpSaving] = useState(false);
  const [smtpTesting, setSmtpTesting] = useState(false);
  const [testRecipient, setTestRecipient] = useState('');

  useEffect(() => {
    let mounted = true;
    fetch('/api.php?action=get_smtp_settings', { credentials: 'include' })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (mounted && data?.status === 'success' && data.smtp) {
          setSmtpForm(prev => ({ ...prev, ...data.smtp, password: '' }));
        }
      })
      .catch(() => {});
    return () => { mounted = false; };
  }, []);

  const handleSaveSmtp = async () => {
    setSmtpSaving(true);
    try {
      const token = csrfToken || sessionStorage.getItem('monodoxia_csrf') || '';
      const res = await fetch('/api.php?action=save_smtp_settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'X-CSRF-Token': token } : {})
        },
        credentials: 'include',
        body: JSON.stringify(smtpForm)
      });
      const data = await res.json();
      if (res.ok && data.status === 'success') {
        if (data.smtp) {
          setSmtpForm(prev => ({ ...prev, ...data.smtp, password: '' }));
        }
        showToast(data.message || 'Titan Mail SMTP ayarları yadda saxlandı', 'success');
      } else {
        showToast(data.message || 'SMTP ayarları saxlanıla bilmədi', 'error');
      }
    } catch (e) {
      showToast('Serverlə əlaqə xətası', 'error');
    } finally {
      setSmtpSaving(false);
    }
  };

  const handleTestSmtp = async () => {
    const target = testRecipient.trim() || smtpForm.from_email || 'info@monodoxia.com';
    setSmtpTesting(true);
    try {
      const token = csrfToken || sessionStorage.getItem('monodoxia_csrf') || '';
      const res = await fetch('/api.php?action=test_smtp_email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'X-CSRF-Token': token } : {})
        },
        credentials: 'include',
        body: JSON.stringify({ to: target })
      });
      const data = await res.json();
      if (res.ok && data.status === 'success') {
        showToast(data.message || `Test e-poçtu ${target} ünvanına göndərildi!`, 'success');
      } else {
        showToast(data.message || 'SMTP test göndərişi uğursuz oldu', 'error');
      }
    } catch (e) {
      showToast('Serverlə əlaqə xətası', 'error');
    } finally {
      setSmtpTesting(false);
    }
  };

  const [settingsForm, setSettingsForm] = useState({
    siteTitle: 'Monodoxia Academy',
    subtitle: 'Fərdi İnkişaf və Psixologiya Mərkəzi',
    currency: 'AZN (₼)',
    defaultLang: 'az',
    contactEmail: 'contact@monodoxia.academy',
    contactPhone: '+994 (12) 490 88 00',
    showSafetyBanner: true,
    safetyText: 'Monodoxia Academy təhsil, fərdi inkişaf və kouçinq platformasıdır. Təqdim edilən proqramlar və materiallar tibbi, psixiatrik və ya kliniki diaqnostika və müalicəni əvəz etmir.',
    allowRegistrations: true,
    ...platformSettings
  });

  useEffect(() => {
    if (platformSettings) {
      setSettingsForm(prev => ({ ...prev, ...platformSettings }));
    }
  }, [platformSettings]);

  const handleSubmit = (e) => {
    e.preventDefault();
    updatePlatformSettings(settingsForm);
    showToast('Platforma parametrləri uğurla yadda saxlanıldı', 'success');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h4 className="admin-section-title">Ümumi Platforma Parametrləri</h4>
        <p className="admin-section-subtitle">
          Platformanın rəsmi başlığı, şüarı, əlaqə vasitələri, standart valyuta və etik təhlükəsizlik bildirişini idarə edin
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '780px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
          <div>
            <label className="admin-label">Platformanın Rəsmi Başlığı *</label>
            <input
              type="text"
              required
              value={settingsForm.siteTitle}
              onChange={e => setSettingsForm({ ...settingsForm, siteTitle: e.target.value })}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Alt Şüar / Slogan</label>
            <input
              type="text"
              value={settingsForm.subtitle}
              onChange={e => setSettingsForm({ ...settingsForm, subtitle: e.target.value })}
              className="admin-input"
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
          <div>
            <label className="admin-label">Əlaqə E-poçtu</label>
            <input
              type="email"
              value={settingsForm.contactEmail || ''}
              onChange={e => setSettingsForm({ ...settingsForm, contactEmail: e.target.value })}
              placeholder="contact@monodoxia.academy"
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Əlaqə Nömrəsi</label>
            <input
              type="text"
              value={settingsForm.contactPhone || ''}
              onChange={e => setSettingsForm({ ...settingsForm, contactPhone: e.target.value })}
              placeholder="+994 12 490 88 00"
              className="admin-input"
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
          <div>
            <label className="admin-label">Əsas Valyuta</label>
            <input
              type="text"
              value={settingsForm.currency}
              onChange={e => setSettingsForm({ ...settingsForm, currency: e.target.value })}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Standart Sistem Dili</label>
            <select
              value={settingsForm.defaultLang}
              onChange={e => setSettingsForm({ ...settingsForm, defaultLang: e.target.value })}
              className="admin-select"
            >
              {(supportedLangs || []).map(l => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.name} ({l.code.toUpperCase()})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Allow Registrations Toggle */}
        <div className="admin-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>Yeni Tələbə Qeydiyyatı Qəbulu</div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
              Deaktiv edildikdə saytda yeni istifadəçi qeydiyyatları müvəqqəti dayandırılır
            </div>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={settingsForm.allowRegistrations !== false}
              onChange={e => setSettingsForm({ ...settingsForm, allowRegistrations: e.target.checked })}
              style={{ accentColor: '#c5a059', width: '16px', height: '16px' }}
            />
            <span style={{ fontSize: '11px', color: settingsForm.allowRegistrations !== false ? '#15803d' : '#dc2626', fontWeight: 700 }}>
              {settingsForm.allowRegistrations !== false ? 'AÇIQ' : 'BAĞLI'}
            </span>
          </label>
        </div>

        {/* Safety Banner */}
        <div className="admin-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px', color: '#b45309' }}>verified_user</span>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#0f172a' }}>Psixoloji Qeyri-Klinik Etik Bildiriş Paneli</span>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={Boolean(settingsForm.showSafetyBanner)}
                onChange={e => setSettingsForm({ ...settingsForm, showSafetyBanner: e.target.checked })}
                style={{ accentColor: '#c5a059', width: '16px', height: '16px' }}
              />
              <span style={{ fontSize: '11px', color: settingsForm.showSafetyBanner ? '#15803d' : '#dc2626', fontWeight: 700 }}>
                {settingsForm.showSafetyBanner ? 'AKTİV' : 'DEAKTİV'}
              </span>
            </label>
          </div>
          <label className="admin-label">Bildiriş Mətni</label>
          <textarea
            rows={3}
            value={settingsForm.safetyText}
            onChange={e => setSettingsForm({ ...settingsForm, safetyText: e.target.value })}
            className="admin-input"
            style={{ resize: 'vertical', minHeight: '70px' }}
          />
        </div>

        {/* Quick link to Page Slugs / URLs */}
        {setActiveTab && (
          <div className="admin-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#fcfdfa', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '34px',
                height: '34px',
                borderRadius: '8px',
                background: 'rgba(197,160,89,0.12)',
                border: '1px solid rgba(197,160,89,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#c5a059'
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>link</span>
              </div>
              <div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a' }}>Səhifələrin Fərdi URL Linkləri (Routinq)</div>
                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                  Hər bir səhifə üçün xüsusi URL linkini (məs: /kurslar, /about, /klub) Səhifələr İdarəetməsi tabından tənzimləyin.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('pages')}
              className="admin-btn-secondary"
              style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '15px', color: '#c5a059' }}>auto_stories</span>
              <span>Linkləri Ayarla</span>
            </button>
          </div>
        )}

        {/* Quick link to Maintenance Mode */}
        {setActiveTab && (
          <div className="admin-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#fdfcf7', border: '1px solid #f1ece1' }}>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a' }}>Texniki Qulluq Ekranı & Gözləmə Rejimi</div>
              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                Saytı qeyri-inzibatçı ziyarətçilər üçün bağlayıb xüsusi "Tezliklə" ekranı aktivləşdirmək üçün:
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('maintenance')}
              className="admin-btn-secondary"
              style={{ fontSize: '11px' }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '15px', color: '#b45309' }}>construction</span>
              <span>Rejimi Tənzimlə</span>
            </button>
          </div>
        )}

        <div>
          <button type="submit" className="admin-btn-primary">
            <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>save</span>
            <span>Dəyişiklikləri Yadda Saxla</span>
          </button>
        </div>
      </form>

      {/* Hostinger Titan Mail (SMTP) & Account Confirmation Card */}
      <div className="admin-card" style={{ maxWidth: '780px', border: '1px solid rgba(197,160,89,0.45)', background: '#fffdf9', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', borderBottom: '1px solid #f1ece1', paddingBottom: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#071326', color: '#e5c57d', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>mark_email_read</span>
            </div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>Hostinger Titan Mail (SMTP) & Hesab Təsdiqi</div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>Yeni qeydiyyatdan keçən istifadəçilərə <strong>info@monodoxia.com</strong> üzərindən təsdiq linki göndər</div>
            </div>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={Boolean(smtpForm.verify_required)}
              onChange={e => setSmtpForm({ ...smtpForm, verify_required: e.target.checked })}
              style={{ accentColor: '#c5a059', width: '16px', height: '16px' }}
            />
            <span style={{ fontSize: '11px', fontWeight: 700, color: smtpForm.verify_required ? '#15803d' : '#64748b' }}>
              {smtpForm.verify_required ? 'TƏSDİQ AKTİV' : 'TƏSDİQ PASSİV'}
            </span>
          </label>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
          <div>
            <label className="admin-label">SMTP Server (Titan)</label>
            <input
              type="text"
              value={smtpForm.host}
              onChange={e => setSmtpForm({ ...smtpForm, host: e.target.value })}
              placeholder="smtp.titan.email"
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Port</label>
            <input
              type="number"
              value={smtpForm.port}
              onChange={e => setSmtpForm({ ...smtpForm, port: Number(e.target.value) || 465 })}
              placeholder="465"
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Şifrələmə</label>
            <select
              value={smtpForm.encryption}
              onChange={e => setSmtpForm({ ...smtpForm, encryption: e.target.value })}
              className="admin-select"
            >
              <option value="ssl">SSL/TLS (465 - Tövsiyə)</option>
              <option value="tls">STARTTLS (587)</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
          <div>
            <label className="admin-label">Titan E-poçt Ünvanı (İstifadəçi Adı)</label>
            <input
              type="email"
              value={smtpForm.username}
              onChange={e => setSmtpForm({ ...smtpForm, username: e.target.value, from_email: e.target.value })}
              placeholder="info@monodoxia.com"
              className="admin-input"
            />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
              <label className="admin-label" style={{ margin: 0 }}>Titan E-poçt Şifrəsi</label>
              {smtpForm.has_password && (
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#15803d', background: '#dcfce7', padding: '2px 7px', borderRadius: '999px' }}>
                  Şifrə təyin edilib ✓
                </span>
              )}
            </div>
            <input
              type="password"
              value={smtpForm.password}
              onChange={e => setSmtpForm({ ...smtpForm, password: e.target.value })}
              placeholder={smtpForm.has_password ? 'Dəyişmək üçün yeni şifrə yazın...' : 'info@monodoxia.com şifrəsini yazın'}
              className="admin-input"
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
          <div>
            <label className="admin-label">Göndərən Adı (From Name)</label>
            <input
              type="text"
              value={smtpForm.from_name}
              onChange={e => setSmtpForm({ ...smtpForm, from_name: e.target.value })}
              placeholder="Monodoxia Academy"
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Test E-poçtu Göndər (Ünvan)</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="email"
                value={testRecipient}
                onChange={e => setTestRecipient(e.target.value)}
                placeholder="test@monodoxia.com"
                className="admin-input"
                style={{ flex: 1 }}
              />
              <button
                type="button"
                disabled={smtpTesting}
                onClick={handleTestSmtp}
                className="admin-btn-secondary"
                style={{ whiteSpace: 'nowrap', fontSize: '11px' }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '15px', color: '#b45309' }}>send</span>
                <span>{smtpTesting ? 'Göndərilir...' : 'Test Göndər'}</span>
              </button>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', paddingTop: '6px' }}>
          <span style={{ fontSize: '11px', color: '#64748b' }}>
            Qeyd: Şifrə yalnız serverdə təhlükəsiz saxlanılır və brauzerə geri göndərilmir.
          </span>
          <button
            type="button"
            disabled={smtpSaving}
            onClick={handleSaveSmtp}
            className="admin-btn-primary"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>save</span>
            <span>{smtpSaving ? 'Yadda saxlanılır...' : 'Titan SMTP Ayarlarını Yadda Saxla'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
