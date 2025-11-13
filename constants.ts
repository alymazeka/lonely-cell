import type { ThemeFont, StoryLength, MusicTrack } from './types';

export const GENRES: string[] = [
  'خيال علمي',
  'فانتازيا',
  'رعب',
  'رومانسي',
  'تاريخي',
  'مغامرة',
  'كوميدي',
  'دراما',
  'غموض'
];

export const STYLES: string[] = [
  'وصفي',
  'شاعري',
  'فكاهي',
  'درامي',
  'رسمي',
  'سريع الإيقاع',
  'سردي بسيط'
];

export const STORY_LENGTHS: StoryLength[] = [
  { label: 'ومضة قصصية', value: 'حوالي 150 كلمة' },
  { label: 'قصة قصيرة', value: 'حوالي 500 كلمة' },
  { label: 'قصة متوسطة', value: 'حوالي 1000 كلمة' },
  { label: 'فصل من رواية', value: 'حوالي 1500 كلمة' },
];

export const HYPER_DRAMA_STYLE = 'أسلوب أدبي درامي فائق التأثير';

export const REWRITE_STYLES: string[] = [
  'تبسيط النص (لغة أسهل)',
  'جعله أكثر وصفاً وتفصيلاً',
  'تحويله إلى أسلوب فكاهي',
  'جعله أكثر دراماتيكية وتشويقاً',
  'أسلوب مؤثر وأدبي',
  HYPER_DRAMA_STYLE,
  'تغيير منظور السرد',
  'تلخيص القصة',
  'إكمال القصة وجعلها أكثر درامية وقصة أطول'
];

export const CONTINUATION_STYLES: string[] = [
    'أكثر درامية وتشويقاً',
    'تطور كوميدي',
    'نهاية سعيدة',
    'نهاية مفاجئة',
    'بناء العالم وتوسيع الأحداث',
    'حوار عميق بين الشخصيات'
];

export const CONTINUATION_LENGTHS: string[] = [
    'فقرة قصيرة',
    'عدة فقرات (متوسط)',
    'فصل طويل'
];

export const ARTICLE_TONES: string[] = [
    'إعلامي',
    'تحليلي',
    'إقناعي',
    'رسمي',
    'غير رسمي',
    'صحفي'
];

export const ARTICLE_REWRITE_STYLES: string[] = [
    'تبسيط النص',
    'جعله أكثر احترافية',
    'تلخيص المقال',
    'توسيع وشرح النقاط',
    'تغيير النبرة إلى (إقناعي)',
    'إضافة مصادر واقتباسات (وهمية)'
];

export const ARTICLE_LENGTHS: string[] = [
    'قصير (حوالي 300 كلمة)',
    'متوسط (حوالي 700 كلمة)',
    'طويل (حوالي 1500 كلمة)'
];


export const FONTS = [
  { name: 'Amiri (أميري)', family: "'Amiri', serif" },
  { name: 'Scheherazade (شهرزاد)', family: "'Scheherazade New', serif" },
  { name: 'Tajawal (تَجوال)', family: "'Tajawal', sans-serif" },
  { name: 'Cairo (القاهرة)', family: "'Cairo', sans-serif" },
  { name: 'Lalezar (لالزار)', family: "'Lalezar', cursive" },
  { name: 'Reem Kufi (ريم كوفي)', family: "'Reem Kufi', sans-serif" },
  { name: 'Lora', family: "'Lora', serif" },
  { name: 'Merriweather', family: "'Merriweather', serif" },
  { name: 'Playfair Display', family: "'Playfair Display', serif" },
  { name: 'EB Garamond', family: "'EB Garamond', serif" },
  { name: 'Cinzel Decorative', family: "'Cinzel Decorative', cursive" },
  { name: 'Uncial Antiqua', family: "'Uncial Antiqua', cursive" },
];

