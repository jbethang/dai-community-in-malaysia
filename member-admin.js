'use strict';
const config=DCM_NEWS.config(window.DCM_NEWS_CONFIG),auth=config&&DCM_NEWS.api(config),api=config&&DCM_MEMBER.api(config);
const signin=document.getElementById('signin'),form=document.getElementById('review-login'),inbox=document.getElementById('inbox'),list=document.getElementById('requests'),detail=document.getElementById('detail'),feedback=document.getElementById('feedback'),signout=document.getElementById('signout');
let token=null,photoURL=null,generation=0,records=[];
const handoffNonce=new URLSearchParams(location.search).get('dcm_handoff');
const embedded=window.parent!==window;
const validHandoff=embedded&&/^[0-9a-f-]{36}$/i.test(handoffNonce||'');
let handoffAccepted=false;
function tellParent(type){if(validHandoff)window.parent.postMessage({type,nonce:handoffNonce},location.origin)}
const IDLE_LIMIT=10*60*1000;
let idleTimer=null,lastActivity=0,sessionDeadline=0;
function stopIdle(){if(idleTimer!==null)clearTimeout(idleTimer);idleTimer=null;lastActivity=0;sessionDeadline=0}
function timeoutLock(){const t=token;lock();feedback.textContent='Session locked. Sign in again.';if(t){if(embedded)tellParent('DCM_INBOX_LOCK');else auth.logout(t).catch(()=>{})}}
function scheduleIdle(){
 if(!token)return;const now=Date.now();
 if(now-lastActivity>=IDLE_LIMIT||now>=sessionDeadline){timeoutLock();return}
 if(idleTimer!==null)clearTimeout(idleTimer);
 idleTimer=setTimeout(timeoutLock,Math.min(IDLE_LIMIT-(now-lastActivity),sessionDeadline-now));
}
function startIdle(expiresIn){stopIdle();lastActivity=Date.now();sessionDeadline=lastActivity+(Number.isFinite(expiresIn)&&expiresIn>0?expiresIn*1000:IDLE_LIMIT);scheduleIdle()}
function activity(){if(!token)return;const now=Date.now();if(now-lastActivity>=IDLE_LIMIT||now>=sessionDeadline){timeoutLock();return}lastActivity=now;scheduleIdle()}
for(const e of ['pointerdown','keydown','touchstart','scroll'])window.addEventListener(e,activity,{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)scheduleIdle()});

