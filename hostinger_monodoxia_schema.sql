-- ========================================================
-- Monodoxia Academy - Hostinger MySQL Database Schema & Seed
-- Verilənlər Bazası: u310078278_monodoxia
-- Server Mühərriki: MySQL / MariaDB (InnoDB, UTF-8 MB4)
-- ========================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

-- --------------------------------------------------------
-- Cədvəl: mdx_settings (Sayt Tənzimləmələri)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_settings`;
CREATE TABLE `mdx_settings` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `key_name` varchar(100) NOT NULL,
  `key_value` text DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `key_name` (`key_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `mdx_settings` (`key_name`, `key_value`) VALUES
('site_title', 'Monodoxia Academy'),
('subtitle', 'Fərdi İnkişaf və Psixologiya Mərkəzi'),
('currency', 'AZN (₼)'),
('default_lang', 'az'),
('contactEmail', 'contact@monodoxia.academy'),
('contactPhone', '+994 (12) 490 88 00'),
('safety_banner_active', '1'),
('safety_text', 'Monodoxia Academy təhsil, fərdi inkişaf və kouçinq platformasıdır. Təqdim edilən proqramlar və materiallar tibbi, psixiatrik və ya kliniki diaqnostika və müalicəni əvəz etmir.'),
('maintenance_mode', '0');

