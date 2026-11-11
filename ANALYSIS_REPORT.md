# MONODOXIA ACADEMY — DETALLI KOD, UX VƏ MƏHSUL AUDİT HESABATI

**Auditor:** Senior React Mühəndisi & Lead UX/Product Architect  
**Tarix:** 11 Noyabr 2026  
**Hədəf:** Monodoxia Academy Web Platforması (`src/`, `api.php`, verilənlər bazası, routing və state idarəetməsi)  
**Status:** Yalnız Audit (Kodda heç bir dəyişiklik edilməyib)

---

## 1. İCMAL

### 1.1 Layihənin Qısa Təsviri
Monodoxia Academy fərdi inkişaf, psixologiya, kouçinq, təlimlər və intellektual icma üçün nəzərdə tutulmuş hibrid platformadır. Frontend **React 18 + Vite + Tailwind CSS**, backend isə **Hostinger Apache/LiteSpeed üzərində işləyən xüsusi PHP (`api.php`) və MariaDB/MySQL** cütlüyünə əsaslanır. Sistemdə istifadəçi profilləri, LMS kurs izlənməsi, ekspert rezervasiyası, icma/bloq dərcləri, sertifikat generasiyası və idarəetmə admin paneli mövcuddur.

### 1.2 Ümumi Qiymətləndirmə
Platforma zəngin funksionallığa və vizual olaraq cəlbedici UI dizaynına malik olsa da, arxitektura baxımından ciddi **"Monolitik God-Context"**, **"Data Falsy/Fallback Kolliziyaları"**, **"Deep Link və Dinamik Routing Çatışmazlığı"** və **"Təkrarlanan Komponent / Dead UI"** böhranları yaşayır:
- **Ümumi Kod Həcmi:** `src/` daxilində 53,300+ sətir.
- **Əsas Problem:** `src/context/AppContext.jsx` təkbaşına **5,320 sətir (215 KB)** təşkil edir və 130-dan çox funksiya/state-i memoization olmadan bütün tətbiqə yayır.
- **Komponent Monolitizmi:** `AdminCmsTab.jsx` tək faylda **5,979 sətir (358 KB)**, `ProfileModal.jsx` **2,274 sətir (150 KB)** təşkil edir.
- **Routing:** Deep link sistemi yoxdur; bütün modal və detallar URL dəyişmədən daxili state ilə idarə olunur.

### 1.3 Ən Vacib 5 Problem (Top-5 Critical Issues)
1. **İcma/Bloq Paylaşımında Linkin Qüsurlu Olması və Dinamik Route Yoxluğu (`FUNC-01` & `FUNC-02`):** Məqalə paylaşma düyməsi hər hansı post ID-si və ya slug olmadan köhnəlmiş `#icma` heşini kopyalayır (`window.location.origin + window.location.pathname + '#icma'`). Saytda heç bir kurs, ekspert və ya bloq yazısının özünəməxsus deep link URL-i (`/bloq/:slug`, `/komanda/:id`, `/akademiya/:id`) yoxdur.
2. **0 Dəyərlərinin Falsy Bug İlə Mock Data tərəfindən Əzilməsi (`DATA-02`):** API-dən real məlumat gəldikdə, `Number(p.likes) || defaultMatch?.likes` kimi kodlama səbəbilə 0 bəyənmə və ya 0 şərh olan real postlar JavaScript-in `0 || X` məntiqi ilə dərhal mock datadakı rəqəmlərlə (məs. 64 bəyənmə, 3 şərh) əvəz olunur.
3. **Boş Baza Halında Mock Datanın Production Bazasına Avtomatik Dolması (`DATA-03`):** Admin MySQL bazasından kursları sildikdə, frontend `mappedCourses.length === 0` gördüyü an `COURSES.forEach(c => apiCall('save_course', c))` işə salaraq bütün mock kursları təkrar canlı bazaya yazır.
4. **God-Context və Performans Degradasiyası (`ARCH-01`):** `AppContext.jsx` daxilində 40-dan çox `useState` və 130-dan çox dəyər hər renderdə yeni inline obyekt kimi ötürülür. İstənilən bir düyməyə basıldıqda bütün sayt ağacı təkrar render olunur.
5. **Şərh Yazarkən Post Tarixinin "İndicə" İlə Korlanması (`DATA-06`):** Bir istifadəçi məqaləyə şərh yazanda və ya bəyənəndə, postun əsl dərc tarixi `time: 'İndicə'` sətri ilə əzilir və köhnə post sanki yeni paylaşılmış kimi görünür.

---

## 2. TAPINTILAR (KATEQORİYALAR ÜZRƏ)

---

### A. DATA VƏ MƏNTİQ PROBLEMLƏRİ

#### [DATA-01] Yeni Post və Müraciətlərdə Səbəbsiz Hardcoded İlkin Bəyənmə və Default Dəyərlər
- **Yer:** `src/context/AppContext.jsx` (Sətir 3003-3004 və Sətir 3574-3578)
- **Problem:** Yeni icma postu yaradıldıqda və ya admin panelindən məqalə müraciəti təsdiqləndikdə, sistem təbii 0 əvəzinə süni olaraq `likes: 1`, `likedBy: ['guest']` və `readTime: '3 dəqiqə'` hardcoded edir.
- **Təsir:** Statistik manipulyasiya baş verir, qonaq istifadəçilər arasında bəyənmə identikatoru toqquşur, oxuma vaxtı real mətn həcmini əks etdirmir.
- **Şiddət:** Yüksək
- **İş Həcmi:** S
- **Təklif Olunan Həll:**
```javascript
// Əvvəl:
likes: 1,
likedBy: currentUser?.id ? [currentUser.id] : ['guest'],
readTime: extraData.readTime || '3 dəqiqə',

// Həll:
const wordCount = (content || '').trim().split(/\s+/).filter(Boolean).length;
const calculatedReadTime = `${Math.max(1, Math.ceil(wordCount / 180))} dəqiqə`;

likes: 0,
likedBy: [],
readTime: extraData.readTime || calculatedReadTime,
```

