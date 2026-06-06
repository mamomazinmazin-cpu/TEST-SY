import { SyrianSubject, QuestionBankItem, ExamTemplate, AppSettings } from "./types";

export const initialSubjects: SyrianSubject[] = [
  // Grade 9 (الصف التاسع)
  { id: "sub-9-1", name: "الرياضيات", grade: "الصف التاسع", units: ["الجبر - الأعداد والكسور", "الهندسة - مبرهنة تاليس", "الجبر - جملة معادلتين", "الهندسة - العلاقات العددية في المثلث القائم"] },
  { id: "sub-9-2", name: "العلوم العامة", grade: "الصف التاسع", units: ["التنسيق الوظيفي (العصبي)", "صحة التكاثر", "الحس والمستقبلات"] },
  { id: "sub-9-3", name: "الفيزياء", grade: "الصف التاسع", units: ["الحركة والقوة", "الطاقة والعمل", "المغناطيسية والكهرباء"] },
  { id: "sub-9-4", name: "الكيمياء", grade: "الصف التاسع", units: ["المحاليل المائية", "التفاعلات الكيميائية", "الحموض والأسس"] },
  { id: "sub-9-5", name: "اللغة العربية", grade: "الصف التاسع", units: ["مهارات التحدث والقراءة", "القواعد والنحو (المنصوبات والتوكيد)", "التعبير الكتابي الإبداعي"] },
  { id: "sub-9-6", name: "اللغة الإنكليزية", grade: "الصف التاسع", units: ["Module 1: Youth & Education", "Module 2: Health & Safety", "Grammar: Passives & Conditionals"] },
  { id: "sub-9-7", name: "اللغة الفرنسية", grade: "الصف التاسع", units: ["Dossier 1: Culture & Civilisation", "Dossier 2: Environnement", "Grammar: L'imparfait"] },
  { id: "sub-9-8", name: "الاجتماعيات", grade: "الصف التاسع", units: ["التاريخ - حضارات بلاد الشام", "الجغرافيا - سورية الطبيعية واقتصادها", "التربية الوطنية - المجتمع المدني"] },
  { id: "sub-9-9", name: "التربية الدينية", grade: "الصف التاسع", units: ["أحكام التجويد والتلاوة", "العقائد والأخلاق", "سير الأعلام والحديث الشريف"] },

  // Baccalaureate Scientific (بكالوريا علمي)
  { id: "sub-sci-1", name: "الرياضيات", grade: "بكالوريا علمي", units: ["الجبر - الأعداد العقدية", "التحليل - النهايات والاستمرار", "الهندسة - الأشعة في الفراغ", "التحليل - التكامل والاشتقاق"] },
  { id: "sub-sci-2", name: "الفيزياء", grade: "بكالوريا علمي", units: ["النواس المرن ونواس الفتل", "التيار المتناوب الجيبي", "النسبية والفيزياء الحديثة"] },
  { id: "sub-sci-3", name: "الكيمياء", grade: "بكالوريا علمي", units: ["السرعة والتوازن الكيميائي", "كيمياء الغازات والمحاليل الحمضية", "الكيمياء العضوية (الغيلان والحموض الكربوكسيلية)"] },
  { id: "sub-sci-4", name: "العلوم", grade: "بكالوريا علمي", units: ["التنسيق العصبي والهرموني", "التكاثر لدى النبات والإنسان", "الوراثة والتطور العصبي"] },
  { id: "sub-sci-5", name: "اللغة العربية", grade: "بكالوريا علمي", units: ["الأدب والاهتمامات القومية", "الأدب الاجتماعي والمذهب السريالي", "البلاغة العروضية وتطبيقات الإعراب"] },
  { id: "sub-sci-6", name: "اللغة الإنكليزية", grade: "بكالوريا علمي", units: ["Unit 1: Globalization", "Unit 2: Scientific Discoveries", "Grammar: Modals & Perfect Aspect"] },
  { id: "sub-sci-7", name: "اللغة الفرنسية", grade: "بكالوريا علمي", units: ["Dossier 1: Progrès technique", "Dossier 2: Biodiversité", "Grammar: Plus-que-parfait"] },
  { id: "sub-sci-8", name: "التربية الدينية", grade: "بكالوريا علمي", units: ["منهج التفكير الفقهي", "القيام والحضارة الإسلامية", "النصوص القرآنية والأحاديث"] },

  // Baccalaureate Literary (بكالوريا أدبي)
  { id: "sub-lit-1", name: "اللغة العربية", grade: "بكالوريا أدبي", units: ["الشعر القديم والحديث", "قضايا وطنية وقومية", "النقد الأدبي والمدارس الفكرية"] },
  { id: "sub-lit-2", name: "التاريخ", grade: "بكالوريا أدبي", units: ["أوضاع العرب في العهد العثماني", "اليقظة العربية وحركات التحرر", "تاريخ سورية المعاصر والثورة السورية الكبرى"] },
  { id: "sub-lit-3", name: "الجغرافيا", grade: "بكالوريا أدبي", units: ["الجيومورفولوجيا في سورية", "المناخ والموارد المائية والتربة السورية", "السكان والأمن الغذائي السوري"] },
  { id: "sub-lit-4", name: "الفلسفة", grade: "بكالوريا أدبي", units: ["نظرية المعرفة والمنطق", "الفلسفة الأخلاقية والجمال", "فلسفة الفكر العربي المعاصر"] },
  { id: "sub-lit-5", name: "اللغة الإنكليزية", grade: "بكالوريا أدبي", units: ["Unit 1: Social Systems", "Unit 2: Literature & Art", "Grammar: Active & Passive Voice"] },
  { id: "sub-lit-6", name: "اللغة الفرنسية", grade: "بكالوريا أدبي", units: ["Dossier 1: Arts et Médias", "Dossier 2: Philosophie de la vie", "Grammar: Le conditionnel"] },
  { id: "sub-lit-7", name: "التربية الدينية", grade: "بكالوريا أدبي", units: ["مقاصد الشريعة الإسلامية", "الموازنة الفقهية والفتاوى العصرية", "الأخلاق ومكانتها"] }
];

