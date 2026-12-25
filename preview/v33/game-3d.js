// ===== v33 3D places · เดินสำรวจแบบ 3D (เริ่มที่วัดอรุณ) =====
// โลก 3 มิติวาดด้วยโค้ดทั้งหมด (three.js r170, MIT, เก็บไว้ใน vendor/three) ไม่ใช้ภาพหรือข้อมูลจาก Google
// ตัวละครเดิมของเกมเป็นภาพ 2D ยืนอยู่ในโลก 3D (แนว HD-2D) · ไม่เก็บตำแหน่ง ไม่ให้รางวัล ไม่มีเซฟใหม่
var HikariScene3D = (function () {
    "use strict";
    const THREE_URL = "./vendor/three/three-0.170.0.module.min.js";
    const SCENES = { "wat-arun": buildWatArun };
    const TX = {
        th: { label: "เดินสำรวจ 3D", loading: "กำลังสร้างโลก 3D…", hint: "ลากจอยเพื่อเดิน · ลากจอเพื่อหมุนมุมมอง · แตะพื้นเพื่อเดินไป", day: "กลางวัน", dusk: "เย็น", night: "กลางคืน", rain: "ฝน", greet: "ทักทาย", look: "ดูพระปรางค์", rest: "แวะพัก", ferry: "นั่งเรือข้ามฟาก", breatheIn: "หายใจเข้าช้า ๆ…", breatheOut: "หายใจออกยาว ๆ…", restEnd: "แตะเพื่อเดินต่อ", fallback: "เครื่องนี้เปิดโลก 3D ไม่ได้ เปิดแบบภาพวาดแทนนะ", info: "วัดอรุณราชวราราม อยู่ริมแม่น้ำเจ้าพระยา พระปรางค์องค์ใหญ่ประดับด้วยกระเบื้องและเครื่องถ้วยหลากสี", note: "โลกจำลองในเกม จัดวางตามภาพรวมของสถานที่จริง ไม่ใช่ขนาดหรือผังจริง", hello: "เหมียว~" },
        en: { label: "Explore in 3D", loading: "Building the 3D world…", hint: "Drag the stick to walk · drag the view to turn · tap the ground to go there", day: "Day", dusk: "Evening", night: "Night", rain: "Rain", greet: "Say hello", look: "See the prang", rest: "Rest", ferry: "Take the ferry", breatheIn: "Breathe in slowly…", breatheOut: "Breathe out gently…", restEnd: "Tap to walk on", fallback: "This device can't open the 3D world, so here's the illustrated one", info: "Wat Arun sits on the Chao Phraya River. Its great prang is decorated with colourful tiles and porcelain.", note: "A game world inspired by the real place, not its true size or layout", hello: "Meow~" },
        zh: { label: "3D 探索", loading: "正在搭建 3D 世界…", hint: "拖动摇杆行走 · 拖动画面转向 · 轻触地面前往", day: "白天", dusk: "傍晚", night: "夜晚", rain: "下雨", greet: "打招呼", look: "看佛塔", rest: "休息一下", ferry: "坐渡船", breatheIn: "慢慢吸气…", breatheOut: "轻轻呼气…", restEnd: "轻触继续走", fallback: "这台设备打不开 3D 世界，先看手绘版吧", info: "郑王庙位于湄南河畔，大塔以彩色瓷砖和瓷器装饰。", note: "以真实地点为灵感的游戏世界，并非真实大小或布局", hello: "喵~" },
        hi: { label: "3D में घूमें", loading: "3D दुनिया बन रही है…", hint: "चलने के लिए स्टिक खींचें · घूमने के लिए स्क्रीन खींचें · जाने के लिए ज़मीन पर टैप करें", day: "दिन", dusk: "शाम", night: "रात", rain: "बारिश", greet: "नमस्ते कहें", look: "प्रांग देखें", rest: "आराम करें", ferry: "नाव से पार जाएँ", breatheIn: "धीरे से साँस लें…", breatheOut: "आराम से साँस छोड़ें…", restEnd: "आगे चलने के लिए टैप करें", fallback: "यह डिवाइस 3D दुनिया नहीं खोल पा रहा, चित्र वाली खोलते हैं", info: "वाट अरुण चाओ फ्राया नदी के किनारे है। इसका बड़ा प्रांग रंगीन टाइलों और चीनी मिट्टी से सजा है।", note: "असली जगह से प्रेरित खेल की दुनिया, असली आकार या नक्शा नहीं", hello: "म्याऊँ~" },
        es: { label: "Explorar en 3D", loading: "Creando el mundo 3D…", hint: "Mueve la palanca para caminar · arrastra la vista para girar · toca el suelo para ir", day: "Día", dusk: "Tarde", night: "Noche", rain: "Lluvia", greet: "Saludar", look: "Ver el prang", rest: "Descansar", ferry: "Tomar el ferry", breatheIn: "Inhala despacio…", breatheOut: "Exhala suave…", restEnd: "Toca para seguir", fallback: "Este dispositivo no puede abrir el mundo 3D; abrimos el ilustrado", info: "Wat Arun está junto al río Chao Phraya. Su gran prang está decorado con azulejos y porcelana de colores.", note: "Un mundo de juego inspirado en el lugar real, no su tamaño ni plano reales", hello: "¡Miau~!" },
        fr: { label: "Explorer en 3D", loading: "Création du monde 3D…", hint: "Fais glisser le joystick pour marcher · glisse la vue pour tourner · touche le sol pour y aller", day: "Jour", dusk: "Soir", night: "Nuit", rain: "Pluie", greet: "Dire bonjour", look: "Voir le prang", rest: "Se reposer", ferry: "Prendre le bac", breatheIn: "Inspire doucement…", breatheOut: "Expire lentement…", restEnd: "Touche pour continuer", fallback: "Cet appareil ne peut pas ouvrir le monde 3D, voici la version illustrée", info: "Le Wat Arun borde le fleuve Chao Phraya. Son grand prang est orné de carreaux et de porcelaine colorés.", note: "Un monde de jeu inspiré du lieu réel, pas sa taille ni son plan réels", hello: "Miaou~" },
        ar: { label: "استكشف ثلاثي الأبعاد", loading: "جارٍ بناء العالم ثلاثي الأبعاد…", hint: "اسحب العصا للمشي · اسحب الشاشة للالتفات · المس الأرض للذهاب إليها", day: "نهار", dusk: "مساء", night: "ليل", rain: "مطر", greet: "ألقِ التحية", look: "شاهد البرج", rest: "استرح", ferry: "اركب العبّارة", breatheIn: "تنفّس ببطء…", breatheOut: "أخرج النفس بهدوء…", restEnd: "المس لتكمل المشي", fallback: "لا يستطيع هذا الجهاز فتح العالم ثلاثي الأبعاد، سنفتح النسخة المرسومة", info: "يقع وات أرون على نهر تشاو فرايا، وبرجه الكبير مزيّن ببلاط وخزف ملوّن.", note: "عالم لعبة مستوحى من المكان الحقيقي، وليس بحجمه أو مخططه الحقيقي", hello: "مياو~" },
        pt: { label: "Explorar em 3D", loading: "Criando o mundo 3D…", hint: "Arraste o controle para andar · arraste a tela para girar · toque no chão para ir", day: "Dia", dusk: "Fim de tarde", night: "Noite", rain: "Chuva", greet: "Cumprimentar", look: "Ver o prang", rest: "Descansar", ferry: "Pegar a balsa", breatheIn: "Inspire devagar…", breatheOut: "Solte o ar com calma…", restEnd: "Toque para continuar", fallback: "Este aparelho não abre o mundo 3D, então abrimos o ilustrado", info: "Wat Arun fica às margens do rio Chao Phraya. Seu grande prang é decorado com azulejos e porcelana coloridos.", note: "Um mundo de jogo inspirado no lugar real, não no tamanho ou planta reais", hello: "Miau~" },
        ru: { label: "Гулять в 3D", loading: "Строим 3D-мир…", hint: "Двигай джойстик, чтобы идти · веди по экрану, чтобы повернуться · коснись земли, чтобы пойти туда", day: "День", dusk: "Вечер", night: "Ночь", rain: "Дождь", greet: "Поздороваться", look: "Посмотреть пранг", rest: "Отдохнуть", ferry: "Сесть на паром", breatheIn: "Медленный вдох…", breatheOut: "Спокойный выдох…", restEnd: "Коснись, чтобы идти дальше", fallback: "Это устройство не открывает 3D-мир, откроем рисованный", info: "Ват Арун стоит на реке Чао Прайя. Его большой пранг украшен цветной плиткой и фарфором.", note: "Игровой мир по мотивам настоящего места, не в реальном размере и не по реальному плану", hello: "Мяу~" },
        ja: { label: "3Dで散策", loading: "3Dの世界をつくっています…", hint: "スティックで歩く · 画面をドラッグで向きを変える · 地面をタップでそこへ", day: "昼", dusk: "夕方", night: "夜", rain: "雨", greet: "あいさつ", look: "仏塔を見る", rest: "ひと休み", ferry: "渡し船に乗る", breatheIn: "ゆっくり吸って…", breatheOut: "やさしく吐いて…", restEnd: "タップで散策に戻る", fallback: "この端末では3Dを開けないので、イラスト版を開きます", info: "ワット・アルンはチャオプラヤー川のほとりにあり、大仏塔は色とりどりのタイルと陶器で飾られています。", note: "実在の場所をもとにしたゲームの世界で、実際の大きさや配置ではありません", hello: "にゃ~" }
    };
    const tx = lang => TX[lang] || TX.en;
    let threePromise = null;
    function loadThree() {
        if (!threePromise) threePromise = import(THREE_URL).catch(e => { threePromise = null; throw e; });
        return threePromise;
    }
    function webglOK() {
        try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; }
    }
    const key = id => String(id || "").replace(/^a-/, "");
    function has(id) { return !!SCENES[key(id)]; }
    const imgPath = n => (typeof img === "function" ? img(n) : "game/img/" + n + ".webp");

    // ---------- canvas textures (สร้างเองทั้งหมด) ----------
    function canvasTex(T, w, h, draw, repeat) {
        const c = document.createElement("canvas"); c.width = w; c.height = h;
        draw(c.getContext("2d"), w, h);
        const t = new T.CanvasTexture(c);
        t.colorSpace = T.SRGBColorSpace;
        if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
        t.anisotropy = 4;
        return t;
    }
    function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
    function mosaicTex(T) {
        return canvasTex(T, 256, 256, (g, w, h) => {
            const r = rng(7);
            g.fillStyle = "#f2ede3"; g.fillRect(0, 0, w, h);
            const pal = ["#7fb6d9", "#f4a9b8", "#f7dc7c", "#9fd6b0", "#c9b2e0", "#ffffff", "#f2b07a"];
            for (let i = 0; i < 90; i++) {
                const x = r() * w, y = r() * h, s = 3 + r() * 6, col = pal[(r() * pal.length) | 0];
                g.fillStyle = col;
                for (let p = 0; p < 5; p++) { const a = p * 1.2566; g.beginPath(); g.arc(x + Math.cos(a) * s * .6, y + Math.sin(a) * s * .6, s * .45, 0, 7); g.fill(); }
                g.fillStyle = "#f6d36b"; g.beginPath(); g.arc(x, y, s * .28, 0, 7); g.fill();
            }
            g.fillStyle = "rgba(120,100,80,.10)";
            for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 2);
        }, [3, 3]);
    }
    function paveTex(T) {
        return canvasTex(T, 256, 256, (g, w, h) => {
            const r = rng(3);
            for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
                const v = 205 + (r() * 22 | 0); g.fillStyle = `rgb(${v},${v - 6},${v - 18})`;
                g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30);
            }
        }, [1, 1]);
    }
    function grassTex(T) {
        return canvasTex(T, 256, 256, (g, w, h) => {
            const r = rng(11);
            g.fillStyle = "#8cc46a"; g.fillRect(0, 0, w, h);
            for (let i = 0; i < 2600; i++) {
                const v = r(); g.fillStyle = v < .5 ? "rgba(98,160,70,.45)" : v < .85 ? "rgba(170,214,120,.45)" : "rgba(240,230,150,.5)";
                g.fillRect(r() * w, r() * h, 2, 3 + r() * 3);
            }
        }, [60, 60]);
    }
    function roundTex(T, inner, outer) {
        return canvasTex(T, 128, 128, (g, w) => {
            const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
            gr.addColorStop(0, inner); gr.addColorStop(1, outer);
            g.fillStyle = gr; g.fillRect(0, 0, w, w);
        });
    }
    function waterNormal(T) {
        const c = document.createElement("canvas"); c.width = c.height = 128;
        const g = c.getContext("2d"), d = g.createImageData(128, 128);
        for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
            const a = Math.sin(x / 128 * Math.PI * 6) + Math.sin((x + y) / 128 * Math.PI * 4) * .6;
            const b = Math.cos(y / 128 * Math.PI * 8) + Math.sin((x - y) / 128 * Math.PI * 6) * .5;
            const i = (y * 128 + x) * 4;
            d.data[i] = 128 + a * 30; d.data[i + 1] = 128 + b * 30; d.data[i + 2] = 255; d.data[i + 3] = 255;
        }
        g.putImageData(d, 0, 0);
        const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(12, 40);
        return t;
    }
    function textSprite(T, text, opt = {}) {
        const c = document.createElement("canvas"), g = c.getContext("2d"), fs = opt.size || 44;
        g.font = `700 ${fs}px sans-serif`;
        const w = Math.ceil(g.measureText(text).width) + 40; c.width = w; c.height = fs + 30;
        g.font = `700 ${fs}px sans-serif`;
        g.fillStyle = opt.bg || "rgba(255,250,240,.92)";
        const rr = 18; g.beginPath(); g.roundRect ? g.roundRect(2, 2, w - 4, c.height - 4, rr) : g.rect(2, 2, w - 4, c.height - 4); g.fill();
        g.fillStyle = opt.color || "#5a4030"; g.textBaseline = "middle"; g.textAlign = "center";
        g.fillText(text, w / 2, c.height / 2 + 2);
        const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
        const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthWrite: false, transparent: true }));
        const k = (opt.scale || 1) * .03; s.scale.set(w * k, c.height * k, 1);
        return s;
    }

    // ---------- the Wat Arun world ----------
    // หน่วย ≈ เมตรแบบย่อส่วน · พระปรางค์กลางอยู่ที่ (0,0) · แม่น้ำเจ้าพระยาอยู่ทางทิศตะวันออก (x มาก)
    function buildWatArun(T, scene, k) {
        const mosaic = mosaicTex(T), pave = paveTex(T); mosaic.repeat.set(10, 12);
        const M = {
            mosaic: new T.MeshStandardMaterial({ color: 0xffffff, map: mosaic, roughness: .55, flatShading: true }),
            stone: new T.MeshStandardMaterial({ color: 0xe9e1d0, map: pave, roughness: .9 }),
            stoneDark: new T.MeshStandardMaterial({ color: 0xc9bca4, roughness: .9 }),
            white: new T.MeshStandardMaterial({ color: 0xf8f4ec, roughness: .7 }),
            gold: new T.MeshStandardMaterial({ color: 0xe3b23c, roughness: .3, metalness: .6, emissive: 0x3a2400, emissiveIntensity: .3 }),
            roof: new T.MeshStandardMaterial({ color: 0xd8662a, roughness: .5, flatShading: true }),
            roofEdge: new T.MeshStandardMaterial({ color: 0x2f8a5b, roughness: .5 }),
            red: new T.MeshStandardMaterial({ color: 0xb8322c, roughness: .6 }),
            wood: new T.MeshStandardMaterial({ color: 0x8a5a36, roughness: .8 }),
            ring: [0x7fbf9a, 0xf2a7b6, 0xf3cf5c, 0x86b7e0].map(c => new T.MeshStandardMaterial({ color: c, roughness: .5 }))
        };
        k.night.push(M.mosaic, M.white, M.gold);
        const add = (mesh, x, y, z, shadow = true) => { mesh.position.set(x, y, z); if (shadow) { mesh.castShadow = true; mesh.receiveShadow = true; } scene.add(mesh); return mesh; };

        // ---- ground, plaza, promenade ----
        const gTex = grassTex(T);
        const grass = new T.Mesh(new T.PlaneGeometry(300, 400), new T.MeshStandardMaterial({ map: gTex, roughness: 1 }));
        grass.rotation.x = -Math.PI / 2; grass.position.set(47 - 150, -.02, 0); grass.receiveShadow = true; scene.add(grass);
        const farLand = new T.Mesh(new T.PlaneGeometry(300, 400), new T.MeshStandardMaterial({ map: gTex, roughness: 1 }));
        farLand.rotation.x = -Math.PI / 2; farLand.position.set(160 + 150, -.02, 0); scene.add(farLand);
        const plazaTex = paveTex(T); plazaTex.repeat.set(16, 16);
        const plaza = new T.Mesh(new T.PlaneGeometry(86, 86), new T.MeshStandardMaterial({ map: plazaTex, roughness: .95 }));
        plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, .01, 0); plaza.receiveShadow = true; scene.add(plaza);
        const promTex = paveTex(T); promTex.repeat.set(3, 60);
        const prom = new T.Mesh(new T.PlaneGeometry(12, 220), new T.MeshStandardMaterial({ map: promTex, roughness: .95 }));
        prom.rotation.x = -Math.PI / 2; prom.position.set(41, .02, 0); prom.receiveShadow = true; scene.add(prom);
        const pathTex = paveTex(T); pathTex.repeat.set(10, 1);
        const path = new T.Mesh(new T.PlaneGeometry(40, 6), new T.MeshStandardMaterial({ map: pathTex, roughness: .95 }));
        path.rotation.x = -Math.PI / 2; path.position.set(-56, .015, 0); scene.add(path);

        // ---- terraces (ฐานลดหลั่น 3 ชั้น) ----
        const tiers = [[30, 1.2], [21, 5], [13.5, 9]];
        const tierTex = mosaicTex(T); tierTex.repeat.set(10, 2);
        const tierMat = new T.MeshStandardMaterial({ color: 0xf1e9da, map: tierTex, roughness: .7 });
        let prevH = 0;
        tiers.forEach(([half, h]) => {
            const box = new T.Mesh(new T.BoxGeometry(half * 2, h - prevH, half * 2), tierMat);
            add(box, 0, prevH + (h - prevH) / 2, 0);
            // band of colour along the top edge
            const band = new T.Mesh(new T.BoxGeometry(half * 2 + .2, .35, half * 2 + .2), M.ring[(h | 0) % 4]);
            add(band, 0, h - .3, 0, false);
            prevH = h;
        });
        // balustrade posts (InstancedMesh) on terrace edges, leaving the stair bands open
        const postGeo = new T.CylinderGeometry(.16, .2, .9, 6);
        const posts = [];
        [[21, 5], [13.5, 9]].forEach(([half, h]) => {
            for (let s = -half; s <= half; s += 1.5) {
                if (Math.abs(s) < 3.2) continue;
                posts.push([s, h, -half + .3], [s, h, half - .3], [-half + .3, h, s], [half - .3, h, s]);
            }
        });
        const postMesh = new T.InstancedMesh(postGeo, M.white, posts.length);
        const m4 = new T.Matrix4();
        posts.forEach((p, i) => { m4.makeTranslation(p[0], p[1] + .45, p[2]); postMesh.setMatrixAt(i, m4); });
        postMesh.castShadow = true; scene.add(postMesh);
        // stairs on the four sides
        const stepGeo = new T.BoxGeometry(1, 1, 1);
        const steps = [];
        function stair(m0, h0, m1, h1) { // from tier edge (m0,h0) outward to (m1,h1)
            const n = Math.ceil((h0 - h1) / .32), d = (m1 - m0) / n;
            for (let i = 0; i < n; i++) {
                const top = h0 - (i + .5) * (h0 - h1) / n, mid = m0 + (i + .5) * d;
                for (let side = 0; side < 4; side++) steps.push([side, mid, top, Math.abs(d) + .02]);
            }
        }
        stair(13.5, 9, 18, 5); stair(21, 5, 26, 1.2); stair(30, 1.2, 32, 0);
        const stepMesh = new T.InstancedMesh(stepGeo, M.stoneDark, steps.length);
        const q = new T.Quaternion(), sc = new T.Vector3(), pos = new T.Vector3();
        steps.forEach(([side, mid, top, d], i) => {
            const ang = side * Math.PI / 2;
            pos.set(Math.sin(ang) * mid, top / 2, Math.cos(ang) * mid);
            q.setFromAxisAngle(new T.Vector3(0, 1, 0), ang);
            sc.set(5, top, d);
            m4.compose(pos, q, sc); stepMesh.setMatrixAt(i, m4);
        });
        stepMesh.receiveShadow = true; stepMesh.castShadow = true; scene.add(stepMesh);

        // ---- prang (lathe profile, faceted like Khmer-style redented towers) ----
        function prang(s, baseY, x, z, detail) {
            const pts = [];
            const P = (r, y) => pts.push(new T.Vector2(r * s, y * s));
            P(0, 0); P(10, 0); P(10, 1); P(9.3, 1.3); P(9.3, 2.6); P(8.6, 3); P(8.9, 3.6); P(8.2, 4.2); P(8.2, 5.6); P(7.6, 6.1); P(7.9, 6.8);
            const rings = 11;
            for (let i = 0; i <= rings; i++) {
                const t = i / rings, y = 7.2 + t * 20, r = 1.55 + 6.1 * (1 - Math.pow(t, 1.7));
                P(r * .94, y); P(r * 1.04, y + .7); P(r, y + 1.4);
            }
            P(1.25, 28.4); P(.85, 29.4); P(1, 29.9); P(.55, 31.2); P(.32, 32.6); P(.12, 34.2); P(0, 34.8);
            const body = new T.Mesh(new T.LatheGeometry(pts, detail ? 12 : 8), M.mosaic);
            body.rotation.y = Math.PI / 12;
            add(body, x, baseY, z);
            if (detail) {
                for (let i = 0; i < 5; i++) {
                    const t = (i * 2 + 1) / rings, y = 7.2 + t * 20 + .7, r = (1.55 + 6.1 * (1 - Math.pow(t, 1.7))) * 1.05;
                    const ring = new T.Mesh(new T.TorusGeometry(r * s, .16 * s, 6, 24), M.ring[i % 4]);
                    ring.rotation.x = Math.PI / 2; add(ring, x, baseY + y * s, z, false);
                }
                // golden trident at the top
                const top = baseY + 34.6 * s;
                add(new T.Mesh(new T.CylinderGeometry(.08, .1, 3.2, 6), M.gold), x, top + 1.5, z, false);
                [-1, 0, 1].forEach(d => {
                    const prong = new T.Mesh(new T.ConeGeometry(.12, .9, 5), M.gold);
                    add(prong, x + d * .35, top + 3.3 - Math.abs(d) * .2, z, false);
                });
                // four small niches with gold figures on the base faces
                for (let a = 0; a < 4; a++) {
                    const ang = a * Math.PI / 2, rr = 8.2 * s;
                    const niche = new T.Mesh(new T.BoxGeometry(1.6 * s, 2.6 * s, .6 * s), M.gold);
                    niche.rotation.y = ang; add(niche, x + Math.sin(ang) * rr, baseY + 5 * s, z + Math.cos(ang) * rr, false);
                }
            } else {
                add(new T.Mesh(new T.ConeGeometry(.12 * s * 4, 2 * s * 3, 5), M.gold), x, baseY + 34.8 * s + .6, z, false);
            }
            return body;
        }
        prang(.75, 9, 0, 0, true);
        for (const [x, z] of [[-17.5, -17.5], [17.5, -17.5], [-17.5, 17.5], [17.5, 17.5]]) prang(.36, 5, x, z, false);

        // ---- mondops as gateway pavilions over the lower stairs ----
        function pavilion(x, z, rot) {
            const g = new T.Group();
            for (const [px, pz] of [[-3.1, -1.6], [3.1, -1.6], [-3.1, 1.6], [3.1, 1.6]]) {
                const p = new T.Mesh(new T.CylinderGeometry(.35, .4, 4.2, 8), M.white); p.position.set(px, 2.1, pz); p.castShadow = true; g.add(p);
            }
            let w = 8, y = 4.2;
            for (let i = 0; i < 4; i++) {
                const tierM = new T.Mesh(new T.BoxGeometry(w, .9, 4.6 - i * .9), i % 2 ? M.ring[2] : M.mosaic);
                tierM.position.y = y + .45; tierM.castShadow = true; g.add(tierM); y += .9; w -= 1.6;
            }
            const spire = new T.Mesh(new T.ConeGeometry(.9, 4.5, 8), M.mosaic); spire.position.y = y + 2.2; spire.castShadow = true; g.add(spire);
            const tip = new T.Mesh(new T.ConeGeometry(.14, 1.4, 5), M.gold); tip.position.y = y + 5; g.add(tip);
            g.position.set(x, 1.2, z); g.rotation.y = rot; scene.add(g);
        }
        pavilion(0, 27.5, 0); pavilion(0, -27.5, 0); pavilion(27.5, 0, Math.PI / 2); pavilion(-27.5, 0, Math.PI / 2);

        // ---- ordination hall (อุโบสถ) with layered Thai roof ----
        function thaiRoof(len, width, h, y, color) {
            const shape = new T.Shape(); shape.moveTo(-width / 2, 0); shape.lineTo(0, h); shape.lineTo(width / 2, 0); shape.lineTo(-width / 2, 0);
            const geo = new T.ExtrudeGeometry(shape, { depth: len, bevelEnabled: false });
            geo.translate(0, 0, -len / 2);
            const m = new T.Mesh(geo, color); m.position.y = y; m.castShadow = true; m.receiveShadow = true;
            return m;
        }
        const hall = new T.Group();
        const walls = new T.Mesh(new T.BoxGeometry(9, 4.2, 18), M.white); walls.position.y = 2.1; walls.castShadow = true; walls.receiveShadow = true; hall.add(walls);
        const base = new T.Mesh(new T.BoxGeometry(11, 1, 21), M.stone); base.position.y = .5; base.receiveShadow = true; hall.add(base);
        for (let i = -4; i <= 4; i++) for (const sx of [-5, 5]) {
            const col = new T.Mesh(new T.CylinderGeometry(.3, .34, 4.4, 8), M.white); col.position.set(sx, 3.2, i * 2.2); col.castShadow = true; hall.add(col);
        }
        hall.add(thaiRoof(21, 12.5, 4.2, 5.4, M.roof));
        const r2 = thaiRoof(15, 9.5, 4.4, 7.2, M.roof); hall.add(r2);
        const ridge = new T.Mesh(new T.BoxGeometry(.4, .4, 15.6), M.roofEdge); ridge.position.y = 11.6; hall.add(ridge);
        for (const sz of [-1, 1]) { // chofa finials
            const chofa = new T.Mesh(new T.TorusGeometry(.8, .16, 6, 10, Math.PI), M.gold);
            chofa.position.set(0, 12.2, sz * 7.9); chofa.rotation.y = Math.PI / 2; hall.add(chofa);
            const gable = new T.Mesh(new T.CircleGeometry(2.4, 3), M.gold); gable.position.set(0, 8.8, sz * 7.55); gable.rotation.z = Math.PI / 2; if (sz < 0) gable.rotation.y = Math.PI; hall.add(gable);
        }
        hall.rotation.y = Math.PI / 2; hall.position.set(-66, 0, 0); scene.add(hall);
        // guardian giants (ยักษ์) at the gate, cute and colourful
        function giant(x, z, body, face) {
            const g = new T.Group();
            const legs = new T.Mesh(new T.CylinderGeometry(.9, 1.1, 2.4, 8), new T.MeshStandardMaterial({ color: body })); legs.position.y = 1.2; g.add(legs);
            const torso = new T.Mesh(new T.SphereGeometry(1.4, 10, 8), new T.MeshStandardMaterial({ color: body })); torso.position.y = 3.2; torso.scale.y = 1.2; g.add(torso);
            const head = new T.Mesh(new T.SphereGeometry(1.05, 12, 10), new T.MeshStandardMaterial({ color: face })); head.position.y = 5.2; g.add(head);
            for (const d of [-.38, .38]) { const e = new T.Mesh(new T.SphereGeometry(.2, 8, 6), new T.MeshStandardMaterial({ color: 0x2a1f33 })); e.position.set(d, 5.35, .92); g.add(e); }
            const crown = new T.Mesh(new T.ConeGeometry(.75, 2.6, 8), M.gold); crown.position.y = 7.2; g.add(crown);
            const club = new T.Mesh(new T.CylinderGeometry(.18, .3, 4.5, 6), M.red); club.position.set(1.7, 2.3, .5); club.rotation.z = -.25; g.add(club);
            g.traverse(o => { o.castShadow = true; });
            g.position.set(x, 0, z); g.rotation.y = Math.PI / 2; scene.add(g);
        }
        giant(-48, -4.5, 0x3f9b6b, 0x5fbf8a); giant(-48, 4.5, 0xf2f0ea, 0xfbe7d0);
        const gate = new T.Mesh(new T.BoxGeometry(1.2, 6, 12), M.white); gate.position.set(-50.5, 3, 0); scene.add(gate);
        const gateArch = new T.Mesh(new T.BoxGeometry(1.4, 6.2, 5.8), new T.MeshStandardMaterial({ color: 0x000000, transparent: true, opacity: 0 }));
        gateArch.visible = false;
        // ---- river Chao Phraya ----
        const water = new T.Mesh(new T.PlaneGeometry(113, 400, 1, 1), new T.MeshStandardMaterial({ color: 0x4f9cbc, roughness: .18, metalness: .25, normalMap: waterNormal(T), normalScale: new T.Vector2(.6, .6) }));
        water.rotation.x = -Math.PI / 2; water.position.set(47 + 56.5, -.35, 0); scene.add(water);
        k.water = water;
        const bank = new T.Mesh(new T.BoxGeometry(1.2, 1.2, 220), M.stoneDark); bank.position.set(47.2, -.1, 0); bank.receiveShadow = true; scene.add(bank);
        // riverside railing + lamps
        const railPosts = [], lamps = [];
        for (let z = -105; z <= 105; z += 2.5) railPosts.push(z);
        const railMesh = new T.InstancedMesh(new T.CylinderGeometry(.08, .08, 1, 5), M.white, railPosts.length);
        railPosts.forEach((z, i) => { m4.makeTranslation(46.6, .5, z); railMesh.setMatrixAt(i, m4); });
        scene.add(railMesh);
        const rail = new T.Mesh(new T.BoxGeometry(.12, .1, 210), M.white); rail.position.set(46.6, 1, 0); scene.add(rail);
        const lampMat = new T.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xffc46b, emissiveIntensity: 0 });
        k.lamps.push(lampMat);
        for (let z = -100; z <= 100; z += 14) {
            const pole = new T.Mesh(new T.CylinderGeometry(.08, .1, 3.4, 6), new T.MeshStandardMaterial({ color: 0x3b3b46 })); add(pole, 45.6, 1.7, z);
            const lamp = new T.Mesh(new T.SphereGeometry(.34, 10, 8), lampMat); add(lamp, 45.6, 3.5, z, false);
            lamps.push([45.6, z]);
        }
        // pier (ท่าเรือ) with a sign for the cross-river ferry
        const pier = new T.Mesh(new T.BoxGeometry(10, .5, 6), M.wood); pier.position.set(52, .05, -36); pier.receiveShadow = true; scene.add(pier);
        const roofP = thaiRoof(6, 6, 1.6, 3.2, M.roof); roofP.rotation.y = Math.PI / 2; roofP.position.set(51, 3.2, -36); scene.add(roofP);
        for (const [px, pz] of [[48, -38.5], [48, -33.5], [54, -38.5], [54, -33.5]]) add(new T.Mesh(new T.CylinderGeometry(.15, .15, 3.2, 6), M.wood), px, 1.6, pz);
        // ---- far bank: Wat Pho and the Grand Palace as soft silhouettes ----
        const far = new T.Group();
        for (let i = 0; i < 26; i++) {
            const r = rng(100 + i);
            const b = new T.Mesh(new T.BoxGeometry(6 + r() * 10, 3 + r() * 6, 6 + r() * 8), new T.MeshStandardMaterial({ color: [0xf4ecdf, 0xe9d9c4, 0xf2e2cf][i % 3] }));
            b.position.set(172 + r() * 45, b.geometry.parameters.height / 2, -110 + i * 9); far.add(b);
        }
        const chediCols = [0x7fbf9a, 0xf2a7b6, 0x86b7e0, 0xf3cf5c];
        for (let i = 0; i < 4; i++) { // the four great chedis of Wat Pho
            const c = new T.Mesh(new T.ConeGeometry(3, 16, 12), new T.MeshStandardMaterial({ color: chediCols[i], flatShading: true }));
            c.position.set(185 + (i % 2) * 7, 8, -40 + (i >> 1) * 8); far.add(c);
        }
        for (let i = 0; i < 6; i++) { // golden spires of the palace
            const c = new T.Mesh(new T.ConeGeometry(1.6, 18, 8), M.gold); c.position.set(190 + (i % 3) * 8, 9, 18 + (i >> 1) * 7); far.add(c);
            const roof = thaiRoof(14, 10, 4, 5, M.roof); roof.position.set(200, 0, 20 + i * 4); far.add(roof);
        }
        scene.add(far);
        // ---- boats on the river ----
        function boat(color, len) {
            const g = new T.Group();
            const s = new T.Shape(); s.moveTo(-len / 2, .4); s.quadraticCurveTo(-len / 2 + .5, -.5, 0, -.5); s.quadraticCurveTo(len / 2 - .5, -.5, len / 2 + .4, 1); s.lineTo(-len / 2, .4);
            const hull = new T.Mesh(new T.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: false }), new T.MeshStandardMaterial({ color }));
            hull.geometry.translate(0, 0, -.75); hull.rotation.y = Math.PI / 2; hull.castShadow = true; g.add(hull);
            const cover = new T.Mesh(new T.BoxGeometry(1.6, .12, len * .5), new T.MeshStandardMaterial({ color: 0x2f7fb5 })); cover.position.y = 1.8; g.add(cover);
            for (const d of [-1, 1]) for (const e of [-1, 1]) { const p = new T.Mesh(new T.CylinderGeometry(.05, .05, 1.4, 4), M.wood); p.position.set(d * .7, 1.1, e * len * .22); g.add(p); }
            const garland = new T.Mesh(new T.TorusGeometry(.22, .08, 6, 10), new T.MeshStandardMaterial({ color: 0xff9ec0 })); garland.position.set(0, .9, len / 2 + .25); g.add(garland);
            scene.add(g); return g;
        }
        k.boats.push({ g: boat(0x9a5b2f, 9), x: 62, z: -80, v: 4.2 }, { g: boat(0xc0392b, 7), x: 78, z: 60, v: -3 }, { g: boat(0x2e8b57, 11), x: 95, z: 10, v: 2.2 });

        // ---- trees, frangipani and flowering trees ----
        const trunkGeo = new T.CylinderGeometry(.25, .38, 2.6, 6), leafGeo = new T.IcosahedronGeometry(1.6, 0);
        const trunkMat = new T.MeshStandardMaterial({ color: 0x7a5236, roughness: 1 });
        const leafMats = [0x5fa65a, 0x76b85e, 0x4e9a58].map(c => new T.MeshStandardMaterial({ color: c, flatShading: true, roughness: .9 }));
        const pinkMat = new T.MeshStandardMaterial({ color: 0xf5a3c2, flatShading: true, roughness: .9 });
        const r = rng(42), trees = [];
        for (let i = 0; i < 70; i++) {
            const ang = r() * Math.PI * 2, dist = 36 + r() * 50;
            const x = Math.cos(ang) * dist, z = Math.sin(ang) * dist * 1.3;
            if (x > 33 || Math.abs(z) < 5 && x < -30 || Math.abs(x + 66) < 10 && Math.abs(z) < 14) continue;
            trees.push([x, z, .7 + r() * .7, r()]);
        }
        trees.forEach(([x, z, s, v]) => {
            const t = new T.Mesh(trunkGeo, trunkMat); t.scale.setScalar(s); add(t, x, 1.3 * s, z);
            const mat = v < .22 ? pinkMat : leafMats[(v * 3) | 0];
            for (let j = 0; j < 3; j++) {
                const l = new T.Mesh(leafGeo, mat); l.scale.setScalar(s * (1 - j * .2));
                add(l, x + (j - 1) * .7 * s, (2.9 + j * .8) * s, z + ((j % 2) - .5) * .6 * s);
            }
            k.blocks.push([x, z, .6 * s]);
        });
        // benches facing the river
        const benches = [];
        for (const z of [-20, 12, 30]) {
            const b = new T.Group();
            const seat = new T.Mesh(new T.BoxGeometry(.6, .12, 2.4), M.wood); seat.position.y = .55; b.add(seat);
            const back = new T.Mesh(new T.BoxGeometry(.12, .6, 2.4), M.wood); back.position.set(-.28, .9, 0); b.add(back);
            for (const e of [-1, 1]) { const l = new T.Mesh(new T.BoxGeometry(.5, .55, .1), M.stoneDark); l.position.set(0, .27, e); b.add(l); }
            b.position.set(43.5, 0, z); b.traverse(o => o.castShadow = true); scene.add(b);
            benches.push([43.5, z]); k.blocks.push([43.5, z, .7]);
        }
        k.benches = benches;
        // ---- collision, ground height and points of interest ----
        k.blocks.push([0, 0, 7.6]);                                     // central prang base on the top terrace
        for (const [x, z] of [[-17.5, -17.5], [17.5, -17.5], [-17.5, 17.5], [17.5, 17.5]]) k.blocks.push([x, z, 3.7]);
        for (const [x, z, rot] of [[0, 27.5, 0], [0, -27.5, 0], [27.5, 0, 1], [-27.5, 0, 1]])
            for (const [a, b] of [[-3.1, -1.6], [3.1, -1.6], [-3.1, 1.6], [3.1, 1.6]]) k.blocks.push(rot ? [x + b, z + a, .5] : [x + a, z + b, .5]);
        k.boxes.push([-71, -10.5, -61, 10.5]);                         // the hall
        k.boxes.push([-51.1, -6, -49.9, -2.4], [-51.1, 2.4, -49.9, 6]); // gate wall, open in the middle
        k.blocks.push([-48, -4.5, 1.3], [-48, 4.5, 1.3]);
        k.bounds = { minX: -100, maxX: 46.2, minZ: -110, maxZ: 110 };
        k.pierZone = { minX: 46, maxX: 56.5, minZ: -38.8, maxZ: -33.2 };
        k.ground = function (x, z) {
            if (x > 46 && x < 57 && z > -39 && z < -33) return .3;     // pier deck
            const ax = Math.abs(x), az = Math.abs(z), m = Math.max(ax, az), perp = ax >= az ? az : ax;
            const band = perp < 2.5;
            if (band) {
                if (m >= 13.5 && m <= 18) return 9 - (m - 13.5) / 4.5 * 4;
                if (m >= 21 && m <= 26) return 5 - (m - 21) / 5 * 3.8;
                if (m >= 30 && m <= 32) return 1.2 - (m - 30) / 2 * 1.2;
            }
            if (m <= 13.5) return 9;
            if (m <= 21) return 5;
            if (m <= 30) return 1.2;
            return 0;
        };
        k.spawn = { x: 44, z: -44, yaw: Math.atan2(44, -44) + .25 };
        k.landmark = { x: 0, z: 0, r: 34, height: 24 };
        k.lampsXZ = lamps;
        k.floodTargets = [[0, 12, 0]];
        k.cats = [["vcat_orange-tabby", 9, 24], ["vcat_tuxedo", -24, 6], ["vcat_khao-manee", 38, 18], ["vdog_cream", 36, -14]];
        k.pigeons = [24, 26];
        k.ferryTo = true;
    }

    // ---------- engine ----------
    function start(stage, o) {
        const t = tx(o.lang);
        const root = document.createElement("div");
        root.className = "hx h3d";
        const add = (tag, cls, text, fn) => {
            const e = document.createElement(tag); e.className = "hx-" + cls;
            if (text) e.textContent = text;
            if (fn) { e.type = "button"; e.addEventListener("click", fn); }
            root.append(e); return e;
        };
        const holder = add("div", "world");
        const back = add("button", "back", o.back, () => o.exit());
        add("strong", "title", o.name);
        const loading = add("p", "hint h3d-loading", t.loading);
        stage.append(root);
        back.focus({ preventScroll: true });
        let stopped = false, inner = null;
        function fallback() {
            if (stopped) return;
            root.remove();
            const note = t.fallback;
            inner = HikariExplore.start(stage, o);
            try { (window.toast || window.showToast || (() => {}))(note); } catch (e) { /* ไม่เป็นไร */ }
        }
        if (!SCENES[key(o.id)] || !webglOK()) { fallback(); return () => { stopped = true; if (inner) inner(); }; }
        loadThree().then(T => {
            if (stopped) return;
            try { inner = run(T, root, holder, loading, o, t, add); }
            catch (e) { console.warn("3D", e); fallback(); }
        }).catch(e => { console.warn("3D load", e); fallback(); });
        return () => { stopped = true; if (inner) inner(); root.remove(); };
    }

    function run(T, root, holder, loading, o, t, add) {
        const reduced = !!o.reduced || matchMedia("(prefers-reduced-motion: reduce)").matches;
        const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
        renderer.setPixelRatio(Math.min(1.75, devicePixelRatio || 1));
        renderer.outputColorSpace = T.SRGBColorSpace;
        renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
        renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
        const canvas = renderer.domElement; canvas.className = "hx-world"; canvas.tabIndex = 0;
        canvas.setAttribute("aria-label", o.name + " · " + t.hint);
        holder.replaceWith(canvas);
        const scene = new T.Scene();
        const camera = new T.PerspectiveCamera(55, 1, .1, 900);
        // sky dome with a vertical gradient
        const skyMat = new T.ShaderMaterial({
            side: T.BackSide, depthWrite: false,
            uniforms: { top: { value: new T.Color(0x7ec3ef) }, bottom: { value: new T.Color(0xfbe6c8) } },
            vertexShader: "varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}",
            fragmentShader: "uniform vec3 top; uniform vec3 bottom; varying vec3 vP; void main(){ float h=clamp(normalize(vP).y*1.6+.1,0.,1.); gl_FragColor=vec4(mix(bottom,top,h),1.);}"
        });
        const sky = new T.Mesh(new T.SphereGeometry(600, 24, 12), skyMat); scene.add(sky);
        scene.fog = new T.Fog(0xd8e8ef, 90, 420);
        const hemi = new T.HemisphereLight(0xfff6e6, 0x7fa86a, 1.1); scene.add(hemi);
        const sun = new T.DirectionalLight(0xfff1d6, 2.6);
        sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
        Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 220 });
        sun.shadow.bias = -.0006; sun.shadow.normalBias = .04;
        scene.add(sun, sun.target);
        const k = { night: [], lamps: [], boats: [], blocks: [], boxes: [], benches: [] };
        SCENES[key(o.id)](T, scene, k);
        // floodlights for the night
        const flood = [new T.PointLight(0xffc27a, 0, 70, 1.4), new T.PointLight(0xffd9a0, 0, 60, 1.4)];
        flood[0].position.set(14, 6, 14); flood[1].position.set(-14, 6, -10); flood.forEach(l => scene.add(l));
        const lampLights = [new T.PointLight(0xffc46b, 0, 22, 1.6), new T.PointLight(0xffc46b, 0, 22, 1.6)];
        lampLights.forEach(l => scene.add(l));
        // clouds
        const cloudTex = roundTex(T, "rgba(255,255,255,.95)", "rgba(255,255,255,0)");
        const clouds = [];
        for (let i = 0; i < 14; i++) {
            const r = rng(500 + i)(), s = new T.Sprite(new T.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, fog: false, opacity: .85 }));
            s.scale.set(60 + r * 50, 22 + r * 14, 1); s.position.set(-250 + i * 40, 110 + (i % 3) * 18, -220 + (i * 73) % 440); scene.add(s); clouds.push(s);
        }

        // ---- characters (ภาพ 2D เดิมของเกม ยืนในโลก 3D) ----
        const loader = new T.TextureLoader();
        const shadowTex = roundTex(T, "rgba(40,30,50,.45)", "rgba(40,30,50,0)");
        function actor(name, height) {
            const g = new T.Group();
            const tex = loader.load(imgPath(name), tx => { tx.colorSpace = T.SRGBColorSpace; const a = tx.image.width / tx.image.height; sp.scale.set(height * a, height, 1); sp.userData.aspect = a; });
            tex.colorSpace = T.SRGBColorSpace;
            const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, alphaTest: .05 }));
            sp.scale.set(height, height, 1); sp.center.set(.5, 0); g.add(sp);
            const sh = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
            sh.rotation.x = -Math.PI / 2; sh.position.y = .03; sh.scale.set(height * .75, height * .45, 1); g.add(sh);
            g.userData = { sp, tex, height, name };
            scene.add(g); return g;
        }
        function setFacing(a, dirSign) {
            const tex = a.userData.tex; const want = dirSign < 0 ? -1 : 1;
            if (tex.repeat.x !== want) { tex.repeat.x = want; tex.offset.x = want < 0 ? 1 : 0; tex.wrapS = T.RepeatWrapping; tex.needsUpdate = true; }
        }
        const pet = o.pet || {};
        const hero = actor(pet.happy || "mew_happy", 1.9);
        const friends = Object.entries(o.avatars || {}).filter(([w]) => w !== o.world).slice(0, 2).map(([w, src], i) => {
            const nm = String(src).replace(/^.*\/(.+)\.webp$/, "$1");
            const a = actor(nm, 1.5); a.userData.lag = 2.2 + i * 1.6; a.userData.side = i ? 1 : -1; return a;
        });
        const animals = (k.cats || []).map(([nm, x, z]) => { const a = actor(nm, 1.25); a.position.set(x, k.ground(x, z), z); a.userData.home = [x, z]; return a; });
        // pigeons (นกพิราบ) that flutter away when you come close
        const pigeonMat = new T.MeshStandardMaterial({ color: 0x9aa0b4, flatShading: true });
        const pigeons = [];
        if (k.pigeons) for (let i = 0; i < 16; i++) {
            const r = rng(900 + i);
            const p = new T.Mesh(new T.ConeGeometry(.16, .5, 5), pigeonMat); p.rotation.z = Math.PI / 2;
            const g = new T.Group(); g.add(p); const hd = new T.Mesh(new T.SphereGeometry(.11, 6, 5), pigeonMat); hd.position.set(.28, .1, 0); g.add(hd);
            const hx = k.pigeons[0] + (r() - .5) * 8, hz = k.pigeons[1] + (r() - .5) * 8;
            g.position.set(hx, .15, hz); g.rotation.y = r() * 6; scene.add(g);
            pigeons.push({ g, hx, hz, fly: 0, ph: r() * 6 });
        }
        // floating labels and hearts
        const label = textSprite(T, "✨ " + t.look, { size: 40 }); label.visible = false; scene.add(label);
        const heartTex = canvasTex(T, 64, 64, (g) => { g.font = "48px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("💗", 32, 36); });
        const hearts = [];
        function burst(x, y, z) {
            for (let i = 0; i < 5; i++) {
                const s = new T.Sprite(new T.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false }));
                s.scale.set(.6, .6, 1); s.position.set(x + (Math.random() - .5), y + 1.4, z + (Math.random() - .5)); scene.add(s);
                hearts.push({ s, life: 1.4, vy: 1 + Math.random() });
            }
        }
        // rain
        const rainN = 1400, rainGeo = new T.BufferGeometry(), rainPos = new Float32Array(rainN * 6);
        rainGeo.setAttribute("position", new T.BufferAttribute(rainPos, 3));
        const rain = new T.LineSegments(rainGeo, new T.LineBasicMaterial({ color: 0xcfe2f2, transparent: true, opacity: .55 }));
        rain.visible = false; rain.frustumCulled = false; scene.add(rain);
        const drops = [];
        for (let i = 0; i < rainN; i++) drops.push([(Math.random() - .5) * 60, Math.random() * 30, (Math.random() - .5) * 60]);

        // ---- UI ----
        loading.remove();
        const hint = add("span", "hint", t.hint);
        setTimeout(() => { hint.hidden = true; }, 6000);
        const home = add("button", "home", "⌂", () => place(k.spawn.x, k.spawn.z, k.spawn.yaw));
        home.setAttribute("aria-label", o.back);
        const bar = add("div", "bar h3d-bar");
        const tBtn = document.createElement("button"); tBtn.type = "button"; bar.append(tBtn);
        const rBtn = document.createElement("button"); rBtn.type = "button"; rBtn.textContent = "🌧️ " + t.rain; bar.append(rBtn);
        const pad = add("div", "pad"), knob = document.createElement("span"); pad.append(knob);
        const act = add("button", "act", t.rest, interact);
        const info = add("div", "photo h3d-info"); info.hidden = true;
        const infoImg = document.createElement("img"); infoImg.alt = ""; infoImg.src = "game/img/attr/" + key(o.id) + ".webp"; infoImg.onerror = () => infoImg.remove();
        const infoT = document.createElement("strong"); infoT.textContent = o.name;
        const infoP = document.createElement("p"); infoP.textContent = t.info;
        const infoN = document.createElement("small"); infoN.textContent = t.note;
        info.append(infoImg, infoT, infoP, infoN);
        info.addEventListener("click", () => { info.hidden = true; canvas.focus(); });
        const breath = add("p", "hint h3d-breath"); breath.hidden = true;

        // ---- state ----
        const P = { x: 0, z: 0, y: 0, yaw: 0, vx: 0, vz: 0 };
        const cam = { yaw: 0, pitch: .42, dist: 12, lastDrag: -10 };
        let target = null, resting = false, restT = 0, raining = false, timeMode = 0, timeMix = { v: 0 }, clock = 0, frame = 0, lastNow = performance.now();
        const stick = { x: 0, y: 0, id: null }, keys = new Set();
        function place(x, z, yaw) { P.x = x; P.z = z; P.y = k.ground(x, z); cam.yaw = yaw; target = null; endRest(); friends.forEach((f, i) => f.position.set(x - 1.5 - i, P.y, z + (i ? 1 : -1))); }
        place(k.spawn.x, k.spawn.z, k.spawn.yaw);
        function blocked(x, z, y0) {
            const b = k.bounds;
            const onPier = k.pierZone && x >= k.pierZone.minX && x <= k.pierZone.maxX && z >= k.pierZone.minZ && z <= k.pierZone.maxZ;
            if (!onPier && (x < b.minX || x > b.maxX || z < b.minZ || z > b.maxZ)) return true;
            for (const [bx, bz, r] of k.blocks) if ((x - bx) ** 2 + (z - bz) ** 2 < (r + .45) ** 2) return true;
            for (const [x0, z0, x1, z1] of k.boxes) if (x > x0 - .4 && x < x1 + .4 && z > z0 - .4 && z < z1 + .4) return true;
            return Math.abs(k.ground(x, z) - y0) > .55;
        }

        // ---- time of day ----
        const TIMES = [
            { key: "day", top: 0x7ec3ef, bottom: 0xfbe6c8, fog: 0xd8e8ef, sun: 0xfff1d6, si: 2.6, hemi: 1.1, sunPos: [60, 90, 30], lamps: 0, flood: 0, exp: 1.05 },
            { key: "dusk", top: 0x6d74c2, bottom: 0xffb685, fog: 0xf2c3a6, sun: 0xffa463, si: 1.7, hemi: .7, sunPos: [120, 28, -40], lamps: .7, flood: 0, exp: 1.1 },
            { key: "night", top: 0x0c1636, bottom: 0x2c3a78, fog: 0x1f2b52, sun: 0x9fb6ff, si: .35, hemi: .28, sunPos: [-40, 80, 60], lamps: 2.2, flood: 90, exp: 1.2 }
        ];
        const cur = { top: new T.Color(), bottom: new T.Color(), fog: new T.Color(), sun: new T.Color(), si: 0, hemi: 0, lamps: 0, flood: 0, exp: 1, sunPos: new T.Vector3() };
        function applyTime(instant) {
            const tt = TIMES[timeMode], a = instant ? 1 : .04;
            cur.top.lerp(new T.Color(tt.top), a); cur.bottom.lerp(new T.Color(tt.bottom), a);
            const fogC = new T.Color(tt.fog); if (raining) fogC.lerp(new T.Color(0x8d98a6), .55);
            cur.fog.lerp(fogC, a); cur.sun.lerp(new T.Color(tt.sun), a);
            cur.si += ((raining ? tt.si * .45 : tt.si) - cur.si) * a; cur.hemi += (tt.hemi - cur.hemi) * a;
            cur.lamps += (tt.lamps - cur.lamps) * a; cur.flood += (tt.flood - cur.flood) * a; cur.exp += (tt.exp - cur.exp) * a;
            cur.sunPos.lerp(new T.Vector3(...tt.sunPos), a);
            skyMat.uniforms.top.value.copy(cur.top); skyMat.uniforms.bottom.value.copy(cur.bottom);
            if (raining) { skyMat.uniforms.top.value.lerp(new T.Color(0x6f7b8c), .5); skyMat.uniforms.bottom.value.lerp(new T.Color(0xa9b2bd), .5); }
            scene.fog.color.copy(cur.fog); scene.fog.far = raining ? 220 : 420;
            sun.color.copy(cur.sun); sun.intensity = cur.si; hemi.intensity = cur.hemi;
            renderer.toneMappingExposure = cur.exp;
            k.lamps.forEach(m => m.emissiveIntensity = cur.lamps);
            k.night.forEach(m => { m.emissive = m.emissive || new T.Color(); m.emissive.setHex(0xffb070); m.emissiveIntensity = cur.flood / 600; });
            flood.forEach(l => l.intensity = cur.flood);
            lampLights.forEach(l => l.intensity = cur.lamps * 6);
            clouds.forEach(c => c.material.opacity = timeMode === 2 ? .15 : raining ? .95 : .85);
        }
        function setTimeLabel() { const tt = TIMES[timeMode].key; tBtn.textContent = (tt === "day" ? "☀️ " : tt === "dusk" ? "🌇 " : "🌙 ") + t[tt]; }
        tBtn.addEventListener("click", () => { timeMode = (timeMode + 1) % 3; setTimeLabel(); if (reduced) applyTime(true); });
        rBtn.addEventListener("click", () => { raining = !raining; rain.visible = raining && !reduced; rBtn.setAttribute("aria-pressed", raining); if (reduced) applyTime(true); });
        rBtn.setAttribute("aria-pressed", "false");
        setTimeLabel(); applyTime(true);

        // ---- interaction (ทักทาย / ดูข้อมูล / แวะพัก / ข้ามฟาก) ----
        function context() {
            for (const a of animals) if (Math.hypot(a.position.x - P.x, a.position.z - P.z) < 3) return { kind: "greet", a };
            if (k.ferryTo && o.nearby && o.nearby.length && P.x > 49) return { kind: "ferry" };
            if (Math.hypot(P.x - k.landmark.x, P.z - k.landmark.z) < k.landmark.r) return { kind: "look" };
            return { kind: "rest" };
        }
        let ctx = { kind: "rest" };
        function refreshAct() {
            const c = context(); ctx = c;
            const text = c.kind === "greet" ? "💗 " + t.greet : c.kind === "look" ? "🏛️ " + t.look : c.kind === "ferry" ? "⛴️ " + t.ferry + " → " + (o.aN ? o.aN(o.nearby[0]) : "") : "🌿 " + t.rest;
            if (act.textContent !== text) act.textContent = text;
        }
        function interact() {
            if (resting) { endRest(); return; }
            if (ctx.kind === "greet") {
                const a = ctx.a; burst(a.position.x, a.position.y, a.position.z); a.userData.jump = 1;
                const say = textSprite(T, t.hello, { size: 34 }); say.position.set(a.position.x, a.position.y + 2.2, a.position.z); scene.add(say);
                hearts.push({ s: say, life: 1.6, vy: .4 });
            } else if (ctx.kind === "look") { info.hidden = !info.hidden; }
            else if (ctx.kind === "ferry") { o.exit(o.nearby[0]); }
            else startRest();
        }
        function startRest() { resting = true; restT = 0; breath.hidden = false; target = null; act.textContent = "▶ " + t.restEnd; }
        function endRest() { if (!resting) return; resting = false; breath.hidden = true; refreshAct(); }

        // ---- input ----
        const abort = new AbortController();
        const on = (n, e, f, opt) => n.addEventListener(e, f, Object.assign({ signal: abort.signal }, opt || {}));
        function padMove(e) {
            const r = pad.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
            let dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2); const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
            stick.x = dx; stick.y = dy; knob.style.transform = `translate(${dx * 28}px,${dy * 28}px)`;
        }
        on(pad, "pointerdown", e => { stick.id = e.pointerId; pad.setPointerCapture(e.pointerId); padMove(e); target = null; endRest(); e.preventDefault(); });
        on(pad, "pointermove", e => { if (e.pointerId === stick.id) padMove(e); });
        const padEnd = e => { if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; knob.style.transform = ""; } };
        on(pad, "pointerup", padEnd); on(pad, "pointercancel", padEnd);
        const touches = new Map(); let pinch0 = 0, dist0 = 0, downAt = null;
        on(canvas, "pointerdown", e => { touches.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); downAt = [e.clientX, e.clientY, performance.now()]; if (touches.size === 2) { const [a, b] = [...touches.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); dist0 = cam.dist; } });
        on(canvas, "pointermove", e => {
            const prev = touches.get(e.pointerId); if (!prev) return;
            const now = [e.clientX, e.clientY]; touches.set(e.pointerId, now);
            if (touches.size === 2) { const [a, b] = [...touches.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch0) cam.dist = Math.min(70, Math.max(4, dist0 * pinch0 / d)); return; }
            cam.yaw -= (now[0] - prev[0]) * .006; cam.pitch = Math.min(1.15, Math.max(.08, cam.pitch + (now[1] - prev[1]) * .004)); cam.lastDrag = clock;
        });
        const ray = new T.Raycaster(), ndc = new T.Vector2(), groundPlane = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3();
        on(canvas, "pointerup", e => {
            touches.delete(e.pointerId); if (touches.size < 2) pinch0 = 0;
            if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 8 && performance.now() - downAt[2] < 350) {
                if (resting) { endRest(); return; }
                const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
                ray.setFromCamera(ndc, camera);
                for (const h of [P.y, 9, 5, 1.2, 0]) { groundPlane.constant = -h; if (ray.ray.intersectPlane(groundPlane, hit) && Math.abs(k.ground(hit.x, hit.z) - h) < .2) { target = [hit.x, hit.z]; break; } }
            }
            downAt = null;
        });
        on(canvas, "pointercancel", e => touches.delete(e.pointerId));
        on(canvas, "wheel", e => { cam.dist = Math.min(70, Math.max(4, cam.dist * (e.deltaY > 0 ? 1.1 : .9))); e.preventDefault(); }, { passive: false });
        on(window, "keydown", e => {
            if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
            if (e.key === "Escape") { const hs = document.getElementById("helpSheet"); if (hs && !hs.hidden) return; if (!info.hidden) info.hidden = true; else o.exit(); e.preventDefault(); return; }
            if (/^(Arrow|w|a|s|d|W|A|S|D)/.test(e.key)) { keys.add(e.key.toLowerCase()); target = null; endRest(); e.preventDefault(); }
            if (e.key === " " || e.key === "Enter") { if (document.activeElement === canvas) { interact(); e.preventDefault(); } }
        });
        on(window, "keyup", e => keys.delete(e.key.toLowerCase()));
        function resize() {
            const w = root.clientWidth || 390, h = root.clientHeight || 700;
            renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
        }
        const ro = new ResizeObserver(resize); ro.observe(root); resize();

        // ---- loop ----
        const camPos = new T.Vector3(), look = new T.Vector3();
        let raf = 0, visible = true;
        on(document, "visibilitychange", () => { visible = !document.hidden; if (visible) { lastNow = performance.now(); loop(); } });
        function loop() {
            if (!visible) return;
            raf = requestAnimationFrame(loop);
            const now = performance.now(), dt = Math.min(.05, (now - lastNow) / 1000); lastNow = now; clock += dt; frame++;
            // movement input in camera space
            let ix = stick.x, iz = stick.y;
            if (keys.has("arrowleft") || keys.has("a")) ix -= 1; if (keys.has("arrowright") || keys.has("d")) ix += 1;
            if (keys.has("arrowup") || keys.has("w")) iz -= 1; if (keys.has("arrowdown") || keys.has("s")) iz += 1;
            const il = Math.hypot(ix, iz); if (il > 1) { ix /= il; iz /= il; }
            const speed = 5.2;
            const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);         // forward = away from camera
            const rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
            let mx = (fx * -iz + rx * ix) * speed * dt, mz = (fz * -iz + rz * ix) * speed * dt;
            if (target && !ix && !iz && !resting) {                        // แตะพื้นเพื่อเดินไป
                const dx = target[0] - P.x, dz = target[1] - P.z, d = Math.hypot(dx, dz);
                if (d < .35) target = null; else { const st = Math.min(d, speed * dt); mx = dx / d * st; mz = dz / d * st; }
            }
            const moving = Math.hypot(mx, mz) > .001;
            if (moving && !resting) {
                if (!blocked(P.x + mx, P.z + mz, P.y)) { P.x += mx; P.z += mz; }
                else if (!blocked(P.x + mx, P.z, P.y)) P.x += mx;
                else if (!blocked(P.x, P.z + mz, P.y)) P.z += mz;
                else target = null;
                P.y = k.ground(P.x, P.z);
                // gentle camera follow behind the walking direction when not dragging
                if (clock - cam.lastDrag > 1.2 && (stick.id !== null || target || keys.size)) {
                    const want = Math.atan2(-mx, -mz); let d = want - cam.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
                    if (Math.abs(d) < 2.4) cam.yaw += d * Math.min(1, dt * (target ? 2.2 : .8));
                }
                const sx = mx * rx + mz * rz; if (Math.abs(sx) > .002) setFacing(hero, sx);
            }
            const bob = moving && !reduced ? Math.abs(Math.sin(clock * 11)) * .12 : 0;
            hero.position.set(P.x, P.y + bob, P.z);
            const sq = moving && !reduced ? 1 + Math.sin(clock * 22) * .03 : 1 + (resting ? 0 : Math.sin(clock * 2) * .015);
            hero.userData.sp.scale.y = hero.userData.height * sq;
            // friends follow along a little behind
            friends.forEach(f => {
                const lag = f.userData.lag, tx = P.x - fx * lag + rx * f.userData.side * .9, tz = P.z - fz * lag + rz * f.userData.side * .9;
                const dx = tx - f.position.x, dz = tz - f.position.z, d = Math.hypot(dx, dz);
                if (d > .2) { const st = Math.min(d, (d > 6 ? 9 : 4.6) * dt); const nx = f.position.x + dx / d * st, nz = f.position.z + dz / d * st; if (!blocked(nx, nz, k.ground(f.position.x, f.position.z)) || d > 10) { f.position.x = nx; f.position.z = nz; } setFacing(f, dx * rx + dz * rz); }
                f.position.y = k.ground(f.position.x, f.position.z) + (d > .4 && !reduced ? Math.abs(Math.sin(clock * 10 + lag)) * .1 : 0);
            });
            // animals: idle sway and a happy hop when greeted
            animals.forEach((a, i) => {
                const j = a.userData.jump || 0; if (j > 0) a.userData.jump = Math.max(0, j - dt * 1.6);
                a.position.y = k.ground(a.position.x, a.position.z) + Math.sin((1 - j) * Math.PI) * (j > 0 ? .9 : 0);
                a.userData.sp.scale.y = a.userData.height * (1 + Math.sin(clock * 1.6 + i) * .02);
            });
            // pigeons
            pigeons.forEach(p => {
                const d = Math.hypot(p.g.position.x - P.x, p.g.position.z - P.z);
                if (d < 4 && !p.fly) p.fly = 1;
                if (p.fly) {
                    p.fly += dt; const up = Math.min(1, p.fly / 1.2);
                    p.g.position.y = .15 + Math.sin(Math.min(Math.PI, p.fly * 1.1)) * 6 * up;
                    p.g.position.x += Math.cos(p.ph) * dt * 4; p.g.position.z += Math.sin(p.ph) * dt * 4;
                    p.g.children[0].rotation.x = Math.sin(clock * 30) * .6;
                    if (p.fly > 2.9) { p.fly = 0; p.g.position.set(p.hx + (Math.random() - .5) * 6, .15, p.hz + (Math.random() - .5) * 6); }
                } else if (!reduced) { p.g.position.y = .15 + Math.max(0, Math.sin(clock * 3 + p.ph)) * .05; p.g.rotation.y += Math.sin(clock + p.ph) * dt * .6; }
            });
            // boats and water
            k.boats.forEach(b => { b.z += b.v * dt * (reduced ? .4 : 1); if (b.z > 120) b.z = -120; if (b.z < -120) b.z = 120; b.g.position.set(b.x, -.1 + Math.sin(clock * 1.4 + b.x) * .06, b.z); b.g.rotation.y = b.v > 0 ? 0 : Math.PI; });
            if (k.water && !reduced) { const nm = k.water.material.normalMap; nm.offset.x = clock * .02; nm.offset.y = clock * .035; }
            clouds.forEach((c, i) => { c.position.x += dt * (1.5 + i % 3); if (c.position.x > 320) c.position.x = -320; });
            // hearts
            for (let i = hearts.length - 1; i >= 0; i--) { const h = hearts[i]; h.life -= dt; h.s.position.y += h.vy * dt; h.s.material.opacity = Math.min(1, h.life); if (h.life <= 0) { scene.remove(h.s); h.s.material.dispose(); hearts.splice(i, 1); } }
            // rain
            if (rain.visible) {
                for (let i = 0; i < rainN; i++) { const d = drops[i]; d[1] -= dt * 28; if (d[1] < 0) d[1] += 30; const x = P.x + d[0], z = P.z + d[2], y = d[1]; rainPos.set([x, y, z, x - .05, y + .7, z], i * 6); }
                rainGeo.attributes.position.needsUpdate = true;
            }
            // nearest lamps light up at dusk/night
            if (frame % 20 === 0 && k.lampsXZ) {
                const near = k.lampsXZ.map(l => [Math.hypot(l[0] - P.x, l[1] - P.z), l]).sort((a, b) => a[0] - b[0]).slice(0, 2);
                near.forEach(([, l], i) => lampLights[i].position.set(l[0], 3.3, l[1]));
            }
            applyTime(reduced);
            // landmark label
            const dl = Math.hypot(P.x - k.landmark.x, P.z - k.landmark.z);
            label.visible = dl < k.landmark.r + 25 && dl > 10; label.position.set(k.landmark.x, k.landmark.height + 13, k.landmark.z);
            // resting: slow orbit toward the prang + breathing prompt (หายใจเข้า 4 วิ ออก 6 วิ)
            if (resting) {
                restT += dt; const ph = restT % 10; breath.textContent = ph < 4 ? t.breatheIn : t.breatheOut;
                if (!reduced) cam.yaw += dt * .06;
                hero.userData.sp.scale.y = hero.userData.height * (1 + (ph < 4 ? ph / 4 : 1 - (ph - 4) / 6) * .04);
            }
            if (frame % 10 === 0) refreshAct();
            // camera
            const cy = P.y + 1.2, cd = cam.dist;
            camPos.set(P.x + Math.sin(cam.yaw) * Math.cos(cam.pitch) * cd, cy + Math.sin(cam.pitch) * cd, P.z + Math.cos(cam.yaw) * Math.cos(cam.pitch) * cd);
            const minY = Math.max(k.ground(camPos.x, camPos.z), 0) + .6; if (camPos.y < minY) camPos.y = minY;
            camera.position.lerp(camPos, reduced ? 1 : .18);
            look.set(P.x, cy, P.z); camera.lookAt(look);
            sun.position.set(P.x + cur.sunPos.x, cur.sunPos.y, P.z + cur.sunPos.z); sun.target.position.set(P.x, 0, P.z);
            sky.position.copy(camera.position);
            renderer.render(scene, camera);
        }
        loop();
        canvas.focus({ preventScroll: true });
        window.__h3d = { P, cam, k, interact, place, setTime: m => { timeMode = m; setTimeLabel(); applyTime(true); }, setRain: v => { raining = v; rain.visible = v && !reduced; applyTime(true); }, ctx: () => context().kind };
        return function stop() {
            cancelAnimationFrame(raf); abort.abort(); ro.disconnect();
            scene.traverse(obj => { if (obj.geometry) obj.geometry.dispose(); const m = obj.material; if (m) (Array.isArray(m) ? m : [m]).forEach(mm => { if (mm.map) mm.map.dispose(); if (mm.normalMap) mm.normalMap.dispose(); mm.dispose(); }); });
            renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) { /* ไม่เป็นไร */ }
            delete window.__h3d;
        };
    }
    return { start, has, label: lang => tx(lang).label, webgl: webglOK };
})();
