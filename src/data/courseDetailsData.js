// Tailored comprehensive details for all Academy courses / programs.
// Supports Admin overrides saved in course.translations[lang] or top-level course fields.

import { CATEGORY_FALLBACK_COVERS } from '../components/cards/CourseCard';

const DEFAULT_FALLBACK_IMAGE = '/images/about-main.jpg';

const COURSE_DEFAULTS_RAW = {
  'course-c1': {
    az: {
      formatLabel: 'Uşaq Psixologiyası Proqramı',
      detailedDesc:
        'Uşaq Psixologiyası proqramı 3–12 yaş dövründə olan uşaqların zehni, emosional və sosial inkişaf mərhələlərini elmi psixologiya əsasında dərindən öyrədir. Təlim müddətində yaş böhranlarının səbəbləri, bağlanma tipləri və oyun terapiyası elementləri praktiki nümunələrlə izah olunur.\n\nProqram həm valideynlər, həm də uşaqlarla işləyən pedaqoq və mütəxəssislər üçün nəzəri biliklərlə yanaşı gündəlik həyatda tətbiq edilə bilən real ünsiyyət alətləri təqdim edir.',
      methodology: 'İnkişaf Psixologiyası, Bağlanma Nəzəriyyəsi, Oyun Terapiyası Texnikaları və Keys Analizləri.',
      modules: [
        { title: 'Yaş Dövrləri və Koqnitiv İnkişaf', desc: '0–12 yaş arası uşaqlarda diqqət, yaddaş, təfəkkür və nitqin mərhələli formalaşma qanunauyğunluqları.' },
        { title: 'Emosional Ehtiyaclar və Bağlanma', desc: 'Təhlükəsiz bağlanmanın qurulması, ayrılıq təşvişi və uşağın daxili güvən hissinin dəstəklənməsi.' },
        { title: 'Yaş Böhranları və Davranış Siqnalları', desc: '3 yaş və 7 yaş böhranlarını sağlam şəkildə keçmək, inadkarlıq və qorxuların psixoloji kökləri.' },
        { title: 'Oyun və Yaradıcılıqla Psixoloji Dəstək', desc: 'Rəsm, hekayə və oyun vasitəsilə uşağın daxili dünyasını oxumaq və ifadə etməsinə şərait yaratmaq.' }
      ],
      whoFor: [
        'Uşağının emosional dünyasını daha dərindən anlamaq istəyən valideynlər',
        'Bağça müəllimləri, ibtidai sinif pedaqoqları və tərbiyəçilər',
        'Uşaq psixologiyası sahəsində praktik biliklər qazanmaq istəyən tələbələr',
        'Uşaqlarda qorxu, qısqanclıq və ya adaptasiya çətinliyi müşahidə edən ailələr'
      ],
      outcomes: [
        'Uşağın yaş xüsusiyyətlərinə uyğun düzgün gözlənti və yanaşma quracaqsınız',
        'Qəzəb tutmaları və qorxular qarşısında sakit, dəstəkləyici reaksiya verə biləcəksiniz',
        'Uşaqla güvənə əsaslanan sağlam emosional bağ formalaşdıracaqsınız',
        'Oyun əsaslı praktik məşqləri evdə və tədrisdə tətbiq edəcəksiniz'
      ]
    },
    en: {
      formatLabel: 'Child Psychology Program',
      detailedDesc:
        'The Child Psychology program explores cognitive, emotional, and social development stages for children aged 3–12 through evidence-based psychology. Participants examine developmental crises, attachment styles, and practical play-therapy tools.\n\nDesigned for both parents and educators, it bridges academic developmental frameworks with compassionate, everyday communication techniques.',
      methodology: 'Developmental Psychology, Attachment Theory, Play Therapy Elements, and Real Case Workshops.',
      modules: [
        { title: 'Developmental Stages & Cognition', desc: 'Attention, memory, language, and reasoning milestones from early childhood through pre-adolescence.' },
        { title: 'Emotional Needs & Attachment', desc: 'Building secure emotional bonds, navigating separation anxiety, and fostering inner safety.' },
        { title: 'Age Crises & Behavioral Signals', desc: 'Understanding age 3 and 7 developmental transitions, tantrums, and childhood fears.' },
        { title: 'Play-Based Psychological Support', desc: 'Reading children’s inner experiences through drawing, storytelling, and structured play.' }
      ],
      whoFor: [
        'Parents seeking deeper insight into their child’s emotional world',
        'Kindergarten and primary school teachers and caregivers',
        'Psychology students building practical child-observation skills',
        'Families addressing fears, sibling rivalry, or school readiness'
      ],
      outcomes: [
        'Set age-appropriate expectations grounded in child development science',
        'Respond calmly and constructively to tantrums and emotional overwhelm',
        'Strengthen long-term trust and emotional security with your child',
        'Apply play-based exercises at home or in educational settings'
      ]
    }
  },
  'course-c2': {
    az: {
      formatLabel: 'Yeniyetmə Psixologiyası',
      detailedDesc:
        'Yeniyetməlik insan həyatının ən həssas və dinamik keçid dövrüdür. Bu proqram 12–18 yaşlı yeniyetmələrdə baş verən neyrobioloji dəyişiklikləri, kimlik axtarışını, özünəqapanma və üsyan davranışlarının əsl səbəblərini elmi cəhətdən izah edir.\n\nTəlimdə yeniyetmə ilə qarşıdurma yaratmadan dialoq qurmaq, rəqəmsal asılılıq və sosial təzyiqlər qarşısında ona dayaq olmaq strategiyaları öyrədilir.',
      methodology: 'Neyro-inkişaf Psixologiyası, Motivasion Müsahibə, Ailə Sistem Yanaşması.',
      modules: [
        { title: 'Yeniyetmə Beyni və Kimlik Axtarışı', desc: 'Hormonal və neyrobioloji dəyişikliklərin davranışa, qərarverməyə və əhval-ruhiyyəyə təsiri.' },
        { title: 'Müstəqillik və Sağlam Sərhədlər', desc: 'Nəzarət və azadlıq arasında balans qurmaq, etimadı qoruyaraq məsuliyyət aşılamaq.' },
        { title: 'Sosial Media, Yaşıd Təzyiqi və Özünəinam', desc: 'Kiberbullinq, özünü müqayisə və qrup təzyiqi ilə mübarizədə psixoloji immunitet.' },
        { title: 'Konfliktsiz Dialoq Texnikaları', desc: 'Mübahisəyə çevrilməyən ünsiyyət, aktiv dinləmə və böhran anlarında düzgün dəstək.' }
      ],
      whoFor: [
        '11–18 yaşlı övladları olan və ünsiyyətdə çətinlik yaşayan valideynlər',
        'Yuxarı sinif müəllimləri, məktəb psixoloqları və mentorlar',
        'Yeniyetmələrlə çalışan gənc mütəxəssislər və kouçlar',
        'Yeniyetməlik böhranını anlayışla idarə etmək istəyən ailələr'
      ],
      outcomes: [
        'Yeniyetmənin qapalı və ya sərt reaksiyalarının arxasındakı ehtiyacları görəcəksiniz',
        'Gündəlik mübahisələri konstruktiv dialoqa çevirmək bacarığı qazanacaqsınız',
        'Övladınızın özünəinamını və sağlam sərhəd hissini dəstəkləyəcəksiniz',
        'Təhlükəli davranış və emosional tükənmə siqnallarını vaxtında tanıyacaqsınız'
      ]
    }
  },
  'course-c3': {
    az: {
      formatLabel: 'Valideynlik Akademiyası',
      detailedDesc:
        'Valideyn–Uşaq Münasibətləri proqramı cəza və qorxuya deyil, qarşılıqlı hörmət, ardıcıllıq və emosional təhlükəsizliyə əsaslanan müasir valideynlik modelini təqdim edir.\n\nProqramda uşaqların dinləməməsi, qaydaların pozulması, valideyn tükənmişliyi və nəsillərarası tərbiyə fərqləri kimi real ailə ssenariləri addım-addım həll olunur.',
      methodology: 'Pozitiv İntizam, Emosional Kouçinq (Gottman), Ailə Kommunikasiyası.',
      modules: [
        { title: 'Şüurlu Valideynlik və Özünütənzimləmə', desc: 'Valideynin öz emosional triggerlərini tanıması və sakit liderlik mövqeyi tutması.' },
        { title: 'Qaydalar, Sərhədlər və Pozitiv İntizam', desc: 'Qışqırmadan və cəzalandırmadan məsuliyyət hissi formalaşdıran effektiv razılaşmalar.' },
        { title: 'Emosional Kouçinq Dialoqları', desc: 'Uşağın ağlama, qorxu və qəzəb anlarını inkişaf fürsətinə çevirən 5 mərhələli dinləmə.' },
        { title: 'Nəsil Fərqləri və Ailə Harmoniysı', desc: 'Böyük nəsil və müasir yanaşma arasında ziddiyyətləri yumşaq şəkildə tənzimləmək.' }
      ],
      whoFor: [
        'Şüurlu və səbirli valideynlik vərdişləri qazanmaq istəyən ana və atalar',
        'Uşaqla ünsiyyətdə səs yüksəltmək və ya günahkarlıq hissindən yorulanlar',
        'Ailədə vahid tərbiyə prinsipi qurmaq istəyən cütlüklər',
        'Yeni valideyn olmağa hazırlaşan gənc ailələr'
      ],
      outcomes: [
        'Cəza və təzyiq olmadan qaydaları tətbiq etməyi öyrənəcəksiniz',
        'Valideynlik yorğunluğu və günahkarlıq hissini azaldacaqsınız',
        'Uşağınızın sizə güvənərək açıldığı sağlam ailə atmosferi yaradacaqsınız',
        'Evdaxili gündəlik gərginliyi əhəmiyyətli dərəcədə aşağı salacaqsınız'
      ]
    }
  },
  'course-c4': {
    az: {
      formatLabel: 'Sistemli Ailə Psixologiyası',
      detailedDesc:
        'Ailə Psixologiyası proqramı ailəni vahid canlı sistem kimi təhlil edir. Ailədaxili rolların bölüşdürülməsi, valideyn-övlad və qohumluq sərhədlərinin qorunması, eləcə də maliyyə və ya həyat dəyişikliklərindən doğan böhranların idarə edilməsi öyrədilir.\n\nBu proqram ailə institutunun sağlamlığını qorumaq istəyən cütlüklər və mütəxəssislər üçün nəzəri və praktiki baza yaradır.',
      methodology: 'Sistemli Ailə Terapiyası (Bowen & Minuchin), Rol və Sərhəd Xəritələmə.',
      modules: [
        { title: 'Ailə Bir Sistem Kimi', desc: 'Ailə dinamikası, görünməz sadiqliklər və nəsildən-nəslə ötürülən davranış modelləri.' },
        { title: 'Ailədaxili Rollar və Sağlam Sərhədlər', desc: 'Kök ailələrlə düzgün məsafə saxlamaq, cütlük ittifaqını qorumaq və rolları balanslamaq.' },
        { title: 'Ailə Böhranları və Keçid Mərhələləri', desc: 'Yeni körpə, iş yükü, maddi çətinliklər və stresin ailə sisteminə təsirinin idarəsi.' },
        { title: 'Uzunmüddətli Ailə Dəyərləri Planı', desc: 'Birgə məqsədlər, ənənələr və qarşılıqlı dəstək mədəniyyətinin qurulması.' }
      ],
      whoFor: [
        'Ailədaxili rollar və böyük ailə təsirləri ilə bağlı balans axtaranlar',
        'Ailə münasibətlərini daha şüurlu təməllər üzərində qurmaq istəyən cütlüklər',
        'Ailə konsultasiyası və psixologiya sahəsində ixtisaslaşanlar',
        'Davamlı anlaşılmazlıqları kökündən həll etmək istəyən ailə üzvləri'
      ],
      outcomes: [
        'Ailədə təkrarlanan konflikt döngülərinin əsl səbəbini görəcəksiniz',
        'Kənar müdaxilələrə qarşı sağlam və hörmətli sərhədlər qoyacaqsınız',
        'Ailədaxili məsuliyyət və ünsiyyət balansını gücləndirəcəksiniz',
        'Böhran dövrlərində parçalanma deyil, birləşmə mexanizmlərini işə salacaqsınız'
      ]
    }
  },
  'course-c5': {
    az: {
      formatLabel: 'Cütlük Terapiyası və Konsultasiya',
      detailedDesc:
        'Cütlük Münasibətləri üzrə Konsultasiya proqramı münasibətlərdə soyuqluq, güvən itkisi, səssiz incikliklər və təkrarlanan mübahisələri aradan qaldırmaq üçün elmi metodologiyalara söykənir.\n\nİştirakçılar qarşı tərəfi ittiham etmədən ehtiyaclarını ifadə etməyi, emosional yaxınlığı bərpa etməyi və münasibəti yeni yetkinlik mərhələsinə daşımağı öyrənirlər.',
      methodology: 'Gottman Cütlük Terapiyası Metodu, Emosional Fokuslu Yanaşma (EFT), Aktiv Empatiya.',
      modules: [
        { title: 'Münasibətlərdə "Dörd Atlı" və Dağıdıcı Vərdişlər', desc: 'Tənqid, müdafiə, təhqir və divar örmə mexanizmlərinin tanınması və dayandırılması.' },
        { title: 'Sevgi Xəritələri və Emosional Yaxınlıq', desc: 'Tərəfdaşın daxili dünyasını yenidən kəşf etmək və gündəlik yaxınlıq ritualları qurmaq.' },
        { title: 'Konfliktlərin Konstruktiv İdarəsi', desc: '"Mən" dili, təmir cəhdləri və mübahisədən qalib yox, birlikdə güclü çıxmaq.' },
        { title: 'Güvən Bərpası və Ortaq Gələcək', desc: 'Keçmiş incikliklərin sağaldılması, sədaqət, şəffaflıq və ortaq həyat vizyonu.' }
      ],
      whoFor: [
        'Ünsiyyət çətinliyi və ya emosional uzaqlaşma yaşayan evli və ya nişanlı cütlüklər',
        'Evlilik öncəsi sağlam təməl qurmaq istəyən partnyorlar',
        'Mübahisələri hörmət və anlaşma müstəvisinə keçirmək istəyən hər kəs',
        'Cütlüklərlə işləyən kouç və konsultantlar'
      ],
      outcomes: [
        'Mübahisə zamanı qarşılıqlı hörməti və dinləmə qabiliyyətini qoruyacaqsınız',
        'Partnyorunuzun əsl emosional ehtiyaclarını və sevgi dilini anlayacaqsınız',
        'Səssiz küskünlüklər yerinə açıq və təhlükəsiz dialoq quracaqsınız',
        'Münasibətinizdə istilik və ortaq məqsəd hissini canlandıracaqsınız'
      ]
    }
  },
  'course-c6': {
    az: {
      formatLabel: 'Dərin Özünüdərk Proqramı',
      detailedDesc:
        'Özünüdərk və Şəxsi İnkişaf kursu insanın öz avtomatik düşüncə qəliblərini, şüuraltı qorxularını və təkrarlanan həyat ssenarilərini kəşf etməsi üçün yaradılmış fundamental transformasiya proqramıdır.\n\nBurada həm dərin psixoloji təhlil, həm də gündəlik həyatda daxili resursları aktivləşdirən strukturlaşdırılmış məşqlər təqdim olunur.',
      methodology: 'Koqnitiv-Davranışçı Refleksiya, Jungiyan Arxetip Analizi, Şüurlu Gündəlik Praktikaları.',
      modules: [
        { title: 'Şüuraltı İnancların Xəritəsi', desc: 'Uşaqlıqdan və mühitdən gələn məhdudlaşdırıcı qəliblərin aşkar edilməsi.' },
        { title: 'Dəyərlər və Autentik Kimlik', desc: 'Başqalarının gözləntiləri ilə öz həqiqi istəklərimizi bir-birindən ayırmaq.' },
        { title: 'Kölgə Tərəflər və Daxili Resurslar', desc: 'Gizli potensialları, yaradıcılığı və güclü tərəfləri azad etmək.' },
        { title: 'Şəxsi İnkişaf Sisteminin Qurulması', desc: 'Davamlı özünümüşahidə və həyat keyfiyyətini yüksəldən vərdişlər arxitekturası.' }
      ],
      whoFor: [
        'Həyatında təkrarlanan ssenarilərdən çıxmaq və özünü dərindən tanımaq istəyənlər',
        'Daxili potensialını reallaşdıra bilmədiyini hiss edən fərdlər',
        'Yeni həyat mərhələsinə və ya daxili yenilənməyə hazırlaşanlar',
        'Psixoloji yetkinlik və aydın düşüncə axtarışında olan peşəkarlar'
      ],
      outcomes: [
        'Qərarlarınızı şüuraltı qorxuların yox, öz şüurlu seçiminizin idarə etdiyini görəcəksiniz',
        'Güclü tərəflərinizi və enerjinizi tükəndirən nöqtələri dəqiq biləcəksiniz',
        'Daxili sabitlik və özünə qarşı dürüstlük səviyyəniz artacaq',
        'Uzunmüddətli fərdi inkişaf yol xəritəsi hazırlayacaqsınız'
      ]
    }
  },
  'course-c7': {
    az: {
      formatLabel: 'Özünəinam Akademiyası',
      detailedDesc:
        'Özünəinam və Özünüqiymətləndirmə təlimi daxili tənqidçi səsini susdurmaq, başqalarının təsdiqindən asılılığı azaltmaq və öz dəyərinə söykənən sağlam duruş formalaşdırmaq üçün hazırlanmışdır.\n\nİştirakçılar səhv etmək qorxusu, imposter sindromu və özünü kiçiltmə vərdişlərini praktiki CBT və kouçinq alətləri ilə geridə qoyurlar.',
      methodology: 'Koqnitiv Yenidənqurma (CBT), Özünəşəfqət Praktikası, Assertiv Davranış Məşqləri.',
      modules: [
        { title: 'Daxili Tənqidçi və İmposter Sindromu', desc: 'Özünə qarşı sərt mühakimələrin psixoloji anatomiyası və neytrallaşdırılması.' },
        { title: 'Şərtsiz Özünüqəbul və Dəyər Hissi', desc: 'Xarici uğur və tərifdən asılı olmayan daxili dayaq nöqtəsinin qurulması.' },
        { title: 'Qorxu və Rədd Edilmə Qarşısında Cəsarət', desc: 'Mükəmməlliyyətçilik tələsindən çıxış və cəsarətli addımlar atma texnikası.' },
        { title: 'Assertivlik və Şəxsi Duruş', desc: 'Bədən dili, səs tonu və fikrini inamla müdafiə etmək vərdişi.' }
      ],
      whoFor: [
        'Özünü tez-tez başqaları ilə müqayisə edən və dəyərsiz hiss edənlər',
        'Fikrini deməkdən, təşəbbüs göstərməkdən və ya səhv etməkdən çəkinənlər',
        'İş və sosial mühitdə daha inamlı görünmək istəyənlər',
        'Daxili tənqidçinin səsini sakitləşdirmək istəyən hər kəs'
      ],
      outcomes: [
        'Başqalarının fikrindən aşırı asılılıq əhəmiyyətli dərəcədə azalacaq',
        'Öz nailiyyətlərinizi və dəyərinizi sağlam şəkildə qəbul edəcəksiniz',
        'Sosial və peşəkar mühitlərdə fikrinizi tərəddüdsüz ifadə edəcəksiniz',
        'Uğursuzluqları şəxsi dəyərsizlik kimi yox, təcrübə kimi qiymətləndirəcəksiniz'
      ]
    }
  },
  'course-c8': {
    az: {
      formatLabel: 'Emosional Zəka (EQ) Laboratoriyası',
      detailedDesc:
        'Emosiyaların İdarə Olunması proqramı duyğuları boğmaq deyil, onları düzgün oxumaq, məlumat mənbəyi kimi istifadə etmək və impulsiv reaksiyalar əvəzinə şüurlu cavablar vermək bacarığını formalaşdırır.\n\nTəlimdə qəzəb, inciklik, qorxu və təşvişin neyrobioloji mexanizmləri və 90 saniyəlik emosional tənzimləmə texnikaları tətbiq edilir.',
      methodology: 'Emosional Zəka (Goleman) Modeli, Somatik Tənzimləmə, Ekspressiv Fərqindəlik.',
      modules: [
        { title: 'Emosiyaların Neyrobiologiyası', desc: 'Amiqdala reaksiyaları, duyğu lüğətinin genişləndirilməsi və bədən siqnalları.' },
        { title: 'Qəzəb və Güclü Duyğuların İdarəsi', desc: 'Partlayış və ya içinə atma döngüsünü qıran təcili sakitləşmə protokolları.' },
        { title: 'Emosional Çeviklik və Empatiya', desc: 'Öz hisslərini idarə edərkən qarşı tərəfin emosional vəziyyətini anlamaq.' },
        { title: 'Gündəlik EQ Vərdişləri', desc: 'Çətin söhbətlərdə və təzyiq altında emosional yetkinliyi qorumaq.' }
      ],
      whoFor: [
        'Qəzəb, ani əsəbilik və ya emosional dalğalanmalar yaşayan fərdlər',
        'Duyğularını ifadə etməkdə çətinlik çəkən və ya həddindən artıq həssas olanlar',
        'Liderlik və komanda idarəetməsində EQ bacarıqlarını artırmaq istəyənlər',
        'Münasibətlərdə emosional balansı qorumaq istəyən hər kəs'
      ],
      outcomes: [
        'İmpulsiv söz və hərəkətlərin qarşısını vaxtında ala biləcəksiniz',
        'Hər bir güclü duyğunun arxasındakı əsl ehtiyacı dəqiq anlayacaqsınız',
        'Stress anlarında belə soyuqqanlı və aydın qərar verməyi bacaracaqsınız',
        'Emosional tükənmənin qarşısını alan özünübərpa alətləri əldə edəcəksiniz'
      ]
    }
  },
  'course-c9': {
    az: {
      formatLabel: 'Stress və Böhran İdarəetməsi',
      detailedDesc:
        'Stress və Narahatlıqla Mübarizə proqramı xroniki gərginlik, panik əlamətləri, yuxusuzluq və daimi təşviş düşüncələrindən azad olmaq üçün bədən və zehni əhatə edən kompleks proqramdır.\n\nProqramda həm sinir sistemini sakitləşdirən somatik nəfəs texnikaları, həm də narahat düşüncə döngülərini sındıran koqnitiv alətlər öyrədilir.',
      methodology: 'Polivaqal Sinir Sistemi Yanaşması, MBSR, Koqnitiv Təşviş İdarəetməsi.',
      modules: [
        { title: 'Xroniki Stress və Sinir Sisteminin Reaksiyası', desc: 'Mübarizə-qaçış-donma rejimlərini tanımaq və kortizol yükünü azaltmaq.' },
        { title: 'Panik və Kəskin Təşvişə Təcili Yardım', desc: 'Somatik torpaqlanma (grounding), vaqus sinirinin stimulyasiyası və tənəffüs.' },
        { title: 'Narahat Düşüncələrlə Koqnitiv İş', desc: 'Fəlakətləşdirmə düşüncələrini yoxlamaq və zehni sakitləşdirmək.' },
        { title: 'Davamlı Psixoloji İmmunitet', desc: 'Yuxu gigiyenası, enerji idarəetməsi və iş-həyat balansının bərpası.' }
      ],
      whoFor: [
        'Daimi gərginlik, yorğunluq və "beynin susmaması" halından əziyyət çəkənlər',
        'Təşviş və ya panik əlamətləri ilə təbii yollarla mübarizə aparmaq istəyənlər',
        'Yüksək təzyiqli iş mühitində çalışan rəhbərlər və mütəxəssislər',
        'Daxili sakitlik və keyfiyyətli yuxu rejimini bərpa etmək istəyənlər'
      ],
      outcomes: [
        'Gərginlik pik həddə çatdıqda bədəninizi 3–5 dəqiqədə sakitləşdirə biləcəksiniz',
        'Narahat düşüncələrin həyatınızı idarə etməsinin qarşısını alacaqsınız',
        'Enerji səviyyəniz, diqqətiniz və yuxu keyfiyyətiniz yaxşılaşacaq',
        'Stressli vəziyyətlərə qarşı dayanıqlı daxili balans qazanacaqsınız'
      ]
    }
  },
  'course-c10': {
    az: {
      formatLabel: 'Ünsiyyət və Sosial Bacarıqlar',
      detailedDesc:
        'Ünsiyyət və Sosial Bacarıqlar təlimi fikirləri aydın və cəlbedici ifadə etməyi, aktiv dinləməni, sosial narahatlığı aşmağı və istənilən mühitdə özünü rahat hiss etməyi öyrədir.\n\nPraktik rol oyunları və real dialoq ssenariləri üzərindən empatiya, bədən dili və qarşılıqlı hörmətə əsaslanan ünsiyyət mədəniyyəti formalaşdırılır.',
      methodology: 'Zorakılıqsız Ünsiyyət (NVC), Aktiv Dinləmə, Sosial Bacarıq Təlimi.',
      modules: [
        { title: 'Zorakılıqsız və Aydın Ünsiyyət', desc: 'Müşahidə, hiss, ehtiyac və xahişin dörd addımlı düzgün ifadə modeli.' },
        { title: 'Aktiv Dinləmə və Empatik Reaksiya', desc: 'Qarşı tərəfi sözünü kəsmədən anlamaq və dərin güvən körpüsü qurmaq.' },
        { title: 'Sosial Narahatlıqdan Azadlıq', desc: 'Yeni tanışlıqlar, ictimai çıxış və qrup mühitlərində rahatlıq texnikaları.' },
        { title: 'Şəxsi Sərhədlər və Konstruktiv Etiraz', desc: 'Münasibətləri pozmadan öz fikrini və sərhədlərini qoruma sənəti.' }
      ],
      whoFor: [
        'Sosial mühitlərdə utancaqlıq və ya fikir ifadə etmə çətinliyi yaşayanlar',
        'İş yerində komanda və müştərilərlə ünsiyyətini gücləndirmək istəyənlər',
        'Tez-tez yanlış anlaşıldığını hiss edən fərdlər',
        'Liderlik və təqdimat bacarıqlarını inkişaf etdirmək istəyənlər'
      ],
      outcomes: [
        'Düşüncələrinizi qısa, aydın və qarşı tərəfdə müdafiə yaratmadan ifadə edəcəksiniz',
        'Sosial mühitlərdə sıxılma və tərəddüd əhəmiyyətli dərəcədə azalacaq',
        'İnsanlarla daha dərin və səmimi əlaqələr qurmaq asanlaşacaq',
        'Çətin və həssas mövzuları diplomatiya ilə müzakirə edə biləcəksiniz'
      ]
    }
  },
  'course-c11': {
    az: {
      formatLabel: 'Məktəb Psixologiyası və Adaptasiya',
      detailedDesc:
        'Məktəbə Adaptasiya və Məktəb Problemləri kursu uşaqlarda məktəb qorxusu, diqqət dağınıqlığı, oxu-yazı həvəssizliyi, yaşıdlarla çətinlik və imtahan həyəcanını aradan qaldırmaq üçün yaradılmışdır.\n\nProqram valideyn və müəllim əməkdaşlığını gücləndirərək uşağın öyrənməyə qarşı daxili marağını təbii şəkildə oyadır.',
      methodology: 'Pedaqoji Psixologiya, Diqqət və İcraedici Funksiya Məşqləri, İmtahan Təşvişi Terapiyası.',
      modules: [
        { title: 'Məktəbə Hazırlıq və Adaptasiya Dövrü', desc: 'Birinci sinif və məktəb dəyişikliyi zamanı uşağın emosional uyğunlaşması.' },
        { title: 'Diqqət Dağınıqlığı və Ev Tapşırığı Stressi', desc: 'Gündəlik dərs rejimi, mübahisəsiz çalışma strategiyaları və diqqət oyunları.' },
        { title: 'Akademik Motivasiya və Öyrənmə Stili', desc: 'Təzyiq və mükafat asılılığı olmadan daxili öyrənmə marağını oyatmaq.' },
        { title: 'İmtahan Həyəcanı və Bullinq Qarşısında Müdafiə', desc: 'Məktəbdə sosial çətinliklər və qiymətləndirmə qorxusu ilə psixoloji iş.' }
      ],
      whoFor: [
        'Məktəbəqədər və məktəbyaşlı uşağı olan valideynlər',
        'Ev tapşırığı və dərs motivasiyası mövzusunda çətinlik çəkən ailələr',
        'İbtidai və orta məktəb müəllimləri, məktəb psixoloqları',
        'İmtahan dövründə yüksək həyəcan yaşayan şagirdlərin yaxınları'
      ],
      outcomes: [
        'Dərs saatlarını valideyn–uşaq mübahisəsinə çevirmədən idarə edəcəksiniz',
        'Uşağınızın fərdi öyrənmə tərzini və diqqət ritmini tanıyacaqsınız',
        'Məktəb və imtahan qorxusunu azaltmaq üçün praktik alətlər tətbiq edəcəksiniz',
        'Uşaqda müstəqil öyrənmə və məsuliyyət hissi güclənəcək'
      ]
    }
  },
  'course-c12': {
    az: {
      formatLabel: 'Valideyn Konsultasiya Bələdçisi',
      detailedDesc:
        'Davranış Çətinlikləri ilə Bağlı Valideyn Konsultasiyası proqramı uşaqlarda aqressiya, dişləmə-vurmaq, hiperaktivlik, aşırı inadkarlıq və emosional partlayışların arxasındakı nevroloji və psixoloji səbəbləri izah edir.\n\nMəqsəd uşağı "çətin uşaq" kimi damğalamaq deyil, onun davranış dilini tərcümə edib sistemli dəstək planı qurmaqdır.',
      methodology: 'Davranış Analizi (ABC Modeli), Sensor İnteqrasiya Əsasları, Valideyn Kouçinqi.',
      modules: [
        { title: 'Davranışın Altındakı Gizli Mesaj', desc: 'Hər bir çətin davranışın funksiyasını (diqqət, qaçınma, sensor ehtiyac) anlamaq.' },
        { title: 'Aqressiya və Emosional Partlayışların İdarəsi', desc: 'Kriz anında təhlükəsiz müdaxilə və sakitləşdikdən sonra davranış öyrətimi.' },
        { title: 'Hiperaktivlik və İmpulsivliklə İş', desc: 'Diqqəti yönləndirmə, struktur yaratma və gündəlik ritm texnikaları.' },
        { title: 'Mütəxəssis və Ev Dəstək Planı', desc: 'Nə vaxt psixoloq/neyropsixoloq dəstəyi lazım olduğunu ayırd etmək.' }
      ],
      whoFor: [
        'Uşağında aqressiya, inadkarlıq və ya tənzimlənməyən davranış görən valideynlər',
        'Hiperaktivlik və impulsivliklə qarşılaşan müəllim və tərbiyəçilər',
        'Uşaq davranışının korreksiyası üzrə elmi bələdçi axtaran ailələr',
        'Səbir və ardıcıllığı qorumaqda dəstək istəyən valideynlər'
      ],
      outcomes: [
        'Çətin davranışların triggerlərini əvvəlcədən görüb qarşısını ala biləcəksiniz',
        'Aqressiv reaksiyalara sakit, lakin qətiyyətli sərhəd qoymağı öyrənəcəksiniz',
        'Evdə uşağın sinir sistemini sakitləşdirən aydın qaydalar və struktur quracaqsınız',
        'Uşağın özünü ifadə etməsi üçün daha sağlam alternativ davranışlar formalaşdıracaqsınız'
      ]
    }
  },
  'course-c13': {
    az: {
      formatLabel: 'Ailə Keçid və Adaptasiya Dəstəyi',
      detailedDesc:
        'Boşanma və Ailədaxili Dəyişikliklərə Uyğunlaşma proqramı ayrılıq, ailə strukturunun dəyişməsi və ya yeni həyat düzəni dövründə həm böyüklərin, həm də uşaqların psixoloji sağlamlığını qorumaq üçün yaradılıb.\n\nBu həssas mərhələdə uşaqları böyüklər arasındakı konfliktlərdən uzaq tutmaq, həqiqəti yaşa uyğun izah etmək və emosional sabitliyi yenidən qurmaq əsas fokusdur.',
      methodology: 'Travmaya Həssas Ailə Dəstəyi, Birgə Valideynlik (Co-Parenting) Protokolu.',
      modules: [
        { title: 'Ayrılıq Prosesində Psixoloji Sabitlik', desc: 'Şok, qəzəb və günahkarlıq hisslərini sağlam şəkildə işləyib qəbul etmək.' },
        { title: 'Uşaqlarla Düzgün Söhbət Sənəti', desc: 'Ayrılığı uşağın yaşına uyğun, günah hissi yaratmadan izah etmək üsulları.' },
        { title: 'Konfliktsiz Birgə Valideynlik', desc: 'Keçmiş partnyorla uşaqların xeyrinə hörmətli və stabil kommunikasiya çərçivəsi.' },
        { title: 'Yeni Həyat Mərhələsinin İnşası', desc: 'Ailə rituallarının yenilənməsi və uşağın təhlükəsizlik hissinin bərpası.' }
      ],
      whoFor: [
        'Boşanma ərəfəsində və ya sonrasında olan valideynlər və fərdlər',
        'Ailə dəyişikliyi zamanı uşaqlarının travma almamasını istəyən ana və atalar',
        'Yenidən qurulan və ya tək valideynli ailələrdə balans axtaranlar',
        'Ailə və uşaq dəstək mütəxəssisləri'
      ],
      outcomes: [
        'Ayrılıq xəbərini və prosesini uşağa minimal zərərlə yaşada biləcəksiniz',
        'Öz daxili sabitliyinizi qoruyaraq yeni həyat nizamı quracaqsınız',
        'Uşaqda özünü günahlandırma və tərk edilmə qorxusunun qarşısını alacaqsınız',
        'Sağlam "co-parenting" sərhədləri formalaşdıracaqsınız'
      ]
    }
  },
  'course-c14': {
    az: {
      formatLabel: 'Yas və Böhran Psixologiyası',
      detailedDesc:
        'İtki və Yas Dövründə Psixoloji Dəstək proqramı yaxın insanın itkisi, ağır ayrılıq və ya həyatın əsaslı dəyişməsi ilə üzləşmiş insanlar üçün şəfqətli və peşəkar psixoloji bələdçidir.\n\nYasın təbii mərhələləri zorlanmadan, donmuş kədəri buraxaraq itki ilə birgə həyata yeni məna qatmağın yolları dərin anlayışla təqdim olunur.',
      methodology: 'Yas Terapiyası Mərhələləri (Worden & Kübler-Ross), Şəfqət Fokuslu Dəstək.',
      modules: [
        { title: 'Yasın Təbii Mərhələləri və Kədər Anatomiyası', desc: 'İnkar, qəzəb, bazarlıq, kədər və qəbul proseslərinin fərdi gedişatı.' },
        { title: 'Donmuş Emosiyalar və Günahkarlıq', desc: 'Deyilməmiş sözlər, "kaş ki" düşüncələri və daxili yükdən azad olma.' },
        { title: 'Yaxınlarına Yasda Necə Dəstək Olmalı?', desc: 'Zərər verən təsəllilər əvəzinə həqiqi, şəfqətli varlıq göstərmək.' },
        { title: 'Xatirəni Qoruyaraq Həyata Qayıdış', desc: 'İtkini həyat hekayəsinə inteqrasiya etmək və yenidən güc toplamaq.' }
      ],
      whoFor: [
        'Yaxın itkisi və ya ağır həyat dəyişikliyi yaşayan fərdlər',
        'Kədər içində olan doğmalarına düzgün dəstək vermək istəyənlər',
        'Uzun müddətdir ağrı və ya emosional donuqluq hiss edənlər',
        'Böhran dəstəyi sahəsində çalışan psixoloq və sosial işçilər'
      ],
      outcomes: [
        'Yas prosesinin normal və fərdi ritmini təzyiqsiz yaşaya biləcəksiniz',
        'Günahkarlıq və əlavə emosional yükləri yüngülləşdirəcəksiniz',
        'Acı çəkən yaxınlarınıza doğru və həssas dəstək göstərəcəksiniz',
        'Həyata qarşı daxili mənanı və gündəlik gücü tədricən bərpa edəcəksiniz'
      ]
    }
  },
  'course-c15': {
    az: {
      formatLabel: 'Karyera və Peşəyönümü Akademiyası',
      detailedDesc:
        'Karyera Seçimi və Peşəyönümü proqramı öz güclü tərəflərini, təbii istedadlarını və iş dəyərlərini müəyyənləşdirərək şüurlu peşə seçimi etmək və ya karyera dəyişikliyi həyata keçirmək istəyənlər üçündür.\n\nProqram beynəlxalq psixometrik peşə meyli testlərini (Holland RIASEC, Strengths) müasir əmək bazarı reallıqları ilə birləşdirir.',
      methodology: 'Karyera Kouçinqi, Holland (RIASEC) Tipologiyası, Şəxsi Brend və Roadmap Planlama.',
      modules: [
        { title: 'İstedad, Dəyər və Maraq Auditi', desc: 'Hansı fəaliyyət növlərində enerjinizin artdığını və təbii qabiliyyətlərinizi kəşf.' },
        { title: 'Peşəyönümü Testləri və Bazar Analizi', desc: 'Mövcud bacarıqların gələcəyin perspektivli sahələri ilə uzlaşdırılması.' },
        { title: 'Karyera Dəyişikliyi Qorxusunu Aşmaq', desc: 'Sıfırdan başlamaq və ya sahə dəyişərkən riskləri idarə etmək.' },
        { title: '12 Aylıq Peşəkar İnkişaf Planı', desc: 'Öyrənmə hədəfləri, şəbəkələşmə və real fəaliyyət addımlarının yazılması.' }
      ],
      whoFor: [
        'İxtisas seçimi qarşısında olan gənclər və tələbələr',
        'Hazırkı işindən məmnun olmayan və yeni istiqamət axtaran mütəxəssislər',
        'Uzun fasilədən sonra əmək bazarına qayıtmaq istəyən fərdlər',
        'Övladının peşə seçiminə təzyiqsiz dəstək olmaq istəyən valideynlər'
      ],
      outcomes: [
        'Öz xarakterinizə və bacarıqlarınıza uyğun top 3 peşə istiqamətini dəqiqləşdirəcəksiniz',
        'Karyera qərarsızlığı və tükənmişlik hissini aydın plana çevirəcəksiniz',
        'Növbəti təhsil, təcrübə və iş müraciəti addımlarınız dəqiq olacaq',
        'Dəyişən əmək bazarında öz rəqabət üstünlüyünüzü görəcəksiniz'
      ]
    }
  },
  'course-c16': {
    az: {
      formatLabel: 'Münasibətlər Psixologiyası',
      detailedDesc:
        'Şəxsiyyətlərarası Münasibətlər proqramı ailədə, dostluqda və iş mühitində qarşılıqlı etimad, sağlam psixoloji məsafə və manipulyasiyadan azad əlaqələr qurmaq sənətini öyrədir.\n\nTəlimdə toksik ünsiyyət oyunları, gizli günahlandırma, emosional şantaj və qurban-xilaskar-təcavüzkar üçbucağından çıxış yolları təhlil edilir.',
      methodology: 'Tranzakt Analiz (Eric Berne), Karpman Üçbucağı Həlli, Şəxsi Sərhəd Arxitekturası.',
      modules: [
        { title: 'Psixoloji Oyunlar və Rollardan Çıxış', desc: 'Qurban, Xilaskar və Təcavüzkar rollarını tanıyıb yetkin mövqeyə keçid.' },
        { title: 'Manipulyasiyaların Tanınması və Müdafiə', desc: 'Emosional şantaj, günahkarlıq hissi yükləmə və qazlaytinqə qarşı aydın sərhədlər.' },
        { title: 'Güvən, Sədaqət və Sağlam Asılılıq', desc: 'Sağlam yaxınlıq ilə asılı münasibət arasındakı fərqlər.' },
        { title: 'Harmonik Sosial Ekosistem', desc: 'Həyatınızdakı münasibətləri sağlamlaşdırmaq və enerji balansını qorumaq.' }
      ],
      whoFor: [
        'Münasibətlərdə tez-tez istifadə edildiyini və ya yorulduğunu hiss edənlər',
        '"Yox" deyə bilmədiyi üçün əlavə yüklər götürən fərdlər',
        'İş və şəxsi həyatında daha sağlam, hörmətli əlaqələr qurmaq istəyənlər',
        'İnsan münasibətlərinin psixoloji dinamikasına maraq göstərən hər kəs'
      ],
      outcomes: [
        'Manipulyasiya cəhdlərini dərhal görəcək və sakit şəkildə zərərsizləşdirəcəksiniz',
        'Günahkarlıq hiss etmədən öz sərhədlərinizi qorumağı öyrənəcəksiniz',
        'Sağlam və qarşılıqlı hörmətə əsaslanan əlaqələr quracaqsınız',
        'Münasibətlərdən aldığınız enerji və məmnuniyyət hissi artacaq'
      ]
    }
  },
  'course-c17': {
    az: {
      formatLabel: 'Adaptasiya və Psixoloji Elastiklik',
      detailedDesc:
        'Həyat Dəyişikliklərinə Uyğunlaşma kursu köç, iş dəyişikliyi, yaş keçidləri və ya gözlənilməz böhranlar qarşısında psixoloji elastikliyi (resilience) artırmaq üçün hazırlanmışdır.\n\nProqram qeyri-müəyyənlik qorxusunu azaltmağa, köhnə nizamla sağollaşıb yeni mühitdə sürətlə dayaq nöqtələri tapmağa kömək edir.',
      methodology: 'Psixoloji Elastiklik (Resilience), Qəbul və Öhdəlik Terapiyası (ACT), Keçid İdarəetməsi.',
      modules: [
        { title: 'Dəyişiklik Qarşısında Zehnin Müqaviməti', desc: 'Niyə beyin tanış olan acını belə naməlum yenilikdən üstün tutur?' },
        { title: 'Qeyri-müəyyənlikdə Daxili Sabitlik', desc: 'Nəzarət edə bildiyimiz və bilmədiyimiz sahələrin ayrılması (ACT yanaşması).' },
        { title: 'Köç və Yeni Mühit Adaptasiyası', desc: 'Mədəni şok, tənhalıq hissi və yeni sosial dayaqların yaradılması.' },
        { title: 'Böhrandan Güclənərək Çıxış', desc: 'Travma sonrası inkişaf və dəyişikliyi fürsətə çevirmək.' }
      ],
      whoFor: [
        'Ölkə, şəhər, iş və ya ailə vəziyyəti dəyişən fərdlər',
        'Qeyri-müəyyənlikdən güclü təşviş və qərarsızlıq yaşayanlar',
        '30, 40 və ya 50 yaş keçid dövründə özünü yenidən kəşf etmək istəyənlər',
        'Həyatın sürətli axınına çevik uyğunlaşmaq istəyən peşəkarlar'
      ],
      outcomes: [
        'Böyük dəyişikliklər qarşısında panik əvəzinə mərhələli fəaliyyət planı quracaqsınız',
        'Yeni mühitə və şəraitə daha sürətli emosional adaptasiya olacaqsınız',
        'İtirilmiş komfort zonasından asılılığı azaldacaqsınız',
        'Psixoloji elastikliyiniz və çətinliklərə dözümlülüyünüz artacaq'
      ]
    }
  },
  'course-c18': {
    az: {
      formatLabel: 'Motivasiya və Məqsəd Kouçinqi',
      detailedDesc:
        'Motivasiya və Məqsədlərin Müəyyənləşdirilməsi kursu təxirəsalma (prokrastinasiya) vərdişini kökündən həll etmək, motivasiya dalğalanmalarından çıxıb davamlı hərəkət sistemi qurmaq üçün nəzərdə tutulub.\n\nBurada hədəflərin dəyərlərlə uyğunlaşdırılması, dopamin tənzimlənməsi və kiçik, amma qaçılmaz addımlar strategiyası tətbiq edilir.',
      methodology: 'ICF Kouçinq Alətləri, Davranış Dizaynı (Tiny Habits), Dopamin və Fokus İdarəetməsi.',
      modules: [
        { title: 'Prokrastinasiyanın Gizli Psixologiyası', desc: 'Təxirəsalmanın tənbəllik deyil, emosional qaçınma və mükəmməlliyyətçiliklə əlaqəsi.' },
        { title: 'Həqiqi Dəyərlərə Söykənən Hədəflər', desc: 'İnsanların 80%-nin niyə özünün olmayan məqsədlər uğrunda yorulduğu.' },
        { title: 'Davamlı Hərəkət və Vərdiş Arxitekturası', desc: 'Motivasiyanı gözləmədən hərəkətə keçməyi təmin edən mikro-addımlar.' },
        { title: 'Fokus, Enerji və İcra Hesabatlılığı', desc: 'Dağınıq diqqəti toplamaq və 90 günlük real nəticə sprinti qurmaq.' }
      ],
      whoFor: [
        'Böyük planlar qurub başlamaqda və ya davam etməkdə çətinlik çəkənlər',
        'Daimi motivasiya itkisi və "sonraya saxlamaq" vərdişi yaşayanlar',
        'Fərdi layihələrini, təhsilini və ya karyerasını sürətləndirmək istəyənlər',
        'Effektiv vaxt və enerji idarəetməsi axtarışında olan mütəxəssislər'
      ],
      outcomes: [
        'Təxirəsalmanın emosional səbəblərini görüb onu dərhal aşa biləcəksiniz',
        'Özünüzə həqiqətən ilham verən aydın və ölçülə bilən məqsədlər qoyacaqsınız',
        'Həvəs azaldığı günlərdə belə işləyən davamlı vərdiş sistemi quracaqsınız',
        'Sözügedən layihələri yarımçıq qoymadan tamamlamaq bacarığı qazanacaqsınız'
      ]
    }
  },
  'course-1': {
    az: {
      formatLabel: 'Flagman Sertifikatlı Proqram',
      detailedDesc:
        'Özünü Tanıma və Şüur Mühəndisliyi Monodoxia Akademiyasının 12 həftəlik flagman proqramıdır. Dr. Leyla Əliyevanın rəhbərliyi ilə şüuraltı inanc sistemlərinin neyro-koqnitiv arxitekturası təhlil edilir və köklü zehni transformasiya aparılır.\n\nHər həftə nəzəri mühazirələr, canlı sual-cavab sessiyaları və dərin praktiki şüur məşqləri ilə iştirakçılar öz daxili ssenarilərini yenidən yazırlar.',
      methodology: 'Neyro-Koqnitiv Şüur Mühəndisliyi, Dərin Psixodinamik Analiz, ICF Kouçinq.',
      modules: [
        { title: 'Şüuraltı Proqramların Arxitekturası', desc: 'Avtomatik reaksiyaların, gizli qorxuların və köhnə müdafiə mexanizmlərinin dekodlaşdırılması.' },
        { title: 'Koqnitiv Yenidən Proqramlaşdırma', desc: 'Məhdudlaşdırıcı inancların yerinə güclü və əsaslandırılmış düşüncə modellərinin qurulması.' },
        { title: 'Qorxu, Travma İzi və Azadlıq', desc: 'Keçmiş emosional yüklərin neytrallaşdırılması və indiki anda güc qazanmaq.' },
        { title: 'Ali Mənliklə Sinxronlaşma və Sertifikatlaşma', desc: 'Davamlı daxili tarazlıq, şüurlu liderlik və yekun layihə müdafiəsi.' }
      ],
      whoFor: [
        'Həyatında əsaslı və sertifikatlı zehni transformasiya istəyənlər',
        'Psixologiya və kouçinq sahəsində dərin sistemli bilik axtaran mütəxəssislər',
        'İçindəki potensialı bloklayan görünməz maneələri aradan qaldırmaq istəyənlər',
        'Elmi və mənəvi dərinliyi bir arada yaşamaq istəyən iştirakçılar'
      ],
      outcomes: [
        '12 həftə ərzində şəxsi inanc sisteminizi tam analiz edib yeniləyəcəksiniz',
        'Qorxu və tərəddüdlər yerinə aydın, güvənli daxili duruş qazanacaqsınız',
        'Akademik sertifikat və real həyat praktiki alətlər çantası əldə edəcəksiniz',
        'Özünüidarə və şüurlu seçim bacarığınız yeni səviyyəyə qalxacaq'
      ]
    }
  },
  'course-2': {
    az: {
      formatLabel: '8 Həftəlik Transformativ Proqram',
      detailedDesc:
        'Emosional İntellekt və Daxili Azadlıq proqramı ICF MCC kouç Fərid Məmmədov tərəfindən hazırlanmış 8 həftəlik intensiv təlimdir. Emosiyaların nevroloji kökündən başlayaraq qəzəb və narahatlığın yaradıcı enerjiyə çevrilməsinə qədər bütün mərhələləri əhatə edir.\n\nLiderlər, sahibkarlar və münasibətlərində emosional ustalıq qazanmaq istəyənlər üçün xüsusi dizayn edilmişdir.',
      methodology: 'ICF Master Kouçinq, EQ-i 2.0 Liderlik Çərçivəsi, Neyrobioloji Tənzimləmə.',
      modules: [
        { title: 'Duyğuların Neyrobioloji Təməli', desc: 'Beyində emosional siqnalların yaranması və şüurlu müdaxilə pəncərəsi.' },
        { title: 'Aqressiya və Narahatlığın Transformasiyası', desc: 'Dağıdıcı emosional enerjini fokuslanmış hərəkət və yaradıcılığa yönləndirmək.' },
        { title: 'Yüksək EQ Liderlik və Təsir Gücü', desc: 'İnsanları qorxu ilə deyil, emosional təhlükəsizlik və ilhamla idarə etmək.' },
        { title: 'Daxili Azadlıq Praktikumu', desc: 'Xarici stimullardan asılı olmayan sakit və güclü emosional mərkəz.' }
      ],
      whoFor: [
        'Komanda rəhbərləri, menecerlər və sahibkarlar',
        'Təzyiq altında soyuqqanlılıq və yüksək EQ liderlik qazanmaq istəyənlər',
        'Emosional reaksiyalarının münasibətlərə və karyeraya təsirini dəyişmək istəyənlər',
        'İnteraktiv kouçinq mühitində inkişaf etmək istəyən hər kəs'
      ],
      outcomes: [
        'Gərgin danışıqlarda və böhranlarda emosional mərkəzinizi qoruyacaqsınız',
        'Aqressiya və ya qərarsızlıq əvəzinə konstruktiv enerji istifadə edəcəksiniz',
        'Ətrafınızdakı insanların motivasiya və duyğularını incəliklə oxuyacaqsınız',
        '24 praktiki dərs boyunca formalaşmış dayanıqlı EQ vərdişləri qazanacaqsınız'
      ]
    }
  },
  'course-3': {
    az: {
      formatLabel: '6 Həftəlik Münasibət İntensivi',
      detailedDesc:
        'Münasibətlərdə Sağlam Sərhədlər proqramı Nərgiz Qasımova ilə 6 həftəlik praktiki təlimdir. "Yox" deməkdə çətinlik çəkənlər, emosional asılılıq döngüsündə qalanlar və ya toksik dinamikalardan azad olmaq istəyənlər üçün yaradılıb.\n\nTəlim somatik bədən hissləri ilə psixoloji sərhəd texnikalarını birləşdirərək autentik yaxınlıq yaratmağa kömək edir.',
      methodology: 'Somatik Sərhəd İşi, Asılılıqdan Azadlıq Modeli, Real Dialoq Ssenariləri.',
      modules: [
        { title: 'Sərhədlər Harada Pozulur?', desc: 'Sərhəd növləri (fiziki, emosional, zaman, maliyyə) və erkən pozuntu siqnalları.' },
        { title: '"Yox" Demək Sənəti', desc: 'Aqressivləşmədən və üzr istəmədən qətiyyətli, nəzakətli "Yox" cümlələri.' },
        { title: 'Zəhərli Dinamikalar və Emosional Asılılıq', desc: 'Asılılıq bağlarını ayıran və daxili bütövlüyü bərpa edən məşqlər.' },
        { title: 'Autentik Yaxınlıq Yaratmaq', desc: 'Sərhədlər divar deyil — sağlam yaxınlığın təməli kimi.' }
      ],
      whoFor: [
        'Başqalarını incitməmək üçün daim özündən güzəştə gedənlər',
        'Sevgi və ya dostluqda emosional asılılıq yaşayanlar',
        'Ailə və iş sərhədlərini sağlamlaşdırmaq istəyən qadınlar və kişilər',
        'Somatik və emosional özünüqoruma öyrənmək istəyənlər'
      ],
      outcomes: [
        'Vicdan əzabı çəkmədən sərhədlərinizi aydın şəkildə bildirəcəksiniz',
        'Bədəninizdəki gərginlik və "hə" demək məcburiyyətindən azad olacaqsınız',
        'Zəhərli davranışları erkən mərhələdə tanıyıb məsafə saxlayacaqsınız',
        'Maskasız, səmimi və təhlükəsiz yaxınlıqlar qura biləcəksiniz'
      ]
    }
  },
  'course-4': {
    az: {
      formatLabel: '4 Həftəlik Somatik Praktikum',
      detailedDesc:
        'Mindfulness və Dərin Fərqindəlik 4 həftəlik (16 dərs) gündəlik praktikumdur. Dr. Leyla Əliyeva ilə stressin neyrobioloji idarəsi, somatik bədən praktikaları və zehni sükunət laboratoriyası bir araya gətirilir.\n\nTəlim uzun nəzəriyyələr əvəzinə gündə 15–20 dəqiqə tətbiq olunan elmi sübutlu meditasiya və bədən fərqindəliyi protokollarından ibarətdir.',
      methodology: 'MBSR (Mindfulness-Based Stress Reduction), Somatik Bədən Skanlaması, Nəfəs Neyrologiyası.',
      modules: [
        { title: 'Diqqət Çapası və Nəfəs Neyrologiyası', desc: 'Zehnin dağılmasını dayandıran elmi tənəffüs və diqqət fokuslama məşqləri.' },
        { title: 'Somatik Bədən Fərqindəliyi', desc: 'Bədəndə yığılan stress düyünlərinin yumşaldılması və duyğuların bədəndə izlənilməsi.' },
        { title: 'Düşüncələri Kənardan İzləmək', desc: 'Düşüncələrlə eyniləşmədən onları buludlar kimi müşahidə etmək texnikası.' },
        { title: 'Gündəlik Sükunət Laboratoriyası', desc: 'Gündəlik həyatın içində (işdə, yolda, evdə) mindfulness vərdişinin qurulması.' }
      ],
      whoFor: [
        'Zehni səs-küyü azaltmaq və daxili sükunət tapmaq istəyənlər',
        'Stress, yorğunluq və fokus itkisi ilə üzləşən hər kəs',
        'Düzgün və elmi əsaslı meditasiya vərdişi qazanmaq istəyən yeni başlayanlar',
        'Bədən–zehin əlaqəsini gücləndirmək istəyən peşəkarlar'
      ],
      outcomes: [
        'Gündə cəmi 15 dəqiqəlik praktika ilə sinir sisteminizi sakitləşdirəcəksiniz',
        'Zehni dağınıqlıq azalacaq, diqqət və aydınlıq səviyyəniz yüksələcək',
        'Stressli anlara avtomatik reaksiya vermək əvəzinə şüurlu fasilə verə biləcəksiniz',
        '4 həftənin sonunda öz fərdi gündəlik mindfulness rituallarınıza sahib olacaqsınız'
      ]
    }
  }
};