---

#### [DATA-02] Falsy Fallback Bug Səbəbilə 0 Dəyərlərinin Mock Data İlə Əzilməsi
- **Yer:** `src/context/AppContext.jsx` (Sətir 1361, 1364)
- **Problem:** MySQL-dən postlar oxunarkən `Number(p.likes) || (defaultMatch?.likes) || 0` yazılıb. Əgər postun bazada real bəyənmə sayı 0 olarsa, JavaScript-də `0` falsy olduğu üçün sağ tərəfə keçir və `defaultMatch.likes` (məsələn 64) dəyərini mənimsədir. Eyni səhv `repliesCount`-da da mövcuddur.
- **Təsir:** Real istifadəçi məzmunu heç vaxt 0 bəyənmə və ya 0 rəylə qala bilmir; daima mock datanın rəqəmlərini göstərir.
- **Şiddət:** Kritik
- **İş Həcmi:** S
- **Təklif Olunan Həll:**
```javascript
// Düzgün nullish coalescing istifadəsi:
likes: (p.likes !== null && p.likes !== undefined) ? Number(p.likes) : (defaultMatch?.likes ?? 0),
repliesCount: Array.isArray(parsedComments) ? parsedComments.length : (p.replies !== null && p.replies !== undefined ? Number(p.replies) : (defaultMatch?.repliesCount ?? 0)),
```

---

#### [DATA-03] Baza Boşaldıqda Mock Datanın Production MySQL-ə Zərərvurucu Avtomatik Yazılması
- **Yer:** `src/context/AppContext.jsx` (Sətir 1286–1290)
- **Problem:** `data.courses` massivi boş gəldikdə (`mappedCourses.length === 0`), kod bunu xəta kimi qəbul edir və `COURSES.forEach(c => apiCall('save_course', c))` işə salır.
- **Təsir:** Administrator bazanı təmizləmək və ya kursları sıfırdan daxil etmək istədikdə, brauzer açılan kimi mock kurslar bazaya təkrar zorla yazılır. Kursları birdəfəlik silmək qeyri-mümkün olur.
- **Şiddət:** Kritik
- **İş Həcmi:** S
- **Təklif Olunan Həll:**
```javascript
// Client-side avtomatik seed ləğv edilməlidir:
if (Array.isArray(data.courses)) {
  setCoursesList(mappedCourses);
  safeSetLocalStorage('monodoxia_admin_courses', mappedCourses);
  // forEach ilə apiCall('save_course') SİLİNMƏLİDİR!
}
```

---

#### [DATA-04] Bəyənmə (Likes) Məlumatının 4 Müxtəlif Yerdə Sinxronsuz Saxlanması
- **Yer:** `src/context/AppContext.jsx` (Sətir 865, 2782–2861, 5202)
- **Problem:** Bir postun bəyənilməsi eyni zamanda 4 fərqli yerdə saxlanılır:
  1. `communityTopics[i].likedBy` massivi
  2. `communityTopics[i].likes` sayğacı
  3. `userLikedTopics` local state və `localStorage`
  4. `selectedTopic` obyektinin daxili sahələri
- **Təsir:** State-lərdən biri gecikdikdə və ya xəta baş verdikdə istifadəçi bəyəndiyi halda ürək ikonasını sönmüş görür və ya sayğac tərs hərəkət edir.
- **Şiddət:** Yüksək
- **İş Həcmi:** M
- **Təklif Olunan Həll:**
Bəyənmə vəziyyəti tək mənbədən törəməlidir (`currentUser.id`-nin `topic.likedBy` daxilində olub-olmaması ilə). Ayrı `userLikedTopics` state-i ləğv edilməlidir.

---

#### [DATA-05] Hesablanan Dəyərlərin Redundant Şəkildə State-də Saxlanması
- **Yer:** `src/context/AppContext.jsx` (Sətir 333–340, 2929, 3005)
- **Problem:**
  - `repliesCount` ayrı sahə kimi saxlanılır, halbuki `comments.length` mövcuddur.
  - `progress` state-ində həm `completedLessons` massivi, həm də `percent: 33` saxlanılır.
  - Kurslarda `occupancy` statik rəqəm kimi saxlanılır.
- **Təsir:** Dərs silinəndə və ya rəy əlavə olunanda hər iki sahə əl ilə sinxronlaşdırılmalıdır; əks halda riyazi uyğunsuzluq yaranır.
- **Şiddət:** Orta
- **İş Həcmi:** S
- **Təklif Olunan Həll:**
```javascript
// State-də saxlamaq əvəzinə komponent daxilində və ya selektorda hesablamaq:
const repliesCount = useMemo(() => {
  return (topic.comments || []).reduce((acc, c) => acc + 1 + (c.replies?.length || 0), 0);
}, [topic.comments]);

const percent = totalLessons > 0 ? Math.round((completedLessons.length / totalLessons) * 100) : 0;
```

---

