/**
 * Centralized Admin API & media upload helpers.
 * Standardizes upload handling, CSRF headers, and client-side canvas fallback.
 */

export async function uploadAdminImage(file, options = {}) {
  const {
    prefix = '',
    compressMaxDim = null,
    csrfToken = '',
    showToast = () => {},
    successMessage = 'Şəkil serverə yükləndi!'
  } = options;

  if (!file) return null;
  if (!file.type || !file.type.startsWith('image/')) {
    showToast('Yalnız şəkil faylı seçə bilərsiniz', 'warning');
    return null;
  }

  const query = prefix
    ? `/api.php?action=upload_image&prefix=${encodeURIComponent(prefix)}`
    : '/api.php?action=upload_image';

  try {
    const formData = new FormData();
    formData.append('image', file);
    if (csrfToken) formData.append('csrf_token', csrfToken);

    const res = await fetch(query, {
      method: 'POST',
      headers: csrfToken ? { 'X-CSRF-Token': csrfToken } : undefined,
      body: formData,
      credentials: 'include'
    });

    if (res.ok) {
      const data = await res.json().catch(() => null);
      if (data && data.url) {
        showToast(successMessage, 'success');
        return data.url;
      }
    }
  } catch (err) {
    console.warn('Direct upload to api.php failed, falling back if configured', err);
  }

  if (!compressMaxDim) return null;

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      const img = new window.Image();
      img.onload = () => {
        try {
          let width = img.width;
          let height = img.height;
          if (width > compressMaxDim || height > compressMaxDim) {
            if (width > height) {
              height = Math.round((height * compressMaxDim) / width);
              width = compressMaxDim;
            } else {
              width = Math.round((width * compressMaxDim) / height);
              height = compressMaxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          canvas.getContext('2d').drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', 0.8);
          showToast('Şəkil hazırlandı!', 'success');
          resolve(compressed);
        } catch {
          resolve(dataUrl);
        }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