const shortcuts=[...document.querySelectorAll('[data-inbox-kind]')],memberUpdated=document.getElementById('memberUpdated');
const kindFilter=document.getElementById('kind-filter'),statusFilter=document.getElementById('status-filter'),searchInput=document.getElementById('inbox-search'),dateFilter=document.getElementById('inbox-date'),orderFilter=document.getElementById('inbox-order'),stats=document.getElementById('inbox-stats');
const kindLabels={new:'New card / ကတ်အသစ်',renewal:'Renewal / သက်တမ်းတိုး',contact:'Message / ဆက်သွယ်စာ'};
const statusLabels={received:'received / အသစ်ရောက်',reviewing:'reviewing / စစ်ဆေးဆဲ',contacted:'contacted / ဆက်သွယ်ပြီး',closed:'closed / ပိတ်ပြီး'};
function malaysiaDay(value){const d=new Date(value);if(!Number.isFinite(d.getTime()))return '';const v=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d).map(p=>[p.type,p.value]));return v.year+'-'+v.month+'-'+v.day}
function malaysiaTime(value){const d=new Date(value);return Number.isFinite(d.getTime())?new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kuala_Lumpur',dateStyle:'medium',timeStyle:'medium'}).format(d)+' MYT (UTC+8)':'—'}
const node=(tag,text)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;return el};
function clearDetail(){if(photoURL){URL.revokeObjectURL(photoURL);photoURL=null}detail.replaceChildren();detail.hidden=true}
function lock(){stopIdle();generation++;token=null;records=[];stats.replaceChildren();memberUpdated.textContent='';kindFilter.value='all';statusFilter.value='all';searchInput.value='';dateFilter.value='';orderFilter.value='newest';clearDetail();list.replaceChildren();inbox.hidden=true;signin.hidden=embedded;signout.hidden=true;form.reset()}
function err(){lock();feedback.textContent=embedded?'Private Inbox unavailable for this session. Your account must have Reviewer permission. Return to the Dashboard.':'Access unavailable. Sign in again with an authorized reviewer account.'}
function renderInbox(){
 if(!token)return;for(const button of shortcuts){const selected=button.dataset.inboxKind===kindFilter.value&&button.dataset.inboxStatus===statusFilter.value;button.setAttribute('aria-pressed',String(selected))}list.replaceChildren();stats.replaceChildren();
 for(const item of [['All requests',records.length],...['received','reviewing','contacted','closed'].map(k=>[statusLabels[k],records.filter(r=>r.status===k).length])]){const card=node('div');card.className='inbox-stat';card.append(node('strong',String(item[1])),node('small',item[0]));stats.append(card)}
 const query=searchInput.value.trim().toLowerCase(),rows=records.filter(r=>(kindFilter.value==='all'||r.kind===kindFilter.value)&&(statusFilter.value==='all'||r.status===statusFilter.value)&&(!dateFilter.value||malaysiaDay(r.created_at)===dateFilter.value)&&(!query||String(r.full_name).toLowerCase().includes(query)||String(r.id).toLowerCase().includes(query))).sort((a,b)=>orderFilter.value==='oldest'?new Date(a.created_at)-new Date(b.created_at):new Date(b.created_at)-new Date(a.created_at));
 for(const r of rows){const card=node('article');card.className='member-card';const badge=node('span',statusLabels[r.status]||r.status);badge.className='inbox-badge '+(r.status==='received'?'received':'');card.append(node('h3',r.full_name),badge,node('p',kindLabels[r.kind]||r.kind),node('p',malaysiaTime(r.created_at)));const button=node('button','Open private request');button.type='button';button.addEventListener('click',()=>openRequest(r.id));card.append(button);list.append(card)}
 if(!rows.length)list.append(node('p',records.length?'No matching requests.':'No requests received.'));
}
async function refresh(){
 const t=token,g=++generation;clearDetail();records=[];list.replaceChildren();stats.replaceChildren();memberUpdated.textContent='Refreshing requests…';
 try{
 if(!t||await api.canReview(t)!==true)throw Error();
 const rows=await api.inbox(t);if(t!==token||g!==generation)return;
 if(!Array.isArray(rows))throw Error();
 records=rows;memberUpdated.textContent='Last refreshed: '+malaysiaTime(new Date());renderInbox();
 }catch{if(g===generation)err()}
}
for(const button of shortcuts)button.addEventListener('click',()=>{if(!token)return;kindFilter.value=button.dataset.inboxKind;statusFilter.value=button.dataset.inboxStatus;searchInput.value='';dateFilter.value='';orderFilter.value='newest';renderInbox();document.getElementById('requestListPanel').scrollIntoView({block:'start'})});
kindFilter.addEventListener('change',renderInbox);statusFilter.addEventListener('change',renderInbox);searchInput.addEventListener('input',renderInbox);dateFilter.addEventListener('change',renderInbox);orderFilter.addEventListener('change',renderInbox);
async function openRequest(id){
 const t=token,g=++generation;clearDetail();
 try{
 if(!t||await api.canReview(t)!==true)throw Error();const r=await api.detail(t,id);if(t!==token||g!==generation)return;if(!r||r.id!==id)throw Error();
 detail.append(node('h2','Private request'));const dl=node('dl');
 for(const [label,val] of [['Reference',r.id],['Request',kindLabels[r.kind]||r.kind],['Received date and time',malaysiaTime(r.created_at)],['Name',r.full_name],['Email',r.email],['Phone',r.phone],['Age',r.age],['Community card',r.community_card],['Message',r.message],['Status',statusLabels[r.status]||r.status]]){dl.append(node('dt',label),node('dd',String(val??'—')))}detail.append(dl);
 if(typeof r.photo==='string'&&r.photo.length<=273068&&/^[A-Za-z0-9+/]+={0,2}$/.test(r.photo)){
 const bytes=Uint8Array.from(atob(r.photo),x=>x.charCodeAt(0));if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255){photoURL=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));const img=node('img');img.src=photoURL;img.alt='Private applicant photo';detail.append(img)}}
 const status=node('select');status.setAttribute('aria-label','Review status');for(const label of ['received','reviewing','contacted','closed']){const option=node('option',statusLabels[label]);option.value=label;status.append(option)}status.value=r.status;const save=node('button','Save status');save.type='button';
 save.addEventListener('click',async()=>{try{if(token!==t||generation!==g)return;save.disabled=true;if(await api.status(t,id,status.value)!==true)throw Error();if(token!==t||generation!==g)return;feedback.textContent='Status saved.';await refresh()}catch{if(g===generation)err()}});
 const close=node('button','Close details');close.type='button';close.addEventListener('click',()=>{generation++;clearDetail()});detail.append(status,save,close);if(r.status==='received'){const mark=node('button','Mark as reviewing / စစ်ဆေးဆဲ');mark.type='button';mark.addEventListener('click',()=>{status.value='reviewing';save.click()});detail.append(mark)}
 if(r.status==='closed'){const del=node('button','Delete closed request permanently');del.type='button';del.className='danger';del.addEventListener('click',async()=>{if(!confirm('Permanently remove this closed request and photo?'))return;try{if(token!==t||generation!==g)return;del.disabled=true;if(await api.remove(t,id)!==true)throw Error();if(token!==t||generation!==g)return;feedback.textContent='Closed request removed.';await refresh()}catch{if(g===generation)err()}});detail.append(del)}
 detail.hidden=false;detail.scrollIntoView({block:'start'});
 }catch{if(g===generation)err()}
}
form.addEventListener('submit',async e=>{
 e.preventDefault();const button=form.querySelector('button[type=submit]');if(button.disabled)return;button.disabled=true;try{
 const session=await auth.login(form.elements.email.value.trim(),form.elements.password.value);form.reset();
 if(!session?.access_token||await api.canReview(session.access_token)!==true)throw Error();
 token=session.access_token;startIdle(session.expires_in);signin.hidden=true;inbox.hidden=false;signout.hidden=false;feedback.textContent='Signed in to private requests.';await refresh();
 }catch{err()}finally{button.disabled=false;form.elements.password.value=''}
});
document.getElementById('refresh').addEventListener('click',refresh);
signout.addEventListener('click',()=>{const t=token;lock();feedback.textContent='Signed out.';if(t){if(embedded)tellParent('DCM_INBOX_LOCK');else auth.logout(t).catch(()=>{})}});
window.addEventListener('pagehide',()=>{if(embedded)lock();else if(token)timeoutLock();else lock()});
if(embedded){
 lock();feedback.textContent=validHandoff?'Checking your current admin session…':'Open Private Inbox from the Admin Dashboard or directly in your browser.';
 document.querySelectorAll('a[href="news-admin.html"],header a.brand').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();tellParent('DCM_INBOX_CLOSE')}));
 window.addEventListener('message',async e=>{
  const d=e.data;
  if(!validHandoff||handoffAccepted||e.origin!==location.origin||e.source!==window.parent||!d||d.type!=='DCM_INBOX_SESSION'||d.nonce!==handoffNonce)return;
  handoffAccepted=true;
  if(typeof d.access!=='string'||!d.access||!Number.isFinite(d.expiresAt)||d.expiresAt<=Date.now()){err();return}
  const checkGeneration=generation;
  try{
   if(await api.canReview(d.access)!==true)throw Error('Reviewer permission required');
   if(generation!==checkGeneration)return;
   const remaining=Math.floor((d.expiresAt-Date.now())/1000);if(remaining<=0)throw Error('Session expired');
   token=d.access;startIdle(remaining);signin.hidden=true;inbox.hidden=false;signout.hidden=false;feedback.textContent='Signed in with your current authorised session.';await refresh();
  }catch{if(generation===checkGeneration)err()}
 });
 tellParent('DCM_INBOX_READY');
 setTimeout(()=>{if(!handoffAccepted)feedback.textContent='No current admin session received. Return to Dashboard and try again.'},12000);
}

if(!embedded)signin.hidden=false;
