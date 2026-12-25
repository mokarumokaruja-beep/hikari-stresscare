// ===== v32 map design · free roaming in fictional scenery, in memory only =====
var HikariExplore = (function () {
    "use strict";
    const copy = {
        th: ["เดินสำรวจ", "แตะพื้น ลากจอย หรือใช้ปุ่มลูกศร", "กลับจุดเริ่มต้น", "แวะพัก", "ทักทาย", "เส้นทางจำลอง"],
        en: ["Explore freely", "Tap the ground, drag the stick or use arrow keys", "Return to start", "Rest", "Say hello", "Imaginary trails"],
        zh: ["自由探索", "轻触地面、拖动摇杆或使用方向键", "回到起点", "休息", "打招呼", "虚拟小径"],
        hi: ["घूमें", "ज़मीन पर टैप करें, जॉयस्टिक खींचें या तीर कुंजियाँ दबाएँ", "शुरुआत पर लौटें", "आराम करें", "नमस्ते कहें", "काल्पनिक रास्ते"],
        es: ["Explorar libremente", "Toca el suelo, mueve la palanca o usa las flechas", "Volver al inicio", "Descansar", "Saludar", "Senderos imaginarios"],
        fr: ["Explorer librement", "Touche le sol, déplace le joystick ou utilise les flèches", "Retour au départ", "Se reposer", "Dire bonjour", "Chemins imaginaires"],
        ar: ["استكشف بحرية", "المس الأرض أو حرّك عصا التحكم أو استخدم الأسهم", "العودة إلى البداية", "استراحة", "إلقاء التحية", "مسارات خيالية"],
        pt: ["Explorar livremente", "Toque no chão, arraste o controle ou use as setas", "Voltar ao início", "Descansar", "Cumprimentar", "Trilhas imaginárias"],
        ru: ["Исследовать", "Коснитесь земли, двигайте джойстик или нажимайте стрелки", "К началу", "Отдохнуть", "Поздороваться", "Воображаемые тропы"],
        ja: ["自由に散策", "地面をタップ、スティックを動かすか矢印キーで移動", "出発点に戻る", "ひと休み", "あいさつ", "空想の小道"]
    };
    const words = lang => copy[lang] || copy.en;
    const mod = (n, d) => (n % d + d) % d;
    const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const step = 24, span = 20;
    const themes = {
        temple: 5, market: 9, museum: 14, park: 0, island: 2, historic: 14, lake: 15,
        landmark: 8, oldtown: 8, waterfall: 12, viewpoint: 10, river: 15, cave: 10,
        mountain: 3, garden: 1, bridge: 8, beach: 15, worship: 14, nature: 0
    };
    function motif(a, type) {
        const id = a && a[0];
        if (id === "wat-arun") return 4;
        if (id === "doi-inthanon") return 13;
        if (id === "eiffel-tower" || id === "paris-seine") return 6;
        if (a && /^w-JP-/.test(a[6]) && /temple|worship|historic/.test(type)) return 7;
        return themes[type] ?? 1;
    }

    // Each crossroads has a clear lane in both directions. Rivers pass under the east-west path.
    function terrain(o) {
        let seed = 17;
        for (const ch of o.id) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619);
        function rand(x, y, n) {
            let h = seed ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(n, 971291);
            h = Math.imul(h ^ (h >>> 13), 1274126177);
            return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
        }
        const coast = /beach|island|lake|river/.test(o.type);
        const hill = /cave|mountain|viewpoint|waterfall/.test(o.type);
        const town = /market|oldtown|museum|historic|landmark/.test(o.type);
        const cache = new Map();
        function sector(i, j) {
            const key = i + "," + j;
            if (cache.has(key)) return cache.get(key);
            const tiles = [], items = [];
            const center = !i && !j;
            // Keep rivers continuous across north/south sector seams.
            const water = i===0 || rand(i,0,38)<(coast ? .75 : .3);
            const orchard = !center && rand(i,j,31)<.4;
            const place = center ? o.lead : (!j && i > 0 ? o.nearby[i - 1] : null);
            const choices = coast ? [2, 9, 15, 8] : hill ? [3, 12, 10, 8] : town ? [8, 9, 14, 1] : [8, 1, 0, 9, 12];
            const feature = center || place ? motif(place, center ? o.type : o.kind(place)) : choices[Math.floor(rand(i,j,1)*choices.length)];
            items.push({ x:i*span, y:j*span-4, size:8, sprite:feature, place, landmark:true });
            for (let v=-10; v<10; v++) for (let u=-10; u<10; u++) {
                const x=i*span+u, y=j*span+v;
                const stream = water && Math.abs(u - river(y)) <= (coast ? 2.65 : 1.45);
                const path = Math.abs(v)<=1 || Math.abs(u)<=1;
                const base = Math.abs(u)<=3 && v>=-6 && v<=-4;
                const tile = {x,y,path,stream,blocked:base || (stream && Math.abs(v)>1), r:rand(x,y,2)};
                tiles.push(tile);
                if (path || stream || (water && coast && u>=3) || (Math.abs(u)<5 && v<0)) continue;
                if (mod(u,4)===1 && mod(v,4)===1 && tile.r<.74) {
                    const sprite = tile.r<.12 ? 10 : orchard ? 1 : coast ? 2 : hill ? 3 : town && tile.r<.42 ? 9 : tile.r<.4 ? 1 : 0;
                    items.push({x,y,sprite,size:3.6+rand(x,y,5)*1.6});
                    tile.blocked=true;
                } else if (tile.r<.038) items.push({x,y,sprite:11,size:1.55});
            }
            const part = {tiles,items,i,j,water,orchard};
            if (cache.size>=36) cache.delete(cache.keys().next().value);
            cache.set(key,part);
            return part;
        }
        function blocked(x,y) {
            x=Math.round(x); y=Math.round(y);
            const s=sector(Math.floor((x+10)/span),Math.floor((y+10)/span));
            return s.tiles[mod(y+10,span)*span+mod(x+10,span)].blocked;
        }
        function river(y) { return 6 + Math.sin(y*.38 + seed%7); }
        return {sector,blocked,coast,hill,town,rand,river};
    }

    // Bounded breadth-first search routes taps around trunks and across bridges.
    function route(from,to,blocked) {
        const first={x:Math.round(from.x),y:Math.round(from.y)};
        const queue=[first], seen=new Set([first.x+","+first.y]);
        let best=first;
        for(let i=0;i<queue.length && i<2800;i++) {
            const p=queue[i];
            if(distance(p,to)<distance(best,to)) best=p;
            if(distance(best,to)<.5) break;
            for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
                const x=p.x+dx,y=p.y+dy,key=x+","+y;
                if(seen.has(key)||blocked(x,y)) continue;
                seen.add(key); queue.push({x,y,prev:p});
            }
        }
        const path=[];
        for(let p=best;p;p=p.prev) path.push(p);
        return path.reverse();
    }

    function start(stage,o) {
        const t=words(o.lang), land=terrain(o), reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
        const root=document.createElement("div");
        root.className="hx";
        function add(tag,cls,text,fn) {
            const e=document.createElement(tag);
            e.className="hx-"+cls;
            if(text) e.textContent=text;
            if(fn) { e.type="button"; e.onclick=fn; }
            root.append(e); return e;
        }
        const canvas=add("canvas","world"), c=canvas.getContext("2d",{alpha:false,willReadFrequently:true});
        canvas.setAttribute("aria-label",o.name+" · "+t[5]+" · "+t[1]);
        canvas.tabIndex=0;
        const back=add("button","back",o.back,()=>o.exit());
        add("strong","title",o.name);
        // The place card can be inspected without leaving the trail.
        const photo=add("button","photo",null,()=>{photo.hidden=true; canvas.focus();});
        photo.setAttribute("aria-label",o.back);
        photo.hidden=true;
        const hint=add("span","hint",t[5]+" · "+t[1]);
        const home=add("button","home","⌂",()=>{reset();hero.x=hero.y=0;});
        home.setAttribute("aria-label",t[2]);
        const pad=add("div","pad"), knob=document.createElement("span");
        pad.append(knob);
        const action=add("button","act",t[3],interact);
        stage.append(root);
        back.focus({preventScroll:true});
        const images={};
        function get(name) {
            if(!images[name]) {
                const im=new Image(); im.src=img(name); images[name]=im;
            }
            return images[name];
        }
        const animals=["bird_idle","turtle_idle","bunny_idle","elephant_idle"];
        const hero={x:0,y:0}, stick={x:0,y:0}, keys=new Set();
        let w,h,scale,frame,last=0,time=0,face=1,moving=false,trail=[],target=null,friend=false,rest=false,joy=null;
        function resize() {
            w=root.clientWidth; h=root.clientHeight; scale=Math.min(2,devicePixelRatio||1);
            canvas.width=w*scale; canvas.height=h*scale;
        }
        const observer=new ResizeObserver(resize);
        observer.observe(root); resize();
        const abort=new AbortController();
        function on(node,event,fn) { node.addEventListener(event,fn,{signal:abort.signal}); }
        function release() {
            stick.x=stick.y=0; knob.style.transform=""; joy=null;
        }
        function reset() { photo.hidden=true; keys.clear(); release(); trail=[]; rest=false; friend=false; }
        on(window,"blur",reset);
        on(document,"visibilitychange",reset);
        on(root,"focusout",e=>{if(!root.contains(e.relatedTarget)) reset();});
        function steer(e) {
            if(e.pointerId!==joy) return;
            const box=pad.getBoundingClientRect(), x=e.clientX-box.left-box.width/2, y=e.clientY-box.top-box.height/2;
            const d=Math.max(30,Math.hypot(x,y));
            stick.x=x/d; stick.y=y/d;
            knob.style.transform="translate("+30*stick.x+"px,"+30*stick.y+"px)";
        }
        on(pad,"pointerdown",e=>{ e.preventDefault(); canvas.focus({preventScroll:true}); joy=e.pointerId; pad.setPointerCapture(joy); trail=[]; steer(e); });
        on(pad,"pointermove",steer);
        on(pad,"lostpointercapture",e=>{if(e.pointerId===joy) release();});
        on(canvas,"pointerdown",e=>{
            canvas.focus({preventScroll:true});
            const box=canvas.getBoundingClientRect();
            trail=route(hero,{x:hero.x+Math.round(e.clientX-box.left-w/2)/step,y:hero.y+(e.clientY-box.top-h*.53)/step},land.blocked);
        });
        on(root,"keydown",e=>{
            if(!/^(Arrow(Up|Down|Left|Right)|Key[WASD])$/.test(e.code)||e.ctrlKey||e.metaKey||e.altKey) return;
            e.preventDefault(); trail=[]; keys.add(e.code);
        });
        on(window,"keyup",e=>keys.delete(e.code));
        function pressed(a,b) {return keys.has("Arrow"+a)||keys.has("Key"+b)?1:0;}
        function advance(dt) {
            let dx=pressed("Right","D")-pressed("Left","A")+stick.x;
            let dy=pressed("Down","S")-pressed("Up","W")+stick.y;
            let speed=dt*6;
            if(trail.length) {
                dx=trail[0].x-hero.x; dy=trail[0].y-hero.y;
                if(Math.hypot(dx,dy)<=speed) { moving=trail.length>1; Object.assign(hero,{x:trail[0].x,y:trail[0].y}); trail.shift(); return; }
                speed/=Math.hypot(dx,dy);
            } else speed/=Math.max(1,Math.hypot(dx,dy));
            moving=!!(dx||dy);
            if(!moving) return;
            rest=false; hint.hidden=true; photo.hidden=true;
            if(dx) face=Math.sign(dx);
            if(!land.blocked(hero.x+dx*speed,hero.y)) hero.x+=dx*speed;
            if(!land.blocked(hero.x,hero.y+dy*speed)) hero.y+=dy*speed;
        }
        function interact() {
            if(target && target.place && target.place!==o.lead) return o.exit(target.place);
            if(target && target.landmark) {
                const pic=get("attr/"+target.place[0]);
                pic.alt=o.aN(target.place);
                photo.replaceChildren(pic,document.createTextNode(pic.alt+" ×"));
                photo.hidden=!photo.hidden;
            } else if(target && target.bird) friend=target;
            else rest=!rest;
            trail=[];
        }
        function oval(ctx,x,y,rx,ry,color) {
            ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
        }
        // Cache ground only. Moving water, actors and canopy occlusion are drawn in world space.
        function ground(s) {
            if(s.image) return s.image;
            const im=document.createElement("canvas"); im.width=im.height=span*step;
            const g=im.getContext("2d");
            g.fillStyle=land.coast?"#f5deae":land.hill?"#9fc7a2":land.town?"#d5d6a7":"#b6d894";
            g.fillRect(0,0,im.width,im.height);
            const mid=10.5*step;
            for(const p of s.tiles) {
                const x=(p.x-s.i*span+10)*step,y=(p.y-s.j*span+10)*step;
                oval(g,x+24*p.r,y+12,24,18,p.r>.5?"#fff6b622":"#62996512");
            }
            function stroke(points,width,color) {
                g.beginPath();
                for(const [x,y] of points) g.lineTo(x,y);
                g.strokeStyle=color; g.lineWidth=width; g.lineJoin="round"; g.stroke();
            }
            const bank=[], road=[], lane=[];
            for(let n=-50;n<=530;n+=4) {
                bank.push([mid+land.river(s.j*span+(n-mid)/step)*step,n]);
                road.push([n,mid+4*Math.sin(n*Math.PI/120)]);
                lane.push([mid+4*Math.sin(n*Math.PI/80),n]);
            }
            for(const [width,color] of [[79,"#9cb977"],[73,"#e2c58d"],[68,"#f5dfae"]]) {
                stroke(road,width,color); stroke(lane,width,color);
            }
            if(s.water) {
                const depth=land.coast?124:67;
                for(const [extra,color] of [[17,"#7eac7f"],[10,"#dce6b2"],[4,"#b6ecda"],[0,"#79d3ca"],[-18,"#64c6c4"]])
                    stroke(bank,depth+extra,color);
                const end=land.coast?9:8,start=land.coast?2:3;
                for(let u=start;u<=end;u++) {
                    const x=mid+(u-.5)*step;
                    g.fillStyle="#905c39"; g.fillRect(x,mid-36,24,72);
                    g.fillStyle=u%2?"#e6b682":"#dfaa76";g.fillRect(x+1,mid-34,22,68);
                    for(const edge of [mid-36,mid+32]) {
                        g.fillStyle="#995a3b"; g.fillRect(x,edge,24,4);
                        oval(g,x+12,edge,5,5,"#88522e");oval(g,x+12,edge-3,4,4,"#ffdda0");
                    }
                }
            }
            for(const p of s.tiles) {
                const x=(p.x-s.i*span+10)*step,y=(p.y-s.j*span+10)*step;
                if(!p.path&&!p.stream) {
                    for(let j=0;j<7;j++) {
                        const a=x+land.rand(p.x,p.y,j+3)*24,b=y+land.rand(p.x,p.y,j+15)*24;
                        oval(g,a,b,1.5,2.3,j%2?"#fff5bb71":"#56855242");
                        if(p.r>.91) oval(g,a,b,2,2,j%2?"#fffaf1":"#f8b8a2");
                    }
                } else if(!p.stream) oval(g,x+5+p.r*13,y+6,3,1.6,"#a7794e42");
            }
            s.image=im;return im;
        }
        function sprite(im,x,y,size,flip=1) {
            if(!im.naturalWidth) return;
            c.save(); c.translate(x,y);c.scale(flip,1);
            c.drawImage(im,-size/2,-size,size,size);c.restore();
        }
        function paint(now) {
            if(now-last<(reduced&&!keys.size&&!trail.length&&!joy ? 100 : 30)) {frame=requestAnimationFrame(paint); return;}
            const dt=Math.min(.08,(now-last)/1000);
            last=now; time+=dt;
            advance(dt);
            const clock=reduced?0:time;
            const ox=Math.round(w/2-hero.x*step),oy=Math.round(h*.53-hero.y*step);
            c.setTransform(scale,0,0,scale,0,0);c.translate(ox,oy);
            const list=[],birds=[];
            const left=Math.floor((-ox/step+10)/span),top=Math.floor((-oy/step+10)/span);
            for(let i=left-1;i<=left+2;i++) for(let j=top-1;j<=top+Math.ceil(h/(span*step))+1;j++) {
                const x=(i*span-10)*step-12,y=(j*span-10)*step-12;
                if(x+480+ox< -110||x+ox>w+110||y+480+oy< -40||y+oy>h+200) continue;
                const s=land.sector(i,j);
                c.drawImage(ground(s),x,y);
                for(const p of s.tiles) if(p.stream&&!p.path && Math.abs(mod(p.x+10,20)-10-land.river(p.y))<(land.coast?2.15:1)) {
                    const swim=Math.sin(clock*1.8+p.y+p.r*5);
                    oval(c,p.x*step+swim*4,p.y*step,4+p.r*5,1.3,"#d3ffefaa");
                    if(p.r<.09) oval(c,p.x*step,p.y*step+5,6,4,"#6daa83");
                }
                list.push(...s.items);
                const species=!i&&!j ? 0 : Math.floor(land.rand(i,j,97)*animals.length);
                const phase=clock*(species===1 ? .42 : .85)+i+j;
                const guest={bird:true,species,i,j,x:i*span-2.6+Math.cos(phase)*1.4,y:j*span+1.5+Math.sin(phase)*.68};
                birds.push(guest);
                if(!friend || friend.i!==i || friend.j!==j) list.push(guest);
            }
            if(trail.length) for(const p of trail) oval(c,p.x*step,p.y*step,3,3,"#fffaf1db");
            if(friend) list.push({bird:true,species:friend.species,x:hero.x-face*1.5,y:hero.y+.55+Math.sin(clock)*.25});
            target=list.find(p=>p.landmark && p.place && distance(p,hero)<(p.place===o.lead ? 3.3 : 5))
                || (!friend && birds.find(p=>distance(p,hero)<3.4));
            const label=target ? target.bird ? "♡ "+t[4] : (target.place===o.lead ? "📷 " : "↗ ")+o.aN(target.place) : rest ? "🐾 "+t[0] : "☕ "+t[3];
            if(action.textContent!==label) action.textContent=label;
            list.push(hero);
            list.sort((a,b)=>a.y-b.y);
            for(const p of list) {
                const x=p.x*step,y=p.y*step;
                if(p===hero) {
                    oval(c,x,y,25,7,"#6c573c44");
                    const pose=rest?o.pet.sleep:moving&&o.pet.stretch==="pip_walk"?"pip_walk":moving?o.pet.happy:o.pet.sit;
                    sprite(get(pose),x,y+5-(moving?Math.abs(Math.sin(clock*12))*6:0),76,face);
                    if(rest) sprite(get("decor_tea-table"),x+46,y+8,54);
                } else if(p.bird) {
                    oval(c,x,y,13,4,"#6c573c44");
                    sprite(get(animals[p.species]),x,y-Math.max(0,Math.sin(clock*5))*(p.species===1?1:6),p.species===3?64:44);
                    if(target===p) { c.font="bold 24px sans-serif"; c.fillStyle="#bf4954"; c.fillText("♥",x-7,y-44); }
                } else {
                    const size=p.size*step;
                    if(x+ox< -size||x+ox>w+size||y+oy< -20||y+oy>h+size) continue;
                    const picture=get("explore/"+p.sprite);
                    if(y>hero.y*step && y-hero.y*step<size && Math.abs(x-hero.x*step)<size*.5) c.globalAlpha=.42;
                    oval(c,x,y-3,size*.38,size*.08,"#4a74372b");
                    sprite(picture,x,y+5,size);
                    c.globalAlpha=1;
                }
            }
            // Drifting petals, anchored to terrain rather than the viewport.
            for(let i=0;i<24;i++) {
                const x=mod(i*137+ox+clock*13,w),y=mod(i*79+oy+clock*19,h);
                oval(c,x-ox+Math.sin(clock+i)*6,y-oy,3,1.7,i%2?"#fff8cbcf":"#ffc7b5d9");
            }
            if(+root.dataset.x!==Math.round(hero.x)) root.dataset.x=Math.round(hero.x);
            if(+root.dataset.y!==Math.round(hero.y)) root.dataset.y=Math.round(hero.y);
            frame=requestAnimationFrame(paint);
        }
        frame=requestAnimationFrame(paint);
        return function () {
            cancelAnimationFrame(frame); observer.disconnect(); abort.abort(); root.remove();
        };
    }
    return {start,label:lang=>words(lang)[0]};
})();