#### [DATA-06] Rəy Yazıldıqda Məqalə Dərc Tarixinin "İndicə" İlə Əzilməsi
- **Yer:** `src/context/AppContext.jsx` (Sətir 2935)
- **Problem:** `addCommentToTopic` funksiyasında yeni rəy daxil olanda mövzunun ümumi `time` sahəsi birbaşa `time: 'İndicə'` olaraq yenilənir.
- **Təsir:** 6 ay əvvəl yazılmış məqaləyə kimsə rəy yazanda bütün ana səhifədə və siyahıda məqalə "İndicə yazılmış" kimi təqdim olunur. Postun orijinal tarixi itir.
- **Şiddət:** Yüksək
- **İş Həcmi:** S
- **Təklif Olunan Həll:**
Postun `createdAt` (ISO timestamp) sahəsi toxunulmaz qalmalı, son aktivlik üçün isə ayrıca `lastActivityAt` saxlanmalıdır.

---

#### [DATA-07] Optimistic Update Rollback Mexanizminin və API Xəta İdarəetməsinin Olmaması
- **Yer:** `src/context/AppContext.jsx` (Sətir 2863, 2976, 3015)
- **Problem:** Bəyənmə və şərh əməliyyatlarında frontend dərhal state və localStorage-i yeniləyir. Lakin arxada `apiCall` xəta versə (HTTP 500, şəbəkə kəsilməsi), state əvvəlki vəziyyətinə qaytarılmır (rollback yoxdur) və istifadəçiyə heç bir xəbərdarlıq verilmir.
- **Təsir:** İstifadəçi ekranda uğurlu nəticə görür, lakin səhifəni yeniləyəndə məlumat itir və ya serverlə lokal baza uyğunsuzlaşır.
- **Şiddət:** Yüksək
- **İş Həcmi:** M
- **Təklif Olunan Həll:**
```javascript
const previousTopics = [...communityTopics];
// Optimistic update
setCommunityTopics(optimisticNext);

const res = await apiCall('like_community_post', { id: topicId });
if (!res || res.status !== 'success') {
  // Rollback
  setCommunityTopics(previousTopics);
  showToast('Əməliyyat baş tutmadı, yenidən cəhd edin', 'error');
}
```

---

#### [DATA-08] Klient Tərəfində Qeyri-Təhlükəsiz Təsadüfi ID Yaradılması
- **Yer:** `src/context/AppContext.jsx` (Sətir 2988, 3268)
- **Problem:**
  - `id: 'APP-' + Math.floor(1000 + Math.random() * 9000)` (Cəmi 9000 mümkün variant!).
  - `id: 'topic-' + Date.now()`.
- **Təsir:** Eyni anda iki istifadəçi müraciət göndərdikdə ID toqquşması baş verir və biri digərinin məlumatını əzə bilər.
- **Şiddət:** Yüksək
- **İş Həcmi:** S
- **Təklif Olunan Həll:**
Standart `crypto.randomUUID()` və ya server tərəfindən AUTO_INCREMENT / UUID təyinatı istifadə edilməlidir.

---

### B. FUNKSİONAL BOŞLUQLAR

#### [FUNC-01] Məqalə Paylaşma Düyməsinin Yararsız Link Kopyalaması
- **Yer:** `src/components/modals/TopicDetailModal.jsx` (Sətir 58–66)
- **Problem:** Məqalə daxilində "Paylaş" və "Linki Kopyala" düymələri postun identikatorunu daxil etmir, birbaşa `window.location.origin + window.location.pathname + '#icma'` kopyalayır. Həmçinin `#icma` heşi köhnə marşrutdur (cari slug `/bloq`-dur).
- **Təsir:** İstifadəçinin dostuna göndərdiyi link həmin məqaləni açmır, sadəcə ana səhifəni və ya ümumi bloq siyahısını açır. Məzmun paylaşımı faktiki olaraq işləmir.
- **Şiddət:** Kritik
- **İş Həcmi:** S
- **Təklif Olunan Həll:**
```javascript
const handleShare = () => {
  const shareUrl = `${window.location.origin}/bloq?post=${encodeURIComponent(topic.id)}`;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(shareUrl);
    showToast('Məqalə linki kopyalandı!', 'success');
  }
};
```

---

#### [FUNC-02] Kurs, Mütəxəssis, Təlim və Bloq üçün Dinamik Deep Link (Ayrıca URL) Olmaması
- **Yer:** `src/utils/pageRouter.js`, `src/App.jsx`, `src/context/AppContext.jsx`
- **Problem:** Saytda URL yalnız statik səhifələri göstərir (`/akademiya`, `/komanda`, `/bloq`). Hər hansı kursa, ekspert profilinə (`Dr. Fuad Rəsulov`), təlimə və ya bloq yazısına kliklədikdə URL dəyişmir, yalnız React modalı açılır.
- **Təsir:**
  - İstifadəçi brauzerdə səhifəni yeniləyəndə oxuduğu məqalə və ya baxdığı kurs bağlanır, əsas siyahıya qayıdır.
  - Sosial şəbəkədə və ya reklamda konkret kurs və ya ekspert linki paylaşıla bilmir.
  - SEO axtarış sistemləri daxili səhifələri indeksləyə bilmir.
- **Şiddət:** Kritik
- **İş Həcmi:** L
- **Təklif Olunan Həll:**
Query parametrləri və ya sub-route dəstəyi təmin edilməlidir (məs. `/bloq?topic=topic-1`, `/komanda?expert=coach-fuad`, `/akademiya?course=c-eq`). Səhifə yüklənəndə `URLSearchParams` oxunub müvafiq modal və ya səhifə avtomatik açılmalıdır.

---

