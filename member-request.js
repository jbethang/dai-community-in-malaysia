'use strict';
const form=document.getElementById('request-form'),result=document.getElementById('result'),avail=document.getElementById('availability'),fields=form.elements,submit=form.querySelector('button[type=submit]');
const configuration=DCM_NEWS.config(window.DCM_NEWS_CONFIG),api=configuration?DCM_MEMBER.api(configuration):null;
function typeChange(){
 const card=fields.kind.value!=='contact',renewal=fields.kind.value==='renewal';
 document.getElementById('age-field').hidden=!card;fields.age.required=card;fields.age.disabled=!card;
 document.getElementById('photo-field').hidden=!card;fields.photo.required=card;fields.photo.disabled=!card;
 document.getElementById('card-field').hidden=!renewal;fields.card.required=renewal;fields.card.disabled=!renewal;
 fields.message.required=!card;if(!card){fields.age.value='';fields.photo.value=''}if(!renewal)fields.card.value='';
}
fields.kind.addEventListener('change',typeChange);if(new URLSearchParams(location.search).get('type')==='contact')fields.kind.value='contact';typeChange();
(async()=>{try{if(await api?.available()!==true)throw Error();document.getElementById('form-card').hidden=false;avail.textContent='လျှောက်လွှာတင်နိုင်ပါသည် / Applications open.'}catch{avail.textContent='လက်ရှိ လျှောက်လွှာတင်၍ မရသေးပါ။ / Requests are not available yet.'}})();
form.addEventListener('submit',async e=>{
 e.preventDefault();if(submit.disabled)return;submit.disabled=true;result.textContent='ပို့နေပါသည် / Submitting…';
 try{
 const kind=fields.kind.value,card=kind!=='contact',phone=fields.phone.value.trim();
 if(!/^[+0-9 ()-]{7,24}$/.test(phone)||phone.replace(/[^0-9]/g,'').length<7||phone.replace(/[^0-9]/g,'').length>15)throw Error();
 const image=card?await DCM_MEMBER.jpeg(fields.photo.files[0]):null;
 const receipt=await api.submit({p_kind:kind,p_name:fields.name.value.trim(),p_email:fields.email.value.trim(),p_phone:phone,p_age:card?Number(fields.age.value):null,p_card:kind==='renewal'?fields.card.value.trim():null,p_message:fields.message.value.trim(),p_photo:image,p_consent:fields.consent.checked});
 if(typeof receipt!=='string'||!/^[0-9a-f-]{36}$/i.test(receipt))throw Error();
 form.reset();typeChange();result.textContent='လက်ခံရရှိပါပြီ / Received. Reference: '+receipt+' — Save this reference. Admin will review your request.';
 }catch{result.textContent='ပို့၍မရပါ။ အချက်အလက်၊ ဓာတ်ပုံနှင့် အင်တာနက်ကို စစ်ပါ။ / Unable to submit. Check fields, image and connection; try later.'}
 finally{submit.disabled=false}
});
window.addEventListener('pagehide',()=>{form.reset();typeChange()});
