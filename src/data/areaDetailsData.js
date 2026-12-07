// Monodoxia Academy - Comprehensive Detailed Content & Images for the 8 Personal Development Areas

export const AREA_IMAGES = {
  'self-discovery': 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=1200&q=80',
  'emotional-intelligence': 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
  'relationships-communication': 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80',
  'goals-motivation': 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80',
  'stress-management': 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1200&q=80',
  'confidence-boundaries': 'https://images.unsplash.com/photo-1516585427167-9f4af9627e6c?auto=format&fit=crop&w=1200&q=80',
  'career-leadership': 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80',
  'life-purpose-spiritual': 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=1200&q=80'
};

export const AREA_DETAILS_DATA = {
  'self-discovery': {
    image: AREA_IMAGES['self-discovery'],
    relatedCategories: ['psychology', 'personal-growth'],
    translations: {
      az: {
        subtitle: 'Şüuraltı dinamikalar, şəxsiyyət arxetipləri və daxili aydınlıq',
        formatBadge: 'Fərdi Seanslar & Tədris Modulları',
        overview: [
          'Özünü tanıma və fərqindəlik istiqaməti insanın avtomatik davranış qəliblərindən çıxaraq şüurlu seçimlər etməsinə əsaslanır. Gündəlik qərarlarımızın böyük bir hissəsi şüuraltı inanclar, keçmiş təcrübələr və müdafiə mexanizmləri tərəfindən idarə olunur.',
          'Monodoxia Academy-də bu sahə akademik psixologiya, Yunq arxetipləri və koqnitiv-davranışçı metodologiyaların sintezi üzərində qurulmuşdur. İştirakçılar öz güclü tərəflərini, gizli potensialını və daxili ziddiyyətlərinin kök səbəblərini elmi əsaslarla analiz etməyi öyrənirlər.'
        ],
        methodology: 'Akademik psixoanaliz, reflektiv yazı texnikaları, ICF fərqindəlik alətləri və sistemli özünümüahidə protokolları.',
        modules: [
          { title: 'Şüuraltı İnancların Analizi', desc: 'Uşaqlıq və ətraf mühitdən gələn məhdudlaşdırıcı qəliblərin aşkar edilməsi və yenidən strukturlaşdırılması.' },
          { title: 'Dəyərlər Xəritəsi və Şəxsi Kimlik', desc: 'Əsl dəyərlərin sosial gözləntilərdən ayrılması və autentik şəxsi mövqeyin formalaşdırılması.' },
          { title: 'Koqnitiv Təhriflər və Düşüncə Gigiyenası', desc: 'Avtomatik mənfi düşüncələrin tanınması, obyektiv düşüncə vərdişlərinin qurulması.' },
          { title: 'Gündəlik Fərqindəlik Praktikaları', desc: 'Daxili səsi dinləmək və emosional reaksiyalarla şüurlu davranış arasında məsafə yaratmaq.' }
        ],
        whoFor: [
          'Həyatında təkrarlanan ssenarilərin səbəbini anlamaq istəyənlər',
          'Öz güclü tərəflərini və əsl maraqlarını kəşf etmək istəyən şəxslər',
          'Daxili ziddiyyətlərdən və qərarsızlıqdan azad olmaq istəyənlər',
          'Şəxsi inkişafa elmi və struktur yanaşma axtaranlar'
        ],
        outcomes: [
          'Özünü və davranış motivlərini dərindən anlama bacarığı',
          'Daha aydın, dəyərlərə əsaslanan və inamlı qərarlar qəbul etmək',
          'Kənar fikirlərdən asılılığı azaldıb daxili mərkəzə söykənmək',
          'Davamlı özünütəhlil və şəxsi inkişaf xəritəsinə sahib olmaq'
        ]
      },
      en: {
        subtitle: 'Subconscious dynamics, personality archetypes, and inner clarity',
        formatBadge: 'Individual Sessions & Curriculum Modules',
        overview: [
          'The Self-Discovery and Awareness pathway guides individuals out of automatic behavioral loops toward conscious, intentional living. Much of daily decision-making is shaped beneath awareness by core beliefs and defense patterns.',
          'At Monodoxia Academy, this pillar combines academic psychology, Jungian perspectives, and cognitive-behavioral frameworks so participants learn to map their strengths, hidden blocks, and authentic identity systematically.'
        ],
        methodology: 'Analytical reflection protocols, cognitive mapping, ICF inquiry tools, and structured self-observation exercises.',
        modules: [
          { title: 'Subconscious Belief Mapping', desc: 'Uncovering limiting mental models formed over time and transforming them into empowering frameworks.' },
          { title: 'Core Values & Authentic Identity', desc: 'Distinguishing your true values from external expectations to anchor genuine choices.' },
          { title: 'Cognitive Hygiene & Bias Awareness', desc: 'Identifying automatic distortions and cultivating clear, balanced inner dialogue.' },
          { title: 'Daily Mindfulness Integration', desc: 'Creating conscious space between emotional triggers and deliberate responses.' }
        ],
        whoFor: [
          'Individuals seeking to understand recurring life patterns',
          'Professionals wanting clarity on personal strengths and direction',
          'People navigating inner uncertainty or major life transitions',
          'Anyone looking for a structured, science-grounded growth path'
        ],
        outcomes: [
          'Deep insight into personal motivations and emotional triggers',
          'Greater decisiveness aligned with authentic personal values',
          'Reduced dependence on external validation',
          'A clear, sustainable self-reflection toolkit for daily life'
        ]
      },
      tr: {
        subtitle: 'Bilinçaltı dinamikler, kişilik arketipleri ve içsel netlik',
        formatBadge: 'Bireysel Seanslar & Eğitim Modülleri',
        overview: [
          'Kendini tanıma ve farkındalık rotası, bireyin otomatik davranış kalıplarından çıkarak bilinçli seçimler yapmasına odaklanır. Günlük kararların önemli bir kısmı bilinçaltı inançlar ve savunma mekanizmaları tarafından şekillendirilir.',
          'Monodoxia Academy bünyesinde bu alan akademik psikoloji, bilişsel davranışçı yaklaşımlar ve yapılandırılmış koçluk metodolojileri ile desteklenir.'
        ],
        methodology: 'Akademik analiz, yansıtıcı yazım teknikleri, ICF farkındalık araçları ve sistematik öz gözlem.',
        modules: [
          { title: 'Bilinçaltı İnançların Analizi', desc: 'Sınırlayıcı düşünce kalıplarının tespiti ve yeniden yapılandırılması.' },
          { title: 'Değerler Haritası ve Kimlik', desc: 'Sosyal beklentilerden arınmış özgün kişisel değerlerin netleştirilmesi.' },
          { title: 'Düşünce Hijyeni', desc: 'Otomatik olumsuz düşünceleri fark etme ve dengeleme becerileri.' },
          { title: 'Günlük Farkındalık Pratikleri', desc: 'Tepki vermek yerine bilinçli yanıt üretme alışkanlığı.' }
        ],
        whoFor: [
          'Hayatında tekrarlayan döngülerin nedenini anlamak isteyenler',
          'Güçlü yönlerini ve potansiyelini keşfetmek isteyen bireyler',
          'Kararsızlık ve içsel karmaşadan çıkmak isteyenler',
          'Kişisel gelişime bilimsel ve sistemli yaklaşım arayanlar'
        ],
        outcomes: [
          'Davranış motivasyonlarını derinden anlama yetkinliği',
          'Değerlere dayalı daha net ve tutarlı kararlar alma',
          'Dış onay ihtiyacını azaltarak içsel denge kurma',
          'Sürdürülebilir öz değerlendirme alışkanlığı'
        ]
      },
      ru: {
        subtitle: 'Динамика подсознания, архетипы личности и внутренняя ясность',
        formatBadge: 'Индивидуальные сессии и учебные модули',
        overview: [
          'Направление самопознания и осознанности помогает выйти из автоматических сценариев поведения и перейти к осознанному выбору. Значительная часть повседневных решений управляется глубинными убеждениями.',
          'В Monodoxia Academy этот модуль объединяет академическую психологию, когнитивные методики и системный коучинг для глубокого исследования личности и потенциала.'
        ],
        methodology: 'Аналитическая психология, рефлексивные практики, инструменты осознанности ICF и системное самонаблюдение.',
        modules: [
          { title: 'Анализ глубинных убеждений', desc: 'Выявление ограничивающих установок и их трансформация.' },
          { title: 'Карта ценностей и идентичность', desc: 'Отделение истинных ориентиров от внешних ожиданий.' },
          { title: 'Когнитивная гигиена', desc: 'Работа с автоматическими мыслями и искажениями восприятия.' },
          { title: 'Практики ежедневной осознанности', desc: 'Формирование осознанной паузы между стимулом и реакцией.' }
        ],
        whoFor: [
          'Тем, кто хочет понять причины повторяющихся жизненных сценариев',
          'Желающим раскрыть свои сильные стороны и потенциал',
          'Тем, кто испытывает внутреннюю неопределенность',
          'Ценителям научного и системного подхода к саморазвитию'
        ],
        outcomes: [
          'Глубокое понимание собственных мотивов и реакций',
          'Уверенное принятие решений в согласии с ценностями',
          'Снижение зависимости от чужого мнения',
          'Надежные инструменты для постоянного самоанализа'
        ]
      }
    }
  },
  'emotional-intelligence': {
    image: AREA_IMAGES['emotional-intelligence'],
    relatedCategories: ['eq', 'psychology'],
    translations: {
      az: {
        subtitle: 'Duyğuların oxunması, emosional tənzimləmə və sosial empatiya',
        formatBadge: 'EQ Laboratoriyası & Tədris Proqramları',
        overview: [
          'Emosional zəka (EQ) müasir dünyada həm fərdi rifahın, həm də peşəkar uğurun əsas determinantıdır. Duyğuları boğmaq və ya onların nəzarətsiz təsiri altında qalmaq yerinə, emosiyaları məlumat mənbəyi kimi oxumaq və idarə etmək öyrənilə bilən bir səriştədir.',
          'Bu istiqamət nevrobiologiya, emosional qranulyarlıq və sosial psixologiya əsasında duyğusal reaksiyaları anlamağı, stress anlarında soyuqqanlılığı qorumağı və ətrafdakı insanlarla daha dərin empatiya qurmağı əhatə edir.'
        ],
        methodology: 'Nevrobioloji emosional tənzimləmə, EQ qiymətləndirmə modelləri, somatik fərqindəlik və empatik ünsiyyət simulyasiyaları.',
        modules: [
          { title: 'Emosional Fərqindəlik və Lüğət', desc: 'Duyğuların incə çalarlarını ayırd etmək və bədəndəki fizioloji siqnalları tanımaq.' },
          { title: 'Özünütənzimləmə Mexanizmləri', desc: 'Qəzəb, narahatlıq və məyusluq kimi güclü emosiyaları konstruktiv enerjiyə çevirmək.' },
          { title: 'Empatiya və Sosial Həssaslıq', desc: 'Digərlərinin emosional vəziyyətini mühakiməsiz oxumaq və düzgün reaksiya vermək.' },
          { title: 'Emosional Dayanıqlılıq (Resilience)', desc: 'Çətin vəziyyətlərdən sonra emosional tarazlığı sürətlə bərpa etmək.' }
        ],
        whoFor: [
          'Gərgin anlarda emosional reaksiyalarını idarə etməkdə çətinlik çəkənlər',
          'İnsanlarla daha dərin anlayış və etibar qurmaq istəyənlər',
          'Komanda idarə edən rəhbərlər və mütəxəssislər',
          'Duyğusal yorğunluq və tükənmişlikdən qorunmaq istəyənlər'
        ],
        outcomes: [
          'Duyğuları anında tanıyıb sağlam şəkildə ifadə etmək',
          'Impulsiv reaksiyalar əvəzinə ölçülü və müdrik davranış sərgiləmək',
          'Sosial və iş mühitində yüksək empatiya və harmonik münasibət yaratmaq',
          'Emosional tükənməyə qarşı güclü psixoloji immunitet qazanmaq'
        ]
      },
      en: {
        subtitle: 'Emotional literacy, regulation skills, and social empathy',
        formatBadge: 'EQ Lab & Practical Training',
        overview: [
          'Emotional intelligence (EQ) is a defining factor in both personal well-being and professional effectiveness. Rather than suppressing emotions or being overwhelmed by them, learning to read emotions as data is a core trainable skill.',
          'Grounded in neuroscience and social psychology, this domain equips participants to navigate intense emotional states with composure and deepen interpersonal attunement.'
        ],
        methodology: 'Neurobiological self-regulation, EQ competency frameworks, somatic awareness, and applied empathy labs.',
        modules: [
          { title: 'Emotional Granularity', desc: 'Identifying nuanced feelings accurately and recognizing their physical signals.' },
          { title: 'Self-Regulation Tools', desc: 'Transforming high-intensity emotions such as frustration or anxiety into clarity.' },
          { title: 'Empathy & Social Attunement', desc: 'Perceiving others’ perspectives accurately without emotional absorption.' },
          { title: 'Emotional Resilience', desc: 'Recovering balance swiftly after high-pressure challenges.' }
        ],
        whoFor: [
          'Those seeking stronger emotional composure under pressure',
          'Leaders and specialists aiming to elevate team connection',
          'Individuals experiencing emotional fatigue or reactivity',
          'Anyone committed to healthier emotional expression'
        ],
        outcomes: [
          'Clear recognition and constructive expression of emotions',
          'Composed, intentional responses instead of impulsive reactions',
          'Stronger trust and rapport in personal and workplace dynamics',
          'Lasting emotional resilience'
        ]
      },
      tr: {
        subtitle: 'Duygu okuryazarlığı, öz düzenleme ve empati becerileri',
        formatBadge: 'EQ Laboratuvarı & Uygulamalı Eğitim',
        overview: [
          'Duygusal zeka (EQ), hem bireysel huzurun hem de profesyonel başarının temel belirleyicisidir. Duyguları bastırmak yerine onları birer veri olarak okuyup yönetebilmek geliştirilebilir bir yetkinliktir.',
          'Nörobilim ve sosyal psikoloji temelli bu rota, zorlayıcı anlarda içsel dengeyi korumayı ve sağlıklı empati kurmayı öğretir.'
        ],
        methodology: 'Nörobiyolojik duygu düzenleme, EQ değerlendirme modelleri ve uygulamalı empati çalışmaları.',
        modules: [
          { title: 'Duygusal Farkındalık', desc: 'Duyguların ince tonlarını ve bedensel sinyallerini tanıma.' },
          { title: 'Öz Düzenleme Teknikleri', desc: 'Stres ve öfke anlarında sakin ve yapıcı kalabilme.' },
          { title: 'Empati ve Sosyal Algı', desc: 'Karşı tarafı yargılamadan anlama ve doğru iletişim kurma.' },
          { title: 'Duygusal Dayanıklılık', desc: 'Zorlu süreçlerden sonra ruhsal dengeyi hızla toparlama.' }
        ],
        whoFor: [
          'Baskı altında duygusal kontrolünü güçlendirmek isteyenler',
          'Ekip yöneten liderler ve uzmanlar',
          'Duygusal tükenmişlikten korunmak isteyen bireyler',
          'Sağlıklı iletişim ve empati kurmak isteyenler'
        ],
        outcomes: [
          'Duyguları sağlıklı ve net ifade etme becerisi',
          'Dürtüsel tepkiler yerine bilinçli davranışlar geliştirme',
          'İş ve özel yaşamda güçlü güven bağları',
          'Yüksek duygusal dayanıklılık'
        ]
      },
      ru: {
        subtitle: 'Эмоциональная грамотность, саморегуляция и эмпатия',
        formatBadge: 'EQ-лаборатория и практические программы',
        overview: [
          'Эмоциональный интеллект (EQ) — ключевой фактор личного благополучия и профессионального успеха. Умение считывать эмоции и конструктивно ими управлять — навык, который можно системно развивать.',
          'На основе нейробиологии и психологии участники осваивают техники сохранения внутреннего спокойствия и глубокой эмпатии.'
        ],
        methodology: 'Нейробиологическая саморегуляция, модели EQ, соматическая осознанность и тренинги эмпатии.',
        modules: [
          { title: 'Эмоциональная осознанность', desc: 'Точное распознавание оттенков эмоций и телесных сигналов.' },
          { title: 'Механизмы саморегуляции', desc: 'Конструктивное управление сильными переживаниями и тревогой.' },
          { title: 'Эмпатия и социальный контакт', desc: 'Глубокое понимание собеседников без эмоционального выгорания.' },
          { title: 'Эмоциональная устойчивость', desc: 'Быстрое восстановление баланса после напряженных ситуаций.' }
        ],
        whoFor: [
          'Тем, кто хочет сохранять спокойствие в стрессовых ситуациях',
          'Руководителям и специалистам',
          'Тем, кто сталкивается с эмоциональной усталостью',
          'Желающим углубить взаимопонимание с окружающими'
        ],
        outcomes: [
          'Уверенное распознавание и экологичное выражение эмоций',
          'Взвешенные решения вместо импульсивных реакций',
          'Доверительные отношения в семье и команде',
          'Сильный эмоциональный иммунитет'
        ]
      }
    }
  },
  'relationships-communication': {
    image: AREA_IMAGES['relationships-communication'],
    relatedCategories: ['communication', 'family', 'child-psychology'],
    translations: {
      az: {
        subtitle: 'Effektiv dialoq, bağlanma üslubları və sağlam yaxınlıq',
        formatBadge: 'Münasibət & Ünsiyyət Proqramları',
        overview: [
          'Münasibətlərin keyfiyyəti həyat keyfiyyətimizi birbaşa müəyyən edir. Ailə, partnyorluq, valideyn-övlad və iş mühitində yaranan anlaşılmazlıqların böyük əksəriyyəti dinləmə bacarığının çatışmazlığı və müdafiəçi ünsiyyət tərzindən qaynaqlanır.',
          'Bu istiqamət "Zorakılıqsız Ünsiyyət" (NVC), bağlanma nəzəriyyəsi və aktiv dinləmə texnikaları vasitəsilə qarşıdurmaları dialoqa çevirməyi və sağlam, uzunömürlü bağlar qurmağı öyrədir.'
        ],
        methodology: 'Zorakılıqsız Ünsiyyət (NVC), Bağlanma Nəzəriyyəsi, sistemli ailə yanaşması və praktik dialoq modelləri.',
        modules: [
          { title: 'Bağlanma Üslubları və Dinamikalar', desc: 'Münasibətlərdəki təhlükəsiz, təşvişli və qaçınan davranış modellərinin analizi.' },
          { title: 'Zorakılıqsız və Aktiv Ünsiyyət', desc: 'Suçlamadan danışmaq, qarşı tərəfi həqiqətən eşitmək və ehtiyacları aydın ifadə etmək.' },
          { title: 'Konfliktlərin Konstruktiv Həlli', desc: 'Mübahisələri böhrana deyil, qarşılıqlı anlaşma fürsətinə çevirmək.' },
          { title: 'Ailə və Komanda Harmoniyası', desc: 'Şəxsi məkan və yaxınlıq arasında sağlam balans qurmaq.' }
        ],
        whoFor: [
          'Ailə və partnyorluq münasibətlərini gücləndirmək istəyənlər',
          'Münaqişəli vəziyyətlərdə özünü doğru ifadə etməkdə çətinlik çəkənlər',
          'Valideyn-övlad ünsiyyətini sağlamlaşdırmaq istəyən valideynlər',
          'İş mühitində inandırıcı və diplomatik ünsiyyət qurmaq istəyənlər'
        ],
        outcomes: [
          'Qarşılıqlı hörmətə və etibara əsaslanan münasibətlər qurmaq',
          'Anlaşılmazlıqları böyümədən dialoqla həll etmək',
          'Dinləmə və fikir ifadə etmə sənətinə yiyələnmək',
          'Sağlam emosional yaxınlıq və güvən mühiti yaratmaq'
        ]
      },
      en: {
        subtitle: 'Constructive dialogue, attachment patterns, and healthy connection',
        formatBadge: 'Relationship & Communication Track',
        overview: [
          'The quality of our relationships directly shapes our overall well-being. Most recurring misunderstandings in family, partnership, and workplace settings stem from defensive communication and unmet emotional needs.',
          'Integrating Nonviolent Communication (NVC), attachment science, and active listening, this pathway turns conflict into constructive clarity.'
        ],
        methodology: 'Nonviolent Communication (NVC), Attachment Theory frameworks, active listening drills, and conflict transformation.',
        modules: [
          { title: 'Attachment Styles & Dynamics', desc: 'Understanding secure, anxious, and avoidant patterns in close bonds.' },
          { title: 'Nonviolent Communication', desc: 'Expressing needs clearly without blame while listening empathetically.' },
          { title: 'Constructive Conflict Resolution', desc: 'Turning tense disagreements into pathways toward mutual respect.' },
          { title: 'Balanced Connection', desc: 'Maintaining both intimacy and healthy individuality.' }
        ],
        whoFor: [
          'Couples and families seeking deeper mutual understanding',
          'Individuals wanting stronger expression in difficult conversations',
          'Parents enhancing communication with their children',
          'Professionals building collaborative workplace trust'
        ],
        outcomes: [
          'Relationships rooted in empathy and mutual respect',
          'Practical tools to resolve tension calmly and early',
          'Deep active listening and assertive clarity',
          'Long-lasting relational trust'
        ]
      },
      tr: {
        subtitle: 'Yapıcı diyalog, bağlanma stilleri ve sağlıklı ilişkiler',
        formatBadge: 'İlişki & İletişim Programları',
        overview: [
          'İlişkilerimizin kalitesi yaşam kalitemizi doğrudan belirler. Aile, partnerlik ve iş yaşamındaki çatışmaların çoğu savunmacı iletişim tarzından kaynaklanır.',
          'Şiddetsiz İletişim (NVC) ve bağlanma kuramı temelli bu modül, anlaşmazlıkları yapıcı diyaloğa dönüştürmeyi öğretir.'
        ],
        methodology: 'Şiddetsiz İletişim (NVC), Bağlanma Kuramı, etkin dinleme ve çatışma çözümü teknikleri.',
        modules: [
          { title: 'Bağlanma Stilleri', desc: 'İlişkilerdeki güvenli ve kaygılı örüntülerin fark edilmesi.' },
          { title: 'Şiddetsiz İletişim', desc: 'Suçlamadan ihtiyaçları ifade etme ve yargısız dinleme.' },
          { title: 'Çatışma Yönetimi', desc: 'Gerginlikleri karşılıklı anlayış zemininde çözme.' },
          { title: 'Aile ve Sosyal Denge', desc: 'Yakınlık ve kişisel alan arasında sağlıklı denge.' }
        ],
        whoFor: [
          'Aile ve partner ilişkilerini güçlendirmek isteyenler',
          'Zor konuşmalarda kendini net ifade etmek isteyenler',
          'Çocuklarıyla iletişimini geliştirmek isteyen ebeveynler',
          'İş ortamında ikna edici iletişim kurmak isteyenler'
        ],
        outcomes: [
          'Güven ve saygıya dayalı ilişkiler inşa etme',
          'Sorunları büyümeden diyalogla çözme',
          'Etkin dinleme ve empatik yanıt verme becerisi',
          'Sağlıklı ve sürdürülebilir iletişim ortamı'
        ]
      },
      ru: {
        subtitle: 'Конструктивный диалог, типы привязанности и здоровые отношения',
        formatBadge: 'Программы отношений и коммуникации',
        overview: [
          'Качество отношений напрямую определяет качество нашей жизни. Большинство конфликтов в семье и коллективе возникает из-за защитных реакций и неумения слышать потребности друг друга.',
          'На базе Ненасильственного Общения (ННО) и теории привязанности этот курс учит превращать споры в диалог.'
        ],
        methodology: 'Ненасильственное общение (NVC), теория привязанности, активное слушание и медиация конфликтов.',
        modules: [
          { title: 'Стили привязанности', desc: 'Понимание паттернов близости и дистанции в отношениях.' },
          { title: 'Экологичная коммуникация', desc: 'Умение выражать чувства и просьбы без упреков и давления.' },
          { title: 'Разрешение конфликтов', desc: 'Переход от противостояния к сотрудничеству.' },
          { title: 'Баланс в паре и семье', desc: 'Сочетание близости и уважения к личному пространству.' }
        ],
        whoFor: [
          'Парам и семьям, стремящимся к гармонии',
          'Тем, кому трудно говорить о своих потребностях',
          'Родителям для выстраивания диалога с детьми',
          'Специалистам для эффективного общения в команде'
        ],
        outcomes: [
          'Доверительные отношения на основе уважения',
          'Навыки спокойного выхода из сложных разговоров',
          'Мастерство глубокого слушания',
          'Здоровая эмоциональная близость'
        ]
      }
    }
  },
  'goals-motivation': {
    image: AREA_IMAGES['goals-motivation'],
    relatedCategories: ['coaching', 'personal-growth'],
    translations: {
      az: {
        subtitle: 'Strateji hədəfqoyma, daxili motivasiya və vərdiş memarlığı',
        formatBadge: 'Kouçinq & Nəticə Strategiyaları',
        overview: [
          'Motivasiya təkcə ani ilham dalğası deyil; aydın məqsəd arxitekturası, dopamin tənzimlənməsi və sistemli vərdişlər nəticəsində qurulur. Çox vaxt insanlar məqsəd qoyur, lakin prokrastinasiya və ya yanlış planlama səbəbindən yarıda dayanırlar.',
          'Bu istiqamət məqsədləri ölçülə bilən mərhələlərə bölməyi, daxili "niyə"ni gücləndirməyi və iradə gücünə deyil, dayanıqlı sistemlərə söykənərək davamlı irəliləməyi öyrədir.'
        ],
        methodology: 'ICF məqsəd kouçinqi, vərdiş döngüsü (Habit Architecture), nevrobioloji motivasiya və zaman idarəetmə sistemləri.',
        modules: [
          { title: 'Strateji Hədəf Dizaynı', desc: 'Xəyalları aydın, mərhələli və reallaşdırıla bilən fəaliyyət planlarına çevirmək.' },
          { title: 'Prokrastinasiyanın Psixologiyası', desc: 'İşləri təxirə salmağın arxasındakı emosional blokları aradan qaldırmaq.' },
          { title: 'Daxili Motivasiya və Fokus', desc: 'Diqqət dağınıqlığını azaldıb yüksək məhsuldarlıq axınına (Flow) daxil olmaq.' },
          { title: 'Dayanıqlı Vərdiş Sistemləri', desc: 'Gündəlik kiçik addımlarla uzunmüddətli böyük transformasiya yaratmaq.' }
        ],
        whoFor: [
          'Böyük hədəfləri olub ilk addımı atmaqda çətinlik çəkənlər',
          'Başladığı işləri yarımçıq qoymaq vərdişindən qurtulmaq istəyənlər',
          'Zamanını və enerjisini daha səmərəli yönəltmək istəyənlər',
          'Sistemli intizam və daxili motivasiya qurmaq istəyən şəxslər'
        ],
        outcomes: [
          'Aydın 90 günlük və illik şəxsi fəaliyyət yol xəritəsi',
          'Prokrastinasiya üzərində davamlı nəzarət və başlama enerjisi',
          'Yüksək fokus və zehni produktivlik vərdişləri',
          'Məqsədlərə stress olmadan, ardıcıl şəkildə çatmaq'
        ]
      },
      en: {
        subtitle: 'Strategic goal design, intrinsic drive, and habit architecture',
        formatBadge: 'Coaching & Performance Systems',
        overview: [
          'Lasting motivation is rarely about fleeting willpower; it comes from clear goal design, dopamine regulation, and resilient daily systems. Procrastination often signals emotional friction rather than laziness.',
          'This domain teaches how to decompose ambitions into actionable milestones, strengthen intrinsic motivation, and maintain steady forward momentum.'
        ],
        methodology: 'ICF goal coaching, behavioral habit loops, cognitive focus techniques, and execution sprints.',
        modules: [
          { title: 'Strategic Goal Architecture', desc: 'Translating vision into clear, realistic, milestone-driven roadmaps.' },
          { title: 'Overcoming Procrastination', desc: 'Addressing the hidden emotional resistance behind delay.' },
          { title: 'Deep Focus & Flow States', desc: 'Eliminating distractions and sustaining productive attention.' },
          { title: 'Habit Systems for Consistency', desc: 'Building compound routines that outlast temporary motivation.' }
        ],
        whoFor: [
          'Individuals struggling to turn big ambitions into daily action',
          'Professionals wanting to break cycles of starting and stopping',
          'Anyone aiming to optimize time, focus, and energy',
          'Goal-oriented learners building self-discipline without burnout'
        ],
        outcomes: [
          'A clear, actionable personal roadmap',
          'Freedom from chronic procrastination cycles',
          'Consistent daily execution habits',
          'Sustainable energy and drive'
        ]
      },
      tr: {
        subtitle: 'Stratejik hedef tasarımı, içsel motivasyon ve alışkanlık mimarisi',
        formatBadge: 'Koçluk & Performans Sistemleri',
        overview: [
          'Kalıcı motivasyon anlık heveslerden değil, doğru hedef mimarisi ve sürdürülebilir alışkanlık sistemlerinden doğar.',
          'Bu rota hedefleri somut adımlara bölmeyi, erteleme alışkanlığının duygusal köklerini çözmeyi ve istikrarlı ilerlemeyi öğretir.'
        ],
        methodology: 'ICF hedef koçluğu, alışkanlık döngüsü, odak yönetimi ve davranışsal planlama.',
        modules: [
          { title: 'Stratejik Hedef Tasarımı', desc: 'Hedefleri ölçülebilir eylem planlarına dönüştürme.' },
          { title: 'Erteleme Psikolojisi', desc: 'Harekete geçmeyi engelleyen duygusal bariyerleri aşma.' },
          { title: 'Derin Odaklanma', desc: 'Dikkat dağınıklığını yöneterek yüksek verimlilik akışı kurma.' },
          { title: 'Alışkanlık Sistemleri', desc: 'İrade gücüne yüklenmeden sürdürülebilir rutinler oluşturma.' }
        ],
        whoFor: [
          'Hedeflerine ulaşmak için net bir sistem arayanlar',
          'Erteleme alışkanlığından kurtulmak isteyenler',
          'Odak ve zaman yönetimini güçlendirmek isteyenler',
          'Sürdürülebilir disiplin kazanmak isteyen bireyler'
        ],
        outcomes: [
          'Net ve uygulanabilir kişisel yol haritası',
          'Erteleme döngüsünü kırma',
          'Yüksek odak ve verimlilik',
          'Tükenmeden istikrarlı ilerleme'
        ]
      },
      ru: {
        subtitle: 'Стратегическое целеполагание, внутренняя мотивация и привычки',
        formatBadge: 'Коучинг и системы результативности',
        overview: [
          'Устойчивая мотивация строится не на кратковременном вдохновении, а на ясной системе целей и привычек. Прокрастинация часто связана с эмоциональным сопротивлением.',
          'Модуль учит разбивать масштабные задачи на четкие шаги и двигаться вперед без выгорания.'
        ],
        methodology: 'Коучинг ICF, архитектура привычек, нейробиология мотивации и техники глубокого фокуса.',
        modules: [
          { title: 'Дизайн целей', desc: 'Превращение идей в пошаговый реалистичный план.' },
          { title: 'Работа с прокрастинацией', desc: 'Снятие эмоциональных блоков перед началом действий.' },
          { title: 'Управление фокусом', desc: 'Снижение информационного шума и работа в состоянии потока.' },
          { title: 'Архитектура привычек', desc: 'Создание ежедневных рутин, обеспечивающих стабильный рост.' }
        ],
        whoFor: [
          'Тем, кто хочет перейти от планов к регулярным действиям',
          'Желающим преодолеть привычку откладывать важное',
          'Стремящимся повысить личную продуктивность',
          'Всем, кто строит системную дисциплину'
        ],
        outcomes: [
          'Понятная дорожная карта достижения целей',
          'Уверенное преодоление прокрастинации',
          'Устойчивые полезные привычки',
          'Высокий уровень внутренней мотивации'
        ]
      }
    }
  },
  'stress-management': {
    image: AREA_IMAGES['stress-management'],
    relatedCategories: ['meditation', 'mindfulness', 'crisis-support'],
    translations: {
      az: {
        subtitle: 'Sinir sisteminin tənzimlənməsi, meditasiya və psixoloji balans',
        formatBadge: 'Mindfulness & Somatik Praktikalar',
        overview: [
          'Xroniki stress həm zehni aydınlığı azaldır, həm də fiziki sağlamlığa mənfi təsir göstərir. Daxili tarazlıq təkcə problemlərin olmamasından deyil, sinir sisteminin gərginlikdən sonra sakitləşə bilmək çevikliyindən asılıdır.',
          'Bu istiqamət elmi əsaslı nəfəs texnikaları, zehni fərqindəlik (Mindfulness), somatik rahatlama və kortizol səviyyəsini tənzimləyən günlük protokollar vasitəsilə daxili sükut yaratmağa kömək edir.'
        ],
        methodology: 'MBSR (Mindfulness-Based Stress Reduction), nəfəs tənzimləmə (Breathwork), somatik terapiya alətləri və bələdçili meditasiyalar.',
        modules: [
          { title: 'Sinir Sistemi və Stress Biologiyası', desc: 'Bədəndəki "vuruş və ya qaç" reaksiyasını anlamaq və sakitləşdirmək.' },
          { title: 'Nəfəs və Somatik Rahatlama', desc: 'Təşviş və panika anlarında dərhal təsir edən tənzimləmə texnikaları.' },
          { title: 'Mindfulness və Zehni Sükut', desc: 'Keçmişin peşmanlığı və gələcəyin narahatlığından "indi və burada" anına qayıtmaq.' },
          { title: 'Yuxu və Bərpa Gigiyenası', desc: 'Zehni yüklənmənin qarşısını alan sağlam gündəlik enerji bərpası.' }
        ],
        whoFor: [
          'Yüksək iş tempi və təzyiq altında çalışan mütəxəssislər',
          'Xroniki gərginlik, təşviş və ya yuxusuzluq yaşayanlar',
          'Daxili sakitlik və zehni bərpa vərdişləri qazanmaq istəyənlər',
          'Meditasiya və nəfəs praktikalarını elmi əsasla öyrənmək istəyənlər'
        ],
        outcomes: [
          'Stress anlarında sinir sistemini sürətlə sakitləşdirmək bacarığı',
          'Təşviş və zehni yorğunluqda nəzərəçarpacaq azalma',
          'Daha keyfiyyətli yuxu, enerji və zehni aydınlıq',
          'Gündəlik həyatda stabil daxili sükut və harmoniya'
        ]
      },
      en: {
        subtitle: 'Nervous system regulation, mindfulness, and restorative balance',
        formatBadge: 'Mindfulness & Somatic Balance',
        overview: [
          'Chronic stress dims cognitive clarity and depletes physical vitality. True inner balance comes not from avoiding difficulty, but from developing nervous system flexibility.',
          'Grounded in MBSR, breathwork science, and somatic grounding, this pathway gives practical tools to calm stress responses and restore steady inner quiet.'
        ],
        methodology: 'Mindfulness-Based Stress Reduction (MBSR), somatic grounding, vagal-toning breathwork, and guided meditation.',
        modules: [
          { title: 'Neurobiology of Stress', desc: 'Understanding fight-or-flight triggers and signaling safety to the nervous system.' },
          { title: 'Breathwork & Somatic Grounding', desc: 'Rapid physiological calming protocols during moments of anxiety or tension.' },
          { title: 'Mindful Presence', desc: 'Returning attention from rumination to calm, focused presence.' },
          { title: 'Deep Rest & Energy Recovery', desc: 'Establishing sustainable sleep and recovery rhythms.' }
        ],
        whoFor: [
          'Professionals navigating high-pressure workloads',
          'Individuals experiencing chronic stress or mental fatigue',
          'Learners wanting evidence-based meditation and breath practices',
          'Anyone seeking steady emotional calm'
        ],
        outcomes: [
          'Practical mastery of nervous system calming techniques',
          'Noticeable reduction in anxiety and mental overload',
          'Restored sleep quality and daily vitality',
          'Grounded inner calm under pressure'
        ]
      },
      tr: {
        subtitle: 'Sinir sistemi regülasyonu, farkındalık ve içsel denge',
        formatBadge: 'Mindfulness & Somatik Denge',
        overview: [
          'Kronik stres zihinsel berraklığı ve yaşam enerjisini tüketir. Gerçek denge, sinir sisteminin stres sonrası yeniden sükunete dönebilme esnekliğidir.',
          'Bilimsel nefes teknikleri ve mindfulness protokolleri ile zihinsel sakinlik oluşturmayı hedefler.'
        ],
        methodology: 'MBSR farkındalık protokolleri, nefes regülasyonu, somatik gevşeme ve rehberli meditasyonlar.',
        modules: [
          { title: 'Stres Nörobiyolojisi', desc: 'Bedenin stres tepkilerini anlama ve yatıştırma.' },
          { title: 'Nefes ve Somatik Gevşeme', desc: 'Kaygı anlarında hızlı etki eden regülasyon teknikleri.' },
          { title: 'Mindfulness Pratikleri', desc: 'Zihinsel gürültüden sıyrılıp ana odaklanma.' },
          { title: 'Uyku ve Enerji Onarımı', desc: 'Tükenmişliği önleyen sağlıklı dinlenme alışkanlıkları.' }
        ],
        whoFor: [
          'Yoğun iş temposu altında çalışanlar',
          'Kronik gerginlik veya kaygı yaşayan bireyler',
          'Bilimsel temelli meditasyon ve nefes öğrenmek isteyenler',
          'İçsel sükunetini korumak isteyen herkes'
        ],
        outcomes: [
          'Stres anlarında sinir sistemini hızla dengeleme',
          'Kaygı ve zihinsel yorgunlukta belirgin azalma',
          'Daha kaliteli uyku ve yüksek enerji',
          'Günlük yaşamda kalıcı içsel huzur'
        ]
      },
      ru: {
        subtitle: 'Регуляция нервной системы, майндфулнесс и внутренний баланс',
        formatBadge: 'Mindfulness и соматические практики',
        overview: [
          'Хронический стресс снижает ясность ума и истощает ресурсы организма. Настоящий баланс — это способность нервной системы гибко возвращаться в состояние покоя.',
          'С помощью научно обоснованных дыхательных техник и майндфулнесса вы научитесь снимать напряжение.'
        ],
        methodology: 'Протоколы MBSR, дыхательные практики, соматическое заземление и медитации.',
        modules: [
          { title: 'Нейробиология стресса', desc: 'Понимание реакций нервной системы и способы их мягкого снижения.' },
          { title: 'Дыхание и телесная разгрузка', desc: 'Быстрые техники успокоения при тревоге и перегрузке.' },
          { title: 'Практика присутствия', desc: 'Освобождение от навязчивых мыслей и возвращение в момент «здесь и сейчас».' },
          { title: 'Сон и восстановление', desc: 'Выстраивание режима качественного отдыха.' }
        ],
        whoFor: [
          'Специалистам в условиях высокой нагрузки',
          'Тем, кто испытывает хроническое напряжение или тревожность',
          'Желающим освоить научный подход к медитации',
          'Всем, кто ищет устойчивое внутреннее спокойствие'
        ],
        outcomes: [
          'Умение быстро возвращать спокойствие в сложных ситуациях',
          'Снижение уровня тревоги и ментальной усталости',
          'Улучшение качества сна и концентрации',
          'Стабильное ощущение внутреннего равновесия'
        ]
      }
    }
  },
  'confidence-boundaries': {
    image: AREA_IMAGES['confidence-boundaries'],
    relatedCategories: ['personal-growth', 'psychology', 'communication'],
    translations: {
      az: {
        subtitle: 'Sağlam özünəinam, "yox" demək sənəti və psixoloji sərhədlər',
        formatBadge: 'Asertivlik & Şəxsi Sərhədlər',
        overview: [
          'Özünəinam təkcə xarici görünüş və ya cəsarət nümayişi deyil; öz dəyərini daxildən hiss etmək və başqalarının təsdiqinə ehtiyac duymadan öz prinsiplərini qoruya bilməkdir. Sərhədləri olmayan insan zamanla başqalarının tələbləri altında özünü itirir.',
          'Bu istiqamət günahkarlıq hissi olmadan "yox" deməyi, manipulyasiyalara qarşı dayanıqlı olmağı, daxili tənqidçini sakitləşdirməyi və sağlam asertiv davranış qurmağı öyrədir.'
        ],
        methodology: 'Asertivlik təlimləri, Koqnitiv özünədəyər protokolları, sərhəd müəyyənetmə ssenariləri və daxili tənqidçi ilə iş.',
        modules: [
          { title: 'Şəxsi Dəyər və Daxili Tənqidçi', desc: 'Özünə qarşı sərt tənqidi səsi dəstəkləyici daxili dialoqla əvəz etmək.' },
          { title: 'Sağlam Psixoloji Sərhədlər', desc: 'Emosional, fiziki və zaman sərhədlərini müəyyənləşdirmək və qorumaq.' },
          { title: 'Günahkarlıq Olmadan "Yox" Demək', desc: 'Münasibətləri pozmadan öz hüquq və vaxtını müdafiə etmək.' },
          { title: 'Asertiv Duruş və İnamlı Qərarlar', desc: 'Şübhə və qorxulara baxmayaraq öz mövqeyini ləyaqətlə ifadə etmək.' }
        ],
        whoFor: [
          'Başqalarını incitməmək üçün daim öz istəklərindən imtina edənlər',
          '"Yox" deyəndə günahkarlıq hissi keçirən şəxslər',
          'Özünəgüvən və özünüqiymətləndirmə hissini möhkəmləndirmək istəyənlər',
          'Zərərli və manipulyativ münasibətlərdən özünü qorumaq istəyənlər'
        ],
        outcomes: [
          'Daxili özünəhörmət və sarsılmaz özünəinam hissi',
          'Aydın və hörmətçil şəkildə şəxsi sərhədlər çəkmək',
          'Başqalarının rəyi qarşısında həssaslığı azaltmaq',
          'Daha azad, ləyaqətli və balanslı həyat mövqeyi'
        ]
      },
      en: {
        subtitle: 'Grounded self-worth, assertiveness, and healthy personal boundaries',
        formatBadge: 'Assertiveness & Boundaries Workshop',
        overview: [
          'True confidence comes from knowing your worth from within rather than seeking constant approval. Without clear personal boundaries, individuals risk burnout and resentment.',
          'This domain builds assertive confidence, teaches how to say no calmly without guilt, quiets the inner critic, and protects emotional autonomy.'
        ],
        methodology: 'Assertive communication coaching, self-worth cognitive reframing, boundary role-play, and self-compassion tools.',
        modules: [
          { title: 'Quieting the Inner Critic', desc: 'Replacing self-doubt and harsh self-judgment with grounded confidence.' },
          { title: 'Mapping Personal Boundaries', desc: 'Defining clear emotional, time, and interpersonal limits.' },
          { title: 'Saying No Without Guilt', desc: 'Protecting priorities respectfully while preserving relationships.' },
          { title: 'Assertive Presence', desc: 'Standing firm in decisions and communicating boundaries clearly.' }
        ],
        whoFor: [
          'People-pleasers who frequently neglect their own needs',
          'Individuals feeling guilt when setting limits',
          'Professionals wanting stronger self-assurance in negotiations',
          'Anyone building healthier independence and self-respect'
        ],
        outcomes: [
          'Deep internal self-respect and assurance',
          'Clear, respectful boundary-setting in all areas of life',
          'Freedom from chronic guilt and over-accommodating',
          'Greater personal autonomy and respect from others'
        ]
      },
      tr: {
        subtitle: 'Sağlam özgüven, sınır koyma sanatı ve atılganlık',
        formatBadge: 'Atılganlık & Kişisel Sınırlar',
        overview: [
          'Gerçek özgüven, dış onay aramadan kendi değerini içten bilmekten geçer. Sınırları belirsiz olan birey zamanla başkalarının talepleri altında tükenir.',
          'Bu rota suçluluk duymadan "hayır" diyebilmeyi, iç eleştirmeni yatıştırmayı ve sağlıklı sınırlar çizmeyi öğretir.'
        ],
        methodology: 'Atılganlık koçluğu, öz değer çalışmaları, sınır belirleme senaryoları ve öz şefkat pratikleri.',
        modules: [
          { title: 'Öz Değer ve İç Eleştirmen', desc: 'Yargılayıcı iç sesi destekleyici bir özgüvene dönüştürme.' },
          { title: 'Sağlıklı Sınır Haritası', desc: 'Duygusal ve zamansal sınırları netleştirme.' },
          { title: 'Suçluluk Duymadan Hayır Demek', desc: 'İlişkileri zedelemeden kendi önceliklerini koruma.' },
          { title: 'Net ve Saygılı Duruş', desc: 'Kararlarında sağlam ve kararlı durabilme.' }
        ],
        whoFor: [
          'Başkalarını kırmamak için sürekli kendinden ödün verenler',
          'Hayır dediğinde suçluluk hisseden bireyler',
          'Özgüvenini ve öz saygısını güçlendirmek isteyenler',
          'Manipülatif ilişki dinamiklerinden korunmak isteyenler'
        ],
        outcomes: [
          'Sarsılmaz öz saygı ve içsel güven',
          'Net ve saygılı sınır koyma becerisi',
          'Gereksiz suçluluk duygusundan özgürleşme',
          'Daha dengeli ve özerk bir yaşam duruşu'
        ]
      },
      ru: {
        subtitle: 'Уверенность в себе, искусство говорить «нет» и личные границы',
        formatBadge: 'Ассертивность и личные границы',
        overview: [
          'Истинная уверенность основана на внутреннем ощущении собственной ценности, а не на внешнем одобрении. Отсутствие границ неизбежно приводит к выгоранию.',
          'Этот курс учит спокойно отказывать без чувства вины, работать с внутренним критиком и выстраивать уважительные границы.'
        ],
        methodology: 'Тренинги ассертивности, когнитивная работа с самооценкой и сценарии защиты границ.',
        modules: [
          { title: 'Работа с внутренним критиком', desc: 'Преобразование сомнений в уверенную внутреннюю опору.' },
          { title: 'Личные и эмоциональные границы', desc: 'Определение допустимого в работе и отношениях.' },
          { title: 'Отказ без чувства вины', desc: 'Умение говорить «нет» спокойно, твердо и уважительно.' },
          { title: 'Ассертивная позиция', desc: 'Уверенная защита своих интересов и решений.' }
        ],
        whoFor: [
          'Тем, кто часто жертвует своими интересами ради других',
          'Испытывающим вину при отказе',
          'Желающим укрепить самооценку и внутреннюю опору',
          'Тем, кто выстраивает зрелые отношения с окружающими'
        ],
        outcomes: [
          'Устойчивое самоуважение и внутренняя уверенность',
          'Четкие и экологичные границы во всех сферах',
          'Свобода от манипуляций и навязанной вины',
          'Зрелое и уверенное поведение'
        ]
      }
    }
  },
  'career-leadership': {
    image: AREA_IMAGES['career-leadership'],
    relatedCategories: ['coaching', 'eq', 'communication'],
    translations: {
      az: {
        subtitle: 'Strateji liderlik, komanda psixologiyası və peşəkar yüksəliş',
        formatBadge: 'Executive Kouçinq & Liderlik',
        overview: [
          'Müasir liderlik təkcə tapşırıqları bölmək deyil, insanları ilhamlandırmaq, qeyri-müəyyənlik şəraitində strateji qərarlar vermək və yüksək performanslı mədəniyyət qurmaqdır.',
          'Executive kouçinq və biznes psixologiyası əsasında qurulan bu istiqamət rəhbərlərə, sahibkarlara və karyera sıçrayışı hədəfləyən mütəxəssislərə nüfuzlu liderlik səriştələri qazandırır.'
        ],
        methodology: 'ICF Executive Coaching, liderlik psixologiyası, strateji qərarvermə modelləri və effektiv komanda idarəçiliyi.',
        modules: [
          { title: 'Autentik Liderlik Kimliyi', desc: 'Şəxsi nüfuz, etibar və vizyon formalaşdıran liderlik üslubunun qurulması.' },
          { title: 'Komanda Dinamikası və Motivasiya', desc: 'Komanda daxilində psixoloji təhlükəsizlik və məsuliyyət mədəniyyəti yaratmaq.' },
          { title: 'Strateji Qərarvermə və Böhran İdarəçiliyi', desc: 'Yüksək riskli vəziyyətlərdə soyuqqanlı və obyektiv qərarlar vermək.' },
          { title: 'Karyera Arxitekturası və Sıçrayış', desc: 'Peşəkar dəyərin artırılması, danışıqlar və yeni mərhələyə keçid.' }
        ],
        whoFor: [
          'Şirkət rəhbərləri, menecerlər və sahibkarlar',
          'Karyerasında növbəti mərhələyə yüksəlmək istəyən mütəxəssislər',
          'Komandası ilə daha güclü sinerji qurmaq istəyən liderlər',
          'Peşəkar nüfuzunu və strateji düşüncəsini gücləndirmək istəyənlər'
        ],
        outcomes: [
          'Daha güclü liderlik nüfuzu və təsir dairəsi',
          'Motivasiyalı, etibarlı və nəticə yönümlü komandalar qurmaq',
          'Böhran və dəyişiklik anlarında strateji çeviklik',
          'Aydın karyera yüksəlişi və peşəkar məmnuniyyət'
        ]
      },
      en: {
        subtitle: 'Strategic leadership, team psychology, and executive advancement',
        formatBadge: 'Executive Coaching & Leadership',
        overview: [
          'Modern leadership goes far beyond task management — it requires inspiring vision, clarity under uncertainty, and building cultures of psychological trust.',
          'Built on executive coaching and organizational psychology, this pathway empowers managers, founders, and ambitious professionals to elevate influence and performance.'
        ],
        methodology: 'ICF Executive Coaching, organizational psychology, strategic decision frameworks, and team leadership labs.',
        modules: [
          { title: 'Authentic Executive Presence', desc: 'Cultivating credibility, trust, and clear leadership vision.' },
          { title: 'Team Synergy & Psychological Safety', desc: 'Empowering teams toward ownership and peak collaboration.' },
          { title: 'Strategic Decision-Making', desc: 'Leading decisively through complexity, risk, and change.' },
          { title: 'Career Trajectory & Influence', desc: 'Positioning professional value and advancing into higher responsibility.' }
        ],
        whoFor: [
          'Executives, founders, and team managers',
          'High-potential professionals preparing for leadership roles',
          'Leaders seeking stronger team engagement and clarity',
          'Decision-makers navigating organizational growth'
        ],
        outcomes: [
          'Elevated executive presence and strategic influence',
          'High-trust, resilient, motivated teams',
          'Composure and rigor in high-stakes decisions',
          'Accelerated career progression'
        ]
      },
      tr: {
        subtitle: 'Stratejik liderlik, ekip psikolojisi ve kariyer sıçraması',
        formatBadge: 'Yönetici Koçluğu & Liderlik',
        overview: [
          'Modern liderlik sadece görev dağıtmak değil, belirsizlik içinde stratejik vizyon sunmak ve güven kültürü inşa etmektir.',
          'Yönetici koçluğu ve iş psikolojisi temelli bu program, liderlerin etki gücünü ve karar kalitesini artırır.'
        ],
        methodology: 'ICF Yönetici Koçluğu, örgütsel psikoloji, stratejik karar modelleri ve ekip dinamikleri.',
        modules: [
          { title: 'Otantik Liderlik Duruşu', desc: 'Güven ve ilham veren liderlik kimliği oluşturma.' },
          { title: 'Ekip Psikolojisi ve Güven', desc: 'Sorumluluk alan yüksek performanslı ekipler kurma.' },
          { title: 'Stratejik Karar Alma', desc: 'Risk ve kriz dönemlerinde soğukkanlı ve etkili yönetim.' },
          { title: 'Kariyer Mimarisi', desc: 'Profesyonel değeri yükselterek bir üst seviyeye geçiş.' }
        ],
        whoFor: [
          'Yöneticiler, girişimciler ve takım liderleri',
          'Kariyerinde bir üst pozisyona hazırlanmak isteyen uzmanlar',
          'Ekip verimliliğini artırmak isteyen liderler',
          'Stratejik düşünme becerisini geliştirmek isteyenler'
        ],
        outcomes: [
          'Güçlü liderlik duruşu ve ikna kapasitesi',
          'Uyumlu ve yüksek motivasyonlu ekipler',
          'Kriz anlarında doğru ve hızlı karar verme',
          'Sürdürülebilir kariyer başarısı'
        ]
      },
      ru: {
        subtitle: 'Стратегическое лидерство, психология команд и карьерный рост',
        formatBadge: 'Executive-коучинг и лидерство',
        overview: [
          'Современное лидерство — это способность вдохновлять, принимать точные решения в условиях неопределенности и формировать культуру доверия.',
          'Основанный на бизнес-психологии и executive-коучинге, этот модуль развивает управленческое влияние и стратегическое мышление.'
        ],
        methodology: 'Executive-коучинг ICF, организационная психология и стратегии принятия решений.',
        modules: [
          { title: 'Лидерское влияние', desc: 'Развитие харизмы, авторитета и ясного видения.' },
          { title: 'Динамика команды', desc: 'Создание атмосферы психологической безопасности и вовлеченности.' },
          { title: 'Решения в условиях риска', desc: 'Сохранение ясности ума в кризисных ситуациях.' },
          { title: 'Карьерная стратегия', desc: 'Масштабирование профессиональной ценности и рост.' }
        ],
        whoFor: [
          'Руководителям, предпринимателям и менеджерам',
          'Специалистам, готовящимся к руководящей роли',
          'Лидерам, развивающим эффективность команд',
          'Тем, кто стремится к профессиональному прорыву'
        ],
        outcomes: [
          'Уверенный лидерский авторитет и влияние',
          'Сплоченные и результативные команды',
          'Системный подход к сложным решениям',
          'Качественный карьерный рост'
        ]
      }
    }
  },
  'life-purpose-spiritual': {
    image: AREA_IMAGES['life-purpose-spiritual'],
    relatedCategories: ['spiritual', 'meditation', 'psychology'],
    translations: {
      az: {
        subtitle: 'Ekzistensial məna, şüurlu həyat tərzi və mənəvi bütövlük',
        formatBadge: 'Fəlsəfi & Mənəvi İnkişaf',
        overview: [
          'Maddi uğurlar və gündəlik nailiyyətlər bəzən insanın daxilindəki "Həyatımın əsl mənası nədir?" sualını cavabsız qoyur. Mənəvi inkişaf insanın xarici səs-küydən uzaqlaşıb öz varlığının dərin qatları ilə bütövləşmə prosesidir.',
          'Bu istiqamət ekzistensial psixologiya, dərin düşüncə (kontemplasiya) və daxili sülh praktikaları vasitəsilə insana həyatına məna qatan əsas qayəni tapmaqda və harmonik yaşamaqda bələdçilik edir.'
        ],
        methodology: 'Ekzistensial psixologiya, loqoterapiya prinsipləri, kontemplativ meditasiya və dəyər fəlsəfəsi.',
        modules: [
          { title: 'Ekzistensial Suallar və Həyat Qayəsi', desc: 'İnsanın dünyadakı rolunu və unikal missiyasını dərindən dərk etməsi.' },
          { title: 'Mənəvi Bütövlük və Daxili Sülh', desc: 'Ağıl, ürək və gündəlik əməllər arasında dərin harmoniya qurmaq.' },
          { title: 'Minnətdarlıq və Şüurlu Varlıq', desc: 'Həyatın hər mərhələsində məna görmək və daxili zənginlik hissini artırmaq.' },
          { title: 'Davamlı Şüurlu Həyat Tərzi', desc: 'Gündəlik təlaş içində mənəvi mərkəzi qoruyub saxlamaq.' }
        ],
        whoFor: [
          'Həyatının daha dərin mənasını və missiyasını axtaranlar',
          'Xarici nailiyyətlərə baxmayaraq daxili boşluq hiss edənlər',
          'Mənəvi sakitlik və fəlsəfi bütövlük qazanmaq istəyənlər',
          'Şüurlu, balanslı və mənalı ömür yaşamaq istəyən şəxslər'
        ],
        outcomes: [
          'Həyat məqsədi və şəxsi missiya ilə bağlı dərin aydınlıq',
          'Daxili boşluq və mənasızlıq hissindən azad olmaq',
          'Gündəlik çətinliklərə qarşı daha müdrik və sakit baxış',
          'Bütöv, mənalı və şüurlu həyat tərzi'
        ]
      },
      en: {
        subtitle: 'Existential meaning, conscious living, and inner wholeness',
        formatBadge: 'Existential & Spiritual Growth',
        overview: [
          'External achievements alone rarely answer the deeper human question of meaning and purpose. Spiritual and existential growth invites a return from surface noise to inner coherence.',
          'Drawing on existential psychology, logotherapy principles, and contemplative practice, this pathway guides individuals toward deep peace, purpose, and intentional living.'
        ],
        methodology: 'Existential psychology, logotherapy reflection, contemplative meditation, and values philosophy.',
        modules: [
          { title: 'Existential Clarity & Purpose', desc: 'Exploring personal meaning, legacy, and life direction.' },
          { title: 'Inner Coherence & Alignment', desc: 'Harmonizing thought, emotion, and daily action.' },
          { title: 'Presence & Gratitude', desc: 'Deepening inner richness beyond external circumstances.' },
          { title: 'Conscious Lifestyle Design', desc: 'Sustaining grounded inner peace amid modern pace.' }
        ],
        whoFor: [
          'Seekers exploring deeper purpose and meaning in life',
          'Achievers experiencing quiet inner emptiness despite success',
          'Individuals drawn to existential and contemplative wisdom',
          'Anyone cultivating a balanced, deeply meaningful life'
        ],
        outcomes: [
          'Profound clarity regarding life purpose and personal meaning',
          'Relief from existential restlessness',
          'Wiser, calmer perspective through life’s transitions',
          'Harmonious and intentional daily living'
        ]
      },
      tr: {
        subtitle: 'Varoluşsal anlam, bilinçli yaşam ve içsel bütünlük',
        formatBadge: 'Felsefi & Manevi Gelişim',
        overview: [
          'Dışsal başarılar bazen insanın içindeki temel anlam arayışını doyuramaz. Manevi gelişim, insanın kendi özüyle derin bir uyum ve bütünlük yakalama yolculuğudur.',
          'Varoluşçu psikoloji ve logoterapi temelli bu rota, yaşam amacını netleştirmeye ve bilge bir içsel sükunet geliştirmeye rehberlik eder.'
        ],
        methodology: 'Varoluşçu psikoloji, logoterapi ilkeleri, tefekkür/meditasyon ve değer felsefesi.',
        modules: [
          { title: 'Varoluşsal Anlam ve Yaşam Amacı', desc: 'Kişisel misyon ve derin yaşam yönünün keşfi.' },
          { title: 'İçsel Bütünlük', desc: 'Düşünce, duygu ve eylemler arasında tam uyum.' },
          { title: 'Şükran ve Bilinçli Farkındalık', desc: 'İçsel zenginliği koşullardan bağımsız kılmak.' },
          { title: 'Bilinçli Yaşam Pratiği', desc: 'Gündelik telaş içinde manevi merkezi koruma.' }
        ],
        whoFor: [
          'Yaşamının derin anlamını araştıranlar',
          'Başarılara rağmen içsel boşluk hisseden bireyler',
          'Manevi denge ve felsefi derinlik arayanlar',
          'Daha anlamlı ve bilinçli bir yaşam kurmak isteyenler'
        ],
        outcomes: [
          'Hayat amacı konusunda derin netlik',
          'Varoluşsal huzursuzluktan özgürleşme',
          'Hayat olaylarına karşı bilge ve sakin bir bakış',
          'Bütünlüklü ve anlam dolu yaşam tarzı'
        ]
      },
      ru: {
        subtitle: 'Экзистенциальный смысл, осознанная жизнь и духовная целостность',
        formatBadge: 'Философия и духовное развитие',
        overview: [
          'Внешние достижения не всегда отвечают на глубинный вопрос о смысле жизни. Духовное развитие — это путь к внутренней цельности и согласию с собой.',
          'Опираясь на экзистенциальную психологию и логотерапию, этот модуль помогает обрести истинное предназначение и мудрое спокойствие.'
        ],
        methodology: 'Экзистенциальная психология, принципы логотерапии, созерцательные практики и философия ценностей.',
        modules: [
          { title: 'Смысл и миссия жизни', desc: 'Глубокое осмысление своего пути и предназначения.' },
          { title: 'Внутренняя целостность', desc: 'Гармония между мыслями, чувствами и поступками.' },
          { title: 'Осознанность и благодарность', desc: 'Углубление внутренней полноты жизни.' },
          { title: 'Осознанный образ жизни', desc: 'Сохранение духовного центра в ритме современного мира.' }
        ],
        whoFor: [
          'Тем, кто ищет глубокий смысл и свое предназначение',
          'Испытывающим внутреннюю пустоту несмотря на внешние успехи',
          'Стремящимся к внутренней гармонии и мудрости',
          'Всем, кто выбирает осознанный и целостный путь'
        ],
        outcomes: [
          'Ясное ощущение смысла и жизненной миссии',
          'Освобождение от экзистенциальной тревоги',
          'Мудрый и спокойный взгляд на перемены',
          'Гармоничный и наполненный образ жизни'
        ]
      }
    }
  }
};