-- --------------------------------------------------------
-- Cədvəl: mdx_users (İstifadəçilər və Tələbələr)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_users`;
CREATE TABLE `mdx_users` (
  `id` varchar(50) NOT NULL,
  `name` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `role` varchar(50) NOT NULL DEFAULT 'Tələbə',
  `tier` varchar(50) NOT NULL DEFAULT 'Basic',
  `status` varchar(50) NOT NULL DEFAULT 'Aktiv',
  `joined_date` date NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `mdx_users` (`id`, `name`, `email`, `role`, `tier`, `status`, `joined_date`) VALUES
('u7', 'Admin Baş Koordinator', 'admin@monodoxia.academy', 'Admin', 'VIP', 'Aktiv', '2025-01-01'),
('u-nargiz', 'Nərgiz Qasımova', 'nargiz.qasimova@monodoxia.academy', 'Kouç', 'VIP', 'Aktiv', '2025-01-10');

-- --------------------------------------------------------
-- Cədvəl: mdx_areas (Tədris Sahələri)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_areas`;
CREATE TABLE `mdx_areas` (
  `id` varchar(50) NOT NULL,
  `number_label` varchar(50) NOT NULL,
  `title` varchar(100) NOT NULL,
  `icon` varchar(50) NOT NULL,
  `description` text NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `mdx_areas` (`id`, `number_label`, `title`, `icon`, `description`) VALUES
('psychology', '01 / DƏRİNLİK', 'Psixologiya', 'psychology_alt', 'İnsanın daxili strukturu, qorxular, travmalar və şüuraltı mexanizmlərin elmi analizi.'),
('personal-growth', '02 / İRƏLİLƏYİŞ', 'Şəxsi İnkişaf', 'trending_up', 'Məqsədyönlülük, intizam, vərdişlərin transformasiyası və potensialın tam realizasiyası.'),
('spiritual', '03 / MƏNƏVİYYAT', 'Spiritual Coaching', 'self_improvement', 'Həyatın ali məqsədi, ekzistensial suallar və daxili mənəvi güclə təmas.'),
('mindfulness', '04 / FƏRQİNDƏLİK', 'Mindfulness', 'nest_eco_leaf', 'İndiki zamanda yaşamaq bacarığı, avtopilotdan çıxış və təmkinli baxış.'),
('meditation', '05 / SÜKUT', 'Meditasiya', 'lens_blur', 'Nəfəs texnikaları, bədən skanı və beynin neyron harmoniyasını bərpa edən praktika.'),
('relationships', '06 / ƏLAQƏ', 'Münasibətlər', 'diversity_1', 'Partnyor, ailə və cəmiyyətlə sağlam sərhədlər, güvən və dərin emosional bağ.'),
('eq', '07 / EQ', 'Emosional İntellekt', 'favorite_border', 'Emosiyaları tanımaq, adlandırmaq və idarə edərək müdrik qərarlar vermək sənəti.'),
('identity', '08 / İDENTİKLİK', 'Özünü Tanıma', 'fingerprint', 'Maskalardan azad olaraq həqiqi dəyərlərini, istedadlarını və autentik kimliyini tapmaq.');

-- --------------------------------------------------------
-- Cədvəl: mdx_courses (Akademiya Kursları)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_courses`;
CREATE TABLE `mdx_courses` (
  `id` varchar(50) NOT NULL,
  `category` varchar(50) NOT NULL,
  `badge` varchar(100) NOT NULL,
  `badge_class` varchar(100) DEFAULT NULL,
  `duration` varchar(100) NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text NOT NULL,
  `instructor` varchar(150) NOT NULL,
  `instructor_role` varchar(150) NOT NULL,
  `status` varchar(100) NOT NULL,
  `occupancy` int(11) NOT NULL DEFAULT 0,
  `price` varchar(50) NOT NULL,
  `featured` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `mdx_courses` (`id`, `category`, `badge`, `badge_class`, `duration`, `title`, `description`, `instructor`, `instructor_role`, `status`, `occupancy`, `price`, `featured`) VALUES
('course-1', 'psychology', 'SERTİFİKATLI KURS', 'bg-secondary/10 text-secondary', '12 Həftə | 36 Dərs', 'Özünü Tanıma və Şüur Mühəndisliyi', 'Şüuraltı inanc sistemlərinin yenidən proqramlaşdırılması, qorxuların aradan qaldırılması və ali mənliklə sinxronlaşma.', 'Dr. Leyla Əliyeva', 'PhD Psixologiya | ICF PCC', 'Qrup qəbulu aktivdir', 78, '₼ 640', 1),
('course-2', 'eq', 'DƏRİN İXTİSASLAŞMA', 'bg-primary/10 text-primary', '8 Həftə | 24 Dərs', 'Emosional İntellekt və Müdrik Liderlik', 'Böhran anlarında emosional tarazlıq, empatiya əsaslı ünsiyyət və komandalarda güvən mühitinin yaradılması.', 'Fərid Məmmədov', 'ICF Master Certified Coach (MCC)', 'Son 4 yer', 92, '₼ 480', 1),
('course-3', 'mindfulness', 'PRAKTİK KURIKULUM', 'bg-surface-container-high text-on-surface-variant', '6 Həftə | 18 Dərs', 'Fərqində Yaşam və Zihin Sükutu', 'Gündəlik xaosda zehni duruluq qazanmaq, stress hormonlarının neytrallaşdırılması və nəfəs meditasiyası təcrübələri.', 'Nərgiz Qasımova', 'Mindfulness & Somatik Terapevt', 'Qeydiyyat açıqdır', 65, '₼ 320', 0),
('course-4', 'spiritual', 'MASTERKLAS SİKLİ', 'bg-secondary/10 text-secondary', '10 Həftə | 20 Dərs', 'Məna Axtarışı və Daxili Gücün Oyanışı', 'Ekzistensial böhranlardan çıxış yolları, daxili potensialın kəşfi və həyat missiyasını dəqiq təyin etmə metodologiyası.', 'Dr. Leyla Əliyeva & Fərid Məmmədov', 'Aparıcı Mentorlar', 'Qrup formalaşır', 45, '₼ 520', 0);

-- --------------------------------------------------------
-- Cədvəl: mdx_club_tiers (Klub �zvlik Paketləri)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_club_tiers`;
CREATE TABLE `mdx_club_tiers` (
  `id` varchar(50) NOT NULL,
  `name` varchar(100) NOT NULL,
  `desc` text DEFAULT NULL,
  `description` text DEFAULT NULL,
  `price` varchar(50) NOT NULL,
  `annual_price` varchar(50) DEFAULT NULL,
  `offer` varchar(255) DEFAULT NULL,
  `offer_disabled` tinyint(1) DEFAULT 0,
  `period` varchar(50) NOT NULL,
  `popular` tinyint(1) NOT NULL DEFAULT 0,
  `features_json` text NOT NULL,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `translations` longtext DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `mdx_club_tiers` (`id`, `name`, `desc`, `description`, `price`, `annual_price`, `offer`, `offer_disabled`, `period`, `popular`, `features_json`, `active`, `translations`) VALUES
('free', 'Giriş (Free)', 'İctimai müzakirələrə və vebinarlara dinləyici kimi giriş', 'İctimai müzakirələrə və vebinarlara dinləyici kimi giriş', '0', '', '', 0, 'Ömürlük', 0, '["Açıq bloq yazılarına və ictimai müzakirələrə giriş", "Aylıq ümumi vebinarlara dinləyici qismində qatılmaq", "Bülleten və psixoloji bələdçi bildirişləri"]', 1, '{"az":{"name":"Giriş (Free)","desc":"İctimai müzakirələrə və vebinarlara dinləyici kimi giriş","period":"Ömürlük","features":["Açıq bloq yazılarına və ictimai müzakirələrə giriş","Aylıq ümumi vebinarlara dinləyici qismində qatılmaq","Bülleten və psixoloji bələdçi bildirişləri"]},"en":{"name":"Intro (Free)","desc":"Access to public discussions and webinars as an attendee","period":"Lifetime","features":["Access to public blog posts and community discussions","Attend monthly general webinars as a listener","Newsletter and psychological guide updates"]},"tr":{"name":"Giriş (Ücretsiz)","desc":"Halka açık tartışmalara ve webinarlara dinleyici olarak erişim","period":"Ömür boyu","features":["Açık blog yazılarına ve topluluk tartışmalarına erişim","Aylık genel webinarlara dinleyici olarak katılma","Bülten ve psikolojik rehber bildirimleri"]},"ru":{"name":"Вводный (Free)","desc":"Доступ к открытым статьям, обсуждениям и вебинарам в качестве слушателя","period":"Бессрочно","features":["Доступ к открытым статьям блога и обсуждениям","Участие в ежемесячных вебинарах в качестве слушателя","Рассылка и уведомления психологических гидов"]}}'),
('basic', 'Basic Üzv', 'Aylıq ümumi sessiyalar, rəqəmsal materiallar və qrup', 'Aylıq ümumi sessiyalar, rəqəmsal materiallar və qrup', '45', '450', '', 0, '/ aylıq', 0, '["Zənginlər Klubu standart müzakirə platforması", "20+ saatlıq səsli meditasiya kitabxanası", "Kurslara 10% daimi tələbə endirimi", "Ayda 1 canlı sual-cavab sessiyası"]', 1, '{"az":{"name":"Basic Üzv","desc":"Aylıq ümumi sessiyalar, rəqəmsal materiallar və qrup","period":"/ aylıq","features":["Zənginlər Klubu standart müzakirə platforması","20+ saatlıq səsli meditasiya kitabxanası","Kurslara 10% daimi tələbə endirimi","Ayda 1 canlı sual-cavab sessiyası"]},"en":{"name":"Basic Resident","desc":"Monthly community sessions, digital resources, and group discussions","period":"/ monthly","features":["Zənginlər Klubu standard discussion platform","20+ hours of audio meditation library","10% permanent student discount on courses","1 live Q&A session per month"]},"tr":{"name":"Basic Üye","desc":"Aylık topluluk oturumları, dijital materyaller ve grup etkileşimi","period":"/ aylık","features":["Zənginlər Klubu standart tartışma platformu","20+ saatlik sesli meditasyon kütüphanesi","Kurslarda %10 sürekli öğrenci indirimi","Ayda 1 canlı soru-cevap oturumu"]},"ru":{"name":"Базовый резидент","desc":"Ежемесячные общие сессии, библиотека материалов и общение в группе","period":"/ месяц","features":["Стандартная дискуссионная платформа Zənginlər Klubu","20+ часов аудиомедитаций в библиотеке","Постоянная скидка 10% на курсы","1 живая сессия вопросов и ответов в месяц"]}}'),
('premium', 'Premium Üzv', 'Bütün masterklaslar, qapalı icma və VIP şəbəkə', 'Bütün masterklaslar, qapalı icma və VIP şəbəkə', '95', '950', 'İlk ödənişə 2 ay HƏDİYYƏ', 0, '/ aylıq', 1, '["Bütün canlı klub tədbirləri və masterklaslar", "Telegram VIP məxfi müzakirə otağı", "Kurslara 25% fərdi endirim", "Aylıq 1 fərdi diaqnostik orientasiya", "Tam 100+ saatlıq meditasiya və video arxivi"]', 1, '{"az":{"name":"Premium Üzv","desc":"Bütün masterklaslar, qapalı icma və VIP şəbəkə","period":"/ aylıq","offer":"İlk ödənişə 2 ay HƏDİYYƏ","features":["Bütün canlı klub tədbirləri və masterklaslar","Telegram VIP məxfi müzakirə otağı","Kurslara 25% fərdi endirim","Aylıq 1 fərdi diaqnostik orientasiya","Tam 100+ saatlıq meditasiya və video arxivi"]},"en":{"name":"Premium Resident","desc":"All masterclasses, private community, and exclusive VIP network","period":"/ monthly","offer":"2 months free with initial billing","features":["All live club events and masterclasses","Telegram VIP private discussion group","25% personal discount on courses","1 monthly individual diagnostic orientation","Full 100+ hours meditation and video archive"]},"tr":{"name":"Premium Üye","desc":"Tüm masterclass\u0027lar, kapalı topluluk ve özel VIP ağı","period":"/ aylık","offer":"İlk ödemede 2 ay HEDİYE","features":["Tüm canlı kulüp etkinlikleri ve masterclasslar","Telegram VIP gizli tartışma odası","Kurslarda %25 kişisel indirim","Ayda 1 bireysel diagnostik oryantasyon","Tam 100+ saatlik meditasyon ve video arşivi"]},"ru":{"name":"Премиум резидент","desc":"Все мастер-классы, закрытое сообщество и приватная VIP-сеть","period":"/ месяц","offer":"2 месяца в подарок при первой оплате","features":["Все живые клубные мероприятия и мастер-классы","Закрытая VIP группа в Telegram","Персональная скидка 25% на курсы","1 индивидуальная диагностическая ориентация в месяц","Полный архив 100+ часов медитаций и видео"]}}'),
('vip', 'VIP Salon', 'Fərdi kouçinq sessiyaları və təsisçi ilə birbaşa əlaqə', 'Fərdi kouçinq sessiyaları və təsisçi ilə birbaşa əlaqə', '250', '2500', '', 0, '/ aylıq', 0, '["Bütün Premium imtiyazlar daxil", "Hər ay 2 fərdi ICF kouçinq sessiyası", "Oflayn illik retreat və düşərgələrə prioritet giriş", "Şəxsi inkişaf mentoru və 24/7 dəstək xətti"]', 1, '{"az":{"name":"VIP Salon","desc":"Fərdi kouçinq sessiyaları və təsisçi ilə birbaşa əlaqə","period":"/ aylıq","features":["Bütün Premium imtiyazlar daxil","Hər ay 2 fərdi ICF kouçinq sessiyası","Oflayn illik retreat və düşərgələrə prioritet giriş","Şəxsi inkişaf mentoru və 24/7 dəstək xətti"]},"en":{"name":"VIP Lounge","desc":"1-on-1 coaching sessions and direct mentorship with founders","period":"/ monthly","features":["All Premium benefits included","2 personal ICF coaching sessions each month","Priority access to annual offline retreats and camps","Personal development mentor and 24/7 support line"]},"tr":{"name":"VIP Salon","desc":"Birebir koçluk seansları ve kurucu mentörlerle doğrudan temas","period":"/ aylık","features":["Tüm Premium ayrıcalıklar dahil","Her ay 2 bireysel ICF koçluk seansı","Yıllık inziva ve kamplara öncelikli erişim","Kişisel gelişim mentoru ve 7/24 destek hattı"]},"ru":{"name":"VIP Салон","desc":"Индивидуальные коуч-сессии и прямое наставничество основателей","period":"/ месяц","features":["Все привилегии Premium включены","2 индивидуальные сессии ICF-коучинга каждый месяц","Приоритетный доступ к ежегодным выездным ретритам","Персональный ментор развития и поддержка 24/7"]}}');

-- --------------------------------------------------------
-- Cədvəl: mdx_events (Tədbirlər və Masterklaslar)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_events`;
CREATE TABLE `mdx_events` (
  `id` varchar(50) NOT NULL,
  `title` varchar(255) NOT NULL,
  `datetime_label` varchar(100) NOT NULL,
  `type_badge` varchar(50) NOT NULL,
  `badge_class` varchar(100) DEFAULT NULL,
  `speaker` varchar(150) NOT NULL,
  `capacity` int(11) NOT NULL DEFAULT 100,
  `registered` int(11) NOT NULL DEFAULT 0,
  `description` text DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `mdx_events` (`id`, `title`, `datetime_label`, `type_badge`, `badge_class`, `speaker`, `capacity`, `registered`, `description`) VALUES
('ev-1', 'Daxili Tənqidçini Müttəfiqə Çevirmək', '18 DEKABR, 20:00', 'VEBİNAR', 'bg-secondary/10 text-secondary', 'Dr. Leyla Əliyeva', 150, 114, 'Özünü ittiham və mükəmməllik tələbini səmərəli özünəşəfqət enerjisinə çevirmə üsulları.'),
('ev-2', 'Dərin Diqqət və Rəqəmsal Detoks', '22 DEKABR, 19:30', 'MASTERKLAS', 'bg-primary/10 text-primary', 'Nərgiz Qasımova', 80, 72, 'Daimi bildirişlər və informasiya selində diqqəti 1 işə fokuslamaq və beyin yorğunluğunu aradan qaldırmaq.'),
('ev-3', 'Yüksək Təzyiq Altında Müdrik Qərarlar', '27 DEKABR, 21:00', 'CANLI SESSİYA', 'bg-surface-container-high text-on-surface-variant', 'Fərid Məmmədov', 100, 89, 'Rəhbərlər və sahibkarlar üçün qeyri-müəyyənlik mühitində təmkinli strateji analiz.');

-- --------------------------------------------------------
-- Cədvəl: mdx_community_posts (İcma Forumu)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_community_posts`;
CREATE TABLE `mdx_community_posts` (
  `id` varchar(50) NOT NULL,
  `badge` varchar(100) NOT NULL,
  `title` varchar(255) NOT NULL,
  `snippet` text NOT NULL,
  `author` varchar(150) NOT NULL,
  `time_ago` varchar(50) NOT NULL,
  `likes` int(11) NOT NULL DEFAULT 0,
  `replies` int(11) NOT NULL DEFAULT 0,
  `pinned` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `mdx_community_posts` (`id`, `badge`, `title`, `snippet`, `author`, `time_ago`, `likes`, `replies`, `pinned`) VALUES
('com-1', 'Təcrübə Bölüşümü', 'Səhər 15 dəqiqəlik nəfəs meditasiyasının iş məhsuldarlığıma təsiri', 'Artıq 3-cü həftədir ki, \"Fərqində Yaşam\" kursunun 2-ci modulundakı 4-7-8 nəfəs praktikasını hər səhər tətbiq edirəm. Gün ərzində qəfil emosional partlayışlar demək olar ki, sıfıra enib...', 'Rəşad Kərimov', '2 saat əvvəl', 24, 7, 0),
('com-2', 'Sual-Cavab', 'İçimdəki daimi tələskənlik hissini necə sakitləşdirə bilərəm?', 'Heç bir yerə gecikməsəm belə, beynimdə daim \"daha çox çatdırmalıyam\" panikası var. Hansı koçluq texnikası ilə bu tələsikliyi qeydə alıb dayandırmaq olar?', 'Günel Həsənli', '5 saat əvvəl', 18, 12, 0),
('com-3', '📌 Sabitlənmiş Müzakirə', '2025-ci il Hədəfləri və Şəxsi Dəyərlər Xəritəsi: Şablon və Qaydalar', 'Əziz klub üzvləri, dekabr ayının fərdi analiz tapşırığı üçün mentorlarımızın hazırladığı dəyərlər matrisini buradan endirə və suallarınızı bu mövzu altında verə bilərsiniz.', 'Monodoxia Mentor Komandası', '1 gün əvvəl', 67, 31, 1);

-- --------------------------------------------------------
-- Cədvəl: mdx_languages (Dəstəklənən Dillər)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_languages`;
CREATE TABLE `mdx_languages` (
  `code` varchar(10) NOT NULL,
  `name` varchar(50) NOT NULL,
  `flag` varchar(10) NOT NULL,
  `is_default` tinyint(1) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `mdx_languages` (`code`, `name`, `flag`, `is_default`, `is_active`, `sort_order`) VALUES
('az', 'Azərbaycan', '🇦🇿', 1, 1, 1),
('en', 'English', '🇬🇧', 0, 1, 2),
('tr', 'Türkçe', '🇹🇷', 0, 1, 3),
('ru', 'Русский', '🇷🇺', 0, 1, 4);

-- --------------------------------------------------------
-- Cədvəl: mdx_translations (Mərkəzi Tərcümə Cədvəli)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_translations`;
CREATE TABLE `mdx_translations` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `entity_type` varchar(50) NOT NULL,
  `entity_id` varchar(50) NOT NULL,
  `field_key` varchar(100) NOT NULL,
  `lang` varchar(10) NOT NULL,
  `translation_value` longtext DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `entity_lang_field` (`entity_type`, `entity_id`, `field_key`, `lang`),
  KEY `idx_entity` (`entity_type`, `entity_id`),
  KEY `idx_lang` (`lang`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Nümunə tərcümə qeydləri (Kurslar)
INSERT INTO `mdx_translations` (`entity_type`, `entity_id`, `field_key`, `lang`, `translation_value`) VALUES
('course', 'course-1', 'title', 'en', 'Self-Discovery and Consciousness Engineering'),
('course', 'course-1', 'title', 'tr', 'Kendini Tanıma ve Bilinç Mühendisliği'),
('course', 'course-1', 'title', 'ru', 'Самопознание и инженерия сознания'),
('course', 'course-1', 'description', 'en', 'Reprogramming subconscious belief systems, dissolving fears, and synchronizing with your higher self.'),
('course', 'course-1', 'description', 'tr', 'Bilinçaltı inanç sistemlerinin yeniden programlanması, korkuların aşılması ve benlikle senkronizasyon.'),
('course', 'course-1', 'description', 'ru', 'Перепрограммирование подсознательных установок, растворение страхов и синхронизация с высшим Я.');

-- --------------------------------------------------------
-- Cədvəl: mdx_seo_pages (Səhifə SEO Meta Məlumatları)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_seo_pages`;
CREATE TABLE `mdx_seo_pages` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `page_key` varchar(100) NOT NULL,
  `title_az` varchar(255) DEFAULT NULL,
  `title_en` varchar(255) DEFAULT NULL,
  `title_ru` varchar(255) DEFAULT NULL,
  `title_tr` varchar(255) DEFAULT NULL,
  `description_az` text DEFAULT NULL,
  `description_en` text DEFAULT NULL,
  `description_ru` text DEFAULT NULL,
  `description_tr` text DEFAULT NULL,
  `keywords` text DEFAULT NULL,
  `og_title` varchar(255) DEFAULT NULL,
  `og_description` text DEFAULT NULL,
  `og_image` varchar(500) DEFAULT NULL,
  `canonical_url` varchar(500) DEFAULT NULL,
  `robots_meta` varchar(100) DEFAULT 'index, follow',
  `schema_json` longtext DEFAULT NULL,
  `priority` varchar(10) DEFAULT '0.8',
  `changefreq` varchar(20) DEFAULT 'weekly',
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_seo_page_key` (`page_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Cədvəl: mdx_seo_redirects (URL Yönləndirmələri - 301/302)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_seo_redirects`;
CREATE TABLE `mdx_seo_redirects` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `source_url` varchar(500) NOT NULL,
  `target_url` varchar(500) NOT NULL,
  `status_code` int(11) NOT NULL DEFAULT 301,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `hit_count` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_redirect_source` (`source_url`(191))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

COMMIT;

-- --------------------------------------------------------
-- Cədvəl: mdx_applications (Mərkəzi Müraciətlər və Qeydiyyatlar)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_applications`;
CREATE TABLE `mdx_applications` (
  `id` varchar(50) NOT NULL,
  `user_id` varchar(50) NOT NULL,
  `user_name` varchar(150) NOT NULL,
  `user_email` varchar(150) NOT NULL,
  `user_phone` varchar(50) DEFAULT NULL,
  `target_type` varchar(50) NOT NULL,
  `target_id` varchar(50) NOT NULL,
  `target_title` varchar(255) NOT NULL,
  `status` varchar(50) NOT NULL DEFAULT 'Yeni',
  `payment_status` varchar(50) NOT NULL DEFAULT 'Tələb olunmur',
  `attendance_status` varchar(50) NOT NULL DEFAULT 'Gözlənilir',
  `price` varchar(50) DEFAULT NULL,
  `form_responses` longtext DEFAULT NULL,
  `user_note` text DEFAULT NULL,
  `admin_note` text DEFAULT NULL,
  `applied_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `archived` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_app_user` (`user_id`),
  KEY `idx_app_type` (`target_type`),
  KEY `idx_app_status` (`status`),
  KEY `idx_app_target` (`target_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



-- --------------------------------------------------------
-- Cədvəl: mdx_application_form_fields (Dinamik Form Sahələri)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_application_form_fields`;
CREATE TABLE `mdx_application_form_fields` (
  `id` varchar(50) NOT NULL,
  `target_type` varchar(50) NOT NULL DEFAULT 'all',
  `label` varchar(150) NOT NULL,
  `field_type` varchar(50) NOT NULL DEFAULT 'text',
  `options_json` text DEFAULT NULL,
  `placeholder` varchar(255) DEFAULT NULL,
  `is_required` tinyint(1) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `mdx_application_form_fields` (`id`, `target_type`, `label`, `field_type`, `options_json`, `placeholder`, `is_required`, `is_active`, `sort_order`) VALUES
('fld_phone', 'all', 'Əlaqə Nömrəsi (WhatsApp)', 'text', NULL, '+994 50 000 00 00', 1, 1, 1),
('fld_exp', 'all', 'Təcrübə / Hazırlıq Səviyyəniz', 'select', '[\"Başlanğıc (İlk dəfədir)\", \"Orta (Müəyyən təcrübəm var)\", \"İrəli (Peşəkar fəaliyyət)\"]', NULL, 1, 1, 2),
('fld_goal', 'all', 'Müraciət Məqsədi və Gözləntiləriniz', 'textarea', NULL, 'Bu proqramdan əsas öyrənmək istədiyiniz nədir?', 1, 1, 3),
('fld_prof', 'course', 'Peşəniz və Hazırkı Fəaliyyət Sahəniz', 'text', NULL, 'Məsələn: Həkim, Təhsilverən, Sahibkar...', 0, 1, 4),
('fld_file', 'course', 'CV / Rezüme və ya Sənəd Linki', 'text', NULL, 'Google Drive linki və ya sənəd URL', 0, 1, 5),
('fld_telegram', 'club', 'Telegram İstifadəçi Adınız (@username)', 'text', NULL, '@istifadeci_adi', 0, 1, 6),
('fld_source', 'event', 'Tədbir haqqında haradan eşitmisiniz?', 'select', '[\"Instagram / Sosial Şəbəkələr\", \"Dost tövsiyəsi\", \"Veb sayt / Axtarış\", \"Digər\"]', NULL, 0, 1, 7);

-- --------------------------------------------------------
-- Cədvəl: mdx_notifications (Sistem Bildirişləri)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_notifications`;
CREATE TABLE `mdx_notifications` (
  `id` varchar(50) NOT NULL,
  `user_id` varchar(50) NOT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `type` varchar(50) NOT NULL DEFAULT 'info',
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_notif_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- --------------------------------------------------------
-- Cədvəl: mdx_categories (Mərkəzləşdirilmiş Kateqoriyalar və Çoxdilli Taksonomiya)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_categories`;
CREATE TABLE `mdx_categories` (
  `id` varchar(50) NOT NULL,
  `slug` varchar(50) NOT NULL,
  `target_type` varchar(50) NOT NULL DEFAULT 'course',
  `name` varchar(150) NOT NULL,
  `icon` varchar(50) DEFAULT 'category',
  `translations_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_category_slug` (`slug`),
  KEY `idx_category_type` (`target_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `mdx_categories` (`id`, `slug`, `target_type`, `name`, `icon`, `translations_json`) VALUES
('cat-psychology', 'psychology', 'course', 'Psixologiya', 'psychology_alt', '{"az":{"name":"Psixologiya","desc":"Şüuraltı və arxetiplər"},"en":{"name":"Psychology","desc":"Subconscious mind and archetypes"},"tr":{"name":"Psikoloji","desc":"Bilinçaltı ve arketipler"},"ru":{"name":"Психология","desc":"Подсознание и архетипы"}}'),
('cat-eq', 'eq', 'course', 'Emosional İntellekt', 'sentiment_satisfied', '{"az":{"name":"Emosional İntellekt","desc":"Duyğuların idarə olunması"},"en":{"name":"Emotional Intelligence","desc":"Emotion regulation"},"tr":{"name":"Duygusal Zeka","desc":"Duygu yönetimi"},"ru":{"name":"Эмоциональный Интеллект","desc":"Управление эмоциями"}}'),
('cat-coaching', 'coaching', 'course', 'Kouçinq', 'trending_up', '{"az":{"name":"Kouçinq","desc":"Liderlik və inkişaf"},"en":{"name":"Coaching","desc":"Leadership and growth"},"tr":{"name":"Koçluk","desc":"Liderlik ve gelişim"},"ru":{"name":"Коучинг","desc":"Лидерство и развитие"}}'),
('cat-meditation', 'meditation', 'course', 'Meditasiya', 'self_improvement', '{"az":{"name":"Meditasiya","desc":"Sükut və nəfəs praktikaları"},"en":{"name":"Meditation","desc":"Stillness and breathwork"},"tr":{"name":"Meditasyon","desc":"Sessizlik ve nefes pratikleri"},"ru":{"name":"Медитация","desc":"Практики тишины и дыхания"}}');

-- --------------------------------------------------------
-- Cədvəl: mdx_roles (Rollar və İcazələr - RBAC)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_roles`;
CREATE TABLE `mdx_roles` (
  `id` varchar(50) NOT NULL,
  `name` varchar(100) NOT NULL,
  `code` varchar(50) NOT NULL,
  `description` text DEFAULT NULL,
  `is_system` tinyint(1) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `color` varchar(30) DEFAULT '#b45309',
  `badge_class` varchar(100) DEFAULT NULL,
  `permissions` longtext DEFAULT NULL,
  `translations` longtext DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `mdx_roles` (`id`, `name`, `code`, `description`, `is_system`, `is_active`, `color`, `badge_class`, `permissions`) VALUES
('role-admin', 'Super Admin', 'Admin', 'Bütün sistem modullarına və təhlükəsizlik tənzimləmələrinə tam məhdudiyyətsiz giriş hüququ.', 1, 1, '#b45309', 'bg-amber-100 text-amber-800 border-amber-300', '["*"]'),
('role-moderator', 'Moderator', 'Moderator', 'Müraciətlərə, qeydiyyatlara, istifadəçilərə və icma müzakirələrinə operativ nəzarət və moderasiya hüququ.', 1, 1, '#2563eb', 'bg-blue-100 text-blue-800 border-blue-300', '["dashboard.view","applications.view","applications.approve","applications.reject","applications.export","registrations.view","registrations.export","users.view","users.edit","community.view","community.create","community.edit","community.delete","events.view"]'),
('role-coach', 'Kouç & Ekspert', 'Kouç', 'Kurslar, dərslər, tədbirlər və icma sessiyalarını idarə etmək üçün tədris heyəti hüququ.', 1, 1, '#059669', 'bg-emerald-100 text-emerald-800 border-emerald-300', '["dashboard.view","courses.view","courses.create","courses.edit","courses.publish","events.view","events.create","events.edit","community.view","community.create","categories.view"]'),
('role-editor', 'Məzmun Redaktoru', 'Məzmun Redaktoru', 'CMS məzmunları, tərcümələr, kateqoriyalar və bloq/forum idarəetmə hüququ.', 0, 1, '#7c3aed', 'bg-purple-100 text-purple-800 border-purple-300', '["dashboard.view","content.view","content.edit","translations.view","translations.edit","categories.view","categories.create","categories.edit","community.view","community.edit"]');

-- --------------------------------------------------------
-- Cədvəl: mdx_coaches (Kouçlar və Ekspertlər)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_coaches`;
CREATE TABLE `mdx_coaches` (
  `id` varchar(50) NOT NULL,
  `name` varchar(150) NOT NULL,
  `title` varchar(255) NOT NULL,
  `bio` text NOT NULL,
  `rating` decimal(3,2) NOT NULL DEFAULT 5.0,
  `reviews_count` int(11) NOT NULL DEFAULT 0,
  `hourly_rate` varchar(50) NOT NULL,
  `session_duration` varchar(50) NOT NULL DEFAULT '60 dəqiqə',
  `specialties_json` text DEFAULT NULL,
  `languages_json` text DEFAULT NULL,
  `available_slots_json` longtext DEFAULT NULL,
  `translations_json` longtext DEFAULT NULL,
  `avatar_url` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Cədvəl: mdx_cms_blocks (CMS Məzmun Blokları)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_cms_blocks`;
CREATE TABLE `mdx_cms_blocks` (
  `block_key` varchar(100) NOT NULL,
  `content_json` longtext NOT NULL,
  `hero_image` varchar(500) DEFAULT NULL,
  `hero_overlay_opacity` tinyint(3) unsigned DEFAULT 50,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`block_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Cədvəl: mdx_student_progress (Tələbə Dərs Tərəqqisi)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_student_progress`;
CREATE TABLE `mdx_student_progress` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` varchar(50) NOT NULL,
  `course_id` varchar(50) NOT NULL,
  `completed_lessons_json` text NOT NULL,
  `percent` int(11) NOT NULL DEFAULT 0,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_user_course` (`user_id`, `course_id`),
  KEY `idx_progress_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Cədvəl: mdx_student_certificates (Tələbə Sertifikatları)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_student_certificates`;
CREATE TABLE `mdx_student_certificates` (
  `id` varchar(50) NOT NULL,
  `user_id` varchar(50) NOT NULL,
  `course_id` varchar(50) DEFAULT NULL,
  `course_title` varchar(255) NOT NULL,
  `student_name` varchar(150) NOT NULL,
  `instructor` varchar(150) DEFAULT NULL,
  `issue_date` varchar(50) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_cert_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Cədvəl: mdx_bookings (Fərdi Kouçinq Rezervasiyaları)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_bookings`;
CREATE TABLE `mdx_bookings` (
  `id` varchar(50) NOT NULL,
  `user_id` varchar(50) NOT NULL,
  `coach_id` varchar(50) NOT NULL,
  `coach_name` varchar(150) NOT NULL,
  `slot` varchar(100) NOT NULL,
  `format` varchar(50) NOT NULL DEFAULT 'Online (Google Meet)',
  `notes` text DEFAULT NULL,
  `status` varchar(50) NOT NULL DEFAULT 'Təsdiqləndi',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_booking_user` (`user_id`)
-- --------------------------------------------------------
-- Cədvəl: mdx_contact_messages (Əlaqə Mesajları)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_contact_messages`;
CREATE TABLE `mdx_contact_messages` (
  `id` varchar(50) NOT NULL,
  `name` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(50) DEFAULT NULL,
  `subject` varchar(255) NOT NULL,
  `message` longtext NOT NULL,
  `ip_address` varchar(50) DEFAULT NULL,
  `status` varchar(50) NOT NULL DEFAULT 'Yeni',
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `admin_notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_msg_status` (`status`),
  KEY `idx_msg_read` (`is_read`),
  KEY `idx_msg_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Cədvəl: mdx_seo_pages (Səhifə SEO Meta Məlumatları)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_seo_pages`;
CREATE TABLE `mdx_seo_pages` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `page_key` varchar(100) NOT NULL,
  `title_az` varchar(255) DEFAULT NULL,
  `title_en` varchar(255) DEFAULT NULL,
  `title_ru` varchar(255) DEFAULT NULL,
  `title_tr` varchar(255) DEFAULT NULL,
  `description_az` text DEFAULT NULL,
  `description_en` text DEFAULT NULL,
  `description_ru` text DEFAULT NULL,
  `description_tr` text DEFAULT NULL,
  `keywords` text DEFAULT NULL,
  `og_title` varchar(255) DEFAULT NULL,
  `og_description` text DEFAULT NULL,
  `og_image` varchar(500) DEFAULT NULL,
  `canonical_url` varchar(500) DEFAULT NULL,
  `robots_meta` varchar(100) DEFAULT 'index, follow',
  `schema_json` longtext DEFAULT NULL,
  `priority` varchar(10) DEFAULT '0.8',
  `changefreq` varchar(20) DEFAULT 'weekly',
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_seo_page_key` (`page_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Cədvəl: mdx_seo_redirects (URL Yönləndirmələri - 301/302)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `mdx_seo_redirects`;
CREATE TABLE `mdx_seo_redirects` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `source_url` varchar(500) NOT NULL,
  `target_url` varchar(500) NOT NULL,
  `status_code` int(11) NOT NULL DEFAULT 301,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `hit_count` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_redirect_source` (`source_url`(191))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;



