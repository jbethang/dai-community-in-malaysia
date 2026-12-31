const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true});try{
for(const width of [320,390,768,820,1024,1440,1920]){
 const p=await browser.newPage({viewport:{width,height:960},reducedMotion:width===390?'no-preference':'reduce'});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://lobsoztiixidqclyhith.supabase.co/**',async r=>{
 const req=r.request(),headers={'access-control-allow-origin':'*','access-control-allow-headers':'apikey,authorization,content-type,prefer','access-control-allow-methods':'GET,OPTIONS','content-type':'application/json'};
 if(req.method()==='OPTIONS')return r.fulfill({status:204,headers});
 return r.fulfill({headers,json:[
 {id:'11111111-1111-4111-a111-111111111111',date:'2026-12-29',category:'announcement',font_style:'myanmar-sans',gallery_paths:['archive/futsal-2026/award-01.webp','archive/futsal-2026/award-02.webp'],title:'နမူနာ ထုတ်ပြန်ချက်',summary:'စမ်းသပ်ချက်',title_en:'Synthetic important announcement',summary_en:'Synthetic test only',image_path:'',link:'',location:''},
 {id:'22222222-2222-4222-a222-222222222222',date:'2026-12-29',category:'sports',font_style:'myanmar-serif',title:'နမူနာ အားကစား',summary:'စမ်းသပ်ချက်',title_en:'Synthetic sports post',summary_en:'Synthetic test only',image_path:'',link:'',location:''},
 {id:'33333333-3333-4333-a333-333333333333',date:'2099-01-01',category:'meeting',font_style:'system',title:'နမူနာ အနာဂတ်ရက်စွဲ',summary:'စမ်းသပ်ချက်',title_en:'Synthetic future-dated post',summary_en:'Synthetic test only',image_path:'',link:'',location:''}
 ]});
 });
 await p.goto('http://127.0.0.1:8765/');
 const fav=p.locator('head link[rel=icon]');assert.equal(await fav.getAttribute('href'),'favicon.png');assert.equal(await fav.getAttribute('sizes'),'96x96');
 const image=await p.evaluate(async()=>{const im=new Image();im.src=document.querySelector('link[rel=icon]').href;await im.decode();return [im.naturalWidth,im.naturalHeight]});assert.deepEqual(image,[96,96]);

 await p.locator('#importantFeed article').waitFor({state:'visible'});assert.equal(await p.locator('#featuredStory').isVisible(),true);assert.equal(await p.locator('#featuredStory img').count(),1);assert.equal(await p.locator('a[href*="news-admin.html"],a[href*="member-admin.html"]').count(),0);assert.ok(await p.locator('#featuredStory img').getAttribute('src'));assert.equal(await p.locator('#featuredStory time').getAttribute('datetime'),'2026-12-29');assert.equal(await p.locator('.pathway-grid a').count(),4);assert.equal(await p.locator('.pathway-grid .pathway-icon svg').count(),4);assert.equal(await p.locator('.service-shortcuts a').count(),3);assert.equal(await p.locator('.service-shortcuts a[href="member-request.html?type=renewal"]').count(),1);assert.equal(await p.locator('#upcomingFeed time').getAttribute('datetime'),'2099-01-01');assert.equal(await p.locator('#upcomingFeed .category-tag svg').count(),1);assert.equal(await p.locator('.community-network .network-node').count(),3);assert.equal(await p.locator('.community-network image').getAttribute('href'),'logo.jpg');assert.equal(await p.locator('.connection-gears').count(),0);assert.equal(await p.locator('.privacy-card').count(),0);assert.equal(await p.locator('#privacy h2').isVisible(),true);assert.equal(await p.locator('.connected-card').isVisible(),true);assert.equal(await p.locator('.banner-actions a').count(),2);assert.doesNotMatch(await p.locator('body').innerText(),/Est\.\s*2008|လှုပ်ရှားမှုပိတ်ရန်|လှုပ်ရှားမှုဖွင့်ရန်/);assert.equal(await p.locator('#connectionMotion').innerText(),'');assert.ok(await p.locator('#connectionMotion').getAttribute('aria-label'));const pause=await p.locator('#connectionMotion').getAttribute('aria-pressed');assert.equal(pause,width===390?'false':'true');await p.locator('#connectionMotion').click();assert.notEqual(await p.locator('#connectionMotion').getAttribute('aria-pressed'),pause);assert.equal(await p.locator('#connectionMotion .motion-play-icon').isVisible(),pause==='false');assert.equal(await p.locator('#connectionMotion .motion-pause-icon').isVisible(),pause==='true');await p.locator('#connectionMotion').click();
 await p.locator('#menuButton').click();assert.equal(await p.locator('#siteMenu').evaluate(el=>el.open),true);
 assert.equal(await p.locator('#menuClose').evaluate(el=>document.activeElement===el),true);
 const groups=p.locator('#siteMenu details');await groups.nth(0).locator('summary').click();assert.equal(await groups.nth(0).evaluate(el=>el.open),true);
 await groups.nth(1).locator('summary').click();await p.waitForFunction(()=>!document.querySelector('#siteMenu details').open);assert.equal(await groups.nth(1).evaluate(el=>el.open),true);
 await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.getElementById('siteMenu').open&&document.getElementById('menuButton').getAttribute('aria-expanded')==='false');assert.equal(await p.locator('#menuButton').getAttribute('aria-expanded'),'false');
 await p.locator('#menuButton').click();await p.locator('#menuClose').click();await p.waitForFunction(()=>!document.getElementById('siteMenu').open);
 await p.locator('#menuButton').click();await groups.nth(1).locator('a[href="#importantAnnouncements"]').click();await p.waitForFunction(()=>!document.getElementById('siteMenu').open&&location.hash==='#importantAnnouncements');
