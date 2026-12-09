import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../i18n/LanguageContext';

const VERIFY_UI = {
  az: {
    pendingTitle: 'E-poçtunuzu Təsdiqləyin',
    pendingDesc: 'Qeydiyyatı tamamlamaq üçün aşağıdakı ünvana təsdiq linki göndərildi:',
    pendingHint: 'Gələn qutunuzu (və Spam / Promotion bölməsini) yoxlayın. Link 24 saat ərzində etibarlıdır.',
    resendBtn: 'Təsdiq linkini yenidən göndər',
    resending: 'Göndərilir...',
    backToLogin: 'Giriş ekranına qayıt',
    unverifiedAlert: 'Hesabınız hələ təsdiqlənməyib. Zəhmət olmasa e-poçtunuzdakı təsdiq linkinə klikləyin.'
  },
  en: {
    pendingTitle: 'Verify Your Email',
    pendingDesc: 'A confirmation link has been sent to activate your account:',
    pendingHint: 'Please check your inbox (and spam folder). The link is valid for 24 hours.',
    resendBtn: 'Resend Verification Link',
    resending: 'Sending...',
    backToLogin: 'Back to Sign In',
    unverifiedAlert: 'Your account is not verified yet. Please click the verification link sent to your email.'
  },
  tr: {
    pendingTitle: 'E-postanızı Doğrulayın',
    pendingDesc: 'Hesabınızı aktifleştirmek için aşağıdaki adrese doğrulama bağlantısı gönderildi:',
    pendingHint: 'Gelen kutunuzu (ve spam klasörünü) kontrol edin. Bağlantı 24 saat geçerlidir.',
    resendBtn: 'Doğrulama Linkini Tekrar Gönder',
    resending: 'Gönderiliyor...',
    backToLogin: 'Giriş Ekranına Dön',
    unverifiedAlert: 'Hesabınız henüz doğrulanmadı. Lütfen e-postanıza gönderilen doğrulama linkine tıklayın.'
  },
  ru: {
    pendingTitle: 'Подтвердите Email',
    pendingDesc: 'Ссылка для активации аккаунта отправлена на адрес:',
    pendingHint: 'Проверьте входящие сообщения (и папку Спам). Ссылка действительна 24 часа.',
    resendBtn: 'Отправить ссылку повторно',
    resending: 'Отправка...',
    backToLogin: 'Вернуться ко входу',
    unverifiedAlert: 'Ваш аккаунт еще не подтвержден. Нажмите на ссылку подтверждения в письме.'
  }
};

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, authModalTab, setAuthModalTab, login, register, resendVerificationEmail } = useApp();
  const { t, currentLang } = useLanguage();
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState('');
  const [unverifiedLoginEmail, setUnverifiedLoginEmail] = useState('');
  const [isResending, setIsResending] = useState(false);

  const [regFirstName, setRegFirstName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regBirthDate, setRegBirthDate] = useState('');
  const [regCity, setRegCity] = useState('');
  const [regCountry, setRegCountry] = useState('Azərbaycan');

  if (!authModalOpen) return null;

  const vCopy = VERIFY_UI[currentLang] || VERIFY_UI.az;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setUnverifiedLoginEmail('');
    try {
      const res = await login(loginEmail, loginPassword);
      if (res && !res.success && res.code === 'email_not_verified') {
        setUnverifiedLoginEmail(res.email || loginEmail);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const res = await register({
        firstName: regFirstName,
        lastName: regLastName,
        email: regEmail,
        password: regPassword,
        birthDate: regBirthDate,
        city: regCity,
        country: regCountry,
        lang: currentLang
      });
      if (res?.pendingVerification) {
        setPendingVerifyEmail(res.email || regEmail);
      } else if (res && !res.success && res.code === 'email_not_verified') {
        setPendingVerifyEmail(res.email || regEmail);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async (targetEmail) => {
    if (!targetEmail || isResending || !resendVerificationEmail) return;
    setIsResending(true);
    try {
      await resendVerificationEmail(targetEmail, currentLang);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
      <div className="bg-surface-bright rounded-lg border border-outline-variant shadow-2xl max-w-md w-full overflow-hidden relative">
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-4 right-4 text-outline hover:text-primary transition-colors"
          title={t('common_close')}
        >
          <span className="material-symbols-outlined text-[22px]">close</span>
        </button>

        <div className="pt-6 pb-1 px-6 flex items-center justify-center">
          <img src="/header_logo.svg" alt="Monodoxia Academy" className="h-10 w-auto object-contain" />
        </div>

        <div className="flex border-b border-outline-variant/60 pt-3 px-6 gap-6">
          <button
            onClick={() => {
              setPendingVerifyEmail('');
              setUnverifiedLoginEmail('');
              setAuthModalTab('login');
            }}
            className={`pb-3 text-sm font-semibold transition-all ${
              authModalTab === 'login'
                ? 'border-b-2 border-secondary text-primary'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            {t('auth_login_tab')}
          </button>
          <button
            onClick={() => {
              setPendingVerifyEmail('');
              setUnverifiedLoginEmail('');
              setAuthModalTab('register');
            }}
            className={`pb-3 text-sm font-semibold transition-all ${
              authModalTab === 'register'
                ? 'border-b-2 border-secondary text-primary'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            {t('auth_register_tab')}
          </button>
        </div>

        <div className="p-6">
          {pendingVerifyEmail ? (
            <div className="text-center space-y-4 py-2">
              <div className="w-14 h-14 rounded-2xl bg-[#fbf9f5] border border-[#c5a059]/40 text-[#775a19] flex items-center justify-center mx-auto">
                <span className="material-symbols-outlined text-[30px]">mark_email_read</span>
              </div>
              <h3 className="font-serif text-xl font-bold text-[#071326]">{vCopy.pendingTitle}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {vCopy.pendingDesc}
                <span className="block font-semibold text-[#071326] mt-1">{pendingVerifyEmail}</span>
              </p>
              <p className="text-xs text-slate-500 bg-[#fbf9f5] border border-[#e2d9c8] rounded-lg p-3 leading-relaxed">
                {vCopy.pendingHint}
              </p>
              <div className="flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={isResending}
                  onClick={() => handleResend(pendingVerifyEmail)}
                  className="w-full py-2.5 bg-secondary text-surface-bright hover:bg-secondary-container hover:text-on-secondary-fixed rounded text-sm font-semibold tracking-wide transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {isResending ? vCopy.resending : vCopy.resendBtn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPendingVerifyEmail('');
                    setAuthModalTab('login');
                  }}
                  className="w-full py-2 text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  {vCopy.backToLogin}
                </button>
              </div>
            </div>
          ) : authModalTab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {unverifiedLoginEmail && (
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
                  <p className="leading-relaxed font-medium">{vCopy.unverifiedAlert}</p>
                  <button
                    type="button"
                    disabled={isResending}
                    onClick={() => handleResend(unverifiedLoginEmail)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-amber-700 text-white font-semibold hover:bg-amber-800 transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px]">send</span>
                    <span>{isResending ? vCopy.resending : vCopy.resendBtn}</span>
                  </button>
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-primary mb-1">{t('auth_email')}</label>
                <input
                  required
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder={t('auth_email_placeholder')}
                  className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded text-sm text-primary focus:border-secondary focus:ring-1 focus:ring-secondary"
                />
              </div>
              <div className="mt-3">
                <label className="block text-xs font-semibold text-primary mb-1">{t('auth_password')}</label>
                <input
                  required
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded text-sm text-primary focus:border-secondary focus:ring-1 focus:ring-secondary"
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-5 py-2.5 bg-primary-container text-on-primary hover:bg-[#112240] rounded text-sm font-semibold tracking-wide transition-colors disabled:opacity-60 cursor-pointer"
              >
                {t('auth_login_btn')}
              </button>
              <div className="pt-2 text-center text-xs text-outline">
                {t('auth_demo_admin')} <span className="text-secondary font-mono">admin@monodoxia.academy</span> / <span className="text-secondary font-mono">admin123</span>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-primary mb-1">{t('auth_first_name')}</label>
                  <input
                    required
                    type="text"
                    value={regFirstName}
                    onChange={(e) => setRegFirstName(e.target.value)}
                    placeholder={t('auth_first_name_placeholder')}
                    className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded text-sm text-primary focus:border-secondary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-primary mb-1">{t('auth_last_name')}</label>
                  <input
                    required
                    type="text"
                    value={regLastName}
                    onChange={(e) => setRegLastName(e.target.value)}
                    placeholder={t('auth_last_name_placeholder')}
                    className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded text-sm text-primary focus:border-secondary"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-primary mb-1">{t('auth_email')}</label>
                <input
                  required
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder={t('auth_email_placeholder')}
                  className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded text-sm text-primary focus:border-secondary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-primary mb-1">{t('auth_password')}</label>
                <input
                  required
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded text-sm text-primary focus:border-secondary"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-primary mb-1">{t('auth_birth_date')}</label>
                  <input
                    type="date"
                    value={regBirthDate}
                    onChange={(e) => setRegBirthDate(e.target.value)}
                    className="w-full px-3 py-1.5 bg-surface-container-lowest border border-outline-variant rounded text-xs text-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-primary mb-1">{t('auth_city')}</label>
                  <input
                    type="text"
                    value={regCity}
                    onChange={(e) => setRegCity(e.target.value)}
                    placeholder={t('auth_city_placeholder')}
                    className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded text-xs text-primary"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full mt-4 py-2.5 bg-secondary text-surface-bright hover:bg-secondary-container hover:text-on-secondary-fixed rounded text-sm font-semibold tracking-wide transition-colors"
              >
                {t('auth_register_btn')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
