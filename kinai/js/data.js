/* Nǐ hǎo! – kínai nyelv magyaroknak
 * Tananyag. Szavak: [írásjegy, pinjin, magyar jelentés, megjegyzés?]
 * Mondatok: a zh és a py mezőt | tagolja szavakra, a két sor szavai párban állnak.
 * A nyelvtani szövegben {{írásjegy|pinjin|jelentés}} jelöl egy meghallgatható példát.
 */
window.COURSE = {
  lessons: [
    {
      id: 1,
      title: "Köszönés és udvariasság",
      zh: "你好",
      zpy: "nǐ hǎo",
      intro: "Az első szavak: köszönés, köszönet, bocsánatkérés.",
      words: [
        ["你", "nǐ", "te"],
        ["好", "hǎo", "jó"],
        ["你好", "nǐ hǎo", "szia; jó napot", "Szó szerint: „te jó”. Napszaktól függetlenül használható."],
        ["您", "nín", "Ön (udvarias megszólítás)"],
        ["您好", "nín hǎo", "jó napot kívánok (udvarias)"],
        ["早上好", "zǎoshang hǎo", "jó reggelt"],
        ["晚上好", "wǎnshang hǎo", "jó estét"],
        ["晚安", "wǎn'ān", "jó éjszakát"],
        ["再见", "zàijiàn", "viszontlátásra", "Szó szerint: „újra látni”."],
        ["明天见", "míngtiān jiàn", "holnap találkozunk"],
        ["谢谢", "xièxie", "köszönöm"],
        ["不客气", "bú kèqi", "szívesen, nincs mit"],
        ["对不起", "duìbuqǐ", "bocsánat"],
        ["没关系", "méi guānxi", "semmi baj"],
        ["请", "qǐng", "kérem; tessék"]
      ],
      grammar: [
        {
          h: "Két harmadik hang egymás után",
          p: "Ha két harmadik hangú szótag követi egymást, az elsőt második (emelkedő) hanggal ejtjük. Az írás nem változik: {{你好|nǐ hǎo|szia}} kiejtve „ní hǎo”."
        },
        {
          h: "你 és 您: tegezés és magázás",
          p: "A {{你|nǐ|te}} a tegező, a {{您|nín|Ön}} az udvarias megszólítás – idősebbeknek, ügyfeleknek, tanároknak. A magyarral ellentétben az ige alakja ettől nem változik, csak a névmás más."
        },
        {
          h: "A 不 hangja változik",
          p: "A {{不|bù|nem}} alapból negyedik hangú. Ha utána is negyedik hang jön, másodikra vált: {{不客气|bú kèqi|szívesen}}."
        },
        {
          h: "Semleges hang",
          p: "Sok szó második szótagja rövid és hangsúlytalan, ékezet nélkül írjuk: {{谢谢|xièxie|köszönöm}}, {{没关系|méi guānxi|semmi baj}}."
        }
      ],
      sentences: [
        { w: 0, zh: "你|好", py: "nǐ|hǎo", end: "！", hu: "Szia!" },
        { w: 1, zh: "您|好", py: "nín|hǎo", end: "！", hu: "Jó napot kívánok!" },
        { w: 0, zh: "谢谢|你", py: "xièxie|nǐ", end: "！", hu: "Köszönöm (neked)!" },
        { w: 1, zh: "不客气", py: "bú kèqi", end: "。", hu: "Szívesen." },
        { w: 0, zh: "对不起", py: "duìbuqǐ", end: "！", hu: "Bocsánat!" },
        { w: 1, zh: "没关系", py: "méi guānxi", end: "。", hu: "Semmi baj." },
        { w: 0, zh: "再见", py: "zàijiàn", end: "！", hu: "Viszlát!" },
        { w: 1, zh: "明天|见", py: "míngtiān|jiàn", end: "！", hu: "Holnap találkozunk!" }
      ]
    },
    {
      id: 2,
      title: "Bemutatkozás",
      zh: "我叫",
      zpy: "wǒ jiào",
      intro: "Hogy hívnak, honnan jöttél – és hogyan kérdezz vissza.",
      words: [
        ["我", "wǒ", "én"],
        ["他", "tā", "ő (férfi)"],
        ["她", "tā", "ő (nő)", "Kiejtve ugyanaz, mint a 他, csak az írásjegy más."],
        ["我们", "wǒmen", "mi"],
        ["你们", "nǐmen", "ti"],
        ["他们", "tāmen", "ők"],
        ["是", "shì", "lenni (valaki, valami)", "Két főnevet kapcsol össze: X = Y."],
        ["不", "bù", "nem"],
        ["叫", "jiào", "hívják (valahogy)"],
        ["什么", "shénme", "mi? milyen?"],
        ["名字", "míngzi", "név"],
        ["吗", "ma", "kérdőszócska (eldöntendő kérdés)"],
        ["呢", "ne", "„és …?” – visszakérdező szócska"],
        ["人", "rén", "ember"],
        ["哪", "nǎ", "melyik?"],
        ["国", "guó", "ország"],
        ["中国", "Zhōngguó", "Kína", "Szó szerint: „középső ország”."],
        ["匈牙利", "Xiōngyálì", "Magyarország"],
        ["很", "hěn", "nagyon"],
        ["高兴", "gāoxìng", "örül, boldog"],
        ["认识", "rènshi", "megismer, ismer (valakit)"],
        ["也", "yě", "is"]
      ],
      grammar: [
        {
          h: "Szórend: alany – ige – tárgy",
          p: "A kínai mondat alapja: ki – mit csinál – mit. {{我叫安娜|Wǒ jiào Ānnà|Annának hívnak}}. Az ige soha nem ragozódik: a {{是|shì|lenni}} minden személyben és számban ugyanaz."
        },
        {
          h: "是: magyarul elmarad, kínaiul kötelező",
          p: "Magyarul azt mondjuk: „Ő magyar.” Kínaiul két főnév közé mindig kell a 是: {{他是匈牙利人|Tā shì Xiōngyálì rén|Ő magyar}}. Tagadása: {{不是|bú shì|nem (az)}}."
        },
        {
          h: "Kérdezni egyszerű",
          p: "Eldöntendő kérdés: állító mondat + {{吗|ma|kérdőszócska}}. Kérdőszavas kérdésnél a kérdőszó oda kerül, ahová a válasz – a szórend nem változik: {{你叫什么名字|Nǐ jiào shénme míngzi|Hogy hívnak?}} szó szerint: „Téged hívnak mi név?”"
        },
        {
          h: "Nemzetiség: ország + 人",
          p: "Az ország neve után tett {{人|rén|ember}} adja a nemzetiséget: {{中国人|Zhōngguó rén|kínai (ember)}}, {{匈牙利人|Xiōngyálì rén|magyar (ember)}}."
        },
        {
          h: "们: többes szám személyekre",
          p: "A névmások többes számát a 们 képzi: {{我们|wǒmen|mi}}, {{你们|nǐmen|ti}}, {{他们|tāmen|ők}}. Tárgyak és általában a főnevek nem kapnak többes jelet."
        }
      ],
      sentences: [
        { w: 0, zh: "你|叫|什么|名字", py: "nǐ|jiào|shénme|míngzi", end: "？", hu: "Hogy hívnak?" },
        { w: 1, zh: "我|叫|安娜", py: "wǒ|jiào|Ānnà", end: "。", hu: "Annának hívnak." },
        { w: 0, zh: "你|是|哪|国|人", py: "nǐ|shì|nǎ|guó|rén", end: "？", hu: "Milyen nemzetiségű vagy?" },
        { w: 1, zh: "我|是|匈牙利|人", py: "wǒ|shì|Xiōngyálì|rén", end: "。", hu: "Magyar vagyok." },
        { w: 1, zh: "你|呢", py: "nǐ|ne", end: "？", hu: "És te?" },
        { w: 0, zh: "我|是|中国|人", py: "wǒ|shì|Zhōngguó|rén", end: "。", hu: "Kínai vagyok." },
        { w: 0, zh: "认识|你|很|高兴", py: "rènshi|nǐ|hěn|gāoxìng", end: "。", hu: "Örülök, hogy megismertelek." },
        { w: 1, zh: "我|也|很|高兴", py: "wǒ|yě|hěn|gāoxìng", end: "。", hu: "Én is örülök." },
        { zh: "他|是|中国|人|吗", py: "tā|shì|Zhōngguó|rén|ma", end: "？", hu: "Ő kínai?" },
        { zh: "她|不|是|中国|人", py: "tā|bú|shì|Zhōngguó|rén", end: "。", hu: "Ő (nő) nem kínai." }
      ]
    },
    {
      id: 3,
      title: "Számok",
      zh: "一二三",
      zpy: "yī èr sān",
      intro: "Számolás nullától ezerig, életkor és telefonszám.",
      words: [
        ["零", "líng", "nulla"],
        ["一", "yī", "egy"],
        ["二", "èr", "kettő"],
        ["三", "sān", "három"],
        ["四", "sì", "négy"],
        ["五", "wǔ", "öt"],
        ["六", "liù", "hat"],
        ["七", "qī", "hét (szám)"],
        ["八", "bā", "nyolc"],
        ["九", "jiǔ", "kilenc"],
        ["十", "shí", "tíz"],
        ["十一", "shíyī", "tizenegy"],
        ["二十", "èrshí", "húsz"],
        ["三十五", "sānshíwǔ", "harmincöt"],
        ["九十九", "jiǔshíjiǔ", "kilencvenkilenc"],
        ["百", "bǎi", "száz"],
        ["千", "qiān", "ezer"],
        ["两", "liǎng", "kettő (mennyiség előtt)"],
        ["几", "jǐ", "hány? (kis számra kérdez)"],
        ["多少", "duōshao", "mennyi? hány?"],
        ["个", "gè", "darab (általános számlálószó)", "Mondatban többnyire semleges hangú: ge."],
        ["岁", "suì", "éves"],
        ["电话", "diànhuà", "telefon"],
        ["号码", "hàomǎ", "szám (telefonszám, sorszám)"]
      ],
      grammar: [
        {
          h: "Számok 99-ig: tiszta logika",
          p: "Tíz fölött egyszerűen összerakjuk a számokat: {{十一|shíyī|11 (tíz-egy)}}, {{二十|èrshí|20 (kettő-tíz)}}, {{三十五|sānshíwǔ|35 (három-tíz-öt)}}. A száz: {{一百|yìbǎi|100}}."
        },
        {
          h: "Számlálószó: mindig kell",
          p: "Szám és főnév közé számlálószó kerül: {{三个人|sān ge rén|három ember}}. A magyarban is van ilyen („két szál virág”, „három darab alma”), de a kínaiban kötelező. A leggyakoribb a {{个|gè|darab}}. A főnév – akárcsak a magyarban – szám után nem kerül többes számba."
        },
        {
          h: "二 vagy 两?",
          p: "Számoláskor és számjegyként {{二|èr|kettő}}, mennyiség előtt, számlálószóval {{两|liǎng|kettő}}: {{两个人|liǎng ge rén|két ember}}."
        },
        {
          h: "Életkor 是 nélkül",
          p: "Életkornál nem kell ige: {{我三十岁|Wǒ sānshí suì|Harmincéves vagyok}}. Gyerektől {{你几岁|Nǐ jǐ suì|Hány éves vagy?}}, felnőttől {{你多大|Nǐ duō dà|Hány éves vagy?}} a kérdés."
        },
        {
          h: "Az 一 hangja változik",
          p: "Önmagában és számoláskor {{一|yī|egy}}. Negyedik hang előtt yí: {{一个|yí ge|egy darab}}; első, második és harmadik hang előtt yì: {{一百|yìbǎi|száz}}."
        }
      ],
      sentences: [
        { w: 0, zh: "你|几|岁", py: "nǐ|jǐ|suì", end: "？", hu: "Hány éves vagy? (gyerektől)" },
        { w: 1, zh: "我|八|岁", py: "wǒ|bā|suì", end: "。", hu: "Nyolcéves vagyok." },
        { w: 0, zh: "我|三十五|岁", py: "wǒ|sānshíwǔ|suì", end: "。", hu: "Harmincöt éves vagyok." },
        { w: 0, zh: "你|的|电话|号码|是|多少", py: "nǐ|de|diànhuà|hàomǎ|shì|duōshao", end: "？", hu: "Mi a telefonszámod?" },
        { zh: "三|个|人", py: "sān|ge|rén", end: "", hu: "három ember" },
        { zh: "两|个|中国|人", py: "liǎng|ge|Zhōngguó|rén", end: "", hu: "két kínai (ember)" },
        { zh: "一|百|个|人", py: "yì|bǎi|ge|rén", end: "", hu: "száz ember" }
      ]
    },
    {
      id: 4,
      title: "Család",
      zh: "家",
      zpy: "jiā",
      intro: "Családtagok, birtoklás, és kié micsoda.",
      words: [
        ["家", "jiā", "család; otthon"],
        ["爸爸", "bàba", "apa"],
        ["妈妈", "māma", "anya"],
        ["哥哥", "gēge", "báty"],
        ["姐姐", "jiějie", "nővér"],
        ["弟弟", "dìdi", "öcs"],
        ["妹妹", "mèimei", "húg"],
        ["儿子", "érzi", "fia (valakinek)"],
        ["女儿", "nǚ'ér", "lánya (valakinek)"],
        ["孩子", "háizi", "gyerek"],
        ["朋友", "péngyou", "barát"],
        ["老师", "lǎoshī", "tanár"],
        ["学生", "xuésheng", "diák"],
        ["有", "yǒu", "van (neki), birtokol"],
        ["没有", "méiyǒu", "nincs (neki)"],
        ["的", "de", "birtokos szócska"],
        ["和", "hé", "és"],
        ["谁", "shéi", "ki?"],
        ["这", "zhè", "ez"],
        ["那", "nà", "az"],
        ["口", "kǒu", "számlálószó családtagokra", "Eredeti jelentése: száj."]
      ],
      grammar: [
        {
          h: "Báty és öcs, nővér és húg",
          p: "Jó hír: a kínai ugyanúgy megkülönbözteti az idősebb és a fiatalabb testvért, mint a magyar. {{哥哥|gēge|báty}} és {{弟弟|dìdi|öcs}}, {{姐姐|jiějie|nővér}} és {{妹妹|mèimei|húg}} – nincs külön szó arra, hogy „fiútestvér”."
        },
        {
          h: "有 és 没有: van és nincs",
          p: "Birtoklás: {{我有一个哥哥|Wǒ yǒu yí ge gēge|Van egy bátyám}}. A tagadása mindig {{没有|méiyǒu|nincs}} – a 有 elé soha nem kerül 不: {{我没有妹妹|Wǒ méiyǒu mèimei|Nincs húgom}}."
        },
        {
          h: "的: a birtokos szócska",
          p: "A birtokos után áll: {{我的朋友|wǒ de péngyou|a barátom}}, {{老师的名字|lǎoshī de míngzi|a tanár neve}}. Közeli családtagoknál gyakran elmarad: {{我妈妈|wǒ māma|az anyukám}}."
        },
        {
          h: "Hányan vagytok?",
          p: "A családtagokat a {{口|kǒu|számlálószó}} szóval számoljuk: {{我家有四口人|Wǒ jiā yǒu sì kǒu rén|Négyen vagyunk a családban}}."
        }
      ],
      sentences: [
        { w: 0, zh: "你|家|有|几|口|人", py: "nǐ|jiā|yǒu|jǐ|kǒu|rén", end: "？", hu: "Hányan vagytok a családban?" },
        { w: 1, zh: "我|家|有|四|口|人", py: "wǒ|jiā|yǒu|sì|kǒu|rén", end: "。", hu: "Négyen vagyunk a családban." },
        { w: 1, zh: "我|有|一|个|哥哥", py: "wǒ|yǒu|yí|ge|gēge", end: "。", hu: "Van egy bátyám." },
        { w: 0, zh: "你|有|妹妹|吗", py: "nǐ|yǒu|mèimei|ma", end: "？", hu: "Van húgod?" },
        { w: 1, zh: "我|没有|妹妹", py: "wǒ|méiyǒu|mèimei", end: "。", hu: "Nincs húgom." },
        { w: 0, zh: "他|是|谁", py: "tā|shì|shéi", end: "？", hu: "Ki ő?" },
        { w: 1, zh: "他|是|我|的|朋友", py: "tā|shì|wǒ|de|péngyou", end: "。", hu: "Ő a barátom." },
        { zh: "这|是|我|妈妈", py: "zhè|shì|wǒ|māma", end: "。", hu: "Ő az anyukám." },
        { zh: "那|是|我|的|老师", py: "nà|shì|wǒ|de|lǎoshī", end: "。", hu: "Az ott a tanárom." },
        { zh: "爸爸|和|妈妈|很|高兴", py: "bàba|hé|māma|hěn|gāoxìng", end: "。", hu: "Apa és anya örül." }
      ]
    },
    {
      id: 5,
      title: "Idő és dátum",
      zh: "今天",
      zpy: "jīntiān",
      intro: "Napok, hónapok, óra – és egy csapda a „fél néggyel”.",
      words: [
        ["今天", "jīntiān", "ma"],
        ["明天", "míngtiān", "holnap"],
        ["昨天", "zuótiān", "tegnap"],
        ["现在", "xiànzài", "most"],
        ["点", "diǎn", "óra (időpontban)"],
        ["分", "fēn", "perc"],
        ["半", "bàn", "fél"],
        ["年", "nián", "év"],
        ["月", "yuè", "hónap", "Eredeti jelentése: hold."],
        ["号", "hào", "-a/-e (a hónap napja)"],
        ["星期", "xīngqī", "hét (a hét napja)"],
        ["星期一", "xīngqīyī", "hétfő"],
        ["星期天", "xīngqītiān", "vasárnap"],
        ["早上", "zǎoshang", "reggel"],
        ["上午", "shàngwǔ", "délelőtt"],
        ["下午", "xiàwǔ", "délután"],
        ["晚上", "wǎnshang", "este"],
        ["什么时候", "shénme shíhou", "mikor?"],
        ["生日", "shēngrì", "születésnap"]
      ],
      grammar: [
        {
          h: "Dátum: a nagytól a kicsi felé, mint a magyarban",
          p: "Év, hónap, nap – ugyanaz a sorrend, mint nálunk: {{二零二六年十二月二十八号|èr líng èr liù nián shí'èr yuè èrshíbā hào|2026. december 28.}} A hónapok neve szám + 月: {{一月|yī yuè|január}}, {{十二月|shí'èr yuè|december}}."
        },
        {
          h: "A hét napjai számozva",
          p: "{{星期一|xīngqīyī|hétfő}}, {{星期二|xīngqī'èr|kedd}} … {{星期六|xīngqīliù|szombat}}. Csak a vasárnap kivétel: {{星期天|xīngqītiān|vasárnap}}."
        },
        {
          h: "Óra: vigyázz a féllel!",
          p: "{{三点半|sān diǎn bàn|3:30}} szó szerint „három óra fél” – magyarul ez fél négy, nem fél három. Perccel: {{三点十分|sān diǎn shí fēn|3:10}}."
        },
        {
          h: "Nincs igeidő – az időhatározó dolgozik",
          p: "Az ige alakja múltban, jelenben, jövőben ugyanaz; az időt az időhatározó adja meg, amely az ige elé kerül: {{我明天工作|Wǒ míngtiān gōngzuò|Holnap dolgozom}}."
        }
      ],
      sentences: [
        { w: 0, zh: "现在|几|点", py: "xiànzài|jǐ|diǎn", end: "？", hu: "Hány óra van most?" },
        { w: 1, zh: "现在|三|点|半", py: "xiànzài|sān|diǎn|bàn", end: "。", hu: "Most fél négy van." },
        { w: 0, zh: "今天|星期|几", py: "jīntiān|xīngqī|jǐ", end: "？", hu: "Milyen nap van ma?" },
        { w: 1, zh: "今天|星期一", py: "jīntiān|xīngqīyī", end: "。", hu: "Ma hétfő van." },
        { w: 0, zh: "今天|几|月|几|号", py: "jīntiān|jǐ|yuè|jǐ|hào", end: "？", hu: "Hányadika van ma?" },
        { w: 1, zh: "今天|十二|月|二十八|号", py: "jīntiān|shí'èr|yuè|èrshíbā|hào", end: "。", hu: "Ma december 28-a van." },
        { w: 0, zh: "你|的|生日|是|什么时候", py: "nǐ|de|shēngrì|shì|shénme shíhou", end: "？", hu: "Mikor van a születésnapod?" },
        { w: 1, zh: "明天|是|我|的|生日", py: "míngtiān|shì|wǒ|de|shēngrì", end: "。", hu: "Holnap van a születésnapom." },
        { zh: "昨天|是|星期天", py: "zuótiān|shì|xīngqītiān", end: "。", hu: "Tegnap vasárnap volt." }
      ]
    },
    {
      id: 6,
      title: "Étel és ital",
      zh: "吃饭",
      zpy: "chī fàn",
      intro: "Rendelés, ízlés, éhség és szomjúság.",
      words: [
        ["吃", "chī", "eszik"],
        ["喝", "hē", "iszik"],
        ["饭", "fàn", "étel; étkezés; főtt rizs"],
        ["米饭", "mǐfàn", "főtt rizs"],
        ["面条", "miàntiáo", "tészta"],
        ["饺子", "jiǎozi", "töltött tésztabatyu"],
        ["菜", "cài", "zöldség; fogás"],
        ["肉", "ròu", "hús"],
        ["鸡蛋", "jīdàn", "tojás"],
        ["苹果", "píngguǒ", "alma"],
        ["水", "shuǐ", "víz"],
        ["茶", "chá", "tea"],
        ["咖啡", "kāfēi", "kávé"],
        ["牛奶", "niúnǎi", "tej"],
        ["啤酒", "píjiǔ", "sör"],
        ["杯", "bēi", "pohár, csésze (számlálószó)"],
        ["好吃", "hǎochī", "finom (étel)"],
        ["好喝", "hǎohē", "finom (ital)"],
        ["想", "xiǎng", "szeretne (csinálni valamit)"],
        ["要", "yào", "kér, akar"],
        ["饿", "è", "éhes"],
        ["渴", "kě", "szomjas"],
        ["还是", "háishi", "vagy (kérdésben)"]
      ],
      grammar: [
        {
          h: "Melléknév állítmányként: 很, nem 是",
          p: "Ha az állítmány melléknév, nem 是 áll előtte, hanem általában {{很|hěn|nagyon}}: {{饺子很好吃|Jiǎozi hěn hǎochī|A tésztabatyu finom}}. A 很 ilyenkor inkább kötőszó, nem feltétlenül jelent „nagyon”-t."
        },
        {
          h: "想 és 要",
          p: "{{想|xiǎng|szeretne}} + ige: udvarias kívánság – {{我想吃饺子|Wǒ xiǎng chī jiǎozi|Tésztabatyut szeretnék enni}}. {{要|yào|kér}} határozottabb, rendelésnél ezt halljuk: {{我要一杯茶|Wǒ yào yì bēi chá|Egy csésze teát kérek}}."
        },
        {
          h: "还是: ez vagy az?",
          p: "Választó kérdésben a két lehetőség közé {{还是|háishi|vagy}} kerül, és nem kell 吗: {{你喝茶还是喝咖啡|Nǐ hē chá háishi hē kāfēi|Teát vagy kávét iszol?}}"
        },
        {
          h: "Nincs névelő",
          p: "A kínaiban nincs „a, az, egy”: {{我喝茶|Wǒ hē chá|Teát iszom}} – hogy határozott vagy határozatlan, azt a helyzet dönti el."
        },
        {
          h: "了: valami megváltozott",
          p: "A mondat végi {{了|le|változást jelző szócska}} azt jelzi, hogy új helyzet állt be: {{我饿了|Wǒ è le|Megéheztem}}."
        }
      ],
      sentences: [
        { w: 0, zh: "你|想|吃|什么", py: "nǐ|xiǎng|chī|shénme", end: "？", hu: "Mit szeretnél enni?" },
        { w: 1, zh: "我|想|吃|饺子", py: "wǒ|xiǎng|chī|jiǎozi", end: "。", hu: "Tésztabatyut szeretnék enni." },
        { w: 0, zh: "你|喝|茶|还是|喝|咖啡", py: "nǐ|hē|chá|háishi|hē|kāfēi", end: "？", hu: "Teát vagy kávét iszol?" },
        { w: 1, zh: "我|要|一|杯|茶", py: "wǒ|yào|yì|bēi|chá", end: "。", hu: "Egy csésze teát kérek." },
        { w: 0, zh: "饺子|好吃|吗", py: "jiǎozi|hǎochī|ma", end: "？", hu: "Finom a tésztabatyu?" },
        { w: 1, zh: "饺子|很|好吃", py: "jiǎozi|hěn|hǎochī", end: "。", hu: "A tésztabatyu nagyon finom." },
        { zh: "我|不|喝|啤酒", py: "wǒ|bù|hē|píjiǔ", end: "。", hu: "Nem iszom sört." },
        { zh: "我|饿|了", py: "wǒ|è|le", end: "。", hu: "Megéheztem." },
        { zh: "他|不|吃|肉", py: "tā|bù|chī|ròu", end: "。", hu: "Ő nem eszik húst." },
        { zh: "我|想|喝|水", py: "wǒ|xiǎng|hē|shuǐ", end: "。", hu: "Vizet szeretnék inni." }
      ]
    },
    {
      id: 7,
      title: "Vásárlás",
      zh: "多少钱",
      zpy: "duōshao qián",
      intro: "Árak, alku, és hogy mi drága, mi olcsó.",
      words: [
        ["买", "mǎi", "vesz, vásárol"],
        ["卖", "mài", "elad", "Csak a hangja más, mint a 买 (mǎi) szóé."],
        ["钱", "qián", "pénz"],
        ["块", "kuài", "jüan (beszédben)"],
        ["元", "yuán", "jüan (írásban, hivatalosan)"],
        ["多少钱", "duōshao qián", "mennyibe kerül?"],
        ["贵", "guì", "drága"],
        ["便宜", "piányi", "olcsó"],
        ["这个", "zhège", "ez (a darab)"],
        ["那个", "nàge", "az (a darab)"],
        ["东西", "dōngxi", "dolog, holmi"],
        ["商店", "shāngdiàn", "bolt"],
        ["衣服", "yīfu", "ruha"],
        ["手机", "shǒujī", "mobiltelefon"],
        ["件", "jiàn", "számlálószó ruhákra"],
        ["太", "tài", "túl (túlságosan)"],
        ["一点儿", "yìdiǎnr", "egy kicsit"],
        ["可以", "kěyǐ", "lehet, szabad"]
      ],
      grammar: [
        {
          h: "Mennyibe kerül?",
          p: "{{这个多少钱|Zhège duōshao qián|Ez mennyibe kerül?}} A pénznem neve beszédben {{块|kuài|jüan}}, árcédulán és hivatalos szövegben {{元|yuán|jüan}}: {{五十块|wǔshí kuài|ötven jüan}}."
        },
        {
          h: "太 … 了: túl …!",
          p: "A {{太|tài|túl}} és a mondat végi 了 együtt fejezi ki, hogy valami túlzó: {{太贵了|Tài guì le|Túl drága!}}"
        },
        {
          h: "Ez a … : mutatószó + számlálószó",
          p: "A {{这|zhè|ez}} és a {{那|nà|az}} után is számlálószó áll, mielőtt a főnév jön: {{这件衣服|zhè jiàn yīfu|ez a ruha}}, {{那个人|nàge rén|az az ember}}."
        },
        {
          h: "买 és 卖: a hang dönt",
          p: "{{买|mǎi|vesz}} harmadik, {{卖|mài|elad}} negyedik hangú. Ezért nem mindegy a hangsúly: ugyanaz a szótag más hanggal mást jelent."
        }
      ],
      sentences: [
        { w: 0, zh: "这个|多少钱", py: "zhège|duōshao qián", end: "？", hu: "Ez mennyibe kerül?" },
        { w: 1, zh: "五十|块", py: "wǔshí|kuài", end: "。", hu: "Ötven jüan." },
        { w: 0, zh: "太|贵|了", py: "tài|guì|le", end: "！", hu: "Túl drága!" },
        { w: 0, zh: "便宜|一点儿，|可以|吗", py: "piányi|yìdiǎnr,|kěyǐ|ma", end: "？", hu: "Lehetne egy kicsit olcsóbban?" },
        { w: 1, zh: "可以", py: "kěyǐ", end: "。", hu: "Lehet." },
        { zh: "我|想|买|这个", py: "wǒ|xiǎng|mǎi|zhège", end: "。", hu: "Ezt szeretném megvenni." },
        { zh: "我|要|买|一|件|衣服", py: "wǒ|yào|mǎi|yí|jiàn|yīfu", end: "。", hu: "Egy ruhát szeretnék venni." },
        { zh: "那个|手机|不|贵", py: "nàge|shǒujī|bú|guì", end: "。", hu: "Az a mobiltelefon nem drága." },
        { zh: "这个|商店|的|东西|很|便宜", py: "zhège|shāngdiàn|de|dōngxi|hěn|piányi", end: "。", hu: "Ebben a boltban olcsók a dolgok." }
      ]
    },
    {
      id: 8,
      title: "Hol van? Helyek és irányok",
      zh: "在哪儿",
      zpy: "zài nǎr",
      intro: "Hol van a mosdó, hová mész, hol laksz.",
      words: [
        ["在", "zài", "van (valahol); -ban, -ben"],
        ["哪儿", "nǎr", "hol? hová?"],
        ["这儿", "zhèr", "itt"],
        ["那儿", "nàr", "ott"],
        ["去", "qù", "megy (valahová)"],
        ["来", "lái", "jön"],
        ["住", "zhù", "lakik"],
        ["学校", "xuéxiào", "iskola"],
        ["医院", "yīyuàn", "kórház"],
        ["饭店", "fàndiàn", "étterem"],
        ["洗手间", "xǐshǒujiān", "mosdó"],
        ["北京", "Běijīng", "Peking", "Szó szerint: „északi főváros”."],
        ["布达佩斯", "Bùdápèisī", "Budapest"],
        ["上", "shàng", "fent; rajta"],
        ["下", "xià", "lent; alatta"],
        ["里", "lǐ", "bent; benne"],
        ["前面", "qiánmiàn", "elöl; előtte"],
        ["后面", "hòumiàn", "hátul; mögötte"],
        ["左边", "zuǒbian", "bal oldal"],
        ["右边", "yòubian", "jobb oldal"],
        ["请问", "qǐngwèn", "elnézést, megkérdezhetem…?"]
      ],
      grammar: [
        {
          h: "在: valahol lenni",
          p: "A {{在|zài|van valahol}} után a hely áll, rag nélkül: {{我在家|Wǒ zài jiā|Otthon vagyok}}. Tagadása: {{他不在|Tā bú zài|Ő nincs itt}}."
        },
        {
          h: "Helyjelölő a főnév után – mint a magyar névutó",
          p: "A magyar azt mondja: „az iskola mögött”. A kínai ugyanígy a főnév mögé teszi a helyjelölőt: {{学校后面|xuéxiào hòumiàn|az iskola mögött}}, {{家里|jiā lǐ|a házban, otthon}}."
        },
        {
          h: "去 + hely",
          p: "Az irányhoz nem kell rag vagy elöljáró: {{我去学校|Wǒ qù xuéxiào|Iskolába megyek}}, {{你去哪儿|Nǐ qù nǎr|Hová mész?}}"
        },
        {
          h: "哪儿 vagy 哪里?",
          p: "Észak-Kínában {{哪儿|nǎr|hol}}, {{这儿|zhèr|itt}}, {{那儿|nàr|ott}} a megszokott; délen inkább {{哪里|nǎlǐ|hol}}, {{这里|zhèlǐ|itt}}, {{那里|nàlǐ|ott}}. Mindkettőt megértik mindenhol."
        }
      ],
      sentences: [
        { w: 0, zh: "请问，|洗手间|在|哪儿", py: "qǐngwèn,|xǐshǒujiān|zài|nǎr", end: "？", hu: "Elnézést, hol van a mosdó?" },
        { w: 1, zh: "洗手间|在|那儿", py: "xǐshǒujiān|zài|nàr", end: "。", hu: "A mosdó ott van." },
        { w: 0, zh: "你|去|哪儿", py: "nǐ|qù|nǎr", end: "？", hu: "Hová mész?" },
        { w: 1, zh: "我|去|学校", py: "wǒ|qù|xuéxiào", end: "。", hu: "Iskolába megyek." },
        { w: 0, zh: "你|住|在|哪儿", py: "nǐ|zhù|zài|nǎr", end: "？", hu: "Hol laksz?" },
        { w: 1, zh: "我|住|在|布达佩斯", py: "wǒ|zhù|zài|Bùdápèisī", end: "。", hu: "Budapesten lakom." },
        { zh: "我|在|家", py: "wǒ|zài|jiā", end: "。", hu: "Otthon vagyok." },
        { zh: "医院|在|学校|后面", py: "yīyuàn|zài|xuéxiào|hòumiàn", end: "。", hu: "A kórház az iskola mögött van." },
        { zh: "饭店|在|右边", py: "fàndiàn|zài|yòubian", end: "。", hu: "Az étterem jobbra van." },
        { zh: "他|明天|来|北京", py: "tā|míngtiān|lái|Běijīng", end: "。", hu: "Holnap jön Pekingbe." }
      ]
    },
    {
      id: 9,
      title: "Mindennapi tevékenységek",
      zh: "学习",
      zpy: "xuéxí",
      intro: "Tanulás, munka, hobbi – és hogy mit tudsz már.",
      words: [
        ["看", "kàn", "néz; olvas (magában)"],
        ["听", "tīng", "hallgat"],
        ["说", "shuō", "beszél, mond"],
        ["读", "dú", "felolvas; olvas"],
        ["写", "xiě", "ír"],
        ["做", "zuò", "csinál"],
        ["学习", "xuéxí", "tanul"],
        ["工作", "gōngzuò", "dolgozik; munka"],
        ["睡觉", "shuìjiào", "alszik"],
        ["喜欢", "xǐhuan", "szeret, kedvel"],
        ["会", "huì", "tud (megtanulta)"],
        ["能", "néng", "képes; módjában áll"],
        ["汉语", "Hànyǔ", "kínai nyelv"],
        ["匈牙利语", "Xiōngyálìyǔ", "magyar nyelv"],
        ["英语", "Yīngyǔ", "angol nyelv"],
        ["汉字", "Hànzì", "kínai írásjegy"],
        ["书", "shū", "könyv"],
        ["电影", "diànyǐng", "film"],
        ["音乐", "yīnyuè", "zene"],
        ["每天", "měi tiān", "minden nap"],
        ["都", "dōu", "mind, mindegyik"]
      ],
      grammar: [
        {
          h: "Az ige nem ragozódik",
          p: "A magyar igeragozás után ez megkönnyebbülés: {{我说|wǒ shuō|én beszélek}}, {{你说|nǐ shuō|te beszélsz}}, {{他们说|tāmen shuō|ők beszélnek}} – az ige mindig ugyanaz. Nincs személyrag, nincs igeidő, nincs tárgyas ragozás."
        },
        {
          h: "会 és 能: kétféle „tud”",
          p: "{{会|huì|tud}}: megtanult készség – {{我会说汉语|Wǒ huì shuō Hànyǔ|Tudok kínaiul}}. {{能|néng|képes}}: a körülmények engedik – {{你明天能来吗|Nǐ míngtiān néng lái ma|El tudsz jönni holnap?}}"
        },
        {
          h: "在 + ige: éppen most",
          p: "Az ige elé tett 在 folyamatban lévő cselekvést jelöl: {{我在学习汉语|Wǒ zài xuéxí Hànyǔ|Éppen kínaiul tanulok}}."
        },
        {
          h: "喜欢 + ige",
          p: "Amit szeretsz csinálni, azt egyszerűen a {{喜欢|xǐhuan|szeret}} után teszed: {{我喜欢看电影|Wǒ xǐhuan kàn diànyǐng|Szeretek filmet nézni}}."
        }
      ],
      sentences: [
        { w: 0, zh: "你|会|说|汉语|吗", py: "nǐ|huì|shuō|Hànyǔ|ma", end: "？", hu: "Tudsz kínaiul?" },
        { w: 1, zh: "我|会|说|一点儿|汉语", py: "wǒ|huì|shuō|yìdiǎnr|Hànyǔ", end: "。", hu: "Tudok egy kicsit kínaiul." },
        { w: 0, zh: "你|做|什么|工作", py: "nǐ|zuò|shénme|gōngzuò", end: "？", hu: "Mi a munkád?" },
        { w: 1, zh: "我|是|老师", py: "wǒ|shì|lǎoshī", end: "。", hu: "Tanár vagyok." },
        { w: 0, zh: "你|喜欢|听|音乐|吗", py: "nǐ|xǐhuan|tīng|yīnyuè|ma", end: "？", hu: "Szeretsz zenét hallgatni?" },
        { w: 1, zh: "我|喜欢|看|电影", py: "wǒ|xǐhuan|kàn|diànyǐng", end: "。", hu: "Filmet nézni szeretek." },
        { zh: "我|在|学习|汉语", py: "wǒ|zài|xuéxí|Hànyǔ", end: "。", hu: "Éppen kínaiul tanulok." },
        { zh: "我|每天|学习|汉语", py: "wǒ|měi tiān|xuéxí|Hànyǔ", end: "。", hu: "Minden nap tanulok kínaiul." },
        { zh: "我|不|会|写|汉字", py: "wǒ|bú|huì|xiě|Hànzì", end: "。", hu: "Nem tudok írásjegyeket írni." },
        { zh: "我们|都|是|匈牙利|人", py: "wǒmen|dōu|shì|Xiōngyálì|rén", end: "。", hu: "Mindannyian magyarok vagyunk." }
      ]
    },
    {
      id: 10,
      title: "Milyen? Melléknevek",
      zh: "怎么样",
      zpy: "zěnmeyàng",
      intro: "Nagy, kicsi, hideg, fáradt – és hogy vagy ma.",
      words: [
        ["大", "dà", "nagy"],
        ["小", "xiǎo", "kicsi"],
        ["多", "duō", "sok"],
        ["少", "shǎo", "kevés"],
        ["热", "rè", "meleg, forró"],
        ["冷", "lěng", "hideg"],
        ["忙", "máng", "elfoglalt"],
        ["累", "lèi", "fáradt"],
        ["漂亮", "piàoliang", "szép, csinos"],
        ["新", "xīn", "új"],
        ["老", "lǎo", "öreg, régi"],
        ["高", "gāo", "magas"],
        ["长", "cháng", "hosszú"],
        ["快", "kuài", "gyors"],
        ["慢", "màn", "lassú"],
        ["难", "nán", "nehéz (nem könnyű)"],
        ["容易", "róngyì", "könnyű (nem nehéz)"],
        ["非常", "fēicháng", "rendkívül"],
        ["真", "zhēn", "igazán, tényleg"],
        ["有点儿", "yǒudiǎnr", "egy kicsit (kellemetlenül)"],
        ["怎么样", "zěnmeyàng", "milyen? hogy van?"],
        ["天气", "tiānqì", "időjárás"]
      ],
      grammar: [
        {
          h: "Hogy vagy?",
          p: "{{你好吗|Nǐ hǎo ma|Hogy vagy?}} – a válasz: {{我很好|Wǒ hěn hǎo|Jól vagyok}}. Melléknév elé itt sem kerül 是."
        },
        {
          h: "Tagadás: 不 + melléknév",
          p: "{{汉语不难|Hànyǔ bù nán|A kínai nem nehéz}}. Tagadásnál a 很 elmarad."
        },
        {
          h: "Kérdés igen-nem formában",
          p: "A 吗 helyett megismételheted a melléknevet (vagy igét) 不 szóval: {{你忙不忙|Nǐ máng bu máng|Elfoglalt vagy?}} Ugyanazt jelenti, mint {{你忙吗|Nǐ máng ma|Elfoglalt vagy?}}"
        },
        {
          h: "有点儿 és 一点儿",
          p: "{{有点儿|yǒudiǎnr|egy kicsit}} a melléknév elé kerül, és enyhe panaszt fejez ki: {{有点儿贵|yǒudiǎnr guì|kicsit drága}}. {{一点儿|yìdiǎnr|egy kicsit}} a melléknév után áll, és azt jelenti: „kicsit …-bb”: {{便宜一点儿|piányi yìdiǎnr|kicsit olcsóbb}}."
        }
      ],
      sentences: [
        { w: 0, zh: "你|好|吗", py: "nǐ|hǎo|ma", end: "？", hu: "Hogy vagy?" },
        { w: 1, zh: "我|很|好，|谢谢", py: "wǒ|hěn|hǎo,|xièxie", end: "。", hu: "Jól vagyok, köszönöm." },
        { w: 0, zh: "今天|天气|怎么样", py: "jīntiān|tiānqì|zěnmeyàng", end: "？", hu: "Milyen ma az idő?" },
        { w: 1, zh: "今天|很|冷", py: "jīntiān|hěn|lěng", end: "。", hu: "Ma hideg van." },
        { w: 0, zh: "你|忙|不|忙", py: "nǐ|máng|bu|máng", end: "？", hu: "Elfoglalt vagy?" },
        { w: 1, zh: "我|今天|有点儿|累", py: "wǒ|jīntiān|yǒudiǎnr|lèi", end: "。", hu: "Ma egy kicsit fáradt vagyok." },
        { zh: "汉语|不|难", py: "Hànyǔ|bù|nán", end: "。", hu: "A kínai nem nehéz." },
        { zh: "北京|非常|大", py: "Běijīng|fēicháng|dà", end: "。", hu: "Peking rendkívül nagy." },
        { zh: "这个|真|漂亮", py: "zhège|zhēn|piàoliang", end: "！", hu: "Ez igazán szép!" },
        { zh: "写|汉字|很|难", py: "xiě|Hànzì|hěn|nán", end: "。", hu: "Írásjegyeket írni nehéz." }
      ]
    },
    {
      id: 11,
      title: "Közlekedés és utazás",
      zh: "坐车",
      zpy: "zuò chē",
      intro: "Jegy, állomás, repülőtér – hogyan jutsz el valahová.",
      words: [
        ["车", "chē", "jármű, autó"],
        ["出租车", "chūzūchē", "taxi"],
        ["公共汽车", "gōnggòng qìchē", "busz"],
        ["地铁", "dìtiě", "metró"],
        ["火车", "huǒchē", "vonat", "Szó szerint: „tűzkocsi”."],
        ["飞机", "fēijī", "repülőgép", "Szó szerint: „repülő gép”."],
        ["自行车", "zìxíngchē", "kerékpár"],
        ["坐", "zuò", "ül; utazik (valamivel)"],
        ["开车", "kāi chē", "autót vezet"],
        ["走路", "zǒu lù", "gyalogol"],
        ["火车站", "huǒchēzhàn", "vasútállomás"],
        ["机场", "jīchǎng", "repülőtér"],
        ["酒店", "jiǔdiàn", "szálloda"],
        ["票", "piào", "jegy"],
        ["张", "zhāng", "számlálószó lapos tárgyakra"],
        ["护照", "hùzhào", "útlevél"],
        ["怎么", "zěnme", "hogyan?"],
        ["远", "yuǎn", "messze"],
        ["近", "jìn", "közel"],
        ["离", "lí", "távolságra (valamitől)"],
        ["从", "cóng", "-tól, -től; -ból, -ből"],
        ["到", "dào", "megérkezik; -ig"]
      ],
      grammar: [
        {
          h: "Mivel megyek? Az eszköz az ige elé kerül",
          p: "Először a jármű, utána az úti cél: {{我坐地铁去学校|Wǒ zuò dìtiě qù xuéxiào|Metróval megyek iskolába}}. Szó szerint: „én ülök metró, megyek iskola”."
        },
        {
          h: "离: milyen messze van?",
          p: "Két hely távolságát a {{离|lí|távolságra}} köti össze: {{机场离这儿很远|Jīchǎng lí zhèr hěn yuǎn|A repülőtér messze van innen}}."
        },
        {
          h: "从 … 到 …: -tól -ig",
          p: "{{从布达佩斯到北京|cóng Bùdápèisī dào Běijīng|Budapesttől Pekingig}} – időre is használható: {{从星期一到星期五|cóng xīngqīyī dào xīngqīwǔ|hétfőtől péntekig}}."
        },
        {
          h: "张: lapos tárgyak számlálószava",
          p: "Jegy, papír, fénykép, asztal: {{一张票|yì zhāng piào|egy jegy}}, {{两张票|liǎng zhāng piào|két jegy}}."
        }
      ],
      sentences: [
        { w: 0, zh: "你|怎么|去|机场", py: "nǐ|zěnme|qù|jīchǎng", end: "？", hu: "Hogyan mész a repülőtérre?" },
        { w: 1, zh: "我|坐|出租车|去", py: "wǒ|zuò|chūzūchē|qù", end: "。", hu: "Taxival megyek." },
        { w: 0, zh: "火车站|远|吗", py: "huǒchēzhàn|yuǎn|ma", end: "？", hu: "Messze van a vasútállomás?" },
        { w: 1, zh: "不|远，|很|近", py: "bù|yuǎn,|hěn|jìn", end: "。", hu: "Nincs messze, közel van." },
        { zh: "我|要|买|一|张|票", py: "wǒ|yào|mǎi|yì|zhāng|piào", end: "。", hu: "Egy jegyet szeretnék venni." },
        { zh: "我|想|去|中国", py: "wǒ|xiǎng|qù|Zhōngguó", end: "。", hu: "Kínába szeretnék menni." },
        { zh: "我|坐|飞机|去|北京", py: "wǒ|zuò|fēijī|qù|Běijīng", end: "。", hu: "Repülővel megyek Pekingbe." },
        { zh: "机场|离|这儿|很|远", py: "jīchǎng|lí|zhèr|hěn|yuǎn", end: "。", hu: "A repülőtér messze van innen." },
        { zh: "这|是|我|的|护照", py: "zhè|shì|wǒ|de|hùzhào", end: "。", hu: "Ez az útlevelem." },
        { zh: "我|每天|坐|地铁|去|工作", py: "wǒ|měi tiān|zuò|dìtiě|qù|gōngzuò", end: "。", hu: "Minden nap metróval megyek dolgozni." }
      ]
    },
    {
      id: 12,
      title: "Ha elakadsz: hasznos mondatok",
      zh: "加油",
      zpy: "jiāyóu",
      intro: "Nem értem, mondja lassabban, hogy mondják ezt – a túlélőkészlet.",
      words: [
        ["懂", "dǒng", "ért"],
        ["听不懂", "tīng bu dǒng", "nem értem (amit hallok)"],
        ["明白", "míngbai", "világos, érti"],
        ["知道", "zhīdào", "tud (valamiről)"],
        ["再", "zài", "újra, még egyszer"],
        ["遍", "biàn", "-szor (alkalom, elejétől végéig)"],
        ["一下", "yíxià", "egy pillanatra, röviden"],
        ["帮", "bāng", "segít"],
        ["等", "děng", "vár"],
        ["用", "yòng", "használ; -val, -vel"],
        ["问题", "wèntí", "kérdés; probléma"],
        ["没问题", "méi wèntí", "nem probléma"],
        ["意思", "yìsi", "jelentés"],
        ["对", "duì", "helyes; igen, így van"],
        ["当然", "dāngrán", "természetesen"],
        ["可能", "kěnéng", "talán, lehetséges"],
        ["为什么", "wèi shénme", "miért?"],
        ["因为", "yīnwèi", "mert"],
        ["所以", "suǒyǐ", "ezért"],
        ["但是", "dànshì", "de, viszont"],
        ["干杯", "gānbēi", "egészségedre! (koccintáskor)", "Szó szerint: „száraz pohár”."],
        ["加油", "jiāyóu", "hajrá!", "Szó szerint: „tölts olajat”."]
      ],
      grammar: [
        {
          h: "听不懂: hallom, de nem értem",
          p: "Ige + 不 + eredmény: a cselekvés megvan, az eredmény nincs. {{听不懂|tīng bu dǒng|hallom, de nem értem}}, {{看不懂|kàn bu dǒng|látom, de nem tudom elolvasni}}. Ha érted: {{听懂了|tīng dǒng le|megértettem}}."
        },
        {
          h: "Kérj ismétlést bátran",
          p: "{{请再说一遍|Qǐng zài shuō yí biàn|Kérem, mondja még egyszer}} és {{请说慢一点儿|Qǐng shuō màn yìdiǎnr|Kérem, beszéljen lassabban}} – ez a két mondat a legtöbb beszélgetést megmenti."
        },
        {
          h: "因为 … 所以 …",
          p: "A magyarral ellentétben a kínai gyakran mindkét kötőszót kiteszi: {{因为我很忙，所以我不去|Yīnwèi wǒ hěn máng, suǒyǐ wǒ bú qù|Mert elfoglalt vagyok, (ezért) nem megyek}}."
        },
        {
          h: "用: valamivel, valamilyen nyelven",
          p: "{{用汉语怎么说|yòng Hànyǔ zěnme shuō|hogy mondják kínaiul?}} – szó szerint: „kínait használva hogyan mond”."
        }
      ],
      sentences: [
        { w: 0, zh: "对不起，|我|听不懂", py: "duìbuqǐ,|wǒ|tīng bu dǒng", end: "。", hu: "Bocsánat, nem értem." },
        { w: 0, zh: "请|再|说|一|遍", py: "qǐng|zài|shuō|yí|biàn", end: "。", hu: "Kérem, mondja még egyszer." },
        { w: 1, zh: "没问题", py: "méi wèntí", end: "！", hu: "Nem probléma!" },
        { w: 0, zh: "请|说|慢|一点儿", py: "qǐng|shuō|màn|yìdiǎnr", end: "。", hu: "Kérem, beszéljen lassabban." },
        { w: 0, zh: "这个|用|汉语|怎么|说", py: "zhège|yòng|Hànyǔ|zěnme|shuō", end: "？", hu: "Ezt hogy mondják kínaiul?" },
        { w: 0, zh: "这|是|什么|意思", py: "zhè|shì|shénme|yìsi", end: "？", hu: "Ez mit jelent?" },
        { w: 1, zh: "我|不|知道", py: "wǒ|bù|zhīdào", end: "。", hu: "Nem tudom." },
        { zh: "你|能|帮|我|吗", py: "nǐ|néng|bāng|wǒ|ma", end: "？", hu: "Tudsz segíteni nekem?" },
        { zh: "请|等|一下", py: "qǐng|děng|yíxià", end: "。", hu: "Kérem, várjon egy pillanatot." },
        { zh: "我|明白|了", py: "wǒ|míngbai|le", end: "。", hu: "Már értem." },
        { zh: "你|为什么|学习|汉语", py: "nǐ|wèi shénme|xuéxí|Hànyǔ", end: "？", hu: "Miért tanulsz kínaiul?" },
        { zh: "因为|我|喜欢|中国", py: "yīnwèi|wǒ|xǐhuan|Zhōngguó", end: "。", hu: "Mert szeretem Kínát." }
      ]
    }
  ],

  /* Szavak, amelyek túl közel állnak egymáshoz ahhoz, hogy egymás rossz válaszai legyenek. */
  confusable: [
    ["你好", "您好"], ["你", "您"], ["他", "她"], ["看", "读"], ["饭店", "酒店"],
    ["会", "能", "知道"], ["懂", "明白", "听不懂"], ["一点儿", "有点儿", "一下"],
    ["想", "要"], ["这", "这个"], ["那", "那个"], ["块", "元", "钱"],
    ["很", "非常", "真", "太"], ["饭", "米饭", "菜"], ["二", "两"], ["几", "多少"],
    ["哪儿", "哪"], ["车", "开车"], ["号", "号码"], ["星期", "星期一", "星期天"],
    ["晚上", "晚上好", "晚安"], ["早上", "早上好", "上午"], ["孩子", "儿子", "女儿"],
    ["没关系", "没问题", "不客气"], ["在", "住"], ["老", "大"], ["对", "好"],
    ["因为", "所以", "为什么"], ["请", "请问"], ["再见", "明天见"]
  ],

  pinyin: {
    tones: [
      { n: 1, zh: "妈", py: "mā", hu: "anya", name: "Első hang", shape: "magas, egyenletes",
        desc: "Magasan kezded, és végig ott tartod – mintha egy énekhangot tartanál ki." },
      { n: 2, zh: "麻", py: "má", hu: "kender", name: "Második hang", shape: "emelkedő",
        desc: "Középről felfelé emelkedik, mint amikor visszakérdezel: „Tessék?”" },
      { n: 3, zh: "马", py: "mǎ", hu: "ló", name: "Harmadik hang", shape: "mély, a végén emelkedő",
        desc: "Mélyre süllyed, önmagában a végén kissé megemelkedik. Folyamatos beszédben többnyire csak mély marad." },
      { n: 4, zh: "骂", py: "mà", hu: "szid", name: "Negyedik hang", shape: "eső",
        desc: "Magasról hirtelen leesik, mint egy határozott „Nem!”" },
      { n: 0, zh: "吗", py: "ma", hu: "kérdőszócska", name: "Semleges hang", shape: "rövid, hangsúlytalan",
        desc: "Rövid és könnyű, ékezetet nem kap. Mindig egy másik szótag után áll." }
    ],
    initials: [
      { k: "b  d  g", hu: "Nem zöngések! A magyar p, t, k hangjához állnak közel: levegőfújás nélkül ejtett p, t, k.",
        ex: [["爸", "bà", "apa"], ["大", "dà", "nagy"], ["高", "gāo", "magas"]] },
      { k: "p  t  k", hu: "Erős hehezettel: a hang után jól hallható levegő távozik. Tarts papírlapot a szád elé – meg kell rezdülnie.",
        ex: [["怕", "pà", "fél"], ["他", "tā", "ő"], ["看", "kàn", "néz"]] },
      { k: "m  f  n  l", hu: "Ugyanúgy, mint a magyarban.",
        ex: [["妈", "mā", "anya"], ["饭", "fàn", "étel"], ["你", "nǐ", "te"], ["来", "lái", "jön"]] },
      { k: "h", hu: "Erősebb, súrlódó hang, mint a magyar h – a német „Bach” szó végéhez közelít.",
        ex: [["好", "hǎo", "jó"], ["喝", "hē", "iszik"]] },
      { k: "z  c  s", hu: "z: hehezet nélküli „c” (a „dz”-hez közel). c: a magyar „c”, erős hehezettel. s: a magyar „sz”. A pinjin c soha nem „k”, az s soha nem magyar „s”.",
        ex: [["在", "zài", "van valahol"], ["菜", "cài", "zöldség"], ["三", "sān", "három"]] },
      { k: "zh  ch  sh  r", hu: "A nyelv hegye hátrahajlik a szájpadlás felé. zh: hehezet nélküli „cs” (a „dzs”-hez közel). ch: „cs” erős hehezettel. sh: „s”. r: a „zs” és az angol „r” között.",
        ex: [["中", "zhōng", "közép"], ["吃", "chī", "eszik"], ["是", "shì", "lenni"], ["人", "rén", "ember"]] },
      { k: "j  q  x", hu: "A nyelv hegye lent marad az alsó fogaknál, a nyelv háta emelkedik. j: lágy, hehezet nélküli „cs” (a „gy” és a „dzs” között). q: ugyanez erős hehezettel. x: lágy hang az „sz” és az „s” között. Utánuk az u betűt mindig ü-nek ejtjük.",
        ex: [["鸡", "jī", "csirke"], ["七", "qī", "hét"], ["谢", "xiè", "köszön"], ["去", "qù", "megy"]] },
      { k: "y  w", hu: "y: a magyar „j”. w: rövid „u”, mint az angol w. A yi egyszerűen „i”, a wu egyszerűen „u”.",
        ex: [["要", "yào", "kér"], ["我", "wǒ", "én"], ["一", "yī", "egy"], ["五", "wǔ", "öt"]] }
    ],
    finals: [
      { k: "a", hu: "A magyar „á”, de rövidebben.", ex: [["他", "tā", "ő"], ["八", "bā", "nyolc"]] },
      { k: "o", hu: "„o”. Legtöbbször „uo” kapcsolatban fordul elő, és b, p, m, f után is enyhe „uo”-nak hangzik.", ex: [["我", "wǒ", "én"], ["多", "duō", "sok"]] },
      { k: "e", hu: "Hátul képzett hang az „ö” és az „e” között, ajakkerekítés nélkül.", ex: [["喝", "hē", "iszik"], ["车", "chē", "jármű"]] },
      { k: "i", hu: "„i”. Kivétel: z, c, s, zh, ch, sh, r után nem „i”, hanem a mássalhangzó zöngés megnyújtása.", ex: [["你", "nǐ", "te"], ["四", "sì", "négy"], ["是", "shì", "lenni"]] },
      { k: "u", hu: "„u”.", ex: [["不", "bù", "nem"], ["书", "shū", "könyv"]] },
      { k: "ü", hu: "A magyar „ü” – ez nekünk könnyű. j, q, x és y után pontok nélkül, u-nak írják: ju, qu, xu, yu.", ex: [["女", "nǚ", "nő"], ["去", "qù", "megy"], ["月", "yuè", "hónap"]] },
      { k: "ai  ei  ao  ou", hu: "„áj”, „éj”, „áo”, „ou” – egy szótagként, röviden.", ex: [["来", "lái", "jön"], ["没", "méi", "nincs"], ["好", "hǎo", "jó"], ["有", "yǒu", "van"]] },
      { k: "an  en  ang  eng  ong", hu: "an: „an” világos á-val. en: „ön”-szerű. Az ng orrhang, mint a „hang” szó n-je: ang „áng”, eng „öng”-szerű, ong „ung”.", ex: [["三", "sān", "három"], ["很", "hěn", "nagyon"], ["忙", "máng", "elfoglalt"], ["冷", "lěng", "hideg"], ["中", "zhōng", "közép"]] },
      { k: "ian  (yan)", hu: "„jen” – nem „ján”!", ex: [["天", "tiān", "nap, ég"], ["见", "jiàn", "lát"], ["钱", "qián", "pénz"]] },
      { k: "iu  ui  un", hu: "Rövidített írásmódok: iu = „jou”, ui = „uéj”, un = „uön”.", ex: [["六", "liù", "hat"], ["对", "duì", "helyes"], ["春", "chūn", "tavasz"]] },
      { k: "er", hu: "„ar”-szerű hang, hátrahajló nyelvvel. Szó végén -r alakban is megjelenik.", ex: [["二", "èr", "kettő"], ["儿子", "érzi", "fia"], ["哪儿", "nǎr", "hol"]] }
    ],
    rules: [
      { h: "Két harmadik hang egymás után", p: "Az első másodikká válik. Írva {{你好|nǐ hǎo|szia}}, ejtve „ní hǎo”; írva {{很好|hěn hǎo|nagyon jó}}, ejtve „hén hǎo”." },
      { h: "不 negyedik hang előtt", p: "A {{不|bù|nem}} második hangra vált: {{不是|bú shì|nem az}}, {{不贵|bú guì|nem drága}}. Más hang előtt marad: {{不好|bù hǎo|nem jó}}." },
      { h: "Az 一 három arca", p: "Önmagában és számoláskor {{一|yī|egy}}. Negyedik hang előtt yí: {{一个|yí ge|egy darab}}. Első, második, harmadik hang előtt yì: {{一杯|yì bēi|egy pohár}}." },
      { h: "Hová kerül az ékezet?", p: "A hangjel mindig magánhangzón áll. Ha több van: a vagy e kapja; az ou-ban az o; egyébként az utolsó magánhangzó (liù, duì)." }
    ],
    /* Hangfelismerő gyakorlat: azonos szótag négy hanggal */
    drill: [
      [["妈", "mā"], ["麻", "má"], ["马", "mǎ"], ["骂", "mà"]],
      [["八", "bā"], ["拔", "bá"], ["把", "bǎ"], ["爸", "bà"]],
      [["汤", "tāng"], ["糖", "táng"], ["躺", "tǎng"], ["烫", "tàng"]],
      [["书", "shū"], ["熟", "shú"], ["鼠", "shǔ"], ["树", "shù"]],
      [["飞", "fēi"], ["肥", "féi"], ["匪", "fěi"], ["费", "fèi"]],
      [["七", "qī"], ["骑", "qí"], ["起", "qǐ"], ["气", "qì"]],
      [["衣", "yī"], ["姨", "yí"], ["椅", "yǐ"], ["意", "yì"]],
      [["屋", "wū"], ["无", "wú"], ["五", "wǔ"], ["物", "wù"]],
      [["猪", "zhū"], ["竹", "zhú"], ["主", "zhǔ"], ["住", "zhù"]],
      [["清", "qīng"], ["情", "qíng"], ["请", "qǐng"], ["庆", "qìng"]],
      [["通", "tōng"], ["同", "tóng"], ["桶", "tǒng"], ["痛", "tòng"]],
      [["千", "qiān"], ["钱", "qián"], ["浅", "qiǎn"], ["欠", "qiàn"]]
    ]
  }
};
