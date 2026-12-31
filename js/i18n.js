"use strict";

const APP_LANGUAGES = [
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "zh-Hans", name: "中文（普通话，简体）", flag: "🇨🇳" },
  { code: "hi", name: "हिन्दी", flag: "🇮🇳" },
  { code: "es", name: "Español", flag: "🇪🇸" },
  { code: "ar", name: "العربية الفصحى", flag: "🇸🇦" },
  { code: "pt-BR", name: "Português", flag: "🇵🇹/🇧🇷" },
];
const APP_LANGUAGE_CODES = new Set(APP_LANGUAGES.map(({ code }) => code));
const APP_TRANSLATIONS = {
  "zh-Hans": {
    Search: "搜索", Play: "开始", Settings: "设置", Display: "显示", Night: "夜间模式",
    "Map labels": "地图标签", "Turn off to practise on a blank map": "关闭后可在空白地图上练习",
    "Reduce motion": "减少动画", "Fewer animations and instant map moves": "减少动画并立即移动地图",
    Units: "单位", Quiz: "测验", "Direction hints": "方向提示",
    "On map questions, a wrong tap shows an arrow toward the answer. Two tries, less XP": "地图题答错后会显示指向答案的箭头。只有两次机会，经验值较少",
    Sound: "声音", "Sound effects": "音效", Progress: "进度", "Back up": "备份",
    "Save your progress to a file": "将进度保存到文件", Download: "下载", Restore: "恢复",
    "Load progress from a backup file": "从备份文件恢复进度", "Choose file": "选择文件",
    Reset: "重置", "Erase XP, mastery and achievements": "清除经验值、熟练度和成就",
    Language: "语言", Automatic: "自动", "Detected from your browser. You can change it anytime.": "根据浏览器语言自动检测。你可以随时更改。",
    Countries: "国家", States: "州和省", "Game type": "游戏类型", Region: "地区", Include: "包括",
    "Small islands": "小岛屿", Territories: "属地", Waters: "水域", Questions: "题数", Timer: "计时器",
    "Start Game": "开始游戏", "Daily challenge": "每日挑战", "Back to level": "返回等级",
    Close: "关闭", "Map view": "地图视图", Locate: "定位", Identify: "识别",
    Capitals: "首都", Flags: "国旗", Languages: "语言", Currencies: "货币", Neighbors: "邻国",
    Neighbours: "邻国", Mixed: "混合", Coasts: "海岸", Find: "寻找", "Enlarge the flag": "放大国旗",
    "End quiz": "结束测验", "Seconds left": "剩余秒数", "Map labels on": "地图标签已开启",
    "Blank map: labels off": "空白地图：标签已关闭", "Progress restored": "进度已恢复",
    "That file is not a GeoSynapse backup": "该文件不是 GeoSynapse 备份", "Backup downloaded": "备份已下载",
    "Progress erased": "进度已清除", "No audio for this one": "此内容没有音频",
    "Too few places in this mix, add a region": "此组合中的地点太少，请添加一个地区",
    "Game type": "游戏类型", "Find 6 countries on the map": "在地图上找出6个国家",
    "Name 6 highlighted countries": "识别6个高亮国家", "Name 6 capitals": "识别6个首都",
    "Recognise 6 flags": "识别6面国旗", "Place 6 languages": "找出6种语言",
    "Match 6 currencies": "配对6种货币", "Find 6 neighbors": "找出6个邻国",
    "Find the country on the map": "在地图上找出国家", "Name the highlighted country": "识别高亮国家",
    "Pick each country's capital": "选择每个国家的首都", "Name the country from its flag": "根据国旗识别国家",
    "Find where a language is official": "找出该语言的官方使用地区", "Pick each country's currency": "选择每个国家的货币",
    "Spot the country that shares a border": "找出接壤国家", "A bit of everything": "各种类型混合",
    departments: "省", department: "省", divisions: "行政区", division: "行政区",
    provinces: "省份", province: "省份", regions: "地区", region: "地区",
    districts: "地区", district: "地区", counties: "县", county: "县",
    municipalities: "市", municipality: "市", states: "州", state: "州",
    governorates: "省", governorate: "省", prefectures: "县", prefecture: "县",
    Pando: "潘多", Beni: "贝尼", Bolivia: "玻利维亚",
  },
  hi: {
    Search: "खोजें", Play: "खेलें", Settings: "सेटिंग्स", Display: "प्रदर्शन", Night: "रात मोड",
    "Map labels": "मानचित्र लेबल", "Turn off to practise on a blank map": "खाली मानचित्र पर अभ्यास करने के लिए बंद करें",
    "Reduce motion": "गतिशीलता कम करें", "Fewer animations and instant map moves": "कम एनिमेशन और मानचित्र तुरंत चलेगा",
    Units: "इकाइयाँ", Quiz: "प्रश्नोत्तरी", "Direction hints": "दिशा संकेत",
    "On map questions, a wrong tap shows an arrow toward the answer. Two tries, less XP": "मानचित्र वाले प्रश्नों में गलत टैप पर उत्तर की दिशा में तीर दिखेगा। दो प्रयास और कम XP",
    Sound: "ध्वनि", "Sound effects": "ध्वनि प्रभाव", Progress: "प्रगति", "Back up": "बैकअप लें",
    "Save your progress to a file": "अपनी प्रगति फ़ाइल में सहेजें", Download: "डाउनलोड", Restore: "पुनर्स्थापित करें",
    "Load progress from a backup file": "बैकअप फ़ाइल से प्रगति लोड करें", "Choose file": "फ़ाइल चुनें",
    Reset: "रीसेट", "Erase XP, mastery and achievements": "XP, महारत और उपलब्धियाँ मिटाएँ",
    Language: "भाषा", Automatic: "स्वचालित", "Detected from your browser. You can change it anytime.": "आपके ब्राउज़र से अपने-आप पहचानी गई। इसे कभी भी बदलें।",
    Countries: "देश", States: "राज्य", "Game type": "खेल का प्रकार", Region: "क्षेत्र", Include: "शामिल करें",
    "Small islands": "छोटे द्वीप", Territories: "क्षेत्राधिकार", Waters: "जल क्षेत्र", Questions: "प्रश्न", Timer: "टाइमर",
    "Start Game": "खेल शुरू करें", "Daily challenge": "दैनिक चुनौती", "Back to level": "स्तर पर वापस जाएँ",
    Close: "बंद करें", "Map view": "मानचित्र दृश्य", Locate: "स्थान खोजें", Identify: "पहचानें",
    Capitals: "राजधानियाँ", Flags: "ध्वज", Languages: "भाषाएँ", Currencies: "मुद्राएँ", Neighbors: "पड़ोसी देश",
    Neighbours: "पड़ोसी देश", Mixed: "मिश्रित", Coasts: "तट", Find: "खोजें", "Enlarge the flag": "ध्वज बड़ा करें",
    "End quiz": "प्रश्नोत्तरी समाप्त करें", "Seconds left": "शेष सेकंड", "Map labels on": "मानचित्र लेबल चालू",
    "Blank map: labels off": "खाली मानचित्र: लेबल बंद", "Progress restored": "प्रगति बहाल हुई",
    "That file is not a GeoSynapse backup": "यह GeoSynapse बैकअप फ़ाइल नहीं है", "Backup downloaded": "बैकअप डाउनलोड हुआ",
    "Progress erased": "प्रगति मिटाई गई", "No audio for this one": "इसके लिए ऑडियो उपलब्ध नहीं है",
    "Too few places in this mix, add a region": "इस मिश्रण में बहुत कम स्थान हैं; कोई क्षेत्र जोड़ें",
    "Game type": "खेल का प्रकार", "Find 6 countries on the map": "मानचित्र पर 6 देश खोजें",
    "Name 6 highlighted countries": "6 चिह्नित देशों की पहचान करें", "Name 6 capitals": "6 राजधानियों की पहचान करें",
    "Recognise 6 flags": "6 झंडों को पहचानें", "Place 6 languages": "6 भाषाएँ खोजें",
    "Match 6 currencies": "6 मुद्राओं का मिलान करें", "Find 6 neighbors": "6 पड़ोसी देश खोजें",
    "Find the country on the map": "मानचित्र पर देश खोजें", "Name the highlighted country": "चिह्नित देश की पहचान करें",
    "Pick each country's capital": "हर देश की राजधानी चुनें", "Name the country from its flag": "झंडे से देश पहचानें",
    "Find where a language is official": "जानें भाषा कहाँ आधिकारिक है", "Pick each country's currency": "हर देश की मुद्रा चुनें",
    "Spot the country that shares a border": "सीमा साझा करने वाला देश खोजें", "A bit of everything": "सबका मिश्रण",
    departments: "विभाग", department: "विभाग", divisions: "प्रभाग", division: "प्रभाग",
    provinces: "प्रदेश", province: "प्रदेश", regions: "क्षेत्र", region: "क्षेत्र",
    districts: "जिले", district: "जिला", counties: "काउंटी", county: "काउंटी",
    municipalities: "नगर पालिकाएँ", municipality: "नगर पालिका", states: "राज्य", state: "राज्य",
    governorates: "प्रांत", governorate: "प्रांत", prefectures: "प्रशासनिक क्षेत्र", prefecture: "प्रशासनिक क्षेत्र",
    Pando: "पांडो", Beni: "बेनी", Bolivia: "बोलिविया",
  },
  es: {
    Search: "Buscar", Play: "Jugar", Settings: "Configuración", Display: "Pantalla", Night: "Modo oscuro",
    "Map labels": "Etiquetas del mapa", "Turn off to practise on a blank map": "Desactívalas para practicar con un mapa en blanco",
    "Reduce motion": "Reducir movimiento", "Fewer animations and instant map moves": "Menos animaciones y movimientos instantáneos del mapa",
    Units: "Unidades", Quiz: "Cuestionario", "Direction hints": "Pistas de dirección",
    "On map questions, a wrong tap shows an arrow toward the answer. Two tries, less XP": "En las preguntas de mapa, un error muestra una flecha hacia la respuesta. Dos intentos y menos XP",
    Sound: "Sonido", "Sound effects": "Efectos de sonido", Progress: "Progreso", "Back up": "Crear copia",
    "Save your progress to a file": "Guarda tu progreso en un archivo", Download: "Descargar", Restore: "Restaurar",
    "Load progress from a backup file": "Carga el progreso desde una copia de seguridad", "Choose file": "Elegir archivo",
    Reset: "Restablecer", "Erase XP, mastery and achievements": "Borra XP, dominio y logros",
    Language: "Idioma", Automatic: "Automático", "Detected from your browser. You can change it anytime.": "Detectado por tu navegador. Puedes cambiarlo cuando quieras.",
    Countries: "Países", States: "Estados", "Game type": "Tipo de juego", Region: "Región", Include: "Incluir",
    "Small islands": "Islas pequeñas", Territories: "Territorios", Waters: "Aguas", Questions: "Preguntas", Timer: "Temporizador",
    "Start Game": "Iniciar partida", "Daily challenge": "Desafío diario", "Back to level": "Volver al nivel",
    Close: "Cerrar", "Map view": "Vista del mapa", Locate: "Ubicar", Identify: "Identificar",
    Capitals: "Capitales", Flags: "Banderas", Languages: "Idiomas", Currencies: "Monedas", Neighbors: "Países vecinos",
    Neighbours: "Países vecinos", Mixed: "Mixto", Coasts: "Costas", Find: "Encuentra", "Enlarge the flag": "Ampliar la bandera",
    "End quiz": "Terminar cuestionario", "Seconds left": "Segundos restantes", "Map labels on": "Etiquetas del mapa activadas",
    "Blank map: labels off": "Mapa en blanco: etiquetas desactivadas", "Progress restored": "Progreso restaurado",
    "That file is not a GeoSynapse backup": "Ese archivo no es una copia de GeoSynapse", "Backup downloaded": "Copia descargada",
    "Progress erased": "Progreso borrado", "No audio for this one": "No hay audio para este elemento",
    "Too few places in this mix, add a region": "Hay pocos lugares en esta mezcla; añade una región",
    "Game type": "Tipo de juego", "Find 6 countries on the map": "Encuentra 6 países en el mapa",
    "Name 6 highlighted countries": "Identifica 6 países destacados", "Name 6 capitals": "Identifica 6 capitales",
    "Recognise 6 flags": "Reconoce 6 banderas", "Place 6 languages": "Ubica 6 idiomas",
    "Match 6 currencies": "Relaciona 6 monedas", "Find 6 neighbors": "Encuentra 6 países vecinos",
    "Find the country on the map": "Encuentra el país en el mapa", "Name the highlighted country": "Identifica el país destacado",
    "Pick each country's capital": "Elige la capital de cada país", "Name the country from its flag": "Identifica el país por su bandera",
    "Find where a language is official": "Encuentra dónde es oficial un idioma", "Pick each country's currency": "Elige la moneda de cada país",
    "Spot the country that shares a border": "Encuentra el país que comparte frontera", "A bit of everything": "Un poco de todo",
    departments: "departamentos", department: "departamento", divisions: "divisiones", division: "división",
    provinces: "provincias", province: "provincia", regions: "regiones", region: "región",
    districts: "distritos", district: "distrito", counties: "condados", county: "condado",
    municipalities: "municipios", municipality: "municipio", states: "estados", state: "estado",
    governorates: "gobernaciones", governorate: "gobernación", prefectures: "prefecturas", prefecture: "prefectura",
    Pando: "Pando", Beni: "Beni", Bolivia: "Bolivia",
  },
  ar: {
    Search: "بحث", Play: "العب", Settings: "الإعدادات", Display: "العرض", Night: "الوضع الليلي",
    "Map labels": "تسميات الخريطة", "Turn off to practise on a blank map": "أوقفها للتدرب على خريطة فارغة",
    "Reduce motion": "تقليل الحركة", "Fewer animations and instant map moves": "حركات أقل وانتقال فوري على الخريطة",
    Units: "الوحدات", Quiz: "اختبار", "Direction hints": "تلميحات الاتجاه",
    "On map questions, a wrong tap shows an arrow toward the answer. Two tries, less XP": "في أسئلة الخريطة، تُظهر الإجابة الخاطئة سهمًا نحو الإجابة الصحيحة. محاولتان ونقاط خبرة أقل",
    Sound: "الصوت", "Sound effects": "المؤثرات الصوتية", Progress: "التقدم", "Back up": "نسخ احتياطي",
    "Save your progress to a file": "احفظ تقدمك في ملف", Download: "تنزيل", Restore: "استعادة",
    "Load progress from a backup file": "تحميل التقدم من ملف نسخة احتياطية", "Choose file": "اختر ملفًا",
    Reset: "إعادة ضبط", "Erase XP, mastery and achievements": "مسح نقاط الخبرة والإتقان والإنجازات",
    Language: "اللغة", Automatic: "تلقائي", "Detected from your browser. You can change it anytime.": "يُكتشف تلقائيًا من متصفحك. يمكنك تغييره في أي وقت.",
    Countries: "الدول", States: "الولايات", "Game type": "نوع اللعبة", Region: "المنطقة", Include: "تضمين",
    "Small islands": "الجزر الصغيرة", Territories: "الأقاليم", Waters: "المياه", Questions: "الأسئلة", Timer: "المؤقت",
    "Start Game": "ابدأ اللعبة", "Daily challenge": "التحدي اليومي", "Back to level": "العودة إلى المستوى",
    Close: "إغلاق", "Map view": "عرض الخريطة", Locate: "حدّد الموقع", Identify: "تعرّف", Capitals: "العواصم",
    Flags: "الأعلام", Languages: "اللغات", Currencies: "العملات", Neighbors: "الدول المجاورة", Neighbours: "الدول المجاورة",
    Mixed: "متنوع", Coasts: "السواحل", Find: "اعثر على", "Enlarge the flag": "تكبير العلم", "End quiz": "إنهاء الاختبار",
    "Seconds left": "الثواني المتبقية", "Map labels on": "تسميات الخريطة مفعلة", "Blank map: labels off": "خريطة فارغة: التسميات متوقفة",
    "Progress restored": "تمت استعادة التقدم", "That file is not a GeoSynapse backup": "هذا الملف ليس نسخة GeoSynapse احتياطية",
    "Backup downloaded": "تم تنزيل النسخة الاحتياطية", "Progress erased": "تم مسح التقدم", "No audio for this one": "لا يتوفر صوت لهذا العنصر",
    "Too few places in this mix, add a region": "عدد الأماكن في هذا المزيج قليل جدًا؛ أضف منطقة",
    "Game type": "نوع اللعبة", "Find 6 countries on the map": "اعثر على 6 دول على الخريطة",
    "Name 6 highlighted countries": "عرّف على 6 دول محددة", "Name 6 capitals": "عرّف على 6 عواصم",
    "Recognise 6 flags": "تعرف على 6 أعلام", "Place 6 languages": "حدد مواقع 6 لغات",
    "Match 6 currencies": "طابق 6 عملات", "Find 6 neighbors": "اعثر على 6 دول مجاورة",
    "Find the country on the map": "اعثر على الدولة على الخريطة", "Name the highlighted country": "عرّف على الدولة المحددة",
    "Pick each country's capital": "اختر عاصمة كل دولة", "Name the country from its flag": "عرّف الدولة من علمها",
    "Find where a language is official": "اعثر على مكان رسمية اللغة", "Pick each country's currency": "اختر عملة كل دولة",
    "Spot the country that shares a border": "اعثر على الدولة المتاخمة", "A bit of everything": "مزيج من كل شيء",
    departments: "إدارات", department: "إدارة", divisions: "تقسيمات", division: "تقسيم",
    provinces: "مقاطعات", province: "مقاطعة", regions: "مناطق", region: "منطقة",
    districts: "مناطق", district: "منطقة", counties: "مقاطعات", county: "مقاطعة",
    municipalities: "بلديات", municipality: "بلدية", states: "ولايات", state: "ولاية",
    governorates: "محافظات", governorate: "محافظة", prefectures: "محافظات", prefecture: "محافظة",
    Pando: "باندو", Beni: "بيني", Bolivia: "بوليفيا",
  },
  "pt-BR": {
    Search: "Buscar", Play: "Jogar", Settings: "Configurações", Display: "Exibição", Night: "Modo noturno",
    "Map labels": "Rótulos do mapa", "Turn off to practise on a blank map": "Desative para praticar em um mapa sem rótulos",
    "Reduce motion": "Reduzir movimento", "Fewer animations and instant map moves": "Menos animações e movimentos instantâneos no mapa",
    Units: "Unidades", Quiz: "Quiz", "Direction hints": "Dicas de direção",
    "On map questions, a wrong tap shows an arrow toward the answer. Two tries, less XP": "Nas perguntas do mapa, um toque errado mostra uma seta em direção à resposta. Duas tentativas e menos XP",
    Sound: "Som", "Sound effects": "Efeitos sonoros", Progress: "Progresso", "Back up": "Fazer backup",
    "Save your progress to a file": "Salve seu progresso em um arquivo", Download: "Baixar", Restore: "Restaurar",
    "Load progress from a backup file": "Carregue o progresso de um arquivo de backup", "Choose file": "Escolher arquivo",
    Reset: "Redefinir", "Erase XP, mastery and achievements": "Apagar XP, domínio e conquistas",
    Language: "Idioma", Automatic: "Automático", "Detected from your browser. You can change it anytime.": "Detectado pelo navegador. Você pode alterar quando quiser.",
    Countries: "Países", States: "Estados", "Game type": "Tipo de jogo", Region: "Região", Include: "Incluir",
    "Small islands": "Ilhas pequenas", Territories: "Territórios", Waters: "Águas", Questions: "Perguntas", Timer: "Cronômetro",
    "Start Game": "Iniciar jogo", "Daily challenge": "Desafio diário", "Back to level": "Voltar ao nível",
    Close: "Fechar", "Map view": "Visualização do mapa", Locate: "Localizar", Identify: "Identificar",
    Capitals: "Capitais", Flags: "Bandeiras", Languages: "Idiomas", Currencies: "Moedas", Neighbors: "Países vizinhos",
    Neighbours: "Países vizinhos", Mixed: "Misto", Coasts: "Litorais", Find: "Encontre", "Enlarge the flag": "Ampliar a bandeira",
    "End quiz": "Encerrar quiz", "Seconds left": "Segundos restantes", "Map labels on": "Rótulos do mapa ativados",
    "Blank map: labels off": "Mapa sem rótulos: rótulos desativados", "Progress restored": "Progresso restaurado",
    "That file is not a GeoSynapse backup": "Esse arquivo não é um backup do GeoSynapse", "Backup downloaded": "Backup baixado",
    "Progress erased": "Progresso apagado", "No audio for this one": "Não há áudio para este item",
    "Too few places in this mix, add a region": "Poucos locais nesta combinação; adicione uma região",
    "Game type": "Tipo de jogo", Country: "País", "Countries": "Países", "States": "Estados", "DESAFIO DIÁRIO": "DESAFIO DIÁRIO", "DAILY CHALLENGE": "DESAFIO DIÁRIO",
    "Find 6 countries on the map": "Encontre 6 países no mapa",
    "Name 6 highlighted countries": "Identifique 6 países destacados", "Name 6 capitals": "Identifique 6 capitais",
    "Recognise 6 flags": "Reconheça 6 bandeiras", "Place 6 languages": "Localize 6 idiomas",
    "Match 6 currencies": "Associe 6 moedas", "Find 6 neighbors": "Encontre 6 países vizinhos",
    "Find the country on the map": "Encontre o país no mapa", "Name the highlighted country": "Identifique o país destacado",
    "Pick each country's capital": "Escolha a capital de cada país", "Name the country from its flag": "Identifique o país pela bandeira",
    "Find where a language is official": "Encontre onde o idioma é oficial", "Pick each country's currency": "Escolha a moeda de cada país",
    "Spot the country that shares a border": "Encontre o país que faz fronteira", "A bit of everything": "Um pouco de tudo",
    "Departament divisions": "Divisões departamentais", departments: "departamentos", department: "departamento",
    divisions: "divisões", division: "divisão", provinces: "províncias", province: "província",
    regions: "regiões", region: "região", districts: "distritos", district: "distrito",
    counties: "condados", county: "condado", municipalities: "municípios", municipality: "município",
    states: "estados", state: "estado", governorates: "províncias", governorate: "província",
    prefectures: "prefeituras", prefecture: "prefeitura", divisions: "divisões", division: "divisão",
    Pando: "Pando", Beni: "Beni", Bolivia: "Bolívia", Brazil: "Brasil", "Costa do Marfim": "Costa do Marfim",
    "Name the department from its flag": "Identifique o departamento pela bandeira",
  },
};
Object.assign(APP_TRANSLATIONS["zh-Hans"], {
  "World map": "世界地图", "Level, progress and settings": "等级、进度和设置", Recenter: "重新居中",
  "Show geoid heights": "显示大地水准面高度", "Zoom in": "放大", "Zoom out": "缩小",
  "Other game types": "其他游戏类型", "Quiz on": "测验范围", "Selected region": "已选地区",
  "Add a region": "添加地区", "Number of questions": "题目数量", "Always on for Islands": "岛屿模式始终启用",
  "Not for waters": "不适用于水域", "Not for states": "不适用于州和省",
  "Not for Islands, too few land borders": "岛屿模式不适用，陆地边界太少", "Hide map labels": "隐藏地图标签",
  "Show map labels": "显示地图标签", "Mute sounds": "静音", "Turn sounds on": "开启声音",
  "miles": "英里", "Whole world": "全世界", Worldwide: "全球",
});
Object.assign(APP_TRANSLATIONS.hi, {
  "World map": "विश्व मानचित्र", "Level, progress and settings": "स्तर, प्रगति और सेटिंग्स", Recenter: "फिर से केंद्रित करें",
  "Show geoid heights": "जियोइड ऊँचाइयाँ दिखाएँ", "Zoom in": "ज़ूम इन", "Zoom out": "ज़ूम आउट",
  "Other game types": "अन्य खेल प्रकार", "Quiz on": "प्रश्नोत्तरी का विषय", "Selected region": "चुना हुआ क्षेत्र",
  "Add a region": "क्षेत्र जोड़ें", "Number of questions": "प्रश्नों की संख्या", "Always on for Islands": "द्वीपों के लिए हमेशा चालू",
  "Not for waters": "जल क्षेत्रों के लिए नहीं", "Not for states": "राज्यों के लिए नहीं",
  "Not for Islands, too few land borders": "द्वीपों के लिए नहीं: भूमि सीमाएँ बहुत कम हैं", "Hide map labels": "मानचित्र लेबल छिपाएँ",
  "Show map labels": "मानचित्र लेबल दिखाएँ", "Mute sounds": "ध्वनि बंद करें", "Turn sounds on": "ध्वनि चालू करें",
  miles: "मील", "Whole world": "पूरी दुनिया", Worldwide: "दुनिया भर में",
});
Object.assign(APP_TRANSLATIONS.es, {
  "World map": "Mapa del mundo", "Level, progress and settings": "Nivel, progreso y configuración", Recenter: "Centrar de nuevo",
  "Show geoid heights": "Mostrar alturas del geoide", "Zoom in": "Acercar", "Zoom out": "Alejar",
  "Other game types": "Otros tipos de juego", "Quiz on": "Cuestionario sobre", "Selected region": "Región seleccionada",
  "Add a region": "Añadir una región", "Number of questions": "Número de preguntas", "Always on for Islands": "Siempre activado para las islas",
  "Not for waters": "No disponible para aguas", "Not for states": "No disponible para estados",
  "Not for Islands, too few land borders": "No disponible para islas: hay pocas fronteras terrestres", "Hide map labels": "Ocultar etiquetas del mapa",
  "Show map labels": "Mostrar etiquetas del mapa", "Mute sounds": "Silenciar sonidos", "Turn sounds on": "Activar sonido",
  miles: "millas", "Whole world": "Todo el mundo", Worldwide: "En todo el mundo",
});
Object.assign(APP_TRANSLATIONS.ar, {
  "World map": "خريطة العالم", "Level, progress and settings": "المستوى والتقدم والإعدادات", Recenter: "إعادة التوسيط",
  "Show geoid heights": "إظهار ارتفاعات الجيويد", "Zoom in": "تكبير", "Zoom out": "تصغير",
  "Other game types": "أنواع ألعاب أخرى", "Quiz on": "الاختبار حول", "Selected region": "المنطقة المحددة",
  "Add a region": "إضافة منطقة", "Number of questions": "عدد الأسئلة", "Always on for Islands": "مفعّل دائمًا للجزر",
  "Not for waters": "غير متاح للمياه", "Not for states": "غير متاح للولايات",
  "Not for Islands, too few land borders": "غير متاح للجزر: الحدود البرية قليلة جدًا", "Hide map labels": "إخفاء تسميات الخريطة",
  "Show map labels": "إظهار تسميات الخريطة", "Mute sounds": "كتم الصوت", "Turn sounds on": "تشغيل الصوت",
  miles: "أميال", "Whole world": "العالم كله", Worldwide: "حول العالم",
});
Object.assign(APP_TRANSLATIONS["pt-BR"], {
  "World map": "Mapa-múndi", "Level, progress and settings": "Nível, progresso e configurações", Recenter: "Centralizar novamente",
  "Show geoid heights": "Mostrar alturas do geoide", "Zoom in": "Aumentar zoom", "Zoom out": "Diminuir zoom",
  "Other game types": "Outros tipos de jogo", "Quiz on": "Quiz sobre", "Selected region": "Região selecionada",
  "Add a region": "Adicionar região", "Number of questions": "Número de perguntas", "Always on for Islands": "Sempre ativo para ilhas",
  "Not for waters": "Indisponível para águas", "Not for states": "Indisponível para estados",
  "Not for Islands, too few land borders": "Indisponível para ilhas: poucas fronteiras terrestres", "Hide map labels": "Ocultar rótulos do mapa",
  "Show map labels": "Mostrar rótulos do mapa", "Mute sounds": "Silenciar sons", "Turn sounds on": "Ativar som",
  miles: "milhas", "Whole world": "Mundo inteiro", Worldwide: "No mundo todo",
});
Object.assign(APP_TRANSLATIONS["zh-Hans"], {
  World: "世界", Africa: "非洲", Americas: "美洲", Asia: "亚洲", Europe: "欧洲", Oceania: "大洋洲", Islands: "岛屿",
});
Object.assign(APP_TRANSLATIONS.hi, {
  World: "विश्व", Africa: "अफ़्रीका", Americas: "अमेरिका", Asia: "एशिया", Europe: "यूरोप", Oceania: "ओशिनिया", Islands: "द्वीप",
});
Object.assign(APP_TRANSLATIONS.es, {
  World: "Mundo", Africa: "África", Americas: "Américas", Asia: "Asia", Europe: "Europa", Oceania: "Oceanía", Islands: "Islas",
});
Object.assign(APP_TRANSLATIONS.ar, {
  World: "العالم", Africa: "أفريقيا", Americas: "الأمريكتان", Asia: "آسيا", Europe: "أوروبا", Oceania: "أوقيانوسيا", Islands: "الجزر",
});
Object.assign(APP_TRANSLATIONS["pt-BR"], {
  World: "Mundo", Africa: "África", Americas: "Américas", Asia: "Ásia", Europe: "Europa", Oceania: "Oceania", Islands: "Ilhas",
});
Object.assign(APP_TRANSLATIONS["zh-Hans"], {
  "North America": "北美洲", "South America": "南美洲", Antarctica: "南极洲",
  "Pacific Ocean": "太平洋", "Atlantic Ocean": "大西洋", "Indian Ocean": "印度洋", "Arctic Ocean": "北冰洋", "Southern Ocean": "南大洋",
});
Object.assign(APP_TRANSLATIONS.hi, {
  "North America": "उत्तरी अमेरिका", "South America": "दक्षिण अमेरिका", Antarctica: "अंटार्कटिका",
  "Pacific Ocean": "प्रशांत महासागर", "Atlantic Ocean": "अटलांटिक महासागर", "Indian Ocean": "हिंद महासागर", "Arctic Ocean": "आर्कटिक महासागर", "Southern Ocean": "दक्षिणी महासागर",
});
Object.assign(APP_TRANSLATIONS.es, {
  "North America": "América del Norte", "South America": "América del Sur", Antarctica: "Antártida",
  "Pacific Ocean": "Océano Pacífico", "Atlantic Ocean": "Océano Atlántico", "Indian Ocean": "Océano Índico", "Arctic Ocean": "Océano Ártico", "Southern Ocean": "Océano Austral",
});
Object.assign(APP_TRANSLATIONS.ar, {
  "North America": "أمريكا الشمالية", "South America": "أمريكا الجنوبية", Antarctica: "القارة القطبية الجنوبية",
  "Pacific Ocean": "المحيط الهادئ", "Atlantic Ocean": "المحيط الأطلسي", "Indian Ocean": "المحيط الهندي", "Arctic Ocean": "المحيط المتجمد الشمالي", "Southern Ocean": "المحيط الجنوبي",
});
Object.assign(APP_TRANSLATIONS["pt-BR"], {
  "North America": "América do Norte", "South America": "América do Sul", Antarctica: "Antártida",
  "Pacific Ocean": "Oceano Pacífico", "Atlantic Ocean": "Oceano Atlântico", "Indian Ocean": "Oceano Índico", "Arctic Ocean": "Oceano Ártico", "Southern Ocean": "Oceano Antártico",
});
Object.assign(APP_TRANSLATIONS["zh-Hans"], { "Federal District": "联邦区", "State": "州", Department: "省", Province: "省", District: "地区" });
Object.assign(APP_TRANSLATIONS.hi, { "Federal District": "संघीय जिला", State: "राज्य", Department: "विभाग", Province: "प्रदेश", District: "जिला" });
Object.assign(APP_TRANSLATIONS.es, { "Federal District": "Distrito Federal", State: "Estado", Department: "Departamento", Province: "Provincia", District: "Distrito" });
Object.assign(APP_TRANSLATIONS.ar, { "Federal District": "المقاطعة الاتحادية", State: "ولاية", Department: "إدارة", Province: "مقاطعة", District: "منطقة" });
Object.assign(APP_TRANSLATIONS["pt-BR"], { "Federal District": "Distrito Federal", State: "Estado", Department: "Departamento", Province: "Província", District: "Distrito" });
Object.assign(APP_TRANSLATIONS["zh-Hans"], { Capital: "首府", Area: "面积", Borders: "边界", "None by land": "无陆地边界", Country: "国家", Population: "人口", "Capital population": "首都人口", Share: "分享", "Share image": "分享图片", "Save image": "保存图片", "Copy caption and link": "复制标题和链接", "Card is still drawing": "卡片仍在绘制", "Image saved, caption copied": "图片已保存，标题已复制", "Image saved": "图片已保存" });
Object.assign(APP_TRANSLATIONS.hi, { Capital: "राजधानी", Area: "क्षेत्रफल", Borders: "सीमाएँ", "None by land": "कोई स्थलीय सीमा नहीं", Country: "देश", Population: "जनसंख्या", "Capital population": "राजधानी की जनसंख्या", Share: "साझा करें", "Share image": "छवि साझा करें", "Save image": "छवि सहेजें", "Copy caption and link": "शीर्षक और लिंक कॉपी करें", "Card is still drawing": "कार्ड अभी बन रहा है", "Image saved, caption copied": "छवि सहेजी गई, शीर्षक कॉपी हुआ", "Image saved": "छवि सहेजी गई" });
Object.assign(APP_TRANSLATIONS.es, { Capital: "Capital", Area: "Superficie", Borders: "Fronteras", "None by land": "Sin fronteras terrestres", Country: "País", Population: "Población", "Capital population": "Población de la capital", Share: "Compartir", "Share image": "Compartir imagen", "Save image": "Guardar imagen", "Copy caption and link": "Copiar título y enlace", "Card is still drawing": "La tarjeta aún se está dibujando", "Image saved, caption copied": "Imagen guardada, título copiado", "Image saved": "Imagen guardada" });
Object.assign(APP_TRANSLATIONS.ar, { Capital: "العاصمة", Area: "المساحة", Borders: "الحدود", "None by land": "لا حدود برية", Country: "الدولة", Population: "السكان", "Capital population": "سكان العاصمة", Share: "مشاركة", "Share image": "مشاركة الصورة", "Save image": "حفظ الصورة", "Copy caption and link": "نسخ العنوان والرابط", "Card is still drawing": "البطاقة لا تزال قيد الرسم", "Image saved, caption copied": "تم حفظ الصورة، تم نسخ العنوان", "Image saved": "تم حفظ الصورة" });
Object.assign(APP_TRANSLATIONS["pt-BR"], { Capital: "Capital", Area: "Área", Borders: "Fronteiras", "None by land": "Sem fronteiras terrestres", Country: "País", Population: "População", "Capital population": "População da capital", Share: "Compartilhar", "Share image": "Compartilhar imagem", "Save image": "Salvar imagem", "Copy caption and link": "Copiar legenda e link", "Card is still drawing": "Cartão ainda desenhando", "Image saved, caption copied": "Imagem salva, legenda copiada", "Image saved": "Imagem salva" });
Object.assign(APP_TRANSLATIONS["zh-Hans"], {
  "State divisions in focus": "聚焦时的行政区划", "Choose how a country's divisions appear when it is selected": "选择选中该国时其行政区如何显示",
  None: "无", Names: "名称",
  Atlantic: "大西洋", "Capital Region": "首都地区", Center: "中部", "Center-North": "中北部", Central: "中部",
  "Central-West": "中西部", Centre: "中部", "Centre-Est": "中东部", "Centre-Nord": "中北部", "Centre-Ouest": "中西部",
  "Centre-Sud": "中南部", Centro: "中部", East: "东部", Eastern: "东部", "Far Eastern": "远东", "Far-Western": "远西",
  Leste: "东部", "Mid-East": "中东", "Mid-West": "中西部", Midlands: "中部地区", Midwest: "中西部", Nord: "北部",
  Norte: "北部", "Norte, Centro": "北部、中部", North: "北部", "North Caucasian": "北高加索", "North East": "东北",
  "North West": "西北", Northeast: "东北", Northeastern: "东北部", Northern: "北部", Northwest: "西北",
  Northwestern: "西北部", Prairies: "草原地区", Siberian: "西伯利亚", South: "南部", "South Central": "中南部",
  "South East": "东南", "South West": "西南", "South-East": "东南", "South-West": "西南", Southeast: "东南",
  Southeastern: "东南部", Southern: "南部", Southwest: "西南", Southwestern: "西南部", Sud: "南部", Sul: "南部",
  Ural: "乌拉尔", Volga: "伏尔加", West: "西部", Western: "西部",
});
Object.assign(APP_TRANSLATIONS.hi, {
  "State divisions in focus": "फ़ोकस में राज्य विभाजन", "Choose how a country's divisions appear when it is selected": "देश चुने जाने पर उसके प्रभाग कैसे दिखें, चुनें",
  None: "कोई नहीं", Names: "नाम",
  Atlantic: "अटलांटिक", "Capital Region": "राजधानी क्षेत्र", Center: "मध्य", "Center-North": "मध्य-उत्तर", Central: "मध्य",
  "Central-West": "मध्य-पश्चिम", Centre: "मध्य", "Centre-Est": "मध्य-पूर्व", "Centre-Nord": "मध्य-उत्तर", "Centre-Ouest": "मध्य-पश्चिम",
  "Centre-Sud": "मध्य-दक्षिण", Centro: "मध्य", East: "पूर्व", Eastern: "पूर्वी", "Far Eastern": "सुदूर पूर्व", "Far-Western": "सुदूर पश्चिम",
  Leste: "पूर्व", "Mid-East": "मध्य-पूर्व", "Mid-West": "मध्य-पश्चिम", Midlands: "मध्य क्षेत्र", Midwest: "मध्यपश्चिम", Nord: "उत्तर",
  Norte: "उत्तर", "Norte, Centro": "उत्तर, मध्य", North: "उत्तर", "North Caucasian": "उत्तर काकेशस", "North East": "उत्तर-पूर्व",
  "North West": "उत्तर-पश्चिम", Northeast: "पूर्वोत्तर", Northeastern: "पूर्वोत्तर", Northern: "उत्तरी", Northwest: "उत्तरपश्चिम",
  Northwestern: "उत्तरपश्चिमी", Prairies: "प्रेयरी", Siberian: "साइबेरियाई", South: "दक्षिण", "South Central": "दक्षिण-मध्य",
  "South East": "दक्षिण-पूर्व", "South West": "दक्षिण-पश्चिम", "South-East": "दक्षिण-पूर्व", "South-West": "दक्षिण-पश्चिम", Southeast: "दक्षिणपूर्व",
  Southeastern: "दक्षिणपूर्वी", Southern: "दक्षिणी", Southwest: "दक्षिणपश्चिम", Southwestern: "दक्षिणपश्चिमी", Sud: "दक्षिण", Sul: "दक्षिण",
  Ural: "यूराल", Volga: "वोल्गा", West: "पश्चिम", Western: "पश्चिमी",
});
Object.assign(APP_TRANSLATIONS.es, {
  "State divisions in focus": "Divisiones estatales al enfocar", "Choose how a country's divisions appear when it is selected": "Elige cómo se muestran las divisiones de un país al seleccionarlo",
  None: "Ninguna", Names: "Nombres",
  Atlantic: "Atlántico", "Capital Region": "Región Capital", Center: "Centro", "Center-North": "Centro-Norte", Central: "Centro",
  "Central-West": "Centro-Oeste", Centre: "Centro", "Centre-Est": "Centro-Este", "Centre-Nord": "Centro-Norte", "Centre-Ouest": "Centro-Oeste",
  "Centre-Sud": "Centro-Sur", Centro: "Centro", East: "Este", Eastern: "Oriental", "Far Eastern": "Extremo Oriente", "Far-Western": "Extremo Occidente",
  Leste: "Este", "Mid-East": "Centro-Este", "Mid-West": "Medio Oeste", Midlands: "Tierras Medias", Midwest: "Medio Oeste", Nord: "Norte",
  Norte: "Norte", "Norte, Centro": "Norte, Centro", North: "Norte", "North Caucasian": "Cáucaso Norte", "North East": "Noreste",
  "North West": "Noroeste", Northeast: "Noreste", Northeastern: "Nororiental", Northern: "Septentrional", Northwest: "Noroeste",
  Northwestern: "Noroccidental", Prairies: "Praderas", Siberian: "Siberiano", South: "Sur", "South Central": "Centro-Sur",
  "South East": "Sureste", "South West": "Suroeste", "South-East": "Sureste", "South-West": "Suroeste", Southeast: "Sureste",
  Southeastern: "Suroriental", Southern: "Meridional", Southwest: "Suroeste", Southwestern: "Suroccidental", Sud: "Sur", Sul: "Sur",
  Ural: "Ural", Volga: "Volga", West: "Oeste", Western: "Occidental",
});
Object.assign(APP_TRANSLATIONS.ar, {
  "State divisions in focus": "تقسيمات الولايات عند التركيز", "Choose how a country's divisions appear when it is selected": "اختر طريقة عرض تقسيمات الدولة عند تحديدها",
  None: "بدون", Names: "أسماء",
  Atlantic: "الأطلسي", "Capital Region": "منطقة العاصمة", Center: "الوسط", "Center-North": "الوسط الشمالي", Central: "الوسطى",
  "Central-West": "الغرب الأوسط", Centre: "الوسط", "Centre-Est": "الوسط الشرقي", "Centre-Nord": "الوسط الشمالي", "Centre-Ouest": "الوسط الغربي",
  "Centre-Sud": "الوسط الجنوبي", Centro: "الوسط", East: "الشرق", Eastern: "الشرقية", "Far Eastern": "الشرق الأقصى", "Far-Western": "الغرب الأقصى",
  Leste: "الشرق", "Mid-East": "الشرق الأوسط", "Mid-West": "الغرب الأوسط", Midlands: "المنطقة الوسطى", Midwest: "الغرب الأوسط", Nord: "الشمال",
  Norte: "الشمال", "Norte, Centro": "الشمال والوسط", North: "الشمال", "North Caucasian": "شمال القوقاز", "North East": "الشمال الشرقي",
  "North West": "الشمال الغربي", Northeast: "الشمال الشرقي", Northeastern: "الشمالية الشرقية", Northern: "الشمالية", Northwest: "الشمال الغربي",
  Northwestern: "الشمالية الغربية", Prairies: "السهول", Siberian: "سيبيريا", South: "الجنوب", "South Central": "الجنوب الأوسط",
  "South East": "الجنوب الشرقي", "South West": "الجنوب الغربي", "South-East": "الجنوب الشرقي", "South-West": "الجنوب الغربي", Southeast: "الجنوب الشرقي",
  Southeastern: "الجنوبية الشرقية", Southern: "الجنوبية", Southwest: "الجنوب الغربي", Southwestern: "الجنوبية الغربية", Sud: "الجنوب", Sul: "الجنوب",
  Ural: "الأورال", Volga: "الفولغا", West: "الغرب", Western: "الغربية",
});
Object.assign(APP_TRANSLATIONS["pt-BR"], {
  "State divisions in focus": "Divisões estaduais em foco", "Choose how a country's divisions appear when it is selected": "Escolha como as divisões de um país aparecem quando ele é selecionado",
  None: "Nenhuma", Names: "Nomes",
  Atlantic: "Atlântico", "Capital Region": "Região Capital", Center: "Centro", "Center-North": "Centro-Norte", Central: "Central",
  "Central-West": "Centro-Oeste", Centre: "Centro", "Centre-Est": "Centro-Leste", "Centre-Nord": "Centro-Norte", "Centre-Ouest": "Centro-Oeste",
  "Centre-Sud": "Centro-Sul", Centro: "Centro", East: "Leste", Eastern: "Oriental", "Far Eastern": "Extremo Oriente", "Far-Western": "Extremo Ocidente",
  Leste: "Leste", "Mid-East": "Centro-Leste", "Mid-West": "Centro-Oeste", Midlands: "Midlands", Midwest: "Centro-Oeste", Nord: "Norte",
  Norte: "Norte", "Norte, Centro": "Norte, Centro", North: "Norte", "North Caucasian": "Cáucaso do Norte", "North East": "Nordeste",
  "North West": "Noroeste", Northeast: "Nordeste", Northeastern: "Nordestino", Northern: "Setentrional", Northwest: "Noroeste",
  Northwestern: "Noroeste", Prairies: "Pradarias", Siberian: "Siberiano", South: "Sul", "South Central": "Centro-Sul",
  "South East": "Sudeste", "South West": "Sudoeste", "South-East": "Sudeste", "South-West": "Sudoeste", Southeast: "Sudeste",
  Southeastern: "Sudestino", Southern: "Meridional", Southwest: "Sudoeste", Southwestern: "Sudoeste", Sud: "Sul", Sul: "Sul",
  Ural: "Urais", Volga: "Volga", West: "Oeste", Western: "Ocidental",
});
let APP_LANG = "en";
let countryReplacements = new Map();
const MAP_REGION_CODES = {
  AFRICA: "002", EUROPE: "150", ASIA: "142", "NORTH AMERICA": "003", "SOUTH AMERICA": "005", OCEANIA: "009", ANTARCTICA: "010",
};
const APP_COUNTRIES_BY_ID = new Map((window.GEO?.countries || []).map((country) => [country.id, country]));
function displayRegionName(code, language = APP_LANG) {
  try {
    return new Intl.DisplayNames([language], { type: "region" }).of(code) || code;
  } catch (error) {
    return code;
  }
}
function countryNameReplacements(language = APP_LANG) {
  if (countryReplacements.has(language)) return countryReplacements.get(language);
  const countries = (window.GEO?.countries || [])
    .map((country) => [country.n, country.a2 && displayRegionName(country.a2, language)])
    .filter(([source, translated]) => source && translated && translated !== source)
    .sort(([a], [b]) => b.length - a.length);
  const escapePattern = (value) => value.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\$&");
  const pattern = countries.length
    ? new RegExp(`(^|[^\\p{L}\\p{N}])(${countries.map(([name]) => escapePattern(name)).join("|")})(?=$|[^\\p{L}\\p{N}])`, "gu")
    : null;
  const replacements = { countries, pattern, names: new Map(countries) };
  countryReplacements.set(language, replacements);
  return replacements;
}
function translateCountryNames(text, language = APP_LANG) {
  if (language === "en") return text;
  const { names, pattern } = countryNameReplacements(language);
  if (!pattern) return text;
  return text.replace(pattern, (_, prefix, name) => prefix + names.get(name));
}
function localizedMapLabel(name, id = "") {
  const country = id && APP_COUNTRIES_BY_ID.get(id);
  if (country?.a2) return displayRegionName(country.a2);
  const upper = name.toUpperCase();
  const code = MAP_REGION_CODES[upper];
  const englishName = code ? upper.split(" ").map((word) => word.charAt(0) + word.slice(1).toLowerCase()).join(" ") : name;
  const exact = APP_TRANSLATIONS[APP_LANG]?.[englishName];
  const waterFeature = [" Sea", " Bay", " Gulf", " Channel", " Strait"].some((suffix) => name.endsWith(suffix));
  const translated = exact || (waterFeature ? name : translateAppText(englishName));
  const regionName = code && displayRegionName(code);
  const label = regionName && regionName !== code ? regionName : translated;
  return name === upper ? label.toLocaleUpperCase(APP_LANG) : label;
}

