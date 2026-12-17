// See docs/STREETS.md for the optional OpenFreeMap tile and relay integration.
const {launch,newPage,sleep,SHOTS}=require("./map-common");
const assert=require("node:assert/strict"), fs=require("node:fs");
const real=process.env.STREET_TILE, relay=process.env.MEET_TEST;
(async()=>{
    const browser=await launch();
    try {
        const {page,ctx,log}=await newPage(browser,{lang:"th"});
        page.setDefaultTimeout(20000);
        if(real) {
            const style={version:8,sources:{openmaptiles:{type:"vector",tiles:["https://test.invalid/{z}/{x}/{y}.pbf"],maxzoom:14,minzoom:14}},layers:[
                {id:"ground",type:"background",paint:{"background-color":"#dceacf"}},
                ...["water","transportation","building","poi","place"].map((name,i)=>({
                    id:name,source:"openmaptiles","source-layer":name,type:["fill","line","fill-extrusion","circle","circle"][i],
                    paint:[{"fill-color":"#94d5ef"},{"line-color":"#fff7dc","line-width":10},{"fill-extrusion-height":["get","render_height"],"fill-extrusion-color":"#efcbb1"},{"circle-radius":1},{"circle-radius":1}][i]
                }))
            ]};
            const headers={"access-control-allow-origin":"*"};
            await ctx.route("https://tiles.openfreemap.org/styles/liberty",route=>route.fulfill({headers,json:style}));
            await ctx.route("https://test.invalid/**",route=>route.fulfill({headers,body:route.request().url().endsWith("/12765/7560.pbf")?fs.readFileSync(real):Buffer.alloc(0)}));
        }
        if(relay) await page.evaluate(()=>{window.HIKARI_MEET_URL="ws://127.0.0.1:8765";});
        await page.evaluate(()=>HikariMap.open());
        await page.click(".hm-destbar");
        await page.fill(".hm-q","Wat Arun");
        await page.click('.hm-ditem[data-id="wat-arun"]');
        const before=await page.evaluate(()=>JSON.stringify([S.light,S.realWalkM,S.mapStamps,S.regionStamps]));
        await page.click(".hm-street");
        await page.waitForSelector(".hs[data-position]");
        const pos=()=>page.getAttribute(".hs","data-position");
        const start=await pos();
        await sleep(1100);
        console.log("street",start,await page.innerText(".hs footer"),log.errors);
        await page.screenshot({path:SHOTS+"street.png"});
        await page.click(".hs nav button:nth-child(2)");
        if(real) assert.notEqual(await pos(),start);
        else assert.equal(await pos(),start);
        const angle=await page.getAttribute(".hs","data-angle");
        await page.click(".hs nav button:nth-child(1)");
        assert.notEqual(await page.getAttribute(".hs","data-angle"),angle);
        if(relay) {
            await page.click(".hs footer button:first-of-type");
            await page.waitForSelector(".hs footer button:nth-of-type(2)");
            await page.evaluate(async()=>{
                const peer=window.peer=new WebSocket(window.HIKARI_MEET_URL);
                await new Promise(resolve=>peer.onopen=resolve);
                peer.onmessage=e=>{window.greeted=JSON.parse(e.data).some(p=>p[4]);};
                const [x,y]=document.querySelector(".hs").dataset.position.split(",").map(n=>Math.round(n*1e5));
                peer.send(JSON.stringify(["dog",x,y,true]));
            });
            await page.waitForSelector(".hs-peer span:text('👋')");
            await page.click(".hs footer button:nth-of-type(2)");
            await page.waitForFunction(()=>window.greeted);
            await page.evaluate(()=>peer.close());
            await page.waitForSelector(".hs-peer",{state:"detached"});
        }
        await page.click(".hs header button");
        assert.equal(await page.locator(".hs").count(),0);
        assert.equal(await page.evaluate(()=>window.__geo.geo.calls),0);
        assert.equal(before,await page.evaluate(()=>JSON.stringify([S.light,S.realWalkM,S.mapStamps,S.regionStamps])));
        assert.deepEqual(log.errors,[]);
        console.log("PASS street");
    } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
