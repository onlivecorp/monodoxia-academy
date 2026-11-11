import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../i18n/LanguageContext';
import AdminInlineTranslator from '../shared/AdminInlineTranslator';
import AdminConfirmModal from '../shared/AdminConfirmModal';
import AdminPopupModal from '../shared/AdminPopupModal';

// Predefined payment periods and automatic translations across supported languages
export const PERIOD_OPTIONS = [
  { value: '/ aylıq', label: '/ aylıq' },
  { value: 'Ömürlük', label: 'Ömürlük (Birbaşa)' },
  { value: '/ rüblük', label: '/ rüblük (3 aylıq)' },
  { value: '/ illik', label: '/ illik' }
];

export const PERIOD_TRANSLATIONS = {
  '/ aylıq': {
    az: '/ aylıq',
    en: '/ monthly',
    tr: '/ aylık',
    ru: '/ месяц'
  },
  'Ömürlük': {
    az: 'Ömürlük',
    en: 'Lifetime',
    tr: 'Ömür boyu',
    ru: 'Бессрочно'
  },
  '/ rüblük': {
    az: '/ rüblük',
    en: '/ quarterly',
    tr: '/ 3 aylık',
    ru: '/ квартал'
  },
  '/ illik': {
    az: '/ illik',
    en: '/ yearly',
    tr: '/ yıllık',
    ru: '/ в год'
  }
};

export const getPeriodOptionsForLang = (lang) => [
  { value: PERIOD_TRANSLATIONS['/ aylıq'][lang] || '/ aylıq', label: `${PERIOD_TRANSLATIONS['/ aylıq'][lang] || '/ aylıq'} (/ aylıq)` },
  { value: PERIOD_TRANSLATIONS['Ömürlük'][lang] || 'Ömürlük', label: `${PERIOD_TRANSLATIONS['Ömürlük'][lang] || 'Ömürlük'} (Ömürlük)` },
  { value: PERIOD_TRANSLATIONS['/ rüblük'][lang] || '/ rüblük', label: `${PERIOD_TRANSLATIONS['/ rüblük'][lang] || '/ rüblük'} (/ rüblük)` },
  { value: PERIOD_TRANSLATIONS['/ illik'][lang] || '/ illik', label: `${PERIOD_TRANSLATIONS['/ illik'][lang] || '/ illik'} (/ illik)` }
];