// Generic smart defaults based on course category / title so newly added or EN/TR/RU views always look rich
const CATEGORY_DEFAULTS = {
  'child-psychology': {
    az: {
      formatLabel: 'Uşaq və Yeniyetmə Psixologiyası',
      methodology: 'İnkişaf Psixologiyası, Bağlanma Nəzəriyyəsi və Praktik Keys Analizi.',
      whoFor: ['Valideynlər və ailə üzvləri', 'Müəllimlər və pedaqoqlar', 'Uşaqlarla işləyən mütəxəssislər'],
      outcomes: ['Yaş dövrlərinə uyğun düzgün yanaşma', 'Güvənə əsaslanan valideyn–uşaq bağı', 'Davranış siqnallarını anlamaq']
    },
    en: {
      formatLabel: 'Child & Adolescent Psychology',
      methodology: 'Developmental Psychology, Attachment Theory & Case Studies.',
      whoFor: ['Parents and caregivers', 'Teachers and educators', 'Child development specialists'],
      outcomes: ['Age-appropriate communication strategies', 'Stronger parent-child emotional trust', 'Confidence in handling behavioral signals']
    },
    tr: {
      formatLabel: 'Çocuk ve Ergen Psikolojisi',
      methodology: 'Gelişim Psikolojisi, Bağlanma Kuramı ve Vaka Analizleri.',
      whoFor: ['Ebeveynler ve bakım verenler', 'Öğretmenler ve eğitimciler', 'Çocuk psikolojisi uzman adayları'],
      outcomes: ['Yaş dönemlerine uygun bilimsel yaklaşım', 'Güvenli duygusal bağ kurma', 'Davranış sinyallerini doğru okuma']
    },
    ru: {
      formatLabel: 'Детская и подростковая психология',
      methodology: 'Возрастная психология, теория привязанности и разбор практических кейсов.',
      whoFor: ['Родители и члены семьи', 'Педагоги и воспитатели', 'Специалисты по работе с детьми'],
      outcomes: ['Научный подход к возрастным этапам', 'Крепкая эмоциональная связь с ребенком', 'Понимание скрытых причин поведения']
    }
  },
  'family': {
    az: {
      formatLabel: 'Ailə və Münasibətlər Proqramı',
      methodology: 'Sistemli Ailə Terapiyası, Pozitiv İntizam və Emosional Dialoq.',
      whoFor: ['Cütlüklər və evli ailələr', 'Şüurlu valideynlik axtaranlar', 'Ailə konsultasiyası mütəxəssisləri'],
      outcomes: ['Ailədaxili sağlam sərhəd və rollar', 'Konfliktlərin konstruktiv həlli', 'Qarşılıqlı hörmət və emosional yaxınlıq']
    },
    en: {
      formatLabel: 'Family & Relationships Program',
      methodology: 'Systemic Family Therapy, Gottman Principles & Emotion-Focused Dialogue.',
      whoFor: ['Couples and married partners', 'Parents building healthier homes', 'Family counselors and coaches'],
      outcomes: ['Clearer family roles and healthy boundaries', 'Constructive conflict resolution skills', 'Deeper emotional closeness and trust']
    },
    tr: {
      formatLabel: 'Aile ve İlişkiler Programı',
      methodology: 'Sistemik Aile Terapisi, Pozitif Disiplin ve Duygu Odaklı İletişim.',
      whoFor: ['Çiftler ve evli bireyler', 'Bilinçli ebeveynlik arayanlar', 'Aile danışmanları ve koçlar'],
      outcomes: ['Sağlıklı aile içi roller ve sınırlar', 'Yapıcı çatışma yönetimi', 'Güçlü duygusal yakınlık ve güven']
    },
    ru: {
      formatLabel: 'Семья и отношения',
      methodology: 'Системная семейная терапия, эмоционально-фокусированный подход и медиация.',
      whoFor: ['Пары и супруги', 'Осознанные родители', 'Семейные консультанты и коучи'],
      outcomes: ['Здоровые семейные границы и роли', 'Навыки конструктивного разрешения конфликтов', 'Восстановление доверия и близости']
    }
  },
  'eq': {
    az: {
      formatLabel: 'Emosional İntellekt Proqramı',
      methodology: 'Emosional Zəka (EQ) Modeli, Somatik Tənzimləmə və Koqnitiv Refleksiya.',
      whoFor: ['Duyğularını sağlam idarə etmək istəyənlər', 'Rəhbərlər və komanda liderləri', 'Şəxsi yetkinlik axtaran fərdlər'],
      outcomes: ['İmpulsiv reaksiyaların qarşısını almaq', 'Yüksək empatiya və emosional tarazlıq', 'Təzyiq altında aydın qərarvermə']
    },
    en: {
      formatLabel: 'Emotional Intelligence Program',
      methodology: 'Applied EQ Frameworks, Somatic Regulation & Cognitive Reframing.',
      whoFor: ['Professionals and team leaders', 'Individuals navigating intense emotions', 'Anyone developing deeper self-mastery'],
      outcomes: ['Calm regulation under pressure', 'Greater empathy and emotional agility', 'Constructive emotional expression']
    },
    tr: {
      formatLabel: 'Duygusal Zeka Programı',
      methodology: 'Uygulamalı EQ Modeli, Somatik Düzenleme ve Bilişsel Farkındalık.',
      whoFor: ['Duygularını sağlıklı yönetmek isteyenler', 'Yöneticiler ve takım liderleri', 'Kişisel olgunluk arayan bireyler'],
      outcomes: ['Dürtüsel tepkileri kontrol altına alma', 'Yüksek empati ve içsel denge', 'Baskı altında net karar verme']
    },
    ru: {
      formatLabel: 'Программа эмоционального интеллекта',
      methodology: 'Прикладная модель EQ, соматическая саморегуляция и когнитивный анализ.',
      whoFor: ['Руководители и лидеры команд', 'Люди, стремящиеся к эмоциональной зрелости', 'Все, кто хочет управлять стрессом'],
      outcomes: ['Спокойствие и ясность в сложных ситуациях', 'Развитая эмпатия и гибкость', 'Освобождение от импульсивных реакций']
    }
  },
  'default': {
    az: {
      formatLabel: 'Monodoxia Akademik Proqram',
      methodology: 'Elmi Psixologiya, ICF Standartlı Kouçinq və Praktiki Tətbiq Modulları.',
      whoFor: ['Özünü və potensialını inkişaf etdirmək istəyənlər', 'Praktiki psixoloji alətlər axtaran mütəxəssislər', 'Şüurlu dəyişiklik mərhələsində olan fərdlər'],
      outcomes: ['Dərin fərqindəlik və aydın yol xəritəsi', 'Gündəlik həyatda tətbiq olunan elmi texnikalar', 'Davamlı emosional sabitlik və özünəinam']
    },
    en: {
      formatLabel: 'Monodoxia Academic Program',
      methodology: 'Evidence-Based Psychology, ICF-Aligned Coaching & Structured Practice.',
      whoFor: ['Individuals committed to personal transformation', 'Professionals seeking practical psychological tools', 'Learners building emotional resilience and clarity'],
      outcomes: ['Deep self-awareness and clear action roadmap', 'Evidence-based tools for everyday application', 'Lasting emotional stability and self-confidence']
    },
    tr: {
      formatLabel: 'Monodoxia Akademik Programı',
      methodology: 'Bilimsel Psikoloji, ICF Standartlı Koçluk ve Uygulamalı Modüller.',
      whoFor: ['Kişisel gelişim ve farkındalık hedefleyenler', 'Pratik psikolojik araçlar arayan uzmanlar', 'Bilinçli değişim sürecindeki bireyler'],
      outcomes: ['Derin öz farkındalık ve net yol haritası', 'Günlük hayatta uygulanabilir bilimsel teknikler', 'Kalıcı duygusal denge ve özgüven']
    },
    ru: {
      formatLabel: 'Академическая программа Monodoxia',
      methodology: 'Научная психология, коучинг по стандартам ICF и практические модули.',
      whoFor: ['Те, кто стремится к осознанному развитию', 'Специалисты, ищущие практические инструменты', 'Люди в поиске внутренней гармонии и ясности'],
      outcomes: ['Глубокое самопознание и четкий план действий', 'Научные техники для повседневной жизни', 'Устойчивый внутренний баланс и уверенность']
    }
  }
};

