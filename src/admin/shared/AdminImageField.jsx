import React from 'react';
import { useAdminField } from './AdminFieldContext';

/**
 * Shared image URL + local upload field with preview and optional canvas resizing.
 */
export default function AdminImageField({
  label,
  value,
  onChange,
  maxSizeMb = 10,
  compressMaxDim = 400,
  placeholder = 'URL daxil edin və ya fayl seçin...'
}) {
  const { showToast } = useAdminField();

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > maxSizeMb * 1024 * 1024) {
      showToast(`Şəkil ölçüsü ${maxSizeMb}MB-dan çox ola bilməz`, 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (!compressMaxDim) {
        onChange(event.target.result);
        showToast('Şəkil uğurla yükləndi!', 'success');
        return;
      }
      const img = new window.Image();
      img.onload = () => {
        const scale = Math.min(compressMaxDim / img.width, compressMaxDim / img.height, 1);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/jpeg', 0.8);
        onChange(compressed);
        showToast('Şəkil uğurla yükləndi!', 'success');
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="admin-stack-sm" style={{ gap: '6px' }}>
      <label className="admin-label">{label}</label>
      <div className="admin-stack-sm">
        <div className="admin-row">
          <input
            type="text"
            placeholder={placeholder}
            value={value || ''}
            onChange={e => onChange(e.target.value)}
            className="admin-input"
            style={{ flex: 1 }}
          />
          <label className="admin-btn-secondary" style={{ cursor: 'pointer', flexShrink: 0 }}>
            <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#c5a059' }}>upload</span>
            <span>Fayl Yüklə</span>
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileChange} />
          </label>
        </div>
        {value && (
          <div className="admin-card admin-row" style={{ gap: '12px', padding: '8px 12px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '6px', border: '1px solid #e2e8f0', overflow: 'hidden', background: '#f1f5f9', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <img src={value} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <span style={{ fontSize: '11px', fontWeight: 600, color: '#0f172a', display: 'block' }}>Cari şəkil önizləməsi</span>
              <span style={{ fontSize: '10px', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
                {value.startsWith('data:') ? 'Lokal yüklənmiş fayl (Base64)' : value}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onChange('')}
              className="admin-btn-danger"
              style={{ padding: '4px 8px', fontSize: '11px' }}
            >
              Şəkli Sil
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
