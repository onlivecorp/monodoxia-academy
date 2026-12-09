import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  COURSES,
  COACHES,
  COMMUNITY_TOPICS,
  EVENTS,
  AREAS,
  INITIAL_PILLARS,
  INITIAL_TESTIMONIALS,
  INITIAL_FAQS,
  INITIAL_HOME_CONTENT,
  DEFAULT_NAVBAR_ITEMS,
  INITIAL_COACH_REVIEWS
} from '../data/mockData';
import {
  INITIAL_APPLICATIONS,
  INITIAL_FORM_FIELDS,
  INITIAL_NOTIFICATIONS
} from '../data/applicationData';
import { INITIAL_CATEGORIES } from '../data/categoryData';
import {
  PERMISSION_MODULES,
  ALL_PERMISSION_KEYS,
  INITIAL_ROLES
} from '../data/rbacData';
import {
  DEFAULT_PAGE_SLUGS,
  PAGE_DEFINITIONS,
  VALID_PAGE_IDS,
  resolvePageSlug,
  resolvePageUrl,
  resolvePageFromLocation,
  sanitizeSlug
} from '../utils/pageRouter';
import { prepareCompressedImage } from '../admin/services/adminApi';

const INITIAL_USERS = [
  { id: 'u7', name: 'Admin Baş Koordinator', email: 'admin@monodoxia.academy', role: 'Admin', tier: 'VIP', status: 'Aktiv', joinedDate: '2025-01-01' },
  { 
    id: 'u-nargiz', 
    name: 'Nərgiz Qasımova', 
    email: 'nargiz.qasimova@monodoxia.academy', 
    role: 'Kouç', 
    tier: 'VIP', 
    status: 'Aktiv', 
    joinedDate: '2025-01-10',
    avatar: '/images/coaches/coach-nargiz.jpg'
  }
];