#### [FUNC-03] Yanlış URL Daxil Edildikdə 404 Ekranının Olmaması və Səssiz Home Yönləndirməsi
- **Yer:** `src/utils/pageRouter.js` (Sətir 105–112)
- **Problem:** İstifadəçi mövcud olmayan və ya səhv yazılmış linkə daxil olduqda (`/kurslarimiz`, `/bloq/qeyri-adi-post`), `resolvePageFromLocation` funksiyası heç bir 404 səhifəsi və ya xəta bildirişi vermədən susquncasına `'home'` qaytarır.
- **Təsir:** İstifadəçi axtardığı səhifənin niyə açılmadığını başa düşmür, istifadəçi çaşqınlığı (UX confusion) yaranır və axtarış botları üçün səhv indeksləmə baş verir.
- **Şiddət:** Yüksək
- **İş Həcmi:** M
- **Təklif Olunan Həll:**
`NotFoundPage` komponenti yaradılmalı, `resolvePageFromLocation` tanınmayan marşrutlar üçün `'404'` qaytarmalı və `App.jsx` daxilində 404 ekranı render edilməlidir.

---

#### [FUNC-04] "8 Fundamental Sahə" Bölməsində Bütün Kartların Eyni Ünvana Çıxması
- **Yer:** `src/components/Areas.jsx` (Sətir 96–103, 159), `src/data/mockData.js` (Sətir 3–100)
- **Problem:** Ana səhifədə "01. Özünü tanıma", "02. Emosional zəka", "03. Münasibətlər" kimi 8 fərqli sahə kartı var və hər birinin altında "Kəşf et" düyməsi yerləşdirilib. Lakin hər 8 kartın hədəf linki eyni xarici linkə köklənib (`https://monodoxia.com/haqqimizda`) və ya sadəcə Haqqımızda səhifəsinə yönləndirir.
- **Təsir:** İstifadəçi konkret sahə üzrə kurs və ya məlumat tapacağını gözləyir, lakin 8 müxtəlif kartın hamısı eyni ümumi mətni açır. Funksional məzmun vədi yerinə yetirilmir.
- **Şiddət:** Orta
- **İş Həcmi:** M
- **Təklif Olunan Həll:**
Hər sahəyə kliklədikdə Akademiya səhifəsi həmin kateqoriya filtri aktiv edilmiş şəkildə açılmalıdır: `navigateTo('akademiya', { category: a.id })`.

---

#### [FUNC-05] Kurs, Tədbir və Ekspert üçün Paylaşma/Saxlama Mexanizminin Olmaması
- **Yer:** `src/pages/AcademyPage.jsx`, `src/pages/EventsPage.jsx`, `src/pages/CoachingPage.jsx`
- **Problem:** Bloq modalı xaricində heç bir kurs, təlim və ya ekspert kartında "Paylaş", "Linki Kopyala" və ya "Yadda saxla" düyməsi yoxdur.
- **Təsir:** İstifadəçilər maraqlandıqları kursu və ya tədbiri başqalarına göndərə bilmirlər. Məhsulun viral yayılması və istifadəçi cəlbi əngəllənir.
- **Şiddət:** Orta
- **İş Həcmi:** S
- **Təklif Olunan Həll:**
Hər kart və profil üçün ümumi `ShareButton` komponenti əlavə edilməlidir.

---

#### [FUNC-06] Qlobal Məlumat Yüklənməsi və Şəbəkə Xətası Vəziyyətlərinin İdarə Olunmaması
- **Yer:** `src/context/AppContext.jsx` (Sətir 1189–1372)
- **Problem:** Tətbiq açılarkən `/api.php?action=get_all` sorğusu icra olunur, lakin heç bir `isLoading` və ya `fetchError` state-i yoxdur. Əgər server ləng cavab verərsə və ya şəbəkə kəsilərsə, istifadəçi ya boş ekran, ya da köhnə localStorage məlumatı görür və heç bir skeleton/loader göstərilmir.
- **Təsir:** Zəif internet bağlantısında istifadəçi interfeysin donduğunu düşünür.
- **Şiddət:** Orta
- **İş Həcmi:** M
- **Təklif Olunan Həll:**
`isInitialLoading` və `networkError` state-ləri əlavə olunmalı, səhifələrdə skeleton yüklənmə kartları təqdim edilməlidir.

---

### C. UI/UX PROBLEMLƏRİ

#### [UIUX-01] Footer-də Funksiyasız Ölü İkonlar
- **Yer:** `src/components/Footer.jsx` (Sətir 41–45)
- **Problem:** Footer-də brend loqosunun altında 3 ədəd ikon (`psychology`, `public`, `mail`) yerləşdirilib və onlara `cursor-pointer` sinfi verilib. Lakin heç bir `onClick`, `href`, `aria-label` və ya keçid təyin edilməyib.
- **Təsir:** İstifadəçi sosial şəbəkə və ya əlaqə linki zənn edib klikləyir, heç bir reaksiya olmur. Etibarsızlıq hissi yaradır.
- **Şiddət:** Orta
- **İş Həcmi:** S
- **Təklif Olunan Həll:**
Ya real sosial şəbəkə linkləri (`contactSocials`) ilə əvəzlənməli, ya da lazımsız element kimi tamamilə silinməlidir.

---