function normalizeLanguagePreference(value) {
  return value === "auto" || APP_LANGUAGE_CODES.has(value) ? value : "auto";
}
function detectAppLanguage(preferences = navigator.languages || [navigator.language]) {
  for (const preference of preferences) {
    const tag = String(preference || "").replace(/_/g, "-").toLowerCase();
    if (tag.startsWith("zh")) return "zh-Hans";
    if (tag === "hi" || tag.startsWith("hi-")) return "hi";
    if (tag === "es" || tag.startsWith("es-")) return "es";
    if (tag === "ar" || tag.startsWith("ar-")) return "ar";
    if (tag === "pt" || tag.startsWith("pt-")) return "pt-BR";
    if (tag === "en" || tag.startsWith("en-")) return "en";
  }
  return "en";
}
function activeAppLanguage(preference = "auto") {
  const normalized = normalizeLanguagePreference(preference);
  return normalized === "auto" ? detectAppLanguage() : normalized;
}
function translateAppText(text, language = APP_LANG) {
  const dictionary = APP_TRANSLATIONS[language] || {};
  const source = String(text);
  let translated = dictionary[source];
  if (!translated) {
    const lower = source.toLocaleLowerCase(language);
    translated = dictionary[lower];
    if (translated && source === source.toLocaleUpperCase(language)) translated = translated.toLocaleUpperCase(language);
    else if (translated && source[0] === source[0]?.toLocaleUpperCase(language)) translated = translated[0].toLocaleUpperCase(language) + translated.slice(1);
  }
  translated ||= source;
  translated = translated.replace(/\b(\d+) (departments|department|divisions|division|provinces|province|regions|region|districts|district|counties|county|municipalities|municipality|states|state|governorates|governorate|prefectures|prefecture)\b/gi, (match, number, unit) => {
    const translatedUnit = APP_TRANSLATIONS[language]?.[unit.toLowerCase()] || unit;
    return `${number} ${translatedUnit}`;
  });
  translated = translated.replace(/\bWorldwide\b/g, (APP_TRANSLATIONS[language]?.Worldwide) || "Worldwide");
  translated = translated.replace(/\bWorld\b/g, (APP_TRANSLATIONS[language]?.World) || "World");
  return translateCountryNames(translated, language);
}
const translatedTextNodes = new WeakMap();
const translatedAttributes = new WeakMap();
function localizeTextNode(node) {
  const current = node.nodeValue;
  if (!current.trim()) return;
  const old = translatedTextNodes.get(node);
  const source = old && current === old.output ? old.source : current;
  const leading = source.match(/^\s*/)?.[0] || "";
  const trailing = source.match(/\s*$/)?.[0] || "";
  const middle = source.slice(leading.length, source.length - trailing.length || undefined);
  const output = leading + translateAppText(middle) + trailing;
  translatedTextNodes.set(node, { source, output });
  if (output !== current) node.nodeValue = output;
}
const TRANSLATABLE_ATTRIBUTES = ["aria-label", "title", "placeholder", "alt"];
function localizeElement(element) {
  let saved = translatedAttributes.get(element);
  if (!saved) {
    saved = {};
    translatedAttributes.set(element, saved);
  }
  for (const attribute of TRANSLATABLE_ATTRIBUTES) {
    if (!element.hasAttribute(attribute)) continue;
    const current = element.getAttribute(attribute);
    const source = saved[attribute] && current === saved[attribute].output ? saved[attribute].source : current;
    const output = translateAppText(source);
    saved[attribute] = { source, output };
    if (output !== current) element.setAttribute(attribute, output);
  }
}
function localizeAppTree(root = document.body) {
  if (!root) return;
  if (root.nodeType === Node.ELEMENT_NODE) localizeElement(root);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      return node.parentElement?.closest("script,style,textarea,input")
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT;
    },
  });
  while (walker.nextNode()) localizeTextNode(walker.currentNode);
  if (root.querySelectorAll)
    root.querySelectorAll("[aria-label],[title],[placeholder],[alt]").forEach(localizeElement);
}
function setAppLanguage(preference = "auto") {
  APP_LANG = activeAppLanguage(preference);
  document.documentElement.lang = APP_LANG;
  document.documentElement.dir = APP_LANG === "ar" ? "rtl" : "ltr";
  localizeAppTree();
  return APP_LANG;
}
const appLocaleObserver = new MutationObserver((records) => {
  for (const record of records) {
    if (record.type === "characterData") localizeTextNode(record.target);
    else if (record.type === "attributes") localizeElement(record.target);
    else
      record.addedNodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) localizeTextNode(node);
        else if (node.nodeType === Node.ELEMENT_NODE) localizeAppTree(node);
      });
  }
});
if (document.body)
  appLocaleObserver.observe(document.body, {
    attributes: true,
    attributeFilter: TRANSLATABLE_ATTRIBUTES,
    characterData: true,
    childList: true,
    subtree: true,
  });
