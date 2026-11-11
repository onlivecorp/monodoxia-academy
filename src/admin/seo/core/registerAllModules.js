import { seoRegistry } from './registry';
import MetaManagerModule from '../modules/meta-manager/MetaManagerModule';
import RedirectManagerModule from '../modules/redirect-manager/RedirectManagerModule';
import SitemapManagerModule from '../modules/sitemap-manager/SitemapManagerModule';
import RobotsEditorModule from '../modules/robots-editor/RobotsEditorModule';
import SchemaManagerModule from '../modules/schema-manager/SchemaManagerModule';
import SeoAuditModule from '../modules/seo-audit/SeoAuditModule';
import KeywordTrackerModule from '../modules/keyword-tracker/KeywordTrackerModule';
import AnalyticsModule from '../modules/analytics-integration/AnalyticsModule';

let registered = false;

export function registerDefaultSEOModules() {
  if (registered) return;

  seoRegistry.register({
    id: 'meta-manager',
    title: 'Meta & Başlıqlar',
    icon: 'title',
    description: 'Səhifə üzrə Title, Description və Open Graph idarəsi',
    order: 1,
    component: MetaManagerModule,
    permission: 'seo.manage'
  });

  seoRegistry.register({
    id: 'redirect-manager',
    title: 'Yönləndirmələr (301/302)',
    icon: 'alt_route',
    description: '301 və 302 URL yönləndirmələri və CSV ixrac/idxal',
    order: 2,
    component: RedirectManagerModule,
    permission: 'seo.manage'
  });

  seoRegistry.register({
    id: 'sitemap-manager',
    title: 'Sitemap.xml',
    icon: 'account_tree',
    description: 'Saytın XML xəritəsi və avtomatik generasiya',
    order: 3,
    component: SitemapManagerModule,
    permission: 'seo.manage'
  });

  seoRegistry.register({
    id: 'robots-editor',
    title: 'Robots.txt',
    icon: 'smart_toy',
    description: 'Robots.txt faylı, bot icazələri və şablonlar',
    order: 4,
    component: RobotsEditorModule,
    permission: 'seo.manage'
  });

  seoRegistry.register({
    id: 'schema-manager',
    title: 'JSON-LD Schema',
    icon: 'schema',
    description: 'Struktur məlumatlar və Google Rich Snippet redaktoru',
    order: 5,
    component: SchemaManagerModule,
    permission: 'seo.manage'
  });

  seoRegistry.register({
    id: 'seo-audit',
    title: 'SEO Audit',
    icon: 'health_and_safety',
    description: 'Texniki diaqnostika, səhvlər və tövsiyələr',
    order: 6,
    component: SeoAuditModule,
    permission: 'seo.view'
  });

  seoRegistry.register({
    id: 'keyword-tracker',
    title: 'Açar Sözlər',
    icon: 'manage_search',
    description: 'Hədəf ifadələrin siyahısı və monitorinqi',
    order: 7,
    component: KeywordTrackerModule,
    permission: 'seo.view'
  });

  seoRegistry.register({
    id: 'analytics-integration',
    title: 'Analitika & Doğrulama',
    icon: 'analytics',
    description: 'Google Search Console, GA4 və Meta Pixel parametrləri',
    order: 8,
    component: AnalyticsModule,
    permission: 'seo.manage'
  });

  registered = true;
}