#### [UIUX-02] Haqqımızda Səhifəsində Dublikat Hero və Başlıqlar
- **Yer:** `src/pages/AboutPage.jsx` (Sətir 44–76) və `src/components/About.jsx` (Sətir 20–27)
- **Problem:** `AboutPage.jsx` əvvəlcə `<PageHero>` komponenti ilə "Haqqımızda" başlığını, təsvirini və 3 nişanı göstərir. Dərhal onun ardınca `<About />` komponentini çağırır və o da eyni "Haqqımızda" başlığını, təsvirini və ambient fonu təkrar render edir.
- **Təsir:** İstifadəçi eyni səhifədə alt-alta eyni mətn və başlıqları iki dəfə oxumalı olur, vizual hərc-mərclik və peşəkarlıq çatışmazlığı yaranır.
- **Şiddət:** Orta
- **İş Həcmi:** S
- **Təklif Olunan Həll:**
`AboutPage`-də `<PageHero>` saxlanılmalı, daxili `<About />` komponenti isə yalnız hekayə/məram kartları və video blokunu təqdim edən alt-komponentə çevrilməlidir (başlıq bloku oradan çıxarılmalıdır).

---

#### [UIUX-03] Render Funksiyasında Fragile Dummy Mətn Təmizləmə Kodları (`isDummyVal`)
- **Yer:** `src/components/Areas.jsx` (Sətir 12–28, 56–65)
- **Problem:** Komponentin render gövdəsində `isDummyVal` funksiyası var. Bu funksiya mətnlərin daxilində `'Detailed information about this personal'`, `'/ PILLAR'`, `'gelişim boyutu'` kimi sətirləri axtarıb təmizləyir.
- **Təsir:** Data qatındakı səhvlər və zibillənmiş mock məlumatlar UI komponentinin daxilində string matching ilə yamalanır. Həm render performansını zəiflədir, həm də çox kövrəkdir (fragile).
- **Şiddət:** Orta
- **İş Həcmi:** S
- **Təklif Olunan Həll:**
Data sanitasiyası təmiz mockData və ya API hydration qatında aparılmalıdır; vizual render funksiyası string heuristikalarından təmizlənməlidir.

---

#### [UIUX-04] Əlçatanlıq (A11y) və Klaviatura Naviqasiyası Çatışmazlıqları
- **Yer:** `src/components/Coaches.jsx` (Sətir 70–73), `src/components/Header.jsx`, `src/components/modals/TopicDetailModal.jsx`
- **Problem:** Bir çox interaktiv kartlar `<div onClick={...}>` kimi qurulub. Klaviatura ilə `Tab` və `Enter` basdıqda fokuslanma və kliklənmə işləmir. Bir çox ikon düymələrində `aria-label` və ya ekran oxuyucu üçün mətn yoxdur.
- **Təsir:** Fiziki məhdudiyyətli istifadəçilər və klaviatura istifadəçiləri saytdan tam istifadə edə bilmir, Lighthouse əlçatanlıq xalı düşür.
- **Şiddət:** Orta
- **İş Həcmi:** M
- **Təklif Olunan Həll:**
İnteraktiv kartlar semantik `<button>` və ya `<a>` teqlərinə çevrilməli, ikon düymələrinə müvafiq `aria-label` təyin edilməlidir.

---

#### [UIUX-05] Route və Etiket Adlandırmalarında Qeyri-Ardıcıllıq
- **Yer:** `src/utils/pageRouter.js`, `src/components/Header.jsx`
- **Problem:**
  - Route ID-si `koucinq` olaraq qalır, lakin slug `/komanda`, menyu mətni isə "Psixologiya və Fərdi İnkişaf Mütəxəssisləri" adlanır.
  - Route ID-si `icma` olaraq qalır, lakin slug `/bloq`, başlıq "Bloq & Məqalələr" adlanır.
  - Tədbirlər səhifəsi həm "Tədbirlər", həm "Təlimlər & Masterklaslar" adlandırılır.
- **Təsir:** Kod bazasında yeni tərtibatçılar üçün dərin qarışıqlıq yaradır (`pageId === 'icma'` vs `slug === 'bloq'`).
- **Şiddət:** Aşağı
- **İş Həcmi:** S
- **Təklif Olunan Həll:**
Page ID-ləri və route slug-ları vahid sistemə gətirilməlidir (`team`, `blog`, `trainings`).

---

### D. ARXİTEKTURA VƏ KOD KEYFİYYƏTİ

#### [ARCH-01] "God-Context" Anti-Patterni və Memoization Olmaması
- **Yer:** `src/context/AppContext.jsx` (5,320 sətir, Sətir 5166–5315)
- **Problem:** `AppContext` tək bir faylda bütün sistemin state-lərini saxlayır (istifadəçilər, rollar, sertifikatlar, rezervasiyalar, CMS blokları, rəylər, bildirişlər, marşrutlar). Ən əsası, `AppContext.Provider value={{ ... }}` obyekti `useMemo` ilə bükülməyib.
- **Təsir:** `useApp()` çağıran hər bir komponent `AppContext`-də ən xırda state dəyişəndə (məsələn toast çıxanda və ya axtarış modalı açılanda) başdan-ayağa re-render olunur. Bu, platformanın performansını kritik səviyyədə aşağı salır.
- **Şiddət:** Kritik
- **İş Həcmi:** L
- **Təklif Olunan Həll:**
`AppContext` məntiqi kontekstlərə bölünməlidir:
1. `AuthContext` (istifadəçi, sessiya, RBAC)
2. `CourseContext` (kurslar, LMS izləmə, proqres)
3. `CommunityContext` (bloq, rəylər, bəyənmələr)
4. `UIContext` (modallar, bildirişlər, toastlar, marşrut)

---

#### [ARCH-02] Hədsiz Böyük Monolitik Modal Komponentləri
- **Yer:**
  - `src/components/modals/AdminCmsTab.jsx` (5,979 sətir / 358 KB)
  - `src/components/modals/ProfileModal.jsx` (2,274 sətir / 150 KB)
  - `src/components/modals/ExpertProfileModal.jsx` (1,500+ sətir / 109 KB)
  - `src/components/modals/AdminPagesTab.jsx` (1,600+ sətir / 111 KB)