export const THEME_FONTS: { [key: string]: ThemeFont } = {
  magic: {
    keywords: ['سحر', 'سحري', 'تعويذة', 'أسطورة', 'خرافي', 'تنين', 'جني', 'غامض', 'عجائب', 'وهم', 'لعنة'],
    fontFamily: "'Cinzel Decorative', cursive",
  },
  romance: {
    keywords: ['حب', 'عشق', 'قلب', 'شوق', 'حبيب', 'قبلة', 'عناق', 'همس', 'نظرة', 'شغف'],
    fontFamily: "'Scheherazade New', serif",
  },
  action: {
    keywords: ['معركة', 'قتال', 'سيف', 'حرب', 'صراع', 'خطر', 'انفجار', 'مطاردة', 'هروب', 'صرخة'],
    fontFamily: "'Tajawal', sans-serif",
  },
  historical: {
    keywords: ['تاريخ', 'قديم', 'أجداد', 'قلعة', 'إمبراطورية', 'مملكة', 'عهد'],
    fontFamily: "'Uncial Antiqua', cursive",
  },
  dialogue: {
    isDialogue: (paragraph: string) => /^\s*["'«-–—]/.test(paragraph),
    fontFamily: "'EB Garamond', serif",
  }
};

export const THEMATIC_MUSIC_TRACKS: MusicTrack[] = [
    { name: 'هدوء المكتبة', url: 'https://storage.googleapis.com/vimeo-test/music.mp3' },
    { name: 'غابة غامضة', url: 'https://storage.googleapis.com/magentadata/js/sound/demos/melody.mp3' },
    { name: 'معركة ملحمية', url: 'https://storage.googleapis.com/magentadata/js/sound/demos/drums.mp3' },
    { name: 'لحظة رومانسية', url: 'https://storage.googleapis.com/magentadata/js/sound/demos/bass.mp3' },
    { name: 'مغامرة مثيرة', url: 'https://storage.googleapis.com/tfjs-models/demos/arbitrary-style-transfer/style-transfer-sound.mp3' },
];


export const DRAMATIC_EFFECTS_OPTIONS = [
  {
    title: '١. المؤثرات النصية والأسلوبية',
    sections: [
      {
        title: 'التوازن العاطفي',
        options: [
          { key: 'textual_shortLongSentences', label: 'التناوب بين الجمل القصيرة والطويلة', promptInstruction: '- التوازن العاطفي: قم بالتناوب بين الجمل القصيرة المفعمة بالتوتر والجمل الطويلة الوصفية.' },
          { key: 'textual_rhetoricalQuestions', label: 'استخدام الاستفهام الإنكاري', promptInstruction: '- الاستفهام الإنكاري: استخدمه في الذروات العاطفية لتعميق التأثير.' },
          { key: 'textual_dramaticRepetition', label: 'التكرار الدرامي للنقاط المحورية', promptInstruction: '- التكرار الدرامي: كرر جملة أو فكرة محورية لترسيخها في ذهن القارئ.' },
        ],
      },
      {
        title: 'الصور البلاغية',
        options: [
          { key: 'textual_emotionalSimiles', label: 'التشبيهات العاطفية', promptInstruction: '- التشبيهات العاطفية: استخدم تشبيهات تصف المشاعر (مثال: "دموع كاللآلئ المتساقطة").' },
          { key: 'textual_affectingMetonymy', label: 'الكنايات المؤثرة', promptInstruction: '- الكنايات المؤثرة: استخدم الكناية لوصف حالة شعورية (مثال: "غرفة تئن تحت وطأة الذكريات").' },
          { key: 'textual_innovativeMetaphors', label: 'الاستعارات المبتكرة', promptInstruction: '- الاستعارات المبتكرة: ابتكر استعارات فريدة (مثال: "قلبي مرسى للسفن الغارقة").' },
        ],
      },
      {
        title: 'تقنيات السرد',
        options: [
          { key: 'textual_flashback', label: 'العودة إلى الماضي (Flashback)', promptInstruction: '- الفلاشباك: استخدم العودة إلى الماضي للكشف عن معلومات مهمة في لحظات التأمل.' },
          { key: 'textual_foreshadowing', label: 'الاستباق (Foreshadowing)', promptInstruction: '- الاستباق: أضف تلميحات خفية للأحداث المستقبلية لزيادة التشويق.' },
          { key: 'textual_streamOfConsciousness', label: 'تيار الوعي', promptInstruction: '- تيار الوعي: استخدم هذه التقنية لتصوير الفوضى العاطفية والأفكار المتدافعة للشخصية.' },
        ],
      },
    ],
  },
  {
    title: '٢. المؤثرات البصرية والتصميم',
    sections: [
      {
        title: 'أنظمة الألوان العاطفية',
        options: [
          { key: 'visual_coldColors', label: 'الألوان الباردة (للوحدة والحزن)', promptInstruction: '- الألوان الباردة: صف المشاهد باستخدام لوحة ألوان باردة (أزرق، رمادي) للتعبير عن الوحدة.' },
          { key: 'visual_warmColors', label: 'الألوان الدافئة (للذكريات والأمل)', promptInstruction: '- الألوان الدافئة: صف المشاهد باستخدام لوحة ألوان دافئة (ذهبي، كريمي) للتعبير عن الأمل.' },
          { key: 'visual_sharpContrasts', label: 'التباينات الحادة (للصدمات)', promptInstruction: '- التباينات الحادة: استخدم تباينات لونية حادة (مثل ضوء وظل) للتعبير عن الصدمات.' },
        ],
      },
      {
        title: 'الرموز البصرية',
        options: [
          { key: 'visual_brokenClocks', label: 'الساعات المكسورة (للوقت المتوقف)', promptInstruction: '- الرموز البصرية: أدرج رمز "الساعة المكسورة" للإشارة إلى توقف الزمن أو لحظة مصيرية.' },
          { key: 'visual_closedDoors', label: 'الأبواب المغلقة (للفرص الضائعة)', promptInstruction: '- الرموز البصرية: استخدم "الأبواب المغلقة" كرمز للفرص الضائعة أو الأسرار.' },
          { key: 'visual_rain', label: 'الأمطار (للتطهير والتحول)', promptInstruction: '- الرموز البصرية: استخدم "المطر" كرمز للتطهير العاطفي أو التحول.' },
        ],
      },
    ],
  },
  {
    title: '٣. المؤثرات السمعية والخيالية',
    sections: [
      {
        title: 'الموسيقى التخيلية',
        options: [
          { key: 'auditory_sadPiano', label: 'مقطوعات بيانو حزينة', promptInstruction: '- الموسيقى التخيلية: أشر إلى وجود "مقطوعة بيانو حزينة" في الخلفية للمشاهد الهادئة.' },
          { key: 'auditory_acceleratedRhythms', label: 'إيقاعات متسارعة للتوتر', promptInstruction: '- الموسيقى التخيلية: صف "إيقاعات متسارعة" لتصعيد التوتر والصراع.' },
          { key: 'auditory_dramaticSilence', label: 'صمت درامي للصدمات', promptInstruction: '- الصمت الدرامي: استخدم "الصمت المفاجئ" للتأكيد على لحظات الصدمة.' },
        ],
      },
      {
        title: 'المؤثرات الصوتية',
        options: [
          { key: 'auditory_heartbeats', label: 'دقات القلب المسموعة', promptInstruction: '- المؤثرات الصوتية: صف صوت "دقات قلب مسموعة" في لحظات الخوف أو الترقب.' },
          { key: 'auditory_rainSounds', label: 'صوت المطر للخلفية', promptInstruction: '- المؤثرات الصوتية: استخدم "صوت المطر" كخلفية عاطفية للمشاهد.' },
          { key: 'auditory_echoes', label: 'أصداء الأصوات للذكريات', promptInstruction: '- المؤثرات الصوتية: استخدم "أصداء الأصوات" عند وصف الذكريات.' },
        ],
      },
    ],
  },
    {
    title: '٤. تقنيات بناء الشخصيات',
    sections: [
      {
        title: 'التطور العاطفي',
        options: [
          { key: 'character_emotionMap', label: 'رسم خريطة المشاعر للشخصية', promptInstruction: '- خريطة المشاعر: تتبع مشاعر الشخصية الرئيسية بوضوح خلال القصة.' },
          { key: 'character_transformation', label: 'التحول من الضعف إلى القوة أو العكس', promptInstruction: '- التحول العاطفي: أظهر تحول الشخصية من حالة عاطفية إلى أخرى (مثل الضعف إلى القوة).' },
          { key: 'character_internalConflict', label: 'الصراع الداخلي المسموع', promptInstruction: '- الصراع الداخلي: اجعل الصراع الداخلي للشخصية واضحًا للقارئ من خلال أفكارها.' },
        ],
      },
      {
        title: 'الحوار المعبر',
        options: [
          { key: 'character_conciseDialogue', label: 'حوارات مقتضبة في لحظات التوتر', promptInstruction: '- الحوار المقتضب: استخدم حوارات قصيرة ومباشرة في لحظات التوتر.' },
          { key: 'character_deepDialogue', label: 'حوارات طويلة وعميقة', promptInstruction: '- الحوار العميق: استخدم حوارات طويلة للكشف عن الشخصيات في لحظات التقارب.' },
          { key: 'character_meaningfulSilence', label: 'الصمت الذي ينطق', promptInstruction: '- الصمت المعبر: استخدم الصمت كأداة حوار قوية بين الشخصيات.' },
        ],
      },
    ],
  },
  {
    title: '٥. مؤثرات الذروة والعقدة',
    sections: [
        {
        title: 'بناء التوقعات',
        options: [
            { key: 'climax_gradualBuildup', label: 'التمهيد التدريجي للحدث الرئيسي', promptInstruction: '- بناء التوقعات: مهد للذروة تدريجيًا بدلاً من الوصول إليها فجأة.' },
            { key: 'climax_subtleHints', label: 'الإيحاءات الخفية قبل الكارثة', promptInstruction: '- الإيحاءات الخفية: أضف تلميحات صغيرة لما سيحدث قبل وقوعه.' },
            { key: 'climax_silenceBeforeStorm', label: 'لحظة الصمت قبل العاصفة', promptInstruction: '- الصمت قبل العاصفة: اخلق لحظة هدوء تام مباشرة قبل الحدث الرئيسي.' },
        ],
        },
        {
        title: 'تقنيات المفاجأة',
        options: [
            { key: 'climax_unexpectedTurns', label: 'الانعطافات غير المتوقعة', promptInstruction: '- الانعطافات المفاجئة: قم بتضمين انعطاف غير متوقع في الأحداث.' },
            { key: 'climax_lateRevelation', label: 'الكشف المتأخر عن الحقائق', promptInstruction: '- الكشف المتأخر: اكشف عن حقيقة مهمة في وقت متأخر من القصة.' },
            { key: 'climax_appearanceVsReality', label: 'التضاد بين الظاهر والباطن', promptInstruction: '- التضاد: أظهر التناقض بين ما يبدو عليه الأمر وما هو عليه في الحقيقة.' },
        ],
        },
    ],
  },
    {
    title: '٦. المؤثرات النفسية',
    sections: [
        {
        title: 'استثارة المشاعر',
        options: [
            { key: 'psychological_childhoodMemories', label: 'استدعاء ذكريات الطفولة', promptInstruction: '- استثارة المشاعر: قم باستدعاء ذكريات من طفولة الشخصية للتأثير على القارئ.' },
            { key: 'psychological_scentAndEmotion', label: 'الربط بين الروائح والمشاعر', promptInstruction: '- الروائح والمشاعر: استخدم وصف الروائح لإثارة استجابة عاطفية.' },
            { key: 'psychological_memorablePlaces', label: 'الأماكن التي تحمل ذكريات', promptInstruction: '- الأماكن والذكريات: اجعل الأماكن في القصة مرتبطة بذكريات قوية.' },
        ],
        },
        {
        title: 'تقنيات التعاطف',
        options: [
            { key: 'psychological_readerFeelsCharacter', label: 'جعل القارئ يشعر بما تشعر به الشخصية', promptInstruction: '- تقنيات التعاطف: اكتب بطريقة تجعل القارئ يتبنى مشاعر الشخصية.' },
            { key: 'psychological_emotionalPronouns', label: 'استخدام ضمائر تخاطب المشاعر', promptInstruction: '- الضمائر العاطفية: استخدم ضمائر مثل "أنت" في الوصف الداخلي لمخاطبة القارئ.' },
            { key: 'psychological_deepSensoryDescription', label: 'الوصف الحسي العميق', promptInstruction: '- الوصف الحسي: استخدم وصفًا حسيًا عميقًا (لمس، شم، سمع) لغمر القارئ.' },
        ],
        },
    ],
    },
    {
    title: '٧. مؤثرات الخاتمة',
    sections: [
        {
        title: 'النهايات المتعددة',
        options: [
            { key: 'conclusion_openEnding', label: 'النهاية المفتوحة للتفكير', promptInstruction: '- النهاية المفتوحة: اترك النهاية مفتوحة للتأويل.' },
            { key: 'conclusion_circularEnding', label: 'النهاية الدائرية (العودة للبداية)', promptInstruction: '- النهاية الدائرية: اجعل نهاية القصة تعود إلى نقطة البداية بشكل ما.' },
            { key: 'conclusion_transformativeEnding', label: 'النهاية التحولية (شخصية جديدة)', promptInstruction: '- النهاية التحولية: أظهر كيف تغيرت الشخصية بشكل جذري في النهاية.' },
        ],
        },
        {
        title: 'التأثير الباقي',
        options: [
            { key: 'conclusion_memorableLastSentences', label: 'جمل ختامية تعلق في الذهن', promptInstruction: '- الجمل الختامية: اكتب جملة أخيرة قوية ومؤثرة.' },
            { key: 'conclusion_subtleLessons', label: 'الدروس المستفادة بلطف', promptInstruction: '- الدروس المستفادة: اطرح الدروس المستفادة بشكل غير مباشر.' },
            { key: 'conclusion_thoughtProvokingQuestions', label: 'أسئلة تدفع للتأمل', promptInstruction: '- أسئلة للتأمل: اختتم القصة بسؤال يترك القارئ يفكر.' },
        ],
        },
    ],
    },
    {
    title: '٨. مؤثرات خاصة',
    sections: [
        {
        title: 'تقنيات كسر التوقعات',
        options: [
            { key: 'special_roleReversal', label: 'قلب الأدوار بين الشخصيات', promptInstruction: '- كسر التوقعات: قم بقلب الأدوار المتوقعة بين الشخصيات (البطل يصبح الشرير مثلاً).' },
            { key: 'special_hiddenAspects', label: 'الكشف عن جوانب مخفية', promptInstruction: '- كسر التوقعات: اكشف عن جانب مخفي أو غير متوقع من شخصية ما.' },
            { key: 'special_weaknessToStrength', label: 'تحويل الضعف إلى قوة', promptInstruction: '- كسر التوقعات: أظهر كيف يمكن لنقطة ضعف الشخصية أن تصبح مصدر قوتها.' },
        ],
        },
        {
        title: 'المؤثرات الحسية',
        options: [
            { key: 'special_textureDescription', label: 'وصف الملمس (خشن، ناعم)', promptInstruction: '- المؤثرات الحسية: ركز على وصف الملمس (مثل ملمس القماش أو برودة المعدن).' },
            { key: 'special_scentDescription', label: 'وصف الروائح (عطر، رطوبة)', promptInstruction: '- المؤثرات الحسية: ركز على وصف الروائح (مثل رائحة المطر أو عطر قديم).' },
            { key: 'special_soundDescription', label: 'وصف الأصوات (همس، صراخ)', promptInstruction: '- المؤثرات الحسية: ركز على وصف الأصوات الدقيقة (مثل همس الريح أو صرير الباب).' },
        ],
        },
    ],
    },
];