export default function AdminClubTab({ initialCreate, onResetInitialCreate }) {
  const {
    clubTiersList = [],
    addClubTier,
    updateClubTier,
    deleteClubTier,
    homeContent,
    updateHomeBlock,
    showToast
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Handle external trigger to open Add Tier modal
  useEffect(() => {
    if (initialCreate) {
      setShowAddForm(true);
      if (onResetInitialCreate) onResetInitialCreate();
    }
  }, [initialCreate, onResetInitialCreate]);

  // Add Tier State with automatic default period translations
  const [newTierName, setNewTierName] = useState('');
  const [newTierDesc, setNewTierDesc] = useState('');
  const [newTierPrice, setNewTierPrice] = useState('65');
  const [newTierAnnualPrice, setNewTierAnnualPrice] = useState('');
  const [newTierOffer, setNewTierOffer] = useState('İlk ödənişə 2 ay HƏDİYYƏ');
  const [newTierOfferDisabled, setNewTierOfferDisabled] = useState(false);
  const [newTierPeriod, setNewTierPeriod] = useState('/ aylıq');
  const [newTierFeatures, setNewTierFeatures] = useState('');
  const [newTierPopular, setNewTierPopular] = useState(false);
  const [newTierTranslations, setNewTierTranslations] = useState(() => ({
    az: { period: '/ aylıq' },
    en: { period: '/ monthly' },
    tr: { period: '/ aylık' },
    ru: { period: '/ месяц' }
  }));
  const [newTierTransOpen, setNewTierTransOpen] = useState(false);
  const [newTierTransLang, setNewTierTransLang] = useState('en');

  // Edit Tier State
  const [editingTier, setEditingTier] = useState(null);
  const [editTierTransLang, setEditTierTransLang] = useState('en');
  const [editTierTransOpen, setEditTierTransOpen] = useState(false);

  // Delete Confirmation State
  const [tierToDelete, setTierToDelete] = useState(null);

  // Annual Badge Config State
  const clubCms = homeContent?.club || {};
  const [badgeText, setBadgeText] = useState(() => clubCms.annualBadgeText || '2 AY HƏDİYYƏ');
  const [badgeDisabled, setBadgeDisabled] = useState(() => Boolean(clubCms.annualBadgeDisabled));
  const [badgeTrans, setBadgeTrans] = useState(() => ({
    az: clubCms.translations?.az?.annualBadgeText || '',
    en: clubCms.translations?.en?.annualBadgeText || '',
    tr: clubCms.translations?.tr?.annualBadgeText || '',
    ru: clubCms.translations?.ru?.annualBadgeText || ''
  }));

  const handleSaveBadge = () => {
    const existingTrans = clubCms.translations || {};
    updateHomeBlock('club', {
      ...clubCms,
      annualBadgeText: badgeText.trim() || '2 AY HƏDİYYƏ',
      annualBadgeDisabled: badgeDisabled,
      translations: {
        ...existingTrans,
        az: { ...(existingTrans.az || {}), annualBadgeText: badgeTrans.az || badgeText.trim() || '2 AY HƏDİYYƏ' },
        en: { ...(existingTrans.en || {}), annualBadgeText: badgeTrans.en || '' },
        tr: { ...(existingTrans.tr || {}), annualBadgeText: badgeTrans.tr || '' },
        ru: { ...(existingTrans.ru || {}), annualBadgeText: badgeTrans.ru || '' }
      }
    });
  };

  const filteredTiers = useMemo(() => {
    return clubTiersList.filter(t => {
      const matchName = (t.name || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchFeatures = Array.isArray(t.features) && t.features.some(f => f.toLowerCase().includes(searchTerm.toLowerCase()));
      return matchName || matchFeatures;
    });
  }, [clubTiersList, searchTerm]);

  // Sync period translations when new tier period changes
  const handleNewTierPeriodChange = (val) => {
    setNewTierPeriod(val);
    const autoTrans = PERIOD_TRANSLATIONS[val];
    if (autoTrans) {
      setNewTierTranslations(prev => ({
        ...prev,
        az: { ...(prev?.az || {}), period: autoTrans.az },
        en: { ...(prev?.en || {}), period: autoTrans.en },
        tr: { ...(prev?.tr || {}), period: autoTrans.tr },
        ru: { ...(prev?.ru || {}), period: autoTrans.ru }
      }));
    }
  };

  // Sync period translations when editing tier period changes
  const handleEditTierPeriodChange = (val) => {
    const autoTrans = PERIOD_TRANSLATIONS[val];
    setEditingTier(prev => {
      if (!prev) return null;
      const curTrans = prev.translations || {};
      return {
        ...prev,
        period: val,
        translations: {
          ...curTrans,
          az: { ...(curTrans.az || {}), period: autoTrans?.az || val },
          en: { ...(curTrans.en || {}), period: autoTrans?.en || val },
          tr: { ...(curTrans.tr || {}), period: autoTrans?.tr || val },
          ru: { ...(curTrans.ru || {}), period: autoTrans?.ru || val }
        }
      };
    });
  };

  const handleCreateClubTier = (e) => {
    e.preventDefault();
    if (!newTierName.trim() || !newTierPrice.trim()) {
      showToast('Zəhmət olmasa paketin adını və məbləğini qeyd edin', 'warning');
      return;
    }
    const autoTrans = PERIOD_TRANSLATIONS[newTierPeriod] || {};
    const feats = typeof newTierFeatures === 'string'
      ? newTierFeatures.split('\n').map(s => s.trim()).filter(Boolean)
      : (newTierFeatures || []);

    const mergedTranslations = {
      ...newTierTranslations,
      az: {
        ...(newTierTranslations.az || {}),
        name: newTierName.trim(),
        desc: newTierDesc.trim(),
        offer: newTierOfferDisabled ? '' : newTierOffer.trim(),
        period: newTierTranslations.az?.period || autoTrans.az || newTierPeriod,
        features: feats
      },
      en: { ...(newTierTranslations.en || {}), period: newTierTranslations.en?.period || autoTrans.en || newTierPeriod },
      tr: { ...(newTierTranslations.tr || {}), period: newTierTranslations.tr?.period || autoTrans.tr || newTierPeriod },
      ru: { ...(newTierTranslations.ru || {}), period: newTierTranslations.ru?.period || autoTrans.ru || newTierPeriod }
    };

    addClubTier({
      name: newTierName.trim(),
      desc: newTierDesc.trim(),
      price: newTierPrice.trim(),
      annualPrice: newTierAnnualPrice.trim(),
      offer: newTierOfferDisabled ? '' : newTierOffer.trim(),
      offerDisabled: Boolean(newTierOfferDisabled),
      period: newTierPeriod,
      popular: newTierPopular,
      features: feats,
      translations: mergedTranslations
    });
    setNewTierName('');
    setNewTierDesc('');
    setNewTierPrice('65');
    setNewTierAnnualPrice('');
    setNewTierOffer('İlk ödənişə 2 ay HƏDİYYƏ');
    setNewTierOfferDisabled(false);
    setNewTierPeriod('/ aylıq');
    setNewTierFeatures('');
    setNewTierPopular(false);
    setNewTierTranslations({
      az: { period: '/ aylıq' },
      en: { period: '/ monthly' },
      tr: { period: '/ aylık' },
      ru: { period: '/ месяц' }
    });
    setNewTierTransOpen(false);
    setShowAddForm(false);
  };

  const handleSaveEditClubTier = (e) => {
    e.preventDefault();
    if (!editingTier) return;
    const feats = typeof editingTier.features === 'string'
      ? editingTier.features.split('\n').map(s => s.trim()).filter(Boolean)
      : (editingTier.features || []);

    updateClubTier(editingTier.id, {
      name: editingTier.name,
      desc: editingTier.desc || '',
      price: editingTier.price,
      annualPrice: editingTier.annualPrice || '',
      offer: editingTier.offerDisabled ? '' : (editingTier.offer || ''),
      offerDisabled: Boolean(editingTier.offerDisabled),
      period: editingTier.period,
      popular: Boolean(editingTier.popular),
      features: feats,
      translations: {
        ...(editingTier.translations || {}),
        az: {
          ...((editingTier.translations || {}).az || {}),
          name: editingTier.name,
          desc: editingTier.desc || '',
          offer: editingTier.offerDisabled ? '' : (editingTier.offer || ''),
          period: editingTier.period,
          features: feats
        }
      }
    });
    setEditingTier(null);
  };

  const confirmDelete = () => {
    if (tierToDelete) {
      deleteClubTier(tierToDelete.id);
      setTierToDelete(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* Delete Confirmation Modal */}
      <AdminConfirmModal
        isOpen={Boolean(tierToDelete)}
        title="Abunəlik Paketini Sil"
        message="Bu paketi silmək istədiyinizə əminsiniz? Bu paketə qoşulmuş istifadəçilərin qeydləri qorunacaq."
        itemName={tierToDelete ? tierToDelete.name : ''}
        confirmText="Bəli, Paketi Sil"
        onConfirm={confirmDelete}
        onCancel={() => setTierToDelete(null)}
      />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h4 className="admin-section-title">Zənginlər Klubu Paketləri</h4>
          <p className="admin-section-subtitle">Zənginlər Klubu Üzvlük paketlərini, aylıq/illik qiymətləri və xüsusi təklifləri tənzimləyin</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span className="admin-count-badge">Cəmi: {clubTiersList.length} paket</span>
          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className="admin-btn-primary"
            style={{ fontSize: '11px', padding: '7px 14px' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>add_circle</span>
            <span>Yeni Paket</span>
          </button>
        </div>
      </div>

      {/* ─── Annual Badge Config ─── */}
      <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '10px', padding: '16px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: '#92400e' }}>local_offer</span>
            <div>
              <p style={{ fontSize: '12px', fontWeight: 700, color: '#78350f', margin: 0 }}>İllik Abunəlik Badge</p>
              <p style={{ fontSize: '10px', color: '#a16207', margin: 0, marginTop: '2px' }}>«İllik Abunəlik» düyməsindəki badge mətni və görünüşü</p>
            </div>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 600, color: '#64748b', cursor: 'pointer', userSelect: 'none' }}>
            <input
              type="checkbox"
              checked={badgeDisabled}
              onChange={(e) => setBadgeDisabled(e.target.checked)}
              style={{ cursor: 'pointer', accentColor: '#c5a059', width: '15px', height: '15px' }}
            />
            <span>Badge-i deaktiv et (Gizlət)</span>
          </label>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px', opacity: badgeDisabled ? 0.45 : 1, pointerEvents: badgeDisabled ? 'none' : 'auto' }}>
          {/* AZ */}
          <div>
            <label className="admin-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ fontSize: '9px', background: '#c5a059', color: '#fff', borderRadius: '3px', padding: '1px 5px', fontWeight: 700 }}>AZ</span>
              Badge Mətni (Azərbaycan)
            </label>
            <input
              type="text"
              value={badgeText}
              onChange={(e) => { setBadgeText(e.target.value); setBadgeTrans(p => ({ ...p, az: e.target.value })); }}
              placeholder="2 AY HƏDİYYƏ"
              className="admin-input"
              style={{ fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}
            />
          </div>
          {/* EN */}
          <div>
            <label className="admin-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ fontSize: '9px', background: '#3b82f6', color: '#fff', borderRadius: '3px', padding: '1px 5px', fontWeight: 700 }}>EN</span>
              Badge Text (English)
            </label>
            <input
              type="text"
              value={badgeTrans.en}
              onChange={(e) => setBadgeTrans(p => ({ ...p, en: e.target.value }))}
              placeholder="2 MONTHS FREE"
              className="admin-input"
              style={{ fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}
            />
          </div>
          {/* TR */}
          <div>
            <label className="admin-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ fontSize: '9px', background: '#ef4444', color: '#fff', borderRadius: '3px', padding: '1px 5px', fontWeight: 700 }}>TR</span>
              Rozet Metni (Türkçe)
            </label>
            <input
              type="text"
              value={badgeTrans.tr}
              onChange={(e) => setBadgeTrans(p => ({ ...p, tr: e.target.value }))}
              placeholder="2 AY HEDİYE"
              className="admin-input"
              style={{ fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}
            />
          </div>
          {/* RU */}
          <div>
            <label className="admin-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ fontSize: '9px', background: '#8b5cf6', color: '#fff', borderRadius: '3px', padding: '1px 5px', fontWeight: 700 }}>RU</span>
              Текст значка (Русский)
            </label>
            <input
              type="text"
              value={badgeTrans.ru}
              onChange={(e) => setBadgeTrans(p => ({ ...p, ru: e.target.value }))}
              placeholder="2 МЕСЯЦА В ПОДАРОК"
              className="admin-input"
              style={{ fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '14px', paddingTop: '12px', borderTop: '1px solid #fde68a' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '10px', color: '#92400e' }}>Önizləmə:</span>
            {!badgeDisabled && (
              <span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: '999px', fontSize: '10px', fontWeight: 700, background: 'linear-gradient(to right, #c5a059, #775a19)', color: '#071326', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {badgeText || '2 AY HƏDİYYƏ'}
              </span>
            )}
            {badgeDisabled && <span style={{ fontSize: '10px', color: '#94a3b8', fontStyle: 'italic' }}>Gizlədilmiş</span>}
          </div>
          <button
            type="button"
            onClick={handleSaveBadge}
            className="admin-btn-primary"
            style={{ fontSize: '11px', padding: '7px 16px' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>save</span>
            <span>Yadda Saxla</span>
          </button>
        </div>
      </div>

      {/* Edit Tier Popup Modal */}
      <AdminPopupModal
        isOpen={Boolean(editingTier)}
        title={editingTier ? `Paketi Redaktə Et: "${editingTier.name}"` : 'Paketi Redaktə Et'}
        icon="card_membership"
        onClose={() => setEditingTier(null)}
      >
        {editingTier && (
          <form onSubmit={handleSaveEditClubTier} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
              <div>
                <label className="admin-label">Paket Adı *</label>
                <input
                  type="text"
                  required
                  value={editingTier.name}
                  onChange={(e) => setEditingTier({ ...editingTier, name: e.target.value })}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="admin-label">Paket Təsviri (Qısa)</label>
                <input
                  type="text"
                  placeholder="Məs: Bütün masterklaslar, qapalı icma..."
                  value={editingTier.desc || ''}
                  onChange={(e) => setEditingTier({ ...editingTier, desc: e.target.value })}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="admin-label">Məbləğ (₼) *</label>
                <input
                  type="text"
                  required
                  value={editingTier.price}
                  onChange={(e) => setEditingTier({ ...editingTier, price: e.target.value })}
                  className="admin-input"
                  style={{ fontWeight: 700, color: '#c5a059', fontFamily: "'Playfair Display',serif" }}
                />
              </div>
              <div>
                <label className="admin-label">İllik Məbləğ (₼)</label>
                <input
                  type="text"
                  placeholder="Məs: 750 (Boşdursa aylıq*10)"
                  value={editingTier.annualPrice || ''}
                  onChange={(e) => setEditingTier({ ...editingTier, annualPrice: e.target.value })}
                  className="admin-input"
                  style={{ fontWeight: 700, color: '#b45309' }}
                />
              </div>
              <div>
                <label className="admin-label">Ödəniş Dövrü</label>
                <select
                  value={editingTier.period}
                  onChange={(e) => handleEditTierPeriodChange(e.target.value)}
                  className="admin-select"
                >
                  {PERIOD_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Offer / Discount text customization */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '12px', alignItems: 'flex-end', background: '#fafaf9', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e7e5e4' }}>
              <div style={{ flex: 1 }}>
                <label className="admin-label">Xüsusi Təklif / Endirim Qeydi</label>
                <input
                  type="text"
                  disabled={Boolean(editingTier.offerDisabled)}
                  placeholder="Məs: İlk ödənişə 2 ay HƏDİYYƏ"
                  value={editingTier.offer !== undefined ? editingTier.offer : 'İlk ödənişə 2 ay HƏDİYYƏ'}
                  onChange={(e) => setEditingTier({ ...editingTier, offer: e.target.value })}
                  className="admin-input"
                  style={{ opacity: editingTier.offerDisabled ? 0.5 : 1 }}
                />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 600, color: '#64748b', cursor: 'pointer', paddingBottom: '8px', userSelect: 'none' }}>
                <input
                  type="checkbox"
                  checked={Boolean(editingTier.offerDisabled)}
                  onChange={(e) => setEditingTier({ ...editingTier, offerDisabled: e.target.checked })}
                  style={{ cursor: 'pointer', accentColor: '#c5a059', width: '15px', height: '15px' }}
                />
                <span>Təklif qeydini deaktiv et (Gizlət)</span>
              </label>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                id="editTierPopular"
                checked={Boolean(editingTier.popular)}
                onChange={(e) => setEditingTier({ ...editingTier, popular: e.target.checked })}
                style={{ cursor: 'pointer', accentColor: '#c5a059', width: '16px', height: '16px' }}
              />
              <label htmlFor="editTierPopular" style={{ fontSize: '12px', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                Populyar Paket kimi qeyd et (Landing səhifəsində xüsusi vurğulanır)
              </label>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                <label className="admin-label">Daxil Olan İmtiyazlar və Özəlliklər</label>
                <span style={{ fontSize: '10px', color: '#64748b' }}>Hər sətirdə bir özəllik</span>
              </div>
              <textarea
                rows="4"
                required
                value={Array.isArray(editingTier.features) ? editingTier.features.join('\n') : editingTier.features}
                onChange={(e) => setEditingTier({ ...editingTier, features: e.target.value })}
                placeholder="Bütün canlı klub tədbirləri&#10;VIP məxfi müzakirə otağı&#10;Kurslara 25% endirim"
                className="admin-input"
                style={{ fontFamily: 'monospace', fontSize: '11px', lineHeight: '1.6' }}
              />
            </div>

            {/* Inline Translations Panel - Club Tiers */}
            <AdminInlineTranslator
              item={editingTier}
              fields={[
                { key: 'name', label: 'Paketin Adı' },
                { key: 'desc', label: 'Paket Təsviri (Qısa)' },
                { key: 'price', label: 'Qiymət (mətn / valyuta)' },
                { key: 'offer', label: 'Xüsusi Təklif / Endirim Qeydi' },
                {
                  key: 'period',
                  label: 'Ödəniş Dövrü',
                  type: 'select',
                  options: (lang) => getPeriodOptionsForLang(lang)
                },
                { key: 'features', label: 'İmtiyazlar (sətirbəsətir)', type: 'textarea', isArray: true }
              ]}
              activeLang={editTierTransLang}
              setActiveLang={setEditTierTransLang}
              onUpdate={(updates) => setEditingTier({ ...editingTier, ...updates })}
              isOpen={editTierTransOpen}
              setIsOpen={setEditTierTransOpen}
            />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px', paddingTop: '10px', borderTop: '1px solid #f1f5f9' }}>
              <button
                type="button"
                onClick={() => setEditingTier(null)}
                className="admin-btn-secondary"
              >
                Ləğv Et
              </button>
              <button type="submit" className="admin-btn-primary">
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>check</span>
                <span>Dəyişiklikləri Yadda Saxla</span>
              </button>
            </div>
          </form>
        )}
      </AdminPopupModal>

      {/* Add Tier Popup Modal */}
      <AdminPopupModal
        isOpen={showAddForm}
        title="Yeni Abunəlik Paketi Əlavə Et"
        icon="add_circle"
        onClose={() => setShowAddForm(false)}
      >
        <form onSubmit={handleCreateClubTier} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            <div>
              <label className="admin-label">Paket Adı *</label>
              <input
                type="text"
                required
                placeholder="məsələn: Mastermind Üzv"
                value={newTierName}
                onChange={(e) => setNewTierName(e.target.value)}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Paket Təsviri (Qısa)</label>
              <input
                type="text"
                placeholder="məsələn: Bütün masterklaslar və VIP icma"
                value={newTierDesc}
                onChange={(e) => setNewTierDesc(e.target.value)}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Məbləğ (₼) *</label>
              <input
                type="text"
                required
                placeholder="məsələn: 65"
                value={newTierPrice}
                onChange={(e) => setNewTierPrice(e.target.value)}
                className="admin-input"
                style={{ fontWeight: 700, color: '#c5a059' }}
              />
            </div>
            <div>
              <label className="admin-label">İllik Məbləğ (₼)</label>
              <input
                type="text"
                placeholder="məsələn: 650"
                value={newTierAnnualPrice}
                onChange={(e) => setNewTierAnnualPrice(e.target.value)}
                className="admin-input"
                style={{ fontWeight: 700, color: '#b45309' }}
              />
            </div>
            <div>
              <label className="admin-label">Ödəniş Dövrü</label>
              <select
                value={newTierPeriod}
                onChange={(e) => handleNewTierPeriodChange(e.target.value)}
                className="admin-select"
              >
                {PERIOD_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Offer / Discount text customization */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '12px', alignItems: 'flex-end', background: '#fafaf9', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e7e5e4' }}>
            <div style={{ flex: 1 }}>
              <label className="admin-label">Xüsusi Təklif / Endirim Qeydi</label>
              <input
                type="text"
                disabled={newTierOfferDisabled}
                placeholder="Məs: İlk ödənişə 2 ay HƏDİYYƏ"
                value={newTierOffer}
                onChange={(e) => setNewTierOffer(e.target.value)}
                className="admin-input"
                style={{ opacity: newTierOfferDisabled ? 0.5 : 1 }}
              />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 600, color: '#64748b', cursor: 'pointer', paddingBottom: '8px', userSelect: 'none' }}>
              <input
                type="checkbox"
                checked={newTierOfferDisabled}
                onChange={(e) => setNewTierOfferDisabled(e.target.checked)}
                style={{ cursor: 'pointer', accentColor: '#c5a059', width: '15px', height: '15px' }}
              />
              <span>Təklif qeydini deaktiv et (Gizlət)</span>
            </label>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              id="newTierPopular"
              checked={newTierPopular}
              onChange={(e) => setNewTierPopular(e.target.checked)}
              style={{ cursor: 'pointer', accentColor: '#c5a059', width: '16px', height: '16px' }}
            />
            <label htmlFor="newTierPopular" style={{ fontSize: '12px', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
              Populyar Paket kimi qeyd et
            </label>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
              <label className="admin-label">Daxil Olan İmtiyazlar (Özəlliklər) *</label>
              <span style={{ fontSize: '10px', color: '#64748b' }}>Hər sətirdə bir imtiyaz</span>
            </div>
            <textarea
              rows="3"
              required
              value={newTierFeatures}
              onChange={(e) => setNewTierFeatures(e.target.value)}
              placeholder="Zənginlər Klubu eksklüziv platforması&#10;Həftəlik praktiki meditasiyalar&#10;Bütün kurslara 15% endirim"
              className="admin-input"
              style={{ fontFamily: 'monospace', fontSize: '11px' }}
            />
          </div>

          {/* Inline Translations Panel - New Club Tier */}
          <AdminInlineTranslator
            item={{
              name: newTierName,
              desc: newTierDesc,
              price: newTierPrice,
              offer: newTierOffer,
              period: newTierPeriod,
              features: newTierFeatures,
              translations: newTierTranslations
            }}
            fields={[
              { key: 'name', label: 'Paketin Adı' },
              { key: 'desc', label: 'Paket Təsviri (Qısa)' },
              { key: 'price', label: 'Qiymət (mətn / valyuta)' },
              { key: 'offer', label: 'Xüsusi Təklif / Endirim Qeydi' },
              {
                key: 'period',
                label: 'Ödəniş Dövrü',
                type: 'select',
                options: (lang) => getPeriodOptionsForLang(lang)
              },
              { key: 'features', label: 'İmtiyazlar (sətirbəsətir)', type: 'textarea', isArray: true }
            ]}
            activeLang={newTierTransLang}
            setActiveLang={setNewTierTransLang}
            onUpdate={(updates) => {
              if (updates.translations) {
                setNewTierTranslations(updates.translations);
              }
            }}
            isOpen={newTierTransOpen}
            setIsOpen={setNewTierTransOpen}
          />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px', paddingTop: '10px', borderTop: '1px solid #f1f5f9' }}>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="admin-btn-secondary"
            >
              Ləğv Et
            </button>
            <button type="submit" className="admin-btn-primary">
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>add</span>
              <span>Paketi Yarat və Dərc Et</span>
            </button>
          </div>
        </form>
      </AdminPopupModal>

      {/* Search Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '220px', maxWidth: '360px' }}>
          <span className="material-symbols-outlined" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px', color: '#94a3b8' }}>search</span>
          <input
            type="text"
            placeholder="Paket adı və ya imtiyaz ilə axtar..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="admin-input"
            style={{ paddingLeft: '34px' }}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Club Tiers Grid */}
      {filteredTiers.length === 0 ? (
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '48px 20px', textAlign: 'center', color: '#64748b' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '40px', color: '#cbd5e1', marginBottom: '8px' }}>card_membership</span>
          <h5 style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', margin: '4px 0' }}>Paket tapılmadı</h5>
          <p style={{ fontSize: '12px', margin: 0 }}>Axtarış sorğusunu dəyişin və ya yeni abunəlik paketi əlavə edin.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          {filteredTiers.map(t => (
            <div
              key={t.id}
              className={t.popular ? "admin-card-elevated" : "admin-card"}
              style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px', position: 'relative' }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px' }}>
                  <h5 style={{ fontSize: '16px', fontWeight: 700, fontFamily: "'Playfair Display',serif", color: '#0f172a', margin: 0 }}>
                    {t.name}
                  </h5>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                      {['az', 'en', 'tr', 'ru'].map(lng => {
                        const hasLang = Boolean(t.translations?.[lng]?.name || (lng === 'az' && t.name));
                        return (
                          <span
                            key={lng}
                            style={{
                              fontSize: '9px',
                              fontWeight: 700,
                              padding: '1px 5px',
                              borderRadius: '3px',
                              background: hasLang ? '#dcfce7' : '#fee2e2',
                              color: hasLang ? '#15803d' : '#b91c1c',
                              border: `1px solid ${hasLang ? '#86efac' : '#fca5a5'}`,
                              textTransform: 'uppercase'
                            }}
                            title={`${lng.toUpperCase()}: ${hasLang ? 'Tərcümə mövcuddur' : 'Tərcümə daxil edilməyib'}`}
                          >
                            {lng}
                          </span>
                        );
                      })}
                    </div>
                    {t.popular && (
                      <span className="admin-badge-gold">POPULAR</span>
                    )}
                  </div>
                </div>

                {t.desc && (
                  <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 10px 0', lineHeight: 1.4 }}>
                    {t.desc}
                  </p>
                )}

                <div style={{ padding: '10px 0', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                    <span style={{ fontSize: '22px', fontWeight: 700, fontFamily: "'Playfair Display',serif", color: '#b45309' }}>₼ {t.price}</span>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>{t.period}</span>
                    {t.annualPrice && (
                      <span style={{ fontSize: '11px', color: '#16a34a', fontWeight: 600, marginLeft: 'auto' }}>
                        İllik: ₼{t.annualPrice}
                      </span>
                    )}
                  </div>
                  {!t.offerDisabled && t.offer && (
                    <div style={{ display: 'inline-block', fontSize: '10px', fontWeight: 600, background: '#fef3c7', color: '#92400e', padding: '2px 8px', borderRadius: '4px', marginTop: '6px' }}>
                      {t.offer}
                    </div>
                  )}
                </div>

                <div>
                  <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', fontWeight: 700 }}>Daxil olan imtiyazlar:</span>
                  <ul style={{ marginTop: '8px', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: '#334155' }}>
                    {t.features && t.features.map((f, i) => (
                      <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                        <span className="material-symbols-outlined" style={{ color: '#b45309', fontSize: '15px', flexShrink: 0, marginTop: '2px' }}>check_circle</span>
                        <span style={{ lineHeight: 1.4 }}>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', paddingTop: '10px', borderTop: '1px solid #e2e8f0' }}>
                <button
                  type="button"
                  onClick={() => {
                    const curTrans = t.translations || {};
                    const autoTrans = PERIOD_TRANSLATIONS[t.period] || {};
                    setEditingTier({
                      ...t,
                      features: Array.isArray(t.features) ? t.features.join('\n') : t.features,
                      translations: {
                        ...curTrans,
                        az: { ...(curTrans.az || {}), period: curTrans.az?.period || autoTrans.az || t.period },
                        en: { ...(curTrans.en || {}), period: curTrans.en?.period || autoTrans.en || t.period },
                        tr: { ...(curTrans.tr || {}), period: curTrans.tr?.period || autoTrans.tr || t.period },
                        ru: { ...(curTrans.ru || {}), period: curTrans.ru?.period || autoTrans.ru || t.period }
                      }
                    });
                  }}
                  className="admin-btn-edit"
                  title="Paketi redaktə et"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>edit</span>
                  <span>Redaktə</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTierToDelete(t)}
                  className="admin-btn-danger"
                  title="Paketi sil"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>delete</span>
                  <span>Sil</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
