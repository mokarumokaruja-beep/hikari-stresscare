// BASE=http://localhost:8940/ node tests/explore-test.js
const {launch,newPage,sleep,SHOTS}=require("./map-common");
const assert=require("node:assert/strict");
(async()=>{
    const browser=await launch();
    try {
        for (const [lang,world,id] of [["th","cat","wat-arun"],["ar","dog","eiffel-tower"],["en","small","doi-inthanon"],["ja","trip","krabi"]]) {
            const {page,ctx,log}=await newPage(browser,{lang,blockML:true,reduced:lang==="ar",seed:{world}});
            page.setDefaultTimeout(20000);
            const save=()=>page.evaluate(()=>JSON.stringify([S.light,S.realWalkM,S.mapStamps,S.regionStamps]));
            await page.evaluate(()=>HikariMap.open());
            await page.click(".hm-destbar");
            await page.fill(".hm-q",id==="wat-arun"?"Wat Arun":id==="eiffel-tower"?"Eiffel":id==="krabi"?"Krabi":"Inthanon");
            await page.click('.hm-ditem[data-id="'+id+'"]');
            const before=await save();
            await page.click(".hm-explore");
            await page.waitForSelector(".hx-world");
            await sleep(1500);
            await page.screenshot({path:SHOTS+"explore-"+lang+".png"});
            const hero=()=>page.locator(".hx").evaluate(e=>[+e.dataset.x,+e.dataset.y]);
            assert.deepEqual(await hero(),[0,0]);
            if(lang==="th"){
                await page.keyboard.down("ArrowUp");
                await page.waitForFunction(()=>document.querySelector(".hx").dataset.y==="-2");
                await page.keyboard.up("ArrowUp");
                await page.click(".hx-act");
                await page.waitForSelector(".hx-photo img");
                await page.click(".hx-photo");
                await page.click(".hx-home"); await sleep(200);
                await page.keyboard.down("ArrowRight");
                await page.waitForFunction(()=>+document.querySelector(".hx").dataset.x>=22);
                await page.keyboard.up("ArrowRight");
                await page.screenshot({path:SHOTS+"east.png"});
                assert.match(await page.innerText(".hx-act"),/วัดพระแก้ว|วัดพระศรี/);
                await page.click(".hx-home");
                await page.waitForFunction(()=>document.querySelector(".hx").dataset.x==="0");
                const pad=await page.locator(".hx-pad").boundingBox();
                await page.mouse.move(pad.x+54,pad.y+54);await page.mouse.down();
                await page.mouse.move(pad.x+54,pad.y+95);
                await page.waitForFunction(()=>+document.querySelector(".hx").dataset.y>=4);
                await page.mouse.up();
                await page.click(".hx-home");await sleep(200);
                const box=await page.locator(".hx-world").boundingBox();
                await page.mouse.click(box.x+box.width/2,box.y+box.height*.53-192);
                await page.waitForFunction(()=>Math.abs(+document.querySelector(".hx").dataset.x)>=4);
                await page.waitForFunction(()=>document.querySelector(".hx").dataset.y==="-8");
                assert.deepEqual(await hero(),[0,-8]);
                await page.click(".hx-home");await sleep(200);
                await page.mouse.click(box.x+box.width/2-110,box.y+box.height*.53);
                await page.waitForFunction(()=>+document.querySelector(".hx").dataset.x<=-4);
            }
            await page.keyboard.press("Escape");
            await page.waitForSelector(".hx",{state:"detached"});
            assert.equal(before,await save());
            await page.click(".hm-explore"); await page.click(".hx-back");
            assert.equal(await page.locator(".hx").count(),0);
            assert.deepEqual(log.errors,[]);
            console.log("PASS",lang,world,id);
            await ctx.close();
        }
    } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
