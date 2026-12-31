(function(){
'use strict';
// No cookies, identifiers, IP, referrer, URL parameters or member-page tracking.
if(location.origin!=='https://daicommunitymalaysia.com')return;
const opt=document.getElementById('analyticsOptOut');const forced=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';let off=forced;try{off=off||localStorage.getItem('dcm-analytics-optout')==='yes'}catch{}
if(opt){opt.checked=off;opt.disabled=forced;opt.addEventListener('change',()=>{off=opt.checked;try{localStorage.setItem('dcm-analytics-optout',off?'yes':'no')}catch{}})}
if(off)return;
const c=window.DCM_NEWS?.config(window.DCM_NEWS_CONFIG);if(!c)return;
const width=Math.min(window.screen.width||window.innerWidth,window.screen.height||window.innerHeight);
const device=width<600?'mobile':width<1000?'tablet':'desktop';
const allowed=new Set(['home','announcements','about','activities']);
const sent=new Set();
async function send(event,newVisit=false){
 if(off||!allowed.has(event)||sent.has(event))return;sent.add(event);
 try{await fetch(c.url+'/functions/v1/dcm-analytics',{method:'POST',headers:{apikey:c.key,'Content-Type':'application/json'},body:JSON.stringify({device,event,new_visit:newVisit}),credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',keepalive:true})}catch{}
}
let fresh=false;try{const day=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());const key='dcm-analytics-visit-day';fresh=sessionStorage.getItem(key)!==day;if(fresh)sessionStorage.setItem(key,day)}catch{}
function pageview(){send('home',fresh)}
if(document.visibilityState==='visible')pageview();else document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')pageview()});
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="#"]');if(!a)return;const map={'#importantAnnouncements':'announcements','#about':'about','#activities':'activities'};const event=map[a.getAttribute('href')];if(event)send(event)});
})();
