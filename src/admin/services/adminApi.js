/**
 * Centralized Admin API & media upload helpers.
 * Standardizes upload handling, CSRF headers, and client-side canvas fallback.
 */

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

export async function prepareCompressedImage(file, maxDim = 1200, quality = 0.85) {
  const dataUrl = await readFileAsDataUrl(file);
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      try {
        let width = img.width;
        let height = img.height;
        if (maxDim && (width > maxDim || height > maxDim)) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        if (canvas.toBlob) {
          canvas.toBlob(
            (blob) => resolve({ blob: blob || file, dataUrl: compressedDataUrl, filename: 'cover.jpg' }),
            'image/jpeg',
            quality
          );
        } else {
          resolve({ blob: file, dataUrl: compressedDataUrl, filename: file.name || 'cover.jpg' });
        }
      } catch {
        resolve({ blob: file, dataUrl, filename: file.name || 'cover.jpg' });
      }
    };
    img.onerror = () => resolve({ blob: file, dataUrl, filename: file.name || 'cover.jpg' });
    img.src = dataUrl;
  });
}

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

  const isAnimatedOrVector = file.type === 'image/svg+xml' || file.type === 'image/gif';
  const maxDim = compressMaxDim || 1400;
  let uploadFile = file;
  let uploadName = file.name || 'cover.jpg';
  let fallbackDataUrl = null;

  if (!isAnimatedOrVector && (compressMaxDim || file.size > 900 * 1024)) {
    try {
      const prepared = await prepareCompressedImage(file, maxDim, 0.85);
      fallbackDataUrl = prepared.dataUrl;
      if (prepared.blob && prepared.blob.size > 0 && prepared.blob.size < file.size) {
        uploadFile = prepared.blob;
        uploadName = prepared.filename;
      }
    } catch {
      // Keep original file if browser canvas compression fails
    }
  }

  try {
    const formData = new FormData();
    formData.append('image', uploadFile, uploadName);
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
    console.warn('Direct upload to api.php failed, trying base64 upload fallback', err);
  }

  if (!fallbackDataUrl && !isAnimatedOrVector) {
    try {
      const prepared = await prepareCompressedImage(file, maxDim, 0.8);
      fallbackDataUrl = prepared.dataUrl;
    } catch {
      fallbackDataUrl = null;
    }
  } else if (!fallbackDataUrl) {
    fallbackDataUrl = await readFileAsDataUrl(file).catch(() => null);
  }

  if (fallbackDataUrl) {
    try {
      const res = await fetch(query, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {})
        },
        body: JSON.stringify({
          image: fallbackDataUrl,
          ...(csrfToken ? { csrf_token: csrfToken } : {})
        }),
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
      console.warn('JSON image upload fallback failed', err);
    }
  }

  if (!compressMaxDim) return null;

  if (fallbackDataUrl) {
    showToast('Şəkil lokal hazırlandı!', 'success');
    return fallbackDataUrl;
  }
  return null;
}

