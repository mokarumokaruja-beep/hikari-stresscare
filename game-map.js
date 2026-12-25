// =====================================================================
// Hikari สวนแสง - game-map.js (v31 map) แผนที่โลก + เดินเล่นตามเส้นทาง + เดินจริง (เลือกเปิดเอง)
// - แผนที่: OpenStreetMap ผ่าน OpenFreeMap (ฟรี ไม่ต้องใช้คีย์) วาดด้วย MapLibre GL JS (โหลดเมื่อเปิดแผนที่เท่านั้น)
// - MapProvider: "osm" (ใช้งานจริง) · "google" (โครงไว้เท่านั้น ดู docs/MAPS.md) · ถ้าโหลดแผนที่ไม่ได้ ใช้ภาพเส้นทาง (SVG) แทน
// - ข้อมูลสถานที่: window.HIKARI_PLACES (game-places.js)
// - ใช้จาก game.js: S, save, t, L, img, $, toast, addLight, newDayCheck, petName, WORLDS, TRIP_STOPS, goPlace, closeMap, openHelp
// - เซฟ: S.mapStamps = { id: true } · S.stamps[id] (10 ที่ใน TRIP_STOPS) · S.realWalkM = ระยะเดินจริงรวม (เมตร) เท่านั้น
//   ไม่เก็บพิกัด/ตำแหน่งของผู้เล่นเลย · S.today.mapLight = ได้แสงจากการเดินครบวันนี้แล้ว (รีเซ็ตทุกวันพร้อม S.today)
// - เดินครบ: window.dispatchEvent(new CustomEvent("hikari:place-arrived", { detail: { id, mode: "walk"|"real", first } }))
// =====================================================================
var HikariMap = (function () {
    "use strict";
    // ---------- ตั้งค่า ----------
    const ML_VER = "5.24.2";                       // ล็อกเวอร์ชัน (เปลี่ยนเวอร์ชัน = ต้องเปลี่ยน SRI ด้วย)
    const ML_SRI = {
        js: "sha384-X6kbdejl82fAIaiA17OIV7LfhWyT6rQvwuUjE6h1+vcrMM+DMjVkzy6lgHDrNksF",
        css: "sha384-uTttxo/aOKbdE5RlD/SPzSDoDmNvGlUYPjONi2MN/b7c9HPSvW07OIuyP7uL6jxK"
    };
    const ML_CDN = ["https://cdn.jsdelivr.net/npm/maplibre-gl@" + ML_VER + "/dist/", "https://unpkg.com/maplibre-gl@" + ML_VER + "/dist/"];
    const OSM_STYLE = "https://tiles.openfreemap.org/styles/liberty";
    const LOAD_TIMEOUT = 15000;
    const PROVIDER = (typeof MAP_PROVIDER !== "undefined" && MAP_PROVIDER) ? String(MAP_PROVIDER) : "osm";
    const PLACES = Array.isArray(window.HIKARI_PLACES) ? window.HIKARI_PLACES : [];
    const BOUNDS = { th: [[97.3, 5.6], [105.7, 20.5]], world: [[-125, -46], [175, 62]] };
    const REAL_MIN = 300, REAL_MAX = 1000;        // ระยะเดินจริง (เมตร) = ความยาวเส้นทาง บีบให้อยู่ในช่วงนี้
    const GPS_MAX_ACC = 50;                        // ไม่ใช้ตำแหน่งที่คลาดเคลื่อนเกิน 50 ม.
    const CAR_SPEED = 15 / 3.6;                    // เร็วกว่า 15 กม./ชม. = น่าจะอยู่บนรถ หยุดนับ
    const GAP_OK = 90;                             // สัญญาณหายไม่เกิน 90 วินาที = นับต่อได้
    const reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const lang = typeof L !== "undefined" ? L : "th";

    // ---------- ข้อความ 10 ภาษา ----------
    const TX = {
        th: { title: "แผนที่โลก", sub: "เดินเล่นเบา ๆ ตามสถานที่จริง 40 แห่ง", th: "ประเทศไทย", world: "รอบโลก", list: "รายการ", map: "แผนที่", stamps: "แสตมป์ {n}/{all}", help: "ขอความช่วยเหลือ", loading: "กำลังเปิดแผนที่…", pinHint: "แตะหมุดเพื่อดูสถานที่ ค่อย ๆ เลือกได้เลย", visited: "เคยมาแล้ว", notYet: "ยังไม่ได้มา", walkInfo: "เส้นทาง {km} กม. · เดินจริงราว {min} นาที", routeNote: "เส้นทางนี้ทำไว้สำหรับเกม ไม่ใช่สำหรับนำทางจริง", go: "ไปเที่ยว", walk: "เดินเล่น", enter: "เข้าไปในฉาก", back: "กลับ", speed: "จังหวะเดิน", slow: "ช้า ๆ", normal: "ปกติ", faster: "เร็วขึ้นหน่อย", sec: "{n} วิ", walking: "{pet} กำลังเดินเล่นไปด้วยกัน…", stop: "หยุด", spotTitle: "จุดแวะพัก", cont: "เดินต่อ", skipAll: "ข้ามจุดแวะที่เหลือ", p_look1: "ลองมองรอบตัวคุณตอนนี้ หาของสีเขียว 3 อย่าง ไม่ต้องรีบ", p_look2: "สังเกตแสงรอบตัวสักครู่ ตรงไหนสว่าง ตรงไหนมีเงานุ่ม ๆ", p_exhale1: "หายใจเข้าตามปกติ แล้วหายใจออกช้า ๆ ให้ยาวกว่าเดิมนิดหนึ่ง สัก 2 รอบ", p_exhale2: "ปล่อยไหล่ลงเบา ๆ แล้วหายใจออกยาว ๆ หนึ่งครั้ง", p_savor1: "นึกถึงเรื่องเล็ก ๆ ที่ดีในวันนี้หนึ่งเรื่อง แล้วอยู่กับความรู้สึกนั้นสักครู่", p_savor2: "ถ้าได้ยืนอยู่ตรงนี้จริง ๆ คุณอยากได้ยินเสียงอะไร ลองนึกภาพช้า ๆ", done: "ถึงแล้ว! ได้แสตมป์ {place}", doneAgain: "เดินครบอีกรอบที่ {place} ขอบคุณที่พาตัวเองมาพักนะ", gain: "+{n} แสง", stopped: "พักไว้ตรงนี้ก่อนก็ได้ ไว้ค่อยมาเดินต่อนะ", real: "เดินจริง (เลือกเปิดเอง)", realTitle: "เดินจริงไปกับ {pet}", r1: "ใช้ GPS เฉพาะตอนเปิดหน้านี้ค้างไว้เท่านั้น", r2: "ตำแหน่งของคุณไม่ออกจากเครื่องและไม่ถูกบันทึก เก็บแค่ระยะทางรวม", r3: "เงยหน้ามองทางไว้เสมอ ดูจอแค่บางครั้งก็พอ", r4: "ห้ามใช้ตอนขับรถหรือขี่รถ", r5: "อยากดูจอเมื่อไหร่ ให้หยุดยืนในที่ปลอดภัย ห่างจากถนน", realNeed: "เดินจริงราว {m} เมตร {pet} จะเดินตามเส้นทางในแผนที่ไปพร้อมคุณ", keepOn: "ให้หน้าจอเปิดค้างไว้ระหว่างเดิน", realStart: "เริ่มเดินจริง", notNow: "ไว้ก่อน", realWalked: "เดินแล้ว {m} / {need} เมตร", gpsWait: "กำลังหาสัญญาณ GPS… ลองยืนในที่โล่งสักครู่", gpsWeak: "สัญญาณยังไม่ชัด รออีกนิดนะ", tooFast: "ดูเหมือนกำลังเดินทางด้วยรถ ขอหยุดนับไว้ก่อนนะ เดินเท้าเมื่อไหร่ค่อยนับต่อ", resumed: "กลับมาแล้ว นับต่อจากระยะเดิมนะ", noGps: "เครื่องนี้ใช้ GPS ไม่ได้ ไม่เป็นไรนะ เดินเล่นในเกมแทนกัน", denied: "ไม่ได้เปิดสิทธิ์ตำแหน่ง ไม่เป็นไรเลย เดินเล่นในเกมแทนกันนะ", gameInstead: "เดินในเกมแทน", realPraise: "เดินไป {m} เมตร ดีมากเลย ทุกก้าวมีความหมาย", realThanks: "ขอบคุณที่ลองออกมาเดินนะ พักก่อนก็ได้", realTotal: "เดินจริงรวม {m} เมตร", fallback: "ตอนนี้เปิดแผนที่ไม่ได้ ไม่เป็นไรนะ เลือกที่เที่ยวจากรายการด้านล่างได้เลย ยังเดินเล่นได้ตามปกติ", illustrated: "ไปแผนที่ภาพวาด", routeView: "ภาพเส้นทาง" },
        en: { title: "World map", sub: "Gentle walks at 40 real places", th: "Thailand", world: "World", list: "List", map: "Map", stamps: "Stamps {n}/{all}", help: "Get help", loading: "Opening the map…", pinHint: "Tap a pin to see a place. Take your time.", visited: "Visited", notYet: "Not yet visited", walkInfo: "Route {km} km · about {min} min on foot", routeNote: "This route is for the game, not for real navigation.", go: "Go there", walk: "Take a walk", enter: "Step into the scene", back: "Back", speed: "Pace", slow: "Slow", normal: "Normal", faster: "A bit faster", sec: "{n} s", walking: "Walking together with {pet}…", stop: "Stop", spotTitle: "A calm spot", cont: "Keep walking", skipAll: "Skip the other stops", p_look1: "Look around you right now. Find 3 green things, no rush.", p_look2: "Notice the light around you. Where is it bright? Where are the soft shadows?", p_exhale1: "Breathe in normally, then breathe out slowly, a little longer than usual. Twice.", p_exhale2: "Let your shoulders drop, and take one long, slow breath out.", p_savor1: "Think of one small good thing from today, and stay with that feeling for a moment.", p_savor2: "If you were really standing here, what would you like to hear? Imagine it slowly.", done: "You made it! Stamp from {place}", doneAgain: "Another walk at {place}. Thank you for giving yourself a break.", gain: "+{n} light", stopped: "It's fine to rest here. You can walk again any time.", real: "Real walk (opt-in)", realTitle: "A real walk with {pet}", r1: "GPS is used only while this page stays open.", r2: "Your location never leaves your device and is not saved. Only the total distance is kept.", r3: "Keep your eyes on the path. A glance at the screen now and then is enough.", r4: "Don't use this while driving or riding.", r5: "When you want to look at the screen, stop somewhere safe, away from the road.", realNeed: "Walk about {m} m. {pet} follows the route on the map with you.", keepOn: "Keep the screen on while walking", realStart: "Start real walk", notNow: "Not now", realWalked: "{m} / {need} m walked", gpsWait: "Looking for GPS… try standing in an open spot for a moment.", gpsWeak: "The signal isn't clear yet. Just a moment.", tooFast: "Looks like you're in a vehicle, so counting is paused. It resumes when you walk.", resumed: "Welcome back. Counting continues from where you were.", noGps: "GPS isn't available on this device. That's okay, let's walk in the game instead.", denied: "Location wasn't allowed. That's totally fine, let's walk in the game instead.", gameInstead: "Walk in the game instead", realPraise: "You walked {m} m. Lovely, every step counts.", realThanks: "Thanks for heading out for a walk. Resting is fine too.", realTotal: "Real walking total: {m} m", fallback: "The map can't open right now. That's okay. Pick a place from the list below; walks still work.", illustrated: "Open the illustrated map", routeView: "Route sketch" },
        zh: { title: "世界地图", sub: "在40个真实地点轻松散步", th: "泰国", world: "世界", list: "列表", map: "地图", stamps: "印章 {n}/{all}", help: "寻求帮助", loading: "正在打开地图…", pinHint: "点一下图钉看看地点，慢慢选。", visited: "去过了", notYet: "还没去过", walkInfo: "路线 {km} 公里 · 步行约 {min} 分钟", routeNote: "这条路线只用于游戏，不能用于实际导航。", go: "去这里", walk: "散散步", enter: "走进场景", back: "返回", speed: "步调", slow: "慢慢走", normal: "普通", faster: "快一点", sec: "{n} 秒", walking: "和{pet}一起散步中…", stop: "停止", spotTitle: "安静的小站", cont: "继续走", skipAll: "跳过其余小站", p_look1: "现在看看你周围，找出3样绿色的东西，不用急。", p_look2: "留意一下周围的光：哪里亮？哪里有柔和的影子？", p_exhale1: "正常吸气，然后慢慢呼气，比平时稍长一点。做两次。", p_exhale2: "放松肩膀，慢慢地长长呼一口气。", p_savor1: "想一件今天的小小好事，和那份感觉待一会儿。", p_savor2: "如果你真的站在这里，你想听到什么声音？慢慢想象一下。", done: "到啦！获得{place}的印章", doneAgain: "又在{place}走完一圈。谢谢你让自己休息一下。", gain: "+{n} 光", stopped: "在这里休息也没关系，随时可以再来走。", real: "真实散步（自行开启）", realTitle: "和{pet}一起真实散步", r1: "只有在此页面保持打开时才使用GPS。", r2: "你的位置不会离开设备，也不会被保存，只保留总距离。", r3: "眼睛看着路，偶尔看一下屏幕就好。", r4: "开车或骑车时请勿使用。", r5: "想看屏幕时，请停在远离马路的安全地方。", realNeed: "实际走大约{m}米，{pet}会在地图上沿路线陪你走。", keepOn: "散步时保持屏幕常亮", realStart: "开始真实散步", notNow: "以后再说", realWalked: "已走 {m} / {need} 米", gpsWait: "正在寻找GPS信号…试着在空旷的地方站一会儿。", gpsWeak: "信号还不够清楚，稍等一下。", tooFast: "看起来你在交通工具上，先暂停计数，步行时会继续。", resumed: "欢迎回来，从之前的距离继续计算。", noGps: "这台设备无法使用GPS。没关系，我们在游戏里散步吧。", denied: "没有允许使用位置。完全没关系，我们在游戏里散步吧。", gameInstead: "改在游戏里散步", realPraise: "你走了{m}米，真好，每一步都算数。", realThanks: "谢谢你出门走走，休息一下也很好。", realTotal: "真实步行合计：{m} 米", fallback: "地图现在打不开，没关系。可以从下面的列表选地点，散步照常可以进行。", illustrated: "打开插画地图", routeView: "路线示意" },
        hi: { title: "विश्व मानचित्र", sub: "40 असली जगहों पर हल्की सैर", th: "थाईलैंड", world: "दुनिया", list: "सूची", map: "मानचित्र", stamps: "स्टैम्प {n}/{all}", help: "मदद लें", loading: "मानचित्र खुल रहा है…", pinHint: "कोई जगह देखने के लिए पिन पर टैप करें। आराम से चुनें।", visited: "जा चुके हैं", notYet: "अभी नहीं गए", walkInfo: "रास्ता {km} किमी · पैदल लगभग {min} मिनट", routeNote: "यह रास्ता खेल के लिए है, असली नेविगेशन के लिए नहीं।", go: "वहाँ चलें", walk: "सैर करें", enter: "दृश्य में जाएँ", back: "वापस", speed: "चाल", slow: "धीरे", normal: "सामान्य", faster: "थोड़ा तेज़", sec: "{n} सेकंड", walking: "{pet} के साथ सैर हो रही है…", stop: "रुकें", spotTitle: "शांत पड़ाव", cont: "चलते रहें", skipAll: "बाकी पड़ाव छोड़ें", p_look1: "अभी अपने आसपास देखें। 3 हरी चीज़ें खोजें, कोई जल्दी नहीं।", p_look2: "आसपास की रोशनी पर ध्यान दें। कहाँ उजाला है? कहाँ हल्की छाया है?", p_exhale1: "सामान्य साँस लें, फिर धीरे-धीरे थोड़ा लंबा साँस छोड़ें। दो बार।", p_exhale2: "कंधे ढीले छोड़ें और एक लंबी, धीमी साँस बाहर छोड़ें।", p_savor1: "आज की एक छोटी अच्छी बात सोचें और उस एहसास के साथ थोड़ी देर रहें।", p_savor2: "अगर आप सच में यहाँ खड़े होते, तो क्या सुनना चाहते? धीरे से कल्पना करें।", done: "पहुँच गए! {place} का स्टैम्प मिला", doneAgain: "{place} में एक और सैर पूरी। खुद को आराम देने के लिए धन्यवाद।", gain: "+{n} रोशनी", stopped: "यहाँ आराम करना ठीक है। कभी भी फिर से चल सकते हैं।", real: "असली सैर (अपनी मर्ज़ी से)", realTitle: "{pet} के साथ असली सैर", r1: "GPS सिर्फ़ तब इस्तेमाल होता है जब यह पेज खुला रहता है।", r2: "आपकी लोकेशन डिवाइस से बाहर नहीं जाती और सेव नहीं होती। सिर्फ़ कुल दूरी रखी जाती है।", r3: "नज़र रास्ते पर रखें। स्क्रीन पर कभी-कभी देख लेना काफ़ी है।", r4: "गाड़ी चलाते या सवारी करते समय इसका इस्तेमाल न करें।", r5: "स्क्रीन देखनी हो तो सड़क से दूर किसी सुरक्षित जगह रुकें।", realNeed: "लगभग {m} मीटर चलें। {pet} मानचित्र पर रास्ते पर आपके साथ चलेगा।", keepOn: "सैर के दौरान स्क्रीन चालू रखें", realStart: "असली सैर शुरू करें", notNow: "अभी नहीं", realWalked: "{m} / {need} मीटर चले", gpsWait: "GPS खोजा जा रहा है… थोड़ी देर खुली जगह में खड़े रहें।", gpsWeak: "सिग्नल अभी साफ़ नहीं है। बस एक पल।", tooFast: "लगता है आप किसी वाहन में हैं, इसलिए गिनती रुकी है। पैदल चलने पर फिर शुरू होगी।", resumed: "वापसी पर स्वागत है। गिनती वहीं से जारी है।", noGps: "इस डिवाइस पर GPS उपलब्ध नहीं है। कोई बात नहीं, खेल में सैर करते हैं।", denied: "लोकेशन की अनुमति नहीं मिली। बिल्कुल ठीक है, खेल में सैर करते हैं।", gameInstead: "खेल में सैर करें", realPraise: "आप {m} मीटर चले। बहुत बढ़िया, हर कदम मायने रखता है।", realThanks: "सैर के लिए निकलने का धन्यवाद। आराम करना भी ठीक है।", realTotal: "असली सैर कुल: {m} मीटर", fallback: "अभी मानचित्र नहीं खुल पा रहा। कोई बात नहीं। नीचे की सूची से जगह चुनें; सैर अब भी हो सकती है।", illustrated: "चित्रों वाला मानचित्र खोलें", routeView: "रास्ते का चित्र" },
        es: { title: "Mapa del mundo", sub: "Paseos tranquilos por 40 lugares reales", th: "Tailandia", world: "Mundo", list: "Lista", map: "Mapa", stamps: "Sellos {n}/{all}", help: "Pedir ayuda", loading: "Abriendo el mapa…", pinHint: "Toca un pin para ver un lugar. Sin prisa.", visited: "Visitado", notYet: "Aún no visitado", walkInfo: "Ruta de {km} km · unos {min} min a pie", routeNote: "Esta ruta es para el juego, no para orientarse de verdad.", go: "Ir allí", walk: "Dar un paseo", enter: "Entrar en la escena", back: "Volver", speed: "Ritmo", slow: "Lento", normal: "Normal", faster: "Un poco más rápido", sec: "{n} s", walking: "Paseando junto a {pet}…", stop: "Parar", spotTitle: "Un rincón tranquilo", cont: "Seguir caminando", skipAll: "Saltar las demás paradas", p_look1: "Mira a tu alrededor ahora. Encuentra 3 cosas verdes, sin prisa.", p_look2: "Fíjate en la luz a tu alrededor. ¿Dónde brilla? ¿Dónde hay sombras suaves?", p_exhale1: "Inhala con normalidad y exhala despacio, un poco más largo de lo habitual. Dos veces.", p_exhale2: "Deja caer los hombros y suelta el aire una vez, largo y lento.", p_savor1: "Piensa en algo pequeño y bueno de hoy, y quédate un momento con esa sensación.", p_savor2: "Si de verdad estuvieras aquí, ¿qué te gustaría escuchar? Imagínalo despacio.", done: "¡Llegaste! Sello de {place}", doneAgain: "Otro paseo en {place}. Gracias por darte un descanso.", gain: "+{n} luz", stopped: "Está bien descansar aquí. Puedes volver a caminar cuando quieras.", real: "Paseo real (opcional)", realTitle: "Un paseo real con {pet}", r1: "El GPS solo se usa mientras esta página esté abierta.", r2: "Tu ubicación nunca sale del dispositivo ni se guarda. Solo se guarda la distancia total.", r3: "Mira el camino. Basta con echar un vistazo a la pantalla de vez en cuando.", r4: "No lo uses mientras conduces o vas en un vehículo.", r5: "Si quieres mirar la pantalla, detente en un lugar seguro, lejos de la calle.", realNeed: "Camina unos {m} m. {pet} sigue la ruta del mapa contigo.", keepOn: "Mantener la pantalla encendida al caminar", realStart: "Empezar paseo real", notNow: "Ahora no", realWalked: "{m} / {need} m caminados", gpsWait: "Buscando GPS… prueba a quedarte un momento en un lugar abierto.", gpsWeak: "La señal aún no es clara. Un momento.", tooFast: "Parece que vas en un vehículo; el conteo está en pausa. Sigue cuando camines.", resumed: "Bienvenido de nuevo. El conteo sigue donde lo dejaste.", noGps: "Este dispositivo no tiene GPS. No pasa nada, paseemos en el juego.", denied: "No se permitió la ubicación. Está bien, paseemos en el juego.", gameInstead: "Pasear en el juego", realPraise: "Caminaste {m} m. Muy bien, cada paso cuenta.", realThanks: "Gracias por salir a caminar. Descansar también está bien.", realTotal: "Total caminado de verdad: {m} m", fallback: "El mapa no se puede abrir ahora. No pasa nada. Elige un lugar de la lista; los paseos siguen funcionando.", illustrated: "Abrir el mapa ilustrado", routeView: "Esquema de la ruta" },
        fr: { title: "Carte du monde", sub: "Balades douces dans 40 lieux réels", th: "Thaïlande", world: "Monde", list: "Liste", map: "Carte", stamps: "Tampons {n}/{all}", help: "Demander de l'aide", loading: "Ouverture de la carte…", pinHint: "Touche une épingle pour voir un lieu. Prends ton temps.", visited: "Déjà visité", notYet: "Pas encore visité", walkInfo: "Parcours de {km} km · environ {min} min à pied", routeNote: "Ce parcours est fait pour le jeu, pas pour se repérer en vrai.", go: "Y aller", walk: "Se promener", enter: "Entrer dans la scène", back: "Retour", speed: "Allure", slow: "Lente", normal: "Normale", faster: "Un peu plus vite", sec: "{n} s", walking: "Balade avec {pet}…", stop: "Arrêter", spotTitle: "Un coin calme", cont: "Continuer", skipAll: "Passer les autres pauses", p_look1: "Regarde autour de toi maintenant. Trouve 3 choses vertes, sans te presser.", p_look2: "Observe la lumière autour de toi. Où est-elle vive ? Où sont les ombres douces ?", p_exhale1: "Inspire normalement, puis expire lentement, un peu plus longtemps que d'habitude. Deux fois.", p_exhale2: "Laisse tomber les épaules et expire une fois, longuement.", p_savor1: "Pense à une petite chose agréable d'aujourd'hui et reste un moment avec ce ressenti.", p_savor2: "Si tu étais vraiment ici, qu'aimerais-tu entendre ? Imagine-le doucement.", done: "Tu y es ! Tampon de {place}", doneAgain: "Encore une balade à {place}. Merci de t'accorder une pause.", gain: "+{n} lumière", stopped: "Tu peux te reposer ici. Tu pourras reprendre quand tu veux.", real: "Vraie balade (au choix)", realTitle: "Une vraie balade avec {pet}", r1: "Le GPS n'est utilisé que pendant que cette page reste ouverte.", r2: "Ta position ne quitte jamais ton appareil et n'est pas enregistrée. Seule la distance totale est gardée.", r3: "Garde les yeux sur le chemin. Un coup d'œil à l'écran de temps en temps suffit.", r4: "Ne pas utiliser en conduisant ou en roulant.", r5: "Pour regarder l'écran, arrête-toi dans un endroit sûr, loin de la route.", realNeed: "Marche environ {m} m. {pet} suit le parcours sur la carte avec toi.", keepOn: "Garder l'écran allumé pendant la balade", realStart: "Commencer la vraie balade", notNow: "Pas maintenant", realWalked: "{m} / {need} m parcourus", gpsWait: "Recherche du GPS… reste un instant dans un endroit dégagé.", gpsWeak: "Le signal n'est pas encore net. Un instant.", tooFast: "On dirait que tu es dans un véhicule : le comptage est en pause. Il reprend quand tu marches.", resumed: "Re-bonjour. Le comptage reprend là où tu en étais.", noGps: "Le GPS n'est pas disponible sur cet appareil. Pas grave, promenons-nous dans le jeu.", denied: "La position n'a pas été autorisée. Aucun souci, promenons-nous dans le jeu.", gameInstead: "Se promener dans le jeu", realPraise: "Tu as marché {m} m. Bravo, chaque pas compte.", realThanks: "Merci d'être sorti marcher. Se reposer, c'est bien aussi.", realTotal: "Total de vraie marche : {m} m", fallback: "La carte ne peut pas s'ouvrir pour l'instant. Ce n'est pas grave. Choisis un lieu dans la liste ; les balades fonctionnent toujours.", illustrated: "Ouvrir la carte illustrée", routeView: "Croquis du parcours" },
        ar: { title: "خريطة العالم", sub: "نزهات هادئة في 40 مكانًا حقيقيًا", th: "تايلاند", world: "العالم", list: "قائمة", map: "خريطة", stamps: "الأختام {n}/{all}", help: "اطلب المساعدة", loading: "جارٍ فتح الخريطة…", pinHint: "انقر على دبوس لرؤية مكان. خذ وقتك.", visited: "تمت زيارته", notYet: "لم تتم زيارته بعد", walkInfo: "المسار {km} كم · نحو {min} دقيقة سيرًا", routeNote: "هذا المسار للعبة فقط، وليس للملاحة الحقيقية.", go: "اذهب إلى هناك", walk: "تنزّه", enter: "ادخل المشهد", back: "رجوع", speed: "الإيقاع", slow: "بطيء", normal: "عادي", faster: "أسرع قليلًا", sec: "{n} ث", walking: "تتنزّه مع {pet}…", stop: "توقف", spotTitle: "محطة هادئة", cont: "تابع المشي", skipAll: "تخطَّ المحطات الباقية", p_look1: "انظر حولك الآن. ابحث عن 3 أشياء خضراء، دون عجلة.", p_look2: "لاحظ الضوء من حولك. أين يسطع؟ وأين الظلال الناعمة؟", p_exhale1: "خذ شهيقًا عاديًا، ثم ازفر ببطء أطول قليلًا من المعتاد. مرتين.", p_exhale2: "أرخِ كتفيك، وازفر زفيرًا طويلًا بطيئًا مرة واحدة.", p_savor1: "فكّر في شيء صغير جميل حدث اليوم، وابقَ مع هذا الشعور لحظة.", p_savor2: "لو كنت تقف هنا حقًا، ماذا تحب أن تسمع؟ تخيّله ببطء.", done: "وصلت! ختم {place}", doneAgain: "نزهة أخرى في {place}. شكرًا لأنك منحت نفسك استراحة.", gain: "+{n} نور", stopped: "لا بأس أن ترتاح هنا. يمكنك المشي مجددًا في أي وقت.", real: "مشي حقيقي (اختياري)", realTitle: "مشي حقيقي مع {pet}", r1: "يُستخدم GPS فقط ما دامت هذه الصفحة مفتوحة.", r2: "موقعك لا يغادر جهازك ولا يُحفظ. تُحفظ المسافة الإجمالية فقط.", r3: "أبقِ عينيك على الطريق. تكفي نظرة إلى الشاشة بين حين وآخر.", r4: "لا تستخدمه أثناء القيادة أو الركوب.", r5: "إذا أردت النظر إلى الشاشة، فتوقف في مكان آمن بعيدًا عن الطريق.", realNeed: "امشِ نحو {m} م. يرافقك {pet} على مسار الخريطة.", keepOn: "إبقاء الشاشة مضاءة أثناء المشي", realStart: "ابدأ المشي الحقيقي", notNow: "ليس الآن", realWalked: "{m} / {need} م", gpsWait: "جارٍ البحث عن GPS… جرّب الوقوف في مكان مفتوح قليلًا.", gpsWeak: "الإشارة ليست واضحة بعد. لحظة من فضلك.", tooFast: "يبدو أنك في مركبة، لذا توقف العدّ مؤقتًا. يستأنف عندما تمشي.", resumed: "أهلًا بعودتك. يستمر العدّ من حيث توقفت.", noGps: "GPS غير متاح على هذا الجهاز. لا بأس، لنتنزّه داخل اللعبة.", denied: "لم يُسمح بالموقع. لا بأس أبدًا، لنتنزّه داخل اللعبة.", gameInstead: "تنزّه داخل اللعبة", realPraise: "مشيت {m} م. رائع، كل خطوة لها قيمة.", realThanks: "شكرًا لأنك خرجت للمشي. الراحة جيدة أيضًا.", realTotal: "مجموع المشي الحقيقي: {m} م", fallback: "تعذّر فتح الخريطة الآن. لا بأس. اختر مكانًا من القائمة أدناه؛ والنزهات ما زالت تعمل.", illustrated: "افتح الخريطة المرسومة", routeView: "رسم المسار" },
        pt: { title: "Mapa do mundo", sub: "Passeios tranquilos em 40 lugares reais", th: "Tailândia", world: "Mundo", list: "Lista", map: "Mapa", stamps: "Selos {n}/{all}", help: "Pedir ajuda", loading: "Abrindo o mapa…", pinHint: "Toque num alfinete para ver um lugar. Sem pressa.", visited: "Visitado", notYet: "Ainda não visitado", walkInfo: "Rota de {km} km · cerca de {min} min a pé", routeNote: "Esta rota é para o jogo, não para navegação real.", go: "Ir até lá", walk: "Passear", enter: "Entrar na cena", back: "Voltar", speed: "Ritmo", slow: "Devagar", normal: "Normal", faster: "Um pouco mais rápido", sec: "{n} s", walking: "Passeando junto com {pet}…", stop: "Parar", spotTitle: "Um cantinho calmo", cont: "Continuar", skipAll: "Pular as outras paradas", p_look1: "Olhe ao seu redor agora. Encontre 3 coisas verdes, sem pressa.", p_look2: "Repare na luz ao seu redor. Onde está clara? Onde há sombras suaves?", p_exhale1: "Inspire normalmente e expire devagar, um pouco mais longo que o normal. Duas vezes.", p_exhale2: "Solte os ombros e expire uma vez, longa e lentamente.", p_savor1: "Pense em uma coisa boa e pequena de hoje e fique um momento com essa sensação.", p_savor2: "Se você estivesse mesmo aqui, o que gostaria de ouvir? Imagine com calma.", done: "Chegou! Selo de {place}", doneAgain: "Mais um passeio em {place}. Obrigado por se dar uma pausa.", gain: "+{n} luz", stopped: "Tudo bem descansar aqui. Você pode voltar a caminhar quando quiser.", real: "Caminhada real (opcional)", realTitle: "Uma caminhada real com {pet}", r1: "O GPS só é usado enquanto esta página estiver aberta.", r2: "Sua localização nunca sai do aparelho e não é salva. Só a distância total é guardada.", r3: "Mantenha os olhos no caminho. Uma olhada na tela de vez em quando basta.", r4: "Não use enquanto dirige ou anda de veículo.", r5: "Para olhar a tela, pare em um lugar seguro, longe da rua.", realNeed: "Caminhe cerca de {m} m. {pet} segue a rota do mapa com você.", keepOn: "Manter a tela ligada durante a caminhada", realStart: "Começar caminhada real", notNow: "Agora não", realWalked: "{m} / {need} m caminhados", gpsWait: "Procurando GPS… fique um momento em um lugar aberto.", gpsWeak: "O sinal ainda não está claro. Só um momento.", tooFast: "Parece que você está em um veículo; a contagem foi pausada. Ela volta quando você caminhar.", resumed: "Bem-vindo de volta. A contagem continua de onde parou.", noGps: "Este aparelho não tem GPS disponível. Tudo bem, vamos passear no jogo.", denied: "A localização não foi permitida. Tudo bem, vamos passear no jogo.", gameInstead: "Passear no jogo", realPraise: "Você caminhou {m} m. Que bom, cada passo conta.", realThanks: "Obrigado por sair para caminhar. Descansar também é bom.", realTotal: "Total de caminhada real: {m} m", fallback: "O mapa não abre agora. Tudo bem. Escolha um lugar na lista abaixo; os passeios continuam funcionando.", illustrated: "Abrir o mapa ilustrado", routeView: "Esboço da rota" },
        ru: { title: "Карта мира", sub: "Спокойные прогулки по 40 реальным местам", th: "Таиланд", world: "Мир", list: "Список", map: "Карта", stamps: "Штампы {n}/{all}", help: "Попросить помощи", loading: "Открываем карту…", pinHint: "Нажмите на метку, чтобы увидеть место. Не спешите.", visited: "Уже были", notYet: "Ещё не были", walkInfo: "Маршрут {km} км · пешком около {min} мин", routeNote: "Этот маршрут для игры, а не для настоящей навигации.", go: "Отправиться", walk: "Погулять", enter: "Войти в сцену", back: "Назад", speed: "Темп", slow: "Медленно", normal: "Обычно", faster: "Чуть быстрее", sec: "{n} с", walking: "Гуляем вместе: {pet}…", stop: "Стоп", spotTitle: "Тихое место", cont: "Идти дальше", skipAll: "Пропустить остальные остановки", p_look1: "Оглянитесь вокруг. Найдите 3 зелёные вещи, без спешки.", p_look2: "Заметьте свет вокруг. Где ярко? Где мягкие тени?", p_exhale1: "Вдохните как обычно, затем медленно выдохните, чуть дольше обычного. Два раза.", p_exhale2: "Опустите плечи и сделайте один долгий медленный выдох.", p_savor1: "Вспомните одну маленькую хорошую вещь сегодня и побудьте с этим чувством.", p_savor2: "Если бы вы правда стояли здесь, что бы вам хотелось услышать? Представьте это не спеша.", done: "Вы на месте! Штамп: {place}", doneAgain: "Ещё одна прогулка: {place}. Спасибо, что дали себе передышку.", gain: "+{n} света", stopped: "Можно отдохнуть здесь. Погулять снова можно в любое время.", real: "Настоящая прогулка (по желанию)", realTitle: "Настоящая прогулка: {pet} с вами", r1: "GPS используется только пока эта страница открыта.", r2: "Ваше местоположение не покидает устройство и не сохраняется. Хранится только общее расстояние.", r3: "Смотрите на дорогу. На экран достаточно иногда поглядывать.", r4: "Не используйте за рулём или в транспорте.", r5: "Если хотите посмотреть на экран, остановитесь в безопасном месте подальше от дороги.", realNeed: "Пройдите около {m} м. {pet} идёт с вами по маршруту на карте.", keepOn: "Не выключать экран во время прогулки", realStart: "Начать настоящую прогулку", notNow: "Не сейчас", realWalked: "Пройдено {m} / {need} м", gpsWait: "Ищем GPS… постойте немного на открытом месте.", gpsWeak: "Сигнал пока неточный. Минутку.", tooFast: "Похоже, вы в транспорте, поэтому счёт на паузе. Он продолжится, когда пойдёте пешком.", resumed: "С возвращением. Счёт продолжается с прежнего места.", noGps: "На этом устройстве нет GPS. Ничего страшного, погуляем в игре.", denied: "Доступ к местоположению не разрешён. Всё в порядке, погуляем в игре.", gameInstead: "Погулять в игре", realPraise: "Вы прошли {m} м. Чудесно, каждый шаг важен.", realThanks: "Спасибо, что вышли прогуляться. Отдыхать тоже хорошо.", realTotal: "Всего настоящих прогулок: {m} м", fallback: "Карта сейчас не открывается. Ничего страшного. Выберите место из списка ниже; прогулки работают.", illustrated: "Открыть рисованную карту", routeView: "Схема маршрута" },
        ja: { title: "世界地図", sub: "40の実在の場所をのんびりおさんぽ", th: "タイ", world: "世界", list: "リスト", map: "地図", stamps: "スタンプ {n}/{all}", help: "助けを求める", loading: "地図を開いています…", pinHint: "ピンをタップすると場所が見られます。ゆっくり選んでね。", visited: "行ったことがある", notYet: "まだ行っていない", walkInfo: "ルート {km} km · 歩いて約{min}分", routeNote: "このルートはゲーム用です。実際の道案内には使えません。", go: "行ってみる", walk: "おさんぽする", enter: "シーンに入る", back: "もどる", speed: "ペース", slow: "ゆっくり", normal: "ふつう", faster: "少し速め", sec: "{n}秒", walking: "{pet}といっしょにおさんぽ中…", stop: "やめる", spotTitle: "ひと休みスポット", cont: "歩きつづける", skipAll: "残りのスポットをとばす", p_look1: "いま、まわりを見てみて。緑色のものを3つ、ゆっくり探してみましょう。", p_look2: "まわりの光に気づいてみて。明るいところは？やわらかな影は？", p_exhale1: "ふつうに吸って、いつもより少し長く、ゆっくり吐きます。2回。", p_exhale2: "肩の力をぬいて、長くゆっくり一回息を吐きましょう。", p_savor1: "今日あった小さないいことを一つ思い出して、その気持ちに少しとどまってみて。", p_savor2: "本当にここに立っていたら、どんな音を聞きたい？ゆっくり想像してみて。", done: "到着！{place}のスタンプ", doneAgain: "{place}をもう一度歩けました。自分に休憩をあげてくれてありがとう。", gain: "+{n} ひかり", stopped: "ここで休んでも大丈夫。いつでもまた歩けます。", real: "リアルおさんぽ（自分でオン）", realTitle: "{pet}とリアルおさんぽ", r1: "GPSはこのページを開いている間だけ使います。", r2: "位置情報は端末の外に出ず、保存もしません。残すのは合計距離だけです。", r3: "目は道に向けて。画面はときどき見るくらいで十分です。", r4: "運転中や乗り物に乗っているときは使わないでください。", r5: "画面を見たいときは、道路から離れた安全な場所で止まってね。", realNeed: "実際に約{m}m歩きます。{pet}が地図のルートをいっしょに進みます。", keepOn: "歩いている間、画面をつけたままにする", realStart: "リアルおさんぽを始める", notNow: "今はやめておく", realWalked: "{m} / {need} m 歩きました", gpsWait: "GPSを探しています…ひらけた場所で少し待ってみて。", gpsWeak: "信号がまだはっきりしません。少し待ってね。", tooFast: "乗り物に乗っているようなので、カウントを一時停止しました。歩き出したら再開します。", resumed: "おかえりなさい。前の距離から続けて数えます。", noGps: "この端末ではGPSが使えません。大丈夫、ゲームの中でおさんぽしよう。", denied: "位置情報が許可されませんでした。まったく問題ありません。ゲームの中でおさんぽしよう。", gameInstead: "ゲームの中でおさんぽ", realPraise: "{m}m歩きました。すてき、一歩一歩に意味があります。", realThanks: "おさんぽに出てくれてありがとう。休むのもいいことです。", realTotal: "リアルおさんぽ合計：{m} m", fallback: "いま地図を開けません。大丈夫。下のリストから場所を選んでね。おさんぽはそのままできます。", illustrated: "イラストの地図を開く", routeView: "ルートの図" }
    };
    function mt(key, v) {
        let s = (TX[lang] && TX[lang][key] !== undefined) ? TX[lang][key] : (TX.en[key] !== undefined ? TX.en[key] : key);
        for (const k in v || {}) s = s.split("{" + k + "}").join(v[k]);
        return s;
    }
    function pname(p) { return (p.name && (p.name[lang] || p.name.en)) || p.id; }
    function pfact(p) { return (p.fact && (p.fact[lang] || p.fact.en)) || ""; }
    function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
    function byId(id) { return PLACES.find(function (p) { return p.id === id; }) || null; }
    function num(n, d) { try { return Number(n).toLocaleString(lang === "ar" ? "ar" : lang, { maximumFractionDigits: d || 0 }); } catch (e) { return String(n); } }
    function petLabel() { try { return petName(); } catch (e) { return "Hikari"; } }
    function petImg() {
        try { const w = WORLDS[S.world] || WORLDS.cat; return img(w.pet.happy); } catch (e) { return ""; }
    }
    function tripIdx(id) { return (typeof TRIP_STOPS !== "undefined") ? TRIP_STOPS.findIndex(function (s) { return s.id === id; }) : -1; }

    // ---------- เซฟ (ค่าเริ่มต้นสำหรับเซฟเก่า ไม่เปลี่ยนชื่อช่องเดิม) ----------
    if (!S.mapStamps || typeof S.mapStamps !== "object") S.mapStamps = {};
    function stampCountMap() { return PLACES.filter(function (p) { return S.mapStamps[p.id]; }).length; }
    function visited(p) { return p && p.dyn ? regionVisited(p) : !!S.mapStamps[p.id]; }   // v31 regions: จุดหมายใหม่ใช้ S.regionStamps

    // ---------- ระยะทาง ----------
    function hav(a, b) {     // [lat, lng] → เมตร
        const R = 6371008.8, r = Math.PI / 180;
        const dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r;
        const h = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
        return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
    }
    function routeInfo(route) {
        const cum = [0];
        for (let i = 1; i < route.length; i++) cum.push(cum[i - 1] + hav(route[i - 1], route[i]));
        return { cum: cum, total: cum[cum.length - 1] || 1 };
    }
    // ตำแหน่งบนเส้นทางที่สัดส่วน f (0–1) · step = กระโดดไปทีละจุด (ลดการเคลื่อนไหว)
    function posAt(route, info, f, step) {
        const d = Math.max(0, Math.min(1, f)) * info.total;
        let i = 1;
        while (i < info.cum.length - 1 && info.cum[i] < d) i++;
        if (step) { const k = f >= 1 ? route.length - 1 : i - 1; return { lat: route[k][0], lng: route[k][1], i: k, done: route.slice(0, k + 1) }; }
        const seg = info.cum[i] - info.cum[i - 1] || 1, u = (d - info.cum[i - 1]) / seg;
        const lat = route[i - 1][0] + (route[i][0] - route[i - 1][0]) * u, lng = route[i - 1][1] + (route[i][1] - route[i - 1][1]) * u;
        return { lat: lat, lng: lng, i: i - 1, done: route.slice(0, i).concat([[lat, lng]]) };
    }
    function walkMinutes(p) { return Math.max(5, Math.round(p.routeKm / 4.5 * 60)); }   // เดินจริง ~4.5 กม./ชม.
    const PACE = { slow: 1.35, normal: 1, faster: 0.75 };
    function walkSeconds(p, pace) { return Math.round(Math.max(50, Math.min(180, (50 + p.routeKm * 30) * (PACE[pace] || 1)))); }
    function realNeed(p) { return Math.round(Math.max(REAL_MIN, Math.min(REAL_MAX, p.routeKm * 1000))); }

    // =====================================================================
    // MapProvider: ทุกผู้ให้บริการต้องมี load() → Promise และ create(container, hooks) → view
    // view: setPins(list, onTap) · overview(region) · fitRoute(route) · drawRoute(route) · setDone(coords)
    //       setPet(lat, lng) · follow(lat, lng) · resize() · destroy() · kind ("osm" | "sketch")
    // =====================================================================
    function loadCss(i) {
        if (document.getElementById("hmMlCss")) return;
        const l = document.createElement("link");
        l.id = "hmMlCss"; l.rel = "stylesheet"; l.crossOrigin = "anonymous"; l.integrity = ML_SRI.css;
        l.href = ML_CDN[i] + "maplibre-gl.css";
        l.onerror = function () { if (i + 1 < ML_CDN.length) { l.remove(); loadCss(i + 1); } };
        document.head.appendChild(l);
    }
    function loadScript(src) {
        return new Promise(function (res, rej) {
            const s = document.createElement("script");
            s.src = src; s.crossOrigin = "anonymous"; s.integrity = ML_SRI.js; s.async = true;
            s.onload = function () { window.maplibregl ? res(window.maplibregl) : rej(new Error("no maplibregl")); };
            s.onerror = function () { s.remove(); rej(new Error("load failed " + src)); };
            document.head.appendChild(s);
        });
    }
    let mlPromise = null;
    function loadMapLibre() {
        if (window.maplibregl) return Promise.resolve(window.maplibregl);
        if (mlPromise) return mlPromise;
        loadCss(0);
        mlPromise = loadScript(ML_CDN[0] + "maplibre-gl.js").catch(function () { return loadScript(ML_CDN[1] + "maplibre-gl.js"); });
        mlPromise.catch(function () { mlPromise = null; });          // ครั้งหน้าลองใหม่ได้
        return mlPromise;
    }
    function fitPadding(box) {
        const h = box.clientHeight || 600;
        return { top: 56, bottom: Math.round(h * 0.42), left: 36, right: 36 };
    }

    const MapProvider = {
        // OpenStreetMap ผ่าน OpenFreeMap: ฟรี ไม่ต้องใช้คีย์ ต้องแสดงเครดิตตลอดเวลา (hm-attr)
        osm: {
            kind: "osm",
            attribution: true,
            load: loadMapLibre,
            create: function (box, hooks) {
                const ml = window.maplibregl;
                let ready = false, failed = false, styled = false;
                const map = new ml.Map({
                    container: box, style: OSM_STYLE, center: [100.6, 13.2], zoom: 4.3, minZoom: -1,
                    attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, maxPitch: 0,
                    fadeDuration: reduced ? 0 : 300, cooperativeGestures: false
                });
                if (map.touchZoomRotate) map.touchZoomRotate.disableRotation();
                const timer = setTimeout(function () { if (!ready) { if (styled) setup(); else fail(); } }, LOAD_TIMEOUT);
                function fail() { if (ready || failed) return; failed = true; clearTimeout(timer); hooks.fail(); }
                function setup() {
                    if (ready || failed) return;
                    ready = true; clearTimeout(timer);
                    try {
                        map.addSource("hm-route", { type: "geojson", data: line([]) });
                        map.addSource("hm-done", { type: "geojson", data: line([]) });
                        map.addLayer({ id: "hm-route-casing", type: "line", source: "hm-route", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#fffcf7", "line-width": 9, "line-opacity": 0.9 } });
                        map.addLayer({ id: "hm-route", type: "line", source: "hm-route", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#b55a3e", "line-width": 4, "line-dasharray": [1.2, 1.6], "line-opacity": 0.85 } });
                        map.addLayer({ id: "hm-done", type: "line", source: "hm-done", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#2f7a4f", "line-width": 5 } });
                    } catch (e) { /* ถ้าวาดเส้นไม่ได้ ยังใช้หมุดได้ */ }
                    hooks.ready();
                }
                map.on("styledata", function () { styled = true; });
                map.on("load", setup);
                map.on("error", function () { if (!styled) fail(); });     // สไตล์โหลดไม่ได้ = ใช้แผนสำรอง · ไทล์บางแผ่นพลาดไม่เป็นไร
                function line(coords) { return { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: coords.map(function (c) { return [c[1], c[0]]; }) } }; }
                function setData(id, coords) { const s = map.getSource(id); if (s) s.setData(line(coords)); }
                let pins = [], pet = null, extra = [], current = [], revision = 0;
                async function localPins() {
                    const token = ++revision;
                    if (!current.length || map.getZoom() < 7 || walkState) return;
                    const thai = current[0].region === "th";
                    const z = map.getZoom(), bounds = map.getBounds();
                    const rows = thai ? await loadProv() : [];
                    if (token !== revision) return;
                    const add = (loc, name, type, action) => {
                        if (!bounds.contains(loc) || extra.length >= 48) return;
                        const p = map.project(loc);
                        if (pins.concat(extra).some(m => map.project(m.getLngLat()).dist(p) < 46)) return;
                        const b = btn("", "hm-local", e => { e.stopPropagation(); if (!walkState) action(); });
                        b.title = name;
                        b.setAttribute("aria-label",name);
                        b.append(pinArt(type));
                        extra.push(new ml.Marker({element:b,anchor:"bottom"}).setLngLat(loc).addTo(map));
                    };
                    for (const item of HikariStreet.features(map,lang,thai)) {
                        add(item.loc,item.name,item.type,() => {
                            if (leaveExplore) return;
                            const local = {id:item.loc.join(","),lng:item.loc[0],lat:item.loc[1],region:thai?"th":"world",name:{en:item.name}};
                            explorePlace(true,local);
                        });
                    }
                    if (!thai) return;
                    const pin = (r,type,action) => add([r[4],r[3]],thN(r[1],r[2]),type,action);
                    if (z < 9) return rows.forEach(r => pin(r,"landmark",() => pickDest(destProv(r))));
                    const boxes = await getJSON("th/bounds.json");
                    if (token !== revision) return;
                    await Promise.all(rows.filter(r => bounds.intersects(boxes[r[0]])).map(async r => {
                        const data = await loadP(r[0]);
                        if (token !== revision) return;
                        for (const d of data.d) {
                            if (z < 11) pin(d,"historic",() => pickDest(destDist(r[0],d,data.b)));
                            else for (const sub of d[5]) pin(sub,"garden",() => pickDest(destSub(r[0],d,sub,data.b)));
                        }
                    }));
                }
                function refreshNearby() {
                    extra.forEach(m => m.remove());
                    extra = nearbyPins(map, ml, current);
                    localPins().catch(() => {});
                }
                map.on("moveend", refreshNearby);
                map.on("idle", refreshNearby);
                return {
                    kind: "osm",
                    setPins: function (list, onTap) {
                        pins.forEach(function (m) { m.remove(); });
                        current = list;
                        refreshNearby();
                        pins = list.map(function (p) {
                            const b = el("button", "hm-pin" + (visited(p) ? " got" : ""));
                            b.type = "button";
                            b.dataset.id = p.id;
                            b.setAttribute("aria-label", pname(p) + " · " + mt(visited(p) ? "visited" : "notYet"));
                            b.title = pname(p);
                            b.appendChild(pinArt(sceneTypes[p.id] || "curated"));
                            if (visited(p)) { const s = el("span", "hm-pin-stamp"); const im = el("img"); im.src = img("icon_check"); im.alt = ""; s.appendChild(im); b.appendChild(s); }
                            b.addEventListener("click", function (e) { e.stopPropagation(); onTap(p); });
                            return new ml.Marker({ element: b, anchor: "bottom" }).setLngLat([p.lng, p.lat]).addTo(map);
                        });
                    },
                    overview: function (region) {
                        try { map.fitBounds(BOUNDS[region] || BOUNDS.th, { padding: 28, duration: reduced ? 0 : 900, maxZoom: region === "world" ? 1.6 : 6 }); } catch (e) { /* ขนาดจอยังเป็น 0 */ }
                    },
                    fitRoute: function (route, then) {
                        let w = 180, s = 90, e = -180, n = -90;
                        route.forEach(function (c) { w = Math.min(w, c[1]); e = Math.max(e, c[1]); s = Math.min(s, c[0]); n = Math.max(n, c[0]); });
                        const opt = { padding: fitPadding(box), maxZoom: 17, duration: reduced ? 0 : 2600, essential: false };
                        try {
                            const cam = map.cameraForBounds([[w, s], [e, n]], opt) || { center: [(w + e) / 2, (s + n) / 2], zoom: 15 };
                            if (reduced) map.jumpTo(cam); else map.flyTo(Object.assign({}, cam, { duration: 2600, curve: 1.3, essential: false }));
                        } catch (err) { map.jumpTo({ center: [(w + e) / 2, (s + n) / 2], zoom: 15 }); }
                        if (then) { if (reduced) then(); else map.once("moveend", then); }
                    },
                    drawRoute: function (route) { setData("hm-route", route); setData("hm-done", []); },
                    setDone: function (coords) { setData("hm-done", coords); },
                    setPet: function (lat, lng) {
                        if (!pet) {
                            const d = el("div", "hm-pet");
                            const im = el("img"); im.src = petImg(); im.alt = "";
                            d.appendChild(im);
                            pet = new ml.Marker({ element: d, anchor: "bottom" });
                            pet.setLngLat([lng, lat]).addTo(map);
                        } else pet.setLngLat([lng, lat]);
                    },
                    clearPet: function () { if (pet) { pet.remove(); pet = null; } },
                    follow: function (lat, lng, ms) {
                        if (reduced) map.jumpTo({ center: [lng, lat] });
                        else map.easeTo({ center: [lng, lat], duration: ms || 1200, easing: function (x) { return x; }, essential: false });
                    },
                    resize: function () { try { map.resize(); } catch (e) { /* ไม่เป็นไร */ } },
                    destroy: function () { clearTimeout(timer); ++revision; map.off("idle",refreshNearby); map.off("moveend", refreshNearby); pins.concat(extra).forEach(function (m) { m.remove(); }); pins = []; if (pet) pet.remove(); pet = null; try { map.remove(); } catch (e) { /* ไม่เป็นไร */ } }
                };
            }
        },
        // Google Maps: โครงไว้เท่านั้น (ยังไม่เปิดใช้) · วิธีเปลี่ยนดู docs/MAPS.md
        // ห้ามผสมเนื้อหา Google บนแผนที่ที่ไม่ใช่ Google และห้ามแคชเนื้อหา Google
        google: {
            kind: "google",
            attribution: false,
            load: function () { return Promise.reject(new Error("Google provider is a documented stub (docs/MAPS.md)")); },
            create: function () { throw new Error("Google provider is a documented stub"); }
        },
        // ภาพเส้นทาง (SVG) ใช้เมื่อโหลดแผนที่ไม่ได้: เดินเล่นได้โดยไม่ต้องมีไทล์
        sketch: {
            kind: "sketch",
            attribution: false,
            load: function () { return Promise.resolve(); },
            create: function (box) {
                const NS = "http://www.w3.org/2000/svg";
                box.textContent = "";
                const wrap = el("div", "hm-sketch");
                const cap = el("p", "hm-sketch-cap", mt("routeView"));
                const svg = document.createElementNS(NS, "svg");
                svg.setAttribute("viewBox", "0 0 100 100");
                svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
                svg.setAttribute("aria-hidden", "true");
                const base = document.createElementNS(NS, "polyline"); base.setAttribute("class", "hm-sk-route");
                const done = document.createElementNS(NS, "polyline"); done.setAttribute("class", "hm-sk-done");
                svg.append(base, done);
                const pet = el("div", "hm-pet hm-sk-pet"); const im = el("img"); im.src = petImg(); im.alt = ""; pet.appendChild(im); pet.hidden = true;
                const sq = el("div", "hm-sk-box");
                sq.append(svg, pet);
                wrap.append(cap, sq);
                box.appendChild(wrap);
                let proj = null;
                function project(route) {
                    const k = Math.cos(route[0][0] * Math.PI / 180);
                    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
                    route.forEach(function (c) { const x = c[1] * k, y = -c[0]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
                    const span = Math.max(x1 - x0, y1 - y0) || 1e-6, ox = (span - (x1 - x0)) / 2, oy = (span - (y1 - y0)) / 2;
                    return function (lat, lng) { return [10 + ((lng * k - x0 + ox) / span) * 80, 10 + ((-lat - y0 + oy) / span) * 80]; };
                }
                function pts(coords) { return coords.map(function (c) { const p = proj(c[0], c[1]); return p[0].toFixed(2) + "," + p[1].toFixed(2); }).join(" "); }
                return {
                    kind: "sketch",
                    setPins: function () { }, overview: function () { },
                    fitRoute: function (route, then) { if (route && route.length) proj = project(route); if (then) then(); },
                    drawRoute: function (route) {
                        if (!route || !route.length) { proj = null; base.setAttribute("points", ""); done.setAttribute("points", ""); wrap.classList.remove("on"); pet.hidden = true; return; }
                        proj = project(route); base.setAttribute("points", pts(route)); done.setAttribute("points", ""); wrap.classList.add("on");
                    },
                    setDone: function (coords) { if (proj) done.setAttribute("points", pts(coords)); },
                    setPet: function (lat, lng) {
                        if (!proj) return;
                        const p = proj(lat, lng);
                        pet.hidden = false;
                        pet.style.left = p[0] + "%"; pet.style.top = p[1] + "%";
                    },
                    clearPet: function () { pet.hidden = true; },
                    follow: function () { }, resize: function () { },
                    destroy: function () { box.textContent = ""; }
                };
            }
        }
    };

    // =====================================================================
    // หน้าต่างแผนที่
    // =====================================================================
    let sheet = null, ui = {}, view = null, region = "th", listMode = false, openFrom = null, sel = null, arrived = false, pace = "normal", failedMap = false, loadToken = 0;
    function build() {
        if (sheet) return;
        sheet = el("div", "sheet hm-sheet");
        sheet.id = "hmSheet";
        sheet.hidden = true;
        const box = el("div", "hm-box");
        box.setAttribute("role", "dialog");
        box.setAttribute("aria-modal", "true");
        box.setAttribute("aria-labelledby", "hmTitle");
        // แถวบน: ชื่อ · แสตมป์ · ขอความช่วยเหลือ · ปิด
        const top = el("div", "hm-top");
        const h = el("h2", "hm-title", "🌍 " + mt("title")); h.id = "hmTitle";
        ui.count = el("span", "hm-count");
        ui.help = el("button", "hm-help", mt("help")); ui.help.type = "button";
        ui.help.addEventListener("click", function () { if (typeof openHelp === "function") openHelp(); });
        ui.close = el("button", "hm-x", "×"); ui.close.type = "button";
        ui.close.setAttribute("aria-label", typeof t === "function" ? t("close") : "Close");
        ui.close.addEventListener("click", close);
        top.append(h, ui.help, ui.close);
        // ชิปเลือกภูมิภาค + สลับรายการ
        ui.chips = el("div", "hm-chips");
        ui.chips.setAttribute("role", "group");
        ui.chipTh = chip(mt("th"), function () { setRegion("th"); });
        ui.chipWorld = chip(mt("world"), function () { setRegion("world"); });
        ui.chipList = chip("☰ " + mt("list"), function () { setList(!listMode); });
        ui.chips.append(ui.chipTh, ui.chipWorld, ui.chipList, ui.count);
        // พื้นที่แผนที่
        const stage = el("div", "hm-stage");
        ui.map = el("div", "hm-map"); ui.map.setAttribute("dir", "ltr");
        ui.attr = el("div", "hm-attr"); ui.attr.setAttribute("dir", "ltr");
        ui.attr.innerHTML = '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
        ui.msg = el("div", "hm-msg"); ui.msg.setAttribute("role", "status");
        ui.list = el("div", "hm-list"); ui.list.hidden = true;
        ui.card = el("div", "hm-card"); ui.card.hidden = true;
        ui.walk = el("div", "hm-walk"); ui.walk.hidden = true;
        ui.real = el("div", "hm-real"); ui.real.hidden = true;
        stage.append(ui.map, ui.attr, ui.msg, ui.list, ui.card, ui.walk, ui.real);
        box.append(top, ui.chips, stage);
        sheet.appendChild(box);
        buildCard(); buildWalk(); buildReal();
        buildDest();                                               // v31 regions: แผงเลือกจุดหมาย
        // ให้หน้าต่างช่วยเหลืออยู่เหนือแผนที่เสมอ (z-index เท่ากัน ลำดับใน DOM ตัดสิน)
        const help = document.getElementById("helpSheet");
        if (help && help.parentNode) help.parentNode.insertBefore(sheet, help); else document.body.appendChild(sheet);
        sheet.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && (!document.getElementById("helpSheet") || document.getElementById("helpSheet").hidden)) { e.preventDefault(); if (leaveExplore) leaveExplore(); else close(); }
        });
    }
    function chip(text, fn) { const b = el("button", "hm-chip", text); b.type = "button"; b.addEventListener("click", fn); return b; }
    function btn(text, cls, fn) { const b = el("button", "btn " + (cls || ""), text); b.type = "button"; b.addEventListener("click", fn); return b; }

    function renderTopbar() {
        const full = mt("stamps", { n: num(stampCountMap()), all: num(PLACES.length) });
        ui.count.textContent = "🏅 " + num(stampCountMap()) + "/" + num(PLACES.length);
        ui.count.title = full;
        ui.count.setAttribute("aria-label", full);
        ui.count.setAttribute("role", "img");
        ui.chipTh.setAttribute("aria-pressed", String(region === "th"));
        ui.chipWorld.setAttribute("aria-pressed", String(region === "world"));
        ui.chipList.setAttribute("aria-pressed", String(listMode));
        ui.chipList.textContent = listMode ? "🗺️ " + mt("map") : "☰ " + mt("list");
    }
    function regionPlaces() { return PLACES.filter(function (p) { return p.region === region; }); }
    function setRegion(r) {
        region = r;
        renderTopbar();
        renderList();
        if (view) { view.setPins(regionPlaces(), select); if (!walkState && !sel) view.overview(region); }
        if (sel && sel.region !== r) hideCard();
    }
    function setList(on) {
        listMode = !!on || (failedMap && !sel);              // แผนสำรอง: ไม่มีแผนที่ ให้รายการเป็นหน้าหลัก (ยกเว้นตอนดูการ์ด/เดิน)
        ui.list.hidden = !listMode;
        renderTopbar();
        if (!listMode && view) view.resize();
    }
    function renderList() {
        ui.list.textContent = "";
        if (failedMap) {
            const f = el("div", "hm-fallback");
            f.appendChild(el("p", "", mt("fallback")));
            if (typeof openMap === "function") f.appendChild(btn(mt("illustrated"), "btn-small", function () { close(); openMap(null); }));
            f.appendChild(btn("🧭 " + rt("dest"), "btn-small hm-fb-dest", function () { openDest(); }));   // v31 regions
            ui.list.appendChild(f);
        }
        regionPlaces().forEach(function (p) {
            const b = el("button", "hm-item" + (visited(p) ? " got" : ""));
            b.type = "button";
            b.dataset.id = p.id;
            const s = el("span", "hm-item-txt");
            s.append(el("b", "", pname(p)), el("small", "", mt("walkInfo", { km: num(p.routeKm, 1), min: num(walkMinutes(p)) })));
            const st = el("span", "hm-item-st", visited(p) ? "🏅" : "");
            st.setAttribute("aria-label", mt(visited(p) ? "visited" : "notYet"));
            b.append(s, st);
            b.addEventListener("click", function () { select(p); });
            ui.list.appendChild(b);
        });
    }

    // ---------- การ์ดสถานที่ ----------
    function buildCard() {
        const c = ui.card;
        ui.cardX = el("button", "hm-card-x", "×"); ui.cardX.type = "button";
        ui.cardX.setAttribute("aria-label", mt("back"));
        ui.cardX.addEventListener("click", function () { hideCard(); if (view && !failedMap) view.overview(region); });
        ui.cName = el("h3", "hm-name"); ui.cName.id = "hmPlace";
        ui.cStatus = el("p", "hm-status");
        ui.cFact = el("p", "hm-fact");
        ui.cInfo = el("p", "hm-info");
        ui.cNote = el("p", "hm-note", mt("routeNote"));
        ui.pace = el("div", "hm-pace"); ui.pace.setAttribute("role", "group");
        ui.paceLabel = el("span", "hm-pace-l", mt("speed"));
        ui.pace.appendChild(ui.paceLabel);
        ui.paceBtns = {};
        ["slow", "normal", "faster"].forEach(function (k) {
            const b = chip(mt(k), function () { pace = k; renderPace(); });
            b.dataset.pace = k;
            ui.paceBtns[k] = b;
            ui.pace.appendChild(b);
        });
        ui.cActs = el("div", "hm-acts");
        ui.bGo = btn(mt("go"), "btn-primary", goThere);
        ui.bWalk = btn("🐾 " + mt("walk"), "btn-primary", function () { startWalk("walk"); });
        ui.bReal = btn("👟 " + mt("real"), "btn-small hm-real-btn", openRealIntro);
        ui.bEnter = btn("✨ " + mt("enter"), "btn-small", enterScene);
        ui.cActs.append(ui.bGo, ui.bWalk, ui.bReal, ui.bEnter);
        ui.street = btn("🧭 " + HikariStreet.label(lang), "hm-street", () => explorePlace(true));
        ui.explore = btn("🐾 " + HikariExplore.label(lang), "hm-explore", () => explorePlace());
        // ===== v33 3D places =====
        ui.e3d = btn("🏛️ " + (typeof HikariScene3D !== "undefined" ? HikariScene3D.label(lang) : "3D"), "hm-e3d", () => explorePlace(false, null, true));
        ui.e3d.hidden = true;
        ui.tix = el("div", "htk"); ui.tix.hidden = true;          // v34 ตั๋วเที่ยวไทย
        c.append(ui.cardX, ui.cName, ui.cStatus, ui.cFact, ui.tix, ui.e3d, ui.street, ui.explore, ui.cInfo, ui.cNote, ui.pace, ui.cActs);
    }
    function renderPace() {
        Object.keys(ui.paceBtns).forEach(function (k) {
            ui.paceBtns[k].setAttribute("aria-pressed", String(k === pace));
            ui.paceBtns[k].textContent = mt(k) + (sel ? " · " + mt("sec", { n: num(walkSeconds(sel, k)) }) : "");
        });
    }
    function select(p) {
        if (walkState) return;
        sel = p; arrived = false;
        setList(false);
        if (p.region !== region) { region = p.region; renderTopbar(); renderList(); if (view) view.setPins(regionPlaces(), select); }
        ui.real.hidden = true;
        ui.msg.hidden = true;
        renderCard();
        ui.card.hidden = false;
        ui.bGo.focus({ preventScroll: true }); ui.card.scrollTop = 0;
    }
    function renderCard() {
        const p = sel;
        if (!p) return;
        ui.cName.textContent = pname(p);
        if (ui.e3d) ui.e3d.hidden = !(typeof HikariScene3D !== "undefined" && HikariScene3D.has(p.id));
        ui.cStatus.textContent = (visited(p) ? "🏅 " : "") + mt(visited(p) ? "visited" : "notYet");
        ui.cStatus.className = "hm-status" + (visited(p) ? " got" : "");
        ui.cFact.textContent = pfact(p);
        ui.cInfo.textContent = mt("walkInfo", { km: num(p.routeKm, 1), min: num(walkMinutes(p)) });
        ui.bGo.hidden = arrived;
        ui.bWalk.hidden = !arrived;
        ui.pace.hidden = !arrived;
        ui.bReal.hidden = !arrived;
        const ti = tripIdx(p.id);
        ui.bEnter.hidden = !(ti >= 0 && (S.world === "trip" || typeof HikariWorld !== "undefined") && typeof goPlace === "function");
        renderPace();
        regionCard(p);                                             // v31 regions: ที่เที่ยวแนะนำ + ปุ่ม "เดินเล่นที่นี่"
        // v34 ตั๋วเที่ยวไทย: เดินทางได้เฉพาะสถานที่ที่เลือกฟรี/มีตั๋ว/มี Pass
        if (typeof HikariTickets !== "undefined" && ui.tix) {
            const ok = HikariTickets.render(ui.tix, p, pname(p), function (msg) {
                renderCard();
                const n = ui.tix.querySelector(".htk-head"); if (n) { const m = document.createElement("small"); m.className = "htk-done"; m.setAttribute("role", "status"); m.textContent = msg; ui.tix.append(m); }
                (arrived ? ui.bWalk : ui.bGo).focus();
            });
            [ui.bGo, ui.bWalk, ui.bReal, ui.explore, ui.street, ui.e3d, ui.bEnter].forEach(function (b) { if (b) { b.disabled = !ok; b.setAttribute("aria-disabled", String(!ok)); } });
        }
    }
    function travelOK(p) { return typeof HikariTickets === "undefined" || HikariTickets.allows(p); }
    function hideCard() {
        ui.card.hidden = true; ui.real.hidden = true; sel = null; arrived = false;
        if (view) { view.drawRoute([]); view.clearPet(); }
        if (failedMap) setList(true);
    }
    function goThere() {
        const p = sel;
        if (!p) return;
        arrived = true;
        renderCard();
        if (view) {
            view.drawRoute(p.route);
            view.setPet(p.route[0][0], p.route[0][1]);
            view.fitRoute(p.route);
        }
        if (p.dyn) { ui.cardX.focus({ preventScroll: true }); ui.card.scrollTop = 0; }
        else ui.bWalk.focus();
    }
    function enterScene() {
        const p = sel, i = p ? tripIdx(p.id) : -1;
        if (i < 0 || !travelOK(p)) return;
        close();
        goPlace(i);
    }

    // =====================================================================
    // เดินเล่นในเกม + เดินจริง
    // =====================================================================
    let walkState = null;
    function buildWalk() {
        const w = ui.walk;
        ui.wText = el("p", "hm-wtext");
        ui.bar = el("div", "hm-bar"); ui.barFill = el("i"); ui.bar.appendChild(ui.barFill);
        ui.bar.setAttribute("role", "progressbar"); ui.bar.setAttribute("aria-valuemin", "0"); ui.bar.setAttribute("aria-valuemax", "100");
        ui.wNote = el("p", "hm-wnote"); ui.wNote.setAttribute("aria-live", "polite");
        ui.spot = el("div", "hm-spot"); ui.spot.hidden = true;
        ui.spotTitle = el("b", "", "🍃 " + mt("spotTitle"));
        ui.spotText = el("p");
        ui.bCont = btn(mt("cont"), "btn-primary btn-small", function () { resumeFromSpot(false); });
        ui.bSkip = btn(mt("skipAll"), "btn-small", function () { resumeFromSpot(true); });
        const sa = el("div", "hm-acts"); sa.append(ui.bCont, ui.bSkip);
        ui.spot.append(ui.spotTitle, ui.spotText, sa);
        ui.bGame = btn(mt("gameInstead"), "btn-small", function () { switchToGame(); });
        ui.bGame.hidden = true;
        ui.bStop = btn("■ " + mt("stop"), "hm-stop", function () { stopWalk(false); });
        w.append(ui.spot, ui.wText, ui.bar, ui.wNote, ui.bGame, ui.bStop);
    }
    const SPOTS = [["p_look1", "p_look2"], ["p_exhale1", "p_exhale2"], ["p_savor1", "p_savor2"]];
    function pickSpots(p) {
        const n = p.routeKm < 1 ? 2 : (p.routeKm < 2 ? 3 : 4);
        const order = [0, 1, 2].sort(function () { return Math.random() - 0.5; });
        const out = [];
        for (let i = 0; i < n; i++) {
            const kind = SPOTS[order[i % 3]];
            out.push({ at: (i + 1) / (n + 1), key: kind[(i >= 3 ? 1 : Math.floor(Math.random() * 2))] });
        }
        return out;
    }
    function startWalk(mode, keepOn) {
        const p = sel;
        if (!p || walkState || !travelOK(p)) return;
        const info = routeInfo(p.route);
        walkState = {
            p: p, mode: mode, info: info, f: 0, raf: 0, last: 0, followAt: 0, stepI: -1,
            dur: walkSeconds(p, pace) * 1000, elapsed: 0, spots: mode === "walk" ? pickSpots(p) : [], spotOn: false, skipSpots: false
        };
        ui.card.hidden = true; ui.real.hidden = true;
        ui.chips.hidden = true;
        ui.walk.hidden = false;
        if (!ui.scene) {
            ui.scene = el("div", "hm-scene");
            ui.walk.prepend(ui.scene);
        }
        ui.scene.replaceChildren(illustration(sceneFor(artFor(p)), "hm-landscape"), illustration(petImg(), "hm-hiker"));
        ui.spot.hidden = true;
        ui.bGame.hidden = true;
        ui.wNote.textContent = "";
        if (view) { view.drawRoute(p.route); view.setPet(p.route[0][0], p.route[0][1]); view.follow(p.route[0][0], p.route[0][1], 600); }
        if (mode === "real") startReal(keepOn);
        else { ui.wText.textContent = mt("walking", { pet: petLabel() }); tick(); }
        renderProgress();
        ui.bStop.focus();
    }
    function renderProgress() {
        const w = walkState;
        if (!w) return;
        const pc = Math.round(Math.min(1, w.f) * 100);
        ui.barFill.style.width = pc + "%";
        ui.bar.setAttribute("aria-valuenow", String(pc));
        const pos = posAt(w.p.route, w.info, w.f, reduced);
        if (view) {
            view.setPet(pos.lat, pos.lng);
            view.setDone(pos.done);
            const now = performance.now();
            if (reduced) { if (pos.i !== w.stepI) { w.stepI = pos.i; view.follow(pos.lat, pos.lng); } }
            else if (now - w.followAt > 1200) { w.followAt = now; view.follow(pos.lat, pos.lng, 1200); }
        }
        if (w.mode === "real") ui.wText.textContent = mt("realWalked", { m: num(Math.round(w.real.m)), need: num(w.real.need) });
    }
    function helpOpen() { const h = document.getElementById("helpSheet"); return !!(h && !h.hidden); }
    function tick() {
        const w = walkState;
        if (!w || w.mode !== "walk") return;
        cancelAnimationFrame(w.raf);
        w.last = 0;
        w.raf = requestAnimationFrame(function step(ts) {
            if (walkState !== w || w.mode !== "walk") return;
            if (document.hidden) { w.raf = 0; return; }                  // แท็บซ่อน: หยุดลูป (กลับมาแล้วเดินต่อ)
            const dt = w.last ? Math.min(250, ts - w.last) : 0;
            w.last = ts;
            if (!w.spotOn && !helpOpen()) {
                w.elapsed += dt;
                w.f = Math.min(1, w.elapsed / w.dur);
                const sp = !w.skipSpots && w.spots.find(function (s) { return !s.shown && w.f >= s.at; });
                if (sp) { sp.shown = true; showSpot(sp); }
                renderProgress();
                if (w.f >= 1) { finishWalk(); return; }
            }
            w.raf = requestAnimationFrame(step);
        });
    }
    function showSpot(sp) {
        walkState.spotOn = true;
        ui.spotText.textContent = mt(sp.key);
        ui.spot.hidden = false;
        ui.bCont.focus();
    }
    function resumeFromSpot(skipAll) {
        if (!walkState) return;
        if (skipAll) walkState.skipSpots = true;
        walkState.spotOn = false;
        ui.spot.hidden = true;
        ui.bStop.focus();
    }
    function endWalkUi() {
        ui.walk.hidden = true;
        ui.spot.hidden = true;
        ui.chips.hidden = false;
    }
    // หยุดเอง: ไม่มีบทลงโทษ · เดินจริง = เก็บระยะรวมที่เดินได้ แล้วชม
    function stopWalk(silent) {
        const w = walkState;
        if (!w) return;
        cancelAnimationFrame(w.raf);
        walkState = null;
        if (w.mode === "real") {
            const m = endReal(w);
            if (m > 0) { S.realWalkM = Math.round((Number(S.realWalkM) || 0) + m); save(); }
            if (!silent) toast(m >= 10 ? mt("realPraise", { m: num(Math.round(m)) }) : mt("realThanks"));
        } else if (!silent) toast(mt("stopped"));
        endWalkUi();
        if (!silent && sel) { arrived = true; renderCard(); ui.card.hidden = false; ui.bWalk.focus(); }
    }
    // เดินครบ: แสตมป์ + แสง +2 เฉพาะครั้งแรกของวัน + ส่งอีเวนต์ (หลังเซฟแล้ว)
    function finishWalk() {
        const w = walkState;
        if (!w) return;
        cancelAnimationFrame(w.raf);
        walkState = null;
        const p = w.p, first = p.dyn ? !regionVisited(p) : !S.mapStamps[p.id];   // v31 regions
        let realM = 0;
        if (w.mode === "real") realM = endReal(w);
        if (!p.dyn) S.mapStamps[p.id] = true;                      // v31 regions: จุดหมายใหม่ไม่เขียน mapStamps
        const regionMsg = regionArrive(p);                         // v31 regions: แสตมป์จังหวัด/รัฐ + ของขวัญครบจังหวัด (ก่อนเซฟ)
        if (tripIdx(p.id) >= 0) { if (!S.stamps || typeof S.stamps !== "object") S.stamps = {}; S.stamps[p.id] = true; }
        if (realM > 0) S.realWalkM = Math.round((Number(S.realWalkM) || 0) + realM);
        if (typeof newDayCheck === "function") newDayCheck();
        if (!S.today || typeof S.today !== "object") S.today = {};
        let gain = 0;
        if (!S.today.mapLight) { S.today.mapLight = true; gain = 2; }
        if (gain && typeof addLight === "function") addLight(gain); else save();
        let msg = first ? mt("done", { place: pname(p) }) : mt("doneAgain", { place: pname(p) });
        if (gain) msg += " " + mt("gain", { n: gain });
        if (w.mode === "real") msg += " · " + mt("realPraise", { m: num(Math.round(realM)) });
        if (regionMsg) msg += " · " + regionMsg;                    // v31 regions
        toast(msg);
        try { window.dispatchEvent(new CustomEvent("hikari:place-arrived", { detail: { id: p.id, regionKey: regionKeyOf(p), mode: w.mode === "real" ? "real" : "walk", first: first } })); } catch (e) { /* เบราว์เซอร์เก่า */ }
        endWalkUi();
        renderTopbar();
        renderList();
        if (view) { view.setPins(regionPlaces(), select); view.setDone(p.route); }
        arrived = true;
        renderCard();
        ui.card.hidden = false;
        ui.bWalk.focus();
    }

    // ---------- เดินจริง (เลือกเปิดเอง ปิดเป็นค่าเริ่มต้น) ----------
    function buildReal() {
        const r = ui.real;
        ui.rTitle = el("h3", "hm-name");
        const ul = el("ul", "hm-rules");
        ["r1", "r2", "r3", "r4", "r5"].forEach(function (k) { ul.appendChild(el("li", "", mt(k))); });
        ui.rNeed = el("p", "hm-info");
        ui.rTotal = el("p", "hm-note");
        const lab = el("label", "hm-keep");
        ui.rKeep = el("input"); ui.rKeep.type = "checkbox"; ui.rKeep.checked = false;
        lab.append(ui.rKeep, el("span", "", mt("keepOn")));
        const acts = el("div", "hm-acts");
        ui.rStart = btn(mt("realStart"), "btn-primary", function () { startWalk("real", ui.rKeep.checked); });
        ui.rNo = btn(mt("notNow"), "btn-small", function () { ui.real.hidden = true; ui.card.hidden = false; ui.bReal.focus(); });
        acts.append(ui.rStart, ui.rNo);
        r.append(ui.rTitle, ul, ui.rNeed, lab, ui.rTotal, acts);
    }
    function openRealIntro() {
        if (!sel) return;
        if (!("geolocation" in navigator)) { startWalk("walk"); ui.wNote.textContent = mt("noGps"); return; }   // ไม่มี GPS: เดินในเกมแทน
        ui.rTitle.textContent = "👟 " + mt("realTitle", { pet: petLabel() });
        ui.rNeed.textContent = mt("realNeed", { m: num(realNeed(sel)), pet: petLabel() });
        const tot = Math.round(Number(S.realWalkM) || 0);
        ui.rTotal.textContent = tot > 0 ? mt("realTotal", { m: num(tot) }) : "";
        ui.rKeep.checked = false;
        ui.card.hidden = true;
        ui.real.hidden = false;
        ui.rStart.focus();
    }
    function startReal(keepOn) {
        const w = walkState;
        w.real = { m: 0, need: realNeed(w.p), last: null, watch: null, fixes: 0, keepOn: !!keepOn, lock: null, waitTimer: 0 };
        ui.wText.textContent = mt("realWalked", { m: num(0), need: num(w.real.need) });
        ui.wNote.textContent = mt("gpsWait");
        watchOn(w);
        wakeOn(w);
    }
    function watchOn(w) {
        if (!navigator.geolocation) { switchToGame("noGps"); return; }
        const r = w.real;
        r.last = null;                                            // จุดอ้างอิงใหม่ (ไม่นับระยะที่ข้ามช่วงที่ปิดแอป)
        try {
            r.watch = navigator.geolocation.watchPosition(function (pos) { onFix(w, pos); }, function (err) { onGpsErr(w, err); },
                { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
        } catch (e) { switchToGame("noGps"); return; }
        clearTimeout(r.waitTimer);
        r.waitTimer = setTimeout(function () { if (walkState === w && !r.fixes) { ui.wNote.textContent = mt("gpsWait"); ui.bGame.hidden = false; } }, 30000);
    }
    function watchOff(w) {
        const r = w && w.real;
        if (!r) return;
        clearTimeout(r.waitTimer);
        if (r.watch !== null && navigator.geolocation) { try { navigator.geolocation.clearWatch(r.watch); } catch (e) { /* ไม่เป็นไร */ } }
        r.watch = null;
        r.last = null;
    }
    function wakeOn(w) {
        const r = w.real;
        if (!r.keepOn || r.lock || !navigator.wakeLock || document.hidden) return;
        navigator.wakeLock.request("screen").then(function (l) { if (walkState === w) r.lock = l; else l.release(); }).catch(function () { /* ไม่ได้ก็ไม่เป็นไร */ });
    }
    function wakeOff(w) {
        const r = w && w.real;
        if (r && r.lock) { try { r.lock.release(); } catch (e) { /* ไม่เป็นไร */ } r.lock = null; }
    }
    // พิกัดอยู่ในตัวแปรชั่วคราวเท่านั้น ไม่เซฟ ไม่ส่งไปไหน
    function onFix(w, pos) {
        if (walkState !== w) return;
        const r = w.real, c = pos.coords, now = pos.timestamp || Date.now();
        if (!(c.accuracy <= GPS_MAX_ACC)) { if (!r.fast) ui.wNote.textContent = r.fixes ? mt("gpsWeak") : mt("gpsWait"); return; }
        r.fixes++;
        ui.bGame.hidden = true;
        const here = [c.latitude, c.longitude];
        if (!r.last) { r.last = { p: here, t: now }; if (!r.fast) ui.wNote.textContent = ""; return; }
        const dt = (now - r.last.t) / 1000;
        if (dt <= 0) return;
        if (dt > GAP_OK) { r.last = { p: here, t: now }; return; }      // สัญญาณหายนาน: เริ่มจุดใหม่ ไม่นับช่วงที่หายไป
        const d = hav(r.last.p, here);
        const v = (typeof c.speed === "number" && isFinite(c.speed) && c.speed >= 0) ? c.speed : d / dt;
        if (v > CAR_SPEED) {                                          // เร็วเกินเดิน: หยุดนับ บอกเบา ๆ
            r.fast = true;
            ui.wNote.textContent = mt("tooFast");
            r.last = { p: here, t: now };
            return;
        }
        if (r.fast) { r.fast = false; ui.wNote.textContent = ""; }
        if (d < Math.max(4, c.accuracy / 2)) return;                 // ขยับนิดเดียว = อาจเป็นสัญญาณแกว่ง รอสะสม
        r.m += d;
        r.last = { p: here, t: now };
        w.f = Math.min(1, r.m / r.need);
        renderProgress();
        if (w.f >= 1) finishWalk();
    }
    function onGpsErr(w, err) {
        if (walkState !== w) return;
        if (err && err.code === 1) { switchToGame("denied"); return; }  // ไม่อนุญาต: เดินในเกมแทน อย่างใจดี
        ui.wNote.textContent = mt("gpsWait");                         // หาไม่เจอ/หมดเวลา: รอต่อ (watchPosition ยังทำงาน)
    }
    function endReal(w) { watchOff(w); wakeOff(w); return (w.real && w.real.m) || 0; }
    // เปลี่ยนเป็นเดินในเกม (ไม่มี GPS / ไม่อนุญาต / ผู้เล่นเลือก) · ระยะจริงที่เดินไปแล้วยังเก็บไว้
    function switchToGame(reason) {
        const w = walkState;
        if (!w || w.mode !== "real") return;
        const m = endReal(w);
        if (m > 0) { S.realWalkM = Math.round((Number(S.realWalkM) || 0) + m); save(); }
        w.mode = "walk";
        w.real = null;
        w.elapsed = w.f * w.dur;
        w.spots = pickSpots(w.p).filter(function (s) { return s.at > w.f; });
        ui.bGame.hidden = true;
        ui.wText.textContent = mt("walking", { pet: petLabel() });
        ui.wNote.textContent = reason ? mt(reason) : "";
        tick();
    }
    document.addEventListener("visibilitychange", function () {
        const w = walkState;
        if (!w) return;
        if (w.mode === "real") {
            if (document.hidden) { watchOff(w); wakeOff(w); }
            else { watchOn(w); wakeOn(w); ui.wNote.textContent = mt("resumed"); }
        } else if (!document.hidden && !w.raf) tick();
    });

    // =====================================================================
    // เปิด / ปิด
    // =====================================================================
    function startView(kind) {
        const token = ++loadToken;
        const prov = MapProvider[kind] || MapProvider.sketch;
        ui.attr.hidden = !prov.attribution;
        ui.msg.textContent = kind === "osm" ? mt("loading") : "";
        ui.msg.hidden = kind !== "osm";
        let done = false;
        const guard = setTimeout(function () { if (!done && token === loadToken) fallback(); }, LOAD_TIMEOUT + 500);
        prov.load().then(function () {
            if (token !== loadToken || sheet.hidden) return;
            view = prov.create(ui.map, {
                ready: function () {
                    if (token !== loadToken) return;
                    done = true; clearTimeout(guard);
                    ui.msg.hidden = true;
                    ui.msg.textContent = mt("pinHint");
                    view.setPins(regionPlaces(), select);
                    if (sel) { if (arrived) { view.drawRoute(sel.route); view.fitRoute(sel.route); } else view.overview(region); }
                    else view.overview(region);
                    toastHint();
                },
                fail: function () { if (token === loadToken) { done = true; clearTimeout(guard); fallback(); } }
            });
            if (kind !== "osm") { done = true; clearTimeout(guard); }
        }).catch(function () { if (token === loadToken) { done = true; clearTimeout(guard); fallback(); } });
    }
    let hinted = false;
    function toastHint() { if (!hinted && !sel) { hinted = true; ui.msg.hidden = false; setTimeout(function () { if (ui.msg.textContent === mt("pinHint")) ui.msg.hidden = true; }, 3500); } }
    // แผนสำรอง: บอกอย่างใจดี + รายการสถานที่ + ปุ่มไปแผนที่ภาพวาด · เดินเล่นยังได้ (ภาพเส้นทาง SVG)
    function fallback() {
        if (failedMap) return;
        failedMap = true;
        if (view) { try { view.destroy(); } catch (e) { /* ไม่เป็นไร */ } view = null; }
        ui.map.textContent = "";
        ui.msg.hidden = true;
        ui.attr.hidden = true;
        view = MapProvider.sketch.create(ui.map, {});
        sheet.classList.add("hm-failed");
        renderList();
        setList(true);
        if (sel && arrived) view.drawRoute(sel.route);
    }
    function open(id, from) {
        if (leaveExplore) leaveExplore();
        build();
        if (!sheet.hidden) { const q = id && byId(id); if (q && !walkState) select(q); return; }
        openFrom = from || document.activeElement;
        const p = id ? byId(id) : null;
        region = p ? p.region : (S.world === "trip" || S.place === "trip" ? "th" : region);
        sel = null; arrived = false; failedMap = false; listMode = false;
        sheet.classList.remove("hm-failed");
        ui.card.hidden = true; ui.real.hidden = true; ui.walk.hidden = true; ui.chips.hidden = false;
        if (ui.dest) { ui.dest.hidden = true; ui.chipDest.setAttribute("aria-pressed", "false"); }   // v31 regions
        preload();                                                 // v31 regions: provinces.json + attractions.json (เล็ก)
        renderTopbar();
        renderList();
        setList(false);
        sheet.hidden = false;
        document.documentElement.classList.add("hm-open");
        startView(PROVIDER === "google" ? "google" : "osm");
        if (p) select(p); else ui.close.focus();
    }
    // ===== v32 map design · manual exploration is separate from route/GPS tracking =====
    let leaveExplore = null;
    async function explorePlace(street = false, local = null, three = false) {
        const place = local || sel;
        if (!place || walkState || leaveExplore || !travelOK(place)) return;
        await loadAttr(true).catch(() => {});
        if ((!local && (place !== sel || ui.card.hidden)) || sheet.hidden || walkState || leaveExplore) return;
        const lead = artFor(place);
        const nearby = recsFor(regionKeyOf(place)).filter(a => a !== lead);
        const stage = ui.card.parentElement;
        const hidden = [ui.chips, ui.chipDest, ...stage.children].filter(e => !e.hidden);
        const pet = (WORLDS[S.world] || WORLDS.cat).pet;
        const stop = (three ? HikariScene3D : street ? HikariStreet : HikariExplore).start(stage, {
            center: [place.lng, place.lat], thai: place.region === "th", loadMapLibre, style: OSM_STYLE,
            credit: ui.attr, reduced, petImg, pinArt, attractions: G.attr || [],
            world: S.world, avatars: Object.fromEntries(Object.entries(WORLDS).map(([k,w]) => [k,img(w.pet.happy)])),
            id: place.id, name: pname(place), lang, back: mt("back"),
            pet, type: lead ? kind(lead) : "nature", lead, nearby, kind, aN,
            exit(next) {
                leaveExplore();
                if (next) pickAttr(next);
            }
        });
        hidden.forEach(e => e.inert = true);
        sheet.classList.add("hm-exploring");
        leaveExplore = function () {
            leaveExplore = null;
            stop();
            hidden.forEach(e => e.inert = false);
            sheet.classList.remove("hm-exploring");
            (local ? ui.chipDest : three ? ui.e3d : street ? ui.street : ui.explore).focus({ preventScroll: true });
        };
    }
    function close() {
        if (leaveExplore) leaveExplore();
        if (!sheet || sheet.hidden) return;
        if (walkState) stopWalk(true);
        loadToken++;
        if (view) { try { view.destroy(); } catch (e) { /* ไม่เป็นไร */ } view = null; }
        ui.map.textContent = "";
        sheet.hidden = true;
        document.documentElement.classList.remove("hm-open");
        sel = null; arrived = false;
        if (openFrom && openFrom.focus && document.contains(openFrom)) openFrom.focus();
        openFrom = null;
        if (typeof renderTop === "function") renderTop();
    }
    window.addEventListener("resize", function () { if (view && sheet && !sheet.hidden) view.resize(); });

    // =====================================================================
    // ทางเข้า: แผนที่ทริป (#mapSheet) + ตัวเลือก "ไปไหนกันดี" ของ HikariWorld (ไม่แก้ game.js / game-world.js)
    // =====================================================================
    function entryButton(cls) {
        const b = el("button", cls);
        b.type = "button";
        const ico = el("span", "hm-entry-ico", "🌍");
        ico.setAttribute("aria-hidden", "true");
        const s = el("span");
        s.append(el("b", "", mt("title")), el("small", "", mt("sub")));
        b.append(ico, s);
        return b;
    }
    (function hookTripMap() {
        const pick = document.getElementById("mapPick");
        if (!pick || pick.querySelector(".hm-entry")) return;
        const b = entryButton("hm-entry");
        b.addEventListener("click", function () {
            if (typeof closeMap === "function") closeMap();
            open(null, document.getElementById("mapBtn"));
        });
        const sub = pick.querySelector(".map-sub");
        if (sub && sub.nextSibling) pick.insertBefore(b, sub.nextSibling); else pick.appendChild(b);
    })();
    (function hookWorldPicker() {
        const list = document.getElementById("wPickList");
        if (!list || typeof MutationObserver === "undefined") return;
        function add() {
            if (!list.children.length || list.querySelector(".hm-pick-item")) return;
            const b = entryButton("w-pick-item hm-pick-item");
            b.addEventListener("click", function () {
                const ps = document.getElementById("wPickSheet");
                if (ps) ps.hidden = true;
                open(null, document.querySelector(".w-go") || null);
            });
            list.appendChild(b);
        }
        new MutationObserver(add).observe(list, { childList: true });
        add();
    })();


    // ===== v31 regions =====
    // เลือกจุดหมาย: ทุกจังหวัด / อำเภอ (เขต) / ตำบล (แขวง) ของไทย + รัฐ/จังหวัด และเมืองของประเทศอื่น
    // - ข้อมูลอยู่ใน geo/ (สร้างด้วย tools/geo-build.py) โหลดด้วย fetch เมื่อใช้เท่านั้น แล้วเก็บไว้ในหน่วยความจำ
    // - จุดหมาย = "สถานที่ชั่วคราว" { id, dyn, region, lat, lng, name, fact, route, routeKm } ใช้การ์ด + การเดินเดิมทั้งหมด
    // - id ที่ส่งใน hikari:place-arrived: th-p<ID> th-d<ID> th-s<ID> w-<CC>-s<ID> w-<CC>-c<ID> a-<attrId> (ที่คัดไว้ 40 แห่งใช้ id เดิม)
    // - เซฟ: S.regionStamps = { th: {p:{}, d:{}, s:{}}, w: { CC: {s:{}, c:{}} }, a: {}, m: {} }  (ค่า 1 = มาแล้ว · m = ของขวัญที่รับแล้ว)
    //   ไม่เก็บพิกัดของผู้เล่น · เดินที่ไหนในจังหวัดก็นับเป็นแสตมป์จังหวัดนั้น
    // - ตั๋ว: ตอนนี้ฟรีทุกที่ (TICKET_MODE = "free") ดู ticketAllows()
    // ข้อมูล: thai-province-data by kongvut (MIT) · countries-states-cities-database by dr5hn (ODbL-1.0) · ชื่อประเทศจาก Unicode CLDR
    const GEO = "geo/";
    // ตั๋วเที่ยวต่างประเทศ (อนาคต): ตอนนี้ทุกภูมิภาคฟรี ห้ามสร้างระบบจ่ายเงินในไฟล์นี้
    // ถ้าวันหนึ่งจะเก็บค่าตั๋ว ต้องตรวจสิทธิ์ที่เซิร์ฟเวอร์ (ห้ามเชื่อค่าในเครื่อง) แล้วค่อยเปลี่ยน TICKET_MODE และ ticketAllows()
    // ไทยฟรีเสมอ · ความช่วยเหลือ/การเดินเล่นพื้นฐานต้องไม่ถูกล็อก · ไม่ขายของตอนผู้เล่นอยู่ในช่วงใจไม่ไหว (HikariSafety.inDistress)
    const TICKET_MODE = "free";
    function ticketAllows(dest) { if (TICKET_MODE === "free" || !dest || dest.region === "th") return true; return true; }
    const MILES = [[1, 1], [10, 1], [25, 2], [50, 2], [77, 3]];       // [จำนวนจังหวัด, แสง] รับได้ครั้งเดียว · เจ้าของ: ไม่เกิน 3 แสงต่อครั้ง
    const TH_ALL = { p: 77, d: 928, s: 7436 };                         // ค่าเริ่มต้น (แทนด้วยค่าจริงจาก provinces.json เมื่อโหลดแล้ว)
    const LIDX = { th: 0, en: 1, zh: 2, hi: 3, es: 4, fr: 5, ar: 6, pt: 7, ru: 8, ja: 9 };
    const RX = {
        th: { dest: "เลือกจุดหมาย", searchPh: "ค้นหาจังหวัด อำเภอ ตำบล หรือประเทศ", browse: "หรือค่อย ๆ เลือกจากรายการ", nProv: "{n} จังหวัด", nDist: "{n} อำเภอ", nSub: "{n} ตำบล", nCountries: "{n} ประเทศ", nStates: "{n} รัฐ/จังหวัด", nCities: "{n} เมือง", kProv: "จังหวัด", kDist: "อำเภอ", kKhet: "เขต", kSub: "ตำบล", kKhwaeng: "แขวง", kCountry: "ประเทศ", kState: "รัฐ/จังหวัด", kCity: "เมือง", kAttr: "ที่เที่ยว", hProv: "จังหวัด", hDist: "อำเภอ / เขต", hSub: "ตำบล / แขวง", hCountry: "ประเทศ", hState: "รัฐ / จังหวัด", hCity: "เมืองและอำเภอ", rec: "ที่เที่ยวแนะนำ", noRec: "ยังไม่มีที่เที่ยวแนะนำแถวนี้ เดินเล่นรอบ ๆ ก็ดีเหมือนกันนะ", walkHere: "เดินเล่นที่นี่", loadingData: "กำลังเปิดรายชื่อสถานที่…", loadFail: "ตอนนี้เปิดรายชื่อสถานที่ไม่ได้ ไม่เป็นไรนะ ลองใหม่อีกครั้งได้เลย", retry: "ลองอีกครั้ง", noResult: "ยังหาไม่เจอ ลองพิมพ์สั้นลงหน่อย หรือเลือกจากรายการก็ได้", passport: "พาสปอร์ต", ppProv: "จังหวัด {n}/{all}", ppDist: "อำเภอ/เขต {n}/{all}", ppSub: "ตำบล/แขวง {n}/{all}", ppAbroad: "ต่างประเทศ {c} ประเทศ · {s} รัฐ/จังหวัด", ppOpen: "ดูแสตมป์จังหวัด", ppMiles: "มีของขวัญเล็ก ๆ เมื่อได้แสตมป์ครบ 1 · 10 · 25 · 50 · 77 จังหวัด ไม่ต้องรีบ ไปเมื่อพร้อมก็พอ", mile: "แสตมป์ครบ {n} จังหวัด รับของขวัญ +{g} แสง", stampNew: "แสตมป์ใหม่: {place}", dataCredit: "ข้อมูลสถานที่" },
        en: { dest: "Choose a destination", searchPh: "Search a province, district, town or country", browse: "Or browse at your own pace", nProv: "{n} provinces", nDist: "{n} districts", nSub: "{n} subdistricts", nCountries: "{n} countries", nStates: "{n} states/provinces", nCities: "{n} towns", kProv: "Province", kDist: "District", kKhet: "District (khet)", kSub: "Subdistrict", kKhwaeng: "Subdistrict (khwaeng)", kCountry: "Country", kState: "State/province", kCity: "Town", kAttr: "Place to visit", hProv: "Provinces", hDist: "Districts", hSub: "Subdistricts", hCountry: "Countries", hState: "States / provinces", hCity: "Towns and districts", rec: "Recommended places", noRec: "No recommended places here yet. A walk around is lovely too.", walkHere: "Walk here", loadingData: "Opening the place list…", loadFail: "The place list can't open right now. That's okay, you can try again any time.", retry: "Try again", noResult: "Nothing found yet. Try a shorter name, or browse the list.", passport: "Passport", ppProv: "Provinces {n}/{all}", ppDist: "Districts {n}/{all}", ppSub: "Subdistricts {n}/{all}", ppAbroad: "Abroad: {c} countries · {s} states/provinces", ppOpen: "See province stamps", ppMiles: "A small gift when you reach 1 · 10 · 25 · 50 · 77 provinces. No rush, go whenever you like.", mile: "{n} province stamps! A small gift: +{g} light", stampNew: "New stamp: {place}", dataCredit: "Place data" },
        zh: { dest: "选择目的地", searchPh: "搜索府、县、乡镇或国家", browse: "或者慢慢从列表中选", nProv: "{n} 个府", nDist: "{n} 个县", nSub: "{n} 个乡镇", nCountries: "{n} 个国家", nStates: "{n} 个州/省", nCities: "{n} 个城镇", kProv: "府", kDist: "县", kKhet: "区", kSub: "乡镇", kKhwaeng: "街道", kCountry: "国家", kState: "州/省", kCity: "城镇", kAttr: "景点", hProv: "府", hDist: "县 / 区", hSub: "乡镇 / 街道", hCountry: "国家", hState: "州 / 省", hCity: "城镇和区县", rec: "推荐景点", noRec: "这里还没有推荐景点，随便走走也很好。", walkHere: "在这里散步", loadingData: "正在打开地点列表…", loadFail: "地点列表暂时打不开，没关系，随时可以再试一次。", retry: "再试一次", noResult: "还没找到，试试短一点的名字，或从列表中选择。", passport: "护照", ppProv: "府 {n}/{all}", ppDist: "县/区 {n}/{all}", ppSub: "乡镇/街道 {n}/{all}", ppAbroad: "国外：{c} 个国家 · {s} 个州/省", ppOpen: "查看各府印章", ppMiles: "集满 1 · 10 · 25 · 50 · 77 个府时有小礼物。不用急，想去的时候再去。", mile: "已集满 {n} 个府的印章！小礼物：+{g} 光", stampNew: "新印章：{place}", dataCredit: "地点数据" },
        hi: { dest: "मंज़िल चुनें", searchPh: "प्रांत, ज़िला, कस्बा या देश खोजें", browse: "या आराम से सूची में से चुनें", nProv: "{n} प्रांत", nDist: "{n} ज़िले", nSub: "{n} उप-ज़िले", nCountries: "{n} देश", nStates: "{n} राज्य/प्रांत", nCities: "{n} कस्बे", kProv: "प्रांत", kDist: "ज़िला", kKhet: "ज़िला (खेत)", kSub: "उप-ज़िला", kKhwaeng: "उप-ज़िला (ख्वाएंग)", kCountry: "देश", kState: "राज्य/प्रांत", kCity: "कस्बा", kAttr: "घूमने की जगह", hProv: "प्रांत", hDist: "ज़िले", hSub: "उप-ज़िले", hCountry: "देश", hState: "राज्य / प्रांत", hCity: "कस्बे और ज़िले", rec: "घूमने की सुझाई जगहें", noRec: "यहाँ अभी कोई सुझाई जगह नहीं है। आसपास सैर करना भी अच्छा है।", walkHere: "यहाँ सैर करें", loadingData: "जगहों की सूची खुल रही है…", loadFail: "अभी जगहों की सूची नहीं खुल पा रही। कोई बात नहीं, कभी भी फिर से कोशिश करें।", retry: "फिर से कोशिश करें", noResult: "अभी कुछ नहीं मिला। छोटा नाम लिखकर देखें या सूची से चुनें।", passport: "पासपोर्ट", ppProv: "प्रांत {n}/{all}", ppDist: "ज़िले {n}/{all}", ppSub: "उप-ज़िले {n}/{all}", ppAbroad: "विदेश: {c} देश · {s} राज्य/प्रांत", ppOpen: "प्रांतों के स्टैम्प देखें", ppMiles: "1 · 10 · 25 · 50 · 77 प्रांत पूरे होने पर एक छोटा तोहफ़ा। कोई जल्दी नहीं, जब मन हो तब जाएँ।", mile: "{n} प्रांतों के स्टैम्प! छोटा तोहफ़ा: +{g} रोशनी", stampNew: "नया स्टैम्प: {place}", dataCredit: "जगहों का डेटा" },
        es: { dest: "Elige un destino", searchPh: "Busca una provincia, distrito, pueblo o país", browse: "O explora la lista con calma", nProv: "{n} provincias", nDist: "{n} distritos", nSub: "{n} subdistritos", nCountries: "{n} países", nStates: "{n} estados/provincias", nCities: "{n} localidades", kProv: "Provincia", kDist: "Distrito", kKhet: "Distrito (khet)", kSub: "Subdistrito", kKhwaeng: "Subdistrito (khwaeng)", kCountry: "País", kState: "Estado/provincia", kCity: "Localidad", kAttr: "Lugar para visitar", hProv: "Provincias", hDist: "Distritos", hSub: "Subdistritos", hCountry: "Países", hState: "Estados / provincias", hCity: "Localidades y distritos", rec: "Lugares recomendados", noRec: "Aún no hay lugares recomendados aquí. Pasear por la zona también es bonito.", walkHere: "Pasear aquí", loadingData: "Abriendo la lista de lugares…", loadFail: "La lista de lugares no se puede abrir ahora. No pasa nada, puedes intentarlo de nuevo cuando quieras.", retry: "Intentar de nuevo", noResult: "Aún no hay resultados. Prueba con un nombre más corto o explora la lista.", passport: "Pasaporte", ppProv: "Provincias {n}/{all}", ppDist: "Distritos {n}/{all}", ppSub: "Subdistritos {n}/{all}", ppAbroad: "En el extranjero: {c} países · {s} estados/provincias", ppOpen: "Ver sellos de provincias", ppMiles: "Un pequeño regalo al llegar a 1 · 10 · 25 · 50 · 77 provincias. Sin prisa, ve cuando te apetezca.", mile: "¡{n} sellos de provincia! Un pequeño regalo: +{g} luz", stampNew: "Nuevo sello: {place}", dataCredit: "Datos de lugares" },
        fr: { dest: "Choisir une destination", searchPh: "Cherche une province, un district, une ville ou un pays", browse: "Ou parcours la liste à ton rythme", nProv: "{n} provinces", nDist: "{n} districts", nSub: "{n} sous-districts", nCountries: "{n} pays", nStates: "{n} États/provinces", nCities: "{n} villes", kProv: "Province", kDist: "District", kKhet: "District (khet)", kSub: "Sous-district", kKhwaeng: "Sous-district (khwaeng)", kCountry: "Pays", kState: "État/province", kCity: "Ville", kAttr: "Lieu à visiter", hProv: "Provinces", hDist: "Districts", hSub: "Sous-districts", hCountry: "Pays", hState: "États / provinces", hCity: "Villes et districts", rec: "Lieux recommandés", noRec: "Pas encore de lieu recommandé ici. Une balade dans le coin, c'est bien aussi.", walkHere: "Se promener ici", loadingData: "Ouverture de la liste des lieux…", loadFail: "La liste des lieux ne peut pas s'ouvrir pour l'instant. Ce n'est pas grave, tu peux réessayer quand tu veux.", retry: "Réessayer", noResult: "Rien trouvé pour l'instant. Essaie un nom plus court ou parcours la liste.", passport: "Passeport", ppProv: "Provinces {n}/{all}", ppDist: "Districts {n}/{all}", ppSub: "Sous-districts {n}/{all}", ppAbroad: "À l'étranger : {c} pays · {s} États/provinces", ppOpen: "Voir les tampons des provinces", ppMiles: "Un petit cadeau à 1 · 10 · 25 · 50 · 77 provinces. Rien ne presse, vas-y quand tu veux.", mile: "{n} tampons de province ! Petit cadeau : +{g} lumière", stampNew: "Nouveau tampon : {place}", dataCredit: "Données des lieux" },
        ar: { dest: "اختر وجهة", searchPh: "ابحث عن مقاطعة أو منطقة أو بلدة أو دولة", browse: "أو تصفّح القائمة على مهلك", nProv: "{n} مقاطعة", nDist: "{n} منطقة", nSub: "{n} منطقة فرعية", nCountries: "{n} دولة", nStates: "{n} ولاية/مقاطعة", nCities: "{n} بلدة", kProv: "مقاطعة", kDist: "منطقة", kKhet: "منطقة (خيت)", kSub: "منطقة فرعية", kKhwaeng: "منطقة فرعية (خوينغ)", kCountry: "دولة", kState: "ولاية/مقاطعة", kCity: "بلدة", kAttr: "مكان للزيارة", hProv: "المقاطعات", hDist: "المناطق", hSub: "المناطق الفرعية", hCountry: "الدول", hState: "الولايات / المقاطعات", hCity: "البلدات والمناطق", rec: "أماكن مقترحة", noRec: "لا توجد أماكن مقترحة هنا بعد. التنزّه في الجوار جميل أيضًا.", walkHere: "تنزّه هنا", loadingData: "جارٍ فتح قائمة الأماكن…", loadFail: "لا يمكن فتح قائمة الأماكن الآن. لا بأس، يمكنك المحاولة مجددًا في أي وقت.", retry: "حاول مجددًا", noResult: "لم نجد شيئًا بعد. جرّب اسمًا أقصر أو تصفّح القائمة.", passport: "جواز السفر", ppProv: "المقاطعات {n}/{all}", ppDist: "المناطق {n}/{all}", ppSub: "المناطق الفرعية {n}/{all}", ppAbroad: "في الخارج: {c} دولة · {s} ولاية/مقاطعة", ppOpen: "عرض أختام المقاطعات", ppMiles: "هدية صغيرة عند الوصول إلى 1 · 10 · 25 · 50 · 77 مقاطعة. لا عجلة، اذهب متى شئت.", mile: "{n} أختام مقاطعات! هدية صغيرة: +{g} نور", stampNew: "ختم جديد: {place}", dataCredit: "بيانات الأماكن" },
        pt: { dest: "Escolha um destino", searchPh: "Busque uma província, distrito, cidade ou país", browse: "Ou explore a lista com calma", nProv: "{n} províncias", nDist: "{n} distritos", nSub: "{n} subdistritos", nCountries: "{n} países", nStates: "{n} estados/províncias", nCities: "{n} cidades", kProv: "Província", kDist: "Distrito", kKhet: "Distrito (khet)", kSub: "Subdistrito", kKhwaeng: "Subdistrito (khwaeng)", kCountry: "País", kState: "Estado/província", kCity: "Cidade", kAttr: "Lugar para visitar", hProv: "Províncias", hDist: "Distritos", hSub: "Subdistritos", hCountry: "Países", hState: "Estados / províncias", hCity: "Cidades e distritos", rec: "Lugares recomendados", noRec: "Ainda não há lugares recomendados aqui. Passear pela região também é ótimo.", walkHere: "Passear aqui", loadingData: "Abrindo a lista de lugares…", loadFail: "A lista de lugares não abre agora. Tudo bem, você pode tentar de novo quando quiser.", retry: "Tentar de novo", noResult: "Nada encontrado ainda. Tente um nome mais curto ou explore a lista.", passport: "Passaporte", ppProv: "Províncias {n}/{all}", ppDist: "Distritos {n}/{all}", ppSub: "Subdistritos {n}/{all}", ppAbroad: "No exterior: {c} países · {s} estados/províncias", ppOpen: "Ver selos das províncias", ppMiles: "Um presentinho ao chegar a 1 · 10 · 25 · 50 · 77 províncias. Sem pressa, vá quando quiser.", mile: "{n} selos de província! Um presentinho: +{g} luz", stampNew: "Novo selo: {place}", dataCredit: "Dados dos lugares" },
        ru: { dest: "Выбрать место", searchPh: "Найдите провинцию, район, город или страну", browse: "Или спокойно выберите из списка", nProv: "провинций: {n}", nDist: "районов: {n}", nSub: "подрайонов: {n}", nCountries: "стран: {n}", nStates: "регионов: {n}", nCities: "городов: {n}", kProv: "Провинция", kDist: "Район", kKhet: "Район (кхет)", kSub: "Подрайон", kKhwaeng: "Подрайон (кхуэнг)", kCountry: "Страна", kState: "Регион", kCity: "Город", kAttr: "Интересное место", hProv: "Провинции", hDist: "Районы", hSub: "Подрайоны", hCountry: "Страны", hState: "Регионы", hCity: "Города и районы", rec: "Рекомендуемые места", noRec: "Здесь пока нет рекомендуемых мест. Прогулка по округе — тоже хорошо.", walkHere: "Погулять здесь", loadingData: "Открываем список мест…", loadFail: "Список мест сейчас не открывается. Ничего страшного, можно попробовать снова в любое время.", retry: "Попробовать снова", noResult: "Пока ничего не нашлось. Попробуйте название покороче или выберите из списка.", passport: "Паспорт", ppProv: "Провинции {n}/{all}", ppDist: "Районы {n}/{all}", ppSub: "Подрайоны {n}/{all}", ppAbroad: "За границей: стран {c} · регионов {s}", ppOpen: "Посмотреть штампы провинций", ppMiles: "Маленький подарок за 1 · 10 · 25 · 50 · 77 провинций. Спешить некуда, отправляйтесь, когда захочется.", mile: "Штампов провинций: {n}! Маленький подарок: +{g} света", stampNew: "Новый штамп: {place}", dataCredit: "Данные о местах" },
        ja: { dest: "行き先をえらぶ", searchPh: "県・郡・町・国の名前でさがす", browse: "またはリストからゆっくりえらぶ", nProv: "{n}県", nDist: "{n}郡", nSub: "{n}町", nCountries: "{n}か国", nStates: "{n}州・地域", nCities: "{n}都市", kProv: "県", kDist: "郡", kKhet: "区", kSub: "町", kKhwaeng: "地区", kCountry: "国", kState: "州・地域", kCity: "都市", kAttr: "見どころ", hProv: "県", hDist: "郡・区", hSub: "町・地区", hCountry: "国", hState: "州・地域", hCity: "都市・地区", rec: "おすすめの見どころ", noRec: "ここにはまだおすすめがありません。まわりをのんびり歩くのもすてきです。", walkHere: "ここを散歩する", loadingData: "場所のリストをひらいています…", loadFail: "いま場所のリストをひらけません。だいじょうぶ、いつでもまた試せます。", retry: "もう一度ためす", noResult: "まだ見つかりません。短い名前で試すか、リストからえらんでください。", passport: "パスポート", ppProv: "県 {n}/{all}", ppDist: "郡・区 {n}/{all}", ppSub: "町・地区 {n}/{all}", ppAbroad: "海外：{c}か国 · {s}州・地域", ppOpen: "県のスタンプを見る", ppMiles: "1 · 10 · 25 · 50 · 77県で小さなプレゼント。急がなくて大丈夫、行きたいときに。", mile: "{n}県のスタンプ！小さなプレゼント：+{g} ひかり", stampNew: "新しいスタンプ：{place}", dataCredit: "場所のデータ" }
    };
    // ประเภทที่เที่ยว (ป้ายสั้น 10 ภาษา: th en zh hi es fr ar pt ru ja)
    const TYPES = {
        temple: ["วัด", "Temple", "寺庙", "मंदिर", "Templo", "Temple", "معبد", "Templo", "Храм", "寺院"],
        worship: ["ศาสนสถาน", "Place of worship", "宗教场所", "पूजा स्थल", "Lugar de culto", "Lieu de culte", "دار عبادة", "Local de culto", "Святыня", "宗教施設"],
        beach: ["ชายหาด", "Beach", "海滩", "समुद्र तट", "Playa", "Plage", "شاطئ", "Praia", "Пляж", "ビーチ"],
        mountain: ["ภูเขา", "Mountain", "山", "पहाड़", "Montaña", "Montagne", "جبل", "Montanha", "Гора", "山"],
        waterfall: ["น้ำตก", "Waterfall", "瀑布", "झरना", "Cascada", "Cascade", "شلال", "Cachoeira", "Водопад", "滝"],
        market: ["ตลาด", "Market", "市场", "बाज़ार", "Mercado", "Marché", "سوق", "Mercado", "Рынок", "市場"],
        park: ["อุทยาน", "Park", "公园", "उद्यान", "Parque", "Parc", "حديقة", "Parque", "Парк", "公園"],
        oldtown: ["เมืองเก่า", "Old town", "古城", "पुराना शहर", "Casco antiguo", "Vieille ville", "المدينة القديمة", "Centro histórico", "Старый город", "旧市街"],
        museum: ["พิพิธภัณฑ์", "Museum", "博物馆", "संग्रहालय", "Museo", "Musée", "متحف", "Museu", "Музей", "博物館"],
        viewpoint: ["จุดชมวิว", "Viewpoint", "观景点", "व्यू पॉइंट", "Mirador", "Point de vue", "نقطة مشاهدة", "Mirante", "Смотровая площадка", "展望スポット"],
        island: ["เกาะ", "Island", "岛屿", "द्वीप", "Isla", "Île", "جزيرة", "Ilha", "Остров", "島"],
        lake: ["แหล่งน้ำ", "Lake", "湖泊", "झील", "Lago", "Lac", "بحيرة", "Lago", "Озеро", "湖"],
        river: ["ริมน้ำ", "Riverside", "河畔", "नदी किनारा", "Ribera", "Bord de l'eau", "ضفة النهر", "Beira-rio", "Набережная", "水辺"],
        cave: ["ถ้ำ", "Cave", "洞穴", "गुफा", "Cueva", "Grotte", "كهف", "Caverna", "Пещера", "洞窟"],
        historic: ["โบราณสถาน", "Historic site", "历史遗迹", "ऐतिहासिक स्थल", "Sitio histórico", "Site historique", "موقع تاريخي", "Sítio histórico", "Историческое место", "史跡"],
        garden: ["สวน", "Garden", "花园", "बगीचा", "Jardín", "Jardin", "حديقة نباتات", "Jardim", "Сад", "庭園"],
        landmark: ["แลนด์มาร์ก", "Landmark", "地标", "प्रसिद्ध स्थल", "Lugar emblemático", "Lieu emblématique", "معلم بارز", "Marco", "Достопримечательность", "ランドマーク"],
        bridge: ["สะพาน", "Bridge", "桥", "पुल", "Puente", "Pont", "جسر", "Ponte", "Мост", "橋"],
        nature: ["ธรรมชาติ", "Nature", "自然景观", "प्राकृतिक स्थल", "Naturaleza", "Nature", "طبيعة", "Natureza", "Природа", "自然"],
        curated: ["เส้นทางเดินเล่น", "Walking route", "散步路线", "सैर का रास्ता", "Ruta de paseo", "Balade", "مسار نزهة", "Trilha de passeio", "Маршрут прогулки", "散歩コース"]
    };
    function rt(key, v) {
        let s = (RX[lang] && RX[lang][key] !== undefined) ? RX[lang][key] : (RX.en[key] !== undefined ? RX.en[key] : key);
        for (const k in v || {}) s = s.split("{" + k + "}").join(v[k]);
        return s;
    }
    function typeLabel(t) { const r = TYPES[t]; return r ? (r[LIDX[lang]] || r[1]) : ""; }
    // ชื่อ: ภาษาผู้เล่น → en → th/ชื่อท้องถิ่น
    function thN(th, en) { return lang === "th" ? (th || en) : (en || th); }
    function wN(o) { return (o && (o[lang] || o.en || o.n)) || ""; }
    function cN(row) { return (row && row[1] && (row[1][LIDX[lang]] || row[1][1])) || (row && row[0]) || ""; }
    // ===== v32 map design =====
    // The 40 original routes have a shared "curated" type in the data.
    const sceneTypes = {
        "doi-inthanon": "mountain",
        "krabi": "beach",
        "erawan-waterfall": "waterfall",
        "lopburi-sunflower": "garden",
        "floating-market": "market",
        "phu-chi-fa": "viewpoint",
        "chiang-mai-yi-peng": "temple",
        "ayutthaya": "historic",
        "khao-yai": "park",
        "phang-nga": "island",
        "bangkok-chao-phraya": "river",
        "bangkok-lumphini": "park",
        "chiang-rai-white-temple": "temple",
        "sukhothai": "historic",
        "pai": "mountain",
        "koh-samui": "island",
        "hua-hin": "beach",
        "nan": "oldtown",
        "khao-sok": "lake",
        "phuket-old-town": "oldtown",
        "kyoto-philosophers-path": "river",
        "tokyo-shinjuku-gyoen": "garden",
        "seoul-namsan": "viewpoint",
        "taipei-elephant-mountain": "mountain",
        "singapore-gardens-by-the-bay": "garden",
        "bali-ubud-rice-terraces": "nature",
        "hanoi-hoan-kiem": "lake",
        "luang-prabang": "temple",
        "sydney-bondi-coogee": "beach",
        "queenstown": "lake",
        "paris-seine": "river",
        "london-hyde-park": "park",
        "lucerne": "lake",
        "santorini": "island",
        "thingvellir": "nature",
        "new-york-central-park": "park",
        "lake-louise": "lake",
        "rio-copacabana": "beach",
        "cape-town-table-mountain": "mountain",
        "marrakech": "market"
    };
    function kind(a) { return sceneTypes[a[0]] || a[3]; }
    function artFor(p) {
        const id = p.dyn ? p.dyn.aid : p.id;
        return (G.attr || []).find(a => a[0] === id) || recsFor(regionKeyOf(p))[0];
    }
    function illustration(src, cls) {
        const im = el("img", cls);
        im.alt = "";
        im.loading = "lazy";
        im.src = src;
        im.onerror = function () { im.remove(); };
        return im;
    }
    function sceneFor(a) {
        return img("bg_type_" + (a ? kind(a) : "nature"));
    }
    function drawCover(box, a) {
        if (!a) return;
        const cover = illustration(a[9] ? img("attr/" + a[0]) : sceneFor(a), "hm-cover");
        box.prepend(cover);
    }
    function pinArt(type) {
        const icon = el("span", "hm-pin-art");
        icon.style.setProperty("--pin", HikariStreet.color(type));
        icon.appendChild(illustration(img("attr/type_" + type), "hm-symbol"));
        icon.setAttribute("aria-hidden", "true");
        return icon;
    }
    // Keep the overview light. Reserve space for the original routes first.
    function nearbyPins(map, ml, list) {
        if (!list.length || map.getZoom() < 7 || !G.attr) return [];
        const thai = list[0].region === "th", bounds = map.getBounds();
        const occupied = list.map(p => map.project([p.lng, p.lat]));
        const markers = [];
        G.attr.forEach(a => {
            const loc = [a[5], a[4]];
            if (a[8] || a[6].startsWith("th-") !== thai || !bounds.contains(loc)) return;
            const pt = map.project(loc);
            if (occupied.some(q => Math.abs(pt.x - q.x) < 44 && Math.abs(pt.y - q.y) < 44)) return;
            occupied.push(pt);
            const b = el("button", "hm-pin hm-near" + (RS().a[a[0]] ? " got" : ""));
            b.type = "button";
            b.dataset.id = a[0];
            b.setAttribute("aria-label", aN(a) + " · " + typeLabel(a[3]));
            b.appendChild(pinArt(kind(a)));
            b.addEventListener("click", e => { e.stopPropagation(); if (!walkState) pickAttr(a); });
            markers.push(new ml.Marker({ element: b, anchor: "bottom" }).setLngLat(loc).addTo(map));
        });
        return markers;
    }
    function aN(a) { return (lang === "th" && a[1]) || (G.names[a[0]] || {})[lang] || a[2] || a[1]; }
    function coll(a, b) { try { return a.localeCompare(b, lang); } catch (e) { return a < b ? -1 : 1; } }

    // ---------- โหลดข้อมูล (fetch ครั้งเดียว เก็บไว้ในหน่วยความจำ · พลาดแล้วลองใหม่ได้) ----------
    const cache = {};
    function getJSON(path) {
        if (cache[path]) return cache[path];
        const p = fetch(GEO + path, { cache: "force-cache" }).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
        cache[path] = p;
        p.catch(function () { delete cache[path]; });
        return p;
    }
    const G = { names: {}, prov: null, provById: {}, countries: null, cById: {}, attr: null, thIdx: null, wIdx: null, prov2: {}, cc2: {}, distPid: {} };
    function loadProv() {
        return getJSON("th/provinces.json").then(function (d) {
            if (!G.prov) {
                G.prov = d.p;
                d.p.forEach(function (r) { G.provById[r[0]] = r; });
                TH_ALL.d = d.p.reduce(function (s, r) { return s + r[5]; }, 0);
                TH_ALL.s = d.p.reduce(function (s, r) { return s + r[6]; }, 0);
                TH_ALL.p = d.p.length;
            }
            return G.prov;
        });
    }
    function loadCountries() { return getJSON("world/countries.json").then(function (d) { if (!G.countries) { G.countries = d.c; d.c.forEach(function (r) { G.cById[r[0]] = r; }); } return G.countries; }); }
    function loadAttr(searching) {
        return Promise.all([getJSON("attractions.json"), searching || (lang !== "th" && lang !== "en") ? getJSON("attractions-i18n.json").catch(() => ({})) : G.names])
            .then(function ([d, names]) {
                if (!G.attr) G.attr = d.a;
                G.names = names;
                return G.attr;
            });
    }
    function loadP(pid) { return getJSON("th/p" + pid + ".json").then(function (d) { G.prov2[pid] = d; return d; }); }
    function loadCC(cc) {
        return getJSON("world/" + cc + ".json").then(function (d) {
            if (!G.cc2[cc]) { G.cc2[cc] = d; addCitiesToIndex(cc, d); }
            return d;
        });
    }
    function loadSearch() {
        return Promise.all([loadProv(), loadCountries(), loadAttr(true), getJSON("th/search.json"), getJSON("world/search.json")]).then(function (r) {
            if (!G.thIdx) buildIndex(r[3], r[4]);
            return true;
        });
    }

    // ---------- ค้นหา (ไม่สนตัวพิมพ์ เครื่องหมายกำกับ วรรณยุกต์ ช่องว่าง) ----------
    function norm(s) {
        return String(s || "").normalize("NFKD").replace(/[̀-ͯัิ-ฺ็-๎ऀ-ःऺ-ॏॢॣً-゙゚ٰٟ]/g, "")
            .toLowerCase().replace(/[\s\-'’‘.,()·_\/]/g, "");
    }
    function cleanQ(q) {
        return String(q || "").trim().replace(/^(จังหวัด|จ\.|อำเภอ|อ\.|เขต|ตำบล|ต\.|แขวง|changwat|amphoe|khet|tambon|khwaeng)\s*/i, "");
    }
    function entry(k, id, names, extra) {
        const keys = [];
        names.forEach(function (n) { const x = norm(n); if (x && keys.indexOf(x) < 0) keys.push(x); });
        return Object.assign({ k: k, id: id, keys: keys }, extra || {});
    }
    function buildIndex(ths, ws) {
        const idx = [];
        G.prov.forEach(function (r) { idx.push(entry("tp", r[0], [r[1], r[2]], { row: r })); });
        ths.d.forEach(function (r) { G.distPid[r[0]] = r[1]; idx.push(entry("td", r[0], [r[2], r[3]], { pid: r[1], th: r[2], en: r[3] })); });
        ths.s.forEach(function (r) { idx.push(entry("ts", r[0], [r[2], r[3]], { did: r[1], th: r[2], en: r[3] })); });
        G.countries.forEach(function (r) { idx.push(entry("wc", r[0], r[1].concat([r[0]]), { row: r })); });
        ws.s.forEach(function (r) { const ns = []; for (const k in r[2]) ns.push(r[2][k]); idx.push(entry("ws", r[0], ns, { cc: r[1], nm: r[2] })); });
        G.attr.forEach(function (a) { idx.push(entry("a", a[0], [a[1], a[2]].concat(Object.values(G.names[a[0]] || {})), { a: a })); });
        G.thIdx = idx;
        Object.keys(G.cc2).forEach(function (cc) { addCitiesToIndex(cc, G.cc2[cc]); });
    }
    function addCitiesToIndex(cc, d) {
        if (!G.thIdx || G.thIdx.some(function (e) { return e.k === "city" && e.cc === cc; })) return;
        d.s.forEach(function (s) {
            s[4].forEach(function (c) {
                const ns = []; for (const k in c[1]) ns.push(c[1][k]);
                G.thIdx.push(entry("city", c[0], ns, { cc: cc, st: s, c: c }));
            });
        });
    }
    function lev(a, b) {           // ระยะแก้คำ (สั้น ๆ เท่านั้น)
        const m = a.length, n = b.length;
        let prev = []; for (let j = 0; j <= n; j++) prev[j] = j;
        for (let i = 1; i <= m; i++) {
            const cur = [i];
            for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
            prev = cur;
        }
        return prev[n];
    }
    const KW = { tp: 9, wc: 8, ws: 6, a: 5, td: 4, city: 3, ts: 2 };
    function search(q) {
        const nq = norm(cleanQ(q));
        if (!nq || !G.thIdx) return [];
        const out = [];
        G.thIdx.forEach(function (e) {
            let best = 0;
            for (let i = 0; i < e.keys.length; i++) {
                const k = e.keys[i];
                let s = 0;
                if (k === nq) s = 100;
                else if (k.indexOf(nq) === 0) s = 80;
                else if (nq.length >= 2 && k.indexOf(nq) > 0) s = 60;
                else if (nq.length >= 4 && Math.abs(k.length - nq.length) <= 3 && lev(nq, k.slice(0, nq.length)) <= 1) s = 40;
                if (s > best) best = s;
                if (best === 100) break;
            }
            if (best) out.push({ e: e, s: best + (KW[e.k] || 0) });
        });
        out.sort(function (a, b) { return b.s - a.s || a.e.keys[0].length - b.e.keys[0].length; });
        return out.slice(0, 30).map(function (x) { return x.e; });
    }

    // ---------- สร้างจุดหมาย (สถานที่ชั่วคราว) + เส้นทางวงรอบเบา ๆ ----------
    function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
    function rng(seed) { let x = seed || 1; return function () { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
    // วงรอบยาว ~0.8–1.5 กม. รอบจุดกลาง (startAt = เริ่มที่จุดนั้นพอดี เช่นที่เที่ยว)
    function loopRoute(id, lat, lng, startAt) {
        const R = rng(hash(id)), L = 800 + R() * 700, r = L / (2 * Math.PI);
        const n = 10, a0 = R() * Math.PI * 2, mLat = 1 / 111320, mLng = 1 / (111320 * Math.max(0.2, Math.cos(lat * Math.PI / 180)));
        let cLat = lat, cLng = lng;
        if (startAt) { cLat = lat - Math.sin(a0) * r * mLat; cLng = lng - Math.cos(a0) * r * mLng; }
        const pts = [];
        for (let i = 0; i <= n; i++) {
            const a = a0 + (i / n) * Math.PI * 2, k = (i === 0 || i === n) ? 1 : 0.88 + R() * 0.24;
            pts.push([+(cLat + Math.sin(a) * r * k * mLat).toFixed(6), +(cLng + Math.cos(a) * r * k * mLng).toFixed(6)]);
        }
        if (startAt) { pts[0] = [lat, lng]; pts[n] = [lat, lng]; }
        return pts;
    }
    function mkDest(id, dyn, region, lat, lng, label, facts, startAt) {
        const route = loopRoute(id, lat, lng, startAt), info = routeInfo(route);
        const nm = { en: label }; nm[lang] = label;
        const ft = { en: facts }; ft[lang] = facts;
        return { id: id, dyn: dyn, region: region, lat: lat, lng: lng, name: nm, fact: ft, route: route, routeKm: Math.round(info.total / 10) / 100 };
    }
    function provName(pid) { const r = G.provById[pid]; return r ? thN(r[1], r[2]) : ""; }
    function joinPath(parts) { return parts.filter(Boolean).join(" · "); }
    function destProv(r) { return mkDest("th-p" + r[0], { k: "p", pid: r[0] }, "th", r[3], r[4], thN(r[1], r[2]), joinPath([rt("kProv"), mt("th")])); }
    function destDist(pid, d, bkk) { return mkDest("th-d" + d[0], { k: "d", pid: pid, did: d[0] }, "th", d[3], d[4], thN(d[1], d[2]), joinPath([rt(bkk ? "kKhet" : "kDist"), provName(pid)])); }
    function destSub(pid, d, s, bkk) { return mkDest("th-s" + s[0], { k: "s", pid: pid, did: d[0], sid: s[0] }, "th", s[3], s[4], thN(s[1], s[2]), joinPath([rt(bkk ? "kKhwaeng" : "kSub"), thN(d[1], d[2]), provName(pid)])); }
    function destState(cc, s) { return mkDest("w-" + cc + "-s" + s[0], { k: "ws", cc: cc, st: s[0] }, "world", s[2], s[3], wN(s[1]), joinPath([rt("kState"), cN(G.cById[cc])])); }
    function destCity(cc, s, c) { return mkDest("w-" + cc + "-c" + c[0], { k: "wc", cc: cc, st: s[0], cid: c[0] }, "world", c[2], c[3], wN(c[1]), joinPath([rt("kCity"), wN(s[1]), cN(G.cById[cc])])); }
    function attrRegion(a) {
        const m = /^th-p(\d+)$/.exec(a[6]); if (m) return { th: true, pid: +m[1] };
        const w = /^w-([A-Z]{2})-s(\d+)$/.exec(a[6]); return w ? { th: false, cc: w[1], st: +w[2] } : null;
    }
    function attrWhere(a) { const r = attrRegion(a); if (!r) return ""; return r.th ? provName(r.pid) : cN(G.cById[r.cc]); }
    function destAttr(a) {
        const r = attrRegion(a) || {};
        return mkDest("a-" + a[0], { k: "a", aid: a[0], pid: r.pid, cc: r.cc, st: r.st }, r.th ? "th" : "world", a[4], a[5], aN(a), joinPath([typeLabel(a[3]), attrWhere(a)]), true);
    }
    function recsFor(regionKey) { return (G.attr || []).filter(function (a) { return a[6] === regionKey; }); }
    function regionKeyOf(p) {
        const d = p && p.dyn;
        if (d) return d.pid ? "th-p" + d.pid : (d.cc && d.st ? "w-" + d.cc + "-s" + d.st : "");
        const a = (G.attr || []).find(function (x) { return x[0] === (p && p.id) && x[8]; });
        return a ? a[6] : "";
    }

    // ---------- แสตมป์ภูมิภาค ----------
    function RS() {
        let r = S.regionStamps;
        if (!r || typeof r !== "object") r = S.regionStamps = {};
        if (!r.th || typeof r.th !== "object") r.th = {};
        ["p", "d", "s"].forEach(function (k) { if (!r.th[k] || typeof r.th[k] !== "object") r.th[k] = {}; });
        ["w", "a", "m"].forEach(function (k) { if (!r[k] || typeof r[k] !== "object") r[k] = {}; });
        return r;
    }
    function wOf(cc) { const r = RS(); if (!r.w[cc] || typeof r.w[cc] !== "object") r.w[cc] = { s: {}, c: {} }; if (!r.w[cc].s) r.w[cc].s = {}; if (!r.w[cc].c) r.w[cc].c = {}; return r.w[cc]; }
    function regionVisited(p) {
        const d = p.dyn, r = RS();
        if (d.k === "p") return !!r.th.p[d.pid];
        if (d.k === "d") return !!r.th.d[d.did];
        if (d.k === "s") return !!r.th.s[d.sid];
        if (d.k === "a") return !!r.a[d.aid];
        const w = r.w[d.cc];
        if (!w) return false;
        return d.k === "wc" ? !!(w.c && w.c[d.cid]) : !!(w.s && w.s[d.st]);
    }
    function counts() {
        const r = RS();
        let c = 0, s = 0;
        Object.keys(r.w).forEach(function (cc) { const n = Object.keys((r.w[cc] && r.w[cc].s) || {}).length; if (n) { c++; s += n; } });
        return { p: Object.keys(r.th.p).length, d: Object.keys(r.th.d).length, s: Object.keys(r.th.s).length, wc: c, ws: s };
    }
    // ของขวัญเมื่อครบจำนวนจังหวัด (ครั้งเดียวต่อขั้น) · คืนข้อความ (ถ้ามี)
    function milestones() {
        const r = RS(), n = Object.keys(r.th.p).length;
        let msg = "";
        MILES.forEach(function (m) {
            if (n >= m[0] && !r.m[m[0]]) { r.m[m[0]] = 1; S.light = (Number(S.light) || 0) + m[1]; msg = rt("mile", { n: num(m[0]), g: num(m[1]) }); }
        });
        return msg;
    }
    // เรียกจาก finishWalk ก่อนเซฟ · คืนข้อความเพิ่มท้าย toast
    function regionArrive(p) {
        const r = RS(), d = p.dyn;
        let newProv = 0;
        function prov(pid) { if (pid && !r.th.p[pid]) { r.th.p[pid] = 1; newProv = pid; } }
        if (d) {
            if (d.pid) prov(d.pid);
            if (d.k === "d" || d.k === "s") r.th.d[d.did] = 1;
            if (d.k === "s") r.th.s[d.sid] = 1;
            if (d.k === "a") r.a[d.aid] = 1;
            if (d.cc && d.st) { const w = wOf(d.cc); w.s[d.st] = 1; if (d.k === "wc") w.c[d.cid] = 1; }
        } else {
            const key = regionKeyOf(p), rr = key ? attrRegion([0, 0, 0, 0, 0, 0, key]) : null;   // 40 ที่คัดไว้: นับจังหวัด/รัฐที่ตั้ง
            if (rr && rr.th) prov(rr.pid); else if (rr) wOf(rr.cc).s[rr.st] = 1;
        }
        const out = [];
        if (newProv && !(d && d.k === "p")) out.push(rt("stampNew", { place: provName(newProv) || mt("th") }));
        const m = milestones();
        if (m) out.push(m);
        return out.join(" · ");
    }

    // ---------- แผงเลือกจุดหมาย ----------
    let nav = { lv: "root" }, navTok = 0, qTimer = 0;
    function buildDest() {
        if (ui.dest) return;
        ui.dest = el("div", "hm-dest"); ui.dest.hidden = true;
        ui.dest.setAttribute("role", "region");
        ui.dest.setAttribute("aria-label", rt("dest"));
        const head = el("div", "hm-dest-head");
        ui.q = el("input", "hm-q"); ui.q.type = "search"; ui.q.placeholder = rt("searchPh"); ui.q.setAttribute("aria-label", rt("searchPh"));
        ui.q.autocomplete = "off"; ui.q.spellcheck = false; ui.q.setAttribute("enterkeyhint", "search");
        ui.q.addEventListener("input", function () { clearTimeout(qTimer);
            ui.destBody.replaceChildren(el("p", "hm-dload", rt("loadingData")));
            qTimer = setTimeout(renderDest, 160); });
        ui.q.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.stopPropagation(); if (ui.q.value) { ui.q.value = ""; renderDest(); } else closeDest(); } });
        ui.destX = el("button", "hm-dest-x", "×"); ui.destX.type = "button"; ui.destX.setAttribute("aria-label", mt("back"));
        ui.destX.addEventListener("click", closeDest);
        head.append(ui.q, ui.destX);
        ui.destBody = el("div", "hm-dest-body");
        ui.destBody.setAttribute("aria-live", "polite");
        const cr = el("p", "hm-dest-credit"); cr.setAttribute("dir", "ltr");
        cr.innerHTML = rt("dataCredit").replace(/[<>&]/g, "") + ': <a href="https://github.com/kongvut/thai-province-data" target="_blank" rel="noopener">thai-province-data</a> by kongvut (MIT) · <a href="https://github.com/dr5hn/countries-states-cities-database" target="_blank" rel="noopener">countries-states-cities-database</a> by dr5hn (ODbL) · names: Unicode CLDR · map: OpenFreeMap © OpenMapTiles © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
        ui.dest.append(head, ui.destBody, cr);
        ui.list.parentNode.insertBefore(ui.dest, ui.card);
        // ปุ่มเปิดแผง: แถบกว้างใต้แถวชิป (ไม่แทรกในแถวชิป ลำดับชิปเดิมไม่เปลี่ยน) · ซ่อนตามแถวชิปตอนเดิน (CSS)
        ui.chipDest = el("button", "hm-destbar");
        ui.chipDest.type = "button";
        ui.chipDest.setAttribute("aria-pressed", "false");
        ui.chipDest.append(el("b", "", "🧭 " + rt("dest")), el("span", "", rt("searchPh")));
        ui.chipDest.addEventListener("click", function () { if (ui.dest.hidden) openDest(); else closeDest(); });
        ui.chips.after(ui.chipDest);
        // แตะชิปอื่น (ไทย/รอบโลก/รายการ) = ปิดแผงนี้ก่อน
        ui.chips.addEventListener("click", function (e) { const b = e.target.closest && e.target.closest(".hm-chip"); if (b && b !== ui.chipDest && !ui.dest.hidden) closeDest(); }, true);
    }
    function openDest(at) {
        buildDest();
        if (walkState) return;
        if (sel) hideCard();
        if (at) nav = at;
        ui.dest.hidden = false;
        ui.chipDest.setAttribute("aria-pressed", "true");
        renderDest();
        loadProv().catch(function () { /* แสดงในแผง */ });
        loadAttr().catch(function () { /* ไม่เป็นไร */ });
        ui.destX.focus({ preventScroll: true });                 // ไม่โฟกัสช่องค้นหาเอง (คีย์บอร์ดมือถือจะเด้งขึ้น) · ดัชนีค้นหาโหลดเมื่อเริ่มพิมพ์
    }
    function closeDest() {
        if (!ui.dest || ui.dest.hidden) return;
        ui.dest.hidden = true;
        ui.chipDest.setAttribute("aria-pressed", "false");
        if (failedMap && !sel) setList(true);
    }
    function sec(text) { return el("h3", "hm-sec", text); }
    function item(label, sub, fn, got, id) {
        const b = el("button", "hm-item hm-ditem" + (got ? " got" : ""));
        b.type = "button";
        if (id !== undefined) b.dataset.id = String(id);
        const s = el("span", "hm-item-txt");
        s.append(el("b", "", label));
        if (sub) s.append(el("small", "", sub));
        b.append(s, el("span", "hm-item-st", got ? "🏅" : "›"));
        b.addEventListener("click", fn);
        return b;
    }
    function crumb(text, to) {
        const b = el("button", "btn btn-small hm-crumb", "‹ " + text);
        b.type = "button";
        b.addEventListener("click", function () { nav = to; renderDest(); ui.destBody.scrollTop = 0; });
        return b;
    }
    function failBox(body, retry) {
        const f = el("div", "hm-fallback hm-dfail");
        f.append(el("p", "", rt("loadFail")), btn(rt("retry"), "btn-small", retry));
        body.appendChild(f);
    }
    function go(to) { nav = to; if (ui.q.value) ui.q.value = ""; renderDest(); ui.destBody.scrollTop = 0; }
    function renderDest() {
        const body = ui.destBody, tok = ++navTok;
        const q = ui.q.value.trim();
        body.textContent = "";
        if (q) { renderSearch(body, q, tok); return; }
        const n = nav;
        const wait = el("p", "hm-dload", rt("loadingData"));
        function later(promise, fn) {
            body.appendChild(wait);
            promise.then(function (v) { if (tok !== navTok) return; wait.remove(); fn(v); })
                .catch(function () { if (tok !== navTok) return; wait.remove(); failBox(body, renderDest); });
        }
        if (n.lv === "root") {
            body.appendChild(passportBox());
            body.appendChild(sec(rt("browse")));
            const big = el("div", "hm-big");
            big.append(item("🇹🇭 " + mt("th"), rt("nProv", { n: num(TH_ALL.p) }), function () { go({ lv: "thp" }); }, false, "th"),
                item("🌏 " + mt("world"), rt("nCountries", { n: num(G.countries ? G.countries.length : 228) }), function () { go({ lv: "wc" }); }, false, "world"));
            body.appendChild(big);
            return;
        }
        if (n.lv === "pp") {
            body.appendChild(crumb(mt("back"), { lv: "root" }));
            later(loadProv(), function (prov) {
                body.appendChild(passportBox(true));
                const grid = el("div", "hm-pp-grid");
                let page;
                const r = RS();
                prov.slice().sort(function (a, b) { return coll(thN(a[1], a[2]), thN(b[1], b[2])); }).forEach(function (p, i) {
                    if (i % 9 === 0) {
                        page = el("div", "hm-page");
                        page.appendChild(el("small", "hm-folio", num(1 + i / 9) + " / " + num(Math.ceil(prov.length / 9))));
                        grid.appendChild(page);
                    }
                    const got = !!r.th.p[p[0]];
                    const b = el("button", "hm-pp-st" + (got ? " got" : ""), (got ? "🏅 " : "") + thN(p[1], p[2]));
                    b.type = "button";
                    b.setAttribute("aria-label", thN(p[1], p[2]) + " · " + mt(got ? "visited" : "notYet"));
                    b.addEventListener("click", function () { go({ lv: "thd", pid: p[0] }); });
                    b.prepend(illustration(img("stamp/" + (got ? "p" + p[0] : "empty")), "hm-seal"));
                    page.appendChild(b);
                });
                body.appendChild(grid);
            });
            return;
        }
        if (n.lv === "thp") {
            body.appendChild(crumb(mt("back"), { lv: "root" }));
            later(loadProv(), function (prov) {
                body.appendChild(sec("🇹🇭 " + rt("hProv") + " · " + num(prov.length)));
                const r = RS();
                prov.slice().sort(function (a, b) { return coll(thN(a[1], a[2]), thN(b[1], b[2])); }).forEach(function (p) {
                    body.appendChild(item(thN(p[1], p[2]), rt("nDist", { n: num(p[5]) }) + " · " + rt("nSub", { n: num(p[6]) }), function () { go({ lv: "thd", pid: p[0] }); }, !!r.th.p[p[0]], p[0]));
                });
            });
            return;
        }
        if (n.lv === "thd") {
            body.appendChild(crumb(rt("hProv"), { lv: "thp" }));
            later(Promise.all([loadProv(), loadP(n.pid), loadAttr().catch(function () { return []; })]), function (v) {
                const pr = G.provById[n.pid], d = v[1], r = RS();
                if (!pr) return;
                const here = destProv(pr);
                body.appendChild(headCard(here, recsFor("th-p" + n.pid)));
                body.appendChild(sec(rt("hDist") + " · " + num(d.d.length)));
                d.d.slice().sort(function (a, b) { return coll(thN(a[1], a[2]), thN(b[1], b[2])); }).forEach(function (x) {
                    body.appendChild(item(thN(x[1], x[2]), rt(d.b ? "kKhet" : "kDist") + " · " + rt("nSub", { n: num(x[5].length) }), function () { go({ lv: "ths", pid: n.pid, did: x[0] }); }, !!r.th.d[x[0]], x[0]));
                });
            });
            return;
        }
        if (n.lv === "ths") {
            body.appendChild(crumb(provName(n.pid) || rt("hDist"), { lv: "thd", pid: n.pid }));
            later(Promise.all([loadProv(), loadP(n.pid)]), function (v) {
                const d = v[1], dist = d.d.find(function (x) { return x[0] === n.did; }), r = RS();
                if (!dist) return;
                body.appendChild(headCard(destDist(n.pid, dist, d.b), null));
                body.appendChild(sec(rt("hSub") + " · " + num(dist[5].length)));
                dist[5].slice().sort(function (a, b) { return coll(thN(a[1], a[2]), thN(b[1], b[2])); }).forEach(function (s) {
                    body.appendChild(item(thN(s[1], s[2]), rt(d.b ? "kKhwaeng" : "kSub"), function () { pickDest(destSub(n.pid, dist, s, d.b)); }, !!r.th.s[s[0]], s[0]));
                });
            });
            return;
        }
        if (n.lv === "wc") {
            body.appendChild(crumb(mt("back"), { lv: "root" }));
            later(loadCountries(), function (cs) {
                body.appendChild(sec("🌏 " + rt("hCountry") + " · " + num(cs.length)));
                const r = RS();
                cs.slice().sort(function (a, b) { return coll(cN(a), cN(b)); }).forEach(function (c) {
                    const w = r.w[c[0]], got = !!(w && w.s && Object.keys(w.s).length);
                    body.appendChild(item(cN(c), rt("nStates", { n: num(c[4]) }), function () { go({ lv: "ws", cc: c[0] }); }, got, c[0]));
                });
            });
            return;
        }
        if (n.lv === "ws") {
            body.appendChild(crumb(rt("hCountry"), { lv: "wc" }));
            later(Promise.all([loadCountries(), loadCC(n.cc), loadAttr().catch(function () { return []; })]), function (v) {
                const d = v[1], w = RS().w[n.cc] || {};
                body.appendChild(sec(cN(G.cById[n.cc]) + " · " + rt("hState") + " · " + num(d.s.length)));
                const recs = (G.attr || []).filter(function (a) { return a[6].indexOf("w-" + n.cc + "-") === 0; });
                if (recs.length) body.appendChild(recBox(recs));
                d.s.slice().sort(function (a, b) { return coll(wN(a[1]), wN(b[1])); }).forEach(function (s) {
                    body.appendChild(item(wN(s[1]), rt("nCities", { n: num(s[4].length) }), function () { go({ lv: "wcity", cc: n.cc, st: s[0] }); }, !!(w.s && w.s[s[0]]), s[0]));
                });
            });
            return;
        }
        if (n.lv === "wcity") {
            body.appendChild(crumb(cN(G.cById[n.cc]) || rt("hState"), { lv: "ws", cc: n.cc }));
            later(Promise.all([loadCountries(), loadCC(n.cc), loadAttr().catch(function () { return []; })]), function (v) {
                const st = v[1].s.find(function (x) { return x[0] === n.st; }), w = RS().w[n.cc] || {};
                if (!st) return;
                body.appendChild(headCard(destState(n.cc, st), recsFor("w-" + n.cc + "-s" + n.st)));
                if (st[4].length) body.appendChild(sec(rt("hCity") + " · " + num(st[4].length)));
                st[4].forEach(function (c) {
                    body.appendChild(item(wN(c[1]), rt("kCity"), function () { pickDest(destCity(n.cc, st, c)); }, !!(w.c && w.c[c[0]]), c[0]));
                });
            });
        }
    }
    // หัวข้อของจังหวัด/อำเภอ/รัฐ: ชื่อ + ปุ่ม "เดินเล่นที่นี่" + ที่เที่ยวแนะนำ
    function headCard(dest, recs) {
        const box = el("div", "hm-dhead");
        drawCover(box, recs && recs[0]);
        box.append(el("b", "hm-dhead-n", (regionVisited(dest) ? "🏅 " : "") + pname(dest)), el("small", "", pfact(dest)));
        box.appendChild(btn("🐾 " + rt("walkHere"), "btn-primary btn-small hm-walkhere", function () { pickDest(dest); }));
        if (recs) box.appendChild(recs.length ? recBox(recs) : el("p", "hm-note", rt("noRec")));
        return box;
    }
    function recBox(recs) {
        const box = el("div", "hm-rec");
        box.appendChild(el("b", "hm-rec-h", "✨ " + rt("rec")));
        const row = el("div", "hm-rec-row");
        recs.forEach(function (a) {
            const got = a[8] ? !!S.mapStamps[a[0]] : !!RS().a[a[0]];
            const b = el("button", "hm-rec-b" + (got ? " got" : ""));
            b.type = "button";
            b.dataset.id = a[0];
            drawCover(b, a);
            b.append(el("span", "", (got ? "🏅 " : "") + aN(a)), el("small", "", typeLabel(a[3])));
            b.addEventListener("click", function () { pickAttr(a); });
            row.appendChild(b);
        });
        box.appendChild(row);
        return box;
    }
    function passportBox(full) {
        const c = counts(), box = el("div", "hm-pp");
        box.appendChild(el("b", "hm-pp-h", "🛂 " + rt("passport")));
        const ul = el("ul", "hm-pp-l");
        [rt("ppProv", { n: num(c.p), all: num(TH_ALL.p) }), rt("ppDist", { n: num(c.d), all: num(TH_ALL.d) }), rt("ppSub", { n: num(c.s), all: num(TH_ALL.s) }), rt("ppAbroad", { c: num(c.wc), s: num(c.ws) })]
            .forEach(function (t) { ul.appendChild(el("li", "", t)); });
        box.appendChild(ul);
        const r = RS(), ms = el("p", "hm-pp-m");
        ms.textContent = MILES.map(function (m) { return (r.m[m[0]] ? "🏅" : "○") + " " + num(m[0]); }).join("  ");
        ms.setAttribute("aria-label", rt("ppMiles"));
        box.append(ms, el("p", "hm-note", rt("ppMiles")));
        if (!full) box.appendChild(btn(rt("ppOpen"), "btn-small", function () { go({ lv: "pp" }); }));
        return box;
    }
    function renderSearch(body, q, tok) {
        const wait = el("p", "hm-dload", rt("loadingData"));
        body.appendChild(wait);
        loadSearch().then(function () {
            if (tok !== navTok) return;
            wait.remove();
            const res = search(q);
            if (!res.length) { body.appendChild(el("p", "hm-note hm-noresult", rt("noResult"))); return; }
            const r = RS();
            res.forEach(function (e) {
                let label = "", sub = "", fn = null, got = false;
                if (e.k === "tp") { label = thN(e.row[1], e.row[2]); sub = rt("kProv"); got = !!r.th.p[e.id]; fn = function () { go({ lv: "thd", pid: e.id }); }; }
                else if (e.k === "td") { label = thN(e.th, e.en); sub = joinPath([rt(e.pid === 1 ? "kKhet" : "kDist"), provName(e.pid)]); got = !!r.th.d[e.id]; fn = function () { go({ lv: "ths", pid: e.pid, did: e.id }); }; }
                else if (e.k === "ts") {
                    const pid = G.distPid[e.did], dn = G.thIdx.find(function (x) { return x.k === "td" && x.id === e.did; });
                    label = thN(e.th, e.en); sub = joinPath([rt(pid === 1 ? "kKhwaeng" : "kSub"), dn ? thN(dn.th, dn.en) : "", provName(pid)]); got = !!r.th.s[e.id];
                    fn = function () { pickSub(pid, e.did, e.id); };
                }
                else if (e.k === "wc") { label = cN(e.row); sub = rt("kCountry"); fn = function () { go({ lv: "ws", cc: e.id }); }; }
                else if (e.k === "ws") { label = wN(e.nm); sub = joinPath([rt("kState"), cN(G.cById[e.cc])]); got = !!(r.w[e.cc] && r.w[e.cc].s && r.w[e.cc].s[e.id]); fn = function () { go({ lv: "wcity", cc: e.cc, st: e.id }); }; }
                else if (e.k === "city") { label = wN(e.c[1]); sub = joinPath([rt("kCity"), wN(e.st[1]), cN(G.cById[e.cc])]); got = !!(r.w[e.cc] && r.w[e.cc].c && r.w[e.cc].c[e.id]); fn = function () { pickDest(destCity(e.cc, e.st, e.c)); }; }
                else if (e.k === "a") { label = aN(e.a); sub = joinPath([typeLabel(e.a[3]), attrWhere(e.a)]); got = e.a[8] ? !!S.mapStamps[e.id] : !!r.a[e.id]; fn = function () { pickAttr(e.a); }; }
                const b = item(label, sub, fn, got);
                b.dataset.k = e.k; b.dataset.id = String(e.id);
                body.appendChild(b);
            });
        }).catch(function () { if (tok !== navTok) return; wait.remove(); failBox(body, renderDest); });
    }
    function pickSub(pid, did, sid) {
        const tok = ++navTok;
        ui.destBody.textContent = "";
        ui.destBody.appendChild(el("p", "hm-dload", rt("loadingData")));
        loadP(pid).then(function (d) {
            if (tok !== navTok) return;
            const dist = d.d.find(function (x) { return x[0] === did; }), s = dist && dist[5].find(function (x) { return x[0] === sid; });
            if (s) pickDest(destSub(pid, dist, s, d.b)); else renderDest();
        }).catch(function () { if (tok !== navTok) return; ui.destBody.textContent = ""; failBox(ui.destBody, function () { pickSub(pid, did, sid); }); });
    }
    function pickAttr(a) {
        if (a[8]) { const p = byId(a[0]); if (p) { closeDest(); select(p); return; } }
        pickDest(destAttr(a));
    }
    // เลือกแล้ว: ปิดแผง → การ์ด → บินไปที่นั่นพร้อมเส้นทาง (เดินเล่นในเกมแบบเดียวกับ 40 ที่เดิม)
    function pickDest(dest) {
        if (walkState || !dest) return;
        if (!ticketAllows(dest)) return;                    // ตอนนี้ฟรีทุกที่ (TICKET_MODE)
        ui.dest.hidden = true;
        ui.chipDest.setAttribute("aria-pressed", "false");
        if (failedMap) { listMode = false; ui.list.hidden = true; }
        select(dest);
        goThere();
    }
    // เติมการ์ด (เรียกท้าย renderCard)
    function regionCard(p) {
        if (!ui.cRec) { ui.cRec = el("div", "hm-crec"); ui.explore.after(ui.cRec); ui.cCredit = el("p", "hm-note hm-ccredit"); ui.cNote.after(ui.cCredit); }
        ui.cRec.textContent = "";
        const oldCover = ui.card.querySelector(":scope > .hm-cover");
        if (oldCover) oldCover.remove();
        drawCover(ui.card, artFor(p));
        ui.cCredit.textContent = "";
        ui.bWalk.textContent = "🐾 " + (p && p.dyn ? rt("walkHere") : mt("walk"));
        if (!p) return;
        if (p.dyn) ui.cCredit.textContent = rt("dataCredit") + ": " + (p.region === "th" ? "thai-province-data (MIT)" : "dr5hn countries-states-cities (ODbL)");
        const key = regionKeyOf(p);
        if (!key) return;
        const recs = recsFor(key).filter(function (a) { return a[0] !== (p.dyn && p.dyn.aid) && a[0] !== p.id; }).slice(0, 8);
        if (recs.length) ui.cRec.appendChild(recBox(recs));
    }
    function preload() {
        loadProv().catch(function () { });
        loadAttr().then(function () {
            if (sel && !ui.card.hidden) regionCard(sel);
        }).catch(function () { });
    }

    function provinceArt(key) {
        return loadAttr().then(function () {
            const a = recsFor(key)[0];
            return a && a[9] ? img("attr/" + a[0]) : sceneFor(a);
        }).catch(() => "");
    }

    return { provinceArt: provinceArt, open: function (id) { open(id || null); }, close: close, provider: PROVIDER, openDest: function () { if (sheet && !sheet.hidden) openDest(); } };   // v31 regions: openDest
})();
window.HikariMap = HikariMap;
