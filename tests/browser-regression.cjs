const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { webkit } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const html = path.resolve(process.env.GAME_HTML || path.join(__dirname, '..', 'index.html'));
async function run(test) {
    const browser = await webkit.launch({headless:true});
    try {
      for (const mobile of [false,true]) {
        const context=await browser.newContext({viewport:mobile?{width:320,height:568}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile});
        const page=await context.newPage();
        const errors=[],external=[];
        page.on('pageerror',e=>errors.push(e.message));
        page.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url())});
        await context.route(/^https?:/,r=>r.abort());
        const click=selector=>mobile?page.locator(selector).tap():page.locator(selector).click();
        await test(page,click,mobile);
        assert.deepEqual(errors,[]);
        assert.deepEqual(external,[]);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        console.log(mobile?'mobile touch PASS':'desktop PASS');
        await context.close();
      }
    } finally { await browser.close(); }
}
run(async (page,click)=>{
    await page.goto(pathToFileURL(html).href);
    const shortcut=await page.evaluate(()=>{
      const e=new KeyboardEvent('keydown',{key:'ArrowLeft',ctrlKey:true,bubbles:true,cancelable:true});
      document.body.dispatchEvent(e);return [keys.size,e.defaultPrevented];
    });
    assert.deepEqual(shortcut,[0,false]);
    await click('#start');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'board');
    // Isolate deterministic collisions after exercising the actual Start control.
    const result=await page.evaluate(()=>{
       stop();
       let b=bricks[0];
       Object.assign(ball,{x:b.x-6,y:b.y-6,vx:120,vy:120});
       physics(0); const emptyCorner=[score,b.alive,ball.vx,ball.vy];
       Object.assign(ball,{x:b.x-4,y:b.y-4,vx:120,vy:120});
       physics(0); const hitCorner=[score,b.alive,ball.vx<0,ball.vy<0];
       Object.assign(ball,{x:paddle-6,y:PY-7.5,vx:0,vy:180});
       physics(1/120); const paddleMiss=ball.vy>0;
       Object.assign(ball,{x:paddle-4,y:PY-7.5,vx:0,vy:300});
       physics(1/120); const paddleHit=ball.vy<0;
       draw();
       return {emptyCorner,hitCorner,paddleMiss,paddleHit};
    });
    assert.deepEqual(result.emptyCorner,[0,true,120,120]);
    assert.deepEqual(result.hitCorner,[10,false,true,true]);
    assert.equal(result.paddleMiss,true);
    assert.equal(result.paddleHit,true);
    assert.equal(await page.locator('#score').textContent(),'10');
    await page.keyboard.press('Space');assert.equal(await page.evaluate(()=>mode),'pause');
    await page.keyboard.press('Space');assert.equal(await page.evaluate(()=>mode),'run');
    await click('#reset');assert.equal(await page.locator('#score').textContent(),'0');assert.equal(await page.locator('#lives').textContent(),'3');
    const before=await page.evaluate(()=>paddle);await click('[data-move="-1"]');assert.ok(await page.evaluate(before=>paddle<before,before));
    await page.locator('#reset').focus();await page.keyboard.press('Space');
    assert.equal(await page.evaluate(()=>mode),'ready');
}).catch(e=>{console.error(e);process.exitCode=1});