- **Problem:** Bütün admin CMS paneli və profil səhifəsi tək faylda nəhəng `switch-case` və təkrar form inputları ilə yığılıb. Tək bir faylda minlərlə sətir JSX və state qarışığı var.
- **Təsir:** Faylların IDE-də açılması və oxunması çətindir, merge konfliktləri qaçılmazdır, kodun test edilməsi və refaktoru qeyri-mümkündür.
- **Şiddət:** Yüksək
- **İş Həcmi:** L
- **Təklif Olunan Həll:**
`AdminCmsTab.jsx` kiçik müstəqil blok redaktorlarına parçalanmalıdır (`HeroCmsEditor.jsx`, `AboutCmsEditor.jsx`, `ClubCmsEditor.jsx` və s.).

---

#### [ARCH-03] Ana Səhifə Komponentləri İlə Ayrı Səhifələr Arasında Kütləvi Kod Təkrarlanması
- **Yer:**
  - `Coaches.jsx` (12.4 KB) vs `CoachingPage.jsx` (23 KB)
  - `Academy.jsx` (16.1 KB) vs `AcademyPage.jsx` (25.6 KB)
  - `Community.jsx` (9.8 KB) vs `CommunityPage.jsx` (26 KB)
  - `Events.jsx` (12.7 KB) vs `EventsPage.jsx` (21.9 KB)
- **Problem:** Kursların, mütəxəssislərin və təlimlərin kart dizaynı, status nişanları, qiymət formatlaşdırılması və klik davranışları həm ana səhifə vidcetində, həm də ayrıca səhifədə sıfırdan təkrar yazılıb.
- **Təsir:** Məsələn, kurs kartına örtük şəkli (cover image) əlavə edildikdə, dəyişiklik həm `Academy.jsx`, həm də `AcademyPage.jsx` daxilində ayrı-ayrı aparılmalıdır. Təkrarlanma xətalara və vizual uyğunsuzluqlara səbəb olur.
- **Şiddət:** Yüksək
- **İş Həcmi:** M
- **Təklif Olunan Həll:**
Təkrar istifadə edilə bilən kart komponentləri yaradılmalıdır:
`<CourseCard course={c} variant="compact|detailed" />`, `<CoachCard />`, `<EventCard />`.

---

#### [ARCH-04] Eyni DOM Elementlərini Təkrarlayan Dublikat `IntersectionObserver` Qeydiyyatı
- **Yer:**
  - `src/App.jsx` (Sətir 124–165)
  - `src/pages/HomePage.jsx` (Sətir 13–37)
  - `src/pages/AboutPage.jsx` (Sətir 15–39)
- **Problem:** Həm `App.jsx`, həm `HomePage.jsx`, həm də `AboutPage.jsx` eyni vaxtda eyni `.anim-badge, .anim-about-badge, .anim-subtext` elementlərini müstəqil `IntersectionObserver` obyektləri ilə dinləyirlər.
- **Təsir:** Səhifə sürüşdürüləndə bir neçə observer eyni vaxtda DOM-a daxil olub eyni class-ları yazmağa çalışır. Brauzerin əsas axınında (main thread) lazımsız yük yaradır.
- **Şiddət:** Orta
- **İş Həcmi:** S
- **Təklif Olunan Həll:**
Təkrar observer-lər səhifələrdən silinməli, yalnız `App.jsx`-dəki qlobal observer və ya xüsusi `useScrollReveal` hook-u saxlanmalıdır.

---

#### [ARCH-05] 151 KB-lıq Şrift Faylının JS Kodu Daxilində Base64 Kimi Saxlanması
- **Yer:** `src/certificates/fonts/alexBrushBase64.js` (151 KB)
- **Problem:** Alex Brush xəttatlıq şrifti JavaScript faylı kimi böyük base64 string formatında layihəyə daxil edilib.
- **Təsir:** Sertifikat yaratmayan istifadəçilər belə ilk səhifəni açanda bu 151 KB-lıq lazımsız JS faylını yükləmək məcburiyyətində qalır (bundle bloat).
- **Şiddət:** Orta
- **İş Həcmi:** S
- **Təklif Olunan Həll:**
Şrift `public/fonts/alex-brush.woff2` qovluğuna keçirilməli və yalnız sertifikat PDF generasiyası zamanı dinamik `fetch` ilə oxunmalıdır.

---

#### [ARCH-06] Təhlükəsizlik və Klient Tərəfli Avtorizasiya Riskləri
- **Yer:** `src/App.jsx` (Sətir 66), `src/context/AppContext.jsx` (Sətir 1074)
- **Problem:**
  - Admin hüquqları `isAdminUser = currentUser?.role === 'Admin'` kimi sırf klient tərəfdə yoxlanılır.
  - İstifadəçi brauzerin `sessionStorage`-nə `monodoxia_admin_bypass = 'true'` yazmaqla admin təmir ekranını aşa bilir.
- **Təsir:** Əgər `api.php` hər bir admin endpointində ciddi sessiya və rol yoxlaması aparmazsa, hər kəs lokal olaraq özünə admin rolu verib idarəetmə interfeysinə baxa bilər.
- **Şiddət:** Yüksək
- **İş Həcmi:** M
- **Təklif Olunan Həll:**
Bütün inzibati əməliyyatlarda server tərəfli PHP `$_SESSION['user_role'] === 'Admin'` yoxlaması məcburi olmalı, frontend yalnız serverdən təsdiq olunmuş icazələrlə render etməlidir.

