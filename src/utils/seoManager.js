/**
 * Monodoxia Academy - Dynamic SEO & Meta Tags Manager
 * Zero external dependencies, pure DOM-level reactive updates
 */

function setMetaTag(attr, attrVal, content) {
  if (content === undefined || content === null) return;
  let element = document.querySelector(`meta[${attr}="${attrVal}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attr, attrVal);
    document.head.appendChild(element);
  }
  element.setAttribute('content', String(content));
}

function setCanonicalTag(url) {
  if (!url) return;
  let element = document.querySelector('link[rel="canonical"]');
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', 'canonical');
    document.head.appendChild(element);
  }
  element.setAttribute('href', url);
}

function setHreflangTags(currentPath, supportedLangs = ['az', 'en', 'ru', 'tr'], siteOrigin = 'https://monodoxia.academy') {
  // Remove prior dynamic hreflangs
  document.querySelectorAll('link[rel="alternate"][data-mdx-seo]').forEach(el => el.remove());

  const cleanPath = currentPath === '/' || !currentPath ? '' : (currentPath.startsWith('/') ? currentPath : `/${currentPath}`);

  supportedLangs.forEach(lang => {
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', lang);
    link.setAttribute('data-mdx-seo', 'true');
    const href = lang === 'az' 
      ? `${siteOrigin}${cleanPath || '/'}` 
      : `${siteOrigin}${cleanPath || '/'}?lang=${lang}`;
    link.setAttribute('href', href);
    document.head.appendChild(link);
  });

  // x-default
  const defaultLink = document.createElement('link');
  defaultLink.setAttribute('rel', 'alternate');
  defaultLink.setAttribute('hreflang', 'x-default');
  defaultLink.setAttribute('data-mdx-seo', 'true');
  defaultLink.setAttribute('href', `${siteOrigin}${cleanPath || '/'}`);
  document.head.appendChild(defaultLink);
}

function setJsonLdScript(schemaObj) {
  let script = document.getElementById('mdx-seo-jsonld');
  if (!schemaObj) {
    if (script) script.remove();
    return;
  }
  if (!script) {
    script = document.createElement('script');
    script.id = 'mdx-seo-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  try {
    script.textContent = typeof schemaObj === 'string' ? schemaObj : JSON.stringify(schemaObj);
  } catch (e) {
    console.error('Invalid JSON-LD object', e);
  }
}

/**
 * Main SEO updater
 */
export function updatePageSEO(seoConfig = {}) {
  const {
    title,
    description,
    keywords,
    canonical,
    ogTitle,
    ogDescription,
    ogImage,
    ogType = 'website',
    siteName = 'Monodoxia Academy',
    robots = 'index, follow',
    jsonLd,
    currentPath = '/',
    supportedLangs = ['az', 'en', 'ru', 'tr'],
    siteOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://monodoxia.academy'
  } = seoConfig;

  // 1. Document Title
  if (title) {
    document.title = title;
  }

  // 2. Standard Meta Tags
  if (description) setMetaTag('name', 'description', description);
  if (keywords) setMetaTag('name', 'keywords', keywords);
  setMetaTag('name', 'robots', robots);

  // 3. Open Graph Tags
  const finalOgTitle = ogTitle || title;
  const finalOgDesc = ogDescription || description;
  const finalOgUrl = canonical || (typeof window !== 'undefined' ? window.location.href : `${siteOrigin}${currentPath}`);
  const finalOgImage = ogImage || `${siteOrigin}/favicon.svg`;

  if (finalOgTitle) setMetaTag('property', 'og:title', finalOgTitle);
  if (finalOgDesc) setMetaTag('property', 'og:description', finalOgDesc);
  if (finalOgUrl) setMetaTag('property', 'og:url', finalOgUrl);
  if (finalOgImage) setMetaTag('property', 'og:image', finalOgImage);
  setMetaTag('property', 'og:type', ogType);
  setMetaTag('property', 'og:site_name', siteName);

  // 4. Twitter Card Tags
  setMetaTag('name', 'twitter:card', 'summary_large_image');
  if (finalOgTitle) setMetaTag('name', 'twitter:title', finalOgTitle);
  if (finalOgDesc) setMetaTag('name', 'twitter:description', finalOgDesc);
  if (finalOgImage) setMetaTag('name', 'twitter:image', finalOgImage);

  // 5. Canonical & Hreflang
  const finalCanonical = canonical || `${siteOrigin}${currentPath === '/' || !currentPath ? '/' : currentPath.startsWith('/') ? currentPath : `/${currentPath}`}`;
  setCanonicalTag(finalCanonical);
  setHreflangTags(currentPath, supportedLangs, siteOrigin);

  // 6. JSON-LD Structured Data
  if (jsonLd) {
    setJsonLdScript(jsonLd);
  } else {
    // Default Organization & WebSite JSON-LD
    const defaultSchema = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "EducationalOrganization",
          "@id": `${siteOrigin}/#organization`,
          "name": siteName,
          "url": siteOrigin,
          "logo": `${siteOrigin}/assets/header_logo.svg`,
          "description": description || "Monodoxia Academy — fərdi inkişaf, kouçinq və psixologiya platforması.",
          "sameAs": [
            "https://www.instagram.com/monodoxia.academy",
            "https://www.linkedin.com/company/monodoxia-academy"
          ]
        },
        {
          "@type": "WebSite",
          "@id": `${siteOrigin}/#website`,
          "url": siteOrigin,
          "name": siteName,
          "publisher": { "@id": `${siteOrigin}/#organization` },
          "inLanguage": ["az", "en", "ru", "tr"]
        }
      ]
    };
    setJsonLdScript(defaultSchema);
  }
}
