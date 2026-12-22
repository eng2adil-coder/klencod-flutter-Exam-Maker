// المواد الدراسية السبع والنماذج الجاهزة
window.ExamTemplates = {
  subjects: [
    { id: 'الرياضيات', label: 'الرياضيات', dir: 'rtl' },
    { id: 'الفيزياء', label: 'الفيزياء', dir: 'rtl' },
    { id: 'الكيمياء', label: 'الكيمياء', dir: 'rtl' },
    { id: 'اللغة العربية', label: 'اللغة العربية', dir: 'rtl' },
    { id: 'اللغة الإنكليزية', label: 'اللغة الإنكليزية', dir: 'ltr' },
    { id: 'التربية الإسلامية', label: 'التربية الإسلامية', dir: 'rtl' },
    { id: 'الاجتماعيات', label: 'الاجتماعيات', dir: 'rtl' }
  ],

  questionTypeLabels: {
    essay: 'سؤال مقالي / عادي',
    branches: 'فروع (أ، ب، ج)',
    mcq: 'اختر من متعدد',
    tf: 'صح أم خطأ',
    fill: 'أكمل الفراغات',
    definitions: 'تعاريف (نقاط أفقية)',
    poetry: 'أبيات شعرية',
    quran: 'آية قرآنية / حديث',
    passage: 'قطعة خارجية',
    section: 'عنوان قسم'
  },

  arabicBranchLetters: ['أ', 'ب', 'ج', 'د', 'هـ', 'و'],
  englishBranchLetters: ['A', 'B', 'C', 'D', 'E', 'F'],

  getSampleExams() {
    const today = '2026-11-29';
    return [
      {
        id: 'sample-math-1',
        docName: 'نموذج رياضيات (الصف الرابع الإعدادي)',
        subject: 'الرياضيات',
        dir: 'rtl',
        basmala: 'بسم الله الرحمن الرحيم',
        ministry: 'جمهورية العراق - وزارة التربية',
        school: 'إعدادية الأمل النموذجية',
        examTitle: 'أسئلة الامتحان الشهري الأول',
        grade: 'الرابع الإعدادي (العلمي)',
        term: '2026 - 2027',
        date: '2026 / 11 / 29',
        time: 'ساعة ونصف',
        teacher: 'أ. محمد علي',
        totalMarksOverride: '',
        note: 'ملاحظة: أجب عن جميع الأسئلة (لكل سؤال 20 درجة)',
        footer: 'مع تمنياتي لكم بالنجاح والتوفيق',
        logo: '',
        createdAt: today,
        updatedAt: today,
        questions: [
          {
            id: 'q1',
            type: 'branches',
            marks: 20,
            text: 'أجب عن فرعين مما يأتي:',
            items: [
              'جد ناتج المقدار التالي بأبسط صورة: [frac:x² - 9|x - 3] + [sqrt:16x²] عندما x ≠ 3',
              'حل المعادلة التالية في مجموعة الأعداد الحقيقية ℝ: 2x² - 5x + 2 = 0',
              'جد ميل المستقيم المار بالنقطتين A(2, 5) و B(-1, -4) ثم اكتب معادلته.'
            ],
            image: '',
            imageSize: 'medium'
          },
          {
            id: 'q2',
            type: 'mcq',
            marks: 20,
            text: 'اختر الإجابة الصحيحة لكل مما يأتي:',
            items: [
              'قيمة المقدار sin(30°) + cos(60°) تساوي: ( أ- 1   ب- [frac:1|2]   ج- 2   د- 0 )',
              'مجموعة حل المتباينة 3x - 6 ≥ 0 هي: ( أ- x ≥ 2   ب- x ≤ 2   ج- x > 3   د- x < -2 )',
              'قيمة [sqrt:81] + [frac:10|2] تساوي: ( أ- 12   ب- 14   ج- 15   د- 19 )',
              'المسافة بين النقطتين (0,0) و (3,4) تساوي: ( أ- 7   ب- 5   ج- 12   د- [sqrt:7] )'
            ],
            image: '',
            imageSize: 'medium'
          },
          {
            id: 'q3',
            type: 'essay',
            marks: 20,
            text: 'إذا كان مثلث ABC قائم الزاوية في B، وكان طول الضلع AB = 6 cm وطول الضلع BC = 8 cm، جد طول الوتر AC ثم جد قيمة كل من sin(A) و cos(A) و tan(A).',
            items: [],
            image: '',
            imageSize: 'medium'
          },
          {
            id: 'q4',
            type: 'tf',
            marks: 20,
            text: 'ضع كلمة (صح) أو (خطأ) أمام العبارات الآتية مع تصحيح الخطأ إن وجد:',
            items: [
              'العدد [sqrt:2] هو عدد نسبي ينتمي إلى Q.',
              'حاصل ضرب ميلي مستقيمين متعامدين يساوي (-1).',
              'مجموع زوايا المثلث الداخلية يساوي 180°.',
              'المعادلة x² + 4 = 0 لها حلان حقيقيان مختلفان.'
            ],
            image: '',
            imageSize: 'medium'
          },
          {
            id: 'q5',
            type: 'fill',
            marks: 20,
            text: 'املأ الفراغات الآتية بما يناسبها:',
            items: [
              'إذا كانت f(x) = 3x + 4 فإن قيمة f(2) تساوي ....................',
              'قيمة π التقريبية تساوي ....................',
              'إذا توازى مستقيمان فإن ميليهما ....................',
              'مربع مجموع حدين (a + b)² يساوي ....................'
            ],
            image: '',
            imageSize: 'medium'
          }
        ]
      },
      {
        id: 'sample-eng-1',
        docName: 'نموذج لغة إنكليزية (الثالث المتوسط)',
        subject: 'اللغة الإنكليزية',
        dir: 'ltr',
        basmala: 'In the Name of Allah',
        ministry: 'Republic of Iraq - Ministry of Education',
        school: 'Al-Amal Intermediate School',
        examTitle: 'Monthly English Examination',
        grade: '3rd Intermediate',
        term: '2026 - 2027',
        date: '29 / 11 / 2026',
        time: '1.5 Hours',
        teacher: 'Mr. Ali Hassan',
        totalMarksOverride: '',
        note: 'Note: Answer ALL questions clearly. (20 Marks for each question)',
        footer: 'Good Luck',
        logo: '',
        createdAt: today,
        updatedAt: today,
        questions: [
          {
            id: 'eq1',
            type: 'passage',
            marks: 20,
            text: 'Q1: Read the following passage carefully and answer the questions below:',
            passageText: 'Tariq is a clever student who lives in Mosul with his family. Every morning, he wakes up at six o\'clock, eats his breakfast, and walks to school with his best friend Zaid. His favourite subjects are English and Physics because he wants to become a software engineer in the future.',
            items: [
              'Where does Tariq live?',
              'How does he go to school every morning?',
              'What are Tariq\'s favourite subjects?',
              'Tariq wants to become a doctor in the future. (True / False)'
            ],
            image: '',
            imageSize: 'medium'
          },
          {
            id: 'eq2',
            type: 'branches',
            marks: 20,
            text: 'Grammar and Functions: Do as required (Choose 4):',
            items: [
              'She (go) to school every day. (Correct the verb)',
              'He is tall. He can play basketball. (Join using: so)',
              'Ali wrote a nice story yesterday. (Change into negative)',
              '15:10 (Tell the time)',
              'Define a mechanic. (Use: repairs cars)'
            ],
            image: '',
            imageSize: 'medium'
          },
          {
            id: 'eq3',
            type: 'mcq',
            marks: 20,
            text: 'Choose the correct word between brackets:',
            items: [
              'There (is / are) many books on the shelf.',
              'Cars have airbags (so / to) protect passengers.',
              'I prefer (reading / to read) historical novels.',
              'Mosul is (big / bigger) than Dohuk.'
            ],
            image: '',
            imageSize: 'medium'
          },
          {
            id: 'eq4',
            type: 'fill',
            marks: 20,
            text: 'Spelling & Punctuation: Complete the following:',
            items: [
              'good × bad  ;  expensive × ....................',
              'play → played  ;  write → ....................',
              'Iraq → Iraqi  ;  France → ....................',
              'Re-write with punctuation: ali and ahmed went to baghdad on monday'
            ],
            image: '',
            imageSize: 'medium'
          },
          {
            id: 'eq5',
            type: 'essay',
            marks: 20,
            text: 'Written Component: Write a short paragraph (50–70 words) describing your best friend (appearance, personality, and hobbies).',
            items: [],
            image: '',
            imageSize: 'medium'
          }
        ]
      },
      {
        id: 'sample-ar-1',
        docName: 'نموذج لغة عربية (الرابع الإعدادي)',
        subject: 'اللغة العربية',
        dir: 'rtl',
        basmala: 'بسم الله الرحمن الرحيم',
        ministry: 'جمهورية العراق - وزارة التربية',
        school: 'إعدادية الأمل النموذجية',
        examTitle: 'أسئلة امتحان اللغة العربية',
        grade: 'الرابع الإعدادي',
        term: '2026 - 2027',
        date: '2026 / 11 / 29',
        time: 'ساعتان',
        teacher: 'أ. حيدر كريم',
        totalMarksOverride: '',
        note: 'ملاحظة: أجب عن جميع الأسئلة بخط واضح ومرتب',
        footer: 'مع تمنياتي لكم بالنجاح والتوفيق',
        logo: '',
        createdAt: today,
        updatedAt: today,
        questions: [
          {
            id: 'aq1',
            type: 'quran',
            marks: 25,
            text: 'قواعد اللغة العربية: اقرأ النص القرآني الكريم ثم أجب عما يليه:',
            quranText: 'قال تعالى: ﴿ وَقَضَىٰ رَبُّكَ أَلَّا تَعْبُدُوا إِلَّا إِيَّاهُ وَبِالْوَالِدَيْنِ إِحْسَانًا ﴾',
            items: [
              'استخرج الفعل الماضي والمضارع من الآية الكريمة مبيناً علامة بنائه أو إعرابه.',
              'أعرب ما تحته خط: (رَبُّكَ)، (إِحْسَانًا).'
            ],
            image: '',
            imageSize: 'medium'
          },
          {
            id: 'aq2',
            type: 'poetry',
            marks: 25,
            text: 'الأدب والنصوص: تأمل البيتين الشعريين ثم أجب عن الأسئلة:',
            poetryLines: [
              { sadr: 'على قدرِ أهلِ العزمِ تأتي العزائمُ', ajuz: 'وتأتي على قدرِ الكرامِ المكارمُ' },
              { sadr: 'وتعظمُ في عينِ الصغيرِ صغارُها', ajuz: 'وتصغرُ في عينِ العظيمِ العظائمُ' }
            ],
            items: [
              'من قائل هذين البيتين؟ وإلى أي عصر أدبي ينتمي؟',
              'اشرح البيت الأول بأسلوبك الأدبي، ثم اكتب بيتين آخرين تحفظهما للشاعر.'
            ],
            image: '',
            imageSize: 'medium'
          },
          {
            id: 'aq3',
            type: 'branches',
            marks: 25,
            text: 'أجب عن فرعين فقط:',
            items: [
              'ما المقصود بالميزان الصرفي؟ زن الكلمات الآتية: (انتصر، استخرج، قِفْ).',
              'هاتِ جملاً مفيدة لما يأتي: (فعل مضارع مجزوم بحذف حرف العلة، فعل أمر مبني على حذف النون).',
              'اذكر ثلاث خصائص يمتاز بها الشعر في العصر الجاهلي.'
            ],
            image: '',
            imageSize: 'medium'
          },
          {
            id: 'aq4',
            type: 'essay',
            marks: 25,
            text: 'الإنشاء: اكتب في أحد الموضوعين الآتيين:\n1- العلم نورٌ تُبنى به الأوطان وتنهض به الأمم.\n2- برّ الوالدين وأثره في توفيق الإنسان وسعادته.',
            items: [],
            image: '',
            imageSize: 'medium'
          }
        ]
      },
      {
        id: 'sample-chem-1',
        docName: 'امتحان الكيمياء الشهري',
        subject: 'الكيمياء',
        dir: 'rtl',
        basmala: 'بسم الله الرحمن الرحيم',
        ministry: 'جمهورية العراق - وزارة التربية',
        school: 'ثانوية المتميزين',
        examTitle: 'أسئلة امتحان الكيمياء',
        grade: 'الخامس العلمي',
        term: '2026 - 2027',
        date: '2026 / 11 / 29',
        time: 'ساعة ونصف',
        teacher: 'أ. سارة محمود',
        totalMarksOverride: '',
        note: 'ملاحظة: أجب عن جميع الأسئلة (الكتل الذرية: H=1, O=16, C=12, Na=23)',
        footer: 'مع تمنياتي لكم بالموفقية والنجاح',
        logo: '',
        createdAt: today,
        updatedAt: today,
        questions: [
          {
            id: 'cq1',
            type: 'branches',
            marks: 40,
            text: 'أكمل ووازن المعادلات الكيميائية الآتية:',
            items: [
              'NaOH + HCl → .................... + ....................',
              'CaCO₃ [arrow:Δ] CaO + ....................↑',
              'N₂ + 3H₂ ⇌ ....................',
              '2H₂ + O₂ → ....................'
            ],
            image: '',
            imageSize: 'medium'
          },
          {
            id: 'cq2',
            type: 'essay',
            marks: 30,
            text: 'احسب الكتلة المولية لمركب حامض الكبريتيك H₂SO₄ علماً أن الكتل الذرية (H=1, S=32, O=16)، ثم احسب عدد المولات الموجودة في 49g منه.',
            items: [],
            image: '',
            imageSize: 'medium'
          },
          {
            id: 'cq3',
            type: 'fill',
            marks: 30,
            text: 'أكمل الفراغات الآتية:',
            items: [
              'العدد الذري للعنصر يمثل عدد .................... في نواة الذرة.',
              'تسمى الآصرة التي تنشأ نتيجة المشاركة بزوج إلكتروني بالآصرة ....................',
              'قيمة الأس الهيدروجيني (pH) للماء النقي المتعادل تساوي ....................'
            ],
            image: '',
            imageSize: 'medium'
          }
        ]
      },
      {
        id: 'sample-phys-1',
        docName: 'نموذج الفيزياء (الثالث المتوسط)',
        subject: 'الفيزياء',
        dir: 'rtl',
        basmala: 'بسم الله الرحمن الرحيم',
        ministry: 'جمهورية العراق - وزارة التربية',
        school: 'متوسطة النجاح للبنين',
        examTitle: 'أسئلة امتحان الفيزياء',
        grade: 'الثالث المتوسط',
        term: '2026 - 2027',
        date: '2026 / 11 / 29',
        time: 'ساعة ونصف',
        teacher: 'أ. عمر خالد',
        totalMarksOverride: '',
        note: 'ملاحظة: أجب عن جميع الأسئلة مع ذكر الوحدات القياسية',
        footer: 'تمنياتي لكم بالنجاح الباهر',
        logo: '',
        createdAt: today,
        updatedAt: today,
        questions: [
          {
            id: 'pq1',
            type: 'essay',
            marks: 35,
            text: 'مقاومتان (R₁ = 6 Ω) و (R₂ = 3 Ω) رُبطتا مع بعضهما على التوازي، ثم رُبطت المجموعة عبر مصدر فرق جهده الكهربائي (12 V). احسب:\n1- مقدار المقاومة المكافئة للمجموعة (R_eq).\n2- التيار المنساب في كل مقاومة والتيار الكلي للدائرة.',
            items: [],
            image: '',
            imageSize: 'medium'
          },
          {
            id: 'pq2',
            type: 'branches',
            marks: 35,
            text: 'علّل ما يأتي تعليلاً علمياً دقيقاً:',
            items: [
              'تُربط الأجهزة الكهربائية المنزلية مع بعضها على التوازي.',
              'تُجهز سيارات نقل الوقود بسلاسل معدنية في مؤخرتها تلامس الأرض.',
              'تُصنع أسلاك التوصيل الكهربائي من النحاس.'
            ],
            image: '',
            imageSize: 'medium'
          },
          {
            id: 'pq3',
            type: 'mcq',
            marks: 30,
            text: 'اختر الإجابة الصحيحة مما بين الأقواس:',
            items: [
              'وحدة قياس المقاومة الكهربائية هي: ( الأوم Ω / الأمبير A / الفولت V / الواط W )',
              'يُستخدم جهاز الأميتر لقياس: ( فرق الجهد / التيار الكهربائي / القدرة / الشحنة )',
              'القدرة الكهربائية تُعطى بالعلاقة: ( P = I × V  /  P = [frac:V|I]  /  P = I × R )'
            ],
            image: '',
            imageSize: 'medium'
          }
        ]
      },
      {
        id: 'sample-isl-1',
        docName: 'نموذج التربية الإسلامية',
        subject: 'التربية الإسلامية',
        dir: 'rtl',
        basmala: 'بسم الله الرحمن الرحيم',
        ministry: 'جمهورية العراق - وزارة التربية',
        school: 'إعدادية النور النموذجية',
        examTitle: 'أسئلة امتحان التربية الإسلامية',
        grade: 'السادس الإعدادي',
        term: '2026 - 2027',
        date: '2026 / 11 / 29',
        time: 'ساعة ونصف',
        teacher: 'أ. عبد الله صالح',
        totalMarksOverride: '',
        note: 'ملاحظة: أجب عن جميع الأسئلة بدقة ووضوح',
        footer: 'وفقكم الله لكل خير',
        logo: '',
        createdAt: today,
        updatedAt: today,
        questions: [
          {
            id: 'iq1',
            type: 'quran',
            marks: 35,
            text: 'أحكام التلاوة والحفظ: اقرأ قوله تعالى ثم أجب:',
            quranText: 'قال تعالى: ﴿ يَا أَيُّهَا الَّذِينَ آمَنُوا اتَّقُوا اللَّهَ وَقُولُوا قَوْلًا سَدِيدًا ﴾',
            items: [
              'بيّن حكم النون الساكنة والتنوين في قوله تعالى: (قَوْلًا سَدِيدًا) مع ذكر السبب.',
              'ما معنى كلمة (سديداً)؟ وما أثر الصدق والقول السديد في صلاح المجتمع؟'
            ],
            image: '',
            imageSize: 'medium'
          },
          {
            id: 'iq2',
            type: 'quran',
            marks: 35,
            text: 'الحديث النبوي الشريف:',
            quranText: 'قال رسول الله ﷺ: « إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى »',
            items: [
              'اشرح الحديث النبوي الشريف مبيناً مكانة الإخلاص في قبول الأعمال.',
              'اذكر ثلاثاً من أبرز ما يُرشد إليه الحديث الشريف.'
            ],
            image: '',
            imageSize: 'medium'
          },
          {
            id: 'iq3',
            type: 'branches',
            marks: 30,
            text: 'الأبحاث والتهذيب: أجب عما يأتي:',
            items: [
              'عرّف التسامح واذكر أثره في تقوية الروابط الاجتماعية.',
              'عدّد أربعة من حقوق الجار في الإسلام.'
            ],
            image: '',
            imageSize: 'medium'
          }
        ]
      },
      {
        id: 'sample-social-1',
        docName: 'نموذج الاجتماعيات (الثالث المتوسط)',
        subject: 'الاجتماعيات',
        dir: 'rtl',
        basmala: 'بسم الله الرحمن الرحيم',
        ministry: 'جمهورية العراق - وزارة التربية',
        school: 'متوسطة الرافدين النموذجية',
        examTitle: 'أسئلة امتحان الاجتماعيات',
        grade: 'الثالث المتوسط',
        term: '2026 - 2027',
        date: '2026 / 12 / 22',
        time: 'ساعتان',
        teacher: 'أ. علي محمود',
        totalMarksOverride: '',
        note: 'ملاحظة: أجب عن أربعة أسئلة فقط ولكل سؤال 25 درجة',
        footer: 'مع تمنياتي لكم بالتوفيق والنجاح',
        logo: '',
        createdAt: today,
        updatedAt: today,
        questions: [
          {
            id: 'sq1',
            type: 'definitions',
            marks: 25,
            text: 'عرّف أربعاً مما يأتي:',
            items: ['السهل الرسوبي', 'شط العرب', 'سد الموصل', 'الهضبة الغربية', 'جبال حصاروست'],
            image: '',
            imageSize: 'medium'
          },
          {
            id: 'sq2',
            type: 'branches',
            marks: 25,
            text: 'علّل ما يأتي تعليلاً علمياً:',
            items: [
              'تتميز المنطقة الجبلية في العراق بوفرة الأمطار واعتدال درجات الحرارة صيفاً.',
              'يُعد السهل الرسوبي من أكثر مناطق العراق كثافةً سكانية.',
              'أهمية الموقع الجغرافي للعراق بين قارات العالم القديم.'
            ],
            image: '',
            imageSize: 'medium'
          },
          {
            id: 'sq3',
            type: 'fill',
            marks: 25,
            text: 'أكمل الفراغات الآتية بما يناسبها:',
            items: [
              'يلتقي نهرا دجلة والفرات عند مدينة .................... لتكوين شط العرب.',
              'أعلى قمة جبلية في العراق هي قمة .................... في سلسلة جبال حصاروست.',
              'يمتاز مناخ المنطقة الصحراوية في العراق بارتفاع درجات الحرارة و.................... الأمطار.'
            ],
            image: '',
            imageSize: 'medium'
          },
          {
            id: 'sq4',
            type: 'branches',
            marks: 25,
            text: 'التاريخ والوطنية: أجب عما يأتي:',
            items: [
              'اذكر أبرز العوامل التي ساعدت على قيام حضارة وادي الرافدين.',
              'بيّن ثلاثة من واجبات المواطن تجاه وطنه ومجتمعه.'
            ],
            image: '',
            imageSize: 'medium'
          }
        ]
      }
    ];
  }
};