---

## 3. BÜTÜN TAPINTILARIN CƏDVƏLİ

| ID | Sahə | Başlıq | Şiddət | İş Həcmi |
|---|---|---|---|---|
| **DATA-01** | Data/Məntiq | Yeni postlarda hardcoded ilkin bəyənmə və qonaq ID toqquşması | Yüksək | S |
| **DATA-02** | Data/Məntiq | 0 dəyərlərinin falsy bug ilə mock data tərəfindən əzilməsi | Kritik | S |
| **DATA-03** | Data/Məntiq | Baza boşaldıqda mock datanın production bazasına avtomatik yazılması | Kritik | S |
| **DATA-04** | Data/Məntiq | Bəyənmə (likes) məlumatının 4 fərqli yerdə sinxronsuz saxlanması | Yüksək | M |
| **DATA-05** | Data/Məntiq | Hesablanan dəyərlərin redundant şəkildə state-də saxlanması | Orta | S |
| **DATA-06** | Data/Məntiq | Rəy yazıldıqda postun orijinal tarixinin "İndicə" ilə əzilməsi | Yüksək | S |
| **DATA-07** | Data/Məntiq | Optimistic update rollback mexanizminin olmaması | Yüksək | M |
| **DATA-08** | Data/Məntiq | Klient tərəfində 4-rəqəmli qeyri-təhlükəsiz təsadüfi ID yaradılması | Yüksək | S |
| **FUNC-01** | Funksional | Məqalə paylaşma düyməsinin yararsız link kopyalaması | Kritik | S |
| **FUNC-02** | Funksional | Kurs, mütəxəssis, təlim və bloq üçün deep link / URL olmaması | Kritik | L |
| **FUNC-03** | Funksional | Yanlış URL daxil edildikdə 404 səhifəsinin olmaması | Yüksək | M |
| **FUNC-04** | Funksional | 8 Fundamental Sahə kartlarının hamısının eyni linkə çıxması | Orta | M |
| **FUNC-05** | Funksional | Kurs və tədbirlər üçün paylaşma/kopyalama funksiyasının olmaması | Orta | S |
| **FUNC-06** | Funksional | Qlobal məlumat yüklənməsi və xəta ekranlarının olmaması | Orta | M |
| **UIUX-01** | UI/UX | Footer-də heç bir keçidi olmayan ölü ikonlar | Orta | S |
| **UIUX-02** | UI/UX | Haqqımızda səhifəsində dublikat hero və başlıqlar | Orta | S |
| **UIUX-03** | UI/UX | Render funksiyasında string axtaran kövrək heuristikalar (`isDummyVal`) | Orta | S |
| **UIUX-04** | UI/UX | Əlçatanlıq (A11y) və klaviatura naviqasiyası çatışmazlıqları | Orta | M |
| **UIUX-05** | UI/UX | Route və menyu adlandırmalarında qeyri-ardıcıllıq | Aşağı | S |
| **ARCH-01** | Arxitektura | 5,320 sətirlik "God-Context" və memoization olmaması | Kritik | L |
| **ARCH-02** | Arxitektura | 5,900 sətirlik nəhəng monolitik modal komponentləri (`AdminCmsTab`) | Yüksək | L |
| **ARCH-03** | Arxitektura | Ana səhifə kartları ilə daxili səhifələr arasında kütləvi dublikasiya | Yüksək | M |
| **ARCH-04** | Arxitektura | Dublikat və toqquşan `IntersectionObserver` qeydiyyatları | Orta | S |
| **ARCH-05** | Arxitektura | 151 KB Base64 şriftinin bundle daxilində inlined saxlanması | Orta | S |
| **ARCH-06** | Arxitektura | Təhlükəsizlik və sırf klient-tərəfli rol yoxlaması riskləri | Yüksək | M |

---

## 4. PRİORİTETLƏŞDİRİLMİŞ FƏALİYYƏT PLANI

### FAZA 1: TƏCİLİ KRİTİK DÜZƏLİŞLƏR (Data və Paylaşım Bütövlüyü)
*Məqsəd: İstifadəçi məlumatlarını və paylaşım funksionallığını dərhal bərpa etmək.*
1. **DATA-02 Düzəlişi:** API hydration zamanı falsy `||` əməliyyatlarını `??` və null/undefined yoxlamaları ilə əvəz etmək (0 bəyənmələri mock data əzməsin).
2. **DATA-03 Düzəlişi:** Klientdəki avtomatik seed (`COURSES.forEach(apiCall('save_course'))`) kodunu silmək.
3. **FUNC-01 Düzəlişi:** `TopicDetailModal`-da kopyalanan linki düzəltmək: `${origin}/bloq?post=${topic.id}`.
4. **DATA-06 Düzəlişi:** Rəy yazılarkən postun orijinal tarixinin (`time`) yenilənməsini dayandırmaq.
5. **DATA-01 Düzəlişi:** Yeni postlarda ilkin `likes: 1` süni dəyərini `0`-a endirmək.

### FAZA 2: STRUKTUR VƏ ROUTING İSLAHATLARI (Deep Linking & Context Parçalanması)
*Məqsəd: Arxitekturanı təmizləmək, URL naviqasiyasını müasirləşdirmək və performansı artırmaq.*
1. **FUNC-02 və FUNC-03 İcrası:**
   - URL router-ə dinamik axtarış/parametr dəstəyi əlavə etmək (`/bloq?post=...`, `/komanda?expert=...`, `/akademiya?course=...`).
   - Səhifə açıldıqda müvafiq məhsul modalını URL əsasında avtomatik açmaq.
   - Tanınmayan marşrutlar üçün `NotFoundPage` (404) ekranı hazırlamaq.