export const initialQuestionBank: QuestionBankItem[] = [
  // Mathematics Grade 9
  {
    id: "qb-9-1",
    text: "في الشكل المجاور، إذا كانت المستقيمات DE و BC متوازية، وكان AD=3 و DB=6 و AE=2، احسب طول القطعة AC بتطبيق عكس مبرهنة تاليس.",
    type: "problems",
    correctAnswer: "نطبق مبرهنة تاليس في المثلث: AD/AB = AE/AC => 3/(3+6) = 2/AC => AC = (9 * 2) / 3 = 6.",
    points: 60,
    difficulty: "متوسط",
    subject: "الرياضيات",
    grade: "الصف التاسع",
    unit: "الهندسة - مبرهنة تاليس",
    dateAdded: "2026-05-10",
    answerGuideline: "درجة لكتابة النسبة الصحيحة، درجتان للتعويض، درجتان للحساب النهائي الصحيح.",
    illustrationPlaceholder: "رسم لمثلث ABC يقطعه مستقيم مواز للقاعدة BC ومتقاطع مع الضلعين في D و E."
  },
  {
    id: "qb-9-2",
    text: "ما هو القاسم المشترك الأكبر (GCD) للعددين 360 و 120؟",
    type: "mcqs",
    options: ["120", "60", "240", "30"],
    correctAnswer: "120",
    points: 40,
    difficulty: "سهل",
    subject: "الرياضيات",
    grade: "الصف التاسع",
    unit: "الجبر - الأعداد والكسور",
    dateAdded: "2026-05-12"
  },
  {
    id: "qb-9-3",
    text: "في المثلث القائم، مربع طول الوتر يساوي مجموع مربعي طولي الضلعين القائمين.",
    type: "true_false",
    correctAnswer: "صح",
    points: 20,
    difficulty: "سهل",
    subject: "الرياضيات",
    grade: "الصف التاسع",
    unit: "الهندسة - العلاقات العددية في المثلث القائم",
    dateAdded: "2026-05-15"
  },

  // Chemistry Grade 9
  {
    id: "qb-9-4",
    text: "أكمل الفراغ بما يناسبه: عند تفاعل حمض الكبريت المخفف مع برادة الحديد، يتصاعد غاز ....... وتتشكل كبريتات الحديد الثنائي.",
    type: "fill_blanks",
    correctAnswer: "الهيدروجين (H2)",
    points: 20,
    difficulty: "سهل",
    subject: "الكيمياء",
    grade: "الصف التاسع",
    unit: "التفاعلات الكيميائية",
    dateAdded: "2026-05-20"
  },

  // Arabic Grade 12 (Baccalaureate Sci/Lit)
  {
    id: "qb-12-1",
    text: "قال الشاعر عمر بن أبي ربيعة في الغزل العذري الشريف:\nأمِن آلِ نُعمٍ أَنتَ غادٍ فَمُبتَكِرْ ... غَداةَ غَدٍ أَم رائِحٌ فَمُهَجِّرْ\nاستخرج من البيت السابق أسلوباً إنشائياً مبيناً نوعه وغرضه الإنشائي.",
    type: "explain",
    correctAnswer: "الأسلوب الإنشائي: 'أمن آل نعم أنت غادٍ؟'. نوعه: إنشائي طلبي بصيغة الاستفهام. غرضه: إظهار التحسر والتشوق للقاء.",
    points: 50,
    difficulty: "متوسط",
    subject: "اللغة العربية",
    grade: "بكالوريا علمي",
    unit: "الاهتمامات القومية والأدب والوطن",
    dateAdded: "2026-05-22",
    answerGuideline: "25 درجة مخصصة لتحديد الأسلوب 'أمن آل نعم..'، 15 درجة لنوعه 'استفهام'، 10 درجات لتحديد الغرض."
  },
  {
    id: "qb-12-2",
    text: "اعرب ما تحته خط إعراب مفردات وما بين قوسين إعراب جمل في البيت التالي: \nأرى وطني (يمرّ بليلة غضبى) فمدّوا له السواعدَ عارية.",
    type: "essay",
    correctAnswer: "جملة (يمر بليلة غضبى): جملة فعلية في محل نصب حال للمبتدأ الموصوف أو الاسم المعرفة المعمى وطني.\nعارية: حال منصوبة وعلامة نصبها الفتحة الظاهرة على آخرها.",
    points: 60,
    difficulty: "صعب",
    subject: "اللغة العربية",
    grade: "بكالوريا علمي",
    unit: "الأدب والاهتمامات القومية",
    dateAdded: "2026-05-25"
  },

  // Physics Baccalaureate Scientific
  {
    id: "qb-12-3",
    text: "نواس مرن يتألف من سلك نابض كتلته مهملة وحلقته k = 40 N/m معلق به جسم كتلته m = 0.4 kg. يتم إزاحته عن وضع توازنه بمقدار Xmax = 10 cm ثم يترك بدون سرعة ابتدائية.\nاحسب النبض الخاص للنواس والدور الخاص واكتب المعادلة العامة للحركة.",
    type: "problems",
    correctAnswer: "النبض الخاص ω0 = √(k/m) = √(40/0.4) = √100 = 10 rad/s.\nالدور الخاص T0 = 2π / ω0 = 2π / 10 = 0.2π ثانية.\nشروط البدء: عند t=0 لدينا X=Xmax=0.1 m و v=0 مما يعني أن الطور الابتدائي φ = 0 rad. المعادلة العامة: X(t) = 0.1 cos(10t).",
    points: 120,
    difficulty: "صعب",
    subject: "الفيزياء",
    grade: "بكالوريا علمي",
    unit: "النواس المرن ونواس الفتل",
    dateAdded: "2026-05-28",
    answerGuideline: "40 درجة للنبض الخاص مع التعويض والواحدة، 40 درجة للدور الخاص، 40 درجة لاستنتاج المطال وكتابة التابع الزمني."
  },

  // Philosophy Baccalaureate Literary
  {
    id: "qb-12-4",
    text: "علل انتشار المذهب العقلي العقلاني لدى الفيلسوف رينيه ديكارت وارتباط المنهج بالشك المنهجي.",
    type: "explain",
    correctAnswer: "لأن ديكارت أراد أن يبسط العلوم على قواعد عقلية يقينية واضحة لا تقبل الشك، فاستخدم الشك المنهجي كوسيلة للوصول إلى الحقيقة الراسخة: 'أنا أفكر إذن أنا موجود' (الكوجيتو).",
    points: 80,
    difficulty: "متوسط",
    subject: "الفلسفة",
    grade: "بكالوريا أدبي",
    unit: "نظرية المعرفة والمنطق",
    dateAdded: "2026-05-30"
  }
];

