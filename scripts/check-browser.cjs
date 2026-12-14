// Optional integration checks. Run with Playwright and a local development server.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const base = 'http://127.0.0.1:5173/';

async function exercise(browser, width, reducedMotion) {
  const page = await browser.newPage({viewport:{width,height:844}, reducedMotion});
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) errors.push(response.url());
  });
  const click = selector => page.locator(selector).first().click();
  const wait = selector => page.waitForSelector(selector);
  const waitForEntry = selector => page.locator(selector).evaluateAll(nodes =>
    Promise.all(nodes.flatMap(node => node.getAnimations().map(animation => animation.finished)))
  );
  const checkFooter = async () => {
    const edge = await page.locator('#station').evaluate(node=>getComputedStyle(node).borderTopWidth);
    assert.equal(edge,'1px');
  };
  const checkScene = async name => {
    await wait('#workspace[data-scene="'+name+'"] #scene-preview canvas');
    const header = await page.locator('.workspace-top').evaluate(node => ({
      edge:getComputedStyle(node).borderBottomWidth,
      fade:getComputedStyle(node,'::before').maskImage
    }));
    assert.equal(header.edge,'0px');
    assert.match(header.fade,/linear-gradient/);
    await checkFooter();
  };
  const command = async text => {
    await page.fill('#command', text);
    await page.press('#command', 'Enter');
  };

  page.on('requestfailed', request => {
    if (request.resourceType()==='script') errors.push(request.url()+' '+request.failure()?.errorText);
  });
  await page.goto(base);
  assert.deepEqual(errors, []);
  await wait('#catalog .project-card');
  await checkScene('cerros');
  assert.equal(await page.locator('#scene-controls').count(),0);
  await page.evaluate(async () => { await document.fonts.ready; });
  const waitForMix = () => page.waitForFunction(() => {
    const tracks = [...document.querySelectorAll('audio')];
    return tracks.every(track=>!track.paused && track.volume>.03) &&
      Math.abs(Math.hypot(...tracks.map(track=>track.volume))-.36)<.001;
  });
  async function panorama(selector) {
    if (selector) await click(selector);
    else await command('bogota');
    await wait('#panorama[open]');
    const rect = await page.locator('#panorama').boundingBox();
    assert.equal(rect.width,width);
    assert.equal(rect.height,844);
    const start = await page.locator('.city-view').evaluate(node=>node.scrollLeft);
    assert.ok(start>0);
    assert.equal(await page.innerText('#sky-reset'),'100%');
    if (width===1280 && selector) {
      const city=page.locator('.city-view');
      await city.evaluate(node=>Promise.all(node.getAnimations().map(animation=>animation.finished)));
      const initialY=await city.evaluate(node=>node.scrollTop);
      await page.mouse.move(width*.85,690);
      if (reducedMotion==='reduce') {
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
        assert.equal(await city.evaluate(node=>node.scrollLeft),start);
      } else {
        await page.waitForFunction(([x,y])=>{
          const view=document.querySelector('.city-view');
          return view.scrollLeft>x+120 && view.scrollTop>y;
        },[start,initialY]);
        await page.mouse.move(width*.15,160);
        await page.waitForFunction(([x,y])=>{
          const view=document.querySelector('.city-view');
          return view.scrollLeft<x-120 && view.scrollTop<y;
        },[start,initialY]);
        await page.mouse.move(width/2,422);
        await page.waitForFunction(x=>Math.abs(document.querySelector('.city-view').scrollLeft-x)<24,start);
      }
    }
    await page.keyboard.press('ArrowLeft');
    await page.waitForFunction(x=>document.querySelector('.city-view').scrollLeft<x-40,start);
    await click('#sky-right');
    await page.waitForFunction(x=>document.querySelector('.city-view').scrollLeft>x-30,start);
    await click('#sky-time');
    if (selector) {
      const city=page.locator('.city-view');
      const initial=await city.evaluate(node=>node.scrollWidth);
      await click('#sky-in');
      await page.waitForFunction(()=>document.querySelector('#sky-reset').textContent==='125%');
      assert.ok(await city.evaluate(node=>node.scrollWidth)>initial*1.23);
      await page.keyboard.press('+');
      await page.waitForFunction(()=>document.querySelector('#sky-reset').textContent==='150%');
      await click('#sky-reset');
      await page.waitForFunction(()=>document.querySelector('#sky-out').disabled);
      assert.equal(await city.evaluate(node=>node.scrollWidth),initial);
      // Focus landmarks even outside the initial viewport, then hit their
      // visible pixels using the same coordinates at both viewport sizes.
      const places=page.locator('#city-places');
      assert.ok(await places.locator('option').count()>200);
      for(const [label,x,y] of [['Billar Palermo',598,284],['Catedral Primada',651,225],
        ['Torre Colpatria',465,132],['Movistar Arena',962,204]]) {
        await places.selectOption({label});
        assert.equal(await page.innerText('#city-label'),label);
        const bounds=await page.locator('.districts').boundingBox();
        await page.mouse.click(width/2,120);
        assert.equal(await page.innerText('#city-label'),'');
        await page.mouse.click(bounds.x+x*bounds.width/1080,bounds.y+y*bounds.height/336);
        assert.equal(await page.innerText('#city-label'),label);
      }
      assert.equal(await page.getAttribute('#background-music','src'),'assets/audio/monume-game.mp3');
      assert.equal(await page.getAttribute('#bogota-music','src'),'assets/audio/night_tune3.ogg');
      await page.locator('audio').evaluateAll(tracks=>tracks.forEach(track=>{ track.muted=true; }));
      await click('#sky-music');
      await page.waitForFunction(()=>document.querySelector('#bogota-music').currentTime>0);
      const slider=page.locator('#panorama [data-volume]');
      await slider.press('ArrowRight');
      assert.equal(await slider.inputValue(),'36');
      assert.equal(await page.inputValue('#workspace [data-volume]'),'36');
      assert.equal(await page.locator('#background-music').evaluate(audio=>audio.paused),true);
      assert.equal(await page.getAttribute('#music-switch','aria-pressed'),'true');
    }
    await page.keyboard.press('Escape');
    if (selector) await waitForMix();
    await page.waitForSelector('#panorama',{state:'hidden'});
    if (selector) {
      await page.waitForFunction(()=>document.querySelector('#bogota-music').paused &&
        document.querySelector('#background-music').volume===.36);
    }
  }
  async function checkRoot() {
    await wait('#command');
    assert.equal(await page.innerText('#prompt'),'~/ticonsky $');
    assert.equal(await page.locator('#files, #shortcuts, .terminal-document, .terminal-entry').count(),0);
    assert.equal(await page.locator('#terminal-tabs').isVisible(),false);
    assert.equal(await page.getAttribute('#profile-toggle','aria-expanded'),'false');
    assert.equal(await page.inputValue('#command'),'');
  }
  await panorama('.skyline .landscape-toggle');
  assert.equal(await page.locator('#campus-pin').getAttribute('hidden'),'');
  await click('#sky-palo');
  await wait('#palo-bubble');
  await click('#palo-close');
  await click('#profile-toggle');
  await click('#guide-start');
  await wait('#guide-campus');
  await click(width===390 ? '#guide-campus' : '.skyline .landscape-toggle');
  await wait('#panorama[open] #campus-pin');
  await waitForMix();
  await page.waitForFunction(()=>{
    const pin=document.querySelector('#campus-pin').getBoundingClientRect();
    return Math.abs(pin.left+pin.width/2-innerWidth/2)<3;
  });
  await click('#campus-bike');
  assert.equal(await page.innerText('#campus-bike span'),'run run');
  assert.equal(await page.innerText('#sky-reset'),'100%');
  await page.waitForFunction(()=>document.querySelector('#background-music').paused &&
    document.querySelector('#bogota-music').volume===.36);
  await click('#sky-music');
  assert.equal(await page.getAttribute('#music-switch','aria-pressed'),'false');
  await click('#sky-time');
  await click('#sky-exit');
  await wait('#mouse-guide-title:has-text("Portafolio")');
  for (let i = 0; i < 6; i++) await click('#mouse-guide-next');
  assert.equal(await page.locator('#mouse-guide').isVisible(),false);
  await click('#pet-sprite');
  await click('#pet-next');
  await click('#pet-close');
  await click('[data-save="careeros"]');
  await click('#saved-only');
  assert.equal(await page.locator('.project-card').count(), 1);
  await click('#saved-only');
  await page.keyboard.press('Control+k');
  await page.fill('#launcher input','grafos');
  await page.keyboard.press('Enter');
  await click('#project-dialog [data-preview]');
  await wait('#media-dialog');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await page.innerText('#media-index'), '3 / 3');
  await page.keyboard.press('Escape');
  await click('[data-step="-1"]');
  await click('[data-launch=careeros]');
  await wait('#terminal-panel-careeros');
  await page.evaluate(() => localStorage.setItem('ticonsky.profile.mode', 'fixed'));
  await page.reload();
  await checkRoot();
  await wait('#terminal-backdrop');
  await page.waitForSelector('.ink-scene .plain-ink', {state:'attached'});
  assert.equal(await page.locator('#cli .city,#cli sky-life,#cli .landscape-toggle').count(),0);
  await click('.terminal-body');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'command');
  await command('wallpaper');
  await wait('.classic .plain-ink');
  await command('wallpaper');
  await wait('ink-wind');
  await page.fill('#command','find');
  await click('#terminal-help');
  assert.equal(await page.inputValue('#command'),'find');
  await wait('.command-reference');
  await panorama();
  await command('clear');
  await command('ls');
  assert.equal(await page.locator('[data-terminal-folder]').count(),4);
  await command('cd portafolio');
  await wait('#prompt:has-text("portafolio")');
  await command('clear');
  await command('saved');
  await wait('.terminal-entry [data-exec]');
  await command('clear');
  for (const text of ['help','tree','ls','cd ..','pwd','history','theme','find grafos busquedas']) {
    await command(text);
  }
  await click('#terminal-output [data-exec]');
  await wait('#terminal-panel-laboratorio-de-grafos-y-busquedas');
  await click('#mode-switch');
  await wait('#dialog-title');
  await page.keyboard.press('Escape');
  await click('#workspace-nav [data-profile-link="sobre-mi"]');
  await wait('#profile-page .portrait');
  await checkScene('bosque');
  const frames = await page.locator('#profile-page [data-gallery-image]').evaluateAll(links=>
    links.filter(link=>getComputedStyle(link).borderImageSource.includes('photo-frame.svg')).length);
  assert.equal(frames,4);
  await click('#profile-page .swap-photo');
  await click('#profile-page .pet-album a');
  await wait('#media-image.framed');
  await page.keyboard.press('Escape');
  await click('#workspace-nav [data-profile-link="certificaciones"]');
  await checkScene('orbitas');
  assert.equal(await page.locator('pixel-award').count(),0);
  await click('#profile-page [data-course="2"]');
  await click('#profile-page .credential-card:visible [data-gallery-image]');
  await wait('#media-dialog');
  await page.keyboard.press('Escape');
  await click('#workspace-nav [data-profile-link="conversemos"]');
  await wait('#profile-page .contact-sparks canvas');
  assert.equal(await page.isVisible('#scene-preview'),false);
  await waitForEntry('#profile-page');
  await checkFooter();
  const grove = await page.locator('#profile-page .contact-sparks canvas').boundingBox();
  assert.deepEqual(grove,await page.locator('#workspace').boundingBox());
  assert.equal(grove.height,page.viewportSize().height);
  await click('#profile-page .compose');
  await page.fill('#profile-page textarea','Testing');
  await click('#profile-page .mail-close');
  await click('#mode-switch');
  await checkRoot();
  await command('run conversemos');
  await wait('#terminal-panel-conversemos .contact-sparks canvas');
  await waitForEntry('#cli, #terminal-panel-conversemos');
  const tab = await page.locator('#terminal-tab-panels').boundingBox();
  const scene = await page.locator('#terminal-panel-conversemos .contact-sparks canvas').boundingBox();
  assert.deepEqual(scene,tab);
  await click('#terminal-panel-conversemos .compose');
  assert.equal(await page.inputValue('#terminal-panel-conversemos textarea'),'Testing');
  await page.keyboard.press('Escape');
  await click('#terminal-tab-shell');
  await command('game');
  await page.selectOption('[data-speed]','145');
  await click('[data-pong-toggle]');
  await page.keyboard.press('Space');
  await click('[data-pong-reset]');
  await click('[data-close-terminal-tab=pong]');
  await command('pet ticon');
  await click('#pet-close');
  await command('pet palo');
  await click('#palo-close');
  await click('#profile-toggle');
  await command('clear');
  assert.equal(await page.locator('.terminal-entry').count(), 0);
  assert.deepEqual(errors, []);
  await page.close();
  console.log('OK',width,reducedMotion);
}