2. **ARCH-01 İcrası:**
   - `AppContext.jsx`-i 4 müstəqil kontekstə parçalamaq (`AuthContext`, `DataContext`, `UIContext`, `CourseContext`).
   - `AppContext.Provider value` obyektini `useMemo` ilə bükmək.
3. **ARCH-03 İcrası:**
   - `CourseCard`, `CoachCard`, `EventCard` komponentlərini `src/components/cards/` qovluğunda mərkəzləşdirmək və ana səhifə ilə daxili səhifələri bu kartlara keçirmək.

### FAZA 3: UX VƏ KOD TƏMİZLİYİ (Clean Code & Accessibility)
*Məqsəd: Vizual və texniki qüsurları aradan qaldırmaq, əlçatanlığı təmin etmək.*
1. **UIUX-01 və UIUX-02 Təmizlənməsi:** Footer-dəki ölü ikonları aradan qaldırmaq, `AboutPage`-dəki dublikat hero-nu təmizləmək.
2. **FUNC-04 Yenilənməsi:** "8 Fundamental Sahə" kartlarını Akademiya kateqoriya filtrlərinə bağlamaq.
3. **ARCH-05 Təmizlənməsi:** Base64 şriftini bundle-dan çıxarıb `public/` qovluğuna statik `.woff2` kimi yerləşdirmək.
4. **ARCH-02 Parçalanması:** `AdminCmsTab.jsx` monolitini kiçik CMS bölmələrinə ayırmaq.

---

## 5. TƏKLİF OLUNAN HƏDƏF STRUKTUR

### 5.1 Qovluq Ağacı (Target Folder Structure)
```
src/
├── api/                    # Mərkəzləşdirilmiş API müştərisi və endpointlər
│   ├── client.js           # Fetch wrapper, CSRF token, 401 interceptor
│   ├── courses.js          # Kurs API çağırışları
│   ├── community.js        # Bloq və rəy API çağırışları
│   └── bookings.js         # Rezervasiya API çağırışları
├── assets/                 # Şəkillər, loqolar və vektorlar
├── components/
│   ├── cards/              # TƏKRAR İSTİFADƏ EDİLƏN ORTAQ KARTLAR (Dublikasiyasız)
│   │   ├── CourseCard.jsx
│   │   ├── CoachCard.jsx
│   │   ├── EventCard.jsx
│   │   └── TopicCard.jsx
│   ├── common/             # Ümumi UI elementləri (Button, Badge, Skeleton, Modal)
│   │   ├── ShareButton.jsx
│   │   ├── EmptyState.jsx
│   │   └── SkeletonLoader.jsx
│   ├── layout/             # Header, Footer, SafetyBanner
│   ├── modals/             # Qlobal açılan pəncərələr
│   └── admin/              # Hissələrə bölünmüş admin tabları
│       ├── cms/            # Parçalanmış CMS blok redaktorları
│       └── rbac/
├── context/                # PARÇALANMIŞ MÜSTƏQİL KONTEKSTLƏR
│   ├── AuthContext.jsx     # İstifadəçi sessiyası və icazələr
│   ├── CourseContext.jsx   # Kurslar və LMS tərəqqisi
│   ├── CommunityContext.jsx# Bloq, rəylər və bəyənmələr
│   └── UIContext.jsx       # Modal vəziyyətləri, toast və axtarış
├── data/                   # Təmizlənmiş başlanğıc məlumatları
├── hooks/                  # Xüsusi hooklar (useDeepLink, useScrollReveal, useDebounce)
├── i18n/                   # Çoxdillilik modulu
├── pages/                  # Əsas səhifələr
│   ├── HomePage.jsx
│   ├── AcademyPage.jsx
│   ├── CoachingPage.jsx
│   ├── CommunityPage.jsx
│   ├── EventsPage.jsx
│   ├── AboutPage.jsx
│   ├── ContactPage.jsx
│   └── NotFoundPage.jsx    # YENİ: 404 Xəta Ekranı
└── routes/
    └── router.js           # Dinamik URL və Deep Link xəritəsi
```

### 5.2 Təklif Olunan Route Və Deep Link Xəritəsi
| Səhifə / Modul | URL Marşrutu | Deep Link Dəstəyi (Modal / Detal) |
|---|---|---|
| **Ana Səhifə** | `/` | — |
| **Akademiya (Kurslar)** | `/akademiya` | `/akademiya?course=:id` və ya `/kurslar/:id` (LMS Dərs Modalı) |
| **Mütəxəssislər (Komanda)** | `/komanda` | `/komanda?expert=:id` (Ekspert Profil Modalı & Rezervasiya) |
| **Zənginlər Klubu** | `/club` | `/club?tier=:tierId` (Üzvlük Müraciət Modalı) |
| **Təlimlər & Vebinarlar** | `/tedbirler` | `/tedbirler?event=:id` (Təlim Qeydiyyat Modalı) |
| **Bloq & Məqalələr** | `/bloq` | `/bloq?post=:id` (Məqalə Detal Modalı və Şərhlər) |
| **Haqqımızda** | `/haqqimizda` | — |
| **Əlaqə** | `/elaqe` | — |
| **Sertifikat Yoxlama** | `/verify/:code` | Sertifikatın canlı ictimai təsdiq səhifəsi |
| **404 Xəta Səhifəsi** | `*` | İstənilən naməlum URL-də "Səhifə tapılmadı" ekranı |

