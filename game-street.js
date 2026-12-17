// ===== v32 map design · virtual street walks, never device coordinates =====
var HikariStreet = (() => {
    "use strict";
    const labels = {
        th:"เดินตามถนน|แผนที่จำลองในเกม · ลากเพื่อหมุน แตะแผนที่เพื่อย้าย|ไม่พบทางใกล้ ๆ ลองแตะถนนบนแผนที่|โหลดแผนที่ไม่ได้ ลองเดินสำรวจแทน|พบผู้เล่น · แชร์จุดในเกม|ออกจากกลุ่ม|โบกมือ|ออฟไลน์",
        en:"Street walk|Game view · Swipe to turn, tap map to move|No nearby path. Tap a road on the map|Map unavailable. Try free exploration|Meet players · Share game position|Leave group|Wave|Offline",
        zh:"街道漫步|游戏模拟 · 滑动转向，点地图移动|附近无路，请点地图上的道路|地图不可用，请自由探索|遇见玩家 · 分享游戏位置|离开小组|挥手|离线",
        hi:"सड़क पर चलें|खेल दृश्य · घुमाने के लिए स्वाइप करें, जाने के लिए नक्शा छुएँ|पास रास्ता नहीं है। सड़क छुएँ|नक्शा उपलब्ध नहीं है। स्वतंत्र रूप से घूमें|खिलाड़ियों से मिलें · खेल का स्थान साझा करें|समूह छोड़ें|हाथ हिलाएँ|ऑफ़लाइन",
        es:"Paseo por calles|Simulación · Desliza para girar, toca el mapa para moverte|Sin senda cercana. Toca una calle|Mapa no disponible. Explora libremente|Conocer jugadores · Compartir posición virtual|Salir del grupo|Saludar|Sin conexión",
        fr:"Balade en ville|Simulation · Glissez pour tourner, touchez la carte pour avancer|Aucun chemin proche. Touchez une rue|Carte indisponible. Essayez la balade libre|Rencontrer des joueurs · Partager la position virtuelle|Quitter le groupe|Saluer|Hors ligne",
        ar:"جولة في الشوارع|محاكاة · اسحب للدوران والمس الخريطة للانتقال|لا طريق قريب. المس شارعًا|الخريطة غير متاحة. جرّب التجول الحر|لقاء لاعبين · مشاركة الموقع في اللعبة|مغادرة المجموعة|تلويح|غير متصل",
        pt:"Passeio pelas ruas|Simulação · Deslize para girar, toque no mapa para mover|Sem caminho próximo. Toque numa rua|Mapa indisponível. Explore livremente|Conhecer jogadores · Partilhar posição virtual|Sair do grupo|Acenar|Offline",
        ru:"Прогулка по улицам|Игра · Смахните для поворота, коснитесь карты для перехода|Нет пути рядом. Нажмите на дорогу|Карта недоступна. Попробуйте свободную прогулку|Встречи · Показать позицию в игре|Выйти из группы|Помахать|Не в сети",
        ja:"街歩き|ゲーム内の景色 · スワイプで回転、地図をタップして移動|道が見つかりません。道路をタップしてください|地図を開けません。自由に探索してみましょう|プレイヤーと会う · ゲーム内の位置を共有|退出|手を振る|オフライン"
    };
    const words = lang => (labels[lang] || labels.en).split("|");
    const colors = {mountain:"#ef6792",temple:"#f78c29",historic:"#fb883d",worship:"#ad73ed",museum:"#9864dc",
        garden:"#83c552",park:"#83c552",market:"#62b958",river:"#2194e5",waterfall:"#329cea",lake:"#388cee",
        island:"#17bba7",beach:"#13b5b1",oldtown:"#b475e2",landmark:"#ea655e"};
    const types = {village:"oldtown",hamlet:"oldtown",museum:"museum",attraction:"landmark",monument:"historic",
        archaeological_site:"historic",castle:"historic",ruins:"historic",memorial:"historic",viewpoint:"viewpoint",
        temple:"temple",place_of_worship:"worship",waterfall:"waterfall",park:"park",garden:"garden",marketplace:"market"};
    function layer(map,name) {
        if (!map.getSource("openmaptiles")) return [];
        return map.querySourceFeatures("openmaptiles",{sourceLayer:name});
    }
    function features(map,lang,thai) {
        if (map.getZoom()<11) return [];
        const result=[];
        for (const f of [...(thai ? layer(map,"place") : []), ...layer(map,"poi")]) {
            if (f.geometry.type!=="Point") continue;
            const p=f.properties, type=types[p.subclass] || types[p.class];
            const name=p["name:"+lang] || (lang==="th" && p.name) || p["name:en"] || p.name_en || p.name;
            if (type && name) result.push({loc:f.geometry.coordinates,type,name});
        }
        return result;
    }

    // Use tile linework in local metres. A normal step must start on the
    // current segment or one of its connected ends. A map tap can relocate.
    const rad=Math.PI/180;
    const classes=["path","track","minor","service","tertiary","secondary","primary","pedestrian","living_street","residential","unclassified"];
    function roads(map) {
        const lines=[];
        for(const f of layer(map,"transportation")) {
            const p=f.properties, g=f.geometry;
            if (!classes.includes(p.class)
                || p.access==="no" || p.access==="private" || p.foot==="no" || p.foot==="private") continue;
            if(g.type==="LineString") lines.push(g.coordinates);
            if(g.type==="MultiLineString") lines.push(...g.coordinates);
        }
        return lines;
    }
    function snap(lines,origin,bearing,step,limit) {
        const sx=111320*Math.cos(origin[1]*rad), sy=111320;
        const dx=Math.sin(bearing*rad), dy=Math.cos(bearing*rad);
        let score=limit, best=null;
        for(const line of lines) for(let i=1;i<line.length;i++) {
            const a=line[i-1], b=line[i];
            const x=(a[0]-origin[0])*sx, y=(a[1]-origin[1])*sy;
            const u=(b[0]-a[0])*sx, v=(b[1]-a[1])*sy, len=Math.hypot(u,v);
            if(!len) continue;
            const t=Math.min(1,Math.max(0,-(x*u+y*v)/(len*len)));
            const d=Math.hypot(x+u*t,y+v*t);
            if(d>limit) continue;
            let sign=u*dx+v*dy>=0?1:-1;
            // At a dead end start facing the usable part of the street.
            if(!step && ((sign>0 && (1-t)*len<.1) || (sign<0 && t*len<.1))) sign=-sign;
            const alignment=sign*(u*dx+v*dy)/len;
            const end=Math.max(0,Math.min(1,t+step*sign/len));
            if(step && (alignment<.35 || Math.abs(end-t)*len<.01)) continue;
            const cost=d+(step?1-alignment:0);
            if(cost>=score) continue;
            score=cost;
            best={point:[a[0]+u*end/sx,a[1]+v*end/sy],angle:Math.atan2(sign*u,sign*v)/rad};
        }
        return best;
    }
    function start(stage,o) {
        const t=words(o.lang);
        function node(parent,tag,cls,text) {
            const el=document.createElement(tag);
            el.className=cls;
            if(text) el.textContent=text;
            parent.append(el);
            return el;
        }
        function button(parent,text,fn) {
            const b=node(parent,"button","",text);
            b.type="button";
            b.onclick=fn;
            return b;
        }
        const root=node(stage,"section","hs"), header=node(root,"header","");
        const back=button(header,"‹ "+o.back,()=>o.exit());
        const title=node(header,"b","",o.name);
        if(o.lead && (o.id===o.lead[0] || o.id==="a-"+o.lead[0]) && o.lead[9]) {
            const cover=node(header,"img","hs-cover");
            cover.alt=o.name; cover.src="game/img/attr/"+o.lead[0]+".webp";
        }
        const up=node(root,"div","hs-map hs-view"), nav=node(root,"nav",""), down=node(root,"div","hs-map");
        const footer=node(root,"footer",""), status=node(footer,"small","",t[1]);
        status.setAttribute("role","status");
        const nearby=node(header,"select","hs-nearby");
        nearby.hidden=true;
        nearby.setAttribute("aria-label",t[0]+" · "+o.name);
        const origin=o.center.slice();
        let pos=origin, angle=0, lines=[], ready=false, closed=false, top, mini, ml, pins=[], drag, socket;
        let pending=origin, hold, last=0;
        const peers=new Map();
        function render() {
            if(!ready) return;
            const options={center:pos,duration:o.reduced?0:210};
            top.easeTo({...options,bearing:angle});
            mini.easeTo(options);
            arrow.style.transform="rotate("+angle+"deg)";
            root.dataset.position=pos.join(",");
            root.dataset.angle=String(angle);
            send(false);
        }
        function go(point) {
            const cover=header.querySelector("img");
            if(cover) cover.hidden=title.textContent!==o.name;
            const target=snap(lines,point,angle,0,120);
            pending=target?null:point;
            pos=target?target.point:point;
            if(target) angle=target.angle;
            status.textContent=target?t[1]:t[2];
            render();
        }
        function move(key) {
            if(!ready) return;
            if(key==="Home") { title.textContent=o.name; go(origin); return; }
            if(key==="ArrowLeft" || key==="ArrowRight") angle+=key==="ArrowLeft"?-30:30;
            else {
                const reverse=key==="ArrowDown"?180:0;
                const next=snap(lines,pos,angle+reverse,7,1.25);
                if(!next) { status.textContent=t[2]; return; }
                pending=null;
                pos=next.point;
                angle=next.angle-reverse;
                status.textContent=t[1];
            }
            render();
        }
        function release(){ clearInterval(hold); }
        for(const [symbol,key] of [["↶","ArrowLeft"],["↑","ArrowUp"],["↓","ArrowDown"],["↷","ArrowRight"],["⌂","Home"]]) {
            const b=button(nav,symbol,e=>{ if(!e.detail) move(key); });
            b.onpointerdown=e=>{
                b.setPointerCapture(e.pointerId);
                release();move(key);
                if(key!=="Home") hold=setInterval(()=>move(key),310);
            };
            b.onlostpointercapture=b.onpointercancel=b.onpointerup=release;
        }
        function keyboard(e) {
            if(!root.contains(document.activeElement) || !/^Arrow(Left|Right|Up|Down)$/.test(e.key)) return;
            e.preventDefault();
            if(performance.now()-last>100 || !e.repeat) { last=performance.now();move(e.key); }
        }
        root.addEventListener("keydown",keyboard);
        up.onpointerdown=e=>{
            if(e.target.closest("a,button")) return;
            up.setPointerCapture(e.pointerId);
            drag=[e.clientX,angle];
        };
        up.onpointermove=e=>{
            if(!drag || !ready) return;
            angle=drag[1]+(drag[0]-e.clientX)*.55;
            top.jumpTo({bearing:angle});
            arrow.style.transform="rotate("+angle+"deg)";
            root.dataset.angle=String(angle);
        };
        up.onlostpointercapture=()=>{drag=null;};
        let arrow;
        function refresh(){
            if(!ready || closed) return;
            lines=roads(mini);
            if(pending && snap(lines,pending,angle,0,120)) go(pending);
            pins.forEach(p=>p.remove()); pins=[];
            const occupied=[mini.project(pos)];
            const items=o.attractions.filter(a=>a[6].startsWith("th-")===o.thai)
                .map(a=>({name:o.aN(a),loc:[a[5],a[4]],type:o.kind(a)})).concat(features(mini,o.lang,o.thai));
            const bounds=mini.getBounds();
            const choices=[...new Map(items.filter(item=>bounds.contains(item.loc))
                .map(item=>[item.name+"@"+item.loc.join(","),item])).values()];
            // A text alternative keeps tightly packed / overlapping pins selectable.
            if(document.activeElement!==nearby) {
                nearby.replaceChildren(new Option("📍 "+choices.length,""));
                choices.forEach((item,i)=>nearby.add(new Option(item.name,String(i))));
                nearby.hidden=!choices.length;
                nearby.onchange=()=>{
                    if(!nearby.value) return;
                    const item=choices[+nearby.value];
                    title.textContent=item.name;
                    nearby.selectedIndex=0;
                    nearby.blur();
                    go(item.loc);
                };
            }
            for(const item of choices) {
                if(pins.length>=18) break;
                const p=mini.project(item.loc);
                if(occupied.some(q=>q.dist(p)<40)) continue;
                occupied.push(p);
                const b=document.createElement("button");
                b.type="button"; b.className="hs-pin"; b.title=item.name;
                b.setAttribute("aria-label",item.name);
                b.append(o.pinArt(item.type));
                b.onclick=e=>{e.stopPropagation(); title.textContent=item.name; go(item.loc);};
                pins.push(new ml.Marker({element:b,anchor:"bottom"}).setLngLat(item.loc).addTo(mini));
            }
        }
        const timer=setTimeout(()=>{if(!ready && !closed) status.textContent=t[3];},15000);
        o.loadMapLibre().then(lib=>{
            if(closed) return;
            ml=lib;
            const opts={style:o.style,center:origin,attributionControl:false,fadeDuration:0,interactive:false};
            top=new ml.Map({...opts,container:up,maxPitch:80,pitch:66,zoom:19.2});
            mini=new ml.Map({...opts,container:down,zoom:16,interactive:true,minZoom:14,maxZoom:18,
                dragRotate:false,pitchWithRotate:false,touchPitch:false,keyboard:false});
            mini.touchZoomRotate.disableRotation();
            for(const box of [up,down]) {
                const credit=o.credit.cloneNode(true);
                credit.hidden=false; credit.inert=false; box.append(credit);
            }
            // The blue-green overlay marks candidate game paths, including footways.
            function highlight(map) {
                if(!map.getSource("openmaptiles")) return;
                map.addLayer({id:"hs-paths",type:"line",source:"openmaptiles","source-layer":"transportation",
                    filter:["all",["in",["get","class"],["literal",classes]],
                        ...["access","foot"].map(k=>["!",["in",["get",k],["literal",["no","private"]]]])],
                    layout:{"line-cap":"round","line-join":"round"},
                    paint:{"line-color":"#159b9b","line-opacity":.65,"line-width":map===top?5:2,"line-dasharray":[2,1.2]}});
            }
            top.on("load",()=>{
                highlight(top);
                for(const {id} of top.getStyle().layers.filter(l=>l.type==="fill-extrusion")) {
                    top.setPaintProperty(id,"fill-extrusion-color","#f6ceaa");
                    top.setPaintProperty(id,"fill-extrusion-opacity",.38);
                }
            });
            const pet=node(up,"img","hs-pet");pet.alt="";pet.src=o.petImg();
            arrow=node(down,"span","hs-arrow","▲");
            mini.on("load",()=>{
                highlight(mini);
                for(const l of mini.getStyle().layers)
                    if(l.type==="fill-extrusion") mini.setPaintProperty(l.id,"fill-extrusion-opacity",.25);
            });
            mini.on("click",e=>{if(ready && !e.originalEvent.target.closest("a,button")) go(e.lngLat.toArray());});
            mini.on("load",()=>{
                ready=true;
                clearTimeout(timer);
                lines=roads(mini);
                go(origin);
                refresh();
            });
            mini.on("idle",refresh);
            mini.on("move",()=>{
                const p=mini.project(pos);
                arrow.style.left=p.x+"px";arrow.style.top=p.y+"px";
            });
            for(const map of [mini,top]) map.on("error",()=>{if(!map.isStyleLoaded()) status.textContent=t[3];});
        }).catch(()=>{if(!closed) status.textContent=t[3];});

        // Optional first-party relay. No connection until the player opts in.
        const url=window.HIKARI_MEET_URL;
        const join=button(footer,t[4],connect), wave=button(footer,"👋 "+t[6],()=>send(true));
        join.hidden=!(typeof url==="string" && (/^wss:\/\//.test(url) ||
            (["localhost","127.0.0.1"].includes(location.hostname) && /^ws:\/\/(localhost|127\.0\.0\.1):/.test(url))));
        wave.hidden=true;
        function send(hello) {
            if(socket?.readyState===1) socket.send(JSON.stringify([o.world,Math.round(pos[0]*1e5),Math.round(pos[1]*1e5),hello]));
        }
        function disconnect() {
            const s=socket; socket=null; s?.close();
            join.textContent=t[4];wave.hidden=true;
            for(const peer of peers.values()) peer.marker.remove();
            peers.clear();
        }
        function connect() {
            if(socket) { disconnect();return; }
            if(!ready) return;
            try { socket=new WebSocket(url); } catch {status.textContent=t[7];return;}
            const s=socket;
            join.textContent=t[5];
            s.onopen=()=>{if(socket===s) {wave.hidden=false;send(false);}};
            s.onclose=()=>{if(socket===s){disconnect();status.textContent=t[7];}};
            s.onmessage=e=>{
                if(s!==socket || closed) return;
                const data=JSON.parse(e.data);
                const seen=new Set();
                for(const [id,w,x,y,hello] of data) {
                    if(!Object.hasOwn(o.avatars,w)) continue;
                    seen.add(id);
                    if(!peers.has(id)) {
                        const box=document.createElement("div");box.className="hs-peer";
                        const bubble=node(box,"span","");
                        node(box,"img","").src=o.avatars[w];
                        const marker=new ml.Marker({element:box,anchor:"bottom",offset:[35,0]}).setLngLat([x/1e5,y/1e5]).addTo(top);
                        peers.set(id,{marker,bubble});
                    }
                    const peer=peers.get(id);
                    peer.marker.setLngLat([x/1e5,y/1e5]);
                    peer.bubble.textContent=hello?"👋":"";
                }
                for(const [id,p] of peers) if(!seen.has(id)){p.marker.remove();peers.delete(id);}
            };
        }
        back.focus({preventScroll:true});
        return ()=>{closed=true;release();clearTimeout(timer);disconnect();mini?.remove();top?.remove();root.remove();};
    }
    return {start,label:lang=>words(lang)[0],color:type=>colors[type]||"#e87960",features,snap};
})();