function parseTextList(val) {
  if (Array.isArray(val)) {
    return val.map(v => String(v || '').trim()).filter(Boolean);
  }
  if (typeof val === 'string' && val.trim()) {
    return val
      .split(/\r?\n/)
      .map(s => s.replace(/^[•\-*]\s*/, '').trim())
      .filter(Boolean);
  }
  return [];
}

function parseDetailModules(val) {
  if (Array.isArray(val) && val.length > 0) {
    return val
      .map(m => {
        if (typeof m === 'string') {
          const parts = m.split('::');
          return {
            title: (parts[0] || '').trim(),
            desc: (parts[1] || '').trim()
          };
        }
        return {
          title: String(m?.title || '').trim(),
          desc: String(m?.desc || m?.description || '').trim()
        };
      })
      .filter(m => m.title || m.desc);
  }
  if (typeof val === 'string' && val.trim()) {
    return val
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(Boolean)
      .map(line => {
        const sepIdx = line.indexOf('::');
        if (sepIdx !== -1) {
          return {
            title: line.slice(0, sepIdx).trim(),
            desc: line.slice(sepIdx + 2).trim()
          };
        }
        const pipeIdx = line.indexOf('|');
        if (pipeIdx !== -1) {
          return {
            title: line.slice(0, pipeIdx).trim(),
            desc: line.slice(pipeIdx + 1).trim()
          };
        }
        return { title: line, desc: '' };
      });
  }
  return [];
}

