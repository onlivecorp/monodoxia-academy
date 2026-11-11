import React, { useState, useEffect } from 'react';
import { useApp } from '../../../../context/AppContext';

export default function AnalyticsModule() {
  const { platformSettings, showToast, csrfToken, refreshAllData } = useApp();

  const [settings, setSettings] = useState({
    gsc_verification_code: '',
    ga4_measurement_id: '',
    bing_verification_code: '',
    facebook_pixel_id: '',
    yandex_verification_code: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (platformSettings) {
      setSettings({
        gsc_verification_code: platformSettings.gsc_verification_code || platformSettings.googleSiteVerification || '',
        ga4_measurement_id: platformSettings.ga4_measurement_id || platformSettings.googleAnalyticsId || '',
        bing_verification_code: platformSettings.bing_verification_code || '',
        facebook_pixel_id: platformSettings.facebook_pixel_id || '',
        yandex_verification_code: platformSettings.yandex_verification_code || ''
      });
    }
  }, [platformSettings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await fetch('/api.php?action=save_settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken || ''
        },
        credentials: 'include',
        body: JSON.stringify(settings)
      });
      const data = await res.json();
      if (data.status === 'success') {
        showToast('Analitika və Doğrulama kodları uğurla saxlanıldı!', 'success');
        if (refreshAllData) refreshAllData();
      } else {
        showToast(data.message || 'Xəta baş verdi', 'error');
      }
    } catch (e) {
      showToast('Bağlantı xətası baş verdi', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-surface rounded-xl border border-outline-variant p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary">analytics</span>
            <span>Axtarış Motorları Doğrulaması və Analitika İnteqrasiyası</span>
          </h2>
          <p className="text-xs text-on-surface-variant mt-1">
            Google Search Console, Google Analytics 4 və Meta Pixel identifikatorlarını daxil edin. Kodlar avtomatik səhifəyə yerləşdiriləcək.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-surface rounded-xl border border-outline-variant p-4 sm:p-6 shadow-xs space-y-4">
        {/* GSC */}
        <div>
          <label className="text-xs font-semibold text-primary mb-1 block">
            Google Search Console Təsdiq Kodu (google-site-verification)
          </label>
          <input
            type="text"
            value={settings.gsc_verification_code}
            onChange={(e) => setSettings({ ...settings, gsc_verification_code: e.target.value })}
            placeholder='Məs: "abc123xyz_token_buraya" və ya tam meta teq'
            className="w-full px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm text-primary font-mono focus:border-secondary outline-none"
          />
          <span className="text-[11px] text-on-surface-variant mt-1 block">
            Search Console-da "HTML tag" seçərək `content="..."` hissəsindəki kodu bura yazın.
          </span>
        </div>

        {/* GA4 */}
        <div>
          <label className="text-xs font-semibold text-primary mb-1 block">
            Google Analytics 4 Measurement ID (GA4)
          </label>
          <input
            type="text"
            value={settings.ga4_measurement_id}
            onChange={(e) => setSettings({ ...settings, ga4_measurement_id: e.target.value })}
            placeholder="G-XXXXXXXXXX"
            className="w-full px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm text-primary font-mono focus:border-secondary outline-none"
          />
          <span className="text-[11px] text-on-surface-variant mt-1 block">
            İstifadəçi ziyarətləri, baxılan səhifələr və konversiyaların izlənilməsi üçün GA4 İD-si.
          </span>
        </div>

        {/* Facebook Pixel */}
        <div>
          <label className="text-xs font-semibold text-primary mb-1 block">
            Meta / Facebook Pixel ID
          </label>
          <input
            type="text"
            value={settings.facebook_pixel_id}
            onChange={(e) => setSettings({ ...settings, facebook_pixel_id: e.target.value })}
            placeholder="123456789012345"
            className="w-full px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm text-primary font-mono focus:border-secondary outline-none"
          />
        </div>

        {/* Bing */}
        <div>
          <label className="text-xs font-semibold text-primary mb-1 block">
            Bing Webmaster Verification Code
          </label>
          <input
            type="text"
            value={settings.bing_verification_code}
            onChange={(e) => setSettings({ ...settings, bing_verification_code: e.target.value })}
            placeholder="Bing doğrulama meta kodu..."
            className="w-full px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm text-primary font-mono focus:border-secondary outline-none"
          />
        </div>

        <div className="pt-4 flex items-center justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-lg bg-secondary text-white font-semibold text-sm hover:bg-secondary/90 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60 shadow-xs"
          >
            <span className="material-symbols-outlined text-[18px]">save</span>
            <span>{loading ? 'Yadda saxlanılır...' : 'İnteqrasiya Parametrlərini Yadda Saxla'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
