const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true});try{
for(const width of [320,390,768,820,1024,1440,1920]){
 const p=await browser.newPage({viewport:{width,height:960},reducedMotion:width===390?'no-preference':'reduce'});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://lobsoztiixidqclyhith.supabase.co/**',async r=>{
 const req=r.request(),headers={'access-control-allow-origin':'*','access-control-allow-headers':'apikey,authorization,content-type,prefer','access-control-allow-methods':'GET,OPTIONS','content-type':'application/json'};
 if(req.method()==='OPTIONS')return r.fulfill({status:204,headers});
 return r.fulfill({headers,json:[
 {id:'11111111-1111-4111-a111-111111111111',date:'2026-12-29',category:'announcement',font_style:'myanmar-sans',gallery_paths:['archive/futsal-2026/award-01.webp','archive/futsal-2026/award-02.webp'],title:'နမူနာ ထုတ်ပြန်ချက်',summary:'စမ်းသပ်ချက်',title_en:'Synthetic important announcement',summary_en:'Synthetic test only',image_path:'',link:'',location:''},
 {id:'22222222-2222-4222-a222-222222222222',date:'2026-12-29',category:'sports',font_style:'myanmar-serif',title:'နမူနာ အားကစား',summary:'စမ်းသပ်ချက်',title_en:'Synthetic sports post',summary_en:'Synthetic test only',image_path:'',link:'',location:''}
 ]});
 });
 await p.goto('http://127.0.0.1:8765/');
 await p.locator('#importantFeed article').waitFor({state:'visible'});assert.equal(await p.locator('.pathway-grid a').count(),4);assert.equal(await p.locator('.community-network .network-node').count(),3);assert.equal(await p.locator('.community-network image').getAttribute('href'),'logo.jpg');assert.equal(await p.locator('.connection-gears').count(),0);assert.equal(await p.locator('.connected-card').isVisible(),true);assert.equal(await p.locator('.banner-actions a').count(),2);const pause=await p.locator('#connectionMotion').getAttribute('aria-pressed');assert.equal(pause,width===390?'false':'true');await p.locator('#connectionMotion').click();assert.notEqual(await p.locator('#connectionMotion').getAttribute('aria-pressed'),pause);await p.locator('#connectionMotion').click();
 await p.locator('#menuButton').click();assert.equal(await p.locator('#siteMenu').evaluate(el=>el.open),true);
 assert.equal(await p.locator('#menuClose').evaluate(el=>document.activeElement===el),true);
 const groups=p.locator('#siteMenu details');await groups.nth(0).locator('summary').click();assert.equal(await groups.nth(0).evaluate(el=>el.open),true);
 await groups.nth(1).locator('summary').click();await p.waitForFunction(()=>!document.querySelector('#siteMenu details').open);assert.equal(await groups.nth(1).evaluate(el=>el.open),true);
 await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.getElementById('siteMenu').open&&document.getElementById('menuButton').getAttribute('aria-expanded')==='false');assert.equal(await p.locator('#menuButton').getAttribute('aria-expanded'),'false');
 await p.locator('#menuButton').click();await p.locator('#menuClose').click();await p.waitForFunction(()=>!document.getElementById('siteMenu').open);
 await p.locator('#menuButton').click();await groups.nth(1).locator('a[href="#importantAnnouncements"]').click();await p.waitForFunction(()=>!document.getElementById('siteMenu').open&&location.hash==='#importantAnnouncements');