function splitParagraphs(val) {
  if (Array.isArray(val)) {
    return val.map(v => String(v || '').trim()).filter(Boolean);
  }
  if (typeof val === 'string' && val.trim()) {
    return val
      .split(/\n\s*\n/)
      .map(p => p.trim())
      .filter(Boolean);
  }
  return [];
}

export function resolveCourseImage(courseItem) {
  const rawImage = (courseItem?.image || courseItem?.coverImage || courseItem?.cover_image || '').trim();
  if (rawImage) {
    if (rawImage.startsWith('http://') || rawImage.startsWith('https://') || rawImage.startsWith('data:')) {
      return rawImage;
    }
    return rawImage.startsWith('/') ? rawImage : `/${rawImage}`;
  }
  return CATEGORY_FALLBACK_COVERS[courseItem?.category] || CATEGORY_FALLBACK_COVERS['psychology'] || DEFAULT_FALLBACK_IMAGE;
}

/**
 * Merges Admin-saved detailed fields (from courseItem / courseItem.translations[lang])
 * with tailored curriculum/overview defaults for each course.
 */
export function getCourseDetail(courseItem, lang = 'az', defaultLang = 'az') {
  if (!courseItem) {
    const fallbackCat = CATEGORY_DEFAULTS.default[lang] || CATEGORY_DEFAULTS.default.az;
    return {
      formatLabel: fallbackCat.formatLabel,
      overview: [],
      methodology: fallbackCat.methodology,
      modules: [],
      whoFor: fallbackCat.whoFor,
      outcomes: fallbackCat.outcomes,
      image: DEFAULT_FALLBACK_IMAGE
    };
  }

  const courseId = String(courseItem.id || '');
  const rawSeed = COURSE_DEFAULTS_RAW[courseId] || {};
  const seedLang = rawSeed[lang] || rawSeed[defaultLang] || rawSeed.az || {};

  const catSeedGroup = CATEGORY_DEFAULTS[courseItem.category] || CATEGORY_DEFAULTS.default;
  const catLang = catSeedGroup[lang] || catSeedGroup[defaultLang] || catSeedGroup.az || {};

  const transLang = courseItem.translations?.[lang] || {};
  const transDef = courseItem.translations?.[defaultLang] || courseItem.translations?.az || {};

  const pickString = (field) => {
    const v =
      (transLang[field] && String(transLang[field]).trim()) ||
      (lang === defaultLang && courseItem[field] && String(courseItem[field]).trim()) ||
      (transDef[field] && String(transDef[field]).trim()) ||
      (courseItem[field] && String(courseItem[field]).trim()) ||
      (seedLang[field] && String(seedLang[field]).trim()) ||
      (catLang[field] && String(catLang[field]).trim()) ||
      '';
    return v;
  };

  const formatLabel = pickString('formatLabel') || catLang.formatLabel || 'Monodoxia Proqramı';
  const methodology = pickString('methodology') || catLang.methodology;

  // Overview paragraphs
  const customDetailed =
    (transLang.detailedDesc && String(transLang.detailedDesc).trim()) ||
    (lang === defaultLang && courseItem.detailedDesc && String(courseItem.detailedDesc).trim()) ||
    (transDef.detailedDesc && String(transDef.detailedDesc).trim()) ||
    (courseItem.detailedDesc && String(courseItem.detailedDesc).trim()) ||
    '';

  let overview = splitParagraphs(customDetailed);
  if (overview.length === 0) {
    overview = splitParagraphs(seedLang.detailedDesc);
  }
  if (overview.length === 0) {
    const baseDesc =
      (transLang.description && String(transLang.description).trim()) ||
      courseItem.description ||
      '';
    const fallbackSummary =
      lang === 'en'
        ? 'This program combines structured theoretical insight with practical psychological exercises and real-life case guidance to build lasting personal and professional competence.'
        : lang === 'tr'
          ? 'Bu program, kalıcı kişisel ve profesyonel yetkinlik kazandırmak için yapılandırılmış teorik bilgiyi uygulamalı psikolojik egzersizlerle birleştirir.'
          : lang === 'ru'
            ? 'Эта программа сочетает структурированную научную базу с практическими психологическими упражнениями и разбором реальных жизненных ситуаций.'
            : 'Bu proqram davamlı şəxsi və peşəkar bacarıqlar formalaşdırmaq üçün sistemli nəzəri bilikləri praktiki psixoloji məşqlər və real həyat nümunələri ilə birləşdirir.';
    overview = baseDesc ? [fallbackSummary] : [];
  }

  // Detail Modules (do NOT overwrite LMS Player's video lesson `course.modules`, read `detailModules` first!)
  let modules = parseDetailModules(transLang.detailModules);
  if (modules.length === 0 && lang === defaultLang) modules = parseDetailModules(courseItem.detailModules);
  if (modules.length === 0) modules = parseDetailModules(transDef.detailModules);
  if (modules.length === 0) modules = parseDetailModules(courseItem.detailModules);
  if (modules.length === 0) modules = parseDetailModules(seedLang.modules);

  // If course has LMS video modules edited by admin (beyond generic 1-lesson seed), surface their titles if no detailModules exist
  if (modules.length === 0 && Array.isArray(courseItem.modules) && courseItem.modules.length > 0) {
    const nonGeneric = courseItem.modules.filter(m => m?.title && m.title !== 'Modul 1: Giriş və Əsaslar');
    if (nonGeneric.length > 0) {
      modules = nonGeneric.map(m => ({
        title: (m.translations?.[lang]?.title || m.title || '').trim(),
        desc: Array.isArray(m.lessons) && m.lessons.length > 0
          ? m.lessons.map(l => l.translations?.[lang]?.title || l.title).filter(Boolean).join(' • ')
          : ''
      }));
    }
  }

  // Final synthetic curriculum fallback for custom admin courses without modules yet
  if (modules.length === 0) {
    const titleFallback = (transLang.title || courseItem.title || '').trim();
    modules = lang === 'en'
      ? [
          { title: 'Core Theoretical Foundations', desc: `Essential psychological concepts and models underpinning ${titleFallback}.` },
          { title: 'Self-Assessment & Pattern Mapping', desc: 'Diagnostic exercises to identify personal dynamics, strengths, and blind spots.' },
          { title: 'Applied Techniques & Tools', desc: 'Step-by-step exercises and structured dialogues for real-world situations.' },
          { title: 'Integration & Long-Term Plan', desc: 'Consolidating new habits and sustaining progress after program completion.' }
        ]
      : [
          { title: 'Nəzəri Əsaslar və Diaqnostika', desc: `${titleFallback} üzrə əsas elmi yanaşmaların və psixoloji mexanizmlərin mənimsənilməsi.` },
          { title: 'Fərdi Dinamikaların Təhlili', desc: 'Şəxsi davranış qəliblərinin, ehtiyacların və daxili resursların xəritələnməsi.' },
          { title: 'Praktiki Texnikalar və Keys Həlləri', desc: 'Real həyat vəziyyətlərində tətbiq olunan strukturlaşdırılmış məşqlər və alətlər.' },
          { title: 'İnteqrasiya və Davamlı İnkişaf', desc: 'Qazanılmış bacarıqların gündəlik həyata köçürülməsi və uzunmüddətli planlama.' }
        ];
  }

  // Who For
  let whoFor = parseTextList(transLang.whoFor);
  if (whoFor.length === 0 && lang === defaultLang) whoFor = parseTextList(courseItem.whoFor);
  if (whoFor.length === 0) whoFor = parseTextList(transDef.whoFor);
  if (whoFor.length === 0) whoFor = parseTextList(courseItem.whoFor);
  if (whoFor.length === 0) whoFor = parseTextList(seedLang.whoFor);
  if (whoFor.length === 0) whoFor = parseTextList(catLang.whoFor);

  // Outcomes
  let outcomes = parseTextList(transLang.outcomes);
  if (outcomes.length === 0 && lang === defaultLang) outcomes = parseTextList(courseItem.outcomes);
  if (outcomes.length === 0) outcomes = parseTextList(transDef.outcomes);
  if (outcomes.length === 0) outcomes = parseTextList(courseItem.outcomes);
  if (outcomes.length === 0) outcomes = parseTextList(seedLang.outcomes);
  if (outcomes.length === 0) outcomes = parseTextList(catLang.outcomes);

  return {
    formatLabel,
    overview,
    methodology,
    modules,
    whoFor,
    outcomes,
    image: resolveCourseImage(courseItem)
  };
}