const CANONICAL_KEYS_BY_INDEX = [
  'self-discovery',
  'emotional-intelligence',
  'relationships-communication',
  'goals-motivation',
  'stress-management',
  'confidence-boundaries',
  'career-leadership',
  'life-purpose-spiritual'
];

export function resolveAreaCanonicalKey(areaItem) {
  if (!areaItem) return 'self-discovery';
  const rawId = String(areaItem.id || areaItem.canonicalId || '').trim();
  if (rawId && AREA_DETAILS_DATA[rawId]) return rawId;

  const t = String(
    areaItem.title ||
    areaItem.translations?.az?.title ||
    areaItem.translations?.en?.title ||
    ''
  ).toLowerCase();

  if (t.includes('tanıma') || t.includes('fərqindəlik') || t.includes('self-discovery') || t.includes('awareness')) return 'self-discovery';
  if (t.includes('emosional') || t.includes('zəka') || t.includes('emotional')) return 'emotional-intelligence';
  if (t.includes('münasibət') || t.includes('ünsiyyət') || t.includes('relationship') || t.includes('communication')) return 'relationships-communication';
  if (t.includes('həyat') || t.includes('mənəvi') || t.includes('spiritual') || t.includes('life purpose')) return 'life-purpose-spiritual';
  if (t.includes('məqsəd') || t.includes('motivasiya') || t.includes('goals') || t.includes('motivation')) return 'goals-motivation';
  if (t.includes('stress') || t.includes('tarazlıq') || t.includes('balance')) return 'stress-management';
  if (t.includes('özünəinam') || t.includes('sərhəd') || t.includes('confidence') || t.includes('boundaries')) return 'confidence-boundaries';
  if (t.includes('karyera') || t.includes('liderlik') || t.includes('career') || t.includes('leadership')) return 'career-leadership';

  const numMatch = String(areaItem.number || '').match(/\d+/);
  if (numMatch) {
    const idx = parseInt(numMatch[0], 10) - 1;
    if (CANONICAL_KEYS_BY_INDEX[idx]) return CANONICAL_KEYS_BY_INDEX[idx];
  }

  return 'self-discovery';
}

export function getAreaDetail(areaItem, lang = 'az', defaultLang = 'az') {
  if (!areaItem) return null;
  const id = resolveAreaCanonicalKey(areaItem);
  const entry = AREA_DETAILS_DATA[id] || AREA_DETAILS_DATA['self-discovery'];
  const trans = entry?.translations?.[lang] || entry?.translations?.[defaultLang] || entry?.translations?.az || {};
  const fallbackImage = '/images/about-main.jpg';

  return {
    id,
    image: areaItem.image || entry?.image || AREA_IMAGES[id] || fallbackImage,
    fallbackImage,
    relatedCategories: entry?.relatedCategories || [],
    subtitle: trans.subtitle || '',
    formatBadge: trans.formatBadge || '',
    overview: Array.isArray(trans.overview) ? trans.overview : [],
    methodology: trans.methodology || '',
    modules: Array.isArray(trans.modules) ? trans.modules : [],
    whoFor: Array.isArray(trans.whoFor) ? trans.whoFor : [],
    outcomes: Array.isArray(trans.outcomes) ? trans.outcomes : []
  };
}
