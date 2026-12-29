const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true});try{
 const host='https://lobsoztiixidqclyhith.supabase.co/**';
 const rid='11111111-1111-4111-a111-111111111111';
 let payload=null,reviewer=false,access=true,closed=false,removed=false;
 const route=async r=>{
  const req=r.request(),url=req.url(),headers={'access-control-allow-origin':'*','access-control-allow-headers':'apikey,authorization,content-type','access-control-allow-methods':'POST,OPTIONS','content-type':'application/json'};
  if(req.method()==='OPTIONS')return r.fulfill({status:204,headers});
  if(url.endsWith('dcm_member_available'))return r.fulfill({headers,json:access});
  if(url.endsWith('dcm_member_submit')){payload=req.postDataJSON();return r.fulfill({headers,json:rid})}
  if(url.includes('/auth/v1/token'))return r.fulfill({headers,json:{access_token:'synthetic-test-token'}});
  if(url.endsWith('dcm_member_can_review'))return r.fulfill({headers,json:reviewer});
  if(url.endsWith('dcm_member_inbox'))return r.fulfill({headers,json:removed?[]:[{id:rid,kind:'contact',full_name:'<img onerror=alert(1)>',created_at:'2026-12-29T00:00:00Z',status:closed?'closed':'received'}]});
  if(url.endsWith('dcm_member_detail'))return r.fulfill({headers,json:{id:rid,kind:'contact',full_name:'Synthetic',email:'test@example.invalid',phone:'0100000000',message:'<script>throw Error("XSS")</script>',created_at:'2026-12-29T00:00:00Z',status:closed?'closed':'received'}});
  if(url.endsWith('dcm_member_status')){closed=true;return r.fulfill({headers,json:true})}
  if(url.endsWith('dcm_member_delete')){removed=true;return r.fulfill({headers,json:true})}
  return r.fulfill({headers,json:{}});
 };
 for(const width of [390,820,1440]){
  const p=await b.newPage({viewport:{width,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(host,route);if(width===390)await p.addInitScript(()=>{window.createImageBitmap=undefined});
  await p.goto('http://127.0.0.1:8765/member-request.html');await p.locator('#form-card').waitFor({state:'visible'});
  await p.locator('[name=kind]').selectOption('contact');assert.equal(await p.locator('[name=photo]').isVisible(),false);
  await p.locator('[name=name]').fill('Synthetic Applicant');await p.locator('[name=email]').fill('test@example.invalid');await p.locator('[name=phone]').fill('0123456789');await p.locator('[name=message]').fill('Synthetic contact request');await p.locator('[name=consent]').check();
  await p.locator('#request-form button[type=submit]').click();await p.waitForFunction(()=>document.getElementById('result').textContent.includes('Received.'));
  assert.equal(payload.p_kind,'contact');assert.equal(payload.p_photo,null);assert.equal(payload.p_age,null);assert.equal(await p.locator('[name=email]').inputValue(),'');
  await p.locator('[name=kind]').selectOption('renewal');assert.equal(await p.locator('[name=card]').isVisible(),true);assert.equal(await p.locator('[name=photo]').isVisible(),true);
  await p.locator('[name=name]').fill('Synthetic Renewal');await p.locator('[name=email]').fill('renewal@example.invalid');await p.locator('[name=phone]').fill('0199999999');await p.locator('[name=age]').fill('35');await p.locator('[name=card]').fill('SYNTHETIC-001');await p.locator('[name=consent]').check();
  const png=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=32;c.height=32;c.getContext('2d').fillRect(0,0,32,32);return c.toDataURL('image/png').split(',')[1]});
  const picker=p.locator(width===390?'[name=camera]':'[name=photo]');const chooserPromise=p.waitForEvent('filechooser');await picker.click();const chooser=await chooserPromise;await chooser.setFiles({name:'synthetic.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
  await p.waitForFunction(()=>document.getElementById('photo-status').textContent.includes('Photo selected and ready'));assert.equal(await p.locator('#photo-preview').isVisible(),true);
  await p.locator('#request-form button[type=submit]').click();await p.waitForFunction(()=>document.getElementById('result').textContent.includes('Received.'));
  assert.equal(payload.p_kind,'renewal');assert.equal(payload.p_age,35);assert.equal(Buffer.from(payload.p_photo,'base64').subarray(0,3).toString('hex'),'ffd8ff');
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'form overflow '+width);assert.deepEqual(errors,[]);await p.close();
 }
 let contact=await b.newPage();await contact.route(host,route);await contact.goto('http://127.0.0.1:8765/member-request.html?type=contact');await contact.locator('#form-card').waitFor({state:'visible'});assert.equal(await contact.locator('[name=kind]').inputValue(),'contact');assert.equal(await contact.locator('[name=photo]').isVisible(),false);await contact.close();
 access=false;let p=await b.newPage();await p.route(host,route);await p.goto('http://127.0.0.1:8765/member-request.html');await p.waitForFunction(()=>document.getElementById('availability').textContent.includes('not available'));assert.equal(await p.locator('#form-card').isVisible(),false);await p.close();
 p=await b.newPage({viewport:{width:390,height:900}});const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await p.route(host,route);await p.goto('http://127.0.0.1:8765/member-admin.html');await p.locator('[name=email]').fill('test@example.invalid');await p.locator('[name=password]').fill('synthetic-password');await p.locator('#review-login button').click();await p.waitForFunction(()=>document.getElementById('feedback').textContent.includes('Access unavailable'));assert.equal(await p.locator('#inbox').isVisible(),false);
 reviewer=true;await p.locator('[name=email]').fill('test@example.invalid');await p.locator('[name=password]').fill('synthetic-password');await p.locator('#review-login button').click();await p.locator('#requests button').waitFor();assert.equal(await p.locator('#requests img').count(),0);assert.match(await p.locator('#requests').textContent(),/MYT/);await p.locator('#kind-filter').selectOption('new');assert.match(await p.locator('#requests').textContent(),/No matching/);await p.locator('#kind-filter').selectOption('contact');await p.locator('#inbox-date').fill('2026-12-28');assert.match(await p.locator('#requests').textContent(),/No matching/);await p.locator('#inbox-date').fill('2026-12-29');await p.locator('#requests button').click();await p.locator('#detail').waitFor({state:'visible'});assert.match(await p.locator('#detail').textContent(),/test@example.invalid/);assert.match(await p.locator('#detail').textContent(),/29 Dec 2026, 08:00:00 MYT/);assert.equal(await p.locator('#detail script').count(),0);
 await p.locator('#detail select').selectOption('closed');await p.getByRole('button',{name:'Save status'}).click();await p.waitForFunction(()=>document.getElementById('requests').textContent.includes('closed'));await p.locator('#requests button').click();await p.getByRole('button',{name:'Delete closed request permanently'}).click();await p.waitForFunction(()=>document.getElementById('requests').textContent.includes('No requests'));assert.equal(removed,true);await p.locator('#signout').click();assert.equal(await p.locator('#inbox').isVisible(),false);assert.equal(await p.locator('#detail').textContent(),'');assert.deepEqual(errors,[]);await p.close();console.log('Private intake and reviewer browser tests passed');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