assert.equal(await p.locator('#importantFeed article').count(),1);assert.equal(await p.locator('#importantFeed article.font-myanmar-sans').count(),1);assert.equal(await p.locator('#importantFeed .photo-gallery-more summary').count(),1);assert.equal(await p.locator('#importantFeed .public-photo-grid img').count(),2);
 const carousel=p.locator('#importantFeed .photo-carousel');await carousel.scrollIntoViewIfNeeded();const count=carousel.locator('.gallery-counter');
 if(width===390){await p.mouse.move(0,0);const before=await count.textContent();await p.waitForFunction(old=>document.querySelector('#importantFeed .gallery-counter').textContent!==old,before,{timeout:12000});await carousel.locator('.gallery-controls button').nth(1).click();assert.equal(await carousel.locator('.gallery-controls button').nth(1).textContent(),'ဖွင့်ရန်')}
 else{assert.equal(await carousel.locator('.gallery-controls button').nth(1).textContent(),'ဖွင့်ရန်')}
 const current=await count.textContent();await carousel.locator('.gallery-controls button').nth(2).click();assert.notEqual(await count.textContent(),current);assert.equal(await p.locator('#contact .contact-icon svg').count(),6);
await p.evaluate(()=>document.fonts.load('16px "DCM Noto Sans Myanmar"','မြန်မာ'));assert.ok(await p.evaluate(()=>document.fonts.check('16px "DCM Noto Sans Myanmar"','မြန်မာ')));
 assert.equal(await p.locator('#activityCategory option').count(),21);assert.match(await p.locator('.copyright-line').textContent(),/© \d{4} Dai Community Malaysia\. All rights reserved\./);assert.equal(await p.locator('#contact a[href="tel:+60189165238"]').count(),1);assert.equal(await p.locator('#contact a[href="tel:+60175656089"]').count(),1);assert.match(await p.locator('#contact address').textContent(),/37-1, Tingkat 1/);assert.equal(await p.locator('#contact a[href^=mailto]').getAttribute('href'),'mailto:daicommunity.refug.mls2008@gmail.com');assert.equal(await p.locator('#contact a[href*="facebook.com"]').getAttribute('href'),'https://www.facebook.com/share/1FuWqaBRXy/');
 assert.equal(await p.locator('#activityFeed article').count(),2);
 assert.equal(await p.locator('#moreButton').count(),0);await p.locator('#menuButton').click();await p.locator('#drawerSettings').click();await p.locator('#settingsPanel').waitFor({state:'visible'});assert.equal(await p.locator('#settingsButton').isVisible(),false);await p.locator('#settingsLanguage').selectOption('en');await p.locator('#settingsText').selectOption('extra');
 assert.equal(await p.locator('#importantHeading').textContent(),'Official & important statements');assert.equal(await p.locator('#connectionHeading').textContent(),'Connected as a community');assert.equal(await p.locator('.network-labels').textContent(),'MembersOffice servicesHelp');await p.locator('#menuButton').click();assert.equal(await p.locator('#menuTitle').textContent(),'Menu');assert.equal(await p.locator('#siteMenu details').first().locator('summary').textContent(),'Who we are');await p.locator('#menuClose').click();await p.waitForFunction(()=>!document.getElementById('siteMenu').open);assert.equal(await p.locator('html').getAttribute('data-text-size'),'extra');
 await p.locator('#activityCategory').selectOption('sports');assert.equal(await p.locator('#activityFeed article').count(),1);assert.match(await p.locator('#activityFeed').textContent(),/Synthetic sports post/);assert.equal(await p.locator('#activityFeed article.font-myanmar-serif').count(),1);
 assert.match(await p.locator('#importantFeed').textContent(),/Synthetic important announcement/);
 await p.locator('#settingsReset').click();assert.equal(await p.locator('html').getAttribute('data-text-size'),'normal');await p.locator('#settingsClose').click();assert.equal(await p.locator('#settingsPanel').isVisible(),false);
 assert.ok(await p.locator('.unity-art img').evaluate(img=>img.complete&&img.naturalWidth===925));
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),'horizontal overflow at '+width);const columns=await p.locator('.contact-grid').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);assert.equal(columns,width<=620?1:width>=1050?3:2);
 assert.deepEqual(errors,[]);console.log('Public browser checks passed at '+width+'px');await p.close()
}
const p=await browser.newPage();await p.goto('http://127.0.0.1:8765/news-admin.html');assert.equal(await p.locator('#post-form [name=category] option').count(),20);await p.close();
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
