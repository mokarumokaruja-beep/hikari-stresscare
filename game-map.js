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
    function visited(p) { return !!S.mapStamps[p.id]; }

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
                let pins = [], pet = null;
                return {
                    kind: "osm",
                    setPins: function (list, onTap) {
                        pins.forEach(function (m) { m.remove(); });
                        pins = list.map(function (p) {
                            const b = el("button", "hm-pin" + (visited(p) ? " got" : ""));
                            b.type = "button";
                            b.dataset.id = p.id;
                            b.setAttribute("aria-label", pname(p) + " · " + mt(visited(p) ? "visited" : "notYet"));
                            b.title = pname(p);
                            b.appendChild(el("span", "hm-pin-dot"));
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
                    destroy: function () { clearTimeout(timer); pins.forEach(function (m) { m.remove(); }); pins = []; if (pet) pet.remove(); pet = null; try { map.remove(); } catch (e) { /* ไม่เป็นไร */ } }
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
        // ให้หน้าต่างช่วยเหลืออยู่เหนือแผนที่เสมอ (z-index เท่ากัน ลำดับใน DOM ตัดสิน)
        const help = document.getElementById("helpSheet");
        if (help && help.parentNode) help.parentNode.insertBefore(sheet, help); else document.body.appendChild(sheet);
        sheet.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && (!document.getElementById("helpSheet") || document.getElementById("helpSheet").hidden)) { e.preventDefault(); close(); }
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
        c.append(ui.cardX, ui.cName, ui.cStatus, ui.cFact, ui.cInfo, ui.cNote, ui.pace, ui.cActs);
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
        ui.bGo.focus();
    }
    function renderCard() {
        const p = sel;
        if (!p) return;
        ui.cName.textContent = pname(p);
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
    }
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
        ui.bWalk.focus();
    }
    function enterScene() {
        const p = sel, i = p ? tripIdx(p.id) : -1;
        if (i < 0) return;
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
        if (!p || walkState) return;
        const info = routeInfo(p.route);
        walkState = {
            p: p, mode: mode, info: info, f: 0, raf: 0, last: 0, followAt: 0, stepI: -1,
            dur: walkSeconds(p, pace) * 1000, elapsed: 0, spots: mode === "walk" ? pickSpots(p) : [], spotOn: false, skipSpots: false
        };
        ui.card.hidden = true; ui.real.hidden = true;
        ui.chips.hidden = true;
        ui.walk.hidden = false;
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
        const p = w.p, first = !S.mapStamps[p.id];
        let realM = 0;
        if (w.mode === "real") realM = endReal(w);
        S.mapStamps[p.id] = true;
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
        toast(msg);
        try { window.dispatchEvent(new CustomEvent("hikari:place-arrived", { detail: { id: p.id, mode: w.mode === "real" ? "real" : "walk", first: first } })); } catch (e) { /* เบราว์เซอร์เก่า */ }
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
        build();
        if (!sheet.hidden) { const q = id && byId(id); if (q && !walkState) select(q); return; }
        openFrom = from || document.activeElement;
        const p = id ? byId(id) : null;
        region = p ? p.region : (S.world === "trip" || S.place === "trip" ? "th" : region);
        sel = null; arrived = false; failedMap = false; listMode = false;
        sheet.classList.remove("hm-failed");
        ui.card.hidden = true; ui.real.hidden = true; ui.walk.hidden = true; ui.chips.hidden = false;
        renderTopbar();
        renderList();
        setList(false);
        sheet.hidden = false;
        document.documentElement.classList.add("hm-open");
        startView(PROVIDER === "google" ? "google" : "osm");
        if (p) select(p); else ui.close.focus();
    }
    function close() {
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

    return { open: function (id) { open(id || null); }, close: close, provider: PROVIDER };
})();
window.HikariMap = HikariMap;