export const initialTemplates: ExamTemplate[] = [
  {
    id: "t-1",
    name: "قالب الامتحان الوطني للرياضيات (تاسع)",
    description: "قالب متوازن للشهادة الإعدادية بناء على المعايير المعتمدة بوزراء التربية السورية.",
    grade: "الصف التاسع",
    subject: "الرياضيات",
    totalScore: 600,
    distribution: {
      mcqs: 30,
      true_false: 20,
      fill_blanks: 10,
      matching: 10,
      ordering: 0,
      essay: 10,
      problems: 20,
      explain: 0,
      deduction: 0,
      image_based: 0
    }
  },
  {
    id: "t-2",
    name: "قالب امتحانات الفيزياء والبكالوريات العلمية المطور",
    description: "توازن تام مع التركيز على المسائل الحسابية المتقدمة والتعليلات العلمية والنظرية.",
    grade: "بكالوريا علمي",
    subject: "الفيزياء",
    totalScore: 400,
    distribution: {
      mcqs: 25,
      true_false: 15,
      fill_blanks: 10,
      matching: 0,
      ordering: 0,
      essay: 10,
      problems: 30,
      explain: 10,
      deduction: 0,
      image_based: 0
    }
  }
];

export const defaultSettings: AppSettings = {
  theme: "light",
  fontSize: "base",
  institutionName: "الجمهورية العربية السورية",
  schoolName: "ثانوية الباسل للمتفوقين",
  teacherName: "الأستاذ خالد الأحمد",
  defaultWatermarkText: "صانع الاختبارات الشامل 2026",
  watermarkOpacity: 0.12,
  watermarkSize: 24,
  headerLogoUrl: "", // no custom logo initially
  headerLogoWidth: 60, // default width in pixels
  useFallbackAI: false
};
