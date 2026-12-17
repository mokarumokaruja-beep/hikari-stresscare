// =====================================================================
// Hikari สวนแสง - game-souvenirs.js (v31) ของที่ระลึก · โปสการ์ด · สมุดเดินทาง · ส่งของให้เพื่อน
// - 40 ที่ × 3 ชิ้น: 2 ชิ้นแลกด้วยแสง (3–12) + 1 ชิ้นในชุดพิเศษ Premium (สมาชิกรับชิ้นแรกฟรี ชิ้นเพิ่มใช้แสง)
// - ไม่มีสุ่ม ไม่มีจับเวลา ไม่มีอันดับ · ช่วงที่อาจกำลังหนัก (HikariSafety.inDistress) ไม่แสดงของ Premium เลย
//   ผู้ใช้ฟรีเห็นแค่ป้ายเงียบ ๆ "มีในชุดพิเศษ Premium" (ซ่อนในวันที่อารมณ์หนัก ๆ ด้วย)
// - ถึงที่เที่ยว (TRIP_STOPS ผ่าน HikariWorld.render หรือ event "hikari:place-arrived" จาก game-map.js)
//   → ได้โปสการ์ด + ปุ่มร้านเล็ก ๆ บนฉาก (ปิดได้) · โปสการ์ดมีบันทึกความทรงจำ ≤ 80 ตัว (ตรวจ hasRiskText / hasAbuseText แต่บันทึกเสมอ)
// - เซฟ: S.sv = { owned: {id: n}, cards: {placeId: {date, note, gift?}}, shown: [id ≤ 3], claimed: {id: 1}, sent: {giftId: 1} }
// - ส่งของให้เพื่อน: game-friends.js #g= มีช่อง sv (รหัสของที่ระลึก) ตรวจกับแคตตาล็อกนี้ (ไม่รู้จัก = ปฏิเสธลิงก์)
// ทดสอบในโหนดได้: ส่วน Core ไม่แตะ DOM
// =====================================================================
var HikariSouvenirs = (function () {
    "use strict";
    const GL = typeof globalThis !== "undefined" ? globalThis : this;
    const LANGS = ["th", "en", "zh", "hi", "es", "fr", "ar", "pt", "ru", "ja"];
    const PREMIUM_COPY = 12, NOTE_MAX = 80, SHOW_MAX = 3, OWN_MAX = 99;

    // ---------- แคตตาล็อก ----------
    // [ที่, [ไอคอน, แสง], [ไอคอน, แสง], [ไอคอน Premium], { ภาษา: "ชื่อ1|คำอธิบาย1|ชื่อ2|คำอธิบาย2|ชื่อ3|คำอธิบาย3" }]
    // ของเกี่ยวกับศาสนาเป็น "ภาพศิลปะ" ของสถานที่ ไม่ใช่วัตถุศักดิ์สิทธิ์ · ไอคอนเป็นอีโมจิ ไม่มีโลโก้/แบรนด์
    const D = [
// @@DATA@@
        ["doi-inthanon", ["🍓", 4], ["☕", 7], ["🏔️"], {
            th: "สตรอว์เบอร์รีอบแห้ง|หวานอมเปรี้ยวจากไร่บนดอย|เมล็ดกาแฟดอย|อาราบิก้าจากเกษตรกรบนที่สูง|ภาพพิมพ์เจดีย์คู่ในสายหมอก|ภาพศิลปะยอดดอยยามตะวันขึ้น",
            en: "Dried strawberries|Sweet and tangy, from highland farms|Highland coffee beans|Arabica grown by mountain farmers|Twin pagodas in the mist (art print)|An art print of the summit at sunrise",
            zh: "草莓干|酸酸甜甜，来自高山农场|山地咖啡豆|山区农户种植的阿拉比卡|云雾双塔（艺术版画）|山顶日出时分的艺术版画",
            hi: "सूखी स्ट्रॉबेरी|पहाड़ी खेतों की खट्टी-मीठी सौगात|पहाड़ी कॉफ़ी बीन्स|पहाड़ी किसानों की उगाई अरेबिका|धुंध में जुड़वाँ पगोडा (आर्ट प्रिंट)|सूर्योदय के समय चोटी का कला-चित्र",
            es: "Fresas deshidratadas|Dulces y ácidas, de granjas de montaña|Café de las tierras altas|Arábica cultivado por agricultores de montaña|Pagodas gemelas en la niebla (lámina)|Lámina artística de la cima al amanecer",
            fr: "Fraises séchées|Douces et acidulées, des fermes d’altitude|Café des hauts plateaux|Arabica cultivé par des paysans des montagnes|Pagodes jumelles dans la brume (estampe)|Estampe d’art du sommet au lever du soleil",
            ar: "فراولة مجففة|حلوة ولاذعة من مزارع المرتفعات|حبوب قهوة جبلية|أرابيكا يزرعها مزارعو الجبال|الباغودتان التوأمان في الضباب (طبعة فنية)|طبعة فنية للقمة عند الشروق",
            pt: "Morangos desidratados|Doces e azedinhos, de fazendas da serra|Café das montanhas|Arábica cultivado por agricultores da serra|Pagodes gêmeos na névoa (gravura)|Gravura artística do pico ao nascer do sol",
            ru: "Сушёная клубника|Кисло-сладкая, с горных ферм|Горный кофе в зёрнах|Арабика от горных фермеров|Две пагоды в тумане (принт)|Художественный принт вершины на рассвете",
            ja: "ドライいちご|山の農園の甘ずっぱいおやつ|山のコーヒー豆|山の農家さんが育てたアラビカ|霧の中の双塔（アートプリント）|山頂の朝焼けを描いたアートプリント" }],
        ["krabi", ["🚤", 6], ["🎨", 8], ["🌅"], {
            th: "เรือหางยาวจำลอง|เรือไม้ทาสีมือ ผูกผ้าสีสดใส|กระเป๋าผ้าบาติก|ย้อมมือลายทะเลและใบไม้|ภาพวาดเขาหินปูนยามเย็น|ยอดเขาหินปูนกับทะเลสงบในแสงทอง",
            en: "Longtail boat model|A hand-painted wooden boat with bright ribbons|Batik pouch|Hand-dyed with sea and leaf patterns|Limestone sunset painting|Limestone peaks and a calm sea in golden light",
            zh: "长尾船模型|手绘木船，系着彩色布条|蜡染小包|手工染出海浪与叶子图案|石灰岩夕阳画|金色余晖中的石灰岩山峰与平静海面",
            hi: "लॉन्गटेल नाव का मॉडल|रंगीन रिबन वाली, हाथ से रंगी लकड़ी की नाव|बाटिक थैली|समुद्र और पत्तियों के डिज़ाइन में हाथ से रंगी|चूना-पत्थर की शाम (पेंटिंग)|सुनहरी रोशनी में चूना-पत्थर की चोटियाँ और शांत समुद्र",
            es: "Barca de cola larga en miniatura|Barca de madera pintada a mano con cintas de colores|Monedero de batik|Teñido a mano con motivos de mar y hojas|Atardecer entre peñones (pintura)|Picos de piedra caliza y mar en calma bajo luz dorada",
            fr: "Maquette de bateau long-tail|Bateau en bois peint à la main, rubans colorés|Pochette en batik|Teinte à la main, motifs de vagues et de feuilles|Coucher de soleil sur les pitons (peinture)|Pitons calcaires et mer calme dans une lumière dorée",
            ar: "نموذج قارب طويل الذيل|قارب خشبي مرسوم يدويًا بشرائط ملونة|محفظة باتيك|مصبوغة يدويًا بنقوش البحر والأوراق|غروب بين القمم الجيرية (لوحة)|قمم جيرية وبحر هادئ في ضوء ذهبي",
            pt: "Miniatura de barco rabo-longo|Barco de madeira pintado à mão com fitas coloridas|Necessaire de batik|Tingida à mão com estampas de mar e folhas|Pôr do sol entre rochedos (pintura)|Picos de calcário e mar calmo na luz dourada",
            ru: "Модель лодки-длиннохвостки|Расписная деревянная лодка с яркими лентами|Батиковый мешочек|Ручная окраска с узором волн и листьев|Закат среди известняковых пиков (картина)|Известняковые пики и спокойное море в золотом свете",
            ja: "ロングテールボートの模型|色とりどりの布を結んだ手描きの木の舟|バティックのポーチ|海と葉の模様を手染めした小物入れ|石灰岩の夕暮れ（絵画）|金色の光に包まれた石灰岩の峰とおだやかな海" }],
        ["erawan-waterfall", ["🦋", 3], ["🐟", 6], ["💧"], {
            th: "ที่คั่นหนังสือผีเสื้อ|ผีเสื้อกระดาษคั่นหน้าโปรด|โมบายปลาตัวน้อย|ปลาผ้าแกว่งไกวเหมือนแอ่งน้ำสีมรกต|ภาพสีน้ำน้ำตก 7 ชั้น|แอ่งน้ำสีฟ้าไล่ระดับลงมากลางป่า",
            en: "Butterfly bookmark|A paper butterfly to keep your page|Little fish mobile|Cloth fish that sway like the emerald pools|Seven-tier falls watercolor|Turquoise pools stepping down through the forest",
            zh: "蝴蝶书签|纸蝴蝶帮你记住读到哪一页|小鱼挂饰|布做的小鱼，像翡翠水潭一样轻轻摇|七层瀑布水彩画|碧蓝水潭在森林中层层而下",
            hi: "तितली बुकमार्क|आपका पन्ना याद रखने वाली काग़ज़ की तितली|छोटी मछलियों का मोबाइल|पन्ने जैसे तालों की तरह झूलती कपड़े की मछलियाँ|सात-स्तरीय झरने का जलरंग चित्र|जंगल में सीढ़ी-दर-सीढ़ी उतरते फ़िरोज़ी ताल",
            es: "Marcapáginas de mariposa|Una mariposa de papel para guardar tu página|Móvil de pececitos|Peces de tela que se mecen como las pozas esmeralda|Acuarela de la cascada de siete niveles|Pozas turquesa que bajan escalonadas por el bosque",
            fr: "Marque-page papillon|Un papillon en papier pour garder ta page|Mobile de petits poissons|Des poissons en tissu qui ondulent comme les bassins émeraude|Aquarelle des chutes à sept niveaux|Des bassins turquoise qui descendent en paliers dans la forêt",
            ar: "فاصل كتاب على شكل فراشة|فراشة ورقية تحفظ لك الصفحة|معلّقة أسماك صغيرة|أسماك من القماش تتمايل كالبرك الزمردية|لوحة مائية للشلال ذي الطبقات السبع|برك فيروزية تنحدر درجةً درجة عبر الغابة",
            pt: "Marcador de borboleta|Uma borboleta de papel para guardar sua página|Móbile de peixinhos|Peixinhos de pano que balançam como as piscinas esmeralda|Aquarela da cachoeira de sete níveis|Piscinas turquesa descendo em degraus pela floresta",
            ru: "Закладка-бабочка|Бумажная бабочка, чтобы не потерять страницу|Подвеска с рыбками|Тканевые рыбки покачиваются, как изумрудные заводи|Акварель семиступенчатого водопада|Бирюзовые заводи ступенями спускаются через лес",
            ja: "ちょうちょのしおり|読みかけのページをおぼえておく紙のちょうちょ|小さな魚のモビール|エメラルドの滝つぼのようにゆれる布の魚|七段の滝の水彩画|森の中を段々に流れるターコイズの滝つぼ" }],
        ["lopburi-sunflower", ["🌻", 3], ["🐒", 6], ["🖼️"], {
            th: "เมล็ดทานตะวันอบ|ขนมกรุบกรอบจากทุ่งสีทอง|ตุ๊กตาลิงนุ่มนิ่ม|เพื่อนตัวนุ่มจากลิงชื่อดังของเมืองลพบุรี|ภาพทุ่งทานตะวันใส่กรอบ|ดอกสีทองเรียงรายใต้ฟ้ากว้างสีคราม",
            en: "Roasted sunflower seeds|A crunchy snack from the golden fields|Monkey plush|A soft friend inspired by the town's famous monkeys|Sunflower field framed art|Rows of golden blooms under a wide blue sky",
            zh: "烤葵花籽|来自金色花田的香脆小零食|小猴子玩偶|灵感来自当地有名猴子的软萌伙伴|向日葵花田装框画|蓝天下一排排金色花朵",
            hi: "भुने सूरजमुखी के बीज|सुनहरे खेतों का कुरकुरा नाश्ता|बंदर वाला सॉफ़्ट टॉय|शहर के मशहूर बंदरों से प्रेरित मुलायम दोस्त|सूरजमुखी के खेत की फ़्रेम वाली कलाकृति|खुले नीले आसमान के नीचे सुनहरे फूलों की कतारें",
            es: "Pipas de girasol tostadas|Un snack crujiente de los campos dorados|Peluche de mono|Un amigo suave inspirado en los famosos monos del pueblo|Campo de girasoles enmarcado|Hileras de flores doradas bajo un amplio cielo azul",
            fr: "Graines de tournesol grillées|Un en-cas croquant des champs dorés|Peluche singe|Un doux compagnon inspiré des célèbres singes de la ville|Champ de tournesols encadré|Des rangées de fleurs dorées sous un grand ciel bleu",
            ar: "بذور دوار الشمس المحمصة|وجبة مقرمشة من الحقول الذهبية|دمية قرد|صديق ناعم مستوحى من قرود المدينة الشهيرة|لوحة مؤطرة لحقل دوار الشمس|صفوف من الأزهار الذهبية تحت سماء زرقاء واسعة",
            pt: "Sementes de girassol torradas|Um petisco crocante dos campos dourados|Pelúcia de macaquinho|Um amigo fofo inspirado nos famosos macacos da cidade|Campo de girassóis emoldurado|Fileiras de flores douradas sob um céu azul aberto",
            ru: "Жареные семечки подсолнуха|Хрустящая закуска с золотых полей|Плюшевая обезьянка|Мягкий друг в честь знаменитых обезьян города|Поле подсолнухов в рамке|Ряды золотых цветов под широким голубым небом",
            ja: "ローストひまわりの種|金色の畑から届いたカリカリのおやつ|おさるのぬいぐるみ|町で有名なおさるたちがモデルのやわらか友だち|ひまわり畑の額入りアート|青い空の下に並ぶ金色の花" }],
        ["floating-market", ["🥥", 4], ["👒", 8], ["🛶"], {
            th: "ขนมน้ำตาลมะพร้าว|ความหวานเคี่ยวช้า ๆ ห่อด้วยใบตอง|งอบใบลาน|หมวกสานที่แม่ค้าบนเรือใส่กันแดด|ภาพพิมพ์ตลาดน้ำยามเช้า|เรือไม้บรรทุกผลไม้และดอกไม้เต็มลำ",
            en: "Coconut sugar candy|Slow-cooked sweetness wrapped in leaves|Ngob farmer's hat|A woven leaf hat worn by boat vendors|Floating market morning (art print)|Wooden boats piled with fruit and flowers",
            zh: "椰糖|慢火熬煮、用叶子包起的甜|Ngob 编叶斗笠|船上小贩戴的编织叶帽|水上市场的早晨（版画）|载满水果和花的木船",
            hi: "नारियल गुड़ की मिठाई|पत्तों में लिपटी धीमी आँच की मिठास|न्गॉब किसान टोपी|नाव वाले विक्रेताओं की बुनी हुई पत्तों की टोपी|तैरते बाज़ार की सुबह (आर्ट प्रिंट)|फलों और फूलों से भरी लकड़ी की नावें",
            es: "Dulce de azúcar de coco|Dulzor cocido a fuego lento y envuelto en hojas|Sombrero ngob|Sombrero de hojas tejidas que usan los vendedores en barca|Mañana en el mercado flotante (lámina)|Barcas de madera cargadas de fruta y flores",
            fr: "Bonbons au sucre de coco|Une douceur mijotée, enveloppée dans des feuilles|Chapeau ngob|Chapeau en feuilles tressées des marchands en barque|Matin au marché flottant (estampe)|Des barques en bois chargées de fruits et de fleurs",
            ar: "حلوى سكر جوز الهند|حلاوة مطهوة على مهل ملفوفة بالأوراق|قبعة «نغوب»|قبعة من أوراق منسوجة يرتديها باعة القوارب|صباح السوق العائم (طبعة فنية)|قوارب خشبية محمّلة بالفواكه والزهور",
            pt: "Doce de açúcar de coco|Doçura cozida devagar, embrulhada em folhas|Chapéu ngob|Chapéu de folhas trançadas usado pelos vendedores de barco|Manhã no mercado flutuante (gravura)|Barcos de madeira cheios de frutas e flores",
            ru: "Конфеты из кокосового сахара|Медленно уваренная сладость в листьях|Шляпа нгоб|Плетёная шляпа из листьев, как у торговцев на лодках|Утро на плавучем рынке (принт)|Деревянные лодки, полные фруктов и цветов",
            ja: "ココナッツシュガーのお菓子|葉っぱで包んだ、じっくり煮つめた甘さ|ンゴップ（編みがさ）|舟の売り子さんがかぶる葉っぱの編みがさ|水上マーケットの朝（アートプリント）|果物と花をたっぷり積んだ木の舟" }],
        ["phu-chi-fa", ["🌫️", 4], ["🧵", 9], ["🌄"], {
            th: "ชุดโปสการ์ดทะเลหมอก|ภาพเมฆลอยใต้แนวเขา 4 มุม|กระเป๋าปักลายม้ง|ลายปักสีสดจากฝีมือช่างในชุมชน|ภาพพิมพ์ตะวันขึ้นเหนือทะเลหมอก|แสงทองทอลงบนทะเลเมฆ",
            en: "Sea-of-mist postcard set|Four views of clouds rolling below the ridge|Hmong embroidered pouch|Bright cross-stitch made by local artisans|Sunrise over the mist (art print)|Golden light spilling over a sea of clouds",
            zh: "云海明信片套组|山脊下翻滚云海的四个视角|苗族刺绣小包|当地手艺人缝制的鲜艳十字绣|云海日出（艺术版画）|金色晨光洒在云海上",
            hi: "बादलों के समुद्र के पोस्टकार्ड|पहाड़ी के नीचे तैरते बादलों के चार दृश्य|ह्मोंग कढ़ाई वाली थैली|स्थानीय कारीगरों की चटख क्रॉस-स्टिच|धुंध के ऊपर सूर्योदय (आर्ट प्रिंट)|बादलों के समुद्र पर बिखरती सुनहरी रोशनी",
            es: "Postales del mar de niebla|Cuatro vistas de nubes bajo la cresta|Monedero bordado hmong|Punto de cruz colorido hecho por artesanas locales|Amanecer sobre la niebla (lámina)|Luz dorada derramándose sobre un mar de nubes",
            fr: "Cartes de la mer de brume|Quatre vues des nuages sous la crête|Pochette brodée hmong|Point de croix vif réalisé par des artisanes locales|Lever de soleil sur la brume (estampe)|Une lumière dorée sur une mer de nuages",
            ar: "مجموعة بطاقات بحر الضباب|أربعة مناظر لسحب تنساب تحت الحافة الجبلية|محفظة بتطريز الهمونغ|غرزة متصالبة زاهية من صنع حرفيات محليات|شروق فوق الضباب (طبعة فنية)|ضوء ذهبي ينسكب على بحر من السحب",
            pt: "Postais do mar de névoa|Quatro vistas das nuvens abaixo da crista|Necessaire bordada hmong|Ponto-cruz colorido feito por artesãs locais|Nascer do sol sobre a névoa (gravura)|Luz dourada sobre um mar de nuvens",
            ru: "Открытки «Море тумана»|Четыре вида облаков под хребтом|Мешочек с вышивкой хмонг|Яркая вышивка крестиком от местных мастериц|Рассвет над туманом (принт)|Золотой свет над морем облаков",
            ja: "雲海のポストカードセット|尾根の下に広がる雲の4つの景色|モン族刺しゅうのポーチ|地元の作り手による色あざやかなクロスステッチ|雲海の日の出（アートプリント）|雲の海にこぼれる金色の光" }],
        ["chiang-mai-yi-peng", ["🏮", 6], ["☂️", 9], ["🌟"], {
            th: "โคมกระดาษล้านนา|โคมพับได้ ให้แสงนวลตา|ร่มบ่อสร้างจิ๋ว|ร่มกระดาษสาวาดลายด้วยมือ|โคมดาวล้านนา|โคมรูปดาวเรืองแสงแบบภาคเหนือ",
            en: "Lanna paper lantern|A folding paper lantern for a soft glow|Bo Sang mini umbrella|A hand-painted mulberry-paper umbrella|Lanna star lantern|A glowing star-shaped lantern in northern Thai style",
            zh: "兰纳纸灯笼|可折叠的纸灯笼，光线柔和|博桑迷你纸伞|手绘桑皮纸伞|兰纳星形灯|泰北风格的发光星星灯",
            hi: "लन्ना काग़ज़ी लालटेन|नरम रोशनी वाली मुड़ने वाली लालटेन|बो सांग छोटा छाता|शहतूत काग़ज़ का हाथ से रंगा छाता|लन्ना तारा लालटेन|उत्तरी थाई शैली की चमकती तारे जैसी लालटेन",
            es: "Farolillo de papel lanna|Un farolillo plegable de luz suave|Sombrilla mini de Bo Sang|Sombrilla de papel de morera pintada a mano|Farol estrella lanna|Un farol en forma de estrella al estilo del norte de Tailandia",
            fr: "Lanterne en papier lanna|Une lanterne pliante à la lumière douce|Mini-ombrelle de Bo Sang|Ombrelle en papier de mûrier peinte à la main|Lanterne étoile lanna|Une lanterne étoilée lumineuse, style du nord de la Thaïlande",
            ar: "فانوس ورقي من لانا|فانوس قابل للطي بضوء ناعم|مظلة بو سانغ صغيرة|مظلة من ورق التوت مرسومة يدويًا|فانوس النجمة من لانا|فانوس مضيء على شكل نجمة بطراز شمال تايلاند",
            pt: "Lanterna de papel lanna|Uma lanterna dobrável de luz suave|Sombrinha mini de Bo Sang|Sombrinha de papel de amoreira pintada à mão|Lanterna estrela lanna|Uma lanterna em forma de estrela no estilo do norte da Tailândia",
            ru: "Бумажный фонарик ланна|Складной фонарик с мягким светом|Мини-зонтик из Бо Санга|Зонтик из шелковичной бумаги с ручной росписью|Фонарь-звезда ланна|Светящийся фонарь-звезда в северотайском стиле",
            ja: "ランナーの紙ランタン|やさしく灯る折りたたみ紙ランタン|ボーサーンのミニ傘|手描きの桑の紙の傘|ランナーの星ランタン|北タイ風の光る星型ランタン" }],
        ["ayutthaya", ["🍬", 4], ["🐘", 7], ["🏛️"], {
            th: "โรตีสายไหม|สายไหมนุ่มฟูห่อด้วยแป้งบาง|ช้างไม้แกะสลัก|ช้างไม้ตัวน้อย อ่อนโยนแต่แข็งแรง|ภาพลายเส้นเมืองเก่า|ปรางค์อิฐโบราณกับต้นไม้ในลายเส้นหมึก",
            en: "Roti sai mai|Silky cotton candy rolled in thin crepes|Wooden elephant figurine|A small hand-carved elephant, gentle and strong|Old capital ink drawing|Ancient brick towers and trees in fine ink lines",
            zh: "罗蒂丝糖卷|薄饼卷着丝滑棉花糖|木雕小象|手工雕刻的小象，温柔又有力量|古都墨线画|古老砖塔与树木的细腻墨线",
            hi: "रोटी साई माई|पतली रोटी में लिपटी रेशमी कॉटन कैंडी|लकड़ी का हाथी|हाथ से तराशा छोटा हाथी, कोमल और मज़बूत|पुरानी राजधानी का स्याही चित्र|बारीक स्याही रेखाओं में प्राचीन ईंट के शिखर और पेड़",
            es: "Roti sai mai|Algodón de azúcar sedoso enrollado en crepes finas|Elefante de madera|Un elefantito tallado a mano, tierno y fuerte|Dibujo a tinta de la antigua capital|Torres de ladrillo antiguas y árboles en finas líneas de tinta",
            fr: "Roti sai mai|Barbe à papa soyeuse roulée dans de fines crêpes|Éléphant en bois|Un petit éléphant sculpté à la main, doux et fort|Dessin à l’encre de l’ancienne capitale|Tours de brique anciennes et arbres en fins traits d’encre",
            ar: "روتي ساي ماي|غزل البنات الحريري ملفوف في فطائر رقيقة|فيل خشبي|فيل صغير منحوت يدويًا، لطيف وقوي|رسم بالحبر للعاصمة القديمة|أبراج طوب قديمة وأشجار بخطوط حبر دقيقة",
            pt: "Roti sai mai|Algodão-doce sedoso enrolado em crepes finos|Elefantinho de madeira|Um elefantinho entalhado à mão, gentil e forte|Desenho a nanquim da antiga capital|Torres de tijolo antigas e árvores em traços finos de nanquim",
            ru: "Роти сай май|Шёлковая сахарная вата в тонких блинчиках|Деревянный слоник|Маленький резной слон, мягкий и сильный|Древняя столица тушью|Старинные кирпичные башни и деревья тонкими линиями туши",
            ja: "ロティサイマイ|うすいクレープで巻いた、ふわふわの綿あめ|木彫りのぞう|手彫りの小さなぞう。やさしくて力強い|古都のペン画|古いれんがの塔と木々を細い墨の線で" }],
        ["khao-yai", ["🥛", 4], ["🦌", 5], ["🦜"], {
            th: "ลูกอมนมฟาร์ม|ลูกอมนมนุ่มจากฟาร์มโคนมแถบนั้น|อาร์มปักลายกวาง|กวางป่าตัวน้อยไว้เย็บติดกระเป๋า|นกเงือกไม้แกะสลัก|นกกกแกะจากไม้เก่านำกลับมาใช้",
            en: "Farm milk candy|Creamy chews from the dairy farms nearby|Deer embroidered patch|A sambar deer patch to sew on your bag|Hornbill wood carving|A great hornbill carved from reclaimed wood",
            zh: "牧场牛奶糖|附近奶牛场的香浓软糖|小鹿刺绣贴布|水鹿图案，可缝在包上|犀鸟木雕|用回收木材雕成的大犀鸟",
            hi: "फ़ार्म दूध की टॉफ़ी|पास के डेयरी फ़ार्म की मलाईदार टॉफ़ी|हिरण कढ़ाई पैच|बैग पर सिलने के लिए सांभर हिरण का पैच|धनेश की लकड़ी की नक्काशी|पुरानी लकड़ी से तराशा बड़ा धनेश पक्षी",
            es: "Caramelos de leche de granja|Caramelos cremosos de las granjas lecheras cercanas|Parche bordado de ciervo|Un ciervo sambar para coser en tu bolso|Talla de cálao en madera|Un gran cálao tallado en madera recuperada",
            fr: "Bonbons au lait de ferme|Des caramels crémeux des fermes laitières voisines|Écusson brodé cerf|Un cerf sambar à coudre sur ton sac|Calao sculpté en bois|Un grand calao sculpté dans du bois récupéré",
            ar: "حلوى حليب المزرعة|حلوى كريمية من مزارع الألبان القريبة|رقعة مطرزة بغزال|رقعة غزال سامبار لتخيطها على حقيبتك|منحوتة خشبية لطائر أبو قرن|طائر أبو قرن الكبير منحوت من خشب معاد استخدامه",
            pt: "Balas de leite da fazenda|Balas cremosas das fazendas leiteiras próximas|Patch bordado de cervo|Um cervo-sambar para costurar na sua bolsa|Calau entalhado em madeira|Um grande calau entalhado em madeira reaproveitada",
            ru: "Молочные ириски с фермы|Сливочные ириски с ближних молочных ферм|Нашивка с оленем|Олень-замбар, чтобы пришить на сумку|Резная птица-носорог|Большая птица-носорог из переработанного дерева",
            ja: "牧場のミルクキャンディ|近くの牧場から、まろやかなミルクのあめ|シカの刺しゅうワッペン|かばんに縫いつけられるサンバーのワッペン|サイチョウの木彫り|再利用の木から彫った大きなサイチョウ" }],
        ["phang-nga", ["🥜", 5], ["🏝️", 6], ["🌊"], {
            th: "เม็ดมะม่วงหิมพานต์อบ|เม็ดกรอบ ๆ จากสวนภาคใต้|ลูกแก้วเกาะจิ๋ว|เกาะหินปูนตัวน้อยในโดมแก้ว|ภาพวาดอ่าวพังงา|เรือแคนูล่องผ่านเกาะเขียวเข้าสู่ทะเลในที่ซ่อนอยู่",
            en: "Roasted cashews|Crunchy cashews from southern orchards|Islet snow globe|A tiny limestone island under a glass dome|Bay of islands painting|A canoe gliding past green islands into a hidden lagoon",
            zh: "烤腰果|来自南部果园的香脆腰果|小岛水晶球|玻璃罩里的迷你石灰岩小岛|海湾群岛画|独木舟滑过绿色小岛，驶进隐秘的潟湖",
            hi: "भुने काजू|दक्षिणी बाग़ों के कुरकुरे काजू|टापू स्नो ग्लोब|काँच के गुंबद में छोटा चूना-पत्थर टापू|द्वीपों वाली खाड़ी (पेंटिंग)|हरे टापुओं के पास से छिपे लैगून में जाती डोंगी",
            es: "Anacardos tostados|Anacardos crujientes de huertos del sur|Bola de nieve con islote|Una islita de caliza bajo una cúpula de cristal|Bahía de islas (pintura)|Una canoa entre islas verdes rumbo a una laguna escondida",
            fr: "Noix de cajou grillées|Des noix de cajou croquantes des vergers du sud|Boule à neige îlot|Un petit îlot calcaire sous un dôme de verre|Baie aux îles (peinture)|Un canoë glisse entre des îles vertes vers un lagon caché",
            ar: "كاجو محمص|كاجو مقرمش من بساتين الجنوب|كرة ثلج بجزيرة صغيرة|جزيرة جيرية صغيرة تحت قبة زجاجية|لوحة خليج الجزر|زورق ينساب بين جزر خضراء نحو بحيرة مخفية",
            pt: "Castanhas-de-caju torradas|Castanhas crocantes de pomares do sul|Globo de neve com ilhota|Uma ilhota de calcário sob uma cúpula de vidro|Baía das ilhas (pintura)|Uma canoa deslizando entre ilhas verdes rumo a uma lagoa escondida",
            ru: "Жареные кешью|Хрустящие кешью из южных садов|Снежный шар с островком|Крошечный известняковый остров под стеклянным куполом|Залив островов (картина)|Каноэ скользит мимо зелёных островов к скрытой лагуне",
            ja: "ローストカシューナッツ|南の果樹園のカリッとしたカシューナッツ|小島のスノードーム|ガラスの中の小さな石灰岩の島|島々の湾（絵画）|緑の島々をぬけて、かくれた入り江へ進むカヌー" }],
        ["bangkok-chao-phraya", ["🛥️", 4], ["🍵", 5], ["🌇"], {
            th: "แม่เหล็กเรือด่วน|เรือลำเล็กไว้ติดประตูตู้เย็น|ชาไทยแบบผง|ชาดำหอมเครื่องเทศ ชงได้ชาสีส้มหวานมัน|ภาพพิมพ์วัดอรุณยามเย็น|ยอดปรางค์ริมน้ำเรืองแสงตอนตะวันลับฟ้า",
            en: "River ferry magnet|A little river boat for your fridge door|Thai tea mix|Spiced black tea for a sweet orange cup|Temple of Dawn at dusk (art print)|Riverside spires glowing at sunset",
            zh: "河船冰箱贴|贴在冰箱门上的小河船|泰式奶茶粉|带香料的红茶，冲出一杯甜甜的橙色奶茶|黎明寺暮色（艺术版画）|夕阳中发光的河畔尖塔",
            hi: "नदी नाव मैग्नेट|फ्रिज के दरवाज़े के लिए छोटी नदी नाव|थाई चाय मिक्स|मसालेदार काली चाय, मीठे नारंगी कप के लिए|भोर का मंदिर, शाम को (आर्ट प्रिंट)|सूर्यास्त में चमकते नदी किनारे के शिखर",
            es: "Imán de barco fluvial|Un barquito de río para la puerta de tu nevera|Mezcla de té tailandés|Té negro especiado para una taza dulce y naranja|Templo del Amanecer al anochecer (lámina)|Agujas junto al río brillando al atardecer",
            fr: "Magnet bateau du fleuve|Un petit bateau de rivière pour la porte du frigo|Mélange de thé thaï|Thé noir épicé pour une tasse orange et douce|Temple de l’Aube au crépuscule (estampe)|Des flèches au bord du fleuve qui brillent au couchant",
            ar: "مغناطيس قارب نهري|قارب نهري صغير لباب الثلاجة|خلطة الشاي التايلاندي|شاي أسود متبّل لكوب برتقالي حلو|معبد الفجر عند الغسق (طبعة فنية)|أبراج على ضفة النهر تتوهج عند الغروب",
            pt: "Ímã de barco do rio|Um barquinho de rio para a porta da geladeira|Mistura de chá tailandês|Chá preto com especiarias para uma xícara doce e laranja|Templo da Aurora ao entardecer (gravura)|Torres à beira do rio brilhando no pôr do sol",
            ru: "Магнит с речным трамвайчиком|Маленький речной кораблик для дверцы холодильника|Смесь тайского чая|Пряный чёрный чай для сладкой оранжевой чашки|Храм Зари в сумерках (принт)|Шпили у реки сияют на закате",
            ja: "川の渡し舟マグネット|冷蔵庫のドアにはる小さな川舟|タイティーミックス|スパイス香る紅茶で、甘いオレンジ色の一杯に|夕暮れの暁の寺（アートプリント）|夕日に輝く川辺の塔" }],
        ["bangkok-lumphini", ["🦎", 5], ["🧺", 6], ["🦢"], {
            th: "ตุ๊กตาตัวเงินตัวทอง|เพื่อนบ้านใจเย็นที่ชอบนอนอาบแดดในสวน|เสื่อปิกนิก|เสื่อม้วนได้ ไว้นั่งเล่นใต้ร่มไม้ยามบ่าย|ภาพสีน้ำเรือเป็ดในบึง|เรือถีบลอยช้า ๆ มีตึกเมืองอยู่ด้านหลัง",
            en: "Monitor lizard plush|The park's calm, sunbathing neighbor|Picnic mat|A roll-up mat for slow afternoons under the trees|Swan boats on the lake (watercolor)|Pedal boats drifting with city towers behind",
            zh: "巨蜥玩偶|公园里悠闲晒太阳的邻居|野餐垫|可卷起的垫子，在树荫下慢慢度过午后|湖上天鹅船（水彩）|脚踏船慢慢漂着，背后是城市高楼",
            hi: "गोह का सॉफ़्ट टॉय|पार्क का शांत, धूप सेंकता पड़ोसी|पिकनिक चटाई|पेड़ों के नीचे धीमी दोपहरों के लिए लपेटने वाली चटाई|झील पर हंस नावें (जलरंग)|शहर की इमारतों के आगे धीरे बहती पैडल नावें",
            es: "Peluche de varano|El vecino tranquilo del parque que toma el sol|Esterilla de pícnic|Una esterilla enrollable para tardes lentas bajo los árboles|Barcas cisne en el lago (acuarela)|Barcas a pedales flotando con los rascacielos detrás",
            fr: "Peluche varan|Le voisin calme du parc qui prend le soleil|Natte de pique-nique|Une natte enroulable pour les après-midi tranquilles sous les arbres|Pédalos cygnes sur le lac (aquarelle)|Des pédalos qui dérivent devant les tours de la ville",
            ar: "دمية ورل|جار الحديقة الهادئ الذي يحب الشمس|بساط نزهة|بساط يُلف لأوقات العصر الهادئة تحت الأشجار|قوارب البجع في البحيرة (لوحة مائية)|قوارب بدواسات تنساب وخلفها أبراج المدينة",
            pt: "Pelúcia de lagarto-monitor|O vizinho tranquilo do parque que adora tomar sol|Esteira de piquenique|Uma esteira de enrolar para tardes lentas sob as árvores|Pedalinhos de cisne no lago (aquarela)|Pedalinhos flutuando com os prédios da cidade ao fundo",
            ru: "Плюшевый варан|Спокойный сосед из парка, любитель погреться на солнце|Коврик для пикника|Сворачиваемый коврик для неспешных дней под деревьями|Лодки-лебеди на озере (акварель)|Катамараны плывут на фоне городских башен",
            ja: "オオトカゲのぬいぐるみ|公園でひなたぼっこする、のんびりしたご近所さん|ピクニックマット|木かげでのんびり過ごす午後のための丸められるマット|池のスワンボート（水彩画）|街のビルを背にゆっくり進む足こぎボート" }],
        ["chiang-rai-white-temple", ["✏️", 4], ["🍵", 7], ["🏯"], {
            th: "ที่คั่นหนังสือลายเส้นสีขาว|ลวดลายขาวเงินละเอียดบนกระดาษแข็ง|ชาอู่หลงดอย|ชาหอมกลิ่นดอกไม้จากดอยเชียงราย|ภาพพิมพ์วัดร่องขุ่น|งานสถาปัตยกรรมสีขาวเงินระยิบระยับในแบบงานศิลปะ",
            en: "White line-art bookmark|Delicate white-and-silver patterns on card|Highland oolong tea|A floral tea from the hills of Chiang Rai|White Temple (art print)|Shimmering white-and-silver architecture as art",
            zh: "白色线描书签|卡纸上细腻的白银花纹|高山乌龙茶|来自清莱山间的花香茶|白庙（艺术版画）|以艺术呈现的闪亮白银建筑",
            hi: "सफ़ेद रेखाचित्र बुकमार्क|कार्ड पर बारीक सफ़ेद-चाँदी डिज़ाइन|पहाड़ी ऊलोंग चाय|चियांग राय की पहाड़ियों की फूलों-सी महकती चाय|व्हाइट टेम्पल (आर्ट प्रिंट)|कला के रूप में झिलमिलाती सफ़ेद-चाँदी वास्तुकला",
            es: "Marcapáginas de líneas blancas|Delicados motivos blancos y plateados sobre cartulina|Té oolong de montaña|Un té floral de las colinas de Chiang Rai|Templo Blanco (lámina)|Arquitectura blanca y plateada que brilla, como obra de arte",
            fr: "Marque-page à motifs blancs|De délicats motifs blanc et argent sur carton|Oolong des montagnes|Un thé floral des collines de Chiang Rai|Temple Blanc (estampe)|Une architecture blanche et argentée scintillante, en œuvre d’art",
            ar: "فاصل كتاب برسوم بيضاء|زخارف بيضاء وفضية دقيقة على ورق مقوى|شاي أولونغ جبلي|شاي بنكهة زهرية من تلال تشيانغ راي|المعبد الأبيض (طبعة فنية)|عمارة بيضاء وفضية متلألئة كعمل فني",
            pt: "Marcador de traços brancos|Delicados padrões brancos e prateados em cartão|Chá oolong da montanha|Um chá floral das colinas de Chiang Rai|Templo Branco (gravura)|Arquitetura branca e prateada cintilante, como arte",
            ru: "Закладка с белым узором|Тонкий бело-серебряный узор на картоне|Горный улун|Цветочный чай с холмов Чианграя|Белый храм (принт)|Мерцающая бело-серебряная архитектура как произведение искусства",
            ja: "白い線画のしおり|厚紙に描いた繊細な白と銀の模様|山の烏龍茶|チェンライの丘で育った花の香りのお茶|白い寺院（アートプリント）|白と銀にきらめく建築をアートとして" }],
        ["sukhothai", ["🌸", 5], ["🏺", 9], ["🌕"], {
            th: "ชุดทำกระทงใบตอง|พับกระทงน้อยจากใบตองและดอกไม้|ถ้วยเคลือบสีเขียวไข่กา|เคลือบสีเขียวอ่อนแบบเครื่องสังคโลก|ภาพวาดเมืองเก่าใต้แสงจันทร์|สระบัวและโบราณสถานใต้จันทร์เต็มดวง",
            en: "Banana-leaf krathong kit|Fold a little float of leaves and flowers|Celadon-style bowl|A sea-green glaze inspired by old Sangkhalok ware|Moonlit old city (painting)|Lotus ponds and old ruins under a full moon",
            zh: "芭蕉叶水灯手作包|用叶子和花折一盏小水灯|青瓷风小碗|灵感来自宋加洛古瓷的青绿釉色|月下古城（画作）|满月下的莲花池与古迹",
            hi: "केले के पत्ते का क्राथोंग किट|पत्तों और फूलों से छोटी तैरती नाव बनाएँ|सेलाडॉन शैली का कटोरा|पुराने संगखलोक बर्तनों से प्रेरित समुद्री-हरा ग्लेज़|चाँदनी में पुराना शहर (पेंटिंग)|पूरे चाँद के नीचे कमल ताल और प्राचीन खंडहर",
            es: "Kit de krathong de hoja de plátano|Dobla una balsita de hojas y flores|Cuenco estilo celadón|Esmalte verde mar inspirado en la antigua cerámica Sangkhalok|Ciudad antigua a la luz de la luna (pintura)|Estanques de lotos y ruinas bajo la luna llena",
            fr: "Kit krathong en feuille de bananier|Plie un petit radeau de feuilles et de fleurs|Bol façon céladon|Un émail vert d’eau inspiré de l’ancienne céramique de Sangkhalok|La vieille ville au clair de lune (peinture)|Bassins de lotus et ruines sous la pleine lune",
            ar: "عدة كراثونغ من ورق الموز|اصنع طوفًا صغيرًا من الأوراق والزهور|وعاء بطراز السيلادون|طلاء أخضر بحري مستوحى من خزف سانغخالوك القديم|المدينة القديمة تحت ضوء القمر (لوحة)|برك اللوتس والآثار القديمة تحت البدر",
            pt: "Kit de krathong de folha de bananeira|Dobre uma jangadinha de folhas e flores|Tigela estilo celadon|Esmalte verde-mar inspirado na antiga cerâmica Sangkhalok|Cidade antiga ao luar (pintura)|Lagos de lótus e ruínas sob a lua cheia",
            ru: "Набор для кратонга из бананового листа|Сложи маленький плотик из листьев и цветов|Чаша в стиле селадон|Морская зелёная глазурь по мотивам старинной керамики Сангкхалок|Старый город при луне (картина)|Пруды с лотосами и древние руины под полной луной",
            ja: "バナナの葉のクラトンキット|葉と花で小さな灯ろう舟を折ろう|青磁風の小鉢|古いサンカローク焼きにならった海のような緑の釉|月夜の古都（絵画）|満月の下のはすの池と遺跡" }],
        ["pai", ["🧣", 7], ["🫖", 5], ["⛰️"], {
            th: "ผ้าพันคอทอมือ|ผ้าฝ้ายนุ่มจากกี่ทอของหมู่บ้าน|ชาสมุนไพรหุบเขา|ตะไคร้กับใบเตยสำหรับค่ำคืนสบาย ๆ|ภาพพิมพ์กองแลนยามเย็น|สันดินสีแดงเรืองแสงตอนตะวันใกล้ลับ",
            en: "Handwoven scarf|Soft cotton woven on a village loom|Valley herbal tea|Lemongrass and pandan for slow evenings|Pai Canyon sunset (art print)|Red earth ridges glowing at the end of the day",
            zh: "手织围巾|村里织布机织出的柔软棉布|山谷草本茶|香茅和香兰，适合慢悠悠的夜晚|拜县峡谷日落（艺术版画）|黄昏时发光的红土山脊",
            hi: "हाथ से बुना स्कार्फ़|गाँव के करघे पर बुना मुलायम सूती कपड़ा|घाटी की हर्बल चाय|धीमी शामों के लिए लेमनग्रास और पांडन|पाई कैन्यन का सूर्यास्त (आर्ट प्रिंट)|दिन ढलते चमकती लाल मिट्टी की धारियाँ",
            es: "Bufanda tejida a mano|Algodón suave tejido en un telar del pueblo|Infusión del valle|Hierba limón y pandan para tardes tranquilas|Atardecer en el cañón de Pai (lámina)|Crestas de tierra roja que brillan al final del día",
            fr: "Écharpe tissée main|Coton doux tissé sur un métier du village|Tisane de la vallée|Citronnelle et pandan pour les soirées tranquilles|Coucher de soleil sur le canyon de Pai (estampe)|Des crêtes de terre rouge qui rougeoient en fin de journée",
            ar: "وشاح منسوج يدويًا|قطن ناعم منسوج على نول القرية|شاي أعشاب الوادي|عشبة الليمون والباندان لأمسيات هادئة|غروب في وادي باي (طبعة فنية)|حواف من التراب الأحمر تتوهج في آخر النهار",
            pt: "Cachecol tecido à mão|Algodão macio tecido num tear da vila|Chá de ervas do vale|Capim-limão e pandan para fins de tarde tranquilos|Pôr do sol no cânion de Pai (gravura)|Cristas de terra vermelha brilhando no fim do dia",
            ru: "Шарф ручной работы|Мягкий хлопок с деревенского станка|Травяной чай из долины|Лемонграсс и пандан для тихих вечеров|Закат над каньоном Пай (принт)|Гребни красной земли сияют в конце дня",
            ja: "手織りのストール|村の機織りで織ったやわらかい綿|谷のハーブティー|レモングラスとパンダンで、のんびりした夜に|パーイ・キャニオンの夕日（アートプリント）|一日の終わりに輝く赤土の尾根" }],
        ["koh-samui", ["🧼", 5], ["🐢", 6], ["🏖️"], {
            th: "สบู่น้ำมันมะพร้าว|สบู่อ่อนโยนกลิ่นเมืองร้อน|พวงกุญแจเต่าทะเลไม้|เต่าแกะสลักตัวน้อยไว้ห้อยกุญแจ|ภาพวาดชายหาดยามเช้า|ต้นมะพร้าวเอนตัวเหนืออ่าวเงียบสงบ",
            en: "Coconut oil soap|A gentle soap with a tropical scent|Sea turtle wood charm|A little carved turtle for your keys|Palm beach sunrise (painting)|Coconut palms leaning over a quiet bay",
            zh: "椰子油香皂|带着热带香气的温和香皂|木雕海龟挂饰|挂在钥匙上的小海龟|椰林海滩日出（画作）|椰子树斜倚在宁静的海湾上",
            hi: "नारियल तेल साबुन|उष्णकटिबंधीय ख़ुशबू वाला कोमल साबुन|समुद्री कछुए का लकड़ी का चार्म|चाबियों के लिए नक्काशीदार छोटा कछुआ|ताड़ वाले तट पर सूर्योदय (पेंटिंग)|शांत खाड़ी पर झुके नारियल के पेड़",
            es: "Jabón de aceite de coco|Un jabón suave con aroma tropical|Dije de tortuga marina en madera|Una tortuguita tallada para tus llaves|Amanecer en la playa de palmeras (pintura)|Cocoteros inclinados sobre una bahía tranquila",
            fr: "Savon à l’huile de coco|Un savon doux au parfum tropical|Porte-clés tortue marine en bois|Une petite tortue sculptée pour tes clés|Lever de soleil sur la plage (peinture)|Des cocotiers penchés sur une baie paisible",
            ar: "صابون زيت جوز الهند|صابون لطيف برائحة استوائية|تعليقة سلحفاة بحرية خشبية|سلحفاة صغيرة منحوتة لمفاتيحك|شروق على شاطئ النخيل (لوحة)|نخيل جوز الهند يميل فوق خليج هادئ",
            pt: "Sabonete de óleo de coco|Um sabonete suave com aroma tropical|Chaveiro de tartaruga-marinha de madeira|Uma tartaruguinha entalhada para suas chaves|Nascer do sol na praia de coqueiros (pintura)|Coqueiros inclinados sobre uma baía tranquila",
            ru: "Мыло с кокосовым маслом|Нежное мыло с тропическим ароматом|Деревянный брелок-черепашка|Маленькая резная черепаха для ключей|Рассвет на пляже с пальмами (картина)|Кокосовые пальмы склоняются над тихой бухтой",
            ja: "ココナッツオイルの石けん|南国の香りのやさしい石けん|ウミガメの木のチャーム|鍵につけられる小さな彫りもののカメ|ヤシの浜の朝日（絵画）|しずかな入り江にかたむくヤシの木" }],
        ["hua-hin", ["🦑", 4], ["🚉", 8], ["🐎"], {
            th: "ปลาหมึกปรุงรสริมทะเล|ขนมหวานเค็มจากร้านริมหาด|สถานีรถไฟจำลอง|สถานีไม้สีแดงครีมอันคุ้นตา|ภาพสีน้ำม้าเดินชายหาดยามเช้า|ม้าใจดีเดินเล่นริมหาดเงียบ ๆ ตอนเช้า",
            en: "Seaside squid snack|A sweet-savory snack from the beach stalls|Old station miniature|The red-and-cream wooden railway station|Beach ponies at dawn (watercolor)|Gentle horses walking along the quiet morning shore",
            zh: "海边鱿鱼零食|海滩小摊的甜咸小吃|老车站模型|红白相间的木造火车站|黎明海滩上的小马（水彩）|温顺的马儿沿着清晨安静的海岸漫步",
            hi: "समुद्र-किनारे का स्क्विड स्नैक|तट के ठेलों का मीठा-नमकीन नाश्ता|पुराने स्टेशन का मॉडल|लाल-क्रीम रंग का लकड़ी का रेलवे स्टेशन|भोर में तट के टट्टू (जलरंग)|शांत सुबह के किनारे टहलते सौम्य घोड़े",
            es: "Snack de calamar playero|Un bocado dulce y salado de los puestos de playa|Estación antigua en miniatura|La estación de tren de madera roja y crema|Ponis en la playa al alba (acuarela)|Caballos tranquilos paseando por la orilla al amanecer",
            fr: "Encas de calamar|Une douceur sucrée-salée des stands de plage|Mini gare ancienne|La gare en bois rouge et crème|Poneys sur la plage à l’aube (aquarelle)|De doux chevaux qui marchent sur le rivage calme du matin",
            ar: "وجبة حبار الشاطئ|وجبة حلوة ومالحة من أكشاك الشاطئ|مجسم المحطة القديمة|محطة القطار الخشبية بالأحمر والكريمي|مهور الشاطئ عند الفجر (لوحة مائية)|خيول هادئة تمشي على الشاطئ في صباح ساكن",
            pt: "Petisco de lula da praia|Um petisco doce e salgado das barraquinhas da praia|Miniatura da estação antiga|A estação de trem de madeira vermelha e creme|Pôneis na praia ao amanhecer (aquarela)|Cavalos mansos caminhando pela praia na manhã tranquila",
            ru: "Кальмар-закуска с набережной|Сладко-солёная закуска из пляжных лавок|Мини-вокзал|Деревянный вокзал в красно-кремовых тонах|Пони на пляже на рассвете (акварель)|Спокойные лошади идут по тихому утреннему берегу",
            ja: "浜辺のイカのおやつ|海辺の屋台の甘じょっぱいおやつ|古い駅のミニチュア|赤とクリーム色の木造の駅舎|夜明けの浜辺のポニー（水彩画）|しずかな朝の波打ちぎわを歩くおだやかな馬" }],
        ["nan", ["🧵", 6], ["🚲", 4], ["💞"], {
            th: "ที่รองแก้วผ้าทอไทลื้อ|ลายดั้งเดิมจากช่างทอเมืองน่าน|แม่เหล็กจักรยานเมืองเก่า|ปั่นช้า ๆ ผ่านบ้านไม้สัก|ภาพพิมพ์ปู่ม่านย่าม่าน|ภาพจิตรกรรม “กระซิบรัก” อันโด่งดัง ในแบบภาพพิมพ์ศิลปะ",
            en: "Tai Lue woven coaster|Traditional patterns from Nan's weavers|Old-town bicycle magnet|For slow rides past teak houses|Whispering couple mural (art print)|The famous mural of a couple whispering, as an art print",
            zh: "傣泐织布杯垫|难府织工的传统花纹|老城自行车冰箱贴|骑着车慢慢经过柚木老屋|耳语情侣壁画（艺术版画）|著名的情侣耳语壁画，复刻为艺术版画",
            hi: "ताई लू बुना कोस्टर|नान के बुनकरों के पारंपरिक डिज़ाइन|पुराने शहर की साइकिल मैग्नेट|सागौन के घरों के पास धीमी सैर के लिए|फुसफुसाते जोड़े का भित्तिचित्र (आर्ट प्रिंट)|फुसफुसाते जोड़े का प्रसिद्ध भित्तिचित्र, आर्ट प्रिंट के रूप में",
            es: "Posavasos tejido tai lue|Motivos tradicionales de las tejedoras de Nan|Imán de bici del casco antiguo|Para paseos lentos entre casas de teca|Mural de la pareja que susurra (lámina)|El famoso mural de una pareja susurrando, en lámina artística",
            fr: "Dessous de verre tissé tai lue|Motifs traditionnels des tisserandes de Nan|Magnet vélo de la vieille ville|Pour flâner à vélo entre les maisons en teck|La fresque du couple qui chuchote (estampe)|La célèbre fresque d’un couple qui chuchote, en estampe d’art",
            ar: "قاعدة أكواب منسوجة بطراز تاي لو|نقوش تقليدية من نساجات نان|مغناطيس دراجة البلدة القديمة|لجولات هادئة بين بيوت خشب الساج|جدارية الحبيبين الهامسين (طبعة فنية)|الجدارية الشهيرة لزوجين يتهامسان، كطبعة فنية",
            pt: "Porta-copos tecido tai lue|Padrões tradicionais das tecelãs de Nan|Ímã de bicicleta da cidade velha|Para passeios lentos entre casas de teca|Mural do casal sussurrando (gravura)|O famoso mural de um casal sussurrando, em gravura artística",
            ru: "Подставка из ткани тай лы|Традиционные узоры ткачих Нана|Магнит-велосипед старого города|Для неспешных прогулок мимо тиковых домов|Фреска «Шёпот» (принт)|Знаменитая фреска с шепчущейся парой как художественный принт",
            ja: "タイルーの織物コースター|ナーンの織り手による伝統の模様|旧市街の自転車マグネット|チーク材の家々をゆっくりめぐるために|ささやく恋人の壁画（アートプリント）|有名な「ささやく二人」の壁画をアートプリントで" }],
        ["khao-sok", ["🌺", 5], ["🛖", 8], ["🌿"], {
            th: "เข็มกลัดดอกบัวผุด|ดอกไม้ยักษ์แห่งป่าฝน ในแบบเข็มกลัดลงยา|แพไม้ไผ่จำลอง|บ้านแพลอยอยู่บนทะเลสาบสีเขียว|ภาพวาดหมอกเหนือทะเลสาบยามเช้า|ยอดเขาในป่าโผล่ขึ้นจากผืนน้ำนิ่ง",
            en: "Rafflesia flower pin|The giant rainforest bloom, as an enamel pin|Floating raft-house model|A bamboo hut resting on the green lake|Lake mist at dawn (painting)|Jungle peaks rising from still water",
            zh: "大王花徽章|雨林里的巨型花朵，做成珐琅别针|水上竹筏屋模型|停在绿色湖面上的竹屋|晨雾湖景（画作）|丛林山峰从平静湖面升起",
            hi: "रैफ़्लेसिया फूल पिन|वर्षावन का विशाल फूल, इनेमल पिन के रूप में|तैरते बेड़ा-घर का मॉडल|हरी झील पर टिकी बाँस की झोपड़ी|भोर में झील की धुंध (पेंटिंग)|शांत पानी से उठती जंगल की चोटियाँ",
            es: "Pin de flor rafflesia|La flor gigante de la selva, en pin esmaltado|Maqueta de casa flotante|Una cabaña de bambú sobre el lago verde|Niebla en el lago al alba (pintura)|Picos selváticos que se alzan sobre el agua quieta",
            fr: "Pin’s fleur de rafflésie|La fleur géante de la forêt tropicale, en pin’s émaillé|Maquette de maison flottante|Une cabane en bambou posée sur le lac vert|Brume sur le lac à l’aube (peinture)|Des pics de jungle qui s’élèvent de l’eau calme",
            ar: "دبوس زهرة رافليزيا|زهرة الغابة المطيرة العملاقة على دبوس مطلي|مجسم بيت عائم|كوخ من الخيزران على البحيرة الخضراء|ضباب البحيرة عند الفجر (لوحة)|قمم الغابة ترتفع من الماء الساكن",
            pt: "Broche de flor rafflesia|A flor gigante da floresta tropical, em broche esmaltado|Miniatura de casa flutuante|Uma cabana de bambu sobre o lago verde|Névoa no lago ao amanhecer (pintura)|Picos da selva surgindo da água parada",
            ru: "Значок с раффлезией|Гигантский цветок тропического леса в виде эмалевого значка|Модель плавучего домика|Бамбуковая хижина на зелёном озере|Туман над озером на рассвете (картина)|Лесные вершины поднимаются из тихой воды",
            ja: "ラフレシアのピンバッジ|熱帯雨林の巨大な花をエナメルピンに|水上バンガローの模型|緑の湖にうかぶ竹の小屋|夜明けの湖の霧（絵画）|しずかな水面から立ちあがるジャングルの峰" }],
        ["phuket-old-town", ["🏘️", 5], ["🍍", 4], ["🎨"], {
            th: "แม่เหล็กตึกแถวชิโน|ตึกแถวชิโน-โปรตุกีสสีพาสเทล|สับปะรดอบกรอบ|สับปะรดภูเก็ตอบแห้งกรอบ ๆ|ภาพวาดถนนเมืองเก่า|บานหน้าต่างหลากสีกับโคมไฟในแสงเช้า",
            en: "Shophouse magnet|Pastel Sino-Portuguese shopfronts|Pineapple chips|Crispy dried pineapple from local farms|Old town street (painting)|Colorful shutters and lanterns in morning light",
            zh: "骑楼冰箱贴|粉彩色调的中葡式骑楼|菠萝脆片|本地农场的香脆菠萝干|老城街道（画作）|晨光中五彩的百叶窗与灯笼",
            hi: "शॉपहाउस मैग्नेट|पेस्टल रंग के चीनी-पुर्तगाली शॉपहाउस|अनानास चिप्स|स्थानीय खेतों का कुरकुरा सूखा अनानास|पुराने शहर की गली (पेंटिंग)|सुबह की रोशनी में रंगीन खिड़कियाँ और लालटेनें",
            es: "Imán de casa-tienda|Fachadas sino-portuguesas en tonos pastel|Chips de piña|Piña deshidratada y crujiente de granjas locales|Calle del casco antiguo (pintura)|Contraventanas de colores y farolillos con la luz de la mañana",
            fr: "Magnet maison-boutique|Façades sino-portugaises aux tons pastel|Chips d’ananas|Ananas séché croustillant des fermes locales|Rue de la vieille ville (peinture)|Volets colorés et lanternes dans la lumière du matin",
            ar: "مغناطيس البيوت المتاجر|واجهات صينية برتغالية بألوان الباستيل|رقائق الأناناس|أناناس مجفف مقرمش من مزارع محلية|شارع البلدة القديمة (لوحة)|نوافذ ملونة وفوانيس في ضوء الصباح",
            pt: "Ímã de sobrado|Fachadas sino-portuguesas em tons pastel|Chips de abacaxi|Abacaxi desidratado e crocante de fazendas locais|Rua da cidade velha (pintura)|Janelas coloridas e lanternas na luz da manhã",
            ru: "Магнит с торговым домиком|Пастельные китайско-португальские фасады|Ананасовые чипсы|Хрустящий сушёный ананас с местных ферм|Улица старого города (картина)|Разноцветные ставни и фонарики в утреннем свете",
            ja: "ショップハウスのマグネット|パステルカラーの中国ポルトガル様式の店並み|パイナップルチップス|地元の農園のサクサクドライパイン|旧市街の通り（絵画）|朝の光に色とりどりの雨戸とちょうちん" }],
        ["kyoto-philosophers-path", ["🍡", 5], ["🌸", 4], ["🎴"], {
            th: "ดังโงะมัทฉะ|ขนมแป้งข้าวนุ่ม ๆ รสชาเขียว|ที่คั่นหนังสือซากุระ|ลายกลีบดอกทับแห้งสำหรับอ่านหนังสือหน้าใบไม้ผลิ|ภาพพิมพ์ทางเดินริมคลองฤดูใบไม้ผลิ|ต้นซากุระโน้มกิ่งเหนือทางเดินหินเงียบสงบ",
            en: "Matcha dango|Soft rice dumplings with green tea|Cherry blossom bookmark|A pressed-petal design for spring reading|Canal path in spring (art print)|Cherry trees arching over a quiet stone path",
            zh: "抹茶团子|软糯的抹茶米团子|樱花书签|压花设计，适合春天读书|春日水渠小径（艺术版画）|樱花树弯成拱，覆盖安静的石板路",
            hi: "माचा डांगो|ग्रीन टी वाले मुलायम चावल के गोले|चेरी ब्लॉसम बुकमार्क|वसंत में पढ़ने के लिए दबी पंखुड़ियों वाला डिज़ाइन|वसंत में नहर किनारे का रास्ता (आर्ट प्रिंट)|शांत पत्थर के रास्ते पर झुकी चेरी की डालियाँ",
            es: "Dango de matcha|Bolitas de arroz suaves con té verde|Marcapáginas de cerezo|Diseño de pétalos prensados para leer en primavera|Sendero del canal en primavera (lámina)|Cerezos que forman un arco sobre un tranquilo camino de piedra",
            fr: "Dango au matcha|De tendres boulettes de riz au thé vert|Marque-page cerisier|Un motif de pétales pressés pour lire au printemps|Le chemin du canal au printemps (estampe)|Des cerisiers en arche au-dessus d’un paisible chemin de pierre",
            ar: "دانغو بالماتشا|كرات أرز طرية بالشاي الأخضر|فاصل كتاب بزهر الكرز|تصميم من بتلات مضغوطة لقراءة الربيع|درب القناة في الربيع (طبعة فنية)|أشجار الكرز تنحني فوق درب حجري هادئ",
            pt: "Dango de matcha|Bolinhos de arroz macios com chá verde|Marcador de cerejeira|Desenho de pétalas prensadas para ler na primavera|Caminho do canal na primavera (gravura)|Cerejeiras em arco sobre um caminho de pedra tranquilo",
            ru: "Данго с маття|Мягкие рисовые шарики с зелёным чаем|Закладка с сакурой|Узор из прессованных лепестков для весеннего чтения|Тропа вдоль канала весной (принт)|Вишни склоняются аркой над тихой каменной тропой",
            ja: "抹茶だんご|やわらかいお米のだんごに抹茶をそえて|桜のしおり|春の読書にぴったりの押し花デザイン|春の疏水の小道（アートプリント）|しずかな石の小道にアーチをつくる桜" }],
        ["tokyo-shinjuku-gyoen", ["🎐", 7], ["🍘", 4], ["🍁"], {
            th: "กระดิ่งลมแก้ว (ฟูริน)|เสียงกังวานเบา ๆ ยามลมร้อนพัดผ่าน|ข้าวเกรียบเซมเบ้|ข้าวอบกรอบเคลือบโชยุ ทานคู่ชา|ภาพพิมพ์สวนฤดูใบไม้ร่วง|ใบเมเปิลสีแดงรอบบ่อน้ำนิ่ง ในลายแบบภาพพิมพ์แกะไม้",
            en: "Glass wind chime|A gentle ring on summer breezes|Senbei rice crackers|Crisp soy-glazed crackers for tea time|Autumn garden (woodblock-style print)|Red maples around a still pond",
            zh: "玻璃风铃|夏日微风中轻轻响起|仙贝米饼|酱油味的香脆米饼，配茶刚好|秋日庭园（木版画风版画）|静静池塘边的红枫",
            hi: "काँच की विंड चाइम|गर्मियों की हवा में हल्की खनक|सेनबेई चावल क्रैकर|चाय के साथ सोया-लेपित कुरकुरे क्रैकर|पतझड़ का बगीचा (वुडब्लॉक शैली प्रिंट)|शांत तालाब के चारों ओर लाल मेपल",
            es: "Campanilla de viento de cristal|Un tintineo suave con la brisa de verano|Galletas de arroz senbei|Crujientes y glaseadas con soja, para la hora del té|Jardín en otoño (lámina estilo xilografía)|Arces rojos alrededor de un estanque en calma",
            fr: "Carillon à vent en verre|Un tintement doux dans la brise d’été|Crackers de riz senbei|Croquants et laqués à la sauce soja, pour l’heure du thé|Jardin d’automne (estampe façon gravure sur bois)|Des érables rouges autour d’un étang immobile",
            ar: "جرس ريح زجاجي|رنين لطيف مع نسيم الصيف|مقرمشات أرز سينبي|مقرمشات مطلية بالصويا لوقت الشاي|حديقة في الخريف (طبعة بطراز النقش الخشبي)|أشجار قيقب حمراء حول بركة ساكنة",
            pt: "Sino de vento de vidro|Um tilintar suave na brisa de verão|Biscoitos de arroz senbei|Crocantes e com glaçado de shoyu, para a hora do chá|Jardim no outono (gravura estilo xilogravura)|Bordos vermelhos ao redor de um lago parado",
            ru: "Стеклянный колокольчик фурин|Нежный звон на летнем ветру|Рисовые крекеры сэмбэй|Хрустящие крекеры в соевой глазури к чаю|Осенний сад (принт в стиле гравюры)|Красные клёны вокруг тихого пруда",
            ja: "ガラスの風鈴|夏の風にそっと鳴る音|おせんべい|お茶の時間にぴったりの、しょうゆ味のおせんべい|秋の庭園（木版画風プリント）|しずかな池をかこむ赤いもみじ" }],
        ["seoul-namsan", ["🔒", 5], ["🍪", 4], ["🗼"], {
            th: "พวงกุญแจแม่กุญแจคู่|แม่กุญแจจิ๋วแทนมิตรภาพและคำสัญญา|คุกกี้น้ำผึ้งยักกวา|ขนมน้ำผึ้งโบราณรูปดอกไม้|ภาพพิมพ์หอคอยยามค่ำ|หอคอยบนเนินเขาส่องแสงเหนือเมือง",
            en: "Love-lock keychain|A tiny padlock for friendship and promises|Yakgwa honey cookies|Flower-shaped traditional honey sweets|City tower at night (art print)|The hilltop tower glowing above the city",
            zh: "爱情锁钥匙扣|象征友谊与约定的小锁|药果蜂蜜饼|花朵形状的传统蜂蜜点心|夜色中的城市塔（艺术版画）|山顶的塔在城市上空闪耀",
            hi: "लव-लॉक कीचेन|दोस्ती और वादों के लिए छोटा ताला|याकग्वा शहद कुकीज़|फूल के आकार की पारंपरिक शहद मिठाई|रात में शहर का टावर (आर्ट प्रिंट)|शहर के ऊपर चमकता पहाड़ी टावर",
            es: "Llavero de candado del amor|Un candadito por la amistad y las promesas|Galletas de miel yakgwa|Dulces tradicionales de miel con forma de flor|La torre de noche (lámina)|La torre de la colina brillando sobre la ciudad",
            fr: "Porte-clés cadenas d’amour|Un petit cadenas pour l’amitié et les promesses|Biscuits au miel yakgwa|Douceurs traditionnelles au miel en forme de fleur|La tour la nuit (estampe)|La tour sur la colline qui brille au-dessus de la ville",
            ar: "ميدالية قفل الحب|قفل صغير للصداقة والوعود|كعك يكغوا بالعسل|حلوى عسل تقليدية على شكل زهرة|برج المدينة ليلًا (طبعة فنية)|البرج فوق التل يتوهج فوق المدينة",
            pt: "Chaveiro de cadeado do amor|Um cadeadinho para amizades e promessas|Biscoitos de mel yakgwa|Doces tradicionais de mel em forma de flor|A torre à noite (gravura)|A torre no alto do morro brilhando sobre a cidade",
            ru: "Брелок «замок любви»|Крошечный замочек для дружбы и обещаний|Медовое печенье якква|Традиционные медовые сладости в форме цветка|Башня ночью (принт)|Башня на холме сияет над городом",
            ja: "愛の南京錠キーホルダー|友情と約束のための小さな南京錠|ヤックァ（はちみつ菓子）|花の形をした伝統のはちみつ菓子|夜のタワー（アートプリント）|街の上に輝く丘の上のタワー" }],
        ["taipei-elephant-mountain", ["🧋", 4], ["🥮", 6], ["🌃"], {
            th: "พวงกุญแจชานมไข่มุก|แก้วจิ๋วพร้อมไข่มุกหนึบ ๆ|พายสับปะรดไต้หวัน|แป้งเนยหอมไส้สับปะรดหวาน|ภาพพิมพ์แสงไฟเมืองจากสันเขา|เส้นขอบฟ้าระยิบระยับใต้เส้นทางเดินป่า",
            en: "Bubble tea charm|A tiny cup with chewy pearls|Pineapple cakes|Buttery pastry with a sweet pineapple filling|City lights from the ridge (art print)|The skyline twinkling below the hiking trail",
            zh: "珍珠奶茶挂饰|装着Q弹珍珠的小杯子|凤梨酥|酥香外皮包着甜甜的凤梨馅|山脊上的城市灯火（艺术版画）|登山步道下闪烁的天际线",
            hi: "बबल टी चार्म|चबाने वाले मोतियों वाला छोटा कप|अनानास केक|मीठी अनानास भराई वाली मक्खनी पेस्ट्री|पहाड़ी से शहर की रोशनी (आर्ट प्रिंट)|पैदल रास्ते के नीचे टिमटिमाती स्काईलाइन",
            es: "Dije de té de burbujas|Un vasito con perlas masticables|Pasteles de piña|Masa mantecosa con relleno dulce de piña|Luces de la ciudad desde la cresta (lámina)|El horizonte centelleando bajo el sendero",
            fr: "Breloque bubble tea|Une mini tasse avec des perles moelleuses|Gâteaux à l’ananas|Une pâte beurrée fourrée à l’ananas sucré|Lumières de la ville depuis la crête (estampe)|La ligne d’horizon qui scintille sous le sentier",
            ar: "تعليقة شاي الفقاعات|كوب صغير بلآلئ طرية|كعك الأناناس|معجنات بالزبدة محشوة بالأناناس الحلو|أضواء المدينة من التل (طبعة فنية)|أفق المدينة يتلألأ أسفل درب المشي",
            pt: "Pingente de bubble tea|Um copinho com pérolas macias|Bolinhos de abacaxi|Massa amanteigada com recheio doce de abacaxi|Luzes da cidade vistas da trilha (gravura)|O horizonte brilhando abaixo da trilha",
            ru: "Брелок с бабл-ти|Крошечный стаканчик с тягучими шариками|Ананасовые пирожные|Песочное тесто со сладкой ананасовой начинкой|Огни города с хребта (принт)|Мерцающий силуэт города под тропой",
            ja: "タピオカミルクティーのチャーム|もちもちタピオカ入りの小さなカップ|パイナップルケーキ|バターの香る生地に甘いパイナップルあん|尾根から見る街の灯り（アートプリント）|ハイキング道の下にきらめく街並み" }],
        ["singapore-gardens-by-the-bay", ["🌼", 5], ["🍞", 6], ["🌳"], {
            th: "เข็มกลัดกล้วยไม้|ได้แรงบันดาลใจจากดอกไม้ประจำชาติ แวนด้ามิสโจอาคิม|แยมคายา|แยมกะทิใบเตยไว้ทาขนมปังมื้อเช้า|ภาพพิมพ์ป่าซูเปอร์ทรียามค่ำ|สวนแนวตั้งเรืองแสงใต้ท้องฟ้ามีดาว",
            en: "Orchid pin|Inspired by the national flower, Vanda Miss Joaquim|Kaya jam|A coconut-pandan spread for breakfast toast|Supertree grove at night (art print)|Glowing vertical gardens under the stars",
            zh: "兰花胸针|灵感来自国花卓锦万代兰|咖椰酱|椰香班兰抹酱，早餐配吐司|夜晚的超级树林（艺术版画）|星空下发光的垂直花园",
            hi: "ऑर्किड पिन|राष्ट्रीय फूल वांडा मिस जोआकिम से प्रेरित|काया जैम|नाश्ते के टोस्ट के लिए नारियल-पांडन स्प्रेड|रात में सुपरट्री बाग़ (आर्ट प्रिंट)|तारों के नीचे चमकते ऊर्ध्व बगीचे",
            es: "Broche de orquídea|Inspirado en la flor nacional, la Vanda Miss Joaquim|Mermelada kaya|Crema de coco y pandan para las tostadas del desayuno|Bosque de superárboles de noche (lámina)|Jardines verticales que brillan bajo las estrellas",
            fr: "Broche orchidée|Inspirée de la fleur nationale, la Vanda Miss Joaquim|Confiture kaya|Une pâte coco-pandan pour les tartines du matin|Les supertrees la nuit (estampe)|Des jardins verticaux lumineux sous les étoiles",
            ar: "دبوس أوركيد|مستوحى من الزهرة الوطنية فاندا ميس جواكيم|مربى كايا|دهن جوز الهند والباندان لخبز الإفطار|بستان الأشجار العملاقة ليلًا (طبعة فنية)|حدائق عمودية متوهجة تحت النجوم",
            pt: "Broche de orquídea|Inspirado na flor nacional, a Vanda Miss Joaquim|Geleia kaya|Creme de coco e pandan para a torrada do café da manhã|Bosque de superárvores à noite (gravura)|Jardins verticais brilhando sob as estrelas",
            ru: "Брошь-орхидея|По мотивам национального цветка — ванды мисс Хоаким|Джем кая|Кокосово-пандановая паста для утренних тостов|Роща супердеревьев ночью (принт)|Светящиеся вертикальные сады под звёздами",
            ja: "ランのブローチ|国花バンダ・ミス・ジョアキムがモチーフ|カヤジャム|朝のトーストにぬるココナッツとパンダンのジャム|夜のスーパーツリーの森（アートプリント）|星空の下に光る垂直の庭" }],
        ["bali-ubud-rice-terraces", ["🧺", 5], ["☕", 7], ["🌾"], {
            th: "ตะกร้าสานจิ๋ว|ตะกร้าใบน้อยสานโดยช่างในหมู่บ้าน|กาแฟบาหลีจากที่สูง|เมล็ดนุ่มละมุนจากเนินภูเขาไฟ|ภาพบาติกนาขั้นบันได|นาข้าวไล่ระดับในงานบาติกเขียนมือ",
            en: "Mini woven basket|A little basket woven by village crafters|Bali highland coffee|Smooth beans from volcanic hills|Green terraces (batik painting)|Layered rice fields in hand-drawn batik",
            zh: "迷你编织篮|村里手艺人编的小篮子|巴厘岛高山咖啡|来自火山丘陵的顺滑咖啡豆|绿色梯田（蜡染画）|手绘蜡染中层层叠叠的稻田",
            hi: "छोटी बुनी टोकरी|गाँव के कारीगरों की बुनी छोटी टोकरी|बाली की पहाड़ी कॉफ़ी|ज्वालामुखी पहाड़ियों की मुलायम बीन्स|हरी सीढ़ीदार खेती (बाटिक पेंटिंग)|हाथ से बनी बाटिक में परत-दर-परत धान के खेत",
            es: "Cestita tejida|Una cestita tejida por artesanos del pueblo|Café de las tierras altas de Bali|Granos suaves de colinas volcánicas|Terrazas verdes (pintura en batik)|Arrozales escalonados en batik dibujado a mano",
            fr: "Mini panier tressé|Un petit panier tressé par des artisans du village|Café des hauteurs de Bali|Des grains doux des collines volcaniques|Terrasses vertes (peinture batik)|Des rizières en étages en batik dessiné à la main",
            ar: "سلة منسوجة صغيرة|سلة صغيرة نسجها حرفيو القرية|قهوة مرتفعات بالي|حبوب ناعمة من التلال البركانية|المدرجات الخضراء (لوحة باتيك)|حقول أرز متدرجة في باتيك مرسوم يدويًا",
            pt: "Cestinha trançada|Uma cestinha trançada por artesãos da vila|Café das terras altas de Bali|Grãos suaves de colinas vulcânicas|Terraços verdes (pintura em batik)|Arrozais em camadas em batik desenhado à mão",
            ru: "Плетёная корзинка|Маленькая корзинка от деревенских мастеров|Кофе с высокогорья Бали|Мягкие зёрна с вулканических холмов|Зелёные террасы (батик)|Ступенчатые рисовые поля в рисованном батике",
            ja: "ミニかご|村の職人さんが編んだ小さなかご|バリの高原コーヒー|火山の丘で育ったまろやかな豆|緑の棚田（バティック画）|手描きバティックの重なる田んぼ" }],
        ["hanoi-hoan-kiem", ["🐢", 4], ["🍵", 7], ["🌉"], {
            th: "พวงกุญแจเต่าทอง|ระลึกถึงตำนานเต่าทองแห่งทะเลสาบ|ชาบัว|ชาเขียวอบกลิ่นดอกบัว|ภาพลงรักสะพานแดงยามเช้า|สะพานไม้สีแดงในแบบภาพเขียนลงรักเวียดนาม",
            en: "Golden turtle charm|A nod to the lake's legend of the golden turtle|Lotus tea|Green tea scented with lotus flowers|Red bridge at dawn (lacquer art)|The red wooden bridge in Vietnamese lacquer-painting style",
            zh: "金龟挂饰|致敬湖中金龟的传说|莲花茶|用莲花熏香的绿茶|晨光中的红桥（漆画）|越南漆画风格的红色木桥",
            hi: "सुनहरा कछुआ चार्म|झील की सुनहरे कछुए की कथा की याद|कमल चाय|कमल के फूलों से महकाई ग्रीन टी|भोर में लाल पुल (लाह कला)|वियतनामी लाह-चित्र शैली में लाल लकड़ी का पुल",
            es: "Dije de tortuga dorada|Un guiño a la leyenda de la tortuga dorada del lago|Té de loto|Té verde aromatizado con flores de loto|Puente rojo al amanecer (laca)|El puente de madera roja al estilo de la pintura en laca vietnamita",
            fr: "Breloque tortue dorée|Un clin d’œil à la légende de la tortue dorée du lac|Thé au lotus|Thé vert parfumé aux fleurs de lotus|Pont rouge à l’aube (laque)|Le pont de bois rouge façon peinture sur laque vietnamienne",
            ar: "تعليقة السلحفاة الذهبية|تحية لأسطورة السلحفاة الذهبية في البحيرة|شاي اللوتس|شاي أخضر معطّر بأزهار اللوتس|الجسر الأحمر عند الفجر (فن اللك)|الجسر الخشبي الأحمر بأسلوب الرسم باللك الفيتنامي",
            pt: "Pingente de tartaruga dourada|Uma homenagem à lenda da tartaruga dourada do lago|Chá de lótus|Chá verde perfumado com flores de lótus|Ponte vermelha ao amanhecer (laca)|A ponte de madeira vermelha no estilo da pintura em laca vietnamita",
            ru: "Брелок «Золотая черепаха»|В честь легенды озера о золотой черепахе|Лотосовый чай|Зелёный чай с ароматом цветов лотоса|Красный мост на рассвете (лак)|Красный деревянный мост в стиле вьетнамской лаковой живописи",
            ja: "金の亀のチャーム|湖に伝わる金の亀の伝説にちなんで|蓮茶|蓮の花で香りづけした緑茶|夜明けの赤い橋（漆絵）|ベトナムの漆絵風に描いた赤い木の橋" }],
        ["luang-prabang", ["📜", 6], ["🎀", 5], ["🌅"], {
            th: "สมุดกระดาษสา|กระดาษสาทำมือแซมดอกไม้แห้ง|ที่คั่นหนังสือผ้าไหม|ผ้าไหมลาวทอมือลายดั้งเดิม|ภาพพิมพ์แม่น้ำโขงยามเย็น|แสงทองบนแม่น้ำหลังทิวมะพร้าวและหลังคาเก่า",
            en: "Mulberry paper notebook|Handmade saa paper with pressed flowers|Silk bookmark|Fine handwoven Lao silk in a traditional pattern|Mekong sunset (art print)|Golden river light behind palms and old rooftops",
            zh: "桑皮纸笔记本|手工桑皮纸，夹着压花|丝绸书签|传统花纹的老挝手织丝绸|湄公河日落（艺术版画）|棕榈与老屋顶后方金色的河光",
            hi: "शहतूत काग़ज़ की नोटबुक|दबे फूलों वाला हाथ से बना सा काग़ज़|रेशमी बुकमार्क|पारंपरिक डिज़ाइन में हाथ से बुना लाओ रेशम|मेकांग का सूर्यास्त (आर्ट प्रिंट)|ताड़ और पुरानी छतों के पीछे नदी की सुनहरी रोशनी",
            es: "Cuaderno de papel de morera|Papel saa hecho a mano con flores prensadas|Marcapáginas de seda|Seda lao tejida a mano con un motivo tradicional|Atardecer en el Mekong (lámina)|Luz dorada del río tras palmeras y tejados antiguos",
            fr: "Carnet en papier de mûrier|Papier saa fait main aux fleurs pressées|Marque-page en soie|Soie lao tissée à la main, motif traditionnel|Coucher de soleil sur le Mékong (estampe)|La lumière dorée du fleuve derrière les palmiers et les vieux toits",
            ar: "دفتر من ورق التوت|ورق «سا» مصنوع يدويًا بزهور مضغوطة|فاصل كتاب حريري|حرير لاوسي منسوج يدويًا بنقش تقليدي|غروب على نهر الميكونغ (طبعة فنية)|ضوء النهر الذهبي خلف النخيل والأسطح القديمة",
            pt: "Caderno de papel de amoreira|Papel saa feito à mão com flores prensadas|Marcador de seda|Seda laosiana tecida à mão com padrão tradicional|Pôr do sol no Mekong (gravura)|Luz dourada do rio atrás das palmeiras e telhados antigos",
            ru: "Блокнот из шелковичной бумаги|Бумага са ручной работы с засушенными цветами|Шёлковая закладка|Тонкий лаосский шёлк ручной работы с традиционным узором|Закат над Меконгом (принт)|Золотой свет реки за пальмами и старыми крышами",
            ja: "桑の紙のノート|押し花入りの手すきサー紙|シルクのしおり|伝統柄の手織りラオスシルク|メコン川の夕日（アートプリント）|ヤシと古い屋根のむこうに金色の川の光" }],
        ["sydney-bondi-coogee", ["🏄", 4], ["🍪", 5], ["🌊"], {
            th: "แม่เหล็กกระดานโต้คลื่น|กระดานสีสดใสไว้ติดตู้เย็น|คุกกี้แอนแซก|คุกกี้ข้าวโอ๊ตกับน้ำเชื่อมทอง ขนมคลาสสิกของที่นี่|ภาพสีน้ำทางเดินเลียบชายฝั่ง|แหลมหินทรายกับอ่าวน้ำสีฟ้าคราม",
            en: "Surfboard magnet|A bright little board for your fridge|Anzac biscuits|Oat and golden-syrup biscuits, a local classic|Coastal walk (watercolor)|Sandstone headlands and turquoise coves",
            zh: "冲浪板冰箱贴|贴在冰箱上的亮色小冲浪板|澳新军团饼干|燕麦和金色糖浆做的当地经典饼干|海岸步道（水彩）|砂岩海岬与碧绿小海湾",
            hi: "सर्फ़बोर्ड मैग्नेट|फ्रिज के लिए चमकीला छोटा बोर्ड|एंज़ैक बिस्कुट|ओट्स और गोल्डन सिरप के बिस्कुट, यहाँ के ख़ास|तटीय सैर (जलरंग)|बलुआ पत्थर के अंतरीप और फ़िरोज़ी खाड़ियाँ",
            es: "Imán de tabla de surf|Una tablita colorida para tu nevera|Galletas Anzac|Galletas de avena y sirope dorado, un clásico local|Paseo costero (acuarela)|Cabos de arenisca y calas turquesa",
            fr: "Magnet planche de surf|Une petite planche colorée pour ton frigo|Biscuits Anzac|Biscuits à l’avoine et au sirop doré, un classique local|Balade côtière (aquarelle)|Des caps de grès et des criques turquoise",
            ar: "مغناطيس لوح ركوب الأمواج|لوح صغير زاهٍ لثلاجتك|بسكويت أنزاك|بسكويت الشوفان والشراب الذهبي، كلاسيكي محلي|نزهة على الساحل (لوحة مائية)|رؤوس من الحجر الرملي وخلجان فيروزية",
            pt: "Ímã de prancha de surfe|Uma pranchinha colorida para a geladeira|Biscoitos Anzac|Biscoitos de aveia e melado dourado, um clássico local|Caminhada costeira (aquarela)|Promontórios de arenito e enseadas turquesa",
            ru: "Магнит-доска для серфинга|Яркая маленькая доска для холодильника|Печенье Анзак|Овсяное печенье с золотистым сиропом — местная классика|Прогулка по побережью (акварель)|Песчаниковые мысы и бирюзовые бухты",
            ja: "サーフボードのマグネット|冷蔵庫にはる明るい色の小さなボード|アンザック・ビスケット|オーツ麦とゴールデンシロップの地元の定番|海岸の散歩道（水彩画）|砂岩の岬とターコイズの入り江" }],
        ["queenstown", ["🥝", 6], ["🧦", 8], ["🗻"], {
            th: "ตุ๊กตานกกีวี|นกกีวีตัวกลมง่วง ๆ ไว้กอด|ถุงเท้าขนแกะเมอริโน|นุ่มและอุ่นสำหรับค่ำคืนหนาว ๆ|ภาพพิมพ์ทะเลสาบกับยอดเขา|ภูเขาหิมะสะท้อนบนทะเลสาบสีน้ำเงินเข้ม",
            en: "Kiwi bird plush|A round, sleepy kiwi to hug|Merino wool socks|Soft and warm for chilly evenings|Lake and peaks (art print)|Snowy mountains mirrored in a deep blue lake",
            zh: "几维鸟玩偶|圆滚滚、睡眼惺忪的几维鸟，抱着刚好|美利奴羊毛袜|柔软温暖，适合微凉的夜晚|湖与群峰（艺术版画）|雪山倒映在深蓝色湖面上",
            hi: "कीवी पक्षी सॉफ़्ट टॉय|गले लगाने के लिए गोल-मटोल, उनींदा कीवी|मेरिनो ऊन के मोज़े|ठंडी शामों के लिए मुलायम और गर्म|झील और चोटियाँ (आर्ट प्रिंट)|गहरी नीली झील में झलकते बर्फ़ीले पहाड़",
            es: "Peluche de kiwi|Un kiwi redondo y dormilón para abrazar|Calcetines de lana merino|Suaves y calentitos para las noches frescas|Lago y picos (lámina)|Montañas nevadas reflejadas en un lago azul profundo",
            fr: "Peluche kiwi|Un kiwi tout rond et endormi à câliner|Chaussettes en mérinos|Douces et chaudes pour les soirées fraîches|Lac et sommets (estampe)|Des montagnes enneigées qui se reflètent dans un lac bleu profond",
            ar: "دمية طائر الكيوي|كيوي مستدير ونعسان لتحتضنه|جوارب صوف المرينو|ناعمة ودافئة للأمسيات الباردة|البحيرة والقمم (طبعة فنية)|جبال مكسوة بالثلج تنعكس في بحيرة زرقاء عميقة",
            pt: "Pelúcia de kiwi|Um kiwi redondinho e sonolento para abraçar|Meias de lã merino|Macias e quentinhas para noites frias|Lago e picos (gravura)|Montanhas nevadas refletidas num lago azul profundo",
            ru: "Плюшевая птичка киви|Круглая сонная киви, чтобы обнимать|Носки из мериноса|Мягкие и тёплые для прохладных вечеров|Озеро и вершины (принт)|Снежные горы отражаются в глубоком синем озере",
            ja: "キーウィのぬいぐるみ|ぎゅっとしたくなる、まんまるで眠そうなキーウィ|メリノウールのくつした|肌寒い夜にやわらかくてあったか|湖と山々（アートプリント）|深い青の湖にうつる雪山" }],
        ["paris-seine", ["🧁", 5], ["📚", 6], ["🎨"], {
            th: "ขนมมาเดอลีน|เค้กเนยชิ้นเล็กรูปเปลือกหอย|หนังสือมือสองริมแม่น้ำ|หนังสือเก่าจากแผงสีเขียวริมแม่น้ำแซน|ภาพพิมพ์แม่น้ำแซนยามโพล้เพล้|สะพานกับแสงไฟนวล ๆ บนผิวน้ำ ในแบบอิมเพรสชันนิสม์",
            en: "Madeleines|Little shell-shaped butter cakes|Riverside bookstall find|A secondhand book from the green riverside stalls|Seine at dusk (impressionist-style print)|Bridges and soft lights on the water",
            zh: "玛德琳蛋糕|贝壳形状的小黄油蛋糕|河畔旧书摊的书|从河边绿色书摊淘来的二手书|黄昏的塞纳河（印象派风格版画）|桥与水面上柔和的灯光",
            hi: "मैडलीन केक|सीप के आकार के छोटे मक्खन केक|नदी किनारे की किताब|नदी किनारे के हरे स्टॉलों से मिली पुरानी किताब|शाम को सेन नदी (इंप्रेशनिस्ट शैली प्रिंट)|पानी पर पुल और कोमल रोशनियाँ",
            es: "Magdalenas francesas|Pequeños bizcochos de mantequilla con forma de concha|Libro de los puestos del río|Un libro de segunda mano de los puestos verdes junto al río|El Sena al anochecer (lámina impresionista)|Puentes y luces suaves sobre el agua",
            fr: "Madeleines|De petits gâteaux au beurre en forme de coquillage|Trouvaille de bouquiniste|Un livre d’occasion des boîtes vertes des quais|La Seine au crépuscule (estampe impressionniste)|Des ponts et de douces lumières sur l’eau",
            ar: "كعك المادلين|كعكات زبدة صغيرة على شكل صدفة|كتاب من أكشاك النهر|كتاب مستعمل من الأكشاك الخضراء على ضفة النهر|نهر السين عند الغسق (طبعة انطباعية)|جسور وأضواء ناعمة على صفحة الماء",
            pt: "Madeleines|Bolinhos amanteigados em forma de concha|Achado dos sebos do rio|Um livro usado das bancas verdes à beira do rio|O Sena ao entardecer (gravura impressionista)|Pontes e luzes suaves sobre a água",
            ru: "Мадленки|Маленькие масляные кексы в форме ракушки|Находка у букинистов|Подержанная книга из зелёных лотков на набережной|Сена в сумерках (принт в духе импрессионизма)|Мосты и мягкие огни на воде",
            ja: "マドレーヌ|貝の形の小さなバターケーキ|川辺の古本|川沿いの緑の古本屋台で見つけた一冊|夕暮れのセーヌ川（印象派風プリント）|水面にうつる橋とやわらかな灯り" }],
        ["london-hyde-park", ["🌂", 5], ["🫖", 6], ["🍂"], {
            th: "พวงกุญแจร่ม|พร้อมรับฝนปรอย ๆ ของเมืองนี้|ชายามบ่าย|ชาดำอุ่น ๆ ทานกับสโคนและคุยกันเพลิน ๆ|ภาพสีน้ำสวนฤดูใบไม้ร่วง|ใบไม้สีทองเรียงรายตามทางเดินเงียบ ๆ ในสวน",
            en: "Umbrella keyring|Ready for a little city drizzle|Afternoon tea blend|A cozy black tea for scones and a chat|Park in autumn (watercolor)|Golden leaves along a quiet park path",
            zh: "雨伞钥匙扣|随时迎接城市的蒙蒙细雨|下午茶红茶|配司康、聊聊天的温暖红茶|秋天的公园（水彩）|安静园中小路上的金黄落叶",
            hi: "छाते वाली कीरिंग|शहर की हल्की फुहार के लिए तैयार|आफ़्टरनून टी ब्लेंड|स्कोन और बातचीत के साथ आरामदेह काली चाय|पतझड़ में पार्क (जलरंग)|शांत पार्क के रास्ते पर सुनहरे पत्ते",
            es: "Llavero de paraguas|Listo para la llovizna de la ciudad|Té de la tarde|Un té negro reconfortante para scones y charla|El parque en otoño (acuarela)|Hojas doradas a lo largo de un sendero tranquilo",
            fr: "Porte-clés parapluie|Prêt pour la petite bruine de la ville|Thé de l’après-midi|Un thé noir réconfortant pour les scones et la conversation|Le parc en automne (aquarelle)|Des feuilles dorées le long d’une allée paisible",
            ar: "ميدالية مظلة|جاهزة لرذاذ المدينة الخفيف|شاي العصر|شاي أسود دافئ مع السكونز والأحاديث|الحديقة في الخريف (لوحة مائية)|أوراق ذهبية على طول ممر هادئ في الحديقة",
            pt: "Chaveiro de guarda-chuva|Pronto para a garoa da cidade|Chá da tarde|Um chá preto aconchegante para scones e conversa|O parque no outono (aquarela)|Folhas douradas ao longo de um caminho tranquilo",
            ru: "Брелок-зонтик|На случай городской мороси|Чай для файф-о-клока|Уютный чёрный чай к сконам и беседе|Парк осенью (акварель)|Золотые листья вдоль тихой парковой аллеи",
            ja: "かさのキーホルダー|街のこまかな雨にそなえて|アフタヌーンティーの茶葉|スコーンとおしゃべりに合う、ほっとする紅茶|秋の公園（水彩画）|しずかな公園の小道にそって金色の落ち葉" }],
        ["lucerne", ["🍫", 6], ["🔔", 5], ["🌉"], {
            th: "ช็อกโกแลตเทือกเขาแอลป์|ช็อกโกแลตนมเนียนนุ่มจากฟาร์มบนภูเขา|กระดิ่งวัวจิ๋ว|กระดิ่งน้อยสดใสจากทุ่งหญ้าบนเขาแอลป์|ภาพพิมพ์สะพานไม้มีหลังคากับดอกไม้|สะพานไม้เก่าแก่ประดับดอกไม้ตลอดแนว",
            en: "Alpine chocolate|Smooth milk chocolate from mountain dairies|Mini cowbell|A cheerful little bell from alpine pastures|Covered bridge in bloom (art print)|The old wooden bridge lined with flowers",
            zh: "阿尔卑斯巧克力|来自山间牧场的顺滑牛奶巧克力|迷你牛铃|来自阿尔卑斯牧场的欢快小铃铛|花开的廊桥（艺术版画）|开满花的古老木廊桥",
            hi: "एल्पाइन चॉकलेट|पहाड़ी डेयरी की मुलायम मिल्क चॉकलेट|छोटी गाय-घंटी|अल्पाइन चरागाहों की प्यारी-सी घंटी|फूलों से सजा ढका पुल (आर्ट प्रिंट)|फूलों से सजा पुराना लकड़ी का पुल",
            es: "Chocolate alpino|Chocolate con leche suave de lecherías de montaña|Cencerro mini|Una campanita alegre de los pastos alpinos|Puente cubierto en flor (lámina)|El viejo puente de madera adornado con flores",
            fr: "Chocolat des Alpes|Un chocolat au lait onctueux des laiteries de montagne|Mini-cloche de vache|Une petite cloche joyeuse des alpages|Pont couvert fleuri (estampe)|Le vieux pont de bois bordé de fleurs",
            ar: "شوكولاتة جبال الألب|شوكولاتة بالحليب ناعمة من مزارع الجبال|جرس بقرة صغير|جرس صغير مبهج من مراعي الألب|الجسر المسقوف المزهر (طبعة فنية)|الجسر الخشبي القديم تزيّنه الأزهار",
            pt: "Chocolate alpino|Chocolate ao leite cremoso de laticínios da montanha|Mini sino de vaca|Um sininho alegre dos pastos alpinos|Ponte coberta florida (gravura)|A velha ponte de madeira enfeitada de flores",
            ru: "Альпийский шоколад|Нежный молочный шоколад с горных ферм|Мини-колокольчик|Весёлый колокольчик с альпийских лугов|Крытый мост в цветах (принт)|Старый деревянный мост, украшенный цветами",
            ja: "アルプスのチョコレート|山の牧場のなめらかなミルクチョコレート|ミニカウベル|アルプスの牧草地から届いた陽気な小さな鈴|花の咲く屋根付き橋（アートプリント）|花でかざられた古い木の橋" }],
        ["santorini", ["🫒", 5], ["🍯", 6], ["💙"], {
            th: "สบู่น้ำมันมะกอก|สบู่อ่อนโยนจากน้ำมันมะกอกกรีก|น้ำผึ้งดอกไธม์|น้ำผึ้งจากดอกไธม์ป่าบนเนินเขาของเกาะ|ภาพพิมพ์บ้านขาวโดมฟ้ายามเย็น|บ้านสีขาวกับโดมสีฟ้าในแสงยามเย็น",
            en: "Olive oil soap|A gentle soap from Greek olive oil|Thyme honey|Wild thyme honey from sunny island hills|White and blue at sunset (art print)|Whitewashed houses and blue domes in evening light",
            zh: "橄榄油香皂|希腊橄榄油做的温和香皂|百里香蜂蜜|岛上阳光山丘的野生百里香蜜|日落时的白与蓝（艺术版画）|晚霞中的白墙房屋与蓝色圆顶",
            hi: "ज़ैतून तेल साबुन|यूनानी ज़ैतून तेल का कोमल साबुन|थाइम शहद|धूप भरी द्वीप-पहाड़ियों का जंगली थाइम शहद|सूर्यास्त में सफ़ेद और नीला (आर्ट प्रिंट)|शाम की रोशनी में सफ़ेद घर और नीले गुंबद",
            es: "Jabón de aceite de oliva|Un jabón suave de aceite de oliva griego|Miel de tomillo|Miel de tomillo silvestre de las colinas soleadas|Blanco y azul al atardecer (lámina)|Casas encaladas y cúpulas azules con la luz de la tarde",
            fr: "Savon à l’huile d’olive|Un savon doux à l’huile d’olive grecque|Miel de thym|Un miel de thym sauvage des collines ensoleillées de l’île|Blanc et bleu au couchant (estampe)|Maisons blanchies à la chaux et dômes bleus dans la lumière du soir",
            ar: "صابون زيت الزيتون|صابون لطيف من زيت الزيتون اليوناني|عسل الزعتر|عسل الزعتر البري من تلال الجزيرة المشمسة|الأبيض والأزرق عند الغروب (طبعة فنية)|بيوت بيضاء وقباب زرقاء في ضوء المساء",
            pt: "Sabonete de azeite|Um sabonete suave de azeite grego|Mel de tomilho|Mel de tomilho silvestre das colinas ensolaradas|Branco e azul ao pôr do sol (gravura)|Casas caiadas e cúpulas azuis na luz da tarde",
            ru: "Мыло с оливковым маслом|Нежное мыло из греческого оливкового масла|Тимьяновый мёд|Мёд с дикого тимьяна солнечных холмов острова|Белое и синее на закате (принт)|Белёные дома и синие купола в вечернем свете",
            ja: "オリーブオイルの石けん|ギリシャのオリーブオイルのやさしい石けん|タイムのはちみつ|島の日だまりの丘に咲く野生タイムのはちみつ|夕暮れの白と青（アートプリント）|夕方の光にそまる白い家と青いドーム" }],
        ["thingvellir", ["🧤", 8], ["🌌", 4], ["🏞️"], {
            th: "ถุงมือขนแกะ|ขนแกะไอซ์แลนด์ลายสวย อุ่นมือยามหนาว|โปสการ์ดแสงเหนือ|ริบบิ้นแสงสีเขียวเหนือเนินเขามืด|ภาพสีน้ำหุบเขารอยแยก|ทางเดินระหว่างแผ่นเปลือกโลกสองทวีป",
            en: "Wool mittens|Patterned Icelandic wool for cold hands|Northern lights postcards|Green ribbons of light over dark hills|Rift valley (watercolor)|A path between two continental plates",
            zh: "羊毛手套|带花纹的冰岛羊毛，温暖冷冷的手|极光明信片|暗色山丘上方的绿色光带|裂谷（水彩）|走在两大板块之间的小路",
            hi: "ऊनी दस्ताने|ठंडे हाथों के लिए डिज़ाइन वाला आइसलैंडिक ऊन|ध्रुवीय ज्योति के पोस्टकार्ड|अँधेरी पहाड़ियों पर हरी रोशनी की लहरें|दरार घाटी (जलरंग)|दो महाद्वीपीय प्लेटों के बीच का रास्ता",
            es: "Manoplas de lana|Lana islandesa con dibujos para las manos frías|Postales de auroras boreales|Cintas de luz verde sobre colinas oscuras|Valle del rift (acuarela)|Un camino entre dos placas continentales",
            fr: "Moufles en laine|De la laine islandaise à motifs pour les mains froides|Cartes d’aurores boréales|Des rubans de lumière verte au-dessus des collines sombres|La vallée du rift (aquarelle)|Un chemin entre deux plaques continentales",
            ar: "قفازات صوف|صوف آيسلندي مزخرف للأيدي الباردة|بطاقات الشفق القطبي|أشرطة من الضوء الأخضر فوق تلال داكنة|وادي الصدع (لوحة مائية)|درب بين صفيحتين قاريتين",
            pt: "Luvas de lã|Lã islandesa estampada para mãos frias|Postais de aurora boreal|Faixas de luz verde sobre colinas escuras|Vale do rifte (aquarela)|Um caminho entre duas placas continentais",
            ru: "Шерстяные варежки|Исландская шерсть с узором для замёрзших рук|Открытки с северным сиянием|Зелёные ленты света над тёмными холмами|Рифтовая долина (акварель)|Тропа между двумя континентальными плитами",
            ja: "ウールのミトン|冷えた手にうれしい模様入りのアイスランドウール|オーロラのポストカード|暗い丘の上にゆれる緑の光の帯|大地の裂け目の谷（水彩画）|ふたつの大陸プレートのあいだの小道" }],
        ["new-york-central-park", ["🥨", 3], ["🐿️", 5], ["🚣"], {
            th: "เพรตเซลนุ่ม|อุ่น ๆ เค็มนิด ๆ จากรถเข็นในสวน|เข็มกลัดกระรอก|ชาวสวนตัวจิ๋วที่ยุ่งที่สุด|ภาพพิมพ์เรือพายในทะเลสาบ|เรือน้อยใกล้สะพานหินเก่า รายล้อมด้วยต้นไม้",
            en: "Soft pretzel|Warm and salty, from a park cart|Squirrel pin|One of the park's busiest little residents|Rowboats on the lake (art print)|Little boats near an old stone bridge, trees all around",
            zh: "软椒盐卷饼|公园推车卖的温热咸香卷饼|松鼠徽章|公园里最忙碌的小居民之一|湖上的划艇（艺术版画）|古老石桥边的小船，四周绿树环绕",
            hi: "सॉफ़्ट प्रेट्ज़ेल|पार्क की ठेली से गरम और नमकीन|गिलहरी पिन|पार्क के सबसे व्यस्त नन्हे निवासियों में से एक|झील पर नावें (आर्ट प्रिंट)|पुराने पत्थर के पुल के पास छोटी नावें, चारों ओर पेड़",
            es: "Pretzel blandito|Calentito y salado, de un carrito del parque|Pin de ardilla|Uno de los vecinitos más ocupados del parque|Botes de remos en el lago (lámina)|Botecitos junto a un viejo puente de piedra, rodeados de árboles",
            fr: "Bretzel moelleux|Chaud et salé, d’un chariot du parc|Pin’s écureuil|L’un des petits habitants les plus affairés du parc|Barques sur le lac (estampe)|De petites barques près d’un vieux pont de pierre, entourées d’arbres",
            ar: "بريتزل طري|دافئ ومالح من عربة في الحديقة|دبوس سنجاب|أحد أكثر سكان الحديقة الصغار انشغالًا|قوارب التجديف في البحيرة (طبعة فنية)|قوارب صغيرة قرب جسر حجري قديم تحيط بها الأشجار",
            pt: "Pretzel macio|Quentinho e salgado, de um carrinho do parque|Broche de esquilo|Um dos moradores mais ocupados do parque|Barcos a remo no lago (gravura)|Barquinhos perto de uma velha ponte de pedra, cercados de árvores",
            ru: "Мягкий крендель|Тёплый и солёный, из тележки в парке|Значок с белкой|Один из самых занятых маленьких жителей парка|Лодки на озере (принт)|Лодочки у старого каменного моста среди деревьев",
            ja: "ソフトプレッツェル|公園の屋台であたたかくて塩味|リスのピンバッジ|公園でいちばんいそがしい小さな住人|湖のボート（アートプリント）|古い石橋のそばの小舟と、まわりの木々" }],
        ["lake-louise", ["🍁", 5], ["🛶", 8], ["🌲"], {
            th: "ลูกอมเมเปิล|ขนมหวานรูปใบไม้ทำจากน้ำเชื่อมเมเปิล|เรือแคนูสีแดงจำลอง|เรือแคนูน้อยแบบที่ลอยบนทะเลสาบสีฟ้าคราม|ภาพพิมพ์ทะเลสาบใต้ธารน้ำแข็ง|น้ำสีฟ้าครามใต้ธารน้ำแข็งและป่าสน",
            en: "Maple candy|Leaf-shaped sweets made from maple syrup|Red canoe model|A little canoe like the ones on the turquoise lake|Glacier lake (art print)|Turquoise water below a glacier and pine forest",
            zh: "枫糖糖果|用枫糖浆做的枫叶形糖果|红色独木舟模型|就像碧绿湖面上那些小独木舟|冰川湖（艺术版画）|冰川与松林下的碧绿湖水",
            hi: "मेपल कैंडी|मेपल सिरप से बनी पत्ती के आकार की मिठाई|लाल डोंगी का मॉडल|फ़िरोज़ी झील पर तैरती डोंगियों जैसी छोटी डोंगी|हिमनद झील (आर्ट प्रिंट)|हिमनद और देवदार वन के नीचे फ़िरोज़ी पानी",
            es: "Caramelos de arce|Dulces con forma de hoja hechos con sirope de arce|Canoa roja en miniatura|Una canoíta como las del lago turquesa|Lago glaciar (lámina)|Agua turquesa bajo un glaciar y un bosque de pinos",
            fr: "Bonbons à l’érable|Des douceurs en forme de feuille au sirop d’érable|Maquette de canoë rouge|Un petit canoë comme ceux du lac turquoise|Lac glaciaire (estampe)|Une eau turquoise sous un glacier et une forêt de pins",
            ar: "حلوى القيقب|حلوى على شكل ورقة من شراب القيقب|مجسم زورق أحمر|زورق صغير مثل زوارق البحيرة الفيروزية|بحيرة جليدية (طبعة فنية)|مياه فيروزية تحت نهر جليدي وغابة صنوبر",
            pt: "Balas de bordo|Docinhos em forma de folha feitos de xarope de bordo|Miniatura de canoa vermelha|Uma canoinha como as do lago turquesa|Lago glacial (gravura)|Água turquesa sob uma geleira e uma floresta de pinheiros",
            ru: "Кленовые леденцы|Сладости в форме листа из кленового сиропа|Модель красного каноэ|Маленькое каноэ, как на бирюзовом озере|Ледниковое озеро (принт)|Бирюзовая вода под ледником и сосновым лесом",
            ja: "メープルキャンディ|メープルシロップで作った葉っぱ形のおかし|赤いカヌーの模型|ターコイズの湖にうかぶような小さなカヌー|氷河の湖（アートプリント）|氷河と松林の下に広がるターコイズの水" }],
        ["rio-copacabana", ["〰️", 6], ["🥥", 4], ["🚡"], {
            th: "ที่รองแก้วลายคลื่น|ลายทางเดินคลื่นอันโด่งดัง ในแบบที่รองแก้ว|ขนมมะพร้าวโคคาดา|ขนมมะพร้าวหนึบ ๆ จากแม่ค้าริมหาด|ภาพพิมพ์ภูเขาชูการ์โลฟยามเย็น|กระเช้าลอยขึ้นยอดเขาหินแกรนิต",
            en: "Wave-pattern coaster|The famous wavy promenade, as a coaster|Cocada coconut sweets|Chewy coconut treats from beach vendors|Sugarloaf at sunset (art print)|Cable cars gliding up the granite peak",
            zh: "波浪纹杯垫|把著名的波浪步道做成杯垫|椰子糖 Cocada|海滩小贩卖的耐嚼椰子甜点|日落时的糖面包山（艺术版画）|缆车缓缓滑上花岗岩山峰",
            hi: "लहर डिज़ाइन कोस्टर|मशहूर लहरदार सैरगाह, कोस्टर के रूप में|कोकाडा नारियल मिठाई|तट के विक्रेताओं की चबाने वाली नारियल मिठाई|सूर्यास्त में शुगरलोफ़ (आर्ट प्रिंट)|ग्रेनाइट चोटी पर धीरे चढ़ती केबल कारें",
            es: "Posavasos de ondas|El famoso paseo ondulado, en posavasos|Cocadas|Dulces de coco masticables de los vendedores de playa|Pan de Azúcar al atardecer (lámina)|Teleféricos que suben despacio por el pico de granito",
            fr: "Dessous de verre à vagues|La célèbre promenade ondulée, en dessous de verre|Cocadas|Des douceurs moelleuses à la noix de coco des vendeurs de plage|Le Pain de Sucre au couchant (estampe)|Des téléphériques qui montent vers le pic de granit",
            ar: "قاعدة أكواب بنقش الأمواج|الممشى المتموج الشهير على قاعدة أكواب|حلوى كوكادا|حلوى جوز هند طرية من باعة الشاطئ|جبل السكر عند الغروب (طبعة فنية)|عربات معلّقة تنساب صعودًا نحو قمة الغرانيت",
            pt: "Porta-copos de ondas|O famoso calçadão de ondas, em porta-copos|Cocada|Docinhos de coco dos vendedores da praia|Pão de Açúcar ao pôr do sol (gravura)|Bondinhos subindo devagar o pico de granito",
            ru: "Подставка с волнами|Знаменитая волнистая набережная на подставке|Кокада|Тягучие кокосовые сладости от пляжных торговцев|Сахарная Голова на закате (принт)|Кабинки канатной дороги плывут к гранитной вершине",
            ja: "波もようのコースター|有名な波もようの遊歩道をコースターに|ココナッツ菓子コカーダ|浜辺の売り子さんのもちっとしたココナッツ菓子|夕暮れのポン・ジ・アスーカル（アートプリント）|花こう岩の山へゆっくりのぼるロープウェイ" }],
        ["cape-town-table-mountain", ["🏵️", 5], ["🍵", 6], ["☁️"], {
            th: "เข็มกลัดดอกโปรเทีย|ดอกไม้ประจำชาติแอฟริกาใต้ที่สวยสะดุดตา|ชารอยบอส|ชาพุ่มแดง ไม่มีคาเฟอีนตามธรรมชาติ|ภาพพิมพ์เมฆผ้าปูโต๊ะ|เมฆนุ่ม ๆ ไหลคลุมภูเขายอดแบน",
            en: "Protea pin|South Africa's bold national flower|Rooibos tea|Naturally caffeine-free red bush tea|Tablecloth clouds (art print)|Soft clouds pouring over the flat-topped mountain",
            zh: "帝王花胸针|南非醒目的国花|南非国宝茶|天然无咖啡因的红灌木茶|桌布云（艺术版画）|柔软的云瀑流过平顶山",
            hi: "प्रोटिया पिन|दक्षिण अफ़्रीका का शानदार राष्ट्रीय फूल|रूइबोस चाय|प्राकृतिक रूप से कैफ़ीन-मुक्त लाल झाड़ी की चाय|मेज़पोश जैसे बादल (आर्ट प्रिंट)|सपाट चोटी वाले पहाड़ पर बहते मुलायम बादल",
            es: "Pin de protea|La llamativa flor nacional de Sudáfrica|Té rooibos|Té de arbusto rojo, sin cafeína por naturaleza|El mantel de nubes (lámina)|Nubes suaves que caen sobre la montaña de cima plana",
            fr: "Pin’s protéa|L’éclatante fleur nationale d’Afrique du Sud|Thé rooibos|Un thé de buisson rouge naturellement sans caféine|La nappe de nuages (estampe)|Des nuages doux qui coulent sur la montagne au sommet plat",
            ar: "دبوس زهرة البروتيا|الزهرة الوطنية اللافتة لجنوب أفريقيا|شاي رويبوس|شاي الشجيرة الحمراء الخالي طبيعيًا من الكافيين|سحب مفرش الطاولة (طبعة فنية)|سحب ناعمة تنسكب فوق الجبل المسطح القمة",
            pt: "Broche de protea|A marcante flor nacional da África do Sul|Chá rooibos|Chá de arbusto vermelho, naturalmente sem cafeína|A toalha de nuvens (gravura)|Nuvens suaves escorrendo sobre a montanha de topo plano",
            ru: "Значок с протеей|Яркий национальный цветок ЮАР|Чай ройбуш|Чай из красного кустарника, без кофеина от природы|«Скатерть» из облаков (принт)|Мягкие облака стекают по Столовой горе",
            ja: "プロテアのピンバッジ|南アフリカのあざやかな国花|ルイボスティー|もともとカフェインのない赤い低木のお茶|テーブルクロスの雲（アートプリント）|平らな頂の山にやわらかく流れおちる雲" }],
        ["marrakech", ["🍃", 7], ["🥿", 8], ["🔶"], {
            th: "แก้วชามินต์|แก้วลวดลายสวยสำหรับชามินต์หวาน ๆ|รองเท้าบาบูช|รองเท้าแตะนุ่ม ๆ สีสดใส|งานศิลป์กระเบื้องเซลลีจ|กระเบื้องลายเรขาคณิตตัดมือ ใส่กรอบเป็นงานศิลปะ",
            en: "Mint tea glass|A painted glass for sweet mint tea|Babouche slippers|Soft slippers in bright colors|Zellige tile art|Hand-cut geometric tilework, framed as art",
            zh: "薄荷茶玻璃杯|喝甜薄荷茶用的彩绘玻璃杯|巴布什拖鞋|颜色鲜艳的柔软拖鞋|泽利奇瓷砖艺术|手工切割的几何瓷砖，装框成艺术品",
            hi: "पुदीना चाय का गिलास|मीठी पुदीना चाय के लिए रंगा हुआ गिलास|बाबूश चप्पलें|चटख रंगों की मुलायम चप्पलें|ज़ेलिज टाइल कला|हाथ से कटी ज्यामितीय टाइलें, कलाकृति के रूप में फ़्रेम में",
            es: "Vaso de té de menta|Un vaso pintado para el té dulce de menta|Babuchas|Pantuflas suaves de colores vivos|Arte de azulejo zellige|Mosaico geométrico cortado a mano, enmarcado como arte",
            fr: "Verre à thé à la menthe|Un verre peint pour le thé à la menthe sucré|Babouches|Des pantoufles douces aux couleurs vives|Art du zellige|Une mosaïque géométrique taillée à la main, encadrée comme une œuvre",
            ar: "كأس شاي بالنعناع|كأس مزخرفة لشاي النعناع الحلو|بلغة مغربية|نعال ناعمة بألوان زاهية|فن الزليج|بلاط هندسي مقطوع يدويًا في إطار كعمل فني",
            pt: "Copo de chá de hortelã|Um copo pintado para o chá doce de hortelã|Babuchas|Chinelos macios em cores vivas|Arte em azulejo zellige|Mosaico geométrico cortado à mão, emoldurado como arte",
            ru: "Стакан для мятного чая|Расписной стакан для сладкого мятного чая|Бабуши|Мягкие туфли ярких цветов|Плитка зеллидж|Геометрическая мозаика ручной резки в раме, как произведение искусства",
            ja: "ミントティーのグラス|甘いミントティー用の絵付けグラス|バブーシュ|あざやかな色のやわらかいスリッパ|ゼリージュのタイルアート|手で割ったタイルの幾何学模様を額に入れて" }]
// @@END@@
    ];
    const ITEMS = [], BY_ID = {}, BY_PLACE = {}, PLACE_IDS = [];
    D.forEach(function (r) {
        const pid = r[0];
        PLACE_IDS.push(pid);
        BY_PLACE[pid] = [];
        for (let k = 0; k < 3; k++) {
            const it = { id: pid + "-" + (k + 1), place: pid, k: k, icon: r[1 + k][0], premium: k === 2, price: k === 2 ? PREMIUM_COPY : r[1 + k][1], tx: r[4] };
            ITEMS.push(it);
            BY_ID[it.id] = it;
            BY_PLACE[pid].push(it);
        }
    });
    function own(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }
    function has(id) { return typeof id === "string" && id.length <= 60 && own(BY_ID, id); }
    function item(id) { return has(id) ? BY_ID[id] : null; }
    function parts(it, lang) { return String(it.tx[lang] || it.tx.en || "").split("|"); }
    function itemText(id, lang) {
        const it = item(id);
        if (!it) return { name: id, desc: "" };
        const p = parts(it, lang), e = parts(it, "en");
        return { name: p[it.k * 2] || e[it.k * 2] || id, desc: p[it.k * 2 + 1] || e[it.k * 2 + 1] || "" };
    }
    // ===== v32 map design =====
    // Names remain available if the album is opened offline before the map.
    const provinceCards = {
        "th-p1":["กรุงเทพมหานคร","Bangkok"],
        "th-p2":["สมุทรปราการ","Samut Prakan"],
        "th-p3":["นนทบุรี","Nonthaburi"],
        "th-p4":["ปทุมธานี","Pathum Thani"],
        "th-p5":["พระนครศรีอยุธยา","Phra Nakhon Si Ayutthaya"],
        "th-p6":["อ่างทอง","Ang Thong"],
        "th-p7":["ลพบุรี","Lopburi"],
        "th-p8":["สิงห์บุรี","Sing Buri"],
        "th-p9":["ชัยนาท","Chai Nat"],
        "th-p10":["สระบุรี","Saraburi"],
        "th-p11":["ชลบุรี","Chon Buri"],
        "th-p12":["ระยอง","Rayong"],
        "th-p13":["จันทบุรี","Chanthaburi"],
        "th-p14":["ตราด","Trat"],
        "th-p15":["ฉะเชิงเทรา","Chachoengsao"],
        "th-p16":["ปราจีนบุรี","Prachin Buri"],
        "th-p17":["นครนายก","Nakhon Nayok"],
        "th-p18":["สระแก้ว","Sa Kaeo"],
        "th-p19":["นครราชสีมา","Nakhon Ratchasima"],
        "th-p20":["บุรีรัมย์","Buri Ram"],
        "th-p21":["สุรินทร์","Surin"],
        "th-p22":["ศรีสะเกษ","Si Sa Ket"],
        "th-p23":["อุบลราชธานี","Ubon Ratchathani"],
        "th-p24":["ยโสธร","Yasothon"],
        "th-p25":["ชัยภูมิ","Chaiyaphum"],
        "th-p26":["อำนาจเจริญ","Amnat Charoen"],
        "th-p27":["หนองบัวลำภู","Nong Bua Lam Phu"],
        "th-p28":["ขอนแก่น","Khon Kaen"],
        "th-p29":["อุดรธานี","Udon Thani"],
        "th-p30":["เลย","Loei"],
        "th-p31":["หนองคาย","Nong Khai"],
        "th-p32":["มหาสารคาม","Maha Sarakham"],
        "th-p33":["ร้อยเอ็ด","Roi Et"],
        "th-p34":["กาฬสินธุ์","Kalasin"],
        "th-p35":["สกลนคร","Sakon Nakhon"],
        "th-p36":["นครพนม","Nakhon Phanom"],
        "th-p37":["มุกดาหาร","Mukdahan"],
        "th-p38":["เชียงใหม่","Chiang Mai"],
        "th-p39":["ลำพูน","Lamphun"],
        "th-p40":["ลำปาง","Lampang"],
        "th-p41":["อุตรดิตถ์","Uttaradit"],
        "th-p42":["แพร่","Phrae"],
        "th-p43":["น่าน","Nan"],
        "th-p44":["พะเยา","Phayao"],
        "th-p45":["เชียงราย","Chiang Rai"],
        "th-p46":["แม่ฮ่องสอน","Mae Hong Son"],
        "th-p47":["นครสวรรค์","Nakhon Sawan"],
        "th-p48":["อุทัยธานี","Uthai Thani"],
        "th-p49":["กำแพงเพชร","Kamphaeng Phet"],
        "th-p50":["ตาก","Tak"],
        "th-p51":["สุโขทัย","Sukhothai"],
        "th-p52":["พิษณุโลก","Phitsanulok"],
        "th-p53":["พิจิตร","Phichit"],
        "th-p54":["เพชรบูรณ์","Phetchabun"],
        "th-p55":["ราชบุรี","Ratchaburi"],
        "th-p56":["กาญจนบุรี","Kanchanaburi"],
        "th-p57":["สุพรรณบุรี","Suphan Buri"],
        "th-p58":["นครปฐม","Nakhon Pathom"],
        "th-p59":["สมุทรสาคร","Samut Sakhon"],
        "th-p60":["สมุทรสงคราม","Samut Songkhram"],
        "th-p61":["เพชรบุรี","Phetchaburi"],
        "th-p62":["ประจวบคีรีขันธ์","Prachuap Khiri Khan"],
        "th-p63":["นครศรีธรรมราช","Nakhon Si Thammarat"],
        "th-p64":["กระบี่","Krabi"],
        "th-p65":["พังงา","Phangnga"],
        "th-p66":["ภูเก็ต","Phuket"],
        "th-p67":["สุราษฎร์ธานี","Surat Thani"],
        "th-p68":["ระนอง","Ranong"],
        "th-p69":["ชุมพร","Chumphon"],
        "th-p70":["สงขลา","Songkhla"],
        "th-p71":["สตูล","Satun"],
        "th-p72":["ตรัง","Trang"],
        "th-p73":["พัทลุง","Phatthalung"],
        "th-p74":["ปัตตานี","Pattani"],
        "th-p75":["ยะลา","Yala"],
        "th-p76":["นราธิวาส","Narathiwat"],
        "th-p77":["บึงกาฬ","Bueng Kan"]
    };
    const abroadCard = "world-post";
    const kindLines = [
        ["ค่อย ๆ ไปตามจังหวะของเธอนะ", "Take your time, at your own pace.", "慢慢来，按自己的节奏走。", "अपनी गति से आराम से चलो।", "Ve a tu ritmo, sin prisa.", "Prends ton temps, à ton rythme.", "خذ وقتك وسِر على مَهلك.", "Siga no seu ritmo, sem pressa.", "Иди в своём темпе, без спешки.", "自分のペースで、ゆっくりね。"],
        ["ขอให้วันนี้มีมุมเล็ก ๆ ให้ยิ้มได้", "May a little moment make you smile today.", "愿今天有个小瞬间让你微笑。", "आज कोई छोटा सा पल तुम्हें मुस्कान दे।", "Que un pequeño momento te haga sonreír hoy.", "Qu’un petit instant te fasse sourire aujourd’hui.", "أتمنى أن ترسم لحظة صغيرة ابتسامة على وجهك اليوم.", "Que um pequeno momento faça você sorrir hoje.", "Пусть маленький миг подарит тебе улыбку.", "今日は小さな笑顔が生まれますように。"],
        ["ดีใจที่ได้มาเห็นวิวนี้ด้วยกัน", "I’m glad we shared this view.", "很开心能和你一起看这片风景。", "यह नज़ारा तुम्हारे साथ देखकर अच्छा लगा।", "Qué alegría compartir esta vista contigo.", "Quel bonheur de partager cette vue avec toi.", "سعدت بمشاركة هذا المنظر معك.", "Que bom dividir esta vista com você.", "Как приятно любоваться этим видом вместе.", "一緒にこの景色を見られてうれしいな。"]
    ];
    function isRegionCard(id) { return id === abroadCard || own(provinceCards, id); }
    function cardArt(id) {
        const im = el("img", "sv-landscape");
        im.loading = "lazy";
        im.alt = "";
        im.src = img("bg_trip_mountain-lookout");
        if (id !== abroadCard && GL.HikariMap && GL.HikariMap.provinceArt) {
            GL.HikariMap.provinceArt(id).then(function (src) { if (src) im.src = src; });
        }
        return im;
    }
    function region(pid) {
        if (isRegionCard(pid)) return pid === abroadCard ? "world" : "th";
        const P = places();
        const hp = P && P.find(function (p) { return p && p.id === pid; });
        if (hp && (hp.region === "th" || hp.region === "world")) return hp.region;
        return PLACE_IDS.indexOf(pid) >= 0 && PLACE_IDS.indexOf(pid) < 20 ? "th" : "world";
    }
    function places() { return Array.isArray(GL.HIKARI_PLACES) ? GL.HIKARI_PLACES : null; }
    function stops() { return typeof TRIP_STOPS !== "undefined" && Array.isArray(TRIP_STOPS) ? TRIP_STOPS : []; }
    function isStop(pid) { return stops().some(function (s) { return s.id === pid; }); }
    function titleCase(id) { return String(id).split("-").map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(" "); }
    // ชื่อสถานที่: HIKARI_PLACES → ชื่อทริปเดิม (PLACE_NAMES ใน game.js) → แปลงรหัสเป็นชื่อ
    function placeNameOf(pid, lang) {
        if (pid === abroadCard) return tx("tabWorld", lang);
        if (own(provinceCards, pid)) return provinceCards[pid][lang === "th" ? 0 : 1];
        const P = places(), hp = P && P.find(function (p) { return p && p.id === pid; });
        if (hp && hp.name && (hp.name[lang] || hp.name.en)) return hp.name[lang] || hp.name.en;
        if (isStop(pid) && typeof PLACE_NAMES !== "undefined") {
            const n = (PLACE_NAMES[lang] && PLACE_NAMES[lang][pid]) || (PLACE_NAMES.en && PLACE_NAMES.en[pid]);
            if (n) return n;
        }
        return titleCase(pid);
    }
    function placeFact(pid, lang) {
        if (isRegionCard(pid)) {
            const line = kindLines[pid === abroadCard ? 2 : Number(pid.slice(4)) % kindLines.length];
            return line[LANGS.indexOf(lang)] || line[1];
        }
        const P = places(), hp = P && P.find(function (p) { return p && p.id === pid; });
        if (hp && hp.fact && (hp.fact[lang] || hp.fact.en)) return hp.fact[lang] || hp.fact.en;
        if (isStop(pid) && typeof t === "function") { const s = t("placeDesc_" + pid); if (s && s !== "placeDesc_" + pid) return s; }
        return "";
    }

    // ---------- ข้อความหน้าจอ 10 ภาษา ----------
    const TX = {
        th: { stall: "ของที่ระลึก", stallTitle: "ของที่ระลึกจาก{place}", stallSub: "ค่อย ๆ เลือกดูได้นะ ดูเฉย ๆ ก็ได้", buy: "แลก {n} {light}", buyCopy: "แลกเพิ่ม {n} {light}",
            claim: "รับฟรี", premLabel: "มีในชุดพิเศษ Premium", premBadge: "✨ Premium", premHint: "Premium: ชิ้นแรกรับฟรี ชิ้นต่อไปใช้แสง",
            noLight: "แสงยังไม่พอ ค่อย ๆ สะสมไปกับน้องนะ", bought: "ได้{name}แล้ว 🎁", owned: "มี {n} ชิ้น", gotCard: "ได้โปสการ์ด{place} 💌",
            journal: "สมุดเดินทาง", journalSub: "โปสการ์ดและของที่ระลึกจากที่ที่ไปมา เก็บไว้ดูเล่นเฉย ๆ", openJ: "เปิดสมุดเดินทาง",
            tabTh: "ไทย", tabWorld: "ทั่วโลก", tabShelf: "ชั้นของที่ระลึก", notYet: "ยังไม่ได้ไป", fromFriend: "ได้รับจากเพื่อน", visited: "ไปมาเมื่อ {date}",
            note: "บันทึกความทรงจำ", notePh: "เช่น ลมเย็นสบาย น้องชอบมาก", save: "บันทึก", saved: "บันทึกแล้ว", notePrivate: "ไม่เกิน 80 ตัวอักษร · เก็บในเครื่องนี้เท่านั้น",
            seeMap: "ดูบนแผนที่", shelfEmpty: "ยังไม่มีของที่ระลึก ไปเที่ยวแล้วแวะดูร้านได้นะ", show: "วางในสวน", unshow: "เก็บจากสวน", showFull: "วางในสวนได้ครั้งละ 3 ชิ้น",
            gift: "ส่งให้เพื่อน", giftText: "ส่ง{name}จาก{place}มาให้ 🎁 เปิดดูได้เลย", giftNone: "ชิ้นนี้ส่งไปหมดแล้ว", giftSent: "ส่ง{name}ให้เพื่อนแล้ว 🎁",
            gotGift: "ได้{name}จากเพื่อน 🎁", close: "ปิด", back: "ย้อนกลับ", inGarden: "อยู่ในสวน", dismiss: "ปิดร้าน", postcards: "โปสการ์ด {n}", souvenirs: "ของที่ระลึก {n}" },
        en: { stall: "Souvenirs", stallTitle: "Souvenirs from {place}", stallSub: "Take your time. Just looking is fine too.", buy: "Get · {n} {light}", buyCopy: "Another · {n} {light}",
            claim: "Get it free", premLabel: "In the Premium special set", premBadge: "✨ Premium", premHint: "Premium: your first one is free, extra copies use light",
            noLight: "Not enough light yet. It gathers slowly as you play.", bought: "You got {name} 🎁", owned: "You have {n}", gotCard: "Postcard from {place} 💌",
            journal: "Travel journal", journalSub: "Postcards and souvenirs from places you've been. Just for you to enjoy.", openJ: "Open travel journal",
            tabTh: "Thailand", tabWorld: "World", tabShelf: "Shelf", notYet: "Not visited yet", fromFriend: "Received from a friend", visited: "Visited {date}",
            note: "Memory note", notePh: "e.g. Cool breeze, my pet loved it", save: "Save", saved: "Saved", notePrivate: "Up to 80 characters · stays on this device",
            seeMap: "See on map", shelfEmpty: "No souvenirs yet. Visit a place and peek at the stall.", show: "Show in garden", unshow: "Put away", showFull: "Up to 3 can be shown in the garden",
            gift: "Gift to a friend", giftText: "A souvenir for you: {name} from {place} 🎁 Open it here", giftNone: "You've already given this one away", giftSent: "{name} sent to your friend 🎁",
            gotGift: "A friend sent you {name} 🎁", close: "Close", back: "Back", inGarden: "In the garden", dismiss: "Close stall", postcards: "Postcards {n}", souvenirs: "Souvenirs {n}" },
        zh: { stall: "纪念品", stallTitle: "{place}的纪念品", stallSub: "慢慢看就好，只是看看也没关系。", buy: "兑换 · {n} {light}", buyCopy: "再兑换一个 · {n} {light}",
            claim: "免费领取", premLabel: "Premium 特别系列中有", premBadge: "✨ Premium", premHint: "Premium：第一件免费，之后用光兑换",
            noLight: "光还不够，陪小伙伴玩着玩着就会慢慢攒起来。", bought: "获得了{name} 🎁", owned: "拥有 {n} 件", gotCard: "获得{place}的明信片 💌",
            journal: "旅行手账", journalSub: "去过的地方留下的明信片和纪念品，留着慢慢看。", openJ: "打开旅行手账",
            tabTh: "泰国", tabWorld: "世界", tabShelf: "纪念品架", notYet: "还没去过", fromFriend: "朋友送的", visited: "{date} 去过",
            note: "回忆小记", notePh: "例如：凉风很舒服，小伙伴很喜欢", save: "保存", saved: "已保存", notePrivate: "最多 80 字 · 只保存在这台设备上",
            seeMap: "在地图上看", shelfEmpty: "还没有纪念品。去旅行时可以逛逛小摊。", show: "摆在花园里", unshow: "收起来", showFull: "花园里一次最多摆 3 件",
            gift: "送给朋友", giftText: "送你一件来自{place}的{name} 🎁 点开看看", giftNone: "这件已经送出去了", giftSent: "已把{name}送给朋友 🎁",
            gotGift: "朋友送来了{name} 🎁", close: "关闭", back: "返回", inGarden: "已摆放", dismiss: "关闭小摊", postcards: "明信片 {n}", souvenirs: "纪念品 {n}" },
        hi: { stall: "यादगार चीज़ें", stallTitle: "{place} की यादगार चीज़ें", stallSub: "आराम से देखिए। सिर्फ़ देखना भी ठीक है।", buy: "लें · {n} {light}", buyCopy: "एक और · {n} {light}",
            claim: "मुफ़्त में लें", premLabel: "Premium ख़ास सेट में उपलब्ध", premBadge: "✨ Premium", premHint: "Premium: पहली चीज़ मुफ़्त, अतिरिक्त कॉपी रोशनी से",
            noLight: "अभी रोशनी कम है। खेलते-खेलते धीरे-धीरे जमा हो जाएगी।", bought: "आपको {name} मिल गया 🎁", owned: "आपके पास {n}", gotCard: "{place} का पोस्टकार्ड 💌",
            journal: "यात्रा डायरी", journalSub: "घूमी हुई जगहों के पोस्टकार्ड और यादगार चीज़ें, बस आपके देखने के लिए।", openJ: "यात्रा डायरी खोलें",
            tabTh: "थाईलैंड", tabWorld: "दुनिया", tabShelf: "शेल्फ़", notYet: "अभी नहीं गए", fromFriend: "दोस्त से मिला", visited: "{date} को गए",
            note: "याद की बात", notePh: "जैसे: ठंडी हवा, मेरे पालतू को बहुत पसंद आई", save: "सहेजें", saved: "सहेज लिया", notePrivate: "80 अक्षर तक · सिर्फ़ इसी डिवाइस पर रहता है",
            seeMap: "नक्शे पर देखें", shelfEmpty: "अभी कोई यादगार चीज़ नहीं। किसी जगह जाकर स्टॉल देखें।", show: "बगीचे में रखें", unshow: "वापस रखें", showFull: "बगीचे में एक बार में 3 तक रख सकते हैं",
            gift: "दोस्त को तोहफ़ा दें", giftText: "{place} से आपके लिए {name} 🎁 यहाँ खोलें", giftNone: "यह पहले ही तोहफ़े में दे दिया", giftSent: "{name} दोस्त को भेज दिया 🎁",
            gotGift: "दोस्त ने {name} भेजा है 🎁", close: "बंद करें", back: "वापस", inGarden: "बगीचे में", dismiss: "स्टॉल बंद करें", postcards: "पोस्टकार्ड {n}", souvenirs: "यादगार {n}" },
        es: { stall: "Recuerdos", stallTitle: "Recuerdos de {place}", stallSub: "Con calma. Solo mirar también está bien.", buy: "Tomar · {n} {light}", buyCopy: "Otro más · {n} {light}",
            claim: "Recibir gratis", premLabel: "En el set especial Premium", premBadge: "✨ Premium", premHint: "Premium: el primero es gratis; las copias extra usan luz",
            noLight: "Aún no hay suficiente luz. Se junta poco a poco mientras juegas.", bought: "Conseguiste {name} 🎁", owned: "Tienes {n}", gotCard: "Postal de {place} 💌",
            journal: "Diario de viaje", journalSub: "Postales y recuerdos de los lugares que visitaste. Solo para disfrutar.", openJ: "Abrir diario de viaje",
            tabTh: "Tailandia", tabWorld: "Mundo", tabShelf: "Estante", notYet: "Aún sin visitar", fromFriend: "Regalo de un amigo", visited: "Visitado el {date}",
            note: "Nota de recuerdo", notePh: "p. ej. Brisa fresca, a mi mascota le encantó", save: "Guardar", saved: "Guardado", notePrivate: "Hasta 80 caracteres · se queda en este dispositivo",
            seeMap: "Ver en el mapa", shelfEmpty: "Aún no hay recuerdos. Visita un lugar y echa un vistazo al puesto.", show: "Poner en el jardín", unshow: "Guardar", showFull: "En el jardín caben hasta 3",
            gift: "Regalar a un amigo", giftText: "Un recuerdo para ti: {name} de {place} 🎁 Ábrelo aquí", giftNone: "Ya regalaste este", giftSent: "{name} enviado a tu amigo 🎁",
            gotGift: "Un amigo te envió {name} 🎁", close: "Cerrar", back: "Volver", inGarden: "En el jardín", dismiss: "Cerrar puesto", postcards: "Postales {n}", souvenirs: "Recuerdos {n}" },
        fr: { stall: "Souvenirs", stallTitle: "Souvenirs de {place}", stallSub: "Prends ton temps. Regarder suffit aussi.", buy: "Prendre · {n} {light}", buyCopy: "Un autre · {n} {light}",
            claim: "Recevoir gratuitement", premLabel: "Dans le set spécial Premium", premBadge: "✨ Premium", premHint: "Premium : le premier est offert, les copies en plus coûtent de la lumière",
            noLight: "Pas encore assez de lumière. Elle s’accumule doucement en jouant.", bought: "Tu as obtenu : {name} 🎁", owned: "Tu en as {n}", gotCard: "Carte postale : {place} 💌",
            journal: "Carnet de voyage", journalSub: "Cartes postales et souvenirs des lieux visités. Juste pour le plaisir.", openJ: "Ouvrir le carnet de voyage",
            tabTh: "Thaïlande", tabWorld: "Monde", tabShelf: "Étagère", notYet: "Pas encore visité", fromFriend: "Reçu d’un ami", visited: "Visité le {date}",
            note: "Note souvenir", notePh: "ex. Une brise fraîche, mon compagnon a adoré", save: "Enregistrer", saved: "Enregistré", notePrivate: "80 caractères max · reste sur cet appareil",
            seeMap: "Voir sur la carte", shelfEmpty: "Pas encore de souvenir. Visite un lieu et jette un œil à l’étal.", show: "Mettre au jardin", unshow: "Ranger", showFull: "Jusqu’à 3 au jardin",
            gift: "Offrir à un ami", giftText: "Un souvenir pour toi : {name} ({place}) 🎁 Ouvre-le ici", giftNone: "Tu as déjà offert celui-ci", giftSent: "{name} : envoyé à ton ami 🎁",
            gotGift: "Un ami t’a envoyé : {name} 🎁", close: "Fermer", back: "Retour", inGarden: "Au jardin", dismiss: "Fermer l’étal", postcards: "Cartes {n}", souvenirs: "Souvenirs {n}" },
        ar: { stall: "تذكارات", stallTitle: "تذكارات من {place}", stallSub: "على مهلك، والمشاهدة فقط لا بأس بها أيضًا.", buy: "احصل عليه · {n} {light}", buyCopy: "نسخة أخرى · {n} {light}",
            claim: "احصل عليه مجانًا", premLabel: "ضمن المجموعة الخاصة Premium", premBadge: "✨ Premium", premHint: "Premium: الأول مجاني، والنسخ الإضافية بالنور",
            noLight: "النور لا يكفي بعد. سيتجمع شيئًا فشيئًا أثناء اللعب.", bought: "حصلت على {name} 🎁", owned: "لديك {n}", gotCard: "بطاقة بريدية من {place} 💌",
            journal: "دفتر الرحلات", journalSub: "بطاقات بريدية وتذكارات من الأماكن التي زرتها، لتستمتع بها فقط.", openJ: "افتح دفتر الرحلات",
            tabTh: "تايلاند", tabWorld: "العالم", tabShelf: "الرف", notYet: "لم تزره بعد", fromFriend: "هدية من صديق", visited: "زرته في {date}",
            note: "ملاحظة للذكرى", notePh: "مثلًا: نسيم بارد، وأحبه صديقي الصغير", save: "حفظ", saved: "تم الحفظ", notePrivate: "حتى 80 حرفًا · تبقى على هذا الجهاز",
            seeMap: "اعرض على الخريطة", shelfEmpty: "لا توجد تذكارات بعد. زر مكانًا وألقِ نظرة على الكشك.", show: "ضعه في الحديقة", unshow: "أعده", showFull: "يمكن عرض 3 في الحديقة كحد أقصى",
            gift: "أهدِه لصديق", giftText: "تذكار لك: {name} من {place} 🎁 افتحه هنا", giftNone: "لقد أهديت هذا من قبل", giftSent: "أُرسل {name} إلى صديقك 🎁",
            gotGift: "أرسل لك صديق {name} 🎁", close: "إغلاق", back: "رجوع", inGarden: "في الحديقة", dismiss: "أغلق الكشك", postcards: "بطاقات {n}", souvenirs: "تذكارات {n}" },
        pt: { stall: "Lembrancinhas", stallTitle: "Lembrancinhas de {place}", stallSub: "Sem pressa. Só olhar também está ótimo.", buy: "Pegar · {n} {light}", buyCopy: "Mais um · {n} {light}",
            claim: "Pegar grátis", premLabel: "No conjunto especial Premium", premBadge: "✨ Premium", premHint: "Premium: o primeiro é grátis, cópias extras usam luz",
            noLight: "Ainda não tem luz suficiente. Ela vem aos pouquinhos enquanto você joga.", bought: "Você ganhou {name} 🎁", owned: "Você tem {n}", gotCard: "Cartão-postal de {place} 💌",
            journal: "Diário de viagem", journalSub: "Cartões-postais e lembrancinhas dos lugares que você visitou. Só para curtir.", openJ: "Abrir diário de viagem",
            tabTh: "Tailândia", tabWorld: "Mundo", tabShelf: "Estante", notYet: "Ainda não visitado", fromFriend: "Presente de um amigo", visited: "Visitado em {date}",
            note: "Nota de lembrança", notePh: "ex.: Brisa fresquinha, meu bichinho amou", save: "Salvar", saved: "Salvo", notePrivate: "Até 80 caracteres · fica só neste aparelho",
            seeMap: "Ver no mapa", shelfEmpty: "Ainda sem lembrancinhas. Visite um lugar e dê uma olhada na barraquinha.", show: "Pôr no jardim", unshow: "Guardar", showFull: "Cabem até 3 no jardim",
            gift: "Presentear um amigo", giftText: "Uma lembrancinha pra você: {name} de {place} 🎁 Abra aqui", giftNone: "Você já presenteou este", giftSent: "{name} enviado ao seu amigo 🎁",
            gotGift: "Um amigo te mandou {name} 🎁", close: "Fechar", back: "Voltar", inGarden: "No jardim", dismiss: "Fechar barraquinha", postcards: "Postais {n}", souvenirs: "Lembrancinhas {n}" },
        ru: { stall: "Сувениры", stallTitle: "Сувениры: {place}", stallSub: "Не спеши. Можно просто посмотреть.", buy: "Взять · {n} {light}", buyCopy: "Ещё один · {n} {light}",
            claim: "Взять бесплатно", premLabel: "Есть в особом наборе Premium", premBadge: "✨ Premium", premHint: "Premium: первый бесплатно, дополнительные копии за свет",
            noLight: "Света пока не хватает. Он понемногу копится, пока ты играешь.", bought: "Теперь у тебя есть: {name} 🎁", owned: "У тебя: {n}", gotCard: "Открытка: {place} 💌",
            journal: "Дневник путешествий", journalSub: "Открытки и сувениры из мест, где ты побывал(а). Просто на память.", openJ: "Открыть дневник путешествий",
            tabTh: "Таиланд", tabWorld: "Мир", tabShelf: "Полка", notYet: "Ещё не был(а)", fromFriend: "Подарок от друга", visited: "Побывал(а): {date}",
            note: "Заметка на память", notePh: "например: прохладный ветерок, питомцу понравилось", save: "Сохранить", saved: "Сохранено", notePrivate: "До 80 символов · хранится только на этом устройстве",
            seeMap: "Показать на карте", shelfEmpty: "Сувениров пока нет. Загляни в лавочку, когда приедешь куда-нибудь.", show: "Поставить в саду", unshow: "Убрать", showFull: "В саду помещается до 3",
            gift: "Подарить другу", giftText: "Сувенир для тебя: {name} ({place}) 🎁 Открой здесь", giftNone: "Этот уже подарен", giftSent: "{name}: отправлено другу 🎁",
            gotGift: "Друг прислал тебе: {name} 🎁", close: "Закрыть", back: "Назад", inGarden: "В саду", dismiss: "Закрыть лавочку", postcards: "Открытки {n}", souvenirs: "Сувениры {n}" },
        ja: { stall: "おみやげ", stallTitle: "{place}のおみやげ", stallSub: "ゆっくり見てね。見るだけでも大丈夫。", buy: "{n} {light}で交換", buyCopy: "もうひとつ · {n} {light}",
            claim: "無料で受け取る", premLabel: "Premium 特別セットにあります", premBadge: "✨ Premium", premHint: "Premium：最初のひとつは無料、追加はひかりで",
            noLight: "ひかりがまだ足りないみたい。遊んでいるうちに少しずつたまるよ。", bought: "{name}を手に入れたよ 🎁", owned: "{n} 個もってる", gotCard: "{place}のポストカード 💌",
            journal: "旅のノート", journalSub: "行った場所のポストカードとおみやげ。ながめて楽しむだけのノートです。", openJ: "旅のノートをひらく",
            tabTh: "タイ", tabWorld: "世界", tabShelf: "棚", notYet: "まだ行っていない", fromFriend: "友だちからのおくりもの", visited: "{date} に行った",
            note: "思い出メモ", notePh: "例：風がすずしくて、うちの子もごきげん", save: "保存", saved: "保存しました", notePrivate: "80 文字まで · この端末だけに保存",
            seeMap: "地図で見る", shelfEmpty: "まだおみやげはありません。旅先でお店をのぞいてみてね。", show: "おにわにかざる", unshow: "しまう", showFull: "おにわにかざれるのは 3 つまで",
            gift: "友だちにおくる", giftText: "{place}のおみやげ「{name}」をどうぞ 🎁 ここからひらいてね", giftNone: "これはもうおくったよ", giftSent: "{name}を友だちにおくりました 🎁",
            gotGift: "友だちから{name}が届いたよ 🎁", close: "閉じる", back: "もどる", inGarden: "おにわにあります", dismiss: "お店を閉じる", postcards: "ポストカード {n}", souvenirs: "おみやげ {n}" }
    };
    const LIGHT_WORD = { th: "แสง", en: "light", zh: "光", hi: "रोशनी", es: "de luz", fr: "lumière", ar: "نور", pt: "de luz", ru: "света", ja: "ひかり" };
    function tx(key, lang, vals) {
        const d = TX[lang] || TX.en;
        let s = d[key] !== undefined ? d[key] : (TX.en[key] !== undefined ? TX.en[key] : key);
        for (const k in vals || {}) s = s.split("{" + k + "}").join(vals[k]);
        return s;
    }

    // ---------- สถานะ (ข้อมูลล้วน) ----------
    function plain(o) { return !!o && typeof o === "object" && !Array.isArray(o); }
    function fixState(sv) {
        sv = plain(sv) ? sv : {};
        ["owned", "cards", "claimed", "sent"].forEach(function (k) { if (!plain(sv[k])) sv[k] = {}; });
        Object.keys(sv.owned).forEach(function (id) {
            const n = Math.floor(Number(sv.owned[id]) || 0);
            if (!has(id) || n <= 0) delete sv.owned[id]; else sv.owned[id] = Math.min(OWN_MAX, n);
        });
        Object.keys(sv.cards).forEach(function (pid) { if ((PLACE_IDS.indexOf(pid) < 0 && !isRegionCard(pid)) || !plain(sv.cards[pid])) delete sv.cards[pid]; });
        if (!Array.isArray(sv.shown)) sv.shown = [];
        sv.shown = sv.shown.filter(function (id, i, a) { return has(id) && sv.owned[id] > 0 && a.indexOf(id) === i; }).slice(0, SHOW_MAX);
        const sk = Object.keys(sv.sent);
        if (sk.length > 300) sk.slice(0, sk.length - 300).forEach(function (k) { delete sv.sent[k]; });
        return sv;
    }
    function isPremiumPlan(p) { return p === "premium" || p === "careplus"; }
    // ctx: { plan, distress, low } → แต่ละชิ้นแสดงอย่างไร: hidden | label | claim | buy
    function offer(id, sv, ctx) {
        const it = item(id);
        if (!it) return { mode: "hidden" };
        if (!it.premium) return { mode: "buy", price: it.price };
        if (ctx.distress) return { mode: "hidden" };                         // ช่วงที่อาจกำลังหนัก: ไม่มี Premium เลย
        if (!isPremiumPlan(ctx.plan)) return ctx.low ? { mode: "hidden" } : { mode: "label" };
        if (!sv.claimed[id]) return { mode: "claim", price: 0 };
        return { mode: "buy", price: PREMIUM_COPY };
    }
    // แลก: คืน { ok, reason: unknown|hidden|label|light, cost }
    function acquire(id, sv, ctx, lightNow) {
        const o = offer(id, sv, ctx);
        if (o.mode === "hidden" || o.mode === "label") return { ok: false, reason: o.mode === "label" ? "label" : (item(id) ? "hidden" : "unknown") };
        if ((sv.owned[id] || 0) >= OWN_MAX) return { ok: false, reason: "max" };
        if (o.mode === "claim") { sv.claimed[id] = 1; sv.owned[id] = (sv.owned[id] || 0) + 1; return { ok: true, cost: 0 }; }
        if ((lightNow || 0) < o.price) return { ok: false, reason: "light", cost: o.price };
        sv.owned[id] = (sv.owned[id] || 0) + 1;
        return { ok: true, cost: o.price };
    }
    function today() { if (typeof dayStr === "function") return dayStr(); const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
    // ถึงที่เที่ยวจริง: โปสการ์ดใหม่ หรือเปลี่ยนจาก "ได้รับจากเพื่อน" เป็น "ไปมาแล้ว" · คืน true ถ้าเพิ่งได้
    function visit(pid, sv, date) {
        if (PLACE_IDS.indexOf(pid) < 0 && !isRegionCard(pid)) return false;
        const c = sv.cards[pid];
        if (c && !c.gift) return false;
        sv.cards[pid] = { date: date || today(), note: c && c.note ? c.note : "" };
        return true;
    }
    function cleanNote(raw) {
        let s = String(raw == null ? "" : raw);
        try { s = s.normalize("NFC"); } catch (e) { /* */ }
        s = s.replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200c\u200e\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g, " ").replace(/\s+/g, " ").trim();
        return Array.from(s).slice(0, NOTE_MAX).join("");
    }
    function safetyOf(text) {
        const H = typeof HikariSafety !== "undefined" ? HikariSafety : GL.HikariSafety;
        if (!H || !text) return "";
        if (H.hasRiskText(text)) return "risk";
        if (H.hasAbuseText && H.hasAbuseText(text)) return "abuse";
        return "";
    }
    // บันทึกความทรงจำ: บันทึกเสมอ คืน { note, flag: ""|risk|abuse }
    function setNote(pid, raw, sv) {
        const c = sv.cards[pid];
        if (!c) return null;
        const note = cleanNote(raw);
        c.note = note;
        return { note: note, flag: safetyOf(note) };
    }
    // ส่งของ: ตัดของ 1 ชิ้นต่อรหัสของขวัญ 1 รหัส (กดแชร์ซ้ำก็ไม่ตัดซ้ำ)
    function consume(id, giftId, sv) {
        if (!has(id) || typeof giftId !== "string" || !giftId) return false;
        if (sv.sent[giftId]) return false;
        if (!(sv.owned[id] > 0)) return false;
        sv.sent[giftId] = 1;
        sv.owned[id] -= 1;
        if (sv.owned[id] <= 0) { delete sv.owned[id]; sv.shown = sv.shown.filter(function (x) { return x !== id; }); }
        return true;
    }
    // รับของจากเพื่อน (กล่องของขวัญกันซ้ำด้วยรหัสของขวัญอยู่แล้ว)
    function receive(id, sv, date) {
        const it = item(id);
        if (!it) return false;
        sv.owned[id] = Math.min(OWN_MAX, (sv.owned[id] || 0) + 1);
        if (!sv.cards[it.place]) sv.cards[it.place] = { date: date || today(), note: "", gift: true };
        return true;
    }
    function toggleShow(id, sv) {
        const i = sv.shown.indexOf(id);
        if (i >= 0) { sv.shown.splice(i, 1); return "off"; }
        if (!(sv.owned[id] > 0)) return "none";
        if (sv.shown.length >= SHOW_MAX) return "full";
        sv.shown.push(id);
        return "on";
    }
    function counts(sv) {
        let th = 0, world = 0;
        PLACE_IDS.forEach(function (pid) { if (sv.cards[pid]) { if (region(pid) === "th") th++; else world++; } });
        const own = Object.keys(sv.owned).reduce(function (a, k) { return a + (sv.owned[k] > 0 ? 1 : 0); }, 0);
        return { th: th, world: world, thTotal: PLACE_IDS.filter(function (p) { return region(p) === "th"; }).length,
            worldTotal: PLACE_IDS.filter(function (p) { return region(p) !== "th"; }).length, owned: own };
    }

    const Core = {
        LANGS: LANGS, TX: TX, ITEMS: ITEMS, PLACE_IDS: PLACE_IDS, BY_PLACE: BY_PLACE, PREMIUM_COPY: PREMIUM_COPY, NOTE_MAX: NOTE_MAX, SHOW_MAX: SHOW_MAX,
        has: has, item: item, itemText: itemText, tx: tx, placeName: placeNameOf, placeFact: placeFact, region: region,
        fixState: fixState, offer: offer, acquire: acquire, visit: visit, setNote: setNote, cleanNote: cleanNote, safetyOf: safetyOf,
        consume: consume, receive: receive, toggleShow: toggleShow, counts: counts, isPremiumPlan: isPremiumPlan
    };

    // ---------- ส่วนหน้าจอ: ทำงานเฉพาะในเกม ----------
    const hasUI = typeof document !== "undefined" && typeof S !== "undefined" && !!S && typeof $ === "function" && !!document.getElementById("stage");
    if (!hasUI) {
        const api = { core: Core, has: has };
        if (typeof module !== "undefined" && module.exports) GL.HikariSouvenirs = api;
        return api;
    }
    const reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    S.sv = fixState(S.sv);
    save();
    function T(key, vals) { return tx(key, L, Object.assign({ light: lightWord() }, vals || {})); }
    function lightWord() { try { const w = t("light"); if (w && w !== "light") return L === "th" ? w : w.toLowerCase(); } catch (e) { /* */ } return LIGHT_WORD[L] || LIGHT_WORD.en; }
    function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
    function btn(cls, text, fn) { const b = el("button", cls, text); b.type = "button"; if (fn) b.addEventListener("click", fn); return b; }
    function pname(pid) { return placeNameOf(pid, L); }
    function iname(id) { return itemText(id, L).name; }
    function curPlan() { return typeof plan !== "undefined" ? plan : "free"; }
    function ctx() {
        let distress = false, low = false;
        try { distress = HikariSafety.inDistress(USER_KEY); } catch (e) { /* */ }
        try { low = typeof calmMode === "function" ? calmMode() : distress; } catch (e) { /* */ }
        return { plan: curPlan(), distress: distress, low: low || distress };
    }
    function dateText(d) {
        try { return new Date(d + "T12:00:00").toLocaleDateString(L, { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return d; }
    }
    function friendsReady() { return typeof HikariFriends !== "undefined" && HikariFriends && typeof HikariFriends.giftSouvenir === "function"; }
    function mapReady() { return typeof GL.HikariMap !== "undefined" && GL.HikariMap && typeof GL.HikariMap.open === "function"; }

    // ----- ไอคอนแสตมป์: ทริปเดิมใช้ภาพแสตมป์ ที่อื่นวาดเป็นแสตมป์ขอบหยักด้วย CSS + อีโมจิ -----
    function stampEl(pid, small) {
        const s = el("span", "sv-stamp" + (small ? " small" : ""));
        s.setAttribute("aria-hidden", "true");
        if (isStop(pid)) { const im = el("img"); im.src = img("stamp_" + pid); im.alt = ""; im.loading = "lazy"; s.appendChild(im); s.classList.add("img"); }
        else s.appendChild(el("i", "", BY_PLACE[pid][0].icon));
        return s;
    }

    // ---------- ร้านบนฉาก ----------
    let here = null, hereKey = "", hereAt = 0, dismissed = {}, stallEl = null, gardenEl = null, lastKey = null;
    function stageKey() {
        const st = $("stage");
        if (!st) return "";
        const p = st.dataset.place || "";
        return p === "trip" && typeof tripStop === "function" ? "trip:" + tripStop().id : p;
    }
    function onHome() { return typeof currentTab !== "undefined" && currentTab === "home" && !$("screen-home").hidden; }
    function arrive(pid, opts) {
        opts = opts || {};
        if (PLACE_IDS.indexOf(pid) < 0) return;
        const fresh = visit(pid, S.sv);
        if (fresh) { save(); refreshCard(); setTimeout(function () { toast(T("gotCard", { place: pname(pid) })); }, opts.quiet ? 0 : (opts.regionKey ? 4000 : 1800)); }
        if (opts.quiet && !fresh) return;
        here = pid;
        hereKey = stageKey();
        hereAt = Date.now();
        delete dismissed[pid];
        renderStall();
    }
    function renderStall() {
        const st = $("stage");
        if (!st) return;
        if (!stallEl) {
            stallEl = el("div", "sv-stall");
            const open = btn("sv-stall-open", "", function (e) { e.stopPropagation(); if (here) openStall(here, open); });
            open.appendChild(el("span", "sv-stall-ico", "🎁"));
            open.appendChild(el("b"));
            const x = btn("sv-stall-x", "×", function (e) { e.stopPropagation(); if (here) dismissed[here] = true; renderStall(); });
            [open, x].forEach(function (b) { b.addEventListener("pointerdown", function (e) { e.stopPropagation(); }); });
            stallEl.append(open, x);
            st.appendChild(stallEl);
        }
        const show = !!here && !dismissed[here];
        stallEl.hidden = !show;
        if (!show) return;
        const open = stallEl.querySelector(".sv-stall-open"), x = stallEl.querySelector(".sv-stall-x");
        open.querySelector("b").textContent = T("stall");
        open.setAttribute("aria-label", T("stallTitle", { place: pname(here) }));
        x.setAttribute("aria-label", T("dismiss"));
    }
    function renderGarden() {
        const w = $("wWorld") || $("stage");
        if (!w) return;
        if (!gardenEl || gardenEl.parentNode !== w) { if (gardenEl) gardenEl.remove(); gardenEl = el("div", "sv-garden"); gardenEl.setAttribute("aria-hidden", "true"); w.appendChild(gardenEl); }
        const st = $("stage"), atHome = !st || !st.dataset.place || st.dataset.place === "home";
        gardenEl.textContent = "";
        gardenEl.hidden = !atHome || !S.sv.shown.length;
        S.sv.shown.forEach(function (id) { const it = item(id); if (it) { const s = el("span", "sv-g-item", it.icon); s.title = iname(id); gardenEl.appendChild(s); } });
    }
    function afterRender() {
        const key = stageKey();
        const st = $("stage");
        if (st && st.dataset.place === "trip" && typeof tripStop === "function") {
            if (key !== lastKey) { const first = lastKey === null; lastKey = key; arrive(tripStop().id, { quiet: first }); }
        } else {
            lastKey = key;
            if (here && key !== hereKey) {
                if (!isStop(here) && Date.now() - hereAt < 2500) hereKey = key;   // ที่จากแผนที่โลก: ยอมรับฉากที่วาดตามมาทันที
                else here = null;
            }
        }
        renderStall();
        renderGarden();
    }
    // game-world.js วาดฉากใหม่ → ตรวจการมาถึง (ไม่แก้ไฟล์ของคนอื่น)
    if (typeof HikariWorld !== "undefined" && HikariWorld && typeof HikariWorld.render === "function") {
        const origRender = HikariWorld.render;
        HikariWorld.render = function () {
            const r = origRender.apply(this, arguments);
            try { afterRender(); } catch (e) { /* ไม่ให้ฉากพัง */ }
            return r;
        };
    }
    // game-map.js: เดินถึงที่ใดก็ได้ใน 40 ที่
    window.addEventListener("hikari:place-arrived", function (e) {
        const d = e && e.detail;
        if (!d || typeof d.id !== "string") return;
        const key = d.regionKey || d.id;
        const card = /^w-[A-Z]{2}-s\d+$/.test(key) ? abroadCard : key;
        if (isRegionCard(card) && visit(card, S.sv)) {
            save();
            refreshCard();
            if (PLACE_IDS.indexOf(d.id) < 0) setTimeout(function () { toast(T("gotCard", { place: pname(card) })); }, 2200);
        }
        if (PLACE_IDS.indexOf(d.id) < 0) return;
        arrive(d.id, { regionKey: d.regionKey });
    });

    // ---------- แผ่นหน้าต่าง (ร้าน + สมุดเดินทาง) ----------
    let sheet = null, sheetFrom = null, view = { tab: "th", place: null, stall: null };
    function buildSheet() {
        sheet = el("div", "sheet sv-sheet");
        sheet.id = "svSheet";
        sheet.hidden = true;
        const box = el("div", "sheet-box");
        box.setAttribute("role", "dialog");
        box.setAttribute("aria-modal", "true");
        box.setAttribute("aria-labelledby", "svTitle");
        const x = btn("sheet-close", "×", closeSheet);
        x.setAttribute("aria-label", T("close"));
        const h = el("h2", "h-display");
        h.id = "svTitle";
        const body = el("div", "sv-body");
        box.append(x, h, body);
        sheet.appendChild(box);
        sheet.addEventListener("click", function (e) { if (e.target === sheet) closeSheet(); });
        sheet.addEventListener("keydown", function (e) { if (e.key === "Escape" && (!$("helpSheet") || $("helpSheet").hidden)) closeSheet(); });
        document.body.appendChild(sheet);
    }
    function openSheet(from) {
        if (!sheet) buildSheet();
        sheetFrom = from || document.activeElement;
        render();
        sheet.hidden = false;
        sheet.querySelector(".sheet-box").scrollTop = 0;
        sheet.querySelector(".sheet-close").focus();
    }
    function closeSheet() {
        if (!sheet || sheet.hidden) return;
        sheet.hidden = true;
        if (sheetFrom && sheetFrom.focus && document.contains(sheetFrom)) sheetFrom.focus();
    }
    function openStall(pid, from) { view = { tab: view.tab, place: null, stall: pid }; openSheet(from); }
    function openJournal(from, pid) {
        view = { tab: pid ? (region(pid) === "th" ? "th" : "world") : view.tab, place: pid || null, stall: null };
        openSheet(from);
    }
    function render() {
        if (!sheet) return;
        const h = sheet.querySelector("#svTitle"), body = sheet.querySelector(".sv-body");
        body.textContent = "";
        if (view.stall) { h.textContent = T("stallTitle", { place: pname(view.stall) }); renderStallView(body, view.stall); }
        else if (view.place) { h.textContent = T("journal"); renderCard(body, view.place); }
        else { h.textContent = T("journal"); renderJournal(body); }
        const help = btn("btn btn-small help-btn sv-help", t("helpBtn"), function () { openHelp(); });
        body.appendChild(help);
    }
    function backBtn(fn) { return btn("btn btn-small sv-back", "‹ " + T("back"), fn); }

    // ----- ร้าน -----
    function renderStallView(body, pid) {
        const c = ctx();
        if (view.fromCard) body.appendChild(backBtn(function () { view = { tab: view.tab, place: pid, stall: null }; render(); }));
        body.appendChild(el("p", "muted sv-sub", T("stallSub")));
        const list = el("div", "sv-items");
        const msg = el("p", "note sv-msg");
        msg.setAttribute("role", "status");
        BY_PLACE[pid].forEach(function (it) {
            const o = offer(it.id, S.sv, c);
            if (o.mode === "hidden") return;
            const row = el("div", "sv-item" + (it.premium ? " prem" : ""));
            row.dataset.id = it.id;
            const ico = el("span", "sv-ico", it.icon);
            ico.setAttribute("aria-hidden", "true");
            const info = el("div", "sv-info");
            const tt = itemText(it.id, L);
            info.appendChild(el("b", "", tt.name));
            info.appendChild(el("small", "sv-desc", tt.desc));
            if (it.premium) info.appendChild(el("small", "sv-prem-tag", o.mode === "label" ? T("premLabel") : T("premBadge")));
            const n = S.sv.owned[it.id] || 0;
            if (n) info.appendChild(el("small", "sv-owned", T("owned", { n: n })));
            const act = el("div", "sv-act");
            if (o.mode === "claim" || o.mode === "buy") {
                const label = o.mode === "claim" ? T("claim") : T(n ? "buyCopy" : "buy", { n: o.price });
                act.appendChild(btn("btn btn-small btn-primary sv-buy", label, function () {
                    const r = acquire(it.id, S.sv, ctx(), S.light);
                    if (!r.ok) { msg.textContent = r.reason === "light" ? T("noLight") : ""; msg.className = "note sv-msg warn"; return; }
                    if (r.cost) S.light -= r.cost;                       // กติกาเดียวกับร้านในเกม: หักแสงตรง ๆ
                    save();
                    if (typeof renderTop === "function") renderTop();
                    refreshCard();
                    render();
                    const m = sheet.querySelector(".sv-msg");
                    if (m) { m.textContent = T("bought", { name: tt.name }); m.className = "note sv-msg ok"; }
                }));
            }
            row.append(ico, info, act);
            list.appendChild(row);
        });
        body.appendChild(list);
        if (isPremiumPlan(c.plan) && !c.distress) body.appendChild(el("p", "note sv-prem-hint", T("premHint")));
        body.appendChild(msg);
        body.appendChild(btn("btn btn-small sv-to-journal", "📔 " + T("openJ"), function () { view = { tab: region(pid) === "th" ? "th" : "world", place: pid, stall: null }; render(); }));
    }

    // ----- สมุดเดินทาง -----
    function renderJournal(body) {
        body.appendChild(el("p", "muted sv-sub", T("journalSub")));
        const cn = counts(S.sv);
        const tabs = el("div", "cat-row sv-tabs");
        tabs.setAttribute("role", "tablist");
        [["th", T("tabTh") + " " + cn.th + "/" + cn.thTotal], ["world", T("tabWorld") + " " + cn.world + "/" + cn.worldTotal], ["shelf", T("tabShelf") + " " + cn.owned]].forEach(function (x) {
            const b = btn("sv-tab", x[1], function () { view.tab = x[0]; render(); const f = sheet.querySelector('.sv-tab[aria-selected="true"]'); if (f) f.focus(); });
            b.setAttribute("role", "tab");
            b.dataset.tab = x[0];
            b.setAttribute("aria-selected", String(view.tab === x[0]));
            tabs.appendChild(b);
        });
        body.appendChild(tabs);
        if (view.tab === "shelf") { renderShelf(body); return; }
        const grid = el("div", "sv-cards");
        const collected = Object.keys(S.sv.cards).filter(isRegionCard).reverse();
        collected.concat(PLACE_IDS).filter(function (p) { return (region(p) === "th") === (view.tab === "th"); }).forEach(function (pid) {
            const c = S.sv.cards[pid];
            const b = btn("sv-pc" + (c ? "" : " locked"));
            b.dataset.place = pid;
            b.appendChild(isRegionCard(pid) ? cardArt(pid) : stampEl(pid, true));
            b.appendChild(el("b", "", pname(pid)));
            b.appendChild(el("small", "", c ? (c.gift ? "🎁 " + T("fromFriend") : T("visited", { date: dateText(c.date) })) : T("notYet")));
            b.addEventListener("click", function () { view.place = pid; render(); });
            grid.appendChild(b);
        });
        body.appendChild(grid);
    }
    function renderCard(body, pid) {
        const c = S.sv.cards[pid];
        body.appendChild(backBtn(function () { view.place = null; render(); }));
        const pc = el("div", "sv-post" + (c ? "" : " locked"));
        pc.dataset.place = pid;
        const top = el("div", "sv-post-top");
        const tw = el("div");
        tw.appendChild(el("h3", "sv-post-name", pname(pid)));
        tw.appendChild(el("small", "sv-post-date", c ? (c.gift ? "🎁 " + T("fromFriend") : T("visited", { date: dateText(c.date) })) : T("notYet")));
        top.appendChild(tw);
        if (isRegionCard(pid)) pc.appendChild(cardArt(pid));
        else top.appendChild(stampEl(pid, false));
        pc.appendChild(top);
        const fact = placeFact(pid, L);
        if (fact) pc.appendChild(el("p", "sv-post-fact", fact));
        if (c) {
            const id = "svNote";
            const lab = el("label", "field-label", T("note"));
            lab.htmlFor = id;
            const inp = el("input", "field sv-note");
            inp.id = id;
            inp.maxLength = NOTE_MAX;
            inp.autocomplete = "off";
            inp.value = c.note || "";
            inp.placeholder = T("notePh");
            const msg = el("div", "note sv-note-msg");
            msg.setAttribute("role", "status");
            const sb = btn("btn btn-small btn-primary sv-note-save", T("save"), function () {
                const r = setNote(pid, inp.value, S.sv);
                save();
                inp.value = r.note;
                msg.textContent = T("saved");
                msg.className = "note sv-note-msg ok";
                if (r.flag) {
                    try { HikariSafety.markRisk(USER_KEY, "game"); } catch (e) { /* */ }
                    const card = r.flag === "risk" ? riskBox(t("riskCare"))
                        : hkAbuseCard({ className: "risk-box", btnClass: "btn btn-small", intlClass: "btn btn-small risk-intl", onTell: function () { closeSheet(); openTalk(); } });
                    card.querySelectorAll("button").forEach(function (b) { b.addEventListener("click", function () { closeSheet(); }); });
                    msg.appendChild(card);
                }
            });
            const row = el("div", "sv-note-row");
            row.append(inp, sb);
            pc.append(lab, row, el("p", "note", T("notePrivate")), msg);
        }
        body.appendChild(pc);
        if (isRegionCard(pid)) return;
        // ของที่ระลึกของที่นี่ที่มีอยู่
        const mine = BY_PLACE[pid].filter(function (it) { return S.sv.owned[it.id] > 0; });
        if (mine.length) {
            const r = el("div", "sv-mine");
            mine.forEach(function (it) { const s = el("span", "", it.icon + " " + iname(it.id) + " ×" + S.sv.owned[it.id]); r.appendChild(s); });
            body.appendChild(r);
        }
        const acts = el("div", "item-actions");
        if (mapReady()) acts.appendChild(btn("btn sv-map", "🗺️ " + T("seeMap"), function () { closeSheet(); try { GL.HikariMap.open(pid); } catch (e) { /* */ } }));
        if (c && !c.gift) acts.appendChild(btn("btn sv-open-stall", "🎁 " + T("stall"), function () { view = { tab: view.tab, place: null, stall: pid, fromCard: true }; render(); }));
        if (acts.children.length) body.appendChild(acts);
    }
    function renderShelf(body) {
        const ids = ITEMS.filter(function (it) { return S.sv.owned[it.id] > 0; });
        if (!ids.length) { body.appendChild(el("p", "muted sv-empty", T("shelfEmpty"))); return; }
        const msg = el("p", "note sv-msg");
        msg.setAttribute("role", "status");
        const list = el("div", "sv-items");
        ids.forEach(function (it) {
            const row = el("div", "sv-item shelf");
            row.dataset.id = it.id;
            const ico = el("span", "sv-ico", it.icon);
            ico.setAttribute("aria-hidden", "true");
            const info = el("div", "sv-info");
            info.appendChild(el("b", "", iname(it.id)));
            info.appendChild(el("small", "sv-desc", pname(it.place) + " · " + T("owned", { n: S.sv.owned[it.id] })));
            if (S.sv.shown.indexOf(it.id) >= 0) info.appendChild(el("small", "sv-owned", "🌷 " + T("inGarden")));
            const act = el("div", "sv-act");
            const on = S.sv.shown.indexOf(it.id) >= 0;
            const sb = btn("btn btn-small sv-show", on ? T("unshow") : T("show"), function () {
                const r = toggleShow(it.id, S.sv);
                if (r === "full") { msg.textContent = T("showFull"); msg.className = "note sv-msg warn"; return; }
                save();
                renderGarden();
                render();
            });
            sb.setAttribute("aria-pressed", String(on));
            act.appendChild(sb);
            if (friendsReady()) act.appendChild(btn("btn btn-small btn-primary sv-gift", "💌 " + T("gift"), function () { giftItem(it.id); }));
            row.append(ico, info, act);
            list.appendChild(row);
        });
        body.append(list, msg);
    }
    // ----- ส่งให้เพื่อน: ใช้ตัวเขียนของขวัญของ game-friends.js (สติกเกอร์ + ข้อความ) แล้วตัดของ 1 ชิ้นเมื่อแชร์ -----
    function giftItem(id) {
        if (!friendsReady()) return;
        closeSheet();
        HikariFriends.giftSouvenir(id, {
            label: (item(id).icon + " " + iname(id) + " · " + pname(item(id).place)),
            canSend: function () { return S.sv.owned[id] > 0 ? "" : T("giftNone"); },
            onSent: function (gift) {
                if (gift && consume(id, gift.i, S.sv)) { save(); renderGarden(); refreshCard(); toast(T("giftSent", { name: iname(id) })); }
            }
        });
    }
    // เรียกจาก game-friends.js
    function shareText(id) { const it = item(id); return it ? T("giftText", { name: iname(id), place: pname(it.place) }) : ""; }
    function onGiftReceived(id) {
        if (!receive(id, S.sv)) return false;
        save();
        refreshCard();
        setTimeout(function () { toast(T("gotGift", { name: iname(id) })); }, 4000);
        return true;
    }
    function giftLine(id) { const it = item(id); return it ? it.icon + " " + iname(id) + " · " + pname(it.place) : ""; }

    // ---------- การ์ดในแท็บฉัน ----------
    let cardCount = null;
    (function injectCard() {
        const anchor = $("stampBox") ? $("stampBox").closest(".card") : null;
        const parent = anchor ? anchor.parentNode : $("screen-me");
        if (!parent) return;
        const c = el("div", "card sv-card");
        c.id = "svCard";
        const head = el("div", "sv-card-head");
        head.appendChild(el("span", "sv-card-ico", "📔"));
        const tw = el("div");
        tw.appendChild(el("h2", "h-card", T("journal")));
        cardCount = el("p", "muted sv-card-count");
        tw.appendChild(cardCount);
        head.appendChild(tw);
        const b = btn("btn btn-primary btn-wide sv-open", T("openJ"), function () { openJournal(b); });
        c.append(head, el("p", "muted", T("journalSub")), b);
        if (anchor) parent.insertBefore(c, anchor.nextSibling); else parent.appendChild(c);
        refreshCard();
    })();
    function refreshCard() {
        if (!cardCount) return;
        const cn = counts(S.sv);
        cardCount.textContent = T("tabTh") + " " + cn.th + "/" + cn.thTotal + " · " + T("tabWorld") + " " + cn.world + "/" + cn.worldTotal + " · " + T("souvenirs", { n: cn.owned });
    }
    // หน้าแรก: ถ้าเปิดเกมตอนอยู่ที่เที่ยวแล้ว ให้ตรวจตอนนี้เลย
    try { if (onHome() && $("stage").dataset.place) afterRender(); } catch (e) { /* */ }

    return {
        core: Core, has: has, openJournal: openJournal, openStall: openStall, arrive: arrive,
        shareText: shareText, onGiftReceived: onGiftReceived, giftLine: giftLine, here: function () { return here; }
    };
})();
if (typeof module !== "undefined" && module.exports) module.exports = HikariSouvenirs;