async function checkNotFound(browser,width,reducedMotion) {
  const page=await browser.newPage({viewport:{width,height:844},reducedMotion});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const response=await page.goto(base+'ruta/inexistente?lang=en');
  assert.equal(response.status(),404);
  await page.waitForSelector('.error-code.ready');
  assert.match(await page.innerText('h1'),/This stop/);
  const scene=page.locator('#valley');
  const before=await scene.evaluate(canvas=>canvas.toDataURL());
  await page.locator('#not-found-palo').click();
  await page.waitForSelector('#palo-message');
  await page.locator('#not-found-ticon').click();
  await page.waitForSelector('#ticon-message');
  assert.equal(await page.isVisible('#palo-message'),false);
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#ticon-message'),false);
  assert.equal(await scene.evaluate((canvas,ref)=>canvas.toDataURL()===ref,before),reducedMotion==='reduce');
  await page.click('#theme-switch');
  await page.click('.not-found-message a:first-child');
  await page.waitForSelector('#catalog .project-card');
  assert.equal(await page.getAttribute('html','lang'),'en');
  await page.goto(base+'#mode=friendly&page=missing');
  await page.waitForSelector('.error-code.ready');
  await page.click('.not-found-message a:last-child');
  await page.waitForSelector('#command');
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('OK 404',width,reducedMotion);
}

async function main() {
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || undefined});
  try {
    for (const motion of ['reduce','no-preference']) {
      for (const width of [1280,390]) await exercise(browser,width,motion);
    }
    await checkNotFound(browser,390,'reduce');
    await checkNotFound(browser,1280,'no-preference');
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
