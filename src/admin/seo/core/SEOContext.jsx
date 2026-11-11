import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useApp } from '../../../context/AppContext';

const SEOContext = createContext(null);

export function SEOProvider({ children }) {
  const {
    showToast,
    csrfToken,
    currentUser,
    platformSettings,
    refreshAllData,
    coursesList,
    eventsList,
    communityTopics,
    coachesList
  } = useApp();

  const [seoPages, setSeoPages] = useState([]);
  const [seoRedirects, setSeoRedirects] = useState([]);
  const [robotsTxt, setRobotsTxt] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeModule, setActiveModule] = useState('meta-manager');

  // Fetch initial SEO data
  const fetchSeoData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api.php?action=get_all', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (data.seo_pages) setSeoPages(data.seo_pages);
        if (data.seo_redirects) setSeoRedirects(data.seo_redirects);
      }

      // Fetch robots.txt
      const rRes = await fetch('/api.php?action=get_robots_txt', { credentials: 'include' });
      if (rRes.ok) {
        const rData = await rRes.json();
        if (rData.content) setRobotsTxt(rData.content);
      }
    } catch (err) {
      console.error('Failed to load SEO data', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSeoData();
  }, [fetchSeoData]);

  // Save Page SEO
  const savePageSEO = async (pageData) => {
    try {
      setLoading(true);
      const res = await fetch('/api.php?action=save_seo_page', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken || ''
        },
        credentials: 'include',
        body: JSON.stringify(pageData)
      });
      const result = await res.json();
      if (result.status === 'success') {
        showToast('SEO məlumatları uğurla saxlanıldı!', 'success');
        await fetchSeoData();
        return true;
      } else {
        showToast(result.message || 'Xəta baş verdi', 'error');
        return false;
      }
    } catch (e) {
      showToast('Bağlantı xətası baş verdi', 'error');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Delete Page SEO
  const deletePageSEO = async (pageKey) => {
    try {
      const res = await fetch('/api.php?action=delete_seo_page', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken || ''
        },
        credentials: 'include',
        body: JSON.stringify({ page_key: pageKey })
      });
      const result = await res.json();
      if (result.status === 'success') {
        showToast('Səhifə SEO qeydi silindi', 'success');
        await fetchSeoData();
        return true;
      }
    } catch (e) {
      showToast('Xəta baş verdi', 'error');
    }
    return false;
  };

  // Save Redirect
  const saveRedirect = async (redirectData) => {
    try {
      setLoading(true);
      const res = await fetch('/api.php?action=save_seo_redirect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken || ''
        },
        credentials: 'include',
        body: JSON.stringify(redirectData)
      });
      const result = await res.json();
      if (result.status === 'success') {
        showToast('Yönləndirmə (Redirect) yadda saxlandı', 'success');
        await fetchSeoData();
        return true;
      } else {
        showToast(result.message || 'Xəta baş verdi', 'error');
      }
    } catch (e) {
      showToast('Xəta baş verdi', 'error');
    } finally {
      setLoading(false);
    }
    return false;
  };

  // Delete Redirect
  const deleteRedirect = async (id) => {
    try {
      const res = await fetch('/api.php?action=delete_seo_redirect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken || ''
        },
        credentials: 'include',
        body: JSON.stringify({ id })
      });
      const result = await res.json();
      if (result.status === 'success') {
        showToast('Yönləndirmə silindi', 'success');
        await fetchSeoData();
        return true;
      }
    } catch (e) {
      showToast('Xəta baş verdi', 'error');
    }
    return false;
  };

  // Save Robots.txt
  const saveRobotsTxtContent = async (content) => {
    try {
      setLoading(true);
      const res = await fetch('/api.php?action=save_robots_txt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken || ''
        },
        credentials: 'include',
        body: JSON.stringify({ content })
      });
      const result = await res.json();
      if (result.status === 'success') {
        setRobotsTxt(content);
        showToast('robots.txt uğurla yeniləndi!', 'success');
        return true;
      } else {
        showToast(result.message || 'Xəta baş verdi', 'error');
      }
    } catch (e) {
      showToast('Xəta baş verdi', 'error');
    } finally {
      setLoading(false);
    }
    return false;
  };

  // Generate Sitemap
  const generateSitemap = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api.php?action=generate_sitemap', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken || ''
        },
        credentials: 'include'
      });
      const result = await res.json();
      if (result.status === 'success') {
        showToast(`Sitemap yeniləndi! ${result.url_count} URL əlavə olundu.`, 'success');
        return result;
      } else {
        showToast(result.message || 'Sitemap yaradıla bilmədi', 'error');
      }
    } catch (e) {
      showToast('Xəta baş verdi', 'error');
    } finally {
      setLoading(false);
    }
    return null;
  };

  return (
    <SEOContext.Provider
      value={{
        seoPages,
        seoRedirects,
        robotsTxt,
        loading,
        activeModule,
        setActiveModule,
        fetchSeoData,
        savePageSEO,
        deletePageSEO,
        saveRedirect,
        deleteRedirect,
        saveRobotsTxtContent,
        generateSitemap,
        coursesList,
        eventsList,
        communityTopics,
        coachesList,
        platformSettings
      }}
    >
      {children}
    </SEOContext.Provider>
  );
}

export function useSEOContext() {
  const ctx = useContext(SEOContext);
  if (!ctx) throw new Error('useSEOContext must be used within SEOProvider');
  return ctx;
}
