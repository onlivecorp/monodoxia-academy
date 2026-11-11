import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useApp } from '../../../context/AppContext';

const SEOContext = createContext(null);

export function SEOProvider({ children }) {
  const {
    showToast,
    apiCall,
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

  // Fetch initial SEO data via centralized apiCall
  const fetchSeoData = useCallback(async () => {
    try {
      setLoading(true);
      const [data, rData] = await Promise.all([
        apiCall('get_all', null, 'GET'),
        apiCall('get_robots_txt', null, 'GET')
      ]);
      if (data?.seo_pages) setSeoPages(data.seo_pages);
      if (data?.seo_redirects) setSeoRedirects(data.seo_redirects);
      if (rData?.content) setRobotsTxt(rData.content);
    } catch (err) {
      console.error('Failed to load SEO data', err);
    } finally {
      setLoading(false);
    }
  }, [apiCall]);

  useEffect(() => {
    fetchSeoData();
  }, [fetchSeoData]);

  // Save Page SEO
  const savePageSEO = async (pageData) => {
    try {
      setLoading(true);
      const result = await apiCall('save_seo_page', pageData);
      if (result?.status === 'success') {
        showToast('SEO məlumatları uğurla saxlanıldı!', 'success');
        await fetchSeoData();
        return true;
      }
      showToast(result?.message || 'Xəta baş verdi', 'error');
      return false;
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
      const result = await apiCall('delete_seo_page', { page_key: pageKey });
      if (result?.status === 'success') {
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
      const result = await apiCall('save_seo_redirect', redirectData);
      if (result?.status === 'success') {
        showToast('Yönləndirmə (Redirect) yadda saxlandı', 'success');
        await fetchSeoData();
        return true;
      }
      showToast(result?.message || 'Xəta baş verdi', 'error');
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
      const result = await apiCall('delete_seo_redirect', { id });
      if (result?.status === 'success') {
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
      const result = await apiCall('save_robots_txt', { content });
      if (result?.status === 'success') {
        setRobotsTxt(content);
        showToast('robots.txt uğurla yeniləndi!', 'success');
        return true;
      }
      showToast(result?.message || 'Xəta baş verdi', 'error');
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
      const result = await apiCall('generate_sitemap', {});
      if (result?.status === 'success') {
        showToast(`Sitemap yeniləndi! ${result.url_count} URL əlavə olundu.`, 'success');
        return result;
      }
      showToast(result?.message || 'Sitemap yaradıla bilmədi', 'error');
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