assert.equal(await p.locator('#importantFeed article').count(),1);assert.equal(await p.locator('#importantFeed article.font-myanmar-sans').count(),1);assert.equal(await p.locator('#importantFeed .photo-gallery-more summary').count(),1);assert.equal(await p.locator('#importantFeed .public-photo-grid img').count(),2);
 const carousel=p.locator('#importantFeed .photo-carousel');await carousel.scrollIntoViewIfNeeded();const count=carousel.locator('.gallery-counter');
 assert.equal(await carousel.locator('.gallery-controls button').nth(1).textContent(),'ဖွင့်ရန်');
 if(width===390){const play=carousel.locator('.gallery-controls button').nth(1);await play.click();assert.equal(await play.textContent(),'ရပ်ရန်');await play.evaluate(el=>el.blur());await p.mouse.move(0,0);const before=await count.textContent();await p.waitForFunction(old=>document.querySelector('#importantFeed .gallery-counter').textContent!==old,before,{timeout:12000});await play.click();assert.equal(await play.textContent(),'ဖွင့်ရန်')}
 const photo=carousel.locator('.gallery-slide a');await photo.click();const viewer=p.locator('#photoViewer');assert.equal(await viewer.evaluate(el=>el.open),true);assert.equal(await p.locator('#photoViewerClose').evaluate(el=>el===document.activeElement),true);assert.equal(await p.locator('#photoViewerOriginal').getAttribute('href'),await photo.getAttribute('href'));const viewerBefore=await p.locator('#photoViewerImage').getAttribute('src');await p.keyboard.press('ArrowRight');assert.notEqual(await p.locator('#photoViewerImage').getAttribute('src'),viewerBefore);await p.locator('#photoViewerZoom').click();assert.equal(await p.locator('#photoViewerZoom').getAttribute('aria-pressed'),'true');assert.ok(await p.locator('#photoViewerStage').evaluate(e=>e.scrollWidth>e.clientWidth));await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.getElementById('photoViewer').open);assert.equal(await photo.evaluate(el=>el===document.activeElement),true);
 const current=await count.textContent();await carousel.locator('.gallery-controls button').nth(2).click();assert.notEqual(await count.textContent(),current);assert.equal(await p.locator('#contact .contact-icon svg').count(),6);