const generateSecureId = (prefix = '') => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return prefix ? `${prefix}-${crypto.randomUUID()}` : crypto.randomUUID();
  }
  return `${prefix ? prefix + '-' : ''}${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
};

const INITIAL_SETTINGS = {
  siteTitle: "Monodoxia Academy",
  subtitle: "Fərdi İnkişaf və Psixologiya Mərkəzi",
  currency: "AZN (₼)",
  defaultLang: "az",
  contactEmail: "contact@monodoxia.academy",
  contactPhone: "+994 (12) 490 88 00",
  showSafetyBanner: true,
  safetyText: "Monodoxia Academy təhsil, fərdi inkişaf və kouçinq platformasıdır. Təqdim edilən proqramlar və materiallar tibbi, psixiatrik və ya kliniki diaqnostika və müalicəni əvəz etmir.",
  maintenanceMode: false,
  allowRegistrations: true,
  pageSlugs: { ...DEFAULT_PAGE_SLUGS },
  // Contact Page Settings
  contactTitle: "Bizimlə əlaqə saxlayın",
  contactSubtitle: "Sual, təklif və əməkdaşlıq üçün bizimlə əlaqə saxlayın. Komandamız ən qısa zamanda sizə cavab verəcəkdir.",
  contactAddress: "Nizami küçəsi 142, İntellektual İnkişaf Mərkəzi, Bakı, Azərbaycan",
  contactWorkHours: "Bazar ertəsi – Şənbə: 09:00 – 19:00",
  contactCardsVisible: true,
  contactPageActive: true,
  contactMapEmbed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3039.4284941913495!2d49.8452643!3d40.3771911!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40307da829c9ef71%3A0xe67cb56d05eb3e8!2sNizami%20St%2C%20Baku!5e0!3m2!1sen!2saz!4v1716000000000!5m2!1sen!2saz",
  contactSocials: [
    { id: 'instagram', name: 'Instagram', url: 'https://instagram.com/monodoxia.academy', icon: 'photo_camera', active: true, order: 1 },
    { id: 'linkedin', name: 'LinkedIn', url: 'https://linkedin.com/company/monodoxia', icon: 'work', active: true, order: 2 },
    { id: 'facebook', name: 'Facebook', url: 'https://facebook.com/monodoxia.academy', icon: 'public', active: true, order: 3 },
    { id: 'telegram', name: 'Telegram', url: 'https://t.me/monodoxia', icon: 'send', active: true, order: 4 },
    { id: 'whatsapp', name: 'WhatsApp', url: 'https://wa.me/994124908800', icon: 'chat', active: true, order: 5 }
  ],
  contactFormSettings: {
    isActive: true,
    showPhone: true,
    requirePhone: false,
    showSubject: true,
    requireSubject: true,
    targetEmail: 'contact@monodoxia.academy',
    successMessage: 'Mesajınız uğurla qəbul edildi! Ən qısa zamanda sizinlə əlaqə saxlayacağıq.',
    errorMessage: 'Mesaj göndərilərkən xəta baş verdi. Zəhmət olmasa bir az sonra yenidən cəhd edin.',
    antiSpamEnabled: true
  },
  maintenanceTitle: "Planlaşdırılmış Texniki Təkmilləşdirmə",
  maintenanceDesc: "Hörmətli ziyarətçi, Monodoxia Academy platformasında təhsil, analitika və təhlükəsizlik sistemlərini yeniləmək məqsədilə planlaşdırılmış texniki təkmilləşdirmə işləri aparılır. Sistem ən qısa zamanda yenidən tam fəaliyyətini bərpa edəcəkdir.",
  maintenanceNotice: "Tezliklə Aktiv",
  maintenanceTranslations: {
    az: {
      title: "Planlaşdırılmış Texniki Təkmilləşdirmə",
      desc: "Hörmətli ziyarətçi, Monodoxia Academy platformasında təhsil, analitika və təhlükəsizlik sistemlərini yeniləmək məqsədilə planlaşdırılmış texniki təkmilləşdirmə işləri aparılır. Sistem ən qısa zamanda yenidən tam fəaliyyətini bərpa edəcəkdir.",
      notice: "Tezliklə Aktiv"
    },
    en: {
      title: "Scheduled System Maintenance",
      desc: "Dear visitor, scheduled maintenance is currently underway to enhance learning, analytics, and security systems. We will be back online shortly.",
      notice: "Back Soon"
    },
    ru: {
      title: "Плановое техническое обслуживание",
      desc: "Уважаемый посетитель, на платформе Monodoxia Academy проводятся плановые технические работы для улучшения систем безопасности и качества. Скоро мы вернемся к работе.",
      notice: "Скоро открытие"
    },
    tr: {
      title: "Planlı Bakım ve Güncelleme",
      desc: "Değerli ziyaretçimiz, Monodoxia Academy platformunda eğitim, analitik ve güvenlik sistemlerini geliştirmek amacıyla teknik bakım çalışmaları yürütülmektedir. Çok yakında yeniden hizmetinizdeyiz.",
      notice: "Yakında Aktif"
    }
  }
};

const INITIAL_CLUB_TIERS = [
  {
    id: "free",
    name: "Giriş (Free)",
    desc: "İctimai müzakirələrə və vebinarlara dinləyici kimi giriş",
    price: "0",
    period: "Ömürlük",
    features: ["Açıq bloq yazılarına və ictimai müzakirələrə giriş", "Aylıq ümumi vebinarlara dinləyici qismində qatılmaq", "Bülleten və psixoloji bələdçi bildirişləri"],
    active: true,
    translations: {
      az: {
        name: "Giriş (Free)",
        desc: "İctimai müzakirələrə və vebinarlara dinləyici kimi giriş",
        period: "Ömürlük",
        features: ["Açıq bloq yazılarına və ictimai müzakirələrə giriş", "Aylıq ümumi vebinarlara dinləyici qismində qatılmaq", "Bülleten və psixoloji bələdçi bildirişləri"]
      },
      en: {
        name: "Intro (Free)",
        desc: "Access to public discussions and webinars as an attendee",
        period: "Lifetime",
        features: ["Access to public blog posts and community discussions", "Attend monthly general webinars as a listener", "Newsletter and psychological guide updates"]
      },
      tr: {
        name: "Giriş (Ücretsiz)",
        desc: "Halka açık tartışmalara ve webinarlara dinleyici olarak erişim",
        period: "Ömür boyu",
        features: ["Açık blog yazılarına ve topluluk tartışmalarına erişim", "Aylık genel webinarlara dinleyici olarak katılma", "Bülten ve psikolojik rehber bildirimleri"]
      },
      ru: {
        name: "Вводный (Free)",
        desc: "Доступ к открытым статьям, обсуждениям и вебинарам в качестве слушателя",
        period: "Бессрочно",
        features: ["Доступ к открытым статьям блога и обсуждениям", "Участие в ежемесячных вебинарах в качестве слушателя", "Рассылка и уведомления психологических гидов"]
      }
    }
  },
  {
    id: "basic",
    name: "Basic Üzv",
    desc: "Aylıq ümumi sessiyalar, rəqəmsal materiallar və qrup",
    price: "45",
    period: "/ aylıq",
    features: ["Zənginlər Klubu standart müzakirə platforması", "20+ saatlıq səsli meditasiya kitabxanası", "Kurslara 10% daimi tələbə endirimi", "Ayda 1 canlı sual-cavab sessiyası"],
    active: true,
    translations: {
      az: {
        name: "Basic Üzv",
        desc: "Aylıq ümumi sessiyalar, rəqəmsal materiallar və qrup",
        period: "/ aylıq",
        features: ["Zənginlər Klubu standart müzakirə platforması", "20+ saatlıq səsli meditasiya kitabxanası", "Kurslara 10% daimi tələbə endirimi", "Ayda 1 canlı sual-cavab sessiyası"]
      },
      en: {
        name: "Basic Resident",
        desc: "Monthly community sessions, digital resources, and group discussions",
        period: "/ monthly",
        features: ["Wealth Club standard discussion platform", "20+ hours of audio meditation library", "10% permanent student discount on courses", "1 live Q&A session per month"]
      },
      tr: {
        name: "Basic Üye",
        desc: "Aylık topluluk oturumları, dijital materyaller ve grup etkileşimi",
        period: "/ aylık",
        features: ["Zenginler Kulübü standart tartışma platformu", "20+ saatlik sesli meditasyon kütüphanesi", "Kurslarda %10 sürekli öğrenci indirimi", "Ayda 1 canlı soru-cevap oturumu"]
      },
      ru: {
        name: "Базовый резидент",
        desc: "Ежемесячные общие сессии, библиотека материалов и общение в группе",
        period: "/ месяц",
        features: ["Стандартная дискуссионная платформа Клуба Богатых", "20+ часов аудиомедитаций в библиотеке", "Постоянная скидка 10% на курсы", "1 живая сессия вопросов и ответов в месяц"]
      }
    }
  },
  {
    id: "premium",
    name: "Premium Üzv",
    desc: "Bütün masterklaslar, qapalı icma və VIP şəbəkə",
    price: "95",
    period: "/ aylıq",
    popular: true,
    offer: "İlk ödənişə 2 ay HƏDİYYƏ",
    features: ["Bütün canlı klub tədbirləri və masterklaslar", "Telegram VIP məxfi müzakirə otağı", "Kurslara 25% fərdi endirim", "Aylıq 1 fərdi diaqnostik orientasiya", "Tam 100+ saatlıq meditasiya və video arxivi"],
    active: true,
    translations: {
      az: {
        name: "Premium Üzv",
        desc: "Bütün masterklaslar, qapalı icma və VIP şəbəkə",
        period: "/ aylıq",
        offer: "İlk ödənişə 2 ay HƏDİYYƏ",
        features: ["Bütün canlı klub tədbirləri və masterklaslar", "Telegram VIP məxfi müzakirə otağı", "Kurslara 25% fərdi endirim", "Aylıq 1 fərdi diaqnostik orientasiya", "Tam 100+ saatlıq meditasiya və video arxivi"]
      },
      en: {
        name: "Premium Resident",
        desc: "All masterclasses, private community, and exclusive VIP network",
        period: "/ monthly",
        offer: "2 months free with initial billing",
        features: ["All live club events and masterclasses", "Telegram VIP private discussion group", "25% personal discount on courses", "1 monthly individual diagnostic orientation", "Full 100+ hours meditation and video archive"]
      },
      tr: {
        name: "Premium Üye",
        desc: "Tüm masterclass'lar, kapalı topluluk ve özel VIP ağı",
        period: "/ aylık",
        offer: "İlk ödemede 2 ay HEDİYE",
        features: ["Tüm canlı kulüp etkinlikleri ve masterclasslar", "Telegram VIP gizli tartışma odası", "Kurslarda %25 kişisel indirim", "Ayda 1 bireysel diagnostik oryantasyon", "Tam 100+ saatlik meditasyon ve video arşivi"]
      },
      ru: {
        name: "Премиум резидент",
        desc: "Все мастер-классы, закрытое сообщество и приватная VIP-сеть",
        period: "/ месяц",
        offer: "2 месяца в подарок при первой оплате",
        features: ["Все живые клубные мероприятия и мастер-классы", "Закрытая VIP группа в Telegram", "Персональная скидка 25% на курсы", "1 индивидуальная диагностическая ориентация в месяц", "Полный архив 100+ часов медитаций и видео"]
      }
    }
  },
  {
    id: "vip",
    name: "VIP Salon",
    desc: "Fərdi kouçinq sessiyaları və təsisçi ilə birbaşa əlaqə",
    price: "250",
    period: "/ aylıq",
    features: ["Bütün Premium imtiyazlar daxil", "Hər ay 2 fərdi ICF kouçinq sessiyası", "Oflayn illik retreat və düşərgələrə prioritet giriş", "Şəxsi inkişaf mentoru və 24/7 dəstək xətti"],
    active: true,
    translations: {
      az: {
        name: "VIP Salon",
        desc: "Fərdi kouçinq sessiyaları və təsisçi ilə birbaşa əlaqə",
        period: "/ aylıq",
        features: ["Bütün Premium imtiyazlar daxil", "Hər ay 2 fərdi ICF kouçinq sessiyası", "Oflayn illik retreat və düşərgələrə prioritet giriş", "Şəxsi inkişaf mentoru və 24/7 dəstək xətti"]
      },
      en: {
        name: "VIP Lounge",
        desc: "1-on-1 coaching sessions and direct mentorship with founders",
        period: "/ monthly",
        features: ["All Premium benefits included", "2 personal ICF coaching sessions each month", "Priority access to annual offline retreats and camps", "Personal development mentor and 24/7 support line"]
      },
      tr: {
        name: "VIP Salon",
        desc: "Birebir koçluk seansları ve kurucu mentörlerle doğrudan temas",
        period: "/ aylık",
        features: ["Tüm Premium ayrıcalıklar dahil", "Her ay 2 bireysel ICF koçluk seansı", "Yıllık inziva ve kamplara öncelikli erişim", "Kişisel gelişim mentoru ve 7/24 destek hattı"]
      },
      ru: {
        name: "VIP Салон",
        desc: "Индивидуальные коуч-сессии и прямое наставничество основателей",
        period: "/ месяц",
        features: ["Все привилегии Premium включены", "2 индивидуальные сессии ICF-коучинга каждый месяц", "Приоритетный доступ к ежегодным выездным ретритам", "Персональный ментор развития и поддержка 24/7"]
      }
    }
  }
];

const INITIAL_SQL_CONFIG = {
  engine: "MySQL / MariaDB (cPanel / DirectAdmin / Plesk)",
  host: "localhost",
  port: "3306",
  database: "monodoxia_academy_db",
  username: "monodoxia_user",
  password: "••••••••••••",
  charset: "utf8mb4_unicode_ci",
  ssl: false,
  maxConnections: 25,
  timeoutMs: 5000,
  tablePrefix: "mdx_",
  status: "Qoşulub (22ms)",
  lastTested: new Date().toLocaleTimeString('az-AZ')
};

const AppContext = createContext();

export function safeSetLocalStorage(key, val) {
  try {
    const serialized = typeof val === 'string' ? val : JSON.stringify(val);
    localStorage.setItem(key, serialized);
  } catch (err) {
    console.warn(`localStorage save failed for ${key} (QuotaExceededError protection):`, err);
    // Quota management: purge heavy base64 images and temporary caches
    try {
      localStorage.removeItem('monodoxia_coach_images');
      localStorage.removeItem('monodoxia_recent_searches_v1');
    } catch (e) {}

    if (key === 'monodoxia_admin_events' && Array.isArray(val)) {
      try {
        const stripped = val.map(ev => ({
          ...ev,
          image: (ev && typeof ev.image === 'string' && ev.image.startsWith('data:')) ? '' : (ev?.image || '')
        }));
        localStorage.setItem(key, JSON.stringify(stripped));
      } catch (e2) {}
    } else if (key === 'monodoxia_coaches' && Array.isArray(val)) {
      try {
        const stripped = val.map(c => ({
          ...c,
          image: (c && typeof c.image === 'string' && c.image.startsWith('data:')) ? '' : (c?.image || ''),
          avatar: (c && typeof c.avatar === 'string' && c.avatar.startsWith('data:')) ? '' : (c?.avatar || '')
        }));
        localStorage.setItem(key, JSON.stringify(stripped));
      } catch (e3) {}
    }
  }
}

export function AppProvider({ children }) {
  // Current User Session
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('monodoxia_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  // SQL Database Configuration for Hostings
  const [sqlConfig, setSqlConfig] = useState(() => {
    const saved = localStorage.getItem('monodoxia_sql_config');
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...parsed,
        password: parsed?.password ? '••••••••••••' : ''
      };
    }
    return INITIAL_SQL_CONFIG;
  });

  // Course progress tracking
  const [progress, setProgress] = useState(() => {
    const saved = localStorage.getItem('monodoxia_progress');
    return saved ? JSON.parse(saved) : {
      'course-1': { completedLessons: ['l1-1', 'l1-2'], percent: 33 },
      'course-2': { completedLessons: [], percent: 0 },
      'course-3': { completedLessons: [], percent: 0 },
      'course-4': { completedLessons: [], percent: 0 }
    };
  });

  const [certificates, setCertificates] = useState(() => {
    const saved = localStorage.getItem('monodoxia_certificates');
    return saved ? JSON.parse(saved) : [];
  });

  const [bookings, setBookings] = useState(() => {
    const saved = localStorage.getItem('monodoxia_bookings');
    return saved ? JSON.parse(saved) : [];
  });

  // Manual time blocks by expert (separate from reservations)
  const [timeBlocks, setTimeBlocks] = useState(() => {
    try {
      const saved = localStorage.getItem('monodoxia_time_blocks');
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });

  const [userTier, setUserTier] = useState(() => {
    const saved = localStorage.getItem('monodoxia_tier');
    if (!saved) return 'Free';
    if (saved.startsWith('{') || saved.startsWith('"')) {
      try {
        const parsed = JSON.parse(saved);
        if (typeof parsed === 'object' && parsed !== null) {
          return parsed.id || parsed.name || 'Free';
        }
        return String(parsed);
      } catch (e) {
        return 'Free';
      }
    }
    return saved;
  });

  const [safetyAck, setSafetyAck] = useState(() => {
    return localStorage.getItem('monodoxia_safety_ack') === 'true';
  });

  // Dynamic Collections (Editable in Admin Panel)
  const [usersList, setUsersList] = useState(() => {
    const saved = localStorage.getItem('monodoxia_admin_users');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
        return INITIAL_USERS;
      } catch (e) {
        return INITIAL_USERS;
      }
    }
    return INITIAL_USERS;
  });

  // Dynamic Roles & RBAC (Role-Based Access Control)
  const [rolesList, setRolesList] = useState(() => {
    const saved = localStorage.getItem('monodoxia_admin_roles');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return INITIAL_ROLES;
  });

  const [coursesList, setCoursesList] = useState(() => {
    const saved = localStorage.getItem('monodoxia_admin_courses');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return (COURSES && Array.isArray(COURSES) && COURSES.length > 0) ? COURSES : [];
  });

  // Centralized Taxonomy & Categories
  const [categoriesList, setCategoriesList] = useState(() => {
    const saved = localStorage.getItem('monodoxia_admin_categories');
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  const [clubTiersList, setClubTiersList] = useState(() => {
    const saved = localStorage.getItem('monodoxia_admin_tiers');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const cleanField = (val, fallback) => {
            if (typeof val === 'string' && val.trim() !== '' && !val.includes('???') && !val.includes('D~')) {
              return val;
            }
            return fallback || '';
          };
          const cleanFeatures = (arr, fallbackArr) => {
            if (Array.isArray(arr) && arr.length > 0 && !arr.some(s => typeof s === 'string' && (s.includes('???') || s.includes('D~')))) {
              return arr;
            }
            return fallbackArr || [];
          };

          return parsed.map((item, idx) => {
            const canonical = INITIAL_CLUB_TIERS.find(t => t.id === item.id) || INITIAL_CLUB_TIERS[idx];
            if (!canonical) return item;
            const itemTrans = item.translations || {};
            const canTrans = canonical.translations || {};

            return {
              ...canonical,
              ...item,
              translations: {
                az: {
                  ...(canTrans.az || {}),
                  ...(itemTrans.az || {}),
                  name: cleanField(itemTrans.az?.name, canTrans.az?.name || canonical.name),
                  desc: cleanField(itemTrans.az?.desc, canTrans.az?.desc || canonical.desc),
                  features: cleanFeatures(itemTrans.az?.features, canTrans.az?.features || canonical.features)
                },
                en: {
                  ...(canTrans.en || {}),
                  ...(itemTrans.en || {}),
                  name: cleanField(itemTrans.en?.name, canTrans.en?.name),
                  desc: cleanField(itemTrans.en?.desc, canTrans.en?.desc),
                  features: cleanFeatures(itemTrans.en?.features, canTrans.en?.features)
                },
                tr: {
                  ...(canTrans.tr || {}),
                  ...(itemTrans.tr || {}),
                  name: cleanField(itemTrans.tr?.name, canTrans.tr?.name),
                  desc: cleanField(itemTrans.tr?.desc, canTrans.tr?.desc),
                  features: cleanFeatures(itemTrans.tr?.features, canTrans.tr?.features)
                },
                ru: {
                  ...(canTrans.ru || {}),
                  ...(itemTrans.ru || {}),
                  name: cleanField(itemTrans.ru?.name, canTrans.ru?.name),
                  desc: cleanField(itemTrans.ru?.desc, canTrans.ru?.desc),
                  features: cleanFeatures(itemTrans.ru?.features, canTrans.ru?.features)
                }
              }
            };
          });
        }
      } catch (e) {}
    }
    return INITIAL_CLUB_TIERS;
  });

  const [eventsList, setEventsList] = useState(() => {
    try {
      const saved = localStorage.getItem('monodoxia_admin_events');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Error reading monodoxia_admin_events from localStorage:', e);
    }
    return (EVENTS && Array.isArray(EVENTS) && EVENTS.length > 0) ? EVENTS : [];
  });

  const [communityTopics, setCommunityTopics] = useState(() => {
    const saved = localStorage.getItem('monodoxia_admin_topics');
    if (saved !== null) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return (COMMUNITY_TOPICS && Array.isArray(COMMUNITY_TOPICS)) ? COMMUNITY_TOPICS : [];
  });

  const [platformSettings, setPlatformSettings] = useState(() => {
    const saved = localStorage.getItem('monodoxia_admin_settings');
    return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
  });

  // Home Page Dynamic Content & Blocks (CMS)
  const [homeContent, setHomeContent] = useState(() => {
    try {
      const saved = localStorage.getItem('monodoxia_home_content');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          if (!parsed.navbar || !Array.isArray(parsed.navbar.items) || parsed.navbar.items.length === 0) {
            parsed.navbar = {
              ...(parsed.navbar || {}),
              items: DEFAULT_NAVBAR_ITEMS
            };
          } else {
            parsed.navbar.items = parsed.navbar.items.map(item => {
              const isContact = item.id === 'elaqe' || item.pageId === 'elaqe' ||
                (typeof item.href === 'string' && item.href.includes('elaqe')) ||
                (typeof item.label === 'string' && (item.label.toLowerCase().includes('əlaqə') || item.label.toLowerCase().includes('elaqe')));
              const def = isContact
                ? DEFAULT_NAVBAR_ITEMS.find(d => d.id === 'elaqe')
                : DEFAULT_NAVBAR_ITEMS.find(d => d.id === item.id);
              if (def) {
                const mergedTrans = {
                  ...(def.translations || {}),
                  ...(item.translations || {})
                };
                if (!mergedTrans.ru || mergedTrans.ru === 'Əlaqə' || mergedTrans.ru === mergedTrans.az) {
                  mergedTrans.ru = def.translations.ru;
                }
                return {
                  ...def,
                  ...item,
                  id: isContact ? 'elaqe' : item.id,
                  pageId: isContact ? 'elaqe' : (item.pageId || def.pageId),
                  type: isContact ? 'internal' : (item.type || def.type),
                  href: isContact ? '/elaqe' : (item.href || def.href),
                  labelKey: item.labelKey || def.labelKey,
                  translations: mergedTrans
                };
              }
              return item;
            });
            if (!parsed.navbar.items.some(i => i.id === 'services' || i.pageId === 'services' || (typeof i.href === 'string' && i.href.includes('xidmet')))) {
              const defServices = DEFAULT_NAVBAR_ITEMS.find(d => d.id === 'services');
              if (defServices) parsed.navbar.items.unshift(defServices);
            }
            if (!parsed.navbar.items.some(i => i.id === 'elaqe' || i.pageId === 'elaqe')) {
              const defElaqe = DEFAULT_NAVBAR_ITEMS.find(d => d.id === 'elaqe');
              if (defElaqe) parsed.navbar.items.push(defElaqe);
            }
          }
          if (parsed.areas) {
            const defAreasTrans = INITIAL_HOME_CONTENT.areas?.translations || {};
            parsed.areas.translations = {
              az: { ...(defAreasTrans.az || {}), ...(parsed.areas.translations?.az || {}) },
              en: { ...(defAreasTrans.en || {}), ...(parsed.areas.translations?.en || {}) },
              tr: { ...(defAreasTrans.tr || {}), ...(parsed.areas.translations?.tr || {}) },
              ru: { ...(defAreasTrans.ru || {}), ...(parsed.areas.translations?.ru || {}) }
            };
            if (Array.isArray(parsed.areas.items) && parsed.areas.items.length > 0) {
              const hasDummy = parsed.areas.items.some(i => i.title && (i.title.startsWith('New Area') || i.title.startsWith('Yeni Sahə')));
              if (hasDummy) {
                parsed.areas.items = AREAS;
              }
            }
          }
          if (parsed.club) {
            const defClubTrans = INITIAL_HOME_CONTENT.club?.translations || {};
            parsed.club.translations = {
              az: { ...(defClubTrans.az || {}), ...(parsed.club.translations?.az || {}) },
              en: { ...(defClubTrans.en || {}), ...(parsed.club.translations?.en || {}) },
              tr: { ...(defClubTrans.tr || {}), ...(parsed.club.translations?.tr || {}) },
              ru: { ...(defClubTrans.ru || {}), ...(parsed.club.translations?.ru || {}) }
            };
          }
          return parsed;
        }
      }
    } catch (e) {}
    return INITIAL_HOME_CONTENT;
  });

  const [pillarsList, setPillarsList] = useState(() => {
    const saved = localStorage.getItem('monodoxia_pillars');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item, idx) => {
            const canonical = INITIAL_PILLARS.find(p => p.id === item.id) || INITIAL_PILLARS[idx];
            if (!canonical) return item;
            return {
              ...canonical,
              ...item,
              translations: {
                az: { ...(canonical.translations?.az || {}), ...(item.translations?.az || {}) },
                en: { ...(canonical.translations?.en || {}), ...(item.translations?.en || {}) },
                tr: { ...(canonical.translations?.tr || {}), ...(item.translations?.tr || {}) },
                ru: { ...(canonical.translations?.ru || {}), ...(item.translations?.ru || {}) }
              }
            };
          });
        }
      } catch (e) {}
    }
    return INITIAL_PILLARS;
  });

  const isDummyAreaVal = (v) => {
    if (!v || typeof v !== 'string') return true;
    const s = v.trim();
    return (
      s === '' ||
      s.startsWith('New Area') ||
      s.startsWith('Yeni Sahə') ||
      s.startsWith('Yeni Alan') ||
      s.startsWith('Новая Сфера') ||
      s.includes('/ PILLAR') ||
      s.includes('/ ALAN') ||
      s.includes('/ СФЕРА') ||
      s.includes('Detailed information about this personal') ||
      s.includes('gelişim boyutu ve tematik modül hakkında') ||
      s.includes('направлении личностного роста')
    );
  };

  const findCanonicalAreaForApp = (itm, idx) => {
    if (!itm) return AREAS[idx] || AREAS[0];
    const t = String(itm.title || itm.translations?.az?.title || '').toLowerCase();
    if (t.includes('tanıma') || t.includes('fərqindəlik')) return AREAS[0];
    if (t.includes('emosional') || t.includes('zəka') || t.includes('eq')) return AREAS[1];
    if (t.includes('münasibət') || t.includes('ünsiyyət')) return AREAS[2];
    if (t.includes('mənəvi') || t.includes('həyat')) return AREAS[7];
    if (t.includes('məqsəd') || t.includes('motivasiya')) return AREAS[3];
    if (t.includes('stress') || t.includes('tarazlıq') || t.includes('sükut') || t.includes('meditasiya')) return AREAS[4];
    if (t.includes('özünəinam') || t.includes('sərhəd')) return AREAS[5];
    if (t.includes('karyera') || t.includes('liderlik')) return AREAS[6];
    if (itm.id) {
      const byId = AREAS.find(a => a.id === itm.id);
      if (byId) return byId;
    }
    return AREAS[idx] || AREAS[0];
  };

  const sanitizeAreasList = (list) => {
    if (!Array.isArray(list) || list.length === 0) return AREAS;
    return list.map((item, idx) => {
      const canonical = findCanonicalAreaForApp(item, idx);
      const itemTrans = item.translations || {};

      const sanitizeLang = (langCode) => {
        const transL = itemTrans[langCode] || {};
        const canonL = canonical.translations?.[langCode] || {};
        return {
          number: !isDummyAreaVal(transL.number) ? transL.number : (canonL.number || item.number || canonical.number),
          title: !isDummyAreaVal(transL.title) ? transL.title : (canonL.title || item.title || canonical.title),
          desc: !isDummyAreaVal(transL.desc) ? transL.desc : (canonL.desc || item.desc || canonical.desc),
          btnText: !isDummyAreaVal(transL.btnText) ? transL.btnText : (canonL.btnText || item.btnText || canonical.btnText || 'Kəşf et')
        };
      };

      return {
        ...canonical,
        ...item,
        title: item.title && !isDummyAreaVal(item.title) ? item.title : canonical.title,
        number: item.number && !isDummyAreaVal(item.number) ? item.number : canonical.number,
        desc: item.desc && !isDummyAreaVal(item.desc) ? item.desc : canonical.desc,
        btnText: item.btnText && !isDummyAreaVal(item.btnText) ? item.btnText : (canonical.btnText || 'Kəşf et'),
        translations: {
          az: {
            number: itemTrans.az?.number || item.number || canonical.number,
            title: itemTrans.az?.title || item.title || canonical.title,
            desc: itemTrans.az?.desc || item.desc || canonical.desc,
            btnText: itemTrans.az?.btnText || item.btnText || canonical.btnText || 'Kəşf et'
          },
          en: sanitizeLang('en'),
          tr: sanitizeLang('tr'),
          ru: sanitizeLang('ru')
        }
      };
    });
  };

  const [areasList, setAreasList] = useState(() => {
    const saved = localStorage.getItem('monodoxia_areas');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return sanitizeAreasList(parsed);
        }
      } catch (e) {}
    }
    return AREAS;
  });

  const [coachesList, setCoachesList] = useState(() => {
    const saved = localStorage.getItem('monodoxia_coaches');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(c => {
            const seed = COACHES.find(sc => sc.id === c.id || (sc.name && c.name && sc.name.toLowerCase().trim() === c.name.toLowerCase().trim()));
            const mergedCustomCerts = (c.customCertificates && c.customCertificates.length > 0) 
              ? c.customCertificates 
              : (seed?.customCertificates || []);
            const cleanAvail = (Array.isArray(c.availableSlots) ? c.availableSlots : (Array.isArray(c.available_slots) ? c.available_slots : []))
              .filter(s => s !== 'Sabah 15:00' && s !== 'Cümə 18:00');
            const cleanSched = (Array.isArray(c.scheduleSlots) ? c.scheduleSlots : [])
              .filter(s => {
                const lbl = typeof s === 'string' ? s : s?.label;
                return lbl !== 'Sabah 15:00' && lbl !== 'Cümə 18:00';
              });
            // Merge image from separate storage if missing or broken
            let coachImage = c.image || c.avatar || seed?.image || '';
            if (coachImage.startsWith('/uploads/')) coachImage = '';
            try {
              const imgStore = JSON.parse(localStorage.getItem('monodoxia_coach_images') || '{}');
              if (imgStore[c.id] && !imgStore[c.id].includes('googleusercontent.com') && !imgStore[c.id].startsWith('/uploads/')) {
                coachImage = imgStore[c.id];
              }
            } catch (e) {}
            if (!coachImage || coachImage.includes('googleusercontent.com')) {
              coachImage = seed?.image || '/images/coaches/coach-sedaqet.jpg';
            }
            return {
              ...seed,
              ...c,
              translations: {
                ...(seed?.translations || {}),
                ...(c.translations || {})
              },
              availableSlots: cleanAvail,
              scheduleSlots: cleanSched,
              image: coachImage,
              avatar: coachImage,
              userId: (c.id === 'coach-nargiz' && !c.userId) ? 'u-nargiz' : (c.userId || seed?.userId),
              customCertificates: mergedCustomCerts
            };
          });
        }
      } catch (e) {
        // fallback
      }
    }
    return COACHES.map(c => {
      let coachImage = c.image || c.avatar || '';
      try {
        const imgStore = JSON.parse(localStorage.getItem('monodoxia_coach_images') || '{}');
        if (imgStore[c.id] && !imgStore[c.id].includes('googleusercontent.com')) coachImage = imgStore[c.id];
      } catch (e) {}
      if (!coachImage || coachImage.includes('googleusercontent.com')) {
        coachImage = c.image || '/images/coaches/coach-sedaqet.jpg';
      }
      return { ...c, image: coachImage, avatar: coachImage };
    });
  });

  // Coach Reviews State (Ratings & Reviews for Experts)
  const [coachReviews, setCoachReviews] = useState(() => {
    try {
      const saved = localStorage.getItem('monodoxia_coach_reviews');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_COACH_REVIEWS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('monodoxia_coach_reviews', JSON.stringify(coachReviews));
    } catch (e) {}
  }, [coachReviews]);

  const [testimonialsList, setTestimonialsList] = useState(() => {
    const saved = localStorage.getItem('monodoxia_testimonials');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return (INITIAL_TESTIMONIALS && Array.isArray(INITIAL_TESTIMONIALS) && INITIAL_TESTIMONIALS.length > 0) ? INITIAL_TESTIMONIALS : [];
  });

  const [faqsList, setFaqsList] = useState(() => {
    const saved = localStorage.getItem('monodoxia_faqs');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return (INITIAL_FAQS && Array.isArray(INITIAL_FAQS) && INITIAL_FAQS.length > 0) ? INITIAL_FAQS : [];
  });

  // Applications, Dynamic Form Fields & Registrations
  const [applicationsList, setApplicationsList] = useState(() => {
    const saved = localStorage.getItem('monodoxia_applications');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.filter(app => !['APP-1001', 'APP-1002', 'APP-1003', 'APP-1004', 'APP-1005', 'APP-1006'].includes(app.id));
      } catch (e) {
        return INITIAL_APPLICATIONS;
      }
    }
    return INITIAL_APPLICATIONS;
  });

  const [formFieldsList, setFormFieldsList] = useState(() => {
    const saved = localStorage.getItem('monodoxia_form_fields');
    return saved ? JSON.parse(saved) : INITIAL_FORM_FIELDS;
  });

  const [userNotifications, setUserNotifications] = useState(() => {
    const saved = localStorage.getItem('monodoxia_notifications');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.filter(n => !['notif-1', 'notif-2'].includes(n.id));
      } catch (e) {
        return INITIAL_NOTIFICATIONS;
      }
    }
    return INITIAL_NOTIFICATIONS;
  });

  // Contact Messages & Inbox State
  const [unreadContactMessagesCount, setUnreadContactMessagesCount] = useState(0);
  const [contactMessagesList, setContactMessagesList] = useState([]);

  // Modals
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState('login');
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [playerModalOpen, setPlayerModalOpen] = useState(false);
  const [activeCourse, setActiveCourse] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [certificateModalOpen, setCertificateModalOpen] = useState(false);
  const [activeCertificate, setActiveCertificate] = useState(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [activeCoach, setActiveCoach] = useState(null);
  const [bookingPreselectedSlot, setBookingPreselectedSlot] = useState('');
  const [newTopicModalOpen, setNewTopicModalOpen] = useState(false);
  const [topicDetailModalOpen, setTopicDetailModalOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [selectedCoach, setSelectedCoach] = useState(null);
  // DATA-04: monodoxia_user_liked_topics miqrasiyası (mövcud liked topic-ləri t.likedBy-a köçürür)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('monodoxia_user_liked_topics');
      if (saved) {
        const legacyLikes = JSON.parse(saved);
        if (Array.isArray(legacyLikes) && legacyLikes.length > 0) {
          const userId = currentUser?.id || 'guest';
          setCommunityTopics(prev => {
            let changed = false;
            const updated = prev.map(t => {
              if (legacyLikes.includes(t.id)) {
                const likedBy = Array.isArray(t.likedBy) ? [...t.likedBy] : [];
                if (!likedBy.includes(userId)) {
                  likedBy.push(userId);
                  changed = true;
                  return { ...t, likedBy };
                }
              }
              return t;
            });
            if (changed) {
              safeSetLocalStorage('monodoxia_admin_topics', updated);
              return updated;
            }
            return prev;
          });
        }
      }
    } catch (e) {}
  }, [currentUser?.id]);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [adminModalTab, setAdminModalTab] = useState('overview');
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [activeProfileTab, setActiveProfileTab] = useState(() => {
    try {
      const savedUser = JSON.parse(localStorage.getItem('monodoxia_user') || 'null');
      if (savedUser?.role === 'Kouç') return 'expert_profile';
    } catch(e) {}
    return 'applications';
  });

  // Application Modal
  const [applicationModalOpen, setApplicationModalOpen] = useState(false);
  const [activeApplicationTarget, setActiveApplicationTarget] = useState(null);

  // Global Search Modal
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const openSearchModal = () => setSearchModalOpen(true);

  // ─── Certificate Management System ───────────────────────────
  const [certificatesList, setCertificatesList] = useState(() => {
    try {
      const saved = localStorage.getItem('monodoxia_certificates_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    // Seed verified admin certificate for coach Nərgiz Qasımova
    return [
      {
        id: 'cert-seed-nargiz',
        publicId: 'cert-monodoxia-nargiz-01',
        number: 'MA-000001',
        userId: 'u-nargiz',
        userName: 'Nərgiz Qasımova',
        status: 'Yayında',
        fields: {
          recipientName: 'Nərgiz Qasımova',
          courseName: 'Münasibət Dinamikası və Somatik Kouçinq Master Proqramı',
          certNumber: 'MA-000001',
          dateValue: '2025-01-15',
          directorTitle: 'Akademiya Rəhbəri & Baş Təlimçi',
          directorName: 'Monodoxia İdarə Heyəti'
        },
        version: 1,
        issuedAt: '2025-01-15',
        createdBy: 'u7',
        createdAt: '2025-01-15T12:00:00Z',
        updatedAt: '2025-01-15T12:00:00Z'
      }
    ];
  });

  // Atomic counter for certificate numbers (MA-000001, MA-000002, ...)
  const [certCounter, setCertCounter] = useState(() => {
    try {
      const saved = localStorage.getItem('monodoxia_cert_counter');
      return saved ? parseInt(saved, 10) : 0;
    } catch (e) { return 0; }
  });

  // Default template settings
  const [certSettings, setCertSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('monodoxia_cert_settings');
      return saved ? JSON.parse(saved) : null;
    } catch (e) { return null; }
  });

  // Signature / seal asset library
  const [assetLibrary, setAssetLibrary] = useState(() => {
    try {
      const saved = localStorage.getItem('monodoxia_cert_assets');
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });

  // Certificate View Modal (full-screen preview + PDF/JPG)
  const [certViewModalOpen, setCertViewModalOpen] = useState(false);
  const [activeCertView, setActiveCertView] = useState(null);
  // ─── End Certificate System ────────────────────────────────────

  // Page Routing (Separate pages with customizable URL slugs)
  const validPages = VALID_PAGE_IDS;

  const [currentPage, setCurrentPage] = useState(() => {
    let initialSlugs = DEFAULT_PAGE_SLUGS;
    try {
      const saved = localStorage.getItem('monodoxia_admin_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.pageSlugs || parsed.page_slugs) {
          initialSlugs = { ...DEFAULT_PAGE_SLUGS, ...(parsed.pageSlugs || parsed.page_slugs) };
        }
      }
    } catch (e) {}
    return resolvePageFromLocation(initialSlugs);
  });

  const [activeAreaId, setActiveAreaId] = useState(() => {
    if (typeof window === 'undefined') return null;
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('area') || null;
    } catch (e) {
      return null;
    }
  });

  const [activeCourseDetailId, setActiveCourseDetailId] = useState(() => {
    if (typeof window === 'undefined') return null;
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('program') || null;
    } catch (e) {
      return null;
    }
  });

  const getPageSlug = (pageId) => {
    return resolvePageSlug(pageId, platformSettings?.pageSlugs || platformSettings?.page_slugs);
  };

  const getPageUrl = (pageId) => {
    return resolvePageUrl(pageId, platformSettings?.pageSlugs || platformSettings?.page_slugs);
  };

  // Sync current page with browser back/forward and hash changes
  useEffect(() => {
    const handleLocationChange = () => {
      const page = resolvePageFromLocation(platformSettings?.pageSlugs || platformSettings?.page_slugs);
      setCurrentPage(page);
      try {
        const params = new URLSearchParams(window.location.search);
        setActiveAreaId(params.get('area') || null);
        setActiveCourseDetailId(params.get('program') || null);
      } catch (e) {}
    };
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, [platformSettings?.pageSlugs, platformSettings?.page_slugs]);

  // Synchronize on mount if settings change
  useEffect(() => {
    const targetPage = resolvePageFromLocation(platformSettings?.pageSlugs || platformSettings?.page_slugs);
    if (targetPage && targetPage !== currentPage) {
      setCurrentPage(targetPage);
    }
    try {
      const lowPath = window.location.pathname.toLowerCase();
      if (lowPath === '/koucinq') {
        const canonicalUrl = resolvePageUrl('koucinq', platformSettings?.pageSlugs || platformSettings?.page_slugs);
        window.history.replaceState({ page: 'koucinq' }, '', canonicalUrl);
      } else if (lowPath === '/icma') {
        const canonicalUrl = resolvePageUrl('icma', platformSettings?.pageSlugs || platformSettings?.page_slugs);
        window.history.replaceState({ page: 'icma' }, '', canonicalUrl);
      }
    } catch (e) {}
  }, [platformSettings?.pageSlugs, platformSettings?.page_slugs]);

  const navigateTo = (page) => {
    const target = validPages.includes(page) ? page : 'home';
    const targetUrl = resolvePageUrl(target, platformSettings?.pageSlugs || platformSettings?.page_slugs);

    try {
      if (window.location.pathname !== targetUrl || window.location.search || window.location.hash) {
        window.history.pushState({ page: target }, '', targetUrl);
      }
    } catch (e) {
      const slug = getPageSlug(target);
      window.location.hash = slug || target;
    }

    setActiveAreaId(null);
    setActiveCourseDetailId(null);
    setCurrentPage(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCourseDetail = (courseOrId) => {
    const cid = typeof courseOrId === 'object' ? courseOrId?.id : courseOrId;
    if (!cid) return;
    const targetUrl = resolvePageUrl('services', platformSettings?.pageSlugs || platformSettings?.page_slugs);
    const fullUrl = `${targetUrl}?program=${encodeURIComponent(cid)}`;
    try {
      if (typeof window !== 'undefined') {
        window.history.pushState({ page: 'services', program: cid }, '', fullUrl);
      }
    } catch (e) {}
    setActiveAreaId(null);
    setCurrentPage('services');
    setActiveCourseDetailId(cid);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeCourseDetail = () => {
    navigateTo('services');
  };

  const openAreaDetail = (areaOrId) => {
    const areaId = typeof areaOrId === 'object' ? (areaOrId?.id || areaOrId?.key) : areaOrId;
    if (!areaId) return;
    const targetUrl = resolvePageUrl('akademiya', platformSettings?.pageSlugs || platformSettings?.page_slugs);
    const fullUrl = `${targetUrl}?area=${encodeURIComponent(areaId)}`;
    try {
      if (typeof window !== 'undefined') {
        window.history.pushState({ page: 'akademiya', area: areaId }, '', fullUrl);
      }
    } catch (e) {}
    setCurrentPage('akademiya');
    setActiveAreaId(areaId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeAreaDetail = () => {
    navigateTo('akademiya');
  };

  const updatePageSlugs = (newSlugs) => {
    const current = platformSettings?.pageSlugs || platformSettings?.page_slugs || DEFAULT_PAGE_SLUGS;
    const merged = { ...current };

    Object.entries(newSlugs || {}).forEach(([k, v]) => {
      if (validPages.includes(k)) {
        if (k === 'home') {
          merged[k] = sanitizeSlug(v);
        } else {
          merged[k] = sanitizeSlug(v) || DEFAULT_PAGE_SLUGS[k];
        }
      }
    });

    updatePlatformSettings({
      pageSlugs: merged,
      page_slugs: merged
    });

    // Also update browser URL if the current page's slug was modified
    const newTargetUrl = resolvePageUrl(currentPage, merged);
    try {
      window.history.replaceState({ page: currentPage }, '', newTargetUrl);
    } catch (e) {}

    showToast('Səhifə linkləri (URL) uğurla yeniləndi və yadda saxlanıldı', 'success');
  };

  // Toasts
  const [toasts, setToasts] = useState([]);

  // FUNC-06: Qlobal melumat yuklenmesi ve sebeke xetasi idareetmesi
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [dataFetchError, setDataFetchError] = useState(null);

  // CSRF Protection Token
  const [csrfToken, setCsrfToken] = useState(() => {
    return sessionStorage.getItem('monodoxia_csrf') || '';
  });

  // SEO System Meta & Redirects State
  const [seoPages, setSeoPages] = useState([]);
  const [seoRedirects, setSeoRedirects] = useState([]);

  // Centralized Authenticated API Call Helper with 401 Session Interceptor
  const apiCall = async (action, data = null, method = 'POST') => {
    const token = csrfToken || sessionStorage.getItem('monodoxia_csrf') || '';
    const payload = (data && typeof data === 'object' && !Array.isArray(data))
      ? { ...data, ...(token ? { csrf_token: token } : {}) }
      : data;
    const options = {
      method,
      headers: {
        ...(data ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { 'X-CSRF-Token': token } : {})
      },
      credentials: 'include'
    };
    if (payload && method !== 'GET') {
      options.body = JSON.stringify(payload);
    }
    try {
      const res = await fetch(`/api.php?action=${action}`, options);
      const resData = await res.json().catch(() => null);

      // Intercept 401 Unauthorized / Unauthenticated Session Expiration
      if (res.status === 401 || resData?.code === 401 || resData?.status === 'unauthenticated' || resData?.error === 'unauthenticated') {
        setCurrentUser(prev => {
          if (prev) {
            localStorage.removeItem('monodoxia_user');
            showToast('Sessiyanın vaxtı bitib, zəhmət olmasa yenidən daxil olun.', 'warning');
            setAuthModalTab('login');
            setAuthModalOpen(true);
          }
          return null;
        });
      }

      if (resData?.csrf_token) {
        setCsrfToken(resData.csrf_token);
        sessionStorage.setItem('monodoxia_csrf', resData.csrf_token);
      }
      return resData;
    } catch (e) {
      return null;
    }
  };

  // Session Verification Helper (/api.php?action=me)
  const verifySession = async () => {
    try {
      const res = await fetch('/api.php?action=me', { credentials: 'include' });
      const data = await res.json().catch(() => null);
      if (res.status === 401 || !data || data.authenticated === false) {
        setCurrentUser(prev => {
          if (prev) {
            localStorage.removeItem('monodoxia_user');
            showToast('Sessiyanızın müddəti başa çatıb. Yenidən daxil olun.', 'info');
            setAuthModalTab('login');
            setAuthModalOpen(true);
          }
          return null;
        });
      } else if (data?.authenticated && data?.user) {
        if (data.csrf_token) {
          setCsrfToken(data.csrf_token);
          sessionStorage.setItem('monodoxia_csrf', data.csrf_token);
        }
        setCurrentUser(prev => {
          const names = data.user.name ? data.user.name.split(' ') : [(prev?.firstName || ''), (prev?.lastName || '')];
          const updated = {
            ...(prev || {}),
            id: data.user.id,
            name: data.user.name,
            firstName: names[0] || (prev?.firstName || ''),
            lastName: names.slice(1).join(' ') || (prev?.lastName || ''),
            email: data.user.email,
            role: data.user.role || 'Tələbə',
            tier: data.user.tier || 'Free',
            status: data.user.status || 'Aktiv'
          };
          localStorage.setItem('monodoxia_user', JSON.stringify(updated));
          return updated;
        });
      }
    } catch (e) {}
  };

  // Session Synchronization: Tab Focus (visibilitychange) and 5-Minute Sliding Interval
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        verifySession();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    const intervalId = setInterval(() => {
      verifySession();
    }, 5 * 60 * 1000); // 5 minutes

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearInterval(intervalId);
    };
  }, []);

  // Base64 Quota Migration & Cleanup on App Mount
  useEffect(() => {
    try {
      // 1. Clean legacy heavy coach images cache from localStorage
      if (localStorage.getItem('monodoxia_coach_images')) {
        const raw = localStorage.getItem('monodoxia_coach_images');
        if (raw && raw.length > 50000) {
          localStorage.removeItem('monodoxia_coach_images');
        }
      }
      // 2. Scan coaches list in localStorage and prune oversized base64 to avoid QuotaExceededError
      const rawCoaches = localStorage.getItem('monodoxia_coaches');
      if (rawCoaches && rawCoaches.includes('data:image/')) {
        try {
          const parsed = JSON.parse(rawCoaches);
          if (Array.isArray(parsed)) {
            const sanitized = parsed.map(c => ({
              ...c,
              image: (c.image && c.image.startsWith('data:')) ? '' : c.image,
              avatar: (c.avatar && c.avatar.startsWith('data:')) ? '' : c.avatar
            }));
            localStorage.setItem('monodoxia_coaches', JSON.stringify(sanitized));
          }
        } catch (e) {}
      }
    } catch (err) {
      console.warn('LocalStorage base64 cleanup notice:', err);
    }
  }, []);

  // Live MySQL Hydration on App Mount
  useEffect(() => {
    fetch('/api.php?action=get_all', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data?.status === 'success') {
          if (data.csrf_token) {
            setCsrfToken(data.csrf_token);
            sessionStorage.setItem('monodoxia_csrf', data.csrf_token);
          }
          if (data.users && data.users.length > 0) {
            const mappedUsers = data.users.map(u => ({
              id: u.id,
              name: u.name,
              email: u.email,
              role: u.role || 'Tələbə',
              tier: u.tier || 'Free',
              status: u.status || 'Aktiv',
              joinedDate: u.joined_date || (u.created_at ? u.created_at.split(' ')[0] : new Date().toISOString().split('T')[0])
            }));
            setUsersList(mappedUsers);

            // Sync current session with MySQL role and tier
            setCurrentUser(prev => {
              if (!prev || !prev.email) return prev;
              const matched = mappedUsers.find(u => (u.email || '').toLowerCase() === prev.email.toLowerCase());
              if (matched) {
                const names = matched.name ? matched.name.split(' ') : [prev.firstName, prev.lastName];
                return {
                  ...prev,
                  id: matched.id || prev.id,
                  firstName: names[0] || prev.firstName,
                  lastName: names.slice(1).join(' ') || prev.lastName,
                  role: matched.role || prev.role,
                  tier: matched.tier || prev.tier,
                  status: matched.status || prev.status
                };
              }
              return prev;
            });
          }
          if (Array.isArray(data.courses)) {
            const mappedCourses = data.courses.map(c => {
              let parsedTranslations = {};
              if (typeof c.translations_json === 'string' && c.translations_json.trim()) {
                try { parsedTranslations = JSON.parse(c.translations_json); } catch (e) {}
              } else if (c.translations && typeof c.translations === 'object') {
                parsedTranslations = c.translations;
              } else if (c.translations_json && typeof c.translations_json === 'object') {
                parsedTranslations = c.translations_json;
              }

              let parsedModules = [];
              if (typeof c.modules_json === 'string' && c.modules_json.trim()) {
                try { parsedModules = JSON.parse(c.modules_json); } catch (e) {}
              } else if (Array.isArray(c.modules)) {
                parsedModules = c.modules;
              } else if (Array.isArray(c.modules_json)) {
                parsedModules = c.modules_json;
              }

              let parsedTags = [];
              if (typeof c.tags_json === 'string' && c.tags_json.trim()) {
                try { parsedTags = JSON.parse(c.tags_json); } catch (e) {}
              } else if (Array.isArray(c.tags)) {
                parsedTags = c.tags;
              } else if (Array.isArray(c.tags_json)) {
                parsedTags = c.tags_json;
              }

              return {
                id: c.id,
                category: c.category || 'psychology',
                badge: c.badge || '',
                badgeClass: c.badge_class || c.badgeClass || 'bg-secondary/10 text-secondary',
                duration: c.duration || '',
                deadline: c.deadline || null,
                maxParticipants: (c.max_participants !== undefined && c.max_participants !== null && c.max_participants !== '' && Number(c.max_participants) > 0)
                  ? Number(c.max_participants)
                  : (c.maxParticipants && Number(c.maxParticipants) > 0 ? Number(c.maxParticipants) : null),
                initialParticipants: Number(c.initial_participants || c.initialParticipants) || 0,
                title: c.title || '',
                description: c.description || '',
                instructor: c.instructor || '',
                instructorRole: c.instructor_role || c.instructorRole || '',
                status: c.status || 'Qrup qəbulu aktivdir',
                occupancy: Number(c.occupancy) || 0,
                price: c.price || '',
                image: (() => {
                  const rawImg = (c.image || c.cover_image || c.coverImage || '').trim();
                  return rawImg.startsWith('api.php') ? `/${rawImg}` : rawImg;
                })(),
                featured: Boolean(Number(c.featured)),
                isOnline: c.is_online !== undefined ? Boolean(Number(c.is_online)) : true,
                formatLabel: c.format_label || c.formatLabel || parsedTranslations?.az?.formatLabel || '',
                detailedDesc: c.detailed_desc || c.detailedDesc || parsedTranslations?.az?.detailedDesc || '',
                methodology: c.methodology || parsedTranslations?.az?.methodology || '',
                detailModules: c.detail_modules || c.detailModules || parsedTranslations?.az?.detailModules || '',
                whoFor: c.who_for || c.whoFor || parsedTranslations?.az?.whoFor || '',
                outcomes: c.outcomes || parsedTranslations?.az?.outcomes || '',
                translations: parsedTranslations,
                modules: parsedModules,
                tags: parsedTags
              };
            });
            setCoursesList(mappedCourses);
            localStorage.setItem('monodoxia_admin_courses', JSON.stringify(mappedCourses));
          } else if (COURSES && COURSES.length > 0) {
            setCoursesList(COURSES);
            localStorage.setItem('monodoxia_admin_courses', JSON.stringify(COURSES));
          }
          if (Array.isArray(data.events)) {
            const mappedEvents = data.events.map(e => {
              let parsedTrans = {};
              if (typeof e.translations_json === 'string' && e.translations_json.trim()) {
                try { parsedTrans = JSON.parse(e.translations_json); } catch (err) {}
              } else if (typeof e.translations === 'object' && e.translations) {
                parsedTrans = e.translations;
              }
              return {
                id: e.id,
                title: e.title,
                datetime: e.datetime_label || e.datetime || 'Tezliklə',
                typeBadge: e.type_badge || e.typeBadge || 'VEBİNAR',
                badgeClass: e.badge_class || e.badgeClass || 'bg-secondary/10 text-secondary',
                speaker: e.speaker || 'Ekspert',
                speakerRole: e.speaker_role || e.speakerRole || 'Spiker',
                capacity: Number(e.capacity) || 100,
                registered: Number(e.registered) || 0,
                desc: e.description || e.desc || '',
                isOnline: e.is_online !== undefined ? Boolean(Number(e.is_online)) : (e.isOnline ?? true),
                image: e.image || '',
                price: e.price || 'Pulsuz',
                status: e.status || 'Aktiv',
                translations: parsedTrans
              };
            });
            setEventsList(mappedEvents);
            safeSetLocalStorage('monodoxia_admin_events', mappedEvents);
          }
          if (Array.isArray(data.community)) {
            const mappedCommunity = data.community.map(p => {
              const defaultMatch = (COMMUNITY_TOPICS && Array.isArray(COMMUNITY_TOPICS))
                ? COMMUNITY_TOPICS.find(ct => ct.id === p.id)
                : null;
              let parsedComments = [];
              if (Array.isArray(p.comments) && p.comments.length > 0) {
                parsedComments = p.comments;
              } else if (typeof p.comments_json === 'string' && p.comments_json.trim()) {
                try { parsedComments = JSON.parse(p.comments_json); } catch (e) {}
              } else if (defaultMatch && Array.isArray(defaultMatch.comments)) {
                parsedComments = defaultMatch.comments;
              }

              let parsedLikedBy = [];
              if (Array.isArray(p.liked_by)) {
                parsedLikedBy = p.liked_by;
              } else if (typeof p.liked_by_json === 'string' && p.liked_by_json.trim()) {
                try { parsedLikedBy = JSON.parse(p.liked_by_json); } catch (e) {}
              }

              return {
                id: p.id,
                badge: p.badge,
                badgeClass: p.badge_class || 'text-secondary font-semibold',
                title: p.title,
                snippet: p.snippet || p.content || '',
                content: p.content || (defaultMatch?.content) || p.snippet || '',
                desc: p.snippet || p.content || '',
                author: p.author,
                authorRole: p.author_role || (defaultMatch?.authorRole) || 'Üzv',
                authorAvatar: p.author_avatar || '',
                coverImage: p.cover_image || (defaultMatch?.coverImage) || '',
                readTime: p.read_time || '3 dəqiqə',
                status: p.status || 'published',
                category: p.category || 'general',
                time: p.time_ago || 'İndicə',
                likes: (p.likes !== null && p.likes !== undefined && p.likes !== '' && !isNaN(Number(p.likes)))
                  ? Number(p.likes)
                  : (defaultMatch?.likes ?? 0),
                likedBy: parsedLikedBy,
                comments: parsedComments,
                repliesCount: (Array.isArray(parsedComments) && parsedComments.length > 0)
                  ? parsedComments.length
                  : ((p.replies !== null && p.replies !== undefined && p.replies !== '' && !isNaN(Number(p.replies)))
                    ? Number(p.replies)
                    : (defaultMatch?.repliesCount ?? 0)),
                pinned: Boolean(Number(p.pinned)),
                allowComments: p.allow_comments !== undefined && p.allow_comments !== null ? Boolean(Number(p.allow_comments)) : (p.allowComments !== undefined ? Boolean(p.allowComments) : true),
                translations: typeof p.translations_json === 'string' ? JSON.parse(p.translations_json || '{}') : (p.translations_json || {})
              };
            });
            setCommunityTopics(mappedCommunity);
            safeSetLocalStorage('monodoxia_admin_topics', mappedCommunity);
          }
          if (Array.isArray(data.club_tiers)) {
            const mappedTiers = data.club_tiers.map(t => {
              const seedTier = INITIAL_CLUB_TIERS.find(st => st.id === t.id);
              let parsedFeatures = [];
              if (typeof t.features_json === 'string' && t.features_json.trim()) {
                try { parsedFeatures = JSON.parse(t.features_json); } catch (e) {}
              } else if (Array.isArray(t.features)) {
                parsedFeatures = t.features;
              } else if (Array.isArray(t.features_json)) {
                parsedFeatures = t.features_json;
              }
              if ((!parsedFeatures || parsedFeatures.length === 0) && seedTier) {
                parsedFeatures = seedTier.features || [];
              }

              let parsedTranslations = {};
              if (typeof t.translations === 'string' && t.translations.trim()) {
                try { parsedTranslations = JSON.parse(t.translations); } catch (e) {}
              } else if (t.translations && typeof t.translations === 'object') {
                parsedTranslations = t.translations;
              } else if (typeof t.translations_json === 'string' && t.translations_json.trim()) {
                try { parsedTranslations = JSON.parse(t.translations_json); } catch (e) {}
              }

              const seedTrans = seedTier?.translations || {};
              const cleanField = (val, fallback) => {
                if (typeof val === 'string' && val.trim() !== '' && !val.includes('???') && !val.includes('D~')) {
                  return val;
                }
                return fallback || '';
              };
              const cleanFeatures = (arr, fallbackArr) => {
                if (Array.isArray(arr) && arr.length > 0 && !arr.some(s => typeof s === 'string' && (s.includes('???') || s.includes('D~')))) {
                  return arr;
                }
                return fallbackArr || [];
              };

              const mergedTranslations = {
                az: {
                  ...(seedTrans.az || {}),
                  ...(parsedTranslations.az || {}),
                  name: cleanField(parsedTranslations.az?.name, seedTrans.az?.name || t.name),
                  desc: cleanField(parsedTranslations.az?.desc, seedTrans.az?.desc || t.desc || t.description),
                  features: cleanFeatures(parsedTranslations.az?.features, seedTrans.az?.features || parsedFeatures)
                },
                en: {
                  ...(seedTrans.en || {}),
                  ...(parsedTranslations.en || {}),
                  name: cleanField(parsedTranslations.en?.name, seedTrans.en?.name),
                  desc: cleanField(parsedTranslations.en?.desc, seedTrans.en?.desc),
                  features: cleanFeatures(parsedTranslations.en?.features, seedTrans.en?.features)
                },
                tr: {
                  ...(seedTrans.tr || {}),
                  ...(parsedTranslations.tr || {}),
                  name: cleanField(parsedTranslations.tr?.name, seedTrans.tr?.name),
                  desc: cleanField(parsedTranslations.tr?.desc, seedTrans.tr?.desc),
                  features: cleanFeatures(parsedTranslations.tr?.features, seedTrans.tr?.features)
                },
                ru: {
                  ...(seedTrans.ru || {}),
                  ...(parsedTranslations.ru || {}),
                  name: cleanField(parsedTranslations.ru?.name, seedTrans.ru?.name),
                  desc: cleanField(parsedTranslations.ru?.desc, seedTrans.ru?.desc),
                  features: cleanFeatures(parsedTranslations.ru?.features, seedTrans.ru?.features)
                }
              };

              const tierDesc = t.desc || t.description || seedTier?.desc || '';

              return {
                id: t.id,
                name: t.name || seedTier?.name || '',
                price: t.price || seedTier?.price || '0',
                annualPrice: t.annual_price || t.annualPrice || seedTier?.annualPrice || '',
                offer: t.offer !== undefined ? t.offer : (seedTier?.offer || ''),
                offerDisabled: Boolean(Number(t.offer_disabled !== undefined ? t.offer_disabled : t.offerDisabled)),
                period: t.period || seedTier?.period || '/ aylıq',
                popular: Boolean(Number(t.popular)),
                active: t.active !== undefined ? Boolean(Number(t.active)) : true,
                desc: tierDesc,
                features: parsedFeatures,
                translations: mergedTranslations
              };
            });
            if (mappedTiers.length > 0) {
              setClubTiersList(mappedTiers);
              localStorage.setItem('monodoxia_admin_tiers', JSON.stringify(mappedTiers));
            }
          }
          if (data.categories && data.categories.length > 0) {
            const serverCats = data.categories.map(cat => ({
              id: cat.id,
              key: cat.slug || cat.id,
              type: cat.target_type || 'course',
              name: cat.name,
              icon: cat.icon || 'category',
              translations: typeof cat.translations_json === 'string' ? JSON.parse(cat.translations_json || '{}') : (cat.translations_json || {})
            }));
            const existingKeys = new Set(serverCats.map(c => c.key));
            const mergedCats = [...serverCats, ...INITIAL_CATEGORIES.filter(c => !existingKeys.has(c.key))];
            setCategoriesList(mergedCats);
          }
          if (data.coaches && data.coaches.length > 0) {
            const serverCoaches = data.coaches.map(c => {
              const seed = COACHES.find(sc => sc.id === c.id || (sc.name && c.name && sc.name.toLowerCase().trim() === c.name.toLowerCase().trim()));
              let img = c.avatar_url || '';
              if (img.startsWith('/uploads/')) img = '';
              try {
                const imgStore = JSON.parse(localStorage.getItem('monodoxia_coach_images') || '{}');
                if (imgStore[c.id] && !imgStore[c.id].includes('googleusercontent.com') && !imgStore[c.id].startsWith('/uploads/')) {
                  img = imgStore[c.id];
                }
              } catch (e) {}
              if (!img || img.includes('googleusercontent.com')) {
                img = seed?.image || (c.id === 'coach-farid' ? '/images/coaches/coach-farid.jpg' : (c.id === 'coach-nargiz' ? '/images/coaches/coach-nargiz.jpg' : '/images/coaches/coach-sedaqet.jpg'));
              }
              const parsedTranslations = typeof c.translations_json === 'string' ? JSON.parse(c.translations_json || '{}') : (c.translations_json || {});
              return {
                ...seed,
                id: c.id,
                name: c.name,
                title: c.title,
                bio: c.bio,
                rating: Number(c.rating) || 5.0,
                reviewsCount: Number(c.reviews_count) || 0,
                hourlyRate: c.hourly_rate || '100 ₼ / saat',
                sessionDuration: c.session_duration || '60 dəqiqə',
                image: img,
                avatar: img,
                userId: c.userId || c.user_id || seed?.userId || null,
                isActive: Boolean(Number(c.is_active ?? 1)),
                specialties: typeof c.specialties_json === 'string' ? JSON.parse(c.specialties_json || '[]') : (c.specialties_json || []),
                languages: typeof c.languages_json === 'string' ? JSON.parse(c.languages_json || '[]') : (c.languages_json || []),
                availableSlots: (typeof c.available_slots_json === 'string' ? JSON.parse(c.available_slots_json || '[]') : (c.available_slots_json || [])).filter(s => s !== 'Sabah 15:00' && s !== 'Cümə 18:00'),
                translations: {
                  ...(seed?.translations || {}),
                  ...parsedTranslations
                }
              };
            });
            setCoachesList(serverCoaches);
          }
          if (data.cms_blocks && data.cms_blocks.length > 0) {
            const blockMap = {};
            data.cms_blocks.forEach(b => {
              try {
                const parsed = typeof b.content_json === 'string' ? JSON.parse(b.content_json) : (b.content_json || {});
                if (b.hero_image !== undefined) parsed.hero_image = b.hero_image;
                if (b.hero_overlay_opacity !== undefined && b.hero_overlay_opacity !== null) {
                  parsed.hero_overlay_opacity = Number(b.hero_overlay_opacity);
                }
                blockMap[b.block_key] = parsed;
              } catch (e) {}
            });
            setHomeContent(prev => {
              const updatedContent = { ...prev };
              Object.keys(blockMap).forEach(key => {
                const incoming = blockMap[key] || {};
                const current = updatedContent[key] || INITIAL_HOME_CONTENT[key] || {};
                const baseTrans = INITIAL_HOME_CONTENT[key]?.translations || {};
                const curTrans = current.translations || {};
                const incTrans = incoming.translations || {};
                updatedContent[key] = {
                  ...current,
                  ...incoming,
                  translations: {
                    az: { ...(baseTrans.az || {}), ...(curTrans.az || {}), ...(incTrans.az || {}) },
                    en: { ...(baseTrans.en || {}), ...(curTrans.en || {}), ...(incTrans.en || {}) },
                    tr: { ...(baseTrans.tr || {}), ...(curTrans.tr || {}), ...(incTrans.tr || {}) },
                    ru: { ...(baseTrans.ru || {}), ...(curTrans.ru || {}), ...(incTrans.ru || {}) }
                  }
                };
              });
              if (updatedContent.areas && Array.isArray(updatedContent.areas.items)) {
                updatedContent.areas.items = sanitizeAreasList(updatedContent.areas.items);
              }
              if (updatedContent.navbar && Array.isArray(updatedContent.navbar.items)) {
                updatedContent.navbar.items = updatedContent.navbar.items.map(item => {
                  const isContact = item.id === 'elaqe' || item.pageId === 'elaqe' ||
                    (typeof item.href === 'string' && item.href.includes('elaqe')) ||
                    (typeof item.label === 'string' && (item.label.toLowerCase().includes('əlaqə') || item.label.toLowerCase().includes('elaqe')));
                  if (isContact) {
                    const trans = {
                      az: 'Əlaqə',
                      en: 'Contact',
                      tr: 'İletişim',
                      ru: 'Контакты',
                      ...(item.translations || {})
                    };
                    if (!trans.ru || trans.ru === 'Əlaqə' || trans.ru === trans.az) {
                      trans.ru = 'Контакты';
                    }
                    return {
                      ...item,
                      id: 'elaqe',
                      pageId: 'elaqe',
                      type: 'internal',
                      href: '/elaqe',
                      labelKey: 'nav_contact',
                      translations: trans
                    };
                  }
                  return item;
                });
                const hasServices = updatedContent.navbar.items.some(i => i.id === 'services' || i.pageId === 'services' || (typeof i.href === 'string' && i.href.includes('xidmet')));
                if (!hasServices) {
                  const defServices = DEFAULT_NAVBAR_ITEMS.find(d => d.id === 'services');
                  if (defServices) updatedContent.navbar.items.unshift(defServices);
                }
              }
              return updatedContent;
            });
          }
          if (data.student_progress && data.student_progress.length > 0) {
            const progMap = {};
            data.student_progress.forEach(p => {
              progMap[p.course_id] = {
                completedLessons: typeof p.completed_lessons_json === 'string' ? JSON.parse(p.completed_lessons_json || '[]') : (p.completed_lessons_json || []),
                percent: Number(p.percent) || 0
              };
            });
            setProgress(prev => ({ ...prev, ...progMap }));
          }
          if (data.student_certificates && data.student_certificates.length > 0) {
            setCertificates(data.student_certificates.map(c => ({
              id: c.id,
              courseTitle: c.course_title,
              studentName: c.student_name,
              instructor: c.instructor,
              date: c.issue_date
            })));
          }
          if (Array.isArray(data.issued_certificates) && data.issued_certificates.length > 0) {
            setCertificatesList(prev => {
              const map = new Map();
              data.issued_certificates.forEach(c => map.set(c.id, c));
              (prev || []).forEach(c => { if (!map.has(c.id)) map.set(c.id, c); });
              const merged = Array.from(map.values());
              try { localStorage.setItem('monodoxia_certificates_v2', JSON.stringify(merged)); } catch (e) {}
              return merged;
            });
          }
          if (data.bookings && data.bookings.length > 0) {
            setBookings(data.bookings.map(b => ({
              id: b.id,
              coachId: b.coachId || b.coach_id || '',
              coachName: b.coachName || b.coach_name || '',
              slot: b.slot || '',
              selectedDate: b.selectedDate || b.selected_date || '',
              startTime: b.startTime || b.start_time || '',
              endTime: b.endTime || b.end_time || '',
              format: b.format || '',
              notes: b.notes || '',
              status: b.status || 'Gözləyir',
              userName: b.userName || b.user_name || '',
              userEmail: b.userEmail || b.user_email || '',
              userPhone: b.userPhone || b.user_phone || '',
              userAddress: b.userAddress || b.user_address || '',
              isGuest: Boolean(b.isGuest || b.is_guest),
              userId: b.userId || b.user_id || '',
              date: b.date || (b.createdAt ? b.createdAt.split('T')[0] : (b.created_at ? b.created_at.split(' ')[0] : '')),
              createdAt: b.createdAt || b.created_at || ''
            })));
          }
          if (data.applications && data.applications.length > 0) {
            const mappedApps = data.applications.map(a => ({
              id: a.id,
              userId: a.user_id,
              userName: a.user_name,
              userEmail: a.user_email,
              userPhone: a.user_phone,
              targetType: a.target_type,
              targetId: a.target_id,
              targetTitle: a.target_title,
              price: a.price,
              status: a.status,
              paymentStatus: a.payment_status,
              attendanceStatus: a.attendance_status,
              adminNote: a.admin_note,
              formResponses: typeof a.form_responses === 'string' ? JSON.parse(a.form_responses || '{}') : (a.form_responses || {}),
              userNote: a.user_note,
              appliedAt: a.applied_at
            }));
            setApplicationsList(mappedApps);
            safeSetLocalStorage('monodoxia_applications', mappedApps);
          }
          if (Array.isArray(data.notifications)) {
            const mappedNotifs = data.notifications.map(n => ({
              id: String(n.id),
              userId: String(n.user_id),
              title: n.title,
              message: n.message,
              type: n.type || 'info',
              isRead: Boolean(Number(n.is_read)),
              createdAt: n.created_at ? n.created_at.replace('T', ' ').substring(0, 16) : ''
            }));
            setUserNotifications(mappedNotifs);
            safeSetLocalStorage('monodoxia_notifications', mappedNotifs);
          }
          if (data.form_fields && data.form_fields.length > 0) {
            setFormFieldsList(data.form_fields.map(f => {
              let parsedTrans = {};
              try {
                parsedTrans = typeof f.translations_json === 'string' ? JSON.parse(f.translations_json || '{}') : (f.translations_json || {});
              } catch (e) {}

              const opts = typeof f.options_json === 'string' ? JSON.parse(f.options_json || '[]') : (f.options_json || []);

              if (!parsedTrans || Object.keys(parsedTrans).length === 0) {
                const matchInitial = INITIAL_FORM_FIELDS.find(initF => initF.id === f.id);
                if (matchInitial?.translations) {
                  parsedTrans = matchInitial.translations;
                } else {
                  parsedTrans = {
                    az: { label: f.label || '', placeholder: f.placeholder || '', options: opts }
                  };
                }
              }

              return {
                id: f.id,
                targetType: f.target_type || 'all',
                target_type: f.target_type || 'all',
                label: f.label,
                fieldType: f.field_type || 'text',
                field_type: f.field_type || 'text',
                options: opts,
                placeholder: f.placeholder || '',
                isRequired: Boolean(Number(f.is_required)),
                is_required: Number(f.is_required) || 0,
                isActive: Boolean(Number(f.is_active ?? 1)),
                is_active: Number(f.is_active ?? 1),
                sortOrder: Number(f.sort_order) || 0,
                sort_order: Number(f.sort_order) || 0,
                translations: parsedTrans
              };
            }));
          }
          if (data.settings && data.settings.length > 0) {
            const mappedSettings = {};
            data.settings.forEach(s => {
              let val = s.key_value;
              if (val === 'true' || val === '1' || val === 1 || val === true) val = true;
              else if (val === 'false' || val === '0' || val === 0 || val === false) val = false;
              else if (typeof val === 'string' && (val.startsWith('{') || val.startsWith('['))) {
                try { val = JSON.parse(val); } catch (e) {}
              }
              mappedSettings[s.key_name] = val;
            });
            const resolvedEmail = mappedSettings.contactEmail || mappedSettings.contact_email;
            if (resolvedEmail) {
              mappedSettings.contactEmail = resolvedEmail;
              mappedSettings.contact_email = resolvedEmail;
            }
            const resolvedPhone = mappedSettings.contactPhone || mappedSettings.contact_phone;
            if (resolvedPhone) {
              mappedSettings.contactPhone = resolvedPhone;
              mappedSettings.contact_phone = resolvedPhone;
            }
            if (mappedSettings.maintenanceMode !== undefined) {
              const b = Boolean(mappedSettings.maintenanceMode === true || mappedSettings.maintenanceMode === 'true' || mappedSettings.maintenanceMode === 1 || mappedSettings.maintenanceMode === '1');
              mappedSettings.maintenanceMode = b;
              mappedSettings.maintenance_mode = b ? '1' : '0';
            } else if (mappedSettings.maintenance_mode !== undefined) {
              const b = Boolean(mappedSettings.maintenance_mode === '1' || mappedSettings.maintenance_mode === 1 || mappedSettings.maintenance_mode === true || mappedSettings.maintenance_mode === 'true');
              mappedSettings.maintenanceMode = b;
              mappedSettings.maintenance_mode = b ? '1' : '0';
            }
            if (mappedSettings.page_slugs && !mappedSettings.pageSlugs) {
              mappedSettings.pageSlugs = mappedSettings.page_slugs;
            } else if (mappedSettings.pageSlugs && !mappedSettings.page_slugs) {
              mappedSettings.page_slugs = mappedSettings.pageSlugs;
            }
            if (mappedSettings.pageSlugs) {
              mappedSettings.pageSlugs = { ...DEFAULT_PAGE_SLUGS, ...mappedSettings.pageSlugs };
              if (mappedSettings.pageSlugs.koucinq === 'koucinq') {
                mappedSettings.pageSlugs.koucinq = 'komanda';
              }
              if (mappedSettings.pageSlugs.icma === 'icma') {
                mappedSettings.pageSlugs.icma = 'bloq';
              }
              mappedSettings.page_slugs = mappedSettings.pageSlugs;
            }
            setPlatformSettings(prev => ({ ...prev, ...mappedSettings }));
          }
          if (data.roles && data.roles.length > 0) {
            const mappedRoles = data.roles.map(r => ({
              id: r.id,
              name: r.name,
              code: r.code,
              description: r.description,
              isSystem: Boolean(Number(r.is_system)),
              isActive: Boolean(Number(r.is_active ?? 1)),
              color: r.color || '#b45309',
              badgeClass: r.badge_class || 'bg-amber-100 text-amber-800 border-amber-300',
              permissions: typeof r.permissions === 'string' ? JSON.parse(r.permissions || '[]') : (r.permissions || []),
              createdAt: r.created_at ? r.created_at.split(' ')[0] : '2025-01-01',
              updatedAt: r.updated_at ? r.updated_at.split(' ')[0] : '2025-01-01'
            }));
            setRolesList(mappedRoles);
          }
          if (data.unread_contact_messages_count !== undefined) {
            setUnreadContactMessagesCount(Number(data.unread_contact_messages_count) || 0);
          }
          if (Array.isArray(data.seo_pages)) {
            setSeoPages(data.seo_pages);
          }
          if (Array.isArray(data.seo_redirects)) {
            setSeoRedirects(data.seo_redirects);
          }
          setDataFetchError(null);
        } else {
          setDataFetchError(data?.message || 'Məlumat yüklənməsində xəta');
        }
      })
      .catch((err) => {
        setDataFetchError(err?.message || 'Şəbəkə bağlantısı uğursuz oldu');
      })
      .finally(() => {
        setIsDataLoading(false);
      });
  }, []);

  // LocalStorage Sync
  useEffect(() => {
    if (currentUser) {
      safeSetLocalStorage('monodoxia_user', currentUser);
    } else {
      try { localStorage.removeItem('monodoxia_user'); } catch (e) {}
    }
  }, [currentUser]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_admin_roles', rolesList);
  }, [rolesList]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_progress', progress);
  }, [progress]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_certificates', certificates);
  }, [certificates]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_bookings', bookings);
  }, [bookings]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_time_blocks', timeBlocks);
  }, [timeBlocks]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_tier', userTier);
  }, [userTier]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_admin_users', usersList);
  }, [usersList]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_admin_courses', coursesList);
  }, [coursesList]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_admin_categories', categoriesList);
  }, [categoriesList]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_admin_tiers', clubTiersList);
  }, [clubTiersList]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_admin_events', eventsList);
  }, [eventsList]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_admin_topics', communityTopics);
  }, [communityTopics]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_admin_settings', platformSettings);
  }, [platformSettings]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_sql_config', {
      ...sqlConfig,
      password: sqlConfig?.password ? '••••••••••••' : ''
    });
  }, [sqlConfig]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_home_content', homeContent);
  }, [homeContent]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_pillars', pillarsList);
  }, [pillarsList]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_areas', areasList);
  }, [areasList]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_coaches', coachesList);
  }, [coachesList]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_testimonials', testimonialsList);
  }, [testimonialsList]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_faqs', faqsList);
  }, [faqsList]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_applications', applicationsList);
  }, [applicationsList]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_form_fields', formFieldsList);
  }, [formFieldsList]);

  useEffect(() => {
    safeSetLocalStorage('monodoxia_notifications', userNotifications);
  }, [userNotifications]);

  // Real-time Multi-Tab Synchronization
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === 'monodoxia_applications' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setApplicationsList(parsed);
        } catch (err) {}
      }
      if (e.key === 'monodoxia_notifications' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setUserNotifications(parsed);
        } catch (err) {}
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Periodic and Window-Focus Live Background Sync
  useEffect(() => {
    let isSubscribed = true;
    const fetchLiveUpdates = async () => {
      try {
        const res = await fetch('/api.php?action=get_all', { credentials: 'include' });
        const data = await res.json().catch(() => null);
        if (!isSubscribed || data?.status !== 'success') return;

        if (Array.isArray(data.applications) && data.applications.length > 0) {
          const remoteApps = data.applications.map(a => ({
            id: a.id,
            userId: a.user_id,
            userName: a.user_name,
            userEmail: a.user_email,
            userPhone: a.user_phone,
            targetType: a.target_type,
            targetId: a.target_id,
            targetTitle: a.target_title,
            price: a.price,
            status: a.status,
            paymentStatus: a.payment_status,
            attendanceStatus: a.attendance_status,
            adminNote: a.admin_note,
            formResponses: typeof a.form_responses === 'string' ? JSON.parse(a.form_responses || '{}') : (a.form_responses || {}),
            userNote: a.user_note,
            appliedAt: a.applied_at
          }));

          setApplicationsList(prev => {
            if (currentUser) {
              remoteApps.forEach(rApp => {
                if (rApp.userId === currentUser.id) {
                  const match = prev.find(p => p.id === rApp.id);
                  if (match && match.status !== rApp.status) {
                    showToast(`"${rApp.targetTitle}" müraciətinizin statusu yeniləndi: ${rApp.status}`, 'info');
                  }
                }
              });
            }
            safeSetLocalStorage('monodoxia_applications', remoteApps);
            return remoteApps;
          });
        }

        if (Array.isArray(data.notifications)) {
          const remoteNotifs = data.notifications.map(n => ({
            id: String(n.id),
            userId: String(n.user_id),
            title: n.title,
            message: n.message,
            type: n.type || 'info',
            isRead: Boolean(Number(n.is_read)),
            createdAt: n.created_at ? n.created_at.replace('T', ' ').substring(0, 16) : ''
          }));

          setUserNotifications(remoteNotifs);
          safeSetLocalStorage('monodoxia_notifications', remoteNotifs);
        }
      } catch (err) {}
    };

    const intervalId = setInterval(fetchLiveUpdates, 20000);
    const handleFocus = () => fetchLiveUpdates();
    window.addEventListener('focus', handleFocus);

    return () => {
      isSubscribed = false;
      clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
    };
  }, [currentUser]);

  const showToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Auth Operations
  const login = async (email, password) => {
    const normalizedEmail = (email || '').trim().toLowerCase();
    try {
      const token = csrfToken || sessionStorage.getItem('monodoxia_csrf') || '';
      const res = await fetch('/api.php?action=login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'X-CSRF-Token': token } : {})
        },
        credentials: 'include',
        body: JSON.stringify({ email: normalizedEmail, password })
      });
      const data = await res.json();
      if (res.ok && data.status === 'success' && data.user) {
        if (data.csrf_token) {
          setCsrfToken(data.csrf_token);
          sessionStorage.setItem('monodoxia_csrf', data.csrf_token);
        }
        const names = data.user.name ? data.user.name.split(' ') : [normalizedEmail.split('@')[0], ''];
        const user = {
          id: data.user.id,
          firstName: names[0] || normalizedEmail.split('@')[0],
          lastName: names.slice(1).join(' ') || '',
          name: data.user.name || normalizedEmail.split('@')[0],
          email: data.user.email,
          role: data.user.role || 'Tələbə',
          tier: data.user.tier || 'Free',
          status: data.user.status || 'Aktiv',
          joinedDate: data.user.joined_date || new Date().toISOString().split('T')[0],
          country: 'Azərbaycan',
          city: 'Bakı'
        };
        setCurrentUser(user);
        setUserTier(user.tier);
        setAuthModalOpen(false);
        showToast(`Daxil oldunuz: ${user.firstName} (${user.role})`, 'success');
        if (user.role === 'Kouç' || user.role === 'Admin') {
          setTimeout(() => refreshBookings(), 100);
        }
        return { success: true, user };
      } else {
        const errorMsg = data.message || 'Email və ya şifrə yanlışdır.';
        showToast(errorMsg, 'error');
        return {
          success: false,
          code: data.code || null,
          email: data.email || normalizedEmail,
          message: errorMsg
        };
      }
    } catch (err) {
      // Offline fallback: Check existing registered user from DB/cache ONLY
      const isAdminFallback = normalizedEmail === 'admin@monodoxia.academy' && password === 'admin123';
      const existing = usersList.find(u => (u.email || '').toLowerCase() === normalizedEmail) || 
        (isAdminFallback ? INITIAL_USERS[0] : null);

      if (existing && (!isAdminFallback || password === 'admin123')) {
        const names = existing.name ? existing.name.split(' ') : [email.split('@')[0], ''];
        const user = {
          id: existing.id,
          firstName: names[0] || email.split('@')[0],
          lastName: names.slice(1).join(' ') || '',
          name: existing.name || email.split('@')[0],
          email: existing.email,
          role: existing.role || 'Tələbə',
          tier: existing.tier || 'Free',
          country: 'Azərbaycan',
          city: 'Bakı'
        };
        setCurrentUser(user);
        setUserTier(user.tier);
        setAuthModalOpen(false);
        showToast(`Daxil oldunuz: ${user.firstName} (${user.role})`, 'success');
        if (user.role === 'Kouç' || user.role === 'Admin') {
          setTimeout(() => refreshBookings(), 100);
        }
        return { success: true, user };
      }
      showToast('Giriş xətası: Serverlə əlaqə qurula bilmədi.', 'error');
      return { success: false, message: err.message };
    }
  };

  const register = async (data) => {
    const rawName = `${data.firstName || ''} ${data.lastName || ''}`.trim();
    const token = csrfToken || sessionStorage.getItem('monodoxia_csrf') || '';
    const lang = data.lang || localStorage.getItem('monodoxia_lang') || 'az';
    try {
      const res = await fetch('/api.php?action=register_user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'X-CSRF-Token': token } : {})
        },
        credentials: 'include',
        body: JSON.stringify({
          firstName: data.firstName,
          lastName: data.lastName,
          name: rawName,
          email: data.email,
          password: data.password,
          lang,
          role: 'Tələbə',
          tier: 'Free',
          status: 'Aktiv'
        })
      });
      const resData = await res.json();
      if (res.ok && resData.status === 'pending_verification') {
        const msg = resData.message || `Təsdiq linki ${resData.email || data.email} ünvanına göndərildi.`;
        showToast(msg, 'success');
        return {
          success: true,
          pendingVerification: true,
          email: resData.email || data.email,
          message: msg
        };
      }
      if (res.ok && resData.status === 'success' && resData.user) {
        if (resData.csrf_token) {
          setCsrfToken(resData.csrf_token);
          sessionStorage.setItem('monodoxia_csrf', resData.csrf_token);
        }
        const user = {
          id: resData.user.id,
          firstName: data.firstName,
          lastName: data.lastName,
          name: rawName || resData.user.name,
          email: resData.user.email,
          birthDate: data.birthDate,
          country: data.country || 'Azərbaycan',
          city: data.city || 'Bakı',
          role: 'Tələbə',
          tier: 'Free',
          joinedAt: new Date().toISOString(),
          focusAreas: []
        };
        setCurrentUser(user);
        setUsersList(prev => [{
          id: user.id,
          name: user.name,
          email: user.email,
          role: 'Tələbə',
          tier: 'Free',
          status: 'Aktiv',
          joinedDate: new Date().toISOString().split('T')[0]
        }, ...prev]);
        setAuthModalOpen(false);
        showToast(`Xoş gəldiniz, ${user.firstName}! Hesabınız yaradıldı.`, 'success');
        setTimeout(() => setOnboardingOpen(true), 400);
        return { success: true, user };
      } else {
        const msg = resData.message || 'Qeydiyyat zamanı xəta baş verdi.';
        showToast(msg, 'error');
        return {
          success: false,
          code: resData.code || null,
          email: resData.email || data.email,
          message: msg
        };
      }
    } catch (e) {
      const errMsg = 'Serverlə əlaqə xətası: qeydiyyat tamamlanmadı.';
      showToast(errMsg, 'error');
      return { success: false, message: errMsg };
    }
  };

  const resendVerificationEmail = async (email, lang) => {
    const token = csrfToken || sessionStorage.getItem('monodoxia_csrf') || '';
    const activeLang = lang || localStorage.getItem('monodoxia_lang') || 'az';
    try {
      const res = await fetch('/api.php?action=resend_verification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'X-CSRF-Token': token } : {})
        },
        credentials: 'include',
        body: JSON.stringify({ email, lang: activeLang })
      });
      const resData = await res.json();
      if (res.ok && (resData.status === 'success' || resData.status === 'already_verified')) {
        showToast(resData.message || 'Təsdiq linki göndərildi.', 'success');
        return { success: true, status: resData.status, message: resData.message };
      }
      showToast(resData.message || 'Təsdiq linki göndərilə bilmədi.', 'error');
      return { success: false, message: resData.message };
    } catch (e) {
      showToast('Serverlə əlaqə xətası.', 'error');
      return { success: false, message: e.message };
    }
  };

  const verifyEmailToken = async (verifyToken) => {
    if (!verifyToken) return { success: false };
    try {
      const res = await fetch(`/api.php?action=verify_email&token=${encodeURIComponent(verifyToken)}`, {
        method: 'GET',
        credentials: 'include'
      });
      const data = await res.json();
      if (res.ok && data.status === 'success' && data.user) {
        if (data.csrf_token) {
          setCsrfToken(data.csrf_token);
          sessionStorage.setItem('monodoxia_csrf', data.csrf_token);
        }
        const names = data.user.name ? data.user.name.split(' ') : [data.user.email.split('@')[0], ''];
        const user = {
          id: data.user.id,
          firstName: names[0] || data.user.email.split('@')[0],
          lastName: names.slice(1).join(' ') || '',
          name: data.user.name,
          email: data.user.email,
          role: data.user.role || 'Tələbə',
          tier: data.user.tier || 'Free',
          status: 'Aktiv',
          joinedDate: data.user.joined_date || new Date().toISOString().split('T')[0],
          country: 'Azərbaycan',
          city: 'Bakı'
        };
        setCurrentUser(user);
        setUserTier(user.tier);
        setAuthModalOpen(false);
        showToast(data.message || 'Hesabınız uğurla təsdiqləndi! Xoş gəlmisiniz.', 'success');
        return { success: true, user };
      }
      showToast(data.message || 'Təsdiq linki etibarsızdır və ya vaxtı bitib.', 'error');
      return { success: false, code: data.code || null, email: data.email || null, message: data.message };
    } catch (e) {
      showToast('Hesab təsdiqlənərkən şəbəkə xətası baş verdi.', 'error');
      return { success: false, message: e.message };
    }
  };

  const emailVerifyHandledRef = React.useRef(false);
  useEffect(() => {
    if (typeof window === 'undefined' || emailVerifyHandledRef.current) return;
    try {
      const url = new URL(window.location.href);
      const tokenParam = url.searchParams.get('verify_email');
      if (tokenParam) {
        emailVerifyHandledRef.current = true;
        verifyEmailToken(tokenParam).finally(() => {
          try {
            url.searchParams.delete('verify_email');
            window.history.replaceState({}, '', url.pathname + url.search + url.hash);
          } catch (e) {}
        });
      }
    } catch (e) {}
  }, []);

  const logout = async () => {
    try {
      await fetch('/api.php?action=logout', { credentials: 'include' });
    } catch (e) {}
    setCurrentUser(null);
    showToast('Hesabdan çıxış edildi', 'info');
  };

  const acknowledgeSafety = () => {
    setSafetyAck(true);
    localStorage.setItem('monodoxia_safety_ack', 'true');
    showToast('Etik məxfilik və təhlükəsizlik razılığı qəbul edildi.', 'info');
  };

  // Course LMS Player
  const openPlayer = (courseId) => {
    const course = coursesList.find(c => c.id === courseId);
    if (!course) return;
    const firstModule = course.modules && course.modules.length > 0 ? course.modules[0] : null;
    const firstLesson = firstModule && firstModule.lessons && firstModule.lessons.length > 0 ? firstModule.lessons[0] : null;
    if (!firstLesson) {
      showToast('Bu kursun hələ dərsi əlavə edilməyib.', 'warning');
      return;
    }
    setActiveCourse(course);
    setActiveLesson(firstLesson);
    setPlayerModalOpen(true);
    try {
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.set('course', course.id);
        window.history.replaceState(window.history.state, '', url.toString());
      }
    } catch (e) {}
  };

  const handleSetPlayerModalOpen = (open) => {
    setPlayerModalOpen(open);
    if (!open) {
      try {
        if (typeof window !== 'undefined') {
          const url = new URL(window.location.href);
          if (url.searchParams.has('course')) {
            url.searchParams.delete('course');
            window.history.replaceState(window.history.state, '', url.toString());
          }
        }
      } catch (e) {}
    }
  };

  const toggleLessonDone = (courseId, lessonId) => {
    setProgress(prev => {
      const courseProg = prev[courseId] || { completedLessons: [], percent: 0 };
      const list = [...courseProg.completedLessons];
      const idx = list.indexOf(lessonId);
      if (idx > -1) {
        list.splice(idx, 1);
      } else {
        list.push(lessonId);
      }

      const course = coursesList.find(c => c.id === courseId);
      let total = 0;
      if (course?.modules) {
        course.modules.forEach(m => total += (m.lessons?.length || 0));
      }
      const percent = total > 0 ? Math.min(100, Math.round((list.length / total) * 100)) : 0;

      apiCall('save_student_progress', {
        courseId,
        completedLessons: list,
        percent
      });

      if (percent === 100 && courseProg.percent < 100 && course) {
        const cert = {
          id: 'MDX-' + Math.floor(100000 + Math.random() * 900000),
          courseTitle: course.title,
          studentName: currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : "Tələbə",
          date: new Date().toLocaleDateString('az-AZ'),
          instructor: course.instructor
        };
        setCertificates(cPrev => [...cPrev, cert]);
        setActiveCertificate(cert);
        setCertificateModalOpen(true);
        apiCall('save_certificate', cert);
        showToast('Təbriklər! Kursu tamamladınız və sertifikat qazandınız.', 'success');
      }

      return {
        ...prev,
        [courseId]: { completedLessons: list, percent }
      };
    });
  };

  // Booking
  const openBooking = (coachOrId, preselectedSlot) => {
    const coachId = typeof coachOrId === 'object' && coachOrId?.id ? coachOrId.id : coachOrId;
    const coach = coachesList.find(c => c.id === coachId) || (typeof coachOrId === 'object' && coachOrId?.name ? coachOrId : null);
    if (!coach) return;
    setActiveCoach(coach);
    setBookingPreselectedSlot(preselectedSlot || '');
    setBookingModalOpen(true);
  };

  const openExpert = (coachOrId) => {
    if (!coachOrId) return;
    const found = typeof coachOrId === 'string'
      ? (coachesList || []).find(c => c && (String(c.id) === String(coachOrId) || String(c.slug) === String(coachOrId)))
      : coachOrId;
    if (found) {
      setSelectedCoach(found);
      try {
        if (typeof window !== 'undefined') {
          const url = new URL(window.location.href);
          url.searchParams.set('expert', found.slug || found.id);
          window.history.replaceState(window.history.state, '', url.toString());
        }
      } catch (e) {}
    }
  };

  const closeExpert = () => {
    setSelectedCoach(null);
    try {
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.delete('expert');
        url.searchParams.delete('coach');
        window.history.replaceState(window.history.state, '', url.toString());
      }
    } catch (e) {}
  };

  const confirmBooking = async (bookingData) => {
    const coachId = activeCoach?.id || bookingData.coachId || '';
    const coachName = activeCoach?.name || bookingData.coachName || '';
    const slot = bookingData.slot || '';
    const selectedDate = bookingData.selectedDate || '';
    const startTime = bookingData.startTime || '';
    const endTime = bookingData.endTime || '';

    // Collision check against confirmed bookings
    const hasBookingConflict = bookings.some(b => {
      const matchCoach = (b.coachId && b.coachId === coachId) || (b.coachName && coachName && b.coachName.toLowerCase().trim() === coachName.toLowerCase().trim());
      if (!matchCoach || b.status !== 'Təsdiqləndi') return false;
      if (b.slot && slot && b.slot.trim() === slot.trim()) return true;
      if (selectedDate && b.selectedDate === selectedDate && startTime && b.startTime) {
        const bStart = b.startTime;
        const bEnd = b.endTime || b.startTime;
        const nStart = startTime;
        const nEnd = endTime || startTime;
        if (nStart < bEnd && nEnd > bStart) return true;
      }
      return false;
    });

    // Collision check against manual time blocks
    const hasBlockConflict = selectedDate && startTime ? timeBlocks.some(tb => {
      if (tb.coachId !== coachId) return false;
      if (tb.date !== selectedDate) return false;
      const tbEnd = tb.endTime || tb.startTime;
      const nEnd = endTime || startTime;
      return startTime < tbEnd && nEnd > tb.startTime;
    }) : false;

    if (hasBookingConflict || hasBlockConflict) {
      showToast('Bu tarix və saat aralığı artıq tutulub (rezervasiya və ya blok). Zəhmət olmasa başqa vaxt seçin.', 'error');
      return { success: false, message: 'Bu vaxt intervalı artıq tutulub.' };
    }

    const tempId = 'BK-' + Date.now();
    const newBooking = {
      id: tempId,
      coachId,
      coachName,
      slot,
      selectedDate,
      startTime,
      endTime,
      format: bookingData.type || bookingData.format || 'Online (Google Meet)',
      notes: bookingData.notes || '',
      userName: bookingData.userName || (currentUser ? (currentUser.name || '') : ''),
      userEmail: bookingData.userEmail || (currentUser ? (currentUser.email || '') : ''),
      userPhone: bookingData.userPhone || (currentUser ? (currentUser.phone || '') : ''),
      userAddress: bookingData.userAddress || '',
      isGuest: bookingData.isGuest !== undefined ? bookingData.isGuest : !currentUser,
      userId: currentUser?.id || '',
      status: 'Gözləyir',
      date: new Date().toLocaleDateString('az-AZ'),
      createdAt: new Date().toISOString()
    };

    setBookings(prev => [newBooking, ...prev]);

    // Send to backend — guest users get sent without requireAuthUser
    try {
      const token = csrfToken || sessionStorage.getItem('monodoxia_csrf') || '';
      const res = await fetch('/api.php?action=save_booking', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'X-CSRF-Token': token } : {})
        },
        credentials: 'include',
        body: JSON.stringify(newBooking)
      });
      const result = await res.json().catch(() => null);

      if (result?.csrf_token) {
        setCsrfToken(result.csrf_token);
        sessionStorage.setItem('monodoxia_csrf', result.csrf_token);
      }

      if (res.ok && result?.status === 'success' && result?.id) {
        setBookings(prev => prev.map(b =>
          b.id === tempId ? { ...b, id: result.id } : b
        ));
        showToast(`Sessiya müraciəti göndərildi: ${newBooking.coachName}`, 'success');
        return { success: true, id: result.id };
      } else {
        const errMsg = result?.message || 'Serverdə xəta baş verdi.';
        showToast(errMsg, 'error');
        return { success: false, message: errMsg };
      }
    } catch (err) {
      showToast(`Sessiya müraciəti qeydə alındı: ${newBooking.coachName}`, 'success');
      return { success: true, id: tempId };
    }
  };

  // Update booking end time (expert sets session duration after accepting)
  const updateBookingEndTime = (bookingId, newEndTime) => {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return;

    // Collision check: ensure new end time doesn't conflict
    if (booking.selectedDate && booking.startTime && newEndTime) {
      const collision = bookings.some(b => {
        if (b.id === bookingId || b.status !== 'Təsdiqləndi') return false;
        const matchCoach = b.coachId === booking.coachId;
        if (!matchCoach || b.selectedDate !== booking.selectedDate || !b.startTime) return false;
        const bEnd = b.endTime || b.startTime;
        return booking.startTime < bEnd && newEndTime > b.startTime;
      });
      if (collision) {
        showToast('Yeni bitmə saatı başqa bir rezervasiya ilə toqquşur!', 'error');
        return false;
      }
    }

    setBookings(prev => {
      const next = prev.map(b => {
        if (b.id === bookingId) {
          const updated = { ...b, endTime: newEndTime };
          // Also update the slot label
          if (b.selectedDate && b.startTime) {
            const formattedDate = b.selectedDate.split('-').reverse().join('.');
            updated.slot = `${formattedDate} ${b.startTime} - ${newEndTime}`;
          }
          return updated;
        }
        return b;
      });
      try { localStorage.setItem('monodoxia_bookings', JSON.stringify(next)); } catch (e) {}
      return next;
    });

    // Update coach schedule slot end time too
    setCoachesList(prevCoaches => {
      const next = prevCoaches.map(c => {
        if (c.id !== booking.coachId) return c;
        const updatedSchedule = (Array.isArray(c.scheduleSlots) ? c.scheduleSlots : []).map(s => {
          if (s.bookingId === bookingId || (s.date === booking.selectedDate && s.startTime === booking.startTime)) {
            const formattedDate = booking.selectedDate ? booking.selectedDate.split('-').reverse().join('.') : '';
            const newLabel = `${formattedDate ? formattedDate + ' ' : ''}${booking.startTime} - ${newEndTime}`;
            return { ...s, endTime: newEndTime, label: newLabel };
          }
          return s;
        });
        return { ...c, scheduleSlots: updatedSchedule };
      });
      try { localStorage.setItem('monodoxia_coaches', JSON.stringify(next)); } catch (e) {}
      return next;
    });

    apiCall('update_booking_status', { id: bookingId, end_time: newEndTime });
    showToast('Seansın bitmə vaxtı yeniləndi!', 'success');
    return true;
  };

  // Manual time block operations
  const addTimeBlock = (blockData) => {
    const coachId = blockData.coachId;
    const { date, startTime, endTime } = blockData;

    if (!coachId || !date || !startTime || !endTime) {
      showToast('Tarix, başlama və bitmə saatı mütləqdir!', 'error');
      return false;
    }
    if (startTime >= endTime) {
      showToast('Bitmə saatı başlama saatından sonra olmalıdır!', 'error');
      return false;
    }

    // Conflict with confirmed bookings
    const hasBookingConflict = bookings.some(b => {
      if (b.coachId !== coachId || b.status !== 'Təsdiqləndi') return false;
      if (b.selectedDate !== date || !b.startTime) return false;
      const bEnd = b.endTime || b.startTime;
      return startTime < bEnd && endTime > b.startTime;
    });
    if (hasBookingConflict) {
      showToast('Bu vaxt aralığında artıq təsdiqlənmiş rezervasiya var! Bloklama edilə bilməz.', 'error');
      return false;
    }

    // Conflict with existing blocks
    const hasBlockConflict = timeBlocks.some(tb => {
      if (tb.coachId !== coachId || tb.date !== date) return false;
      return startTime < tb.endTime && endTime > tb.startTime;
    });
    if (hasBlockConflict) {
      showToast('Bu vaxt aralığı artıq başqa bir blok ilə üst-üstə düşür!', 'error');
      return false;
    }

    const newBlock = {
      id: 'TB-' + Date.now(),
      coachId,
      date,
      startTime,
      endTime,
      reason: blockData.reason || '',
      createdAt: new Date().toISOString()
    };
    setTimeBlocks(prev => [...prev, newBlock]);
    showToast('Vaxt aralığı uğurla bloklandı!', 'success');
    return true;
  };

  const removeTimeBlock = (blockId) => {
    setTimeBlocks(prev => prev.filter(tb => tb.id !== blockId));
    showToast('Blok silindi, vaxt yenidən açıldı.', 'info');
  };

  // Refresh bookings from server (for coach panel reload)
  const refreshBookings = async () => {
    try {
      const res = await fetch('/api.php?action=get_bookings', { credentials: 'include' });
      const data = await res.json().catch(() => null);
      if (data?.status === 'success' && Array.isArray(data.bookings)) {
        const mapped = data.bookings.map(b => ({
          id: b.id,
          coachId: b.coachId || b.coach_id || '',
          coachName: b.coachName || b.coach_name || '',
          slot: b.slot || '',
          selectedDate: b.selectedDate || b.selected_date || '',
          startTime: b.startTime || b.start_time || '',
          endTime: b.endTime || b.end_time || '',
          format: b.format || '',
          notes: b.notes || '',
          status: b.status || 'Gözləyir',
          userName: b.userName || b.user_name || '',
          userEmail: b.userEmail || b.user_email || '',
          userPhone: b.userPhone || b.user_phone || '',
          userAddress: b.userAddress || b.user_address || '',
          isGuest: Boolean(b.isGuest || b.is_guest),
          userId: b.userId || b.user_id || '',
          date: b.date || (b.createdAt ? b.createdAt.split('T')[0] : (b.created_at ? b.created_at.split(' ')[0] : '')),
          createdAt: b.createdAt || b.created_at || ''
        }));
        setBookings(mapped);
        try { localStorage.setItem('monodoxia_bookings', JSON.stringify(mapped)); } catch (e) {}
      }
    } catch (e) {}
  };

  // Background polling for bookings: auto-syncs coach & admin panels immediately and every 15s
  useEffect(() => {
    if (!currentUser) return;
    const isCoachOrAdmin = currentUser.role === 'Kouç' || currentUser.role === 'Admin';
    if (!isCoachOrAdmin) return;
    refreshBookings();
    const timer = setInterval(() => {
      refreshBookings();
    }, 15000);
    return () => clearInterval(timer);
  }, [currentUser]);

  const updateTimeBlock = (blockId, updates) => {
    const existing = timeBlocks.find(tb => tb.id === blockId);
    if (!existing) return;

    const merged = { ...existing, ...updates };
    if (merged.startTime >= merged.endTime) {
      showToast('Bitmə saatı başlama saatından sonra olmalıdır!', 'error');
      return false;
    }

    // Conflict check (excluding self)
    const hasConflict = bookings.some(b => {
      if (b.coachId !== merged.coachId || b.status !== 'Təsdiqləndi') return false;
      if (b.selectedDate !== merged.date || !b.startTime) return false;
      const bEnd = b.endTime || b.startTime;
      return merged.startTime < bEnd && merged.endTime > b.startTime;
    }) || timeBlocks.some(tb => {
      if (tb.id === blockId || tb.coachId !== merged.coachId || tb.date !== merged.date) return false;
      return merged.startTime < tb.endTime && merged.endTime > tb.startTime;
    });

    if (hasConflict) {
      showToast('Yenilənmiş vaxt aralığı mövcud rezervasiya və ya blokla toqquşur!', 'error');
      return false;
    }

    setTimeBlocks(prev => prev.map(tb => tb.id === blockId ? { ...tb, ...updates } : tb));
    showToast('Blok yeniləndi!', 'success');
    return true;
  };

  const updateBookingStatus = (bookingId, newStatus, extraData = {}) => {
    let targetBooking = null;

    // Check collision if approving
    if (newStatus === 'Təsdiqləndi') {
      const existingToConfirm = bookings.find(b => b.id === bookingId);
      if (existingToConfirm) {
        // Use provided endTime (if expert set one) or existing
        const approvedEndTime = extraData.endTime || existingToConfirm.endTime || existingToConfirm.startTime;

        const isCollision = bookings.some(b => {
          if (b.id === bookingId || b.status !== 'Təsdiqləndi') return false;
          const matchCoach = (b.coachId && b.coachId === existingToConfirm.coachId) ||
                             (b.coachName && existingToConfirm.coachName && b.coachName.toLowerCase().trim() === existingToConfirm.coachName.toLowerCase().trim());
          if (!matchCoach) return false;
          if (b.slot && existingToConfirm.slot && b.slot.trim() === existingToConfirm.slot.trim()) return true;
          if (b.selectedDate && existingToConfirm.selectedDate && b.selectedDate === existingToConfirm.selectedDate && b.startTime && existingToConfirm.startTime) {
            const bStart = b.startTime;
            const bEnd = b.endTime || b.startTime;
            const nStart = existingToConfirm.startTime;
            const nEnd = approvedEndTime;
            return nStart < bEnd && nEnd > bStart;
          }
          return false;
        });

        // Also check against manual time blocks
        const blockConflict = existingToConfirm.selectedDate && existingToConfirm.startTime ? timeBlocks.some(tb => {
          if (tb.coachId !== existingToConfirm.coachId || tb.date !== existingToConfirm.selectedDate) return false;
          const nEnd = approvedEndTime;
          return existingToConfirm.startTime < tb.endTime && nEnd > tb.startTime;
        }) : false;

        if (isCollision || blockConflict) {
          showToast('Xəta: Bu saat aralığında artıq başqa bir rezervasiya və ya blok mövcuddur! Toqquşmanın qarşısı alındı.', 'error');
          return;
        }

        // If expert provided end time during approval, update booking
        if (extraData.endTime && extraData.endTime !== existingToConfirm.endTime) {
          setBookings(prev => prev.map(b => {
            if (b.id === bookingId) {
              const formattedDate = b.selectedDate ? b.selectedDate.split('-').reverse().join('.') : '';
              return {
                ...b,
                endTime: extraData.endTime,
                slot: b.selectedDate && b.startTime
                  ? `${formattedDate} ${b.startTime} - ${extraData.endTime}`
                  : b.slot
              };
            }
            return b;
          }));
        }
      }
    }

    setBookings(prev => {
      const next = prev.map(b => {
        if (b.id === bookingId) {
          targetBooking = { ...b, status: newStatus };
          return targetBooking;
        }
        return b;
      });
      try {
        localStorage.setItem('monodoxia_bookings', JSON.stringify(next));
      } catch (e) {}
      return next;
    });

    apiCall('update_booking_status', {
      id: bookingId,
      status: newStatus,
      end_time: extraData.endTime || (targetBooking ? targetBooking.endTime : '')
    });

    // When expert accepts: automatically reserve and mark the slot as booked/dolu in coach schedule
    if (newStatus === 'Təsdiqləndi' && targetBooking) {
      const bSlot = targetBooking.slot || `${targetBooking.selectedDate || ''} ${targetBooking.startTime || ''}-${targetBooking.endTime || ''}`.trim();
      const bCoachId = targetBooking.coachId;
      const bCoachName = targetBooking.coachName;

      setCoachesList(prevCoaches => {
        const nextCoaches = prevCoaches.map(c => {
          const matchId = bCoachId && c.id === bCoachId;
          const matchName = bCoachName && c.name && c.name.toLowerCase().trim() === bCoachName.toLowerCase().trim();
          if (matchId || matchName) {
            const currentSchedule = Array.isArray(c.scheduleSlots) ? [...c.scheduleSlots] : [];
            const currentBooked = Array.isArray(c.bookedSlots) ? [...c.bookedSlots] : [];
            
            const newSlotEntry = {
              id: 'slot-' + Date.now(),
              date: targetBooking.selectedDate || targetBooking.date || '',
              startTime: targetBooking.startTime || '',
              endTime: targetBooking.endTime || '',
              label: bSlot,
              isBooked: true,
              clientName: targetBooking.userName || 'İstifadəçi',
              note: `Saytdan rezervasiya (#${targetBooking.id})`,
              bookingId: targetBooking.id
            };

            const alreadyInSchedule = currentSchedule.some(s => s.label === bSlot || s.bookingId === targetBooking.id || (s.date === newSlotEntry.date && s.startTime === newSlotEntry.startTime));
            const updatedSchedule = alreadyInSchedule
              ? currentSchedule.map(s => ((s.label === bSlot || s.bookingId === targetBooking.id || (s.date === newSlotEntry.date && s.startTime === newSlotEntry.startTime)) ? { ...s, isBooked: true, clientName: targetBooking.userName, bookingId: targetBooking.id } : s))
              : [...currentSchedule, newSlotEntry];

            const alreadyInBooked = currentBooked.some(bs => (typeof bs === 'string' && bs === bSlot) || (bs.slot && bs.slot === bSlot) || bs.bookingId === targetBooking.id);
            const updatedBooked = alreadyInBooked
              ? currentBooked.map(bs => (typeof bs === 'object' && (bs.slot === bSlot || bs.bookingId === targetBooking.id) ? { ...bs, isBooked: true, bookingId: targetBooking.id } : bs))
              : [...currentBooked, { id: 'bs-' + targetBooking.id, slot: bSlot, date: newSlotEntry.date, isBooked: true, clientName: targetBooking.userName, bookingId: targetBooking.id }];

            const updatedCoach = {
              ...c,
              scheduleSlots: updatedSchedule,
              bookedSlots: updatedBooked
            };
            apiCall('save_coach', updatedCoach);
            return updatedCoach;
          }
          return c;
        });

        try {
          localStorage.setItem('monodoxia_coaches', JSON.stringify(nextCoaches));
        } catch (e) {}
        return nextCoaches;
      });

      showToast('Müraciət qəbul edildi və saat aralığı təqvimdə avtomatik dolu (rezerv) edildi!', 'success');
    } else if (newStatus === 'Ləğv edildi' && targetBooking) {
      const bSlot = targetBooking.slot || `${targetBooking.selectedDate || ''} ${targetBooking.startTime || ''}-${targetBooking.endTime || ''}`.trim();
      const bCoachId = targetBooking.coachId;
      const bCoachName = targetBooking.coachName;

      setCoachesList(prevCoaches => {
        const nextCoaches = prevCoaches.map(c => {
          const matchId = bCoachId && c.id === bCoachId;
          const matchName = bCoachName && c.name && c.name.toLowerCase().trim() === bCoachName.toLowerCase().trim();
          if (matchId || matchName) {
            const currentSchedule = Array.isArray(c.scheduleSlots) ? [...c.scheduleSlots] : [];
            const currentBooked = Array.isArray(c.bookedSlots) ? [...c.bookedSlots] : [];

            // Unmark schedule slot
            const updatedSchedule = currentSchedule.map(s => {
              const match = s.bookingId === targetBooking.id || s.label === bSlot ||
                (s.note && s.note.includes(targetBooking.id)) ||
                (s.date && targetBooking.selectedDate && s.date === targetBooking.selectedDate && s.startTime === targetBooking.startTime);
              if (match) {
                return { ...s, isBooked: false, clientName: '', note: '', bookingId: null };
              }
              return s;
            });

            // Remove from bookedSlots
            const updatedBooked = currentBooked.filter(bs => {
              if (typeof bs === 'string') return bs !== bSlot;
              if (bs.bookingId && bs.bookingId === targetBooking.id) return false;
              if (bs.id === 'bs-' + targetBooking.id) return false;
              if (bs.slot && bs.slot === bSlot) return false;
              return true;
            });

            const updatedCoach = {
              ...c,
              scheduleSlots: updatedSchedule,
              bookedSlots: updatedBooked
            };
            apiCall('save_coach', updatedCoach);
            return updatedCoach;
          }
          return c;
        });

        try {
          localStorage.setItem('monodoxia_coaches', JSON.stringify(nextCoaches));
        } catch (e) {}
        return nextCoaches;
      });

      showToast('Rezervasiya ləğv edildi və saat aralığı təqvimdə yenidən boşaldıldı (mövcud oldu).', 'info');
    } else {
      showToast(`Müraciət statusu: ${newStatus}`, 'success');
    }
  };

  const deleteBooking = (bookingId) => {
    deleteBookings([bookingId]);
  };

  const deleteBookings = (bookingIds) => {
    if (!Array.isArray(bookingIds) || bookingIds.length === 0) return;
    const idsSet = new Set(bookingIds.map(String));

    const toDelete = bookings.filter(b => idsSet.has(String(b.id)));

    // 1. Remove from bookings state and localStorage
    setBookings(prev => {
      const next = prev.filter(b => !idsSet.has(String(b.id)));
      try {
        localStorage.setItem('monodoxia_bookings', JSON.stringify(next));
      } catch (e) {}
      return next;
    });

    // 2. Free up any booked slots in coaches profiles
    if (toDelete.length > 0) {
      setCoachesList(prevCoaches => {
        const nextCoaches = prevCoaches.map(c => {
          let updated = false;
          let currentSchedule = Array.isArray(c.scheduleSlots) ? [...c.scheduleSlots] : [];
          let currentBooked = Array.isArray(c.bookedSlots) ? [...c.bookedSlots] : [];

          toDelete.forEach(targetBooking => {
            const matchId = targetBooking.coachId && c.id === targetBooking.coachId;
            const matchName = targetBooking.coachName && c.name && targetBooking.coachName.toLowerCase().trim() === c.name.toLowerCase().trim();
            if (matchId || matchName) {
              const bSlot = targetBooking.slot || `${targetBooking.selectedDate || ''} ${targetBooking.startTime || ''}-${targetBooking.endTime || ''}`.trim();
              
              currentSchedule = currentSchedule.map(s => {
                const match = s.bookingId === targetBooking.id || s.label === bSlot ||
                  (s.note && s.note.includes(targetBooking.id)) ||
                  (s.date && targetBooking.selectedDate && s.date === targetBooking.selectedDate && s.startTime === targetBooking.startTime);
                if (match) {
                  updated = true;
                  return { ...s, isBooked: false, clientName: '', note: '', bookingId: null };
                }
                return s;
              });

              const prevBookedLen = currentBooked.length;
              currentBooked = currentBooked.filter(bs => {
                if (typeof bs === 'string') return bs !== bSlot;
                if (bs.bookingId && bs.bookingId === targetBooking.id) return false;
                if (bs.id === 'bs-' + targetBooking.id) return false;
                if (bs.slot && bs.slot === bSlot) return false;
                return true;
              });
              if (currentBooked.length !== prevBookedLen) {
                updated = true;
              }
            }
          });

          if (updated) {
            const updatedCoach = {
              ...c,
              scheduleSlots: currentSchedule,
              bookedSlots: currentBooked
            };
            apiCall('save_coach', updatedCoach);
            return updatedCoach;
          }
          return c;
        });

        try {
          localStorage.setItem('monodoxia_coaches', JSON.stringify(nextCoaches));
        } catch (e) {}
        return nextCoaches;
      });
    }

    // 3. Delete from backend MySQL mdx_bookings
    apiCall('delete_booking', { ids: Array.from(idsSet) }).catch(() => {});
    showToast(bookingIds.length > 1 ? `${bookingIds.length} rezervasiya birdəfəlik silindi.` : 'Rezervasiya birdəfəlik silindi.', 'info');
  };

  // Community Topic Details, Likes & Comments (DATA-04: topic.likedBy əsaslı tək mənbə)
  const isTopicLiked = (topicId) => {
    if (!topicId) return false;
    const userId = currentUser?.id || 'guest';
    const found = communityTopics.find(t => t.id === topicId);
    if (!found) return false;
    if (Array.isArray(found.likedBy)) {
      if (currentUser?.id && found.likedBy.includes(currentUser.id)) return true;
      if (found.likedBy.includes(userId)) return true;
    }
    return false;
  };

  const likeTopic = async (topicId) => {
    if (!topicId) return;
    const userId = currentUser?.id || 'guest';
    const alreadyLiked = isTopicLiked(topicId);

    // DATA-07: Optimistic update üçün əvvəlki vəziyyəti saxlayırıq (Rollback üçün)
    const prevTopics = communityTopics;
    const prevSelected = selectedTopic;

    const nextTopics = prevTopics.map(t => {
      if (t.id === topicId) {
        const likedBy = Array.isArray(t.likedBy) ? [...t.likedBy] : [];
        const curLikes = typeof t.likes === 'number' ? t.likes : 0;
        if (alreadyLiked) {
          const newLikes = Math.max(0, curLikes - 1);
          return {
            ...t,
            likes: newLikes,
            likedBy: likedBy.filter(uid => uid !== userId && uid !== currentUser?.id)
          };
        } else {
          const newLikes = curLikes + 1;
          if (!likedBy.includes(userId)) likedBy.push(userId);
          return {
            ...t,
            likes: newLikes,
            likedBy
          };
        }
      }
      return t;
    });

    setCommunityTopics(nextTopics);
    safeSetLocalStorage('monodoxia_admin_topics', nextTopics);

    if (alreadyLiked) {
      showToast('Bəyənmə geri götürüldü', 'info');
    } else {
      showToast('Bəyənmə qeydə alındı ❤️', 'success');
    }

    setSelectedTopic(prev => {
      if (prev && prev.id === topicId) {
        const likedBy = Array.isArray(prev.likedBy) ? [...prev.likedBy] : [];
        const curLikes = typeof prev.likes === 'number' ? prev.likes : 0;
        if (alreadyLiked) {
          return {
            ...prev,
            likes: Math.max(0, curLikes - 1),
            likedBy: likedBy.filter(uid => uid !== userId && uid !== currentUser?.id)
          };
        } else {
          if (!likedBy.includes(userId)) likedBy.push(userId);
          return {
            ...prev,
            likes: curLikes + 1,
            likedBy
          };
        }
      }
      return prev;
    });

    // DATA-07: API rollback mexanizmi
    try {
      const res = await apiCall('like_community_post', { id: topicId, unlike: alreadyLiked });
      if (res && res.status !== 'success' && res.error) {
        // Rollback
        setCommunityTopics(prevTopics);
        safeSetLocalStorage('monodoxia_admin_topics', prevTopics);
        setSelectedTopic(prevSelected);
        showToast(res.message || 'Bəyənmə serverdə saxlanıla bilmədi', 'warning');
      }
    } catch (err) {
      setCommunityTopics(prevTopics);
      safeSetLocalStorage('monodoxia_admin_topics', prevTopics);
      setSelectedTopic(prevSelected);
      showToast('Şəbəkə xətası: bəyənmə qeydə alınmadı', 'warning');
    }
  };

  const openTopicDetail = (topic) => {
    if (!topic) return;
    const target = typeof topic === 'string' ? communityTopics.find(t => t.id === topic) : topic;
    if (target) {
      const fresh = communityTopics.find(t => t.id === target.id) || target;
      setSelectedTopic(fresh);
      setTopicDetailModalOpen(true);
      try {
        if (typeof window !== 'undefined') {
          const url = new URL(window.location.href);
          url.searchParams.set('post', fresh.id);
          window.history.replaceState(window.history.state, '', url.toString());
        }
      } catch (e) {}
    }
  };

  const closeTopicDetail = () => {
    setTopicDetailModalOpen(false);
    setSelectedTopic(null);
    try {
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.delete('post');
        url.searchParams.delete('topic');
        window.history.replaceState(window.history.state, '', url.toString());
      }
    } catch (e) {}
  };

  const handleSetTopicDetailModalOpen = (open) => {
    setTopicDetailModalOpen(open);
    if (!open) {
      setSelectedTopic(null);
      try {
        if (typeof window !== 'undefined') {
          const url = new URL(window.location.href);
          url.searchParams.delete('post');
          url.searchParams.delete('topic');
          window.history.replaceState(window.history.state, '', url.toString());
        }
      } catch (e) {}
    }
  };

  const addCommentToTopic = async (topicId, commentText, guestName = '', parentCommentId = null) => {
    if (!commentText || !commentText.trim()) {
      showToast('Zəhmət olmasa rəyinizi daxil edin', 'warning');
      return false;
    }

    const trimmed = commentText.trim();
    const authorName = currentUser
      ? `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || currentUser.email || 'İstifadəçi'
      : (guestName.trim() || 'Qonaq İştirakçı');

    const authorRole = currentUser?.role || (currentUser ? 'Klub Üzvü' : 'İcma Ziyarətçisi');

    const newComment = {
      id: 'c-' + (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Date.now()),
      author: authorName,
      authorRole: authorRole,
      avatar: currentUser?.avatar || null,
      text: trimmed,
      time: 'İndicə',
      createdAt: new Date().toISOString(),
      parentId: parentCommentId || null,
      replies: []
    };

    // DATA-07: Rollback üçün əvvəlki state saxlanılır
    const prevTopics = communityTopics;
    const prevSelected = selectedTopic;

    let updatedItem = null;

    setCommunityTopics(prev => {
      const next = prev.map(t => {
        if (t.id === topicId) {
          const currentComments = Array.isArray(t.comments) ? [...t.comments] : [];
          let updatedComments = [];

          if (parentCommentId) {
            updatedComments = currentComments.map(c => {
              if (c.id === parentCommentId) {
                const curReplies = Array.isArray(c.replies) ? c.replies : [];
                return {
                  ...c,
                  replies: [...curReplies, newComment]
                };
              }
              return c;
            });
          } else {
            updatedComments = [...currentComments, newComment];
          }

          const totalRepliesCount = updatedComments.reduce((acc, c) => acc + 1 + (Array.isArray(c.replies) ? c.replies.length : 0), 0);

          updatedItem = {
            ...t,
            comments: updatedComments,
            repliesCount: totalRepliesCount
          };
          return updatedItem;
        }
        return t;
      });
      safeSetLocalStorage('monodoxia_admin_topics', next);
      return next;
    });

    setSelectedTopic(prev => {
      if (prev && prev.id === topicId) {
        const currentComments = Array.isArray(prev.comments) ? [...prev.comments] : [];
        let updatedComments = [];

        if (parentCommentId) {
          updatedComments = currentComments.map(c => {
            if (c.id === parentCommentId) {
              const curReplies = Array.isArray(c.replies) ? c.replies : [];
              return {
                ...c,
                replies: [...curReplies, newComment]
              };
            }
            return c;
          });
        } else {
          updatedComments = [...currentComments, newComment];
        }

        const totalRepliesCount = updatedComments.reduce((acc, c) => acc + 1 + (Array.isArray(c.replies) ? c.replies.length : 0), 0);

        return {
          ...prev,
          comments: updatedComments,
          repliesCount: totalRepliesCount
        };
      }
      return prev;
    });

    try {
      const res = await apiCall('add_community_comment', { topicId, comment: newComment });
      if (res && res.status !== 'success' && res.error) {
        // Fallback: əgər admin/editor-dursa save_community_post-u sınayırıq
        const fallbackRes = await apiCall('save_community_post', updatedItem || { id: topicId });
        if (fallbackRes && fallbackRes.status !== 'success' && fallbackRes.error) {
          // Rollback
          setCommunityTopics(prevTopics);
          safeSetLocalStorage('monodoxia_admin_topics', prevTopics);
          setSelectedTopic(prevSelected);
          showToast(res.message || 'Rəy serverdə yadda saxlanılmadı', 'warning');
          return false;
        }
      }
      showToast(parentCommentId ? 'Cavabınız uğurla əlavə edildi' : 'Rəyiniz uğurla əlavə edildi', 'success');
      return true;
    } catch (err) {
      setCommunityTopics(prevTopics);
      safeSetLocalStorage('monodoxia_admin_topics', prevTopics);
      setSelectedTopic(prevSelected);
      showToast('Şəbəkə xətası: rəy əlavə olunmadı', 'warning');
      return false;
    }
  };

  const addTopic = async (title, content, badge = "Bloq Məqaləsi", author = null, translations = {}, extraData = {}) => {
    if (!canPostBlog(currentUser)) {
      showToast('Yalnız Super Admin, Moderator və Məzmun Redaktorları bloqda post paylaşa bilər.', 'warning');
      return { success: false, error: 'İcazə yoxdur' };
    }
    const rawSnippet = content ? content.replace(/<[^>]*>?/gm, '').slice(0, 180) : '';
    const cleanWords = (content || '').replace(/<[^>]*>?/gm, ' ').trim().split(/\s+/).filter(Boolean).length;
    const autoReadTime = `${Math.max(1, Math.ceil(cleanWords / 180))} dəqiqə`;
    const newT = {
      id: generateSecureId('topic'),
      badge: badge || "İcma Müzakirəsi",
      badgeClass: "text-secondary font-semibold",
      time: "İndicə",
      title,
      snippet: rawSnippet,
      content,
      desc: rawSnippet,
      author: author || (currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : "Üzv"),
      authorRole: currentUser?.role || "Klub Üzvü",
      authorAvatar: currentUser?.avatar || '',
      coverImage: extraData.coverImage || '',
      readTime: extraData.readTime || autoReadTime,
      status: extraData.status || 'published',
      category: extraData.category || 'general',
      likes: 0,
      likedBy: [],
      repliesCount: 0,
      comments: [],
      translations: translations || {}
    };
    setCommunityTopics(prev => {
      const next = [newT, ...prev];
      safeSetLocalStorage('monodoxia_admin_topics', next);
      return next;
    });
    setNewTopicModalOpen(false);
    const res = await apiCall('save_community_post', newT);
    if (res && res.status === 'success') {
      showToast(newT.status === 'draft' ? 'Qaralama olaraq yadda saxlanıldı.' : 'Məzmun uğurla dərc edildi.', 'success');
      return { success: true, topic: newT };
    } else {
      showToast(res?.message || 'Yadda saxlanılarkən xəta baş verdi', 'warning');
      return { success: false, error: res?.message };
    }
  };

  const deleteTopic = async (topicId) => {
    if (!topicId) return { success: false, error: 'ID yoxdur' };

    const previousTopics = [...communityTopics];
    const previousLocal = localStorage.getItem('monodoxia_admin_topics');

    // Optimistically update frontend state and cache
    const next = communityTopics.filter(t => t.id !== topicId);
    setCommunityTopics(next);
    safeSetLocalStorage('monodoxia_admin_topics', next);

    // If deleted topic was weeklyTopic, clear weeklyTopicId in homeContent
    if (homeContent?.community?.weeklyTopicId === topicId) {
      setHomeContent(prev => {
        const nextContent = {
          ...prev,
          community: {
            ...(prev?.community || {}),
            weeklyTopicId: null
          }
        };
        try {
          localStorage.setItem('monodoxia_home_content', JSON.stringify(nextContent));
        } catch (e) {}
        apiCall('save_cms_block', { block_key: 'community', content: nextContent.community }).catch(() => {});
        return nextContent;
      });
    }

    try {
      const res = await apiCall('delete_community_post', { id: topicId });
      if (res && res.status === 'success') {
        showToast('Mövzu uğurla silindi', 'success');
        return { success: true };
      } else {
        // Rollback state on failure
        setCommunityTopics(previousTopics);
        if (previousLocal !== null) {
          try {
            safeSetLocalStorage('monodoxia_admin_topics', JSON.parse(previousLocal));
          } catch (e) {}
        }
        const errMsg = res?.message || 'Mövzunu silmək mümkün olmadı';
        showToast(errMsg, 'error');
        return { success: false, error: errMsg };
      }
    } catch (err) {
      // Rollback state on network exception
      setCommunityTopics(previousTopics);
      if (previousLocal !== null) {
        try {
          safeSetLocalStorage('monodoxia_admin_topics', JSON.parse(previousLocal));
        } catch (e) {}
      }
      showToast('Serverlə əlaqə xətası baş verdi', 'error');
      return { success: false, error: err.message };
    }
  };

  const setWeeklyTopic = (topicId) => {
    const selected = (communityTopics || []).find(t => t.id === topicId);
    if (!selected) return;

    // Toggle: if already weekly, allow unsetting
    const isAlreadyWeekly = Boolean(selected.isWeekly || selected.badge?.includes('Həftənin Mövzusu'));

    let updatedList = [];
    let updatedTarget = null;

    setCommunityTopics(prev => {
      const next = prev.map(t => {
        if (t.id === topicId) {
          const nextWeekly = !isAlreadyWeekly;
          let nextBadge = t.badge || 'İcma Müzakirəsi';
          if (nextWeekly) {
            nextBadge = '🌟 Həftənin Mövzusu';
          } else {
            nextBadge = nextBadge.replace('🌟 Həftənin Mövzusu', 'İcma Müzakirəsi').trim() || 'İcma Müzakirəsi';
          }
          updatedTarget = {
            ...t,
            isWeekly: nextWeekly,
            badge: nextBadge,
            pinned: nextWeekly ? true : t.pinned
          };
          return updatedTarget;
        } else if (!isAlreadyWeekly) {
          // Only one topic can be the Weekly topic
          if (t.isWeekly || t.badge?.includes('Həftənin Mövzusu')) {
            return {
              ...t,
              isWeekly: false,
              badge: (t.badge || '').replace('🌟 Həftənin Mövzusu', 'İcma Müzakirəsi').trim() || 'İcma Müzakirəsi'
            };
          }
        }
        return t;
      });
      updatedList = next;
      safeSetLocalStorage('monodoxia_admin_topics', next);
      return next;
    });

    if (updatedTarget) {
      apiCall('save_community_post', updatedTarget);
    }

    // Sync with homeContent.community weekly section so it reflects across the entire platform
    setHomeContent(prev => {
      const prevComm = prev?.community || {};
      const newWeeklyTitle = !isAlreadyWeekly ? selected.title : prevComm.weeklyTitle;
      const newWeeklyDesc = !isAlreadyWeekly ? (selected.content || selected.snippet || selected.desc) : prevComm.weeklyDesc;
      const newWeeklyTopicId = !isAlreadyWeekly ? selected.id : null;

      const nextComm = {
        ...prevComm,
        weeklyTopicId: newWeeklyTopicId,
        ...(newWeeklyTitle ? { weeklyTitle: newWeeklyTitle } : {}),
        ...(newWeeklyDesc ? { weeklyDesc: newWeeklyDesc } : {})
      };

      const nextContent = {
        ...prev,
        community: nextComm
      };
      try {
        localStorage.setItem('monodoxia_home_content', JSON.stringify(nextContent));
      } catch (e) {}

      apiCall('save_cms_block', { block_key: 'community', content: nextComm });
      return nextContent;
    });

    if (!isAlreadyWeekly) {
      showToast(`"${selected.title.slice(0, 35)}..." Həftənin Mövzusu təyin edildi!`, 'success');
    } else {
      showToast('Həftənin mövzusu statusu ləğv edildi', 'info');
    }
  };

  const pinTopic = (topicId) => {
    let updatedItem = null;
    setCommunityTopics(prev => {
      const next = prev.map(t => {
        if (t.id === topicId) {
          const isCurrentlyPinned = Boolean(t.pinned || t.badge?.includes('Sabitlənmiş'));
          const nextPinned = !isCurrentlyPinned;
          let nextBadge = t.badge || 'İcma Müzakirəsi';
          if (nextPinned) {
            if (!nextBadge.includes('Sabitlənmiş')) nextBadge = '📌 Sabitlənmiş Müzakirə';
          } else {
            nextBadge = nextBadge.replace('📌 Sabitlənmiş Müzakirə', 'İcma Müzakirəsi').trim() || 'İcma Müzakirəsi';
          }
          updatedItem = { ...t, pinned: nextPinned, badge: nextBadge };
          return updatedItem;
        }
        return t;
      });
      safeSetLocalStorage('monodoxia_admin_topics', next);
      return next;
    });
    if (updatedItem) {
      apiCall('save_community_post', updatedItem);
    }
    showToast('Mövzu başlığa sabitləndi', 'success');
  };

  // Event Registration
  const registerEvent = (eventId) => {
    setEventsList(prev => prev.map(e => {
      if (e.id === eventId) {
        if (e.registered >= e.capacity) {
          showToast('Təəssüf ki, bütün yerlər doludur.', 'error');
          return e;
        }
        showToast(`Tədbirə qeydiyyatınız təsdiqləndi: ${e.title}`, 'success');
        return { ...e, registered: e.registered + 1 };
      }
      return e;
    }));
  };

  // Club Tier upgrade - routes to application workflow for admin approval
  const joinClubTier = (tier) => {
    openApplication(tier, 'club');
  };

  // ========================================================
  // MƏRKƏZLƏŞDİRİLMİŞ MÜRACİƏT VƏ QEYDİYYAT SİSTEMİ
  // ========================================================

  const openApplication = (targetItem, targetType = 'course', options = {}) => {
    const allowGuest = Boolean(options?.allowGuest || targetType === 'area');
    if (!currentUser && !allowGuest) {
      setAuthModalTab('login');
      setAuthModalOpen(true);
      showToast('Müraciət etmək üçün zəhmət olmasa daxil olun və ya qeydiyyatdan keçin.', 'warning');
      return;
    }

    let title = targetItem.title || targetItem.name || 'Proqram';
    let rawPrice = (targetItem.price !== undefined && targetItem.price !== null) ? String(targetItem.price).trim() : '';
    let price = '';
    if (rawPrice && rawPrice !== '0') {
      if (['pulsuz', 'ödənişsiz', 'free'].includes(rawPrice.toLowerCase())) {
        price = 'Pulsuz';
      } else {
        price = (rawPrice.startsWith('₼') || rawPrice.endsWith('AZN') || rawPrice.endsWith('₼')) ? rawPrice : `${rawPrice} AZN`;
      }
    }

    setActiveApplicationTarget({
      item: targetItem,
      type: targetType,
      id: targetItem.id,
      title: title,
      price: price,
      speaker: targetItem.speaker || targetItem.instructor || null,
      duration: targetItem.duration || targetItem.datetime || null,
      allowGuest
    });
    setApplicationModalOpen(true);
    if (targetType === 'event') {
      try {
        if (typeof window !== 'undefined') {
          const url = new URL(window.location.href);
          url.searchParams.set('event', targetItem.id);
          window.history.replaceState(window.history.state, '', url.toString());
        }
      } catch (e) {}
    }
  };

  const handleSetApplicationModalOpen = (open) => {
    setApplicationModalOpen(open);
    if (!open) {
      try {
        if (typeof window !== 'undefined') {
          const url = new URL(window.location.href);
          if (url.searchParams.has('event')) {
            url.searchParams.delete('event');
            window.history.replaceState(window.history.state, '', url.toString());
          }
        }
      } catch (e) {}
    }
  };

  const submitApplication = (formData) => {
    const isGuestSubmission = !currentUser && Boolean(formData.isGuest || formData.targetType === 'area');
    if (!currentUser && !isGuestSubmission) {
      setAuthModalTab('login');
      setAuthModalOpen(true);
      return { success: false, error: 'İstifadəçi daxil olmayıb' };
    }

    const effectiveUserId = currentUser ? currentUser.id : (`guest-${Date.now()}`);
    const effectiveUserName = currentUser
      ? (`${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || currentUser.name || 'İstifadəçi')
      : (String(formData.guestName || '').trim() || 'Qonaq Ziyarətçi');
    const effectiveUserEmail = currentUser
      ? currentUser.email
      : (String(formData.guestEmail || '').trim() || 'qonaq@monodoxia.academy');

    // Duplicate Check (for logged-in users)
    if (currentUser) {
      const duplicate = applicationsList.find(a =>
        a.userId === currentUser.id &&
        a.targetId === formData.targetId &&
        !['Rədd edildi', 'Ləğv edildi'].includes(a.status) &&
        !a.archived
      );

      if (duplicate) {
        showToast(`Siz artıq "${formData.targetTitle}" üzrə müraciət etmisiniz. Cari status: ${duplicate.status}`, 'warning');
        return { success: false, duplicate: true, existing: duplicate };
      }
    }

    const newApp = {
      id: generateSecureId('APP'),
      userId: effectiveUserId,
      userName: effectiveUserName,
      userEmail: effectiveUserEmail,
      userPhone: formData.userPhone || currentUser?.phone || '',
      targetType: formData.targetType,
      targetId: formData.targetId,
      targetTitle: formData.targetTitle,
      status: 'Yeni',
      paymentStatus: (formData.price && formData.price !== 'Pulsuz' && formData.price !== '0' && formData.price !== '₼ 0') ? 'Gözlənilir' : 'Tələb olunmur',
      attendanceStatus: 'Gözlənilir',
      price: formData.price || 'Pulsuz',
      formResponses: formData.formResponses || {},
      userNote: formData.userNote || '',
      adminNote: '',
      appliedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      archived: false
    };

    setApplicationsList(prev => [newApp, ...prev]);

    // Send internal notification (for logged-in users)
    const notifId = 'notif-' + Date.now();
    if (currentUser) {
      const newNotif = {
        id: notifId,
        userId: currentUser.id,
        title: 'Müraciətiniz Qəbul Edildi',
        message: `"${formData.targetTitle}" üzrə müraciətiniz qeydə alındı. Administrator tərəfindən baxılır.`,
        type: 'info',
        isRead: false,
        createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
      };
      setUserNotifications(prev => {
        const next = [newNotif, ...prev];
        safeSetLocalStorage('monodoxia_notifications', next);
        return next;
      });
    }

    setApplicationModalOpen(false);
    showToast(`Müraciətiniz uğurla göndərildi: ${formData.targetTitle}`, 'success');

    // Also try API sync in background if configured
    try {
      apiCall('submit_application', {
        id: newApp.id,
        user_id: newApp.userId,
        user_name: newApp.userName,
        user_email: newApp.userEmail,
        user_phone: newApp.userPhone,
        target_type: newApp.targetType,
        target_id: newApp.targetId,
        target_title: newApp.targetTitle,
        price: newApp.price,
        form_responses: newApp.formResponses,
        user_note: newApp.userNote,
        notification_id: notifId
      }).catch(() => {});
    } catch (e) {}

    return { success: true, application: newApp };
  };

  const submitTopicApplication = (title, content, badge = "Bloq Məqaləsi", extraData = {}) => {
    if (!currentUser) {
      setAuthModalTab('login');
      setAuthModalOpen(true);
      showToast('Bloqda məqalə paylaşmaq üçün daxil olun', 'warning');
      return null;
    }

    if (!canPostBlog(currentUser)) {
      showToast('Yalnız Super Admin, Moderator və Məzmun Redaktorları bloqda yazı paylaşa bilər.', 'warning');
      return null;
    }

    const topicId = generateSecureId('topic');
    const newApp = {
      id: generateSecureId('APP'),
      userId: currentUser.id,
      userName: `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || currentUser.name || 'Üzv',
      userEmail: currentUser.email || '',
      userPhone: currentUser.phone || '',
      targetType: 'community',
      targetId: topicId,
      targetTitle: title,
      price: 'Pulsuz',
      status: 'Yeni',
      paymentStatus: 'Tələb olunmur',
      attendanceStatus: 'Tələb olunmur',
      appliedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      updatedAt: null,
      adminNote: '',
      userNote: content,
      formResponses: {
        fld_topic_title: title,
        fld_topic_content: content,
        fld_badge: badge,
        cover_image: extraData.coverImage || '',
        read_time: extraData.readTime || '3 dəqiqə',
        category: extraData.category || 'general'
      },
      archived: false
    };

    setApplicationsList(prev => [newApp, ...prev]);

    // Send internal notification to the user
    const newNotif = {
      id: 'notif-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      userId: currentUser.id,
      title: 'Mövzu Müraciətiniz Qəbul Edildi',
      message: `"${title}" adlı yeni icma mövzusu üzrə müraciətiniz qeydə alındı və moderator baxışına göndərildi. Administrator təsdiqindən sonra saytda dərc ediləcək.`,
      type: 'info',
      isRead: false,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    setUserNotifications(prev => {
      const next = [newNotif, ...prev];
      safeSetLocalStorage('monodoxia_notifications', next);
      return next;
    });

    setNewTopicModalOpen(false);
    showToast('Mövzu müraciətiniz administratora göndərildi. Təsdiqdən sonra saytda görünəcək.', 'success');

    // Sync application to backend
    apiCall('submit_application', {
      id: newApp.id,
      user_id: newApp.userId,
      user_name: newApp.userName,
      user_email: newApp.userEmail,
      user_phone: newApp.userPhone,
      target_type: newApp.targetType,
      target_id: newApp.targetId,
      target_title: newApp.targetTitle,
      price: newApp.price,
      form_responses: newApp.formResponses,
      user_note: newApp.userNote,
      notification_id: newNotif.id
    }).catch(() => {});

    return newApp;
  };

  const updateApplicationStatus = (
    appId,
    newStatus,
    adminNote = null,
    paymentStatus = null,
    attendanceStatus = null,
    extraUpdates = {}
  ) => {
    // 1. Locate existing application synchronously
    const currentApp = applicationsList.find(a => a.id === appId);
    if (!currentApp) {
      console.warn('updateApplicationStatus: application not found for ID', appId);
      return;
    }

    let resolvedPayment = paymentStatus;
    if (resolvedPayment === null || resolvedPayment === undefined) {
      if (newStatus === 'Təsdiqləndi' || newStatus === 'Tamamlandı') {
        resolvedPayment = 'Ödənildi';
      } else if (newStatus === 'Rədd edildi' || newStatus === 'Ləğv edildi') {
        resolvedPayment = 'Qaytarıldı';
      } else {
        resolvedPayment = currentApp.paymentStatus || 'Gözlənilir';
      }
    }

    let resolvedAttendance = attendanceStatus;
    if (resolvedAttendance === null || resolvedAttendance === undefined) {
      if (newStatus === 'Təsdiqləndi' || newStatus === 'Tamamlandı') {
        resolvedAttendance = 'İştirak edəcək';
      } else if (newStatus === 'Rədd edildi' || newStatus === 'Ləğv edildi') {
        resolvedAttendance = 'İştirak etməyəcək';
      } else {
        resolvedAttendance = currentApp.attendanceStatus || 'Gözlənilir';
      }
    }

    const resolvedStatus = newStatus || currentApp.status;
    const resolvedAdminNote = adminNote !== null ? adminNote : (currentApp.adminNote || '');

    const updatedApp = {
      ...currentApp,
      ...(extraUpdates || {}),
      status: resolvedStatus,
      adminNote: resolvedAdminNote,
      paymentStatus: resolvedPayment,
      attendanceStatus: resolvedAttendance,
      updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    // Update state & localStorage immediately
    setApplicationsList(prev => {
      const nextList = prev.map(app => (app.id === appId ? updatedApp : app));
      safeSetLocalStorage('monodoxia_applications', nextList);
      return nextList;
    });

    // In-app notification for the applicant
    const isTopic = updatedApp.targetType === 'community' || updatedApp.targetType === 'forum';
    const notifType = (resolvedStatus === 'Təsdiqləndi' || resolvedStatus === 'Tamamlandı')
      ? 'success'
      : (['Rədd edildi', 'Ləğv edildi'].includes(resolvedStatus) ? 'error' : 'warning');

    let notifTitle = `Müraciət Statusu: ${resolvedStatus}`;
    let notifMsg = '';

    if (isTopic) {
      const topicNotes = resolvedAdminNote ? ` Moderator Qeydi: "${resolvedAdminNote}"` : '';
      if (resolvedStatus === 'Təsdiqləndi') {
        notifTitle = 'Mövzunuz Dərc Edildi';
        const pinText = (updatedApp.isPinned ?? updatedApp.pinned) ? ' Önə çıxarılan mövzu olaraq sabitləndi.' : '';
        const commentText = updatedApp.allowComments === false ? ' Mövzu rəylərə bağlı rejimdədir.' : ' Müzakirə və rəylərə açıqdır.';
        notifMsg = `Təbriklər! "${updatedApp.targetTitle}" adlı icma mövzunuz moderator heyəti tərəfindən təsdiqləndi və forumda dərc edildi.${pinText}${commentText}${topicNotes ? ' (' + topicNotes.trim() + ')' : ''}`;
      } else if (resolvedStatus === 'Rədd edildi') {
        notifTitle = 'Mövzu Qəbul Edilmədi';
        notifMsg = `"${updatedApp.targetTitle}" adlı icma mövzusu üzrə təklifiniz icma standartlarına və ya etik qaydalara uyğun görülmədi.${topicNotes ? ' (' + topicNotes.trim() + ')' : ''}`;
      } else if (resolvedStatus === 'Ləğv edildi') {
        notifTitle = 'Mövzu Sorğusu Ləğv Edildi';
        notifMsg = `"${updatedApp.targetTitle}" adlı icma mövzusu sorğunuz ləğv edildi.${topicNotes ? ' (' + topicNotes.trim() + ')' : ''}`;
      } else if (resolvedStatus === 'Baxılır') {
        notifTitle = 'Mövzunuz Moderator Baxışındadır';
        notifMsg = `"${updatedApp.targetTitle}" adlı icma mövzusu moderator heyəti tərəfindən nəzərdən keçirilir.${topicNotes ? ' (' + topicNotes.trim() + ')' : ''}`;
      } else if (resolvedStatus === 'Gözləmədə') {
        notifTitle = 'Mövzu Gözləmə Rejimindədir';
        notifMsg = `"${updatedApp.targetTitle}" adlı mövzunuz növbəti redaksiya planına uyğun olaraq gözləməyə alındı.${topicNotes ? ' (' + topicNotes.trim() + ')' : ''}`;
      } else {
        notifTitle = `Mövzu Statusu: ${resolvedStatus}`;
        notifMsg = `"${updatedApp.targetTitle}" adlı mövzunuzun vəziyyəti: ${resolvedStatus}.${topicNotes ? ' (' + topicNotes.trim() + ')' : ''}`;
      }
    } else {
      const details = [];
      if (resolvedPayment && resolvedPayment !== 'Tələb olunmur') details.push(`Ödəniş: ${resolvedPayment}`);
      if (resolvedAttendance && resolvedAttendance !== 'Tələb olunmur') details.push(`İştirak: ${resolvedAttendance}`);
      if (resolvedAdminNote) details.push(`Qeyd: ${resolvedAdminNote}`);
      const detailsSuffix = details.length > 0 ? ` (${details.join(' | ')})` : '';
      notifMsg = `"${updatedApp.targetTitle}" müraciətinizin statusu yeniləndi: ${resolvedStatus}.${detailsSuffix}`;
    }

    const newNotif = {
      id: 'notif-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      userId: updatedApp.userId,
      category: isTopic ? 'community' : 'application',
      title: notifTitle,
      message: notifMsg,
      type: notifType,
      isRead: false,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    setUserNotifications(prev => {
      const nextNotifs = [newNotif, ...prev];
      safeSetLocalStorage('monodoxia_notifications', nextNotifs);
      return nextNotifs;
    });

    // If approved, update live event/course occupancy / community topics
    if (resolvedStatus === 'Təsdiqləndi') {
      if (updatedApp.targetType === 'event' || updatedApp.targetType === 'webinar') {
        setEventsList(prev => prev.map(e => e.id === updatedApp.targetId ? { ...e, registered: Math.min(e.capacity, (e.registered || 0) + 1) } : e));
      } else if (updatedApp.targetType === 'course') {
        setCoursesList(prev => prev.map(c => c.id === updatedApp.targetId ? { ...c, occupancy: Math.min(100, (c.occupancy || 0) + 2) } : c));
      } else if (updatedApp.targetType === 'club') {
        let approvedTier = 'Basic';
        const title = updatedApp.targetTitle || '';
        if (title.toLowerCase().includes('vip')) {
          approvedTier = 'VIP';
        } else if (title.toLowerCase().includes('premium')) {
          approvedTier = 'Premium';
        } else if (title.toLowerCase().includes('basic')) {
          approvedTier = 'Basic';
        } else if (updatedApp.targetId) {
          approvedTier = updatedApp.targetId.replace('tier-', '').toUpperCase();
        }
        setUserTier(approvedTier);
        localStorage.setItem('monodoxia_tier', approvedTier);

        // If the approved application belongs to current user, update currentUser.tier
        if (currentUser && currentUser.id === updatedApp.userId) {
          updateCurrentUser({ tier: approvedTier });
        }
      } else if (updatedApp.targetType === 'community' || updatedApp.targetType === 'forum') {
        const topicId = updatedApp.targetId || ('topic-' + Date.now());
        const topicTitle = updatedApp.targetTitle || updatedApp.formResponses?.fld_topic_title || 'İcma Müzakirəsi';
        const topicContent = updatedApp.userNote || updatedApp.formResponses?.fld_topic_content || '';
        const topicBadge = updatedApp.formResponses?.fld_badge || 'İcma Müzakirəsi';
        const topicAuthor = updatedApp.userName || 'Üzv';
        const isPinned = Boolean(updatedApp.isPinned ?? updatedApp.pinned ?? false);
        const allowComments = updatedApp.allowComments !== undefined ? Boolean(updatedApp.allowComments) : true;

        const rawSnippet = topicContent ? topicContent.replace(/<[^>]*>?/gm, '').slice(0, 180) : '';
        const cleanWords = (topicContent || '').replace(/<[^>]*>?/gm, ' ').trim().split(/\s+/).filter(Boolean).length;
        const autoReadTime = `${Math.max(1, Math.ceil(cleanWords / 180))} dəqiqə`;
        const approvedTopic = {
          id: topicId,
          badge: topicBadge,
          badgeClass: 'text-secondary font-semibold',
          time: 'İndicə',
          title: topicTitle,
          snippet: rawSnippet,
          content: topicContent,
          desc: rawSnippet,
          author: topicAuthor,
          authorRole: 'Üzv',
          coverImage: updatedApp.formResponses?.cover_image || '',
          readTime: updatedApp.formResponses?.read_time || autoReadTime,
          status: 'published',
          category: updatedApp.formResponses?.category || 'general',
          likes: 0,
          likedBy: [],
          repliesCount: 0,
          pinned: isPinned,
          allowComments: allowComments,
          translations: {}
        };

        setCommunityTopics(prev => {
          if (prev.some(t => t.id === topicId)) {
            const next = prev.map(t => t.id === topicId ? { ...t, ...approvedTopic, pinned: isPinned, allowComments: allowComments } : t);
            safeSetLocalStorage('monodoxia_admin_topics', next);
            return next;
          }
          const next = [approvedTopic, ...prev];
          safeSetLocalStorage('monodoxia_admin_topics', next);
          return next;
        });

        apiCall('save_community_post', approvedTopic).catch(() => {});
      }
    } else if (resolvedStatus === 'Rədd edildi' || resolvedStatus === 'Ləğv edildi') {
      if (updatedApp.targetType === 'community' || updatedApp.targetType === 'forum') {
        if (updatedApp.targetId) {
          setCommunityTopics(prev => {
            const next = prev.filter(t => t.id !== updatedApp.targetId);
            safeSetLocalStorage('monodoxia_admin_topics', next);
            return next;
          });
          apiCall('delete_community_post', { id: updatedApp.targetId }).catch(() => {});
        }
      }
    }

    // Broadcast across local tabs & dispatch custom event
    try {
      window.dispatchEvent(new CustomEvent('monodoxia:application_updated', { detail: updatedApp }));
    } catch (e) {}

    showToast(`Müraciət statusu yeniləndi: ${resolvedStatus}`, notifType);

    // Sync with API
    apiCall('update_application_status', {
      id: appId,
      status: resolvedStatus,
      admin_note: resolvedAdminNote,
      payment_status: resolvedPayment,
      attendance_status: resolvedAttendance,
      user_phone: updatedApp.userPhone,
      user_name: updatedApp.userName,
      user_note: updatedApp.userNote,
      form_responses: updatedApp.formResponses,
      is_pinned: updatedApp.isPinned ?? updatedApp.pinned ? 1 : 0,
      allow_comments: updatedApp.allowComments !== false ? 1 : 0,
      notification_id: newNotif.id
    }).catch(err => {
      console.warn('API update_application_status sync failed:', err);
    });
  };

  const cancelApplication = (appId) => {
    updateApplicationStatus(appId, 'Ləğv edildi', 'İstifadəçi tərəfindən ləğv edildi.');
  };

  const deleteApplication = (appId, permanent = true) => {
    deleteApplications([appId], permanent);
  };

  const deleteApplications = (appIds, permanent = true) => {
    if (!Array.isArray(appIds) || appIds.length === 0) return;
    const idsSet = new Set(appIds.map(String));

    if (permanent) {
      setApplicationsList(prev => {
        const next = prev.filter(a => !idsSet.has(String(a.id)));
        try { localStorage.setItem('monodoxia_applications', JSON.stringify(next)); } catch (e) {}
        return next;
      });
    } else {
      setApplicationsList(prev => {
        const next = prev.map(a => idsSet.has(String(a.id)) ? { ...a, archived: true } : a);
        try { localStorage.setItem('monodoxia_applications', JSON.stringify(next)); } catch (e) {}
        return next;
      });
    }
    showToast(appIds.length > 1 ? `${appIds.length} müraciət birdəfəlik silindi.` : 'Müraciət silindi.', 'info');

    apiCall('delete_application', { ids: Array.from(idsSet), permanent }).catch(() => {});
  };

  // Form Fields Management
  const addFormField = (fieldData) => {
    const newField = {
      id: fieldData.id || ('fld_' + Date.now()),
      targetType: fieldData.targetType || fieldData.target_type || 'all',
      target_type: fieldData.targetType || fieldData.target_type || 'all',
      label: fieldData.label || '',
      fieldType: fieldData.fieldType || fieldData.field_type || 'text',
      field_type: fieldData.fieldType || fieldData.field_type || 'text',
      options: fieldData.options || [],
      placeholder: fieldData.placeholder || '',
      isRequired: Boolean(fieldData.isRequired !== undefined ? fieldData.isRequired : fieldData.is_required),
      is_required: (fieldData.isRequired || fieldData.is_required) ? 1 : 0,
      isActive: fieldData.isActive !== undefined ? Boolean(fieldData.isActive) : true,
      is_active: (fieldData.isActive !== undefined ? fieldData.isActive : true) ? 1 : 0,
      sortOrder: fieldData.sortOrder || fieldData.sort_order || (formFieldsList.length + 1),
      sort_order: fieldData.sortOrder || fieldData.sort_order || (formFieldsList.length + 1),
      translations: fieldData.translations || {}
    };

    setFormFieldsList(prev => {
      const next = [...prev, newField];
      localStorage.setItem('monodoxia_form_fields', JSON.stringify(next));
      return next;
    });
    showToast(`Form sahəsi əlavə edildi: ${newField.label}`, 'success');

    apiCall('save_form_field', newField).catch(() => {});
  };

  const updateFormField = (id, updates) => {
    const current = formFieldsList.find(f => f.id === id) || {};
    const mergedField = {
      ...current,
      ...updates,
      id,
      targetType: updates.targetType || updates.target_type || current.targetType || current.target_type || 'all',
      target_type: updates.targetType || updates.target_type || current.targetType || current.target_type || 'all',
      fieldType: updates.fieldType || updates.field_type || current.fieldType || current.field_type || 'text',
      field_type: updates.fieldType || updates.field_type || current.fieldType || current.field_type || 'text',
      label: updates.label !== undefined ? updates.label : (current.label || ''),
      placeholder: updates.placeholder !== undefined ? updates.placeholder : (current.placeholder || ''),
      options: updates.options !== undefined ? updates.options : (current.options || []),
      isRequired: updates.isRequired !== undefined ? Boolean(updates.isRequired) : Boolean(current.isRequired),
      is_required: updates.isRequired !== undefined ? (updates.isRequired ? 1 : 0) : (current.is_required ? 1 : 0),
      isActive: updates.isActive !== undefined ? Boolean(updates.isActive) : (current.isActive !== undefined ? Boolean(current.isActive) : true),
      is_active: updates.isActive !== undefined ? (updates.isActive ? 1 : 0) : (current.is_active !== undefined ? (current.is_active ? 1 : 0) : 1),
      sortOrder: updates.sortOrder || updates.sort_order || current.sortOrder || current.sort_order || 0,
      sort_order: updates.sortOrder || updates.sort_order || current.sortOrder || current.sort_order || 0,
      translations: updates.translations || current.translations || {}
    };

    setFormFieldsList(prev => {
      const next = prev.map(f => f.id === id ? mergedField : f);
      localStorage.setItem('monodoxia_form_fields', JSON.stringify(next));
      return next;
    });

    showToast('Form sahəsi yeniləndi', 'success');
    apiCall('save_form_field', mergedField).catch(() => {});
  };

  const deleteFormField = (id) => {
    setFormFieldsList(prev => {
      const next = prev.filter(f => f.id !== id);
      localStorage.setItem('monodoxia_form_fields', JSON.stringify(next));
      return next;
    });
    showToast('Form sahəsi silindi', 'info');

    apiCall('delete_form_field', { id }).catch(() => {});
  };

  // Notifications
  const markNotificationRead = (notifId) => {
    setUserNotifications(prev => {
      const updated = notifId === 'all'
        ? prev.map(n => currentUser ? (String(n.userId) === String(currentUser.id) ? { ...n, isRead: true } : n) : { ...n, isRead: true })
        : prev.map(n => String(n.id) === String(notifId) ? { ...n, isRead: true } : n);
      safeSetLocalStorage('monodoxia_notifications', updated);
      return updated;
    });
    apiCall('mark_notification_read', { id: notifId, user_id: currentUser?.id }).catch(() => {});
  };

  const clearNotifications = (arg = 'all') => {
    // If called directly from an event handler like onClick={clearNotifications}, arg is the React SyntheticEvent
    const isSingle = typeof arg === 'string' && arg !== 'all' && arg.trim() !== '';
    const notifId = isSingle ? arg : 'all';
    const userId = currentUser?.id;

    if (notifId === 'all') {
      setUserNotifications(prev => {
        const remaining = userId
          ? prev.filter(n => {
              const nUid = String(n.userId || '').replace(/^#/, '');
              const cUid = String(userId || '').replace(/^#/, '');
              const nAlt = nUid.startsWith('u') ? nUid.slice(1) : ('u' + nUid);
              return nUid !== cUid && nAlt !== cUid && String(n.userId) !== String(userId);
            })
          : [];
        safeSetLocalStorage('monodoxia_notifications', remaining);
        return remaining;
      });
      if (userId) {
        apiCall('clear_notifications', { user_id: userId }).catch(() => {});
      } else {
        apiCall('clear_notifications', {}).catch(() => {});
      }
      showToast('Bildirişlər təmizləndi', 'info');
    } else {
      setUserNotifications(prev => {
        const remaining = prev.filter(n => String(n.id) !== String(notifId));
        safeSetLocalStorage('monodoxia_notifications', remaining);
        return remaining;
      });
      apiCall('delete_notification', { id: notifId, user_id: userId }).catch(() => {});
      showToast('Bildiriş silindi', 'info');
    }
  };

  const deleteNotification = (notifId) => {
    if (typeof notifId === 'string' && notifId) {
      clearNotifications(notifId);
    }
  };

  const updateCurrentUser = (updates) => {
    setCurrentUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      return updated;
    });
    // Sync usersList in a separate synchronous setState call (safe — React batches these)
    setUsersList(uList => {
      if (!currentUser) return uList;
      const updatedName = `${updates.firstName || currentUser.firstName || ''} ${updates.lastName || currentUser.lastName || ''}`.trim();
      return uList.map(u => u.id === currentUser.id
        ? { ...u, ...updates, name: updatedName || u.name, email: updates.email || u.email }
        : u
      );
    });

    // If avatar / image is updated and user is a coach or matches a coach profile, sync to coachesList!
    const newAvatar = updates.avatar || updates.image;
    if (newAvatar && currentUser) {
      setCoachesList(cList => {
        const nextList = cList.map(c => {
          const matchUser = (c.userId && String(c.userId) === String(currentUser.id)) ||
            (c.name && currentUser.name && c.name.toLowerCase().trim() === currentUser.name.toLowerCase().trim()) ||
            (c.email && currentUser.email && c.email.toLowerCase().trim() === currentUser.email.toLowerCase().trim());
          if (matchUser) {
            try {
              const imgStore = JSON.parse(localStorage.getItem('monodoxia_coach_images') || '{}');
              imgStore[c.id] = newAvatar;
              localStorage.setItem('monodoxia_coach_images', JSON.stringify(imgStore));
            } catch (e) {}
            return { ...c, image: newAvatar, avatar: newAvatar };
          }
          return c;
        });
        return nextList;
      });
    }

    showToast('Profil məlumatları yeniləndi', 'success');
  };

  // Admin Operations (CRUD)
  const updateUser = (id, updates) => {
    setUsersList(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
    if (currentUser?.id === id) {
      setCurrentUser(prev => {
        const next = { ...prev, ...updates };
        localStorage.setItem('monodoxia_user', JSON.stringify(next));
        return next;
      });
    }
    showToast('İstifadəçi məlumatı yeniləndi', 'success');
    const target = usersList.find(u => u.id === id);
    const merged = { ...(target || {}), ...updates, id };
    apiCall('save_user', merged).catch(() => {});
  };

  const addUser = (newUser) => {
    const user = {
      id: 'usr_' + Date.now(),
      ...newUser,
      translations: newUser.translations || {},
      status: newUser.status || 'Aktiv',
      joinedDate: new Date().toISOString().split('T')[0]
    };
    setUsersList(prev => [user, ...prev]);
    showToast(`İstifadəçi əlavə edildi: ${user.name}`, 'success');

    apiCall('save_user', user).catch(() => {});
  };

  const deleteUser = async (id) => {
    // Prevent deleting the currently logged-in user or the last active Admin
    if (currentUser?.id === id) {
      showToast('Cari daxil olmuş admin hesabı silinə bilməz!', 'warning');
      return;
    }
    const target = usersList.find(u => u.id === id);
    if (target?.role === 'Admin') {
      const remainingAdmins = usersList.filter(u => u.role === 'Admin' && u.id !== id);
      if (remainingAdmins.length === 0) {
        showToast('Sistemdəki yeganə Admin hesabı silinə bilməz!', 'warning');
        return;
      }
    }

    setUsersList(prev => {
      const next = prev.filter(u => u.id !== id);
      try {
        localStorage.setItem('monodoxia_admin_users', JSON.stringify(next));
      } catch (e) {}
      return next;
    });

    const res = await apiCall('delete_user', { id });
    if (res?.status === 'success') {
      showToast('İstifadəçi silindi', 'info');
    } else {
      showToast(res?.message || 'İstifadəçi silinərkən xəta baş verdi', 'error');
    }
  };

  // ========================================================
  // RBAC (ROLE-BASED ACCESS CONTROL) SİSTEMİ
  // ========================================================

  const getUserEffectivePermissions = (user = currentUser) => {
    if (!user) return [];
    if (user.role === 'Admin') return ['*'];

    const userRoles = Array.isArray(user.roles) && user.roles.length > 0
      ? user.roles
      : [user.role || 'Tələbə'];

    if (userRoles.includes('Admin')) return ['*'];

    const permsSet = new Set();
    userRoles.forEach(rCodeOrId => {
      const found = rolesList.find(r => r.code === rCodeOrId || r.id === rCodeOrId);
      if (found && found.isActive !== false) {
        if (found.permissions?.includes('*')) {
          permsSet.add('*');
        } else if (Array.isArray(found.permissions)) {
          found.permissions.forEach(p => permsSet.add(p));
        }
      }
    });

    return Array.from(permsSet);
  };

  const hasPermission = (permissionKey, user = currentUser) => {
    if (!user) return false;
    if (user.role === 'Admin') return true;
    const perms = getUserEffectivePermissions(user);
    if (perms.includes('*')) return true;
    if (perms.includes(permissionKey)) return true;
    const [mod] = (permissionKey || '').split('.');
    if (perms.includes(`${mod}.*`)) return true;
    return false;
  };

  const canAccessAdmin = (user = currentUser) => {
    if (!user) return false;
    if (user.role === 'Admin') return true;
    const perms = getUserEffectivePermissions(user);
    if (perms.includes('*')) return true;
    const adminViewPerms = [
      'dashboard.view', 'applications.view', 'registrations.view',
      'users.view', 'roles.view', 'courses.view', 'categories.view',
      'club.view', 'events.view', 'community.view', 'translations.view',
      'maintenance.view', 'content.view', 'database.view', 'settings.view'
    ];
    return adminViewPerms.some(vp => perms.includes(vp));
  };

  const canPostBlog = (user = currentUser) => {
    if (!user) return false;
    const role = (user.role || '').toLowerCase().trim();
    // Super Admin / Admin, Moderator, and Məzmun Redaktoru (Editor / Content Editor)
    if (role === 'admin' || role === 'super admin') return true;
    if (role === 'moderator') return true;
    if (role === 'məzmun redaktoru' || role === 'mezmun redaktoru' || role === 'editor' || role === 'content editor') return true;
    return false;
  };

  const addRole = (newRole) => {
    const role = {
      id: 'role-' + Date.now(),
      name: (newRole.name || '').trim(),
      code: (newRole.code || newRole.name || '').trim(),
      description: newRole.description || '',
      isSystem: false,
      isActive: newRole.isActive !== undefined ? Boolean(newRole.isActive) : true,
      color: newRole.color || '#b45309',
      badgeClass: newRole.badgeClass || 'bg-amber-100 text-amber-800 border-amber-300',
      permissions: Array.isArray(newRole.permissions) ? newRole.permissions : [],
      translations: newRole.translations || {},
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    };

    setRolesList(prev => [...prev, role]);
    showToast(`Yeni rol yaradıldı: ${role.name}`, 'success');

    try {
      fetch('/api.php?action=save_role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(role)
      }).catch(() => {});
    } catch (e) {}

    return role;
  };

  const updateRole = (id, updates) => {
    const existing = rolesList.find(r => r.id === id);
    if (!existing) return;

    let safeUpdates = { ...updates, updatedAt: new Date().toISOString().split('T')[0] };
    // Critical safety: Super Admin role can never lose full privileges
    if (existing.isSystem && existing.code === 'Admin') {
      safeUpdates.isSystem = true;
      safeUpdates.isActive = true;
      safeUpdates.permissions = ['*'];
      safeUpdates.code = 'Admin';
    }

    setRolesList(prev => prev.map(r => r.id === id ? { ...r, ...safeUpdates } : r));

    // Cascade role code update to users if code changed
    if (safeUpdates.code && safeUpdates.code !== existing.code && existing.code !== 'Admin') {
      const oldCode = existing.code;
      const newCode = safeUpdates.code;

      setUsersList(prev => prev.map(u => {
        let changed = false;
        let nextRole = u.role;
        let nextRoles = u.roles;
        if (u.role === oldCode) {
          nextRole = newCode;
          changed = true;
        }
        if (Array.isArray(u.roles) && u.roles.includes(oldCode)) {
          nextRoles = u.roles.map(r => r === oldCode ? newCode : r);
          changed = true;
        }
        return changed ? { ...u, role: nextRole, roles: nextRoles } : u;
      }));

      if (currentUser) {
        let cuChanged = false;
        let cuRole = currentUser.role;
        let cuRoles = currentUser.roles;
        if (currentUser.role === oldCode) {
          cuRole = newCode;
          cuChanged = true;
        }
        if (Array.isArray(currentUser.roles) && currentUser.roles.includes(oldCode)) {
          cuRoles = currentUser.roles.map(r => r === oldCode ? newCode : r);
          cuChanged = true;
        }
        if (cuChanged) {
          setCurrentUser(prev => prev ? { ...prev, role: cuRole, roles: cuRoles } : prev);
        }
      }
    }

    showToast(`"${existing.name}" rolu yeniləndi`, 'success');

    try {
      fetch('/api.php?action=save_role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...existing, ...safeUpdates, oldCode: existing.code })
      }).catch(() => {});
    } catch (e) {}
  };

  const deleteRole = (id) => {
    const target = rolesList.find(r => r.id === id);
    if (!target) return false;

    if (target.isSystem || ['Admin', 'Tələbə', 'Kouç', 'Moderator'].includes(target.code)) {
      showToast('Kritik sistem rolları silinə bilməz!', 'warning');
      return false;
    }

    const assignedCount = usersList.filter(u => u.role === target.code || (Array.isArray(u.roles) && u.roles.includes(target.code))).length;
    if (assignedCount > 0) {
      showToast(`Bu rol hazırda ${assignedCount} istifadəçiyə təyin olunub. Silmədən öncə istifadəçilərin rolunu dəyişin.`, 'warning');
      return false;
    }

    setRolesList(prev => prev.filter(r => r.id !== id));
    showToast(`"${target.name}" rolu silindi`, 'info');

    try {
      fetch('/api.php?action=delete_role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, code: target.code })
      }).catch(() => {});
    } catch (e) {}

    return true;
  };

  const toggleRoleActive = (id) => {
    const target = rolesList.find(r => r.id === id);
    if (!target) return;
    if (target.isSystem && target.code === 'Admin') {
      showToast('Super Admin rolu deaktiv edilə bilməz!', 'warning');
      return;
    }
    const newStatus = !target.isActive;
    updateRole(id, { isActive: newStatus });
  };

  const duplicateRole = (id) => {
    const source = rolesList.find(r => r.id === id);
    if (!source) return;
    const cloned = {
      name: `${source.name} (Kopya)`,
      code: `${source.code}_kopya_${Date.now().toString().slice(-4)}`,
      description: source.description ? `${source.description} (Klonlanmış)` : '',
      color: source.color || '#b45309',
      badgeClass: source.badgeClass,
      permissions: source.permissions ? [...source.permissions] : [],
      isActive: true
    };
    addRole(cloned);
  };

  const buildMergedCourse = (c, updates) => {
    const updated = { ...c, ...updates };
    const azTrans = { ...(updated.translations?.az || {}) };
    if (updates.title !== undefined) azTrans.title = updates.title;
    if (updates.description !== undefined) azTrans.description = updates.description;
    if (updates.badge !== undefined) azTrans.badge = updates.badge;
    if (updates.status !== undefined) azTrans.status = updates.status;
    if (updates.duration !== undefined) azTrans.duration = updates.duration;
    if (updates.formatLabel !== undefined) azTrans.formatLabel = updates.formatLabel;
    if (updates.detailedDesc !== undefined) azTrans.detailedDesc = updates.detailedDesc;
    if (updates.methodology !== undefined) azTrans.methodology = updates.methodology;
    if (updates.detailModules !== undefined) azTrans.detailModules = updates.detailModules;
    if (updates.whoFor !== undefined) azTrans.whoFor = updates.whoFor;
    if (updates.outcomes !== undefined) azTrans.outcomes = updates.outcomes;

    if (updates.translations?.az) {
      if (updates.translations.az.title !== undefined) updated.title = updates.translations.az.title;
      if (updates.translations.az.description !== undefined) updated.description = updates.translations.az.description;
      if (updates.translations.az.badge !== undefined) updated.badge = updates.translations.az.badge;
      if (updates.translations.az.status !== undefined) updated.status = updates.translations.az.status;
      if (updates.translations.az.duration !== undefined) updated.duration = updates.translations.az.duration;
      if (updates.translations.az.formatLabel !== undefined) updated.formatLabel = updates.translations.az.formatLabel;
      if (updates.translations.az.detailedDesc !== undefined) updated.detailedDesc = updates.translations.az.detailedDesc;
      if (updates.translations.az.methodology !== undefined) updated.methodology = updates.translations.az.methodology;
      if (updates.translations.az.detailModules !== undefined) updated.detailModules = updates.translations.az.detailModules;
      if (updates.translations.az.whoFor !== undefined) updated.whoFor = updates.translations.az.whoFor;
      if (updates.translations.az.outcomes !== undefined) updated.outcomes = updates.translations.az.outcomes;
    }

    updated.translations = {
      ...(updated.translations || {}),
      az: azTrans
    };
    return updated;
  };

  const updateCourse = async (id, updates) => {
    const existing = coursesList.find(c => c.id === id);
    if (!existing) return { ok: false };
    const mergedCourse = buildMergedCourse(existing, updates);

    setCoursesList(prev => {
      const next = prev.map(c => (c.id === id ? buildMergedCourse(c, updates) : c));
      safeSetLocalStorage('monodoxia_admin_courses', next);
      return next;
    });

    const res = await apiCall('save_course', mergedCourse);
    if (res?.status === 'success') {
      if (res.image !== undefined && res.image !== mergedCourse.image) {
        setCoursesList(prev => {
          const next = prev.map(c => (c.id === id ? { ...c, image: res.image } : c));
          safeSetLocalStorage('monodoxia_admin_courses', next);
          return next;
        });
      }
      showToast('Kurs parametrləri yeniləndi', 'success');
      return { ok: true, data: res };
    }
    showToast(res?.message || 'Xəta: Kurs server bazasına yazıla bilmədi (yenidən cəhd edin)', 'error');
    return { ok: false, message: res?.message };
  };

  const addCourse = async (newCourse) => {
    const courseId = newCourse.id || ('course-' + Date.now());
    const course = {
      id: courseId,
      category: newCourse.category || 'psychology',
      badge: newCourse.badge || '',
      badgeClass: newCourse.badgeClass || 'bg-secondary/10 text-secondary',
      duration: newCourse.duration || '',
      deadline: newCourse.deadline || null,
      maxParticipants: (newCourse.maxParticipants !== undefined && newCourse.maxParticipants !== null && newCourse.maxParticipants !== '')
        ? Number(newCourse.maxParticipants)
        : null,
      initialParticipants: Number(newCourse.initialParticipants) || 0,
      title: newCourse.title,
      description: newCourse.description || '',
      instructor: newCourse.instructor || '',
      instructorRole: newCourse.instructor ? (newCourse.instructorRole || 'Sertifikatlı Kouç') : '',
      status: newCourse.status || 'Qrup qəbulu aktivdir',
      occupancy: Number(newCourse.occupancy) || 0,
      price: newCourse.price || '',
      image: newCourse.image || newCourse.coverImage || '',
      featured: Boolean(newCourse.featured),
      isOnline: newCourse.isOnline !== undefined ? Boolean(newCourse.isOnline) : true,
      formatLabel: newCourse.formatLabel || '',
      detailedDesc: newCourse.detailedDesc || '',
      methodology: newCourse.methodology || '',
      detailModules: newCourse.detailModules || '',
      whoFor: newCourse.whoFor || '',
      outcomes: newCourse.outcomes || '',
      translations: newCourse.translations || {
        az: {
          title: newCourse.title,
          description: newCourse.description || '',
          badge: newCourse.badge || '',
          status: newCourse.status || 'Qrup qəbulu aktivdir',
          duration: newCourse.duration || '',
          formatLabel: newCourse.formatLabel || '',
          detailedDesc: newCourse.detailedDesc || '',
          methodology: newCourse.methodology || '',
          detailModules: newCourse.detailModules || '',
          whoFor: newCourse.whoFor || '',
          outcomes: newCourse.outcomes || ''
        }
      },
      modules: newCourse.modules || [
        {
          id: 'm1',
          title: 'Modul 1: Giriş və Əsaslar',
          lessons: [
            { id: 'l1', title: '1.1 Orientasiya və Məqsədlər', duration: '20 dəq', type: 'video' }
          ]
        }
      ],
      tags: newCourse.tags || []
    };
    setCoursesList(prev => {
      const next = [...prev.filter(c => c.id !== courseId), course];
      safeSetLocalStorage('monodoxia_admin_courses', next);
      return next;
    });
    const res = await apiCall('save_course', course);
    if (res?.status === 'success') {
      if (res.image !== undefined && res.image !== course.image) {
        setCoursesList(prev => {
          const next = prev.map(c => (c.id === courseId ? { ...c, image: res.image } : c));
          safeSetLocalStorage('monodoxia_admin_courses', next);
          return next;
        });
      }
      showToast(`Yeni kurs əlavə edildi: ${course.title}`, 'success');
      return { ok: true, data: res };
    }
    showToast(res?.message || 'Xəta: Yeni kurs server bazasına yazıla bilmədi (yenidən cəhd edin)', 'error');
    return { ok: false, message: res?.message };
  };

  const deleteCourse = (id) => {
    setCoursesList(prev => {
      const next = prev.filter(c => c.id !== id);
      safeSetLocalStorage('monodoxia_admin_courses', next);
      return next;
    });
    apiCall('delete_course', { id });
    showToast('Kurs silindi', 'info');
  };

  const updateClubTier = (id, updates) => {
    let updatedTier = null;
    setClubTiersList(prev => {
      const next = prev.map(t => {
        if (t.id === id) {
          const updated = { ...t, ...updates };
          if (typeof updated.features === 'string') {
            updated.features = updated.features.split('\n').map(s => s.trim()).filter(Boolean);
          }

          const azTrans = { ...(updated.translations?.az || {}) };
          if (updates.name !== undefined) azTrans.name = updates.name;
          if (updates.desc !== undefined) azTrans.desc = updates.desc;
          if (updates.period !== undefined) azTrans.period = updates.period;
          if (updates.offer !== undefined) azTrans.offer = updates.offer;
          if (updates.features !== undefined) azTrans.features = updated.features;

          if (updates.translations?.az) {
            if (updates.translations.az.name !== undefined) updated.name = updates.translations.az.name;
            if (updates.translations.az.desc !== undefined) updated.desc = updates.translations.az.desc;
            if (updates.translations.az.period !== undefined) updated.period = updates.translations.az.period;
            if (updates.translations.az.offer !== undefined) updated.offer = updates.translations.az.offer;
            if (updates.translations.az.features !== undefined) updated.features = updates.translations.az.features;
          }

          updated.translations = {
            ...(updated.translations || {}),
            az: azTrans
          };

          updatedTier = updated;
          return updated;
        }
        return t;
      });
      localStorage.setItem('monodoxia_admin_tiers', JSON.stringify(next));
      return next;
    });

    if (updatedTier) {
      apiCall('save_club_tier', updatedTier).catch(() => {});
    }
    showToast('Abunəlik tarifi yeniləndi', 'success');
  };

  const addClubTier = (newTier) => {
    const tier = {
      id: 'tier-' + Date.now(),
      name: newTier.name,
      desc: newTier.desc || '',
      price: newTier.price,
      annualPrice: newTier.annualPrice || '',
      offer: newTier.offer !== undefined ? newTier.offer : '',
      offerDisabled: Boolean(newTier.offerDisabled),
      period: newTier.period || '/ aylıq',
      popular: Boolean(newTier.popular),
      translations: {
        ...(newTier.translations || {}),
        az: {
          ...(newTier.translations?.az || {}),
          name: newTier.name,
          desc: newTier.desc || '',
          period: newTier.period || '/ aylıq',
          offer: newTier.offer || '',
          features: Array.isArray(newTier.features)
            ? newTier.features
            : (newTier.features || '').split('\n').map(s => s.trim()).filter(Boolean)
        }
      },
      features: Array.isArray(newTier.features)
        ? newTier.features
        : (newTier.features || '').split('\n').map(s => s.trim()).filter(Boolean),
      active: true
    };
    setClubTiersList(prev => {
      const next = [...prev, tier];
      localStorage.setItem('monodoxia_admin_tiers', JSON.stringify(next));
      return next;
    });
    showToast(`Yeni abunəlik paketi əlavə edildi: ${tier.name}`, 'success');

    apiCall('save_club_tier', tier).catch(() => {});
  };

  const deleteClubTier = (id) => {
    setClubTiersList(prev => {
      const next = prev.filter(t => t.id !== id);
      localStorage.setItem('monodoxia_admin_tiers', JSON.stringify(next));
      return next;
    });
    showToast('Abunəlik paketi silindi', 'info');

    apiCall('delete_club_tier', { id }).catch(() => {});
  };

  const addEvent = (newEvent) => {
    const ev = {
      id: 'event-' + Date.now(),
      typeBadge: newEvent.typeBadge || 'VEBİNAR',
      badgeClass: 'bg-secondary/10 text-secondary',
      datetime: newEvent.datetime,
      title: newEvent.title,
      desc: newEvent.desc,
      speaker: newEvent.speaker,
      capacity: Number(newEvent.capacity) || 100,
      registered: 0,
      image: newEvent.image || '',
      price: newEvent.price || (newEvent.isFree ? 'Pulsuz' : '0 ₼'),
      status: newEvent.status || 'Aktiv',
      translations: {
        ...(newEvent.translations || {}),
        az: {
          ...(newEvent.translations?.az || {}),
          title: newEvent.title,
          desc: newEvent.desc,
          typeBadge: newEvent.typeBadge || 'VEBİNAR'
        }
      },
      isOnline: newEvent.isOnline ?? true
    };
    setEventsList(prev => {
      const next = [ev, ...prev];
      safeSetLocalStorage('monodoxia_admin_events', next);
      return next;
    });
    apiCall('save_event', ev).catch(err => {
      console.error('save_event API call failed:', err);
    });
    showToast(`Tədbir yaradıldı: ${ev.title}`, 'success');
  };

  const updateEvent = (id, updates) => {
    let mergedEvent = null;
    const currentList = eventsList || [];
    const target = currentList.find(e => e.id === id);
    if (!target) return;

    const updated = { ...target, ...updates };
    const azTrans = { ...(updated.translations?.az || {}) };
    if (updates.title !== undefined) azTrans.title = updates.title;
    if (updates.desc !== undefined) azTrans.desc = updates.desc;
    if (updates.typeBadge !== undefined) azTrans.typeBadge = updates.typeBadge;
    if (updates.datetime !== undefined) azTrans.datetime = updates.datetime;

    if (updates.translations?.az) {
      if (updates.translations.az.title !== undefined) updated.title = updates.translations.az.title;
      if (updates.translations.az.desc !== undefined) updated.desc = updates.translations.az.desc;
      if (updates.translations.az.typeBadge !== undefined) updated.typeBadge = updates.translations.az.typeBadge;
      if (updates.translations.az.datetime !== undefined) updated.datetime = updates.translations.az.datetime;
    }

    updated.translations = {
      ...(updated.translations || target.translations || {}),
      az: azTrans
    };
    mergedEvent = updated;

    setEventsList(prev => {
      const next = prev.map(e => e.id === id ? mergedEvent : e);
      safeSetLocalStorage('monodoxia_admin_events', next);
      return next;
    });

    if (mergedEvent) {
      apiCall('save_event', mergedEvent).catch(err => {
        console.error('save_event API update failed:', err);
      });
    }
    showToast('Tədbir məlumatları yeniləndi', 'success');
  };

  const deleteEvent = (id) => {
    setEventsList(prev => {
      const next = prev.filter(e => e.id !== id);
      safeSetLocalStorage('monodoxia_admin_events', next);
      return next;
    });
    apiCall('delete_event', { id }).catch(err => {
      console.error('delete_event API call failed:', err);
    });
    showToast('Tədbir silindi', 'info');
  };

  // Centralized Category Operations & Localizer
  const getCategoryLabel = (keyOrId, lang = 'az') => {
    if (!keyOrId) return '';
    const cat = Array.isArray(categoriesList) ? categoriesList.find(c => c && (c.key === keyOrId || c.id === keyOrId)) : null;
    if (!cat) return keyOrId;
    if (cat.translations && cat.translations[lang] && cat.translations[lang].name) {
      return cat.translations[lang].name;
    }
    return cat.name || cat.key || keyOrId;
  };

  const addCategory = (categoryData) => {
    const rawKey = categoryData.key || categoryData.name || 'category';
    const key = rawKey.toLowerCase().trim().replace(/[^a-z0-9_-]/g, '-');
    const newCat = {
      id: 'cat-' + Date.now(),
      key,
      slug: key,
      type: categoryData.type || 'course',
      target_type: categoryData.type || 'course',
      icon: categoryData.icon || 'category',
      name: categoryData.name || 'Yeni Kateqoriya',
      translations: {
        az: { name: categoryData.translations?.az?.name || categoryData.name || 'Yeni Kateqoriya', desc: categoryData.translations?.az?.desc || '' },
        en: { name: categoryData.translations?.en?.name || '', desc: categoryData.translations?.en?.desc || '' },
        tr: { name: categoryData.translations?.tr?.name || '', desc: categoryData.translations?.tr?.desc || '' },
        ru: { name: categoryData.translations?.ru?.name || '', desc: categoryData.translations?.ru?.desc || '' }
      }
    };
    setCategoriesList(prev => [...prev, newCat]);
    apiCall('save_category', newCat);
    showToast(`Kateqoriya əlavə edildi: ${newCat.name}`, 'success');
    return newCat;
  };

  const updateCategory = (id, updates) => {
    let mergedCat = null;
    setCategoriesList(prev => prev.map(c => {
      if (c.id === id) {
        mergedCat = { ...c, ...updates };
        return mergedCat;
      }
      return c;
    }));
    if (mergedCat) {
      apiCall('save_category', mergedCat);
    }
    showToast('Kateqoriya yeniləndi', 'success');
  };

  const deleteCategory = (id) => {
    setCategoriesList(prev => prev.filter(c => c.id !== id));
    apiCall('delete_category', { id });
    showToast('Kateqoriya silindi', 'info');
  };

  const updateTopic = async (id, updates) => {
    let updatedItem = null;
    setCommunityTopics(prev => {
      const next = prev.map(t => {
        if (t.id === id) {
          updatedItem = {
            ...t,
            ...updates,
            snippet: updates.snippet ?? t.snippet ?? updates.content,
            content: updates.content ?? updates.snippet ?? t.content,
            desc: updates.snippet ?? updates.content ?? t.desc
          };
          return updatedItem;
        }
        return t;
      });
      safeSetLocalStorage('monodoxia_admin_topics', next);
      return next;
    });
    if (updatedItem) {
      const res = await apiCall('save_community_post', updatedItem);
      if (res && res.status === 'success') {
        showToast('İcma mövzusu yeniləndi', 'success');
        return { success: true, item: updatedItem };
      } else {
        showToast(res?.message || 'Yenilənərkən xəta baş verdi', 'warning');
        return { success: false, error: res?.message };
      }
    }
    return { success: false };
  };

  const updatePlatformSettings = (newSettings) => {
    let merged = null;
    setPlatformSettings(prev => {
      merged = { ...prev, ...newSettings };
      if (newSettings.contactEmail !== undefined) {
        merged.contact_email = newSettings.contactEmail;
      }
      if (newSettings.contactPhone !== undefined) {
        merged.contact_phone = newSettings.contactPhone;
      }
      if (newSettings.contact_email !== undefined && !newSettings.contactEmail) {
        merged.contactEmail = newSettings.contact_email;
      }
      if (newSettings.contact_phone !== undefined && !newSettings.contactPhone) {
        merged.contactPhone = newSettings.contact_phone;
      }
      if (newSettings.maintenanceMode !== undefined) {
        merged.maintenance_mode = newSettings.maintenanceMode ? '1' : '0';
      }
      if (newSettings.maintenance_mode !== undefined) {
        merged.maintenanceMode = Boolean(newSettings.maintenance_mode === '1' || newSettings.maintenance_mode === 1 || newSettings.maintenance_mode === true);
      }
      if (newSettings.pageSlugs !== undefined) {
        merged.page_slugs = newSettings.pageSlugs;
      }
      if (newSettings.page_slugs !== undefined) {
        merged.pageSlugs = newSettings.page_slugs;
      }
      try {
        localStorage.setItem('monodoxia_admin_settings', JSON.stringify(merged));
      } catch (e) {}
      return merged;
    });

    if (merged) {
      apiCall('save_settings', merged).catch(() => {});
    }
    showToast('Platforma parametrləri yeniləndi', 'success');
  };

  // Contact Messages Management Helpers
  const submitContactMessage = async (formData) => {
    try {
      const res = await apiCall('submit_contact_message', formData);
      if (res && res.status === 'success') {
        showToast(res.message || 'Mesajınız qəbul edildi', 'success');
        return { success: true, message: res.message };
      } else {
        const errMsg = res?.message || 'Mesaj göndərilmədi. Zəhmət olmasa yenidən cəhd edin.';
        showToast(errMsg, 'error');
        return { success: false, message: errMsg };
      }
    } catch (e) {
      showToast('Şəbəkə xətası baş verdi', 'error');
      return { success: false, message: 'Şəbəkə xətası baş verdi' };
    }
  };

  const fetchContactMessages = useCallback(async (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    try {
      const res = await apiCall(`get_contact_messages&${qs}`, null, 'GET');
      if (res?.status === 'success') {
        setContactMessagesList(res.messages || []);
        if (res.counts?.unread !== undefined) {
          const newUnread = Number(res.counts.unread);
          setUnreadContactMessagesCount(prev => (prev !== newUnread ? newUnread : prev));
        }
        return res;
      }
      return null;
    } catch (e) {
      return null;
    }
  }, []);

  const updateContactMessage = useCallback(async (id, updates = {}) => {
    try {
      const res = await apiCall('update_contact_message', { id, ...updates });
      if (res?.status === 'success') {
        setContactMessagesList(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
        if (updates.is_read !== undefined) {
          setUnreadContactMessagesCount(prev => Math.max(0, updates.is_read ? prev - 1 : prev + 1));
        }
        showToast(res.message || 'Mesaj yeniləndi', 'success');
        return true;
      }
      showToast(res?.message || 'Xəta baş verdi', 'error');
      return false;
    } catch (e) {
      showToast('Şəbəkə xətası', 'error');
      return false;
    }
  }, []);

  const deleteContactMessage = useCallback(async (id) => {
    try {
      const res = await apiCall('delete_contact_message', { id });
      if (res?.status === 'success') {
        setContactMessagesList(prev => prev.filter(m => m.id !== id));
        showToast(res.message || 'Mesaj silindi', 'success');
        return true;
      }
      showToast(res?.message || 'Silinmədi', 'error');
      return false;
    } catch (e) {
      showToast('Şəbəkə xətası', 'error');
      return false;
    }
  }, []);

  const updateSqlConfig = (newConfig) => {
    setSqlConfig(prev => ({
      ...prev,
      ...newConfig,
      password: newConfig?.password ? '••••••••••••' : ''
    }));
    showToast('SQL Verilənlər Bazası konfiqurasiyası yadda saxlanıldı', 'success');
  };

  const testSqlConnection = async () => {
    showToast('Hostinger SQL serverinə qoşulma yoxlanılır...', 'info');
    const startTime = performance.now();
    try {
      const res = await fetch('/api.php?action=status');
      const latency = Math.round(performance.now() - startTime);
      const data = await res.json().catch(() => null);

      if (res.ok && data?.status === 'success') {
        const statusMsg = `Qoşuldu (${data.database || sqlConfig.database} • ${data.latency_ms || latency}ms)`;
        setSqlConfig(prev => ({
          ...prev,
          status: statusMsg,
          lastTested: new Date().toLocaleTimeString('az-AZ')
        }));
        showToast(`Hosting SQL bazası ilə əlaqə uğurla təsdiqləndi! (${data.tables_count || 0} cədvəl aşkarlandı)`, 'success');
        return { success: true, data };
      } else if (data?.status === 'config_required') {
        setSqlConfig(prev => ({
          ...prev,
          status: 'Konfiqurasiya Tələb Olunur (Şifrə daxil edilməyib)',
          lastTested: new Date().toLocaleTimeString('az-AZ')
        }));
        showToast(data.message || 'Hostinger SQL şifrəsini api.php və ya db_config.php faylında qeyd edin.', 'warning');
        return { success: false, data };
      } else {
        const errorMsg = data?.message || `HTTP ${res.status}: Qoşulmaq mümkün olmadı`;
        setSqlConfig(prev => ({
          ...prev,
          status: `Xəta: ${errorMsg.substring(0, 36)}...`,
          lastTested: new Date().toLocaleTimeString('az-AZ')
        }));
        showToast(`SQL Əlaqə Xətası: ${errorMsg}`, 'error');
        return { success: false, error: errorMsg };
      }
    } catch (err) {
      const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      const fallbackMsg = isLocalhost
        ? 'Lokal Rejim (Vite dev serverdə PHP mühərriki yoxdur. Hostinger serverinə yükləndikdə aktiv olacaq).'
        : `Serverlə əlaqə qurulmadı: ${err.message}`;

      setSqlConfig(prev => ({
        ...prev,
        status: isLocalhost ? 'Lokal Rejim (Offline mock)' : 'Əlaqə yoxdur',
        lastTested: new Date().toLocaleTimeString('az-AZ')
      }));
      showToast(fallbackMsg, isLocalhost ? 'info' : 'error');
      return { success: false, error: err.message, isLocal: isLocalhost };
    }
  };

  const migrateDatabaseTables = async () => {
    showToast('Hostinger SQL cədvəlləri yoxlanılır və miqrasiya edilir...', 'info');
    try {
      const res = await fetch('/api.php?action=migrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json().catch(() => null);

      if (res.ok && data?.status === 'success') {
        showToast(data.message || 'Bütün SQL cədvəlləri uğurla miqrasiya edildi!', 'success');
        return { success: true, tables: data.migrated_tables };
      } else {
        const msg = data?.message || `Miqrasiya xətası (HTTP ${res.status})`;
        showToast(msg, 'error');
        return { success: false, error: msg };
      }
    } catch (err) {
      const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      if (isLocalhost) {
        showToast('Lokal Vite rejimindəsiniz. Hostinger-də "hostinger_monodoxia_schema.sql" faylını phpMyAdmin-dən idxal edə və ya canlı serverdə bu düyməni sıxa bilərsiniz.', 'info');
      } else {
        showToast(`Miqrasiya sorğusu göndərilmədi: ${err.message}`, 'error');
      }
      return { success: false, error: err.message };
    }
  };

  // Home Content CMS Block Editor
  const updateHomeBlock = (blockKey, blockData) => {
    const currentBlock = homeContent?.[blockKey] || {};
    const baseTrans = INITIAL_HOME_CONTENT[blockKey]?.translations || {};
    const curTrans = currentBlock.translations || {};
    const newTrans = blockData?.translations || {};
    const mergedTranslations = {
      az: { ...(baseTrans.az || {}), ...(curTrans.az || {}), ...(newTrans.az || {}) },
      en: { ...(baseTrans.en || {}), ...(curTrans.en || {}), ...(newTrans.en || {}) },
      tr: { ...(baseTrans.tr || {}), ...(curTrans.tr || {}), ...(newTrans.tr || {}) },
      ru: { ...(baseTrans.ru || {}), ...(curTrans.ru || {}), ...(newTrans.ru || {}) }
    };
    const mergedBlock = {
      ...currentBlock,
      ...blockData,
      translations: mergedTranslations
    };

    setHomeContent(prev => {
      const prevBlock = prev?.[blockKey] || {};
      const updated = {
        ...prevBlock,
        ...blockData,
        translations: mergedTranslations
      };
      const nextContent = {
        ...prev,
        [blockKey]: updated
      };
      try {
        localStorage.setItem('monodoxia_home_content', JSON.stringify(nextContent));
      } catch (e) {}
      return nextContent;
    });

    apiCall('save_cms_block', { block_key: blockKey, content: mergedBlock });
    showToast(`"${blockKey.toUpperCase()}" bloku uğurla yeniləndi!`, 'success');
  };

  const resetHomeBlock = (blockKey) => {
    if (INITIAL_HOME_CONTENT[blockKey]) {
      setHomeContent(prev => ({
        ...prev,
        [blockKey]: INITIAL_HOME_CONTENT[blockKey]
      }));
      apiCall('save_cms_block', { block_key: blockKey, content: INITIAL_HOME_CONTENT[blockKey] });
      showToast(`"${blockKey.toUpperCase()}" bloku ilkin vəziyyətinə qaytarıldı`, 'info');
    }
  };

  const uploadHeroImage = async (blockKey, file) => {
    const token = csrfToken || sessionStorage.getItem('monodoxia_csrf') || '';
    let uploadFile = file;
    let uploadName = file?.name || 'hero.jpg';
    if (file && file.type && file.type.startsWith('image/') && file.size > 900 * 1024) {
      try {
        const prepared = await prepareCompressedImage(file, 1600, 0.85);
        if (prepared?.blob && prepared.blob.size > 0 && prepared.blob.size < file.size) {
          uploadFile = prepared.blob;
          uploadName = prepared.filename;
        }
      } catch {}
    }

    const formData = new FormData();
    formData.append('block_key', blockKey);
    formData.append('image', uploadFile, uploadName);

    try {
      const res = await fetch('/api.php?action=upload_hero_image', {
        method: 'POST',
        headers: {
          'X-CSRF-Token': token
        },
        credentials: 'include',
        body: formData
      });
      const data = await res.json();
      if (!res.ok || data.status !== 'success') {
        return { success: false, message: data?.message || 'Şəkil yüklənə bilmədi' };
      }
      const newUrl = data.url || data.hero_image;
      setHomeContent(prev => {
        const curBlock = prev?.[blockKey] || {};
        const nextContent = {
          ...prev,
          [blockKey]: {
            ...curBlock,
            hero_image: newUrl
          }
        };
        try { localStorage.setItem('monodoxia_home_content', JSON.stringify(nextContent)); } catch (e) {}
        return nextContent;
      });
      return { success: true, url: newUrl, message: data.message };
    } catch (err) {
      return { success: false, message: 'Server ilə bağlantı xətası baş verdi' };
    }
  };

  const deleteHeroImage = async (blockKey) => {
    const token = csrfToken || sessionStorage.getItem('monodoxia_csrf') || '';
    try {
      const res = await fetch('/api.php?action=delete_hero_image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': token
        },
        credentials: 'include',
        body: JSON.stringify({ block_key: blockKey })
      });
      const data = await res.json();
      if (!res.ok || data.status !== 'success') {
        return { success: false, message: data?.message || 'Şəkil silinə bilmədi' };
      }
      setHomeContent(prev => {
        const curBlock = prev?.[blockKey] || {};
        const updatedBlock = { ...curBlock };
        delete updatedBlock.hero_image;
        const nextContent = {
          ...prev,
          [blockKey]: updatedBlock
        };
        try { localStorage.setItem('monodoxia_home_content', JSON.stringify(nextContent)); } catch (e) {}
        return nextContent;
      });
      return { success: true, message: data.message };
    } catch (err) {
      return { success: false, message: 'Server ilə bağlantı xətası baş verdi' };
    }
  };

  // Navigation Menu Items Operations
  const updateNavItems = (newItems) => {
    const sorted = [...(newItems || [])].map((item, idx) => ({
      ...item,
      order: idx + 1
    }));
    const currentNavbar = homeContent?.navbar || {};
    const updatedNavbar = {
      ...currentNavbar,
      items: sorted
    };
    updateHomeBlock('navbar', updatedNavbar);
  };

  const resetNavItems = () => {
    updateNavItems(DEFAULT_NAVBAR_ITEMS);
    showToast('Naviqasiya menyusu ilkin vəziyyətinə qaytarıldı', 'info');
  };

  // Pillars Operations
  const addPillar = (pillar) => {
    const newPillar = {
      id: 'pillar-' + Date.now(),
      icon: pillar.icon || 'psychology',
      title: pillar.title,
      desc: pillar.desc,
      translations: pillar.translations || {
        az: { title: pillar.title, desc: pillar.desc }
      }
    };
    setPillarsList(prev => [...prev, newPillar]);
    showToast(`Yeni dəyər kartı əlavə edildi: ${newPillar.title}`, 'success');
  };

  const updatePillar = (id, updates) => {
    setPillarsList(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    showToast('Məram kartı yeniləndi', 'success');
  };

  const deletePillar = (id) => {
    setPillarsList(prev => prev.filter(p => p.id !== id));
    showToast('Sütun silindi', 'info');
  };

  const updateAllPillars = (newList) => {
    setPillarsList(newList);
  };

  // Areas Operations
  const addArea = (area) => {
    const newArea = {
      id: 'area-' + Date.now(),
      number: area.number || `0${areasList.length + 1} / SAHƏ`,
      title: area.title,
      icon: area.icon || 'explore',
      desc: area.desc
    };
    setAreasList(prev => [...prev, newArea]);
    showToast(`Yeni inkişaf sahəsi əlavə edildi: ${newArea.title}`, 'success');
  };

  const updateArea = (id, updates) => {
    setAreasList(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
    showToast('İnkişaf sahəsi yeniləndi', 'success');
  };

  const deleteArea = (id) => {
    setAreasList(prev => prev.filter(a => a.id !== id));
    showToast('İnkişaf sahəsi silindi', 'info');
  };

  const updateAllAreas = (newList) => {
    setAreasList(sanitizeAreasList(newList));
  };

  // Coaches Operations
  const addCoach = (coach) => {
    let coachImg = coach.image || '';
    if (!coachImg) {
      const u = (usersList || []).find(usr => (coach.userId && String(usr.id) === String(coach.userId)) || (coach.name && usr.name && usr.name.toLowerCase().trim() === coach.name.toLowerCase().trim()));
      coachImg = u?.avatar || u?.image || '';
    }
    const newCoachId = coach.id || ('coach-' + Date.now());
    if (coachImg) {
      try {
        const imgStore = JSON.parse(localStorage.getItem('monodoxia_coach_images') || '{}');
        imgStore[newCoachId] = coachImg;
        localStorage.setItem('monodoxia_coach_images', JSON.stringify(imgStore));
      } catch (e) {}
    }
    const newCoach = {
      id: newCoachId,
      userId: coach.userId || null,
      name: coach.name,
      title: coach.title || 'Psixologiya və Fərdi İnkişaf Mütəxəssisi',
      experience: coach.experience || '5+ il təcrübə',
      bio: coach.bio || coach.experience || '',
      image: coachImg,
      specialties: Array.isArray(coach.specialties) ? coach.specialties : (coach.specialties ? coach.specialties.split(',').map(s => s.trim()).filter(Boolean) : ['Fərdi İnkişaf']),
      availableSlots: coach.availableSlots || []
    };
    setCoachesList(prev => [...prev, newCoach]);
    if (coach.userId) {
      setUsersList(prev => prev.map(u => u.id === coach.userId ? { ...u, role: 'Kouç' } : u));
    }
    apiCall('save_coach', newCoach);
    showToast(`Ekspert heyətinə təyin edildi: ${newCoach.name}`, 'success');
  };

  const updateCoach = (id, updates) => {
    const existing = coachesList.find(c => c.id === id) || {};
    const spec = typeof updates.specialties === 'string'
      ? updates.specialties.split(',').map(s => s.trim()).filter(Boolean)
      : (updates.specialties !== undefined ? updates.specialties : existing.specialties);

    // Store image separately to avoid localStorage quota issues
    const imageToSave = updates.image || existing.image || '';
    if (imageToSave) {
      try {
        const imgStore = JSON.parse(localStorage.getItem('monodoxia_coach_images') || '{}');
        imgStore[id] = imageToSave;
        localStorage.setItem('monodoxia_coach_images', JSON.stringify(imgStore));
      } catch (e) {}
    }

    const mergedCoach = {
      ...existing,
      ...updates,
      image: imageToSave,
      ...(spec ? { specialties: spec } : {}),
      translations: {
        ...(existing.translations || {}),
        ...(updates?.translations || {})
      }
    };

    setCoachesList(prev => {
      const nextList = prev.map(c => {
        if (c.id === id) {
          return {
            ...c,
            ...updates,
            image: imageToSave,
            ...(spec ? { specialties: spec } : {}),
            translations: {
              ...(c.translations || {}),
              ...(updates?.translations || {})
            }
          };
        }
        return c;
      });
      try {
        // Save without large base64 images to avoid quota
        const listToSave = nextList.map(c => ({
          ...c,
          image: (c.image && c.image.startsWith('data:')) ? '' : (c.image || '')
        }));
        localStorage.setItem('monodoxia_coaches', JSON.stringify(listToSave));
      } catch (e) {}
      return nextList;
    });

    apiCall('save_coach', mergedCoach);
    showToast('Kouç profili yeniləndi', 'success');
  };

  const deleteCoach = (id) => {
    setCoachesList(prev => {
      const nextList = prev.filter(c => c.id !== id);
      try {
        localStorage.setItem('monodoxia_coaches', JSON.stringify(nextList));
      } catch (e) {}
      return nextList;
    });
    apiCall('delete_coach', { id });
    showToast('Kouç silindi', 'info');
  };

  // Expert Reviews & Star Ratings
  const addCoachReview = (coachId, reviewData) => {
    const newReview = {
      id: 'cr-' + Date.now(),
      coachId,
      userId: currentUser?.id || 'u-guest-' + Date.now(),
      userName: currentUser?.name || reviewData.userName || 'İstifadəçi',
      userRole: currentUser?.role || 'Üzv',
      rating: Number(reviewData.rating) || 5,
      comment: reviewData.comment || '',
      createdAt: new Date().toISOString()
    };

    setCoachReviews(prev => [newReview, ...prev]);

    // Recalculate coach's rating and reviewsCount
    setCoachesList(prev => {
      const nextList = prev.map(c => {
        if (c.id === coachId) {
          const coachAllReviews = [newReview, ...coachReviews.filter(r => r.coachId === coachId)];
          const avg = (coachAllReviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / coachAllReviews.length).toFixed(1);
          return {
            ...c,
            rating: avg,
            reviewsCount: coachAllReviews.length
          };
        }
        return c;
      });
      try {
        localStorage.setItem('monodoxia_coaches', JSON.stringify(nextList));
      } catch (e) {}
      return nextList;
    });

    showToast('Rəyiniz və qiymətləndirməniz uğurla əlavə edildi!', 'success');
    return newReview;
  };

  // Expert Self-Added Certificates
  const addCoachCertificate = (coachId, certData) => {
    const newCustomCert = {
      id: 'cc-' + Date.now(),
      title: certData.title,
      issuer: certData.issuer || 'Akkreditasiya Təşkilatı',
      issueDate: certData.issueDate || new Date().getFullYear().toString(),
      credentialId: certData.credentialId || '',
      credentialUrl: certData.credentialUrl || '',
      createdAt: new Date().toISOString()
    };

    setCoachesList(prev => {
      const nextList = prev.map(c => {
        if (c.id === coachId) {
          const currentCerts = Array.isArray(c.customCertificates) ? c.customCertificates : [];
          return {
            ...c,
            customCertificates: [...currentCerts, newCustomCert]
          };
        }
        return c;
      });
      try {
        localStorage.setItem('monodoxia_coaches', JSON.stringify(nextList));
      } catch (e) {}
      return nextList;
    });

    showToast('Peşəkar sertifikat profilinizə əlavə edildi!', 'success');
    return newCustomCert;
  };

  const deleteCoachCertificate = (coachId, certId) => {
    setCoachesList(prev => {
      const nextList = prev.map(c => {
        if (c.id === coachId) {
          const currentCerts = Array.isArray(c.customCertificates) ? c.customCertificates : [];
          return {
            ...c,
            customCertificates: currentCerts.filter(cc => cc.id !== certId)
          };
        }
        return c;
      });
      try {
        localStorage.setItem('monodoxia_coaches', JSON.stringify(nextList));
      } catch (e) {}
      return nextList;
    });

    showToast('Sertifikat silindi', 'info');
  };

  const syncAllLocalDataToDatabase = async () => {
    showToast('Bütün lokal məlumatlar MySQL bazasına sinxronlaşdırılır...', 'info');
    const payload = {
      courses: coursesList,
      events: eventsList,
      community: communityTopics,
      coaches: coachesList,
      club_tiers: clubTiersList,
      categories: categoriesList,
      cms_blocks: homeContent
    };
    const res = await apiCall('sync_all_local_data', payload);
    if (res?.status === 'success') {
      showToast('Bütün məlumatlar Hostinger SQL bazasına uğurla yazıldı!', 'success');
      return { success: true, synced: res.synced };
    } else {
      const msg = res?.message || 'Sinxronizasiya xətası baş verdi.';
      showToast(msg, 'error');
      return { success: false, error: msg };
    }
  };

  // Testimonials Operations
  const addTestimonial = (testimonial) => {
    const newT = {
      id: 't-' + Date.now(),
      quote: testimonial.quote,
      author: testimonial.author,
      role: testimonial.role || 'Məzun',
      translations: testimonial.translations || {
        az: { quote: testimonial.quote, author: testimonial.author, role: testimonial.role || 'Məzun' }
      }
    };
    setTestimonialsList(prev => [...prev, newT]);
    showToast(`Yeni rəy əlavə edildi: ${newT.author}`, 'success');
  };

  const updateTestimonial = (id, updates) => {
    setTestimonialsList(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    showToast('Rəy yeniləndi', 'success');
  };

  const deleteTestimonial = (id) => {
    setTestimonialsList(prev => prev.filter(t => t.id !== id));
    showToast('Rəy silindi', 'info');
  };

  // FAQ Operations
  const addFaq = (faq) => {
    const newFaq = {
      id: 'faq-' + Date.now(),
      question: faq.question,
      answer: faq.answer,
      translations: faq.translations || {
        az: { question: faq.question, answer: faq.answer },
        en: { question: '', answer: '' },
        tr: { question: '', answer: '' },
        ru: { question: '', answer: '' }
      }
    };
    setFaqsList(prev => [...prev, newFaq]);
    showToast('Yeni sual əlavə edildi', 'success');
  };

  const updateFaq = (id, updates) => {
    setFaqsList(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
    showToast('Sual məlumatı yeniləndi', 'success');
  };

  const deleteFaq = (id) => {
    setFaqsList(prev => prev.filter(f => f.id !== id));
    showToast('Sual silindi', 'info');
  };

  // ─── Certificate Management Operations ───────────────────────────────────────

  // localStorage persistence for certificates
  useEffect(() => {
    try { localStorage.setItem('monodoxia_certificates_v2', JSON.stringify(certificatesList)); } catch (e) {}
  }, [certificatesList]);

  useEffect(() => {
    try { localStorage.setItem('monodoxia_cert_counter', String(certCounter)); } catch (e) {}
  }, [certCounter]);

  useEffect(() => {
    if (certSettings) {
      try { localStorage.setItem('monodoxia_cert_settings', JSON.stringify(certSettings)); } catch (e) {}
    }
  }, [certSettings]);

  useEffect(() => {
    try { localStorage.setItem('monodoxia_cert_assets', JSON.stringify(assetLibrary)); } catch (e) {}
  }, [assetLibrary]);

  /**
   * addCertificate — atomically increments counter, assigns number, persists
   * Concurrent race condition is prevented by functional setState (React batching)
   */
  const addCertificate = (certData) => {
    setCertCounter(prev => {
      const nextN = prev + 1;
      const number = 'MA-' + String(nextN).padStart(6, '0');
      const newCert = { ...certData, number };
      setCertificatesList(list => [...list, newCert]);
      // Persist to server
      apiCall('save_admin_certificate', newCert).catch(() => {});
      // Notify user if userId is set
      if (certData.userId) {
        const notification = {
          id: 'notif-cert-' + Date.now(),
          type: 'certificate',
          userId: certData.userId,
          title: 'Yeni sertifikat verildi!',
          message: `"${certData.fields?.courseName || certData.fields?.recipientName}" üzrə sertifikatınız hazırdır.`,
          certId: newCert.id,
          isRead: false,
          createdAt: new Date().toISOString()
        };
        setUserNotifications(prev => [notification, ...prev]);
      }
      return nextN;
    });
  };

  const updateCertificate = (id, updates) => {
    setCertificatesList(prev => {
      const nextList = prev.map(c => c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c);
      const updated = nextList.find(c => c.id === id);
      if (updated) apiCall('save_admin_certificate', updated).catch(() => {});
      return nextList;
    });
  };

  /**
   * deleteCertificate — soft delete (sets deletedAt), preserves record
   * Hard delete option also available via hardDelete param
   */
  const deleteCertificate = (id, hardDelete = false) => {
    if (hardDelete) {
      setCertificatesList(prev => prev.filter(c => c.id !== id));
    } else {
      setCertificatesList(prev => {
        const nextList = prev.map(c =>
          c.id === id ? { ...c, status: 'Silindi', deletedAt: new Date().toISOString() } : c
        );
        const deleted = nextList.find(c => c.id === id);
        if (deleted) apiCall('save_admin_certificate', deleted).catch(() => {});
        return nextList;
      });
    }
  };

  const revokeCertificate = (id, reason = '') => {
    setCertificatesList(prev => {
      const nextList = prev.map(c =>
        c.id === id
          ? { ...c, status: 'İptal Edilmiş', revokedAt: new Date().toISOString(), revokedReason: reason, updatedAt: new Date().toISOString() }
          : c
      );
      const revoked = nextList.find(c => c.id === id);
      if (revoked) apiCall('save_admin_certificate', revoked).catch(() => {});
      return nextList;
    });
  };

  const updateCertSettings = (settings) => {
    setCertSettings(settings);
  };

  const addAsset = (asset) => {
    setAssetLibrary(prev => {
      // avoid duplicate URL
      if (prev.some(a => a.url === asset.url)) return prev;
      return [...prev, asset];
    });
  };

  // ─── End Certificate Management Operations ───────────────────────────────────

  const contextValue = useMemo(() => ({
    currentUser,
    progress,
    certificates,
    bookings,
    userTier,
    safetyAck,
    communityTopics,
    topicsList: communityTopics,
    eventsList,
    usersList,
    coursesList,
    clubTiersList,
    platformSettings,
    sqlConfig,
    toasts,
    showToast,
    isDataLoading,
    dataFetchError,
    login,
    register,
    verifyEmailToken,
    resendVerificationEmail,
    logout,
    acknowledgeSafety,
    // Modals
    authModalOpen, setAuthModalOpen,
    authModalTab, setAuthModalTab,
    onboardingOpen, setOnboardingOpen,
    playerModalOpen, setPlayerModalOpen,
    activeCourse, activeLesson, setActiveLesson,
    openPlayer, toggleLessonDone,
    certificateModalOpen, setCertificateModalOpen,
    activeCertificate,
    bookingModalOpen, setBookingModalOpen,
    bookingPreselectedSlot, setBookingPreselectedSlot,
    activeCoach, openBooking, openBookingModal: openBooking, confirmBooking, updateBookingStatus, updateBookingEndTime, refreshBookings, deleteBooking, deleteBookings,
    timeBlocks, addTimeBlock, removeTimeBlock, updateTimeBlock,
    newTopicModalOpen, setNewTopicModalOpen,
    topicDetailModalOpen, setTopicDetailModalOpen,
    selectedTopic, setSelectedTopic,
    selectedCoach, setSelectedCoach, openExpert, closeExpert,
    openTopicDetail, closeTopicDetail,
    likeTopic, isTopicLiked, addCommentToTopic,
    addTopic, updateTopic, deleteTopic, pinTopic, setWeeklyTopic,
    registerEvent, joinClubTier,
    adminModalOpen, setAdminModalOpen,
    adminModalTab, setAdminModalTab,
    profileModalOpen, setProfileModalOpen,
    activeProfileTab, setActiveProfileTab,
    applicationModalOpen, setApplicationModalOpen,
    activeApplicationTarget, setActiveApplicationTarget,
    searchModalOpen, setSearchModalOpen, openSearchModal,
    // Applications & Registrations
    applicationsList, setApplicationsList,
    formFieldsList, setFormFieldsList,
    userNotifications, setUserNotifications,
    openApplication,
    submitApplication,
    submitTopicApplication,
    updateApplicationStatus,
    cancelApplication,
    deleteApplication,
    deleteApplications,
    addFormField,
    updateFormField,
    deleteFormField,
    markNotificationRead,
    clearNotifications,
    deleteNotification,
    updateCurrentUser,
    // Admin Operations
    updateUser, addUser, deleteUser,
    // RBAC System
    rolesList, setRolesList,
    permissionModules: PERMISSION_MODULES,
    allPermissions: ALL_PERMISSION_KEYS,
    getUserEffectivePermissions,
    hasPermission,
    canAccessAdmin,
    canPostBlog,
    addRole,
    updateRole,
    deleteRole,
    toggleRoleActive,
    duplicateRole,
    updateCourse, addCourse, deleteCourse,
    categoriesList, getCategoryLabel, addCategory, updateCategory, deleteCategory,
    updateClubTier, addClubTier, deleteClubTier,
    addEvent, updateEvent, deleteEvent,
    updatePlatformSettings,
    updateSqlConfig,
    testSqlConnection,
    migrateDatabaseTables,
    syncAllLocalDataToDatabase,
    apiCall,
    // CMS & Home Blocks
    homeContent,
    updateHomeBlock,
    resetHomeBlock,
    uploadHeroImage,
    deleteHeroImage,
    updateNavItems,
    resetNavItems,
    DEFAULT_NAVBAR_ITEMS,
    pillarsList,
    addPillar,
    updatePillar,
    deletePillar,
    updateAllPillars,
    areasList,
    addArea,
    updateArea,
    deleteArea,
    updateAllAreas,
    coachesList,
    addCoach,
    updateCoach,
    deleteCoach,
    coachReviews,
    addCoachReview,
    addCoachCertificate,
    deleteCoachCertificate,
    testimonialsList,
    addTestimonial,
    updateTestimonial,
    deleteTestimonial,
    faqsList,
    addFaq,
    updateFaq,
    deleteFaq,
    // Page Routing & Slug Settings
    currentPage,
    setCurrentPage,
    navigateTo,
    activeAreaId,
    setActiveAreaId,
    openAreaDetail,
    closeAreaDetail,
    activeCourseDetailId,
    setActiveCourseDetailId,
    openCourseDetail,
    closeCourseDetail,
    getPageSlug,
    getPageUrl,
    updatePageSlugs,
    PAGE_DEFINITIONS,
    DEFAULT_PAGE_SLUGS,
    // Certificate Management System
    certificatesList, setCertificatesList,
    addCertificate, updateCertificate, deleteCertificate, revokeCertificate,
    certCounter,
    certSettings, updateCertSettings,
    assetLibrary, addAsset,
    certViewModalOpen, setCertViewModalOpen,
    activeCertView, setActiveCertView,
    // Contact Page & Messaging
    unreadContactMessagesCount, setUnreadContactMessagesCount,
    contactMessagesList, setContactMessagesList,
    submitContactMessage, fetchContactMessages,
    updateContactMessage, deleteContactMessage,
    // SEO Suite
    seoPages, setSeoPages,
    seoRedirects, setSeoRedirects,
  }), [
    currentUser,
    progress,
    certificates,
    bookings,
    userTier,
    safetyAck,
    communityTopics,
    eventsList,
    usersList,
    coursesList,
    clubTiersList,
    platformSettings,
    sqlConfig,
    toasts,
    authModalOpen,
    authModalTab,
    onboardingOpen,
    playerModalOpen,
    activeCourse,
    activeLesson,
    certificateModalOpen,
    activeCertificate,
    bookingModalOpen,
    bookingPreselectedSlot,
    activeCoach,
    timeBlocks,
    newTopicModalOpen,
    topicDetailModalOpen,
    selectedTopic,
    selectedCoach,
    adminModalOpen,
    adminModalTab,
    profileModalOpen,
    activeProfileTab,
    applicationModalOpen,
    activeApplicationTarget,
    searchModalOpen,
    applicationsList,
    formFieldsList,
    userNotifications,
    rolesList,
    categoriesList,
    homeContent,
    pillarsList,
    areasList,
    coachesList,
    coachReviews,
    testimonialsList,
    faqsList,
    currentPage,
    activeAreaId,
    activeCourseDetailId,
    certificatesList,
    certCounter,
    certSettings,
    assetLibrary,
    certViewModalOpen,
    activeCertView,
    unreadContactMessagesCount,
    contactMessagesList,
    seoPages,
    seoRedirects
  ]);

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
