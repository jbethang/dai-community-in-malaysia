'use strict';
// Email-confirmation redirects may contain session tokens. Never retain them in history or storage.
if(location.hash&&/(?:^#|[&])(?:access_token|refresh_token|error|error_description|type)=/.test(location.hash))history.replaceState(null,'',location.pathname+location.search);
const $=id=>document.getElementById(id);
const status=msg=>{$('status').textContent=msg};
const c=DCM_NEWS.config(window.DCM_NEWS_CONFIG);let backend=c?DCM_NEWS.api(c):null,session=null,entries=[],editing=null,editingGallery=[];
const panelIds=['dashboardOverview','composePanel','managePanel','letterPanel','analyticsPanel','notificationsPanel','monthlyPanel','rolePanel','officePanel','healthPanel','accountPanel'].filter(id=>$(id));
function showPanel(id,scroll=true){if(!panelIds.includes(id))return;if(id!=='healthPanel')window.DCM_OFFICE?.closeHealth?.();if(id!=='officePanel')window.DCM_OFFICE?.closeOffice?.();for(const key of panelIds)$(key).hidden=key!==id;$('inboxShortcut').hidden=id!=='dashboardOverview';for(const link of document.querySelectorAll('.office-nav a[href^="#"]')){if(link.getAttribute('href')==='#'+id)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')}if(id==='letterPanel'&&session)renderLetter();if(id==='analyticsPanel'&&session)loadAnalytics();if(id==='monthlyPanel'&&session)loadMonthly();if(id==='notificationsPanel'&&session)loadNotifications();if(id==='rolePanel'&&session)loadOfficePanel('roles');if(id==='officePanel'&&session)loadOfficePanel('office');if(id==='healthPanel'&&session)loadOfficePanel('health');if(scroll)window.scrollTo({top:0,behavior:'auto'})}
document.querySelectorAll('#workspace a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href').slice(1);if(panelIds.includes(id)){e.preventDefault();showPanel(id)}}));
function showSignedOut(msg){closePrivateInbox();window.DCM_ANALYTICS?.clear();window.DCM_MONTHLY?.clear();window.DCM_OFFICE?.clear();session=null;entries=[];editing=null;editingGallery=[];$('editGallery').replaceChildren();$('workspace').hidden=true;showPanel('dashboardOverview',false);$('logout').hidden=true;$('login').hidden=!backend;$('setup').hidden=!!backend;$('posts').replaceChildren();$('postStats').replaceChildren();$('publicationSummary').replaceChildren();$('publicationSummary').hidden=true;$('recentPosts').replaceChildren();$('categoryAnalytics').replaceChildren();$('dashboardUpdated').textContent='';$('postVisibility').value='all';$('postCategory').value='all';$('postOrder').value='newest';$('postSearch').value='';if($('postPreview').open)$('postPreview').close();$('previewContent').replaceChildren();$('account-email').textContent='';$('account-form').reset();$('post-form').reset();$('login-form').reset();resetLetter();status(msg);}
function token(){if(!session||Date.now()>=session.expires){showSignedOut('Session expired. Sign in again.');throw Error('Session expired.')}return session.access}
async function authorize(){const ok=await backend.canPublish(token());if(ok!==true){showSignedOut('Your account is not authorised to publish. Contact the owner.');throw Error('Not authorised.')} }
async function busy(form,fn){const btn=form.querySelector('button[type=submit]');if(btn.disabled)return;btn.disabled=true;try{await fn()}catch(e){status(e.message||'Request failed.')}finally{btn.disabled=false}}

// Same-origin, one-time, in-memory session handoff. No credential in URL or storage.
const inboxDialog=$('privateInboxDialog'),inboxFrameHost=$('privateInboxFrameHost');
let inboxHandoff=null;
function closePrivateInbox(){
 if(inboxHandoff?.timer)clearTimeout(inboxHandoff.timer);
 inboxHandoff=null;inboxFrameHost.replaceChildren();
 if(inboxDialog.open)inboxDialog.close();
}
function openPrivateInbox(){
 try{token()}catch{return}
 closePrivateInbox();
 const nonce=crypto.randomUUID(),frame=document.createElement('iframe');
 frame.title='Private membership inbox';frame.referrerPolicy='no-referrer';
 const path=new URL('member-admin.html',location.href);path.searchParams.set('v','20261231-inbox-session');path.searchParams.set('dcm_handoff',nonce);
 frame.src=path.href;
 const entry={frame,nonce,sent:false,timer:null};
 inboxHandoff=entry;inboxFrameHost.append(frame);inboxDialog.showModal();
 entry.timer=setTimeout(()=>{if(inboxHandoff===entry&&!entry.sent){closePrivateInbox();status('Private Inbox could not open. Refresh the dashboard and try again.')}},12000);
}
for(const a of document.querySelectorAll('a[href="member-admin.html"]')){
 a.addEventListener('click',e=>{if(!session||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();openPrivateInbox()});
}
$('closePrivateInbox').addEventListener('click',closePrivateInbox);
inboxDialog.addEventListener('cancel',e=>{e.preventDefault();closePrivateInbox()});
inboxDialog.addEventListener('close',()=>{if(!inboxDialog.open&&inboxHandoff)closePrivateInbox()});
window.addEventListener('pagehide',closePrivateInbox);
window.addEventListener('message',e=>{
 const entry=inboxHandoff,d=e.data;
 if(!entry||e.origin!==location.origin||e.source!==entry.frame.contentWindow||!d||d.nonce!==entry.nonce)return;
 if(d.type==='DCM_INBOX_READY'&&!entry.sent){
  try{
   const access=token(),expiresIn=Math.floor((session.expires-Date.now())/1000);
   if(expiresIn<=0)throw Error('Session expired');
   entry.sent=true;clearTimeout(entry.timer);
   entry.frame.contentWindow.postMessage({type:'DCM_INBOX_SESSION',nonce:entry.nonce,access,expiresAt:session.expires},location.origin);
  }catch{closePrivateInbox();status('Your session expired. Sign in again.')}
 }else if(d.type==='DCM_INBOX_CLOSE'){closePrivateInbox()}
 else if(d.type==='DCM_INBOX_LOCK'&&entry.sent){const access=session?.access;showSignedOut('Private Inbox session locked. Sign in again.');if(access)backend.logout(access).catch(()=>{})}
});

function installSession(s){if(!s||!s.access_token||!s.user?.email||!Number.isFinite(s.expires_in)||s.expires_in<=0)throw Error('Sign-in could not be verified.');session={access:s.access_token,email:s.user.email,expires:Date.now()+s.expires_in*1000}}
function malaysiaDate(){const d=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()),v=Object.fromEntries(d.map(p=>[p.type,p.value]));return v.year+'-'+v.month+'-'+v.day}
function newPost(){$('post-form').reset();editing=null;editingGallery=[];renderEditGallery();$('post-form').elements.date.value=malaysiaDate();$('compose-heading').textContent='အသစ်တင်ရန် / New post';$('current-photo').textContent='';}
async function publicPhoto(file){
 if(!file||file.size<12||file.size>12582912)throw Error('Choose a JPG, PNG or WebP photo up to 12 MB.');
 const h=new Uint8Array(await file.slice(0,12).arrayBuffer()),jpg=h[0]===255&&h[1]===216&&h[2]===255,png=[137,80,78,71,13,10,26,10].every((v,i)=>h[i]===v),webp=String.fromCharCode(...h.slice(0,4))==='RIFF'&&String.fromCharCode(...h.slice(8,12))==='WEBP';
 if(!jpg&&!png&&!webp)throw Error('Photo format must be JPG, PNG or WebP.');
 const blob=new Blob([file],{type:jpg?'image/jpeg':png?'image/png':'image/webp'});let bitmap=null,url=null;
 try{
  if(typeof createImageBitmap==='function'){try{bitmap=await createImageBitmap(blob)}catch{}}
  if(!bitmap){url=URL.createObjectURL(blob);bitmap=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Photo could not be opened.'));im.src=url})}
  const w=bitmap.naturalWidth||bitmap.width,h=bitmap.naturalHeight||bitmap.height;
  if(!w||!h||w*h>48000000)throw Error('Image dimensions exceed the public photo limit.');
  const scale=Math.min(1,1600/Math.max(w,h));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));const ctx=canvas.getContext('2d',{alpha:false});ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
  const clean=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.83));if(!clean||clean.type!=='image/jpeg'||clean.size>2097152)throw Error('Could not prepare a safe-size photo.');return clean;
 }finally{if(bitmap&&typeof bitmap.close==='function')bitmap.close();if(url)URL.revokeObjectURL(url)}
}
function make(tag,text){const n=document.createElement(tag);n.textContent=text;return n}
function renderEditGallery(){const target=$('editGallery');target.replaceChildren();for(const path of editingGallery){const url=backend.publicImage(path);if(!url)continue;const box=make('div','');box.className='edit-gallery-item';const im=document.createElement('img');im.src=url;im.alt='Current public photo';const remove=make('button','Remove from post');remove.type='button';remove.onclick=()=>{editingGallery=editingGallery.filter(p=>p!==path);renderEditGallery();$('current-photo').textContent='Photo removed from the draft. Save to apply the change.'};box.append(im,remove);target.append(box)}}
function renderCategoryAnalytics(){const root=$('categoryAnalytics');root.replaceChildren();if(!entries.length){root.append(make('p','No posts to summarize yet.'));return}const counts=new Map();for(const row of entries){const key=Object.hasOwn(DCM_NEWS.CATEGORY_LABELS,row.category)?row.category:'other';counts.set(key,(counts.get(key)||0)+1)}for(const [key,count] of [...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,6)){const row=make('div','');row.className='category-chart-row';const label=make('div','');label.className='category-chart-label';const name=DCM_NEWS.CATEGORY_LABELS[key]?.[1]||'Other';label.append(make('span',name),make('strong',String(count)));const bar=document.createElement('progress');bar.max=entries.length;bar.value=count;bar.setAttribute('aria-label',name+': '+count+' of '+entries.length+' loaded posts');row.append(label,bar);root.append(row)}}
function renderPublicationSummary(){
 const root=$('publicationSummary');root.replaceChildren();
 const total=entries.length,published=entries.filter(p=>p.published).length,hidden=total-published;
 const percent=total?Math.round(100*published/total):0;
 const title=make('h3','Publication overview'),lead=make('p',total?published+' of '+total+' loaded posts published':'No loaded posts yet');
 const heading=make('div','');heading.className='publication-heading';heading.append(title,make('strong',total?percent+'%':'—'));
 const bar=document.createElement('progress');bar.max=total||1;bar.value=published;bar.setAttribute('aria-label',published+' published of '+total+' loaded posts');
 const legend=make('div','');legend.className='publication-legend';const a=make('span',published+' Published'),b=make('span',hidden+' Hidden');a.className='publication-live';b.className='publication-hidden';legend.append(a,b);
 root.append(heading,lead,bar,legend);root.hidden=false;
}
function render(){
 renderPublicationSummary();
 const target=$('posts'),stats=$('postStats');target.replaceChildren();stats.replaceChildren();renderCategoryAnalytics();
 for(const [label,count] of [['Loaded posts',entries.length],['Published',entries.filter(p=>p.published).length],['Hidden',entries.filter(p=>!p.published).length],['Published statements',entries.filter(p=>p.published&&['announcement','emergency'].includes(p.category)).length]]){const item=make('div','');item.className='inbox-stat';item.append(make('strong',String(count)),make('small',label));stats.append(item)}
 const q=$('postSearch').value.trim().toLowerCase(),visible=$('postVisibility').value,category=$('postCategory').value,order=$('postOrder').value,filtered=entries.filter(p=>(visible==='all'||(visible==='published'&&p.published)||(visible==='hidden'&&!p.published))&&(category==='all'||p.category===category)&&(!q||[p.title,p.summary,p.title_en,p.summary_en].some(v=>String(v||'').toLowerCase().includes(q)))).sort((a,b)=>order==='oldest'?a.date.localeCompare(b.date):b.date.localeCompare(a.date));
 const recent=$('recentPosts');recent.replaceChildren();for(const p of entries.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4)){const row=make('div','');row.className='recent-row';row.append(make('strong',p.title),make('small',p.date+' · '+(p.published?'Published':'Hidden')));recent.append(row)}if(!entries.length)recent.append(make('p','No posts yet.'));
 if(!filtered.length)target.append(make('p',entries.length?'No matching posts.':'No posts yet.'));
 for(const p of filtered){const box=make('article','');box.className='admin-post font-'+DCM_NEWS.fontStyle(p.font_style);const label=make('p',(p.published?'Published':'Hidden')+' · '+p.date);label.className='label';box.append(label,make('h3',p.title),make('p',p.summary));const gallery=DCM_NEWS.galleryList(p);if(gallery.length){label.textContent+=' · '+gallery.length+' photo(s)';const u=backend.publicImage(gallery[0]);if(u){const img=document.createElement('img');img.src=u;img.alt='Public post photo';img.loading='lazy';box.append(img)}}const edit=make('button','Edit / re-publish');edit.type='button';edit.onclick=()=>{editing=p;editingGallery=DCM_NEWS.galleryList(p);renderEditGallery();const f=$('post-form');f.reset();for(const k of ['date','category','title','summary','title_en','summary_en','location','link'])f.elements[k].value=p[k]||'';f.elements.font_style.value=DCM_NEWS.fontStyle(p.font_style);$('compose-heading').textContent='Edit post';$('current-photo').textContent=editingGallery.length?'Remove or add photos below. Changes apply only when saved.':'';showPanel('composePanel');f.scrollIntoView({behavior:'smooth'})};box.append(edit);if(p.published){const hide=make('button','Unpublish');hide.type='button';hide.onclick=async()=>{if(!confirm('Hide this public post? Existing public image URLs may still be accessible.'))return;hide.disabled=true;try{await authorize();const changed=await backend.unpublish(token(),p.id);if(!Array.isArray(changed)||changed.length!==1)throw Error('Post was not changed.');await reload();status('Post unpublished.')}catch(e){status(e.message)}finally{hide.disabled=false}};box.append(hide)}target.append(box)}
}
function loadAnalytics(){if(!session||!window.DCM_ANALYTICS)return;try{window.DCM_ANALYTICS.load(c,token(),Number($('analyticsPeriod').value))}catch{window.DCM_ANALYTICS.clear()}}
$('analyticsRefresh')?.addEventListener('click',loadAnalytics);
$('analyticsPeriod')?.addEventListener('change',loadAnalytics);
function loadMonthly(){if(!session||!window.DCM_MONTHLY)return;try{window.DCM_MONTHLY.load(c,token())}catch{window.DCM_MONTHLY.clear()}}
function loadNotifications(){if(!session||!window.DCM_MONTHLY)return;try{window.DCM_MONTHLY.notifications(c,token())}catch{window.DCM_MONTHLY.clear()}}
$('reportRefresh')?.addEventListener('click',loadMonthly);
$('reportMonth')?.addEventListener('change',loadMonthly);
$('notificationsRefresh')?.addEventListener('click',loadNotifications);
function loadOfficePanel(panel){if(!session||!window.DCM_OFFICE)return;try{window.DCM_OFFICE.open(panel,c,token,async (verified,oldToken)=>{if(!session||session.access!==oldToken)throw Error('Session changed');if(!verified?.access_token||!Number.isFinite(verified.expires_in)||verified.expires_in<=0)throw Error('Invalid MFA session');session={access:verified.access_token,email:session.email,expires:Date.now()+verified.expires_in*1000};await authorize();})}catch{window.DCM_OFFICE.clear()}}

