const { chromium }=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const p=await browser.newPage({viewport:{width:390,height:844}});
 await p.route('**/news-config.js',r=>r.fulfill({contentType:'application/javascript',body:'window.DCM_NEWS_CONFIG={url:"",publishableKey:""};'}));
 await p.goto('http://127.0.0.1:8765/news-admin.html');
 await p.locator('#setup').waitFor({state:'visible'});assert.equal(await p.locator('#login').isVisible(),false);
 // This second page uses a mock API only; no production account or public data.
 const page=await browser.newPage({viewport:{width:390,height:844}});
 await page.route('http://127.0.0.1:8765/news-admin.html',async r=>{const response=await r.fetch();return r.fulfill({response,body:(await response.text()).replaceAll('https://lobsoztiixidqclyhith.supabase.co','https://dcm-test.supabase.co')})});
 let rows=[], editor=false, loginCount=0, passwordChanged=false,uploads=0;
 await page.route('**/news-config.js',r=>r.fulfill({contentType:'application/javascript',body:'window.DCM_NEWS_CONFIG={url:"https://dcm-test.supabase.co",publishableKey:"sb_publishable_testfixture123456789012345"};'}));
 await page.route('https://dcm-test.supabase.co/**',async r=>{
   const req=r.request(),url=new URL(req.url());const headers={'access-control-allow-origin':'*','access-control-allow-headers':'authorization,apikey,content-type,prefer,x-upsert','access-control-allow-methods':'*','content-type':'application/json'};
   if(req.method()==='OPTIONS')return r.fulfill({status:204,headers});
   if(url.pathname==='/auth/v1/token'){loginCount++;const d=req.postDataJSON();editor=d.email==='editor@example.test';return r.fulfill({headers,json:{access_token:'test-session-'+loginCount,expires_in:600,user:{email:d.email}}})}
   if(url.pathname==='/rest/v1/rpc/dcm_can_publish')return r.fulfill({headers,json:editor});
   if(url.pathname.startsWith('/storage/v1/object/dcm-news-images/')&&req.method()==='POST'){uploads++;return r.fulfill({headers,json:{Key:'synthetic'}})}
   if(url.pathname==='/rest/v1/dcm_news'){
     if(req.method()==='GET')return r.fulfill({headers,json:rows});
     if(!editor)return r.fulfill({status:403,headers,json:{error:'forbidden'}});
     if(req.method()==='POST'){const d=req.postDataJSON();rows.push({...d,id:'12345678-1234-4234-a234-123456789abc',image_path:''});return r.fulfill({headers,json:[rows.at(-1)]})}
     if(req.method()==='PATCH'){rows[0]={...rows[0],...req.postDataJSON()};return r.fulfill({headers,json:[rows[0]]})}
   }
   if(url.pathname==='/auth/v1/user'&&req.method()==='PUT'){passwordChanged=!!req.postDataJSON().password;return r.fulfill({headers,json:{email:'editor@example.test'}})}
   if(url.pathname==='/auth/v1/logout')return r.fulfill({status:200,headers,json:{}});
   return r.fulfill({status:404,headers,json:{}});
 });
 await page.goto('http://127.0.0.1:8765/news-admin.html');await page.locator('#login').waitFor({state:'visible'});assert.doesNotMatch(await page.locator('#login').innerText(),/GitHub/);assert.match(await page.locator('#login').innerText(),/assigned credentials and keep them confidential/);
 const signIn=async email=>{await page.locator('#login-form [name=email]').fill(email);await page.locator('#login-form [name=password]').fill('only-synthetic-test-password');await page.locator('#login-form button[type=submit]').click()};
 await signIn('viewer@example.test');await page.getByText('Not authorised.',{exact:true}).waitFor();assert.equal(await page.locator('#workspace').isVisible(),false);
 await signIn('editor@example.test');await page.locator('#workspace').waitFor({state:'visible'});await page.locator('#dashboardOverview').waitFor({state:'visible'});assert.equal(await page.locator('.office-nav a').count(),5);assert.equal(await page.locator('.dashboard-sidebar').isVisible(),true);assert.equal(await page.locator('#categoryAnalytics').isVisible(),true);await page.setViewportSize({width:1440,height:900});let sidebar=await page.locator('.dashboard-sidebar').boundingBox(),content=await page.locator('.dashboard-content').boundingBox();assert.ok(sidebar.x+sidebar.width<content.x,'Desktop sidebar must sit beside content');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await page.setViewportSize({width:390,height:844});sidebar=await page.locator('.dashboard-sidebar').boundingBox();content=await page.locator('.dashboard-content').boundingBox();assert.ok(sidebar.y+sidebar.height<=content.y+1,'Mobile sidebar must stack above content');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));assert.equal(await page.locator('#composePanel').isVisible(),false);await page.locator('.office-nav a[href="#composePanel"]').click();assert.equal(await page.locator('#dashboardOverview').isVisible(),false);assert.equal(await page.locator('#composePanel').isVisible(),true);
 await page.locator('#post-form [name=title]').fill('Synthetic UI test');await page.locator('#post-form [name=summary]').fill('Fictional content only.');await page.locator('#post-form [name=font_style]').selectOption('myanmar-serif');await page.locator('#previewPost').click();await page.locator('#postPreview').waitFor({state:'visible'});assert.match(await page.locator('#previewContent').textContent(),/Synthetic UI test/);assert.equal(rows.length,0);assert.match(await page.locator('#previewContent').getAttribute('class'),/font-myanmar-serif/);await page.locator('#previewBack').click();
 const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=32;c.height=32;c.getContext('2d').fillRect(0,0,32,32);return c.toDataURL('image/png').split(',')[1]});await page.locator('#post-form [name=image]').setInputFiles([{name:'synthetic-one.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')},{name:'synthetic-two.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')}]);
 await page.locator('#post-form [name=approved]').check();page.once('dialog',d=>d.accept());await page.locator('#post-form button[type=submit]').click();
 await page.getByText('Post published. Open the public website to view it.',{exact:true}).waitFor();assert.equal(rows.length,1);assert.ok(rows[0].published);assert.equal(rows[0].font_style,'myanmar-serif');assert.equal(uploads,2);assert.equal(rows[0].gallery_paths.length,2);assert.match(await page.locator('#recentPosts').textContent(),/Synthetic UI test/);assert.equal(await page.locator('#categoryAnalytics progress').count(),1);assert.equal(await page.locator('#categoryAnalytics progress').getAttribute('value'),'1');assert.equal(await page.locator('#managePanel').isVisible(),true);assert.equal(await page.locator('#composePanel').isVisible(),false);await page.locator('#postCategory').selectOption('emergency');assert.match(await page.locator('#posts').textContent(),/No matching/);await page.locator('#postCategory').selectOption('all');assert.equal(await page.locator('.admin-post').count(),1);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 rows[0].gallery_paths=['archive/futsal-2026/award-01.webp','archive/futsal-2026/award-02.webp'];await page.locator('#reload-posts').click();await page.waitForFunction(()=>document.getElementById('posts').textContent.includes('2 photo(s)'));
 await page.getByRole('button',{name:'Edit / re-publish'}).click();assert.equal(await page.locator('#editGallery .edit-gallery-item').count(),2);await page.getByRole('button',{name:'Remove from post'}).first().click();assert.equal(await page.locator('#editGallery .edit-gallery-item').count(),1);await page.locator('#post-form [name=approved]').check();page.once('dialog',d=>d.accept());await page.locator('#post-form button[type=submit]').click();await page.waitForFunction(()=>document.getElementById('posts').textContent.includes('1 photo(s)'));assert.deepEqual(rows[0].gallery_paths,['archive/futsal-2026/award-02.webp']);

 await page.getByRole('button',{name:'Unpublish'}).click({trial:true});page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Unpublish'}).click();await page.getByText('Post unpublished.',{exact:true}).waitFor();assert.equal(rows[0].published,false);
 await page.locator('.office-nav a[href="#accountPanel"]').click();assert.equal(await page.locator('#managePanel').isVisible(),false);await page.locator('#account-form [name=current]').fill('only-synthetic-test-password');await page.locator('#account-form [name=password]').fill('new-synthetic-test-password');await page.locator('#account-form [name=confirm]').fill('new-synthetic-test-password');await page.locator('#account-form button[type=submit]').click();await page.getByText('Password changed. Sign in again with your new password.',{exact:true}).waitFor();assert.ok(passwordChanged);
 console.log('Browser mock checks passed: pending, unauthorised rejection, approved publication, unpublish and password change.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
