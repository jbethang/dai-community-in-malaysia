'use strict';
const config=DCM_NEWS.config(window.DCM_NEWS_CONFIG),auth=config&&DCM_NEWS.api(config),api=config&&DCM_MEMBER.api(config);
const signin=document.getElementById('signin'),form=document.getElementById('review-login'),inbox=document.getElementById('inbox'),list=document.getElementById('requests'),detail=document.getElementById('detail'),feedback=document.getElementById('feedback'),signout=document.getElementById('signout');
let token=null,photoURL=null,generation=0;
const node=(tag,text)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;return el};
function clearDetail(){if(photoURL){URL.revokeObjectURL(photoURL);photoURL=null}detail.replaceChildren();detail.hidden=true}
function lock(){generation++;token=null;clearDetail();list.replaceChildren();inbox.hidden=true;signin.hidden=false;signout.hidden=true;form.reset()}
function err(){lock();feedback.textContent='Access unavailable. Sign in again with an authorized reviewer account.'}
async function refresh(){
 const t=token,g=++generation;clearDetail();list.replaceChildren();
 try{
 if(!t||await api.canReview(t)!==true)throw Error();
 const rows=await api.inbox(t);if(t!==token||g!==generation)return;
 if(!Array.isArray(rows))throw Error();
 for(const r of rows){const card=node('article');card.className='member-card';card.append(node('h3',r.full_name),node('p',r.kind+' · '+r.status+' · '+new Date(r.created_at).toLocaleString()));const button=node('button','Open private request');button.type='button';button.addEventListener('click',()=>openRequest(r.id));card.append(button);list.append(card)}
 if(!rows.length)list.append(node('p','No requests received.'));
 }catch{if(g===generation)err()}
}
async function openRequest(id){
 const t=token,g=++generation;clearDetail();
 try{
 if(!t||await api.canReview(t)!==true)throw Error();const r=await api.detail(t,id);if(t!==token||g!==generation)return;if(!r||r.id!==id)throw Error();
 detail.append(node('h2','Private request'));const dl=node('dl');
 for(const [label,val] of [['Reference',r.id],['Request',r.kind],['Name',r.full_name],['Email',r.email],['Phone',r.phone],['Age',r.age],['Community card',r.community_card],['Message',r.message],['Status',r.status]]){dl.append(node('dt',label),node('dd',String(val??'—')))}detail.append(dl);
 if(typeof r.photo==='string'&&r.photo.length<=273068&&/^[A-Za-z0-9+/]+={0,2}$/.test(r.photo)){
 const bytes=Uint8Array.from(atob(r.photo),x=>x.charCodeAt(0));if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255){photoURL=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));const img=node('img');img.src=photoURL;img.alt='Private applicant photo';detail.append(img)}}
 const status=node('select');status.setAttribute('aria-label','Review status');for(const label of ['received','reviewing','contacted','closed']){const option=node('option',label);option.value=label;status.append(option)}status.value=r.status;const save=node('button','Save status');save.type='button';
 save.addEventListener('click',async()=>{try{if(token!==t||generation!==g)return;save.disabled=true;if(await api.status(t,id,status.value)!==true)throw Error();if(token!==t||generation!==g)return;feedback.textContent='Status saved.';await refresh()}catch{if(g===generation)err()}});
 const close=node('button','Close details');close.type='button';close.addEventListener('click',()=>{generation++;clearDetail()});detail.append(status,save,close);
 if(r.status==='closed'){const del=node('button','Delete closed request permanently');del.type='button';del.className='danger';del.addEventListener('click',async()=>{if(!confirm('Permanently remove this closed request and photo?'))return;try{if(token!==t||generation!==g)return;del.disabled=true;if(await api.remove(t,id)!==true)throw Error();if(token!==t||generation!==g)return;feedback.textContent='Closed request removed.';await refresh()}catch{if(g===generation)err()}});detail.append(del)}
 detail.hidden=false;detail.scrollIntoView({block:'start'});
 }catch{if(g===generation)err()}
}
form.addEventListener('submit',async e=>{
 e.preventDefault();const button=form.querySelector('button');if(button.disabled)return;button.disabled=true;try{
 const session=await auth.login(form.elements.email.value.trim(),form.elements.password.value);form.reset();
 if(!session?.access_token||await api.canReview(session.access_token)!==true)throw Error();
 token=session.access_token;signin.hidden=true;inbox.hidden=false;signout.hidden=false;feedback.textContent='Signed in to private requests.';await refresh();
 }catch{err()}finally{button.disabled=false;form.elements.password.value=''}
});
document.getElementById('refresh').addEventListener('click',refresh);
signout.addEventListener('click',()=>{const t=token;lock();feedback.textContent='Signed out.';if(t)auth.logout(t).catch(()=>{})});
window.addEventListener('pagehide',lock);