$('reportPdf')?.addEventListener('click',()=>{try{token();window.DCM_MONTHLY?.print()}catch{}});
$('reportExcel')?.addEventListener('click',()=>{try{token();window.DCM_MONTHLY?.exportExcel()}catch{}});
setInterval(()=>{if(session&&document.visibilityState==='visible')loadNotifications()},60000);
async function reload(){await authorize();entries=await backend.adminFeed(token());if(!Array.isArray(entries))throw Error('Invalid post list.');$('dashboardUpdated').textContent='Last refreshed: '+new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kuala_Lumpur',dateStyle:'medium',timeStyle:'short'}).format(new Date())+' MYT';render()}
$('login-form').onsubmit=e=>{e.preventDefault();busy(e.target,async()=>{const f=e.target.elements;const email=f.email.value.trim(),password=f.password.value;f.password.value='';const s=await backend.login(email,password);installSession(s);await authorize();$('login').hidden=true;$('workspace').hidden=false;window.DCM_MONTHLY?.initMonth();showPanel(new URLSearchParams(location.search).get('report')==='previous'?'monthlyPanel':'dashboardOverview');loadNotifications();$('logout').hidden=false;$('account-email').textContent='Signed in: '+session.email;newPost();resetLetter(true);await reload();status('Signed in. You can publish approved public news.');})};
$('logout').onclick=async()=>{const t=session?.access;showSignedOut('Signed out.');if(t)try{await backend.logout(t)}catch{}};
for(const [value,labels] of Object.entries(DCM_NEWS.CATEGORY_LABELS)){const o=make('option',labels[1]+' / '+labels[0]);o.value=value;$('postCategory').append(o)}
$('postVisibility').onchange=render;$('postCategory').onchange=render;$('postOrder').onchange=render;$('postSearch').oninput=render;$('new-post').onclick=newPost;$('reload-posts').onclick=()=>reload().catch(e=>status(e.message));$('overviewRefresh').onclick=()=>reload().catch(e=>status(e.message));
$('previewPost').onclick=()=>{if(!session)return;const f=$('post-form').elements,root=$('previewContent');root.className='font-'+DCM_NEWS.fontStyle(f.font_style.value);root.replaceChildren(make('p',(DCM_NEWS.CATEGORY_LABELS[f.category.value]||['','Other'])[1]+' · '+f.date.value),make('h3',f.title.value.trim()||'Untitled post'),make('p',f.summary.value.trim()||'No content entered.'));if(f.title_en.value||f.summary_en.value)root.append(make('h3',f.title_en.value),make('p',f.summary_en.value));if(f.image.files.length||editingGallery.length)root.append(make('p',String(f.image.files.length+editingGallery.length)+' photo(s) selected for publication.'));$('postPreview').showModal()};
$('closePostPreview').onclick=()=>$('postPreview').close();$('previewBack').onclick=()=>$('postPreview').close();$('postPreview').addEventListener('close',()=>$('previewContent').replaceChildren());
$('post-form').onsubmit=e=>{e.preventDefault();busy(e.target,async()=>{await authorize();const f=e.target.elements;const raw=Object.fromEntries(new FormData(e.target));raw.approved=f.approved.checked;const data=DCM_NEWS.payload(raw);const files=Array.from(f.image.files);if(editingGallery.length+files.length>30)throw Error('Maximum 30 photos per post. Remove a photo before adding more.');if(!confirm('Publish this approved post publicly?'))return;const uploaded=[];try{for(const file of files){const clean=await publicPhoto(file);const path='approved/'+crypto.randomUUID()+'.jpg';await backend.upload(token(),path,clean);uploaded.push(path)}data.gallery_paths=[...editingGallery,...uploaded];data.image_path='';const saved=await backend.save(token(),data,editing?.id);if(!Array.isArray(saved)||saved.length!==1)throw Error('Publish was not confirmed.');newPost();await reload();showPanel('managePanel');status('Post published. Open the public website to view it.')}catch(err){if(uploaded.length)status('Publish not confirmed. Refresh posts before retrying; uploaded public photos may remain.');else throw err}})};
$('account-form').onsubmit=e=>{e.preventDefault();busy(e.target,async()=>{await authorize();const f=e.target.elements;const current=f.current.value,newEmail=f.email.value.trim(),newPassword=f.password.value,confirmPassword=f.confirm.value;f.current.value='';f.password.value='';f.confirm.value='';if(!newEmail&&!newPassword)throw Error('Enter a new email or password.');if(newPassword&&(newPassword.length<12||newPassword!==confirmPassword))throw Error('New passwords must match and have at least 12 characters.');const fresh=await backend.login(session.email,current);installSession(fresh);await authorize();const data={};if(newEmail)data.email=newEmail;if(newPassword)data.password=newPassword;await backend.accountUpdate(token(),data);const t=session.access;showSignedOut(newEmail?'Account update requested. Confirm the email change in your inbox; sign in again.':'Password changed. Sign in again with your new password.');try{await backend.logout(t)}catch{}})};

// Local-only letter editor. No document values are sent to the backend or persisted.
const letterForm=$('letter-form'),letterPreview=$('letterPreview'),letterPrintRoot=$('letterPrintRoot'),letterPrintButton=$('letterPrintButton');
function letterValue(name){return letterForm.elements[name].value.trim()}
function letterValid(){return Boolean(letterValue('letterTitle')&&letterValue('letterBody'))}
function makeLetter(preview=false){const doc=$('letterTemplate').content.firstElementChild.cloneNode(true);const get=key=>doc.querySelector('[data-letter="'+key+'"]');const fill=(key,value,hideEmpty=false)=>{const n=get(key);n.textContent=value;if(hideEmpty)n.hidden=!value;return n};const choice=(name,allowed,fallback)=>allowed.includes(letterValue(name))?letterValue(name):fallback;const font=choice('letterFont',['pyidaungsu','myanmar-sans','myanmar-serif','system','office-serif','office-sans'],'pyidaungsu');const size=choice('letterSize',['small','normal','large','extra','xlarge'],'large');const colors=['black','green','navy','purple','burgundy','slate','brown'];doc.className='letter-paper font-'+font+' letter-size-'+size+' letter-body-'+choice('letterBodyColor',colors,'black')+' letter-title-'+choice('letterTitleColor',colors,'black')+' letter-header-'+choice('letterHeaderColor',['purple','green','navy','black'],'purple')+' letter-align-'+choice('letterAlign',['left','justify','center'],'left')+' letter-title-align-'+choice('letterTitleAlign',['left','center'],'left')+' letter-spacing-'+choice('letterSpacing',['compact','comfortable','wide'],'comfortable');
 doc.querySelector('.letter-watermark').hidden=!letterForm.elements.letterMark.checked;fill('name',letterValue('letterName'));fill('title',letterValue('letterTitle')||(preview?'စာခေါင်းစဉ် / Document title':''));const ref=letterValue('letterRef'),date=letterValue('letterDate'),to=letterValue('letterTo'),signer=letterValue('letterSigner'),role=letterValue('letterRole');fill('ref',ref?'Ref: '+ref:'',true);fill('date',date?'Date: '+date:'',true);get('meta').hidden=!ref&&!date;fill('to',to?'To: '+to:'',true);fill('signer',signer,true);fill('role',role,true);get('signoff').hidden=!signer&&!role;
 const body=get('body');const bodyText=letterValue('letterBody');if(bodyText){for(const paragraph of bodyText.split(/\n\s*\n/)){const p=document.createElement('p');p.textContent=paragraph;body.append(p)}}else if(preview){const p=document.createElement('p');p.className='letter-placeholder';p.textContent='စာသားရေးလိုက်သည်နှင့် ဤနေရာတွင် ပေါ်လာမည်။';body.append(p)}return doc}
function renderLetter(){letterPreview.replaceChildren(makeLetter(true));letterPrintButton.disabled=!letterValid()}
function clearLetterPrint(){document.body.classList.remove('letter-printing');letterPrintRoot.replaceChildren()}
function resetLetter(withDate=false){letterForm.reset();if(withDate)letterForm.elements.letterDate.value=malaysiaDate();letterPreview.replaceChildren();clearLetterPrint();$('letterFeedback').textContent='';letterPrintButton.disabled=true;if(withDate)renderLetter()}
function prepareLetterPrint(){if(!session||Date.now()>=session.expires||$('letterPanel').hidden||!letterValid())return false;letterPrintRoot.replaceChildren(makeLetter());document.body.classList.add('letter-printing');return true}
letterForm.addEventListener('input',renderLetter);letterForm.addEventListener('change',renderLetter);
$('letterReset').addEventListener('click',()=>{if((letterValue('letterTitle')||letterValue('letterBody'))&&!confirm('Clear this local letter draft?'))return;resetLetter(true)});
letterForm.addEventListener('submit',async e=>{e.preventDefault();if(!letterValid()||!session)return;letterPrintButton.disabled=true;try{token();if(document.fonts?.ready)await document.fonts.ready;if(!prepareLetterPrint())throw Error('Open Official letters and complete the title and body.');$('letterFeedback').textContent='Choose a printer or Save as PDF. Select A4, and turn off browser headers and footers.';window.print()}catch(e){clearLetterPrint();$('letterFeedback').textContent=e.message||'Print could not be opened.'}finally{letterPrintButton.disabled=!letterValid()}});
window.addEventListener('beforeprint',()=>{if(!$('letterPanel').hidden)prepareLetterPrint()});
window.addEventListener('afterprint',clearLetterPrint);

window.addEventListener('pagehide',()=>showSignedOut('Sign in again.'));
showSignedOut(backend?'Sign in with your approved admin account.':'Backend setup pending. No login or public posting is enabled.');