await p.evaluate(()=>document.fonts.load('16px "DCM Noto Sans Myanmar"','မြန်မာ'));assert.ok(await p.evaluate(()=>document.fonts.check('16px "DCM Noto Sans Myanmar"','မြန်မာ')));
 assert.equal(await p.locator('#activityCategory option').count(),21);assert.match(await p.locator('.copyright-line').textContent(),/© \d{4} Dai Community Malaysia\. All rights reserved\./);assert.equal(await p.locator('#contact a[href="tel:+60189165238"]').count(),1);assert.equal(await p.locator('#contact a[href="tel:+60175656089"]').count(),1);assert.match(await p.locator('#contact address').textContent(),/37-1, Tingkat 1/);assert.equal(await p.locator('#contact a[href^=mailto]').getAttribute('href'),'mailto:daicommunity.refug.mls2008@gmail.com');assert.equal(await p.locator('#contact a[href*="facebook.com"]').getAttribute('href'),'https://www.facebook.com/share/1FuWqaBRXy/');
 assert.equal(await p.locator('#activityFeed article').count(),3);
 assert.equal(await p.locator('#moreButton').count(),0);await p.locator('#menuButton').click();await p.locator('#drawerSettings').click();await p.locator('#settingsPanel').waitFor({state:'visible'});assert.equal(await p.locator('#settingsButton').isVisible(),false);await p.locator('#settingsLanguage').selectOption('en');await p.locator('#settingsText').selectOption('extra');
 assert.equal(await p.locator('#importantHeading').textContent(),'Official & important statements');assert.equal(await p.locator('#upcomingHeading').textContent(),'Future-dated activity posts');assert.match(await p.locator('#upcomingNote').textContent(),/not a confirmed event calendar/);assert.match(await p.locator('#upcomingFeed').textContent(),/Synthetic future-dated post/);assert.match(await p.locator('.service-shortcuts').textContent(),/Renew your card/);assert.equal(await p.locator('#connectionHeading').textContent(),'Connected as a community');assert.equal(await p.locator('.network-labels').textContent(),'MembersOffice servicesHelp');await p.locator('#menuButton').click();assert.equal(await p.locator('#menuTitle').textContent(),'Menu');assert.equal(await p.locator('#siteMenu details').first().locator('summary').textContent(),'Who we are');await p.locator('#menuClose').click();await p.waitForFunction(()=>!document.getElementById('siteMenu').open);assert.equal(await p.locator('html').getAttribute('data-text-size'),'extra');
 await p.locator('#activityCategory').selectOption('sports');assert.equal(await p.locator('#activityFeed article').count(),1);assert.match(await p.locator('#activityFeed').textContent(),/Synthetic sports post/);assert.equal(await p.locator('#featuredStory').isVisible(),true);assert.match(await p.locator('#featuredStory').textContent(),/Synthetic important announcement/);assert.equal(await p.locator('#activityFeed article.font-myanmar-serif').count(),1);
 assert.match(await p.locator('#importantFeed').textContent(),/Synthetic important announcement/);
 await p.locator('#settingsReset').click();assert.equal(await p.locator('html').getAttribute('data-text-size'),'normal');await p.locator('#settingsClose').click();assert.equal(await p.locator('#settingsPanel').isVisible(),false);
 assert.ok(await p.locator('.unity-art img').evaluate(img=>img.complete&&img.naturalWidth===925));
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),'horizontal overflow at '+width);const columns=await p.locator('.contact-grid').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);assert.equal(columns,width<=620?1:width>=1050?3:2);
 assert.deepEqual(errors,[]);console.log('Public browser checks passed at '+width+'px');await p.close()
}
// The greeting uses Malaysia midnight, not host timezone, and appears without a reload.
for(const motion of ['no-preference','reduce']){
 const n=await browser.newPage({viewport:{width:390,height:844},reducedMotion:motion});
 await n.clock.install({time:new Date('2026-12-31T15:59:50.000Z')});await n.clock.pauseAt(new Date('2026-12-31T15:59:58.000Z'));
 await n.route('https://lobsoztiixidqclyhith.supabase.co/**',r=>r.fulfill({headers:{'access-control-allow-origin':'*','access-control-allow-headers':'apikey,authorization,content-type,prefer','content-type':'application/json'},json:[]}));
 await n.goto('http://127.0.0.1:8765/');
 const greeting=n.locator('#newYearGreeting');assert.ok(await greeting.isHidden());assert.equal(await greeting.locator('img').getAttribute('src'),null);
 await n.clock.runFor(2500);assert.ok(await greeting.isVisible());assert.equal(await greeting.locator('h2').textContent(),'နှစ်သစ်မင်္ဂလာ ၂၀၂၇');
 await n.locator('#newYearCelebrate').click({force:true});assert.equal(await n.locator('#newYearCelebrate').getAttribute('aria-disabled'),'true');assert.ok(await n.locator('#newYearFireworks').isVisible());
 const animation=await n.locator('#newYearFireworks .firework-burst').first().evaluate(e=>getComputedStyle(e).animationName);assert.equal(animation,motion==='reduce'?'none':'firework-glow');
 await n.clock.runFor(2100);assert.ok(await n.locator('#newYearFireworks').isHidden());await n.locator('#newYearCelebrate').evaluate(e=>e.click());assert.ok(await n.locator('#newYearFireworks').isHidden());
 await n.locator('#menuButton').click();await n.locator('#drawerSettings').click();await n.locator('#settingsLanguage').selectOption('en');assert.equal(await greeting.locator('h2').textContent(),'Happy New Year 2027');assert.match(await n.locator('#newYearMessage').textContent(),/peace, good health and prosperity/);
 await n.clock.setSystemTime(new Date('2027-01-07T16:00:00.000Z'));await n.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));assert.ok(await greeting.isHidden());
 assert.ok(await n.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2));await n.close();
}
// The new logo animation is transparent, lazy, one-shot, and respects motion/data preferences.
for(const preference of ['no-preference','reduce']){
 const a=await browser.newPage({viewport:{width:390,height:844},reducedMotion:preference});
 await a.route('https://lobsoztiixidqclyhith.supabase.co/**',r=>r.fulfill({headers:{'access-control-allow-origin':'*','access-control-allow-headers':'apikey,authorization,content-type,prefer','content-type':'application/json'},json:[]}));
 const requests=[];a.on('request',r=>{if(r.url().includes('/assets/logo-flight/'))requests.push(r.url())});
 await a.goto('http://127.0.0.1:8765/');
 const stage=a.locator('#logoFlightStage'),canvas=a.locator('#logoFlightCanvas');
 await stage.scrollIntoViewIfNeeded();await stage.locator('img').evaluate(i=>i.decode());
 assert.ok(await stage.locator('img').evaluate(i=>{const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const x=c.getContext('2d');x.drawImage(i,0,0);return x.getImageData(0,0,1,1).data[3]===0}));
 if(preference==='reduce'){
  await a.waitForTimeout(350);assert.ok(await canvas.isHidden());assert.ok(!requests.some(u=>u.includes('bird-')||u.includes('blank.webp')));
 }else{
  await a.waitForFunction(()=>document.getElementById('logoFlightStage').dataset.state==='playing');
  await a.waitForTimeout(350);assert.ok(await canvas.isVisible());
  assert.ok(await canvas.evaluate(c=>c.getContext('2d').getImageData(0,0,1,1).data[3]===0));
  assert.ok(requests.some(u=>u.includes('bird-0.webp'))&&requests.some(u=>u.includes('bird-1.webp')));
  await a.locator('#connectionMotion').click();await a.waitForFunction(()=>document.getElementById('logoFlightStage').dataset.state==='paused');
  await a.locator('#connectionMotion').click();await stage.scrollIntoViewIfNeeded();
  await a.waitForFunction(()=>document.getElementById('logoFlightStage').dataset.state==='complete',null,{timeout:15000});
  assert.ok(await canvas.isHidden());await a.waitForTimeout(250);assert.equal(await stage.getAttribute('data-state'),'complete');
 }
 await a.close();
}
const p=await browser.newPage();await p.goto('http://127.0.0.1:8765/news-admin.html');assert.equal(await p.locator('#post-form [name=category] option').count(),20);await p.close();
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
