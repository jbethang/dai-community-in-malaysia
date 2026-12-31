'use strict';
const form=document.getElementById('request-form'),result=document.getElementById('result'),avail=document.getElementById('availability'),fields=form.elements,submit=form.querySelector('button[type=submit]');
const configuration=DCM_NEWS.config(window.DCM_NEWS_CONFIG),api=configuration?DCM_MEMBER.api(configuration):null;
const photoStatus=document.getElementById('photo-status'),preview=document.getElementById('photo-preview'),clearButton=document.getElementById('clear-photo');
let encodedPhoto=null,previewURL=null,photoGeneration=0,photoPending=false,turnstileToken='',widgetId=null;
function clearPhoto(){photoGeneration++;encodedPhoto=null;photoPending=false;fields.photo.value='';fields.camera.value='';if(previewURL){URL.revokeObjectURL(previewURL);previewURL=null}preview.removeAttribute('src');preview.hidden=true;clearButton.hidden=true;photoStatus.textContent='ဓာတ်ပုံတစ်ပုံ ရွေးရန်လိုပါသည် / Choose one photo.'}
function typeChange(){
 const card=fields.kind.value!=='contact',renewal=fields.kind.value==='renewal';
 document.getElementById('age-field').hidden=!card;fields.age.required=card;fields.age.disabled=!card;
 document.getElementById('photo-field').hidden=!card;fields.photo.disabled=!card;fields.camera.disabled=!card;
 document.getElementById('card-field').hidden=!renewal;fields.card.required=renewal;fields.card.disabled=!renewal;
 fields.message.required=!card;if(!card){fields.age.value='';clearPhoto()}if(!renewal)fields.card.value='';
}
async function selectPhoto(input,other){
 const file=input.files[0];if(!file)return;
 other.value='';const g=++photoGeneration;encodedPhoto=null;photoPending=true;result.textContent='';
 if(previewURL){URL.revokeObjectURL(previewURL);previewURL=null}preview.removeAttribute('src');preview.hidden=true;clearButton.hidden=false;
 photoStatus.textContent='ဓာတ်ပုံ စစ်ဆေးနေပါသည် / Preparing photo…';
 try{const image=await DCM_MEMBER.jpeg(file);if(g!==photoGeneration)return;encodedPhoto=image;const bytes=Uint8Array.from(atob(image),c=>c.charCodeAt(0));previewURL=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));preview.src=previewURL;preview.hidden=false;photoStatus.textContent='ဓာတ်ပုံ ရွေးပြီးပါပြီ ✓ / Photo selected and ready.'}
 catch(e){if(g===photoGeneration){input.value='';photoStatus.textContent='ဓာတ်ပုံ ရွေး၍မရပါ / '+String(e.message||'Choose another JPG, PNG or WebP photo.');clearButton.hidden=true}}
 finally{if(g===photoGeneration)photoPending=false}
}
fields.photo.addEventListener('change',()=>selectPhoto(fields.photo,fields.camera));fields.camera.addEventListener('change',()=>selectPhoto(fields.camera,fields.photo));clearButton.addEventListener('click',clearPhoto);
fields.kind.addEventListener('change',()=>{result.textContent='';typeChange()});if(new URLSearchParams(location.search).get('type')==='contact')fields.kind.value='contact';typeChange();
(async()=>{try{const sitekey=window.DCM_NEWS_CONFIG?.turnstileSiteKey;if(!sitekey||!window.turnstile||await api?.available()!==true)throw Error();const widget=document.createElement('div');submit.before(widget);widgetId=window.turnstile.render(widget,{sitekey,action:'member_intake',callback:t=>{turnstileToken=t},'expired-callback':()=>{turnstileToken=''},'error-callback':()=>{turnstileToken=''}});document.getElementById('form-card').hidden=false;avail.textContent='လျှောက်လွှာတင်နိုင်ပါသည် / Applications open.'}catch{avail.textContent='လက်ရှိ လျှောက်လွှာတင်၍ မရသေးပါ။ / Requests are not available yet.'}})();
form.addEventListener('submit',async e=>{
 e.preventDefault();if(submit.disabled)return;
 if(!turnstileToken){result.textContent='Please complete the security verification.';return}
 const kind=fields.kind.value,card=kind!=='contact';
 if(card&&!encodedPhoto){result.textContent=photoPending?'ဓာတ်ပုံ စစ်ဆေးပြီးမှ ပို့ပါ / Wait until the photo is ready.':'ဓာတ်ပုံတစ်ပုံ ရွေးပါ / Choose or take a photo before submitting.';return}
 submit.disabled=true;result.textContent='ပို့နေပါသည် / Submitting…';
 try{
 const phone=fields.phone.value.trim();
 if(!/^[+0-9 ()-]{7,24}$/.test(phone)||phone.replace(/[^0-9]/g,'').length<7||phone.replace(/[^0-9]/g,'').length>15)throw Error();
 const receipt=await api.submit({p_kind:kind,p_name:fields.name.value.trim(),p_email:fields.email.value.trim(),p_phone:phone,p_age:card?Number(fields.age.value):null,p_card:kind==='renewal'?fields.card.value.trim():null,p_message:fields.message.value.trim(),p_photo:card?encodedPhoto:null,p_consent:fields.consent.checked},turnstileToken);
 if(typeof receipt!=='string'||!/^[0-9a-f-]{36}$/i.test(receipt))throw Error();
 form.reset();clearPhoto();typeChange();result.textContent='လက်ခံရရှိပါပြီ / Received. Reference: '+receipt+' — Save this reference. Admin will review your request. The form and photo have been cleared for privacy.';
 }catch{result.textContent='ပို့၍မရပါ။ အချက်အလက်၊ ဓာတ်ပုံနှင့် အင်တာနက်ကို စစ်ပါ။ / Unable to submit. Check fields, image and connection; try later.'}
 finally{turnstileToken='';if(widgetId!==null)window.turnstile.reset(widgetId);submit.disabled=false}
});
window.addEventListener('pagehide',()=>{form.reset();clearPhoto();typeChange()});
