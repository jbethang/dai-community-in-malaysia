'use strict';
const pairs=[
 ['လာမည့်ရက်စွဲပါ လှုပ်ရှားမှုသတင်းများ','Future-dated activity posts'],
 ['ကတ်အသစ် လျှောက်ရန်','Apply for a new card'],['အသင်းဝင်ကတ်အသစ် လျှောက်လွှာ','New membership card application'],['ကတ် သက်တမ်းတိုးရန်','Renew your card'],['ယခင်ကတ်အမှတ်ဖြင့် သက်တမ်းတိုးရန်','Renew using your existing card number'],['ရုံးသို့ စာပို့ရန်','Message the office'],['ရုံးနှင့် သီးသန့် ဆက်သွယ်ရန်','Contact the office privately'],

 ['ရုံးဝန်ဆောင်မှု','Office services'],
 ['နှလုံးသား','Hearts'],['အတွေးအမြင်','Heads'],['လက်များ','Hands'],['အတူတကွ','Together'],
 ['သတင်းများ ကြည့်ရန်','Browse news'],['မြန်မာ · English','Myanmar · English'],['သီးသန့် လျှောက်လွှာ','Private requests'],['ရုံး၏ ထုတ်ပြန်ချက်များ','Official updates'],['အသင်းဝင်များ','Members'],['အတူတကွ ဆက်သွယ်ကူညီခြင်း','Connected as a community'],['အသင်းဝင်များအတွက် ရုံးဝန်ဆောင်မှုနှင့် အသုံးဝင်သော အချက်အလက်များ တစ်နေရာတည်းတွင်။','Office services and useful information for community members in one place.'],['အရင်းအမြစ်များနှင့် တရားဝင် Link များ','Resources and official links'],['အသင်းဝင်ကတ်နှင့် ဆက်သွယ်ရန်','Community card and contact requests'],['ရုံးဖုန်း၊ အီးမေးလ်နှင့် ရုံးချိန်','Office phone, email and hours'],

 ['လျှောက်ထားပုံ အဆင့်ဆင့်','How to apply'],['ကတ်အသစ်၊ သက်တမ်းတိုး သို့မဟုတ် ဆက်သွယ်ရန်ကို ရွေးပါ။','Choose a new card, renewal or contact request.'],['လိုအပ်သော အချက်အလက်နှင့် ဓာတ်ပုံကို ဖြည့်ပြီး လုံခြုံစွာ ပေးပို့ပါ။','Fill in the required information and photo and submit privately.'],['ရရှိလာသော Reference နံပါတ်ကို သိမ်းထားပါ။ ရုံးမှ စစ်ဆေးပြီး ဆက်သွယ်ပါမည်။','Save the reference number. The office will review and contact you.'],['မကြာခဏ မေးလေ့ရှိသော မေးခွန်းများ','Frequently asked questions'],['အသင်းဝင်ကတ်သည် UNHCR ကတ် ဖြစ်ပါသလား။','Is the community card a UNHCR card?'],['မဟုတ်ပါ။ Dai Community ၏ အသင်းဝင်ကတ်သာ ဖြစ်ပါသည်။','No. It is a Dai Community membership card only.'],['အသက် ၁၈ နှစ်အောက် ဖြစ်ပါက မည်သို့လုပ်ရမည်နည်း။','What if the applicant is under 18?'],['အရွယ်ရောက်ပြီးသော အုပ်ထိန်းသူက Admin ဆီ ဦးစွာ ဆက်သွယ်ပါ။ ကလေး၏ ကိုယ်ရေးအချက်အလက်နှင့် ဓာတ်ပုံကို မပို့ပါနှင့်။','An adult guardian should contact admin first without sending the child’s details or photo.'],['လျှောက်လွှာပေးပို့ပြီးနောက် ဘာလုပ်ရမည်နည်း။','What happens after submitting?'],['Reference နံပါတ်ကို သိမ်းထားပါ။ လျှောက်လွှာ ပေးပို့ခြင်းသည် ကတ်ထုတ်ပေးရန် အတည်ပြုချက် မဟုတ်ပါ။','Save the reference number. Submitting does not guarantee approval.'],

 ['All rights reserved.','All rights reserved.'],
 ['အမှုဆောင်အတွင်းရေးမှူး','Executive Secretary'],['အမှုဆောင်ဥက္ကဋ္ဌ','Executive Chairwoman'],['ရုံးချိန်','Office hours'],['တနင်္လာနေ့မှ စနေနေ့ (နံနက် ၁၀ နာရီမှ ညနေ ၅ နာရီ)','Monday to Saturday (10:00 AM – 5:00 PM)'],['ရုံးချိန်ပြင်ပတွင် မေးမြန်းလိုသည်များကို စာတိုပေးပို့နိုင်ပါသည်။','Outside office hours, you may send a message for inquiries.'],

 ['ရုံးသို့ ဆက်သွယ်ရန်','Contact us'],['ရုံးလိပ်စာနှင့် တရားဝင်ဆက်သွယ်ရေး လမ်းကြောင်းများ။','Office address and official contact channels.'],['ရုံးလိပ်စာ','Office address'],['ရုံးဖုန်း','Office phone'],['ရုံးအီးမေးလ်','Office email'],['တရားဝင် Facebook Page','Official Facebook Page'],['Facebook Page သို့ သွားရန်','Visit Facebook Page'],['ကိုယ်ရေးအချက်အလက်နှင့် လျှောက်လွှာများကို အများပြည်သူထံ မမျှဝေဘဲ သီးသန့်လျှောက်လွှာစနစ်ကို အသုံးပြုပါ။','For private information and applications, use the private request form instead of sharing them publicly.'],

 ['မီနူး','Menu'],['ပင်မစာမျက်နှာ','Home'],['ကျွန်ုပ်တို့အကြောင်း','Who we are'],['ကျွန်ုပ်တို့၏ လုပ်ငန်းများ','What we do'],['ရုံး၏ အရေးကြီးထုတ်ပြန်ချက်များ','Official & important statements'],['အသင်းဝင် ဝန်ဆောင်မှုများ','Community services'],['အရင်းအမြစ်များ','Resources'],['Admin သို့ သီးသန့်ဆက်သွယ်ရန်','Contact admin privately'],['Website ဆက်တင်များ','Website settings'],

 ['ကတ်လျှောက်ရန်','Card requests'],['အသင်းဝင်ကတ် လျှောက်လွှာ','Community card requests'],['ကတ်အသစ် လျှောက်ရန်၊ သက်တမ်းတိုးရန် သို့မဟုတ် Admin ဆီ သီးသန့် ဆက်သွယ်ရန်။','Apply for a new card, renew a card, or contact the admin privately.'],['သီးသန့် လျှောက်ထားရန်','Apply privately'],
 ['ဤ public website တွင် အဖွဲ့ဝင်စာရင်း၊ ကိုယ်ရေးအချက်အလက်နှင့် ရုံးတွင်းမှတ်တမ်းများကို မဖော်ပြပါ။ သီးသန့်ကတ်လျှောက်လွှာကို ခွင့်ပြုထားသော တာဝန်ခံများသာ ကြည့်ရှုနိုင်ပါသည်။','Member lists, personal information and office records are never displayed publicly here. Only authorised reviewers may access private card applications.'],
 ['Public information · Private application inbox · No affiliation with listed service providers is implied.','Public information · Private application inbox · No affiliation with listed service providers is implied.'],

 ['အဖွဲ့အကြောင်း','About'],['လှုပ်ရှားမှုများ','Activities'],['အကူအညီ','Help'],['လုံခြုံရေး','Privacy'],
 ['အတူတကွ ခွန်အားဖြစ်စေမယ့်','Building strength'],['လူမှုအသိုင်းအဝိုင်း','Community'],
 ['Dai Community in Malaysia ၏ အများပြည်သူအတွက် သီးသန့်အချက်အလက်နှင့် အကူအညီရယူနိုင်မည့် လမ်းညွှန်စာမျက်နှာ။','Public information and trusted assistance resources for the Dai community in Malaysia.'],
 ['အကူအညီ လမ်းညွှန်ကြည့်ရန်','Find assistance'],['အဖွဲ့အကြောင်း ဖတ်ရန်','About our community'],
 ['အဖွဲ့အစည်းအကြောင်း','About the community'],
 ['လူမှုအသိုင်းအဝိုင်းအချက်အလက်နှင့် အများသုံးလမ်းညွှန်','Community information and public resources'],
 ['မလေးရှားရှိ Dai အသိုင်းအဝိုင်းအတွက် အချင်းချင်း ဆက်သွယ်ကူညီနိုင်ရန်နှင့် အကျိုးရှိသော သတင်းအချက်အလက်များ သိရှိနိုင်ရန် ရည်ရွယ်ထားပါသည်။','This site aims to help Dai community members in Malaysia connect, support one another and access useful information.'],
 ['အသင်းဝင်ကတ်','Community membership card'],['အသင်းဝင်မှတ်ပုံတင်ခြင်းနှင့် ကတ်ထုတ်ခြင်းများကို ခွင့်ပြုထားသော ရုံးတာဝန်ရှိသူများကသာ စီမံနိုင်သည်။ အဖွဲ့ဝင်ကတ်သည် အစိုးရ သို့မဟုတ် UNHCR မှတ်ပုံတင်စာရွက်စာတမ်း မဟုတ်ပါ။','Membership registration and cards are managed by authorised office personnel only. A community membership card is not a government or UNHCR identity document.'],
 ['ရုံးသုံးစနစ်','Private office workspace'],['အသင်းဝင်၊ ကျေးရွာ၊ ခေါင်းဆောင်နှင့် အကူအညီတောင်းခံသူ အချက်အလက်များကို အများပြည်သူထံ မဖော်ပြပါ။ ခွင့်ပြုချက်ရထားသည့် ရုံးတာဝန်ရှိသူများအတွက် သီးခြားစနစ် အသုံးပြုရမည်။','Member, village, leadership and assistance records are not public. Authorised officials use a separate private office system.'],
 ['လူမှုအသိုင်းအဝိုင်း လှုပ်ရှားမှုများ','Community activities'],['အဖွဲ့၏ အများပြည်သူသိရှိရန် အတည်ပြုထားသော လှုပ်ရှားမှုများနှင့် အစီအစဉ်သတင်းများ။','Approved public announcements and community activity updates.'],
 ['လှုပ်ရှားမှုအမျိုးအစား','Activity category'],['အားလုံး · All','All categories'],['လူမှုရေး','Community'],['ပညာရေး','Education'],['အသိုင်းအဝိုင်းကူညီမှု','Outreach'],['အစည်းအဝေး','Meeting'],['အခမ်းအနား','Celebration'],['အခြား','Other'],
 ['အကူအညီရယူနိုင်မည့် အဖွဲ့အစည်းများ','Assistance organisations'],
 ['တရားဝင် website များမှ ယုံကြည်ရသော လမ်းညွှန်များ။ အဖွဲ့အစည်းများ၏ လက်ရှိဝန်ဆောင်မှုနှင့် လျှောက်ထားနိုင်မှုကို မိမိတို့၏ official site တွင် စစ်ဆေးပါ။','Official resources and guidance. Please confirm current services and eligibility directly with each organisation.'],
 ['အဖွဲ့အစည်း သို့မဟုတ် ဝန်ဆောင်မှု ရှာရန်','Search organisations or services'],
 ['ကာကွယ်စောင့်ရှောက်မှုနှင့် သတင်းအချက်အလက်','Protection & information'],['ဒုက္ခသည်နှင့် ခိုလှုံခွင့်တောင်းခံသူများအတွက် အချက်အလက်၊ တရားဝင် ဆက်သွယ်ရန်နှင့် လက်ရှိလုပ်ထုံးလုပ်နည်းများ။','Refugee and asylum-seeker information, official contacts, and current procedures.'],
 ['ကျန်းမာရေး · ပညာရေး · အကူအညီ','Health · Education · Support'],['တရားဝင်အကူအညီ လမ်းညွှန်နှင့် ဝန်ဆောင်မှုများ။','Links to official assistance guidance and available services.'],
 ['ဥပဒေဆိုင်ရာ အချက်အလက်','Legal information'],['ဒုက္ခသည်များအတွက် ဥပဒေဆိုင်ရာ အကူအညီနှင့် လမ်းညွှန်ပေးသည့် အဖွဲ့။ လက်ရှိဝန်ဆောင်မှုကို တရားဝင်ဆိုက်တွင် စစ်ဆေးပါ။','Refugee legal empowerment and legal-support organisation; confirm the current options on its site.'],
 ['အခွင့်အရေးနှင့် ကာကွယ်မှု','Rights & protection'],['ဒုက္ခသည်နှင့် ရွှေ့ပြောင်းနေထိုင်သူများအတွက် အခွင့်အရေး၊ ကာကွယ်မှုနှင့် ပံ့ပိုးရေးအစီအစဉ်များ။','Refugee and migrant rights, protection and support programmes.'],
 ['လူသားချင်းစာနာမှုအကူအညီ','Humanitarian support'],['လူသားချင်းစာနာမှုနှင့် ကျန်းမာရေးဆိုင်ရာ အဖွဲ့အစည်း။ ဝန်ဆောင်မှုအတွက် တိုက်ရိုက်ဆက်သွယ်စစ်ဆေးပါ။','Humanitarian and health-related organisation. Contact directly to confirm services.'],
 ['တရားဝင် Website','Official website'],['တရားဝင် အချက်အလက်','Official information'],
 ['ရှာဖွေထားသည့် အဖွဲ့အစည်း မတွေ့ပါ။','No matching organisations.'],['သတိပြုရန်','Important information'],
 ['ဤ website သည် အစိုးရ သို့မဟုတ် UNHCR လျှောက်လွှာများ၊ အရေးပေါ်ကူညီမှုများကို လက်ခံခြင်း မရှိပါ။ တိုက်ရိုက်အကူအညီအတွက် ဖော်ပြထားသည့် အဖွဲ့အစည်းများ၏ official website ကိုသာ အသုံးပြုပါ။ ဝန်ဆောင်မှုရရှိမည်ဟု မည်သူကမျှ အာမခံမပေးနိုင်ပါ။','This website does not accept registrations, official applications or emergency requests. For assistance, contact the listed organisations through their official websites. Services and eligibility are not guaranteed.'],
 ['အရင်းအမြစ်များ စစ်ဆေးခဲ့သည့်ရက် – ၂၀၂၆ ဒီဇင်ဘာ ၂၆။','Official source links checked: 26 December 2026.'],
 ['ကိုယ်ရေးအချက်အလက် လုံခြုံမှု','Your privacy'],
 ['ဤ public website သည် အဖွဲ့ဝင်များ၏ အမည်စာရင်း၊ နေရပ်လိပ်စာ၊ တရားဝင်မှတ်ပုံတင်အမှတ်၊ စာရွက်စာတမ်း၊ ကတ်စာရင်း၊ ရုံးတွင်းမှတ်တမ်းများကို သိမ်းဆည်းခြင်း၊ ဖော်ပြခြင်း မပြုပါ။','This public website does not collect or display member lists, addresses, official identification numbers, documents, card registers or internal office records.'],
 ['ဆက်သွယ်ရေးအတွက် မိမိယုံကြည်သည့် ခွင့်ပြုထားသော ရုံးတာဝန်ရှိသူမှတစ်ဆင့် ဆောင်ရွက်ပါ။ ကိုယ်ရေးအချက်အလက်များကို public comments သို့မဟုတ် မယုံကြည်ရသော link များတွင် မတင်ပါနှင့်။','Contact a trusted authorised office official. Do not share sensitive personal information in public comments or through untrusted links.'],
 ['အများပြည်သူအတွက် အချက်အလက် · ဤ website သည် ကိုယ်ရေးအချက်အလက် မစုဆောင်းပါ · ဖော်ပြထားသော အဖွဲ့အစည်းများက ထောက်ခံပေးသည်ဟု မဆိုလိုပါ။','Public information · No personal data collected by this website · No affiliation with listed service providers is implied.']
];
const dict=new Map();for(const p of pairs){dict.set(p[0],p);dict.set(p[1],p)}
const textNodes=[],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let node;
while(node=w.nextNode()){const value=node.nodeValue.trim(),pair=dict.get(value);if(pair&&!node.parentElement.closest('script,style,#activityFeed,#activityStatus'))textNodes.push({node,pair,original:node.nodeValue,value})}
let language='my';try{if(localStorage.getItem('dcm-public-language')==='en')language='en'}catch{}
let activities=[],loaded=false,loadError=false,remoteError=false;
const remoteConfig=DCM_NEWS.config(window.DCM_NEWS_CONFIG), remoteAPI=remoteConfig?DCM_NEWS.api(remoteConfig):null;
const search=document.getElementById('resourceSearch'),cards=[...document.querySelectorAll('#resources article')],empty=document.getElementById('noResources'),filter=document.getElementById('activityCategory');
const categories=DCM_NEWS.CATEGORY_LABELS;
const translate=(my,en)=>language==='en'?en:my;
const elem=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
function filterResources(){const q=search.value.trim().toLowerCase();let n=0;for(const c of cards){const match=(c.dataset.search+' '+c.textContent).toLowerCase().includes(q);c.hidden=!match;n+=Number(match)}empty.hidden=!!n}
const activeSlides=[];
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const saveData=!!navigator.connection?.saveData;
if(saveData)document.documentElement.classList.add('save-data');
const categoryIconPaths=Object.freeze({
 community:'M9 4a3 3 0 1 0 .01 6A3 3 0 0 0 9 4ZM2 21v-3a7 7 0 0 1 14 0v3M17 4a3 3 0 0 1 0 6m2 5c2 1 3 3 3 6',
 education:'M3 5h7l2 2 2-2h7v14h-7l-2 2-2-2H3V5Zm9 2v14',
 outreach:'M3 12l5-5 4 3 4-3 5 5-6 6a3 3 0 0 1-4 0l-8-6Zm6-1 3 3 3-3',
 meeting:'M3 4h18v12H9l-6 4V4Zm4 5h10m-10 4h6',
 celebration:'M5 19l4-13 9 9-13 4Zm7-14 1-3m4 6 4-1m-1 5 2 2',
 other:'M5 12h.01M12 12h.01M19 12h.01',
 announcement:'M3 10v5h5l9 4V6l-9 4H3Zm5 5 2 6h4m6-12v4',
 news:'M5 4h11v16H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm2 4h5m-5 4h5m-5 4h5m4-8h4v10a2 2 0 0 1-2 2h-2',
 health:'M12 20S3 14 3 8a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 12-9 12Zm0-12v7m-3-3h6',
 legal:'M12 4v15m-7 2h14M4 8h16M6 8l-3 7h6L6 8Zm12 0-3 7h6l-3-7Z',
 humanitarian:'M12 20s-8-5-8-10a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5-8 10-8 10Zm-9 1h18',
 employment:'M3 8h18v12H3V8Zm6 0V4h6v4M3 13h18m-11 0v3h4v-3',
 sports:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 5 5 4-2 6H9l-2-6 5-4Zm0-5v5m10 5-5-1m1 9-3-3m-9 3 3-3M2 12l5-1',
 culture:'M3 7h18M6 7V4h12v3M5 7v12m14-12v12M3 19h18M8 11h8m-8 4h8',
 youth:'M12 3 4 14h7l-1 7 10-11h-8l1-7',
 family:'M7 5a3 3 0 1 0 .01 6A3 3 0 0 0 7 5ZM17 5a3 3 0 1 0 .01 6A3 3 0 0 0 17 5ZM2 20v-2a5 5 0 0 1 10 0v2m0 0v-2a5 5 0 0 1 10 0v2',
 volunteer:'M3 14l5 5a3 3 0 0 0 4 0l9-8M4 5l4 4 3-3 4 4 5-5',
 fundraising:'M4 9h16v12H4V9Zm6 0V5a2 2 0 1 1 2 2m0 2V5a2 2 0 1 1 2 2M2 9h20m-10 0v12',
 emergency:'M12 3 2 21h20L12 3Zm0 6v5m0 3h.01',
 training:'M3 4h18v13H3V4Zm9 13v4m-5 0h10M7 9h10m-10 4h7'
});
function categoryTag(category,text){
 const tag=elem('span',null,'tag category-tag category-'+category),svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS('http://www.w3.org/2000/svg','path');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.8');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
 path.setAttribute('d',categoryIconPaths[category]||categoryIconPaths.other);svg.append(path);tag.append(svg,elem('span',text));return tag;
}

const connectionMotion=document.getElementById('connectionMotion'),connectionVisual=document.getElementById('connectionVisual');let connectionPaused=reducedMotion.matches;
function syncConnectionMotion(){connectionVisual.classList.toggle('motion-paused',connectionPaused);connectionMotion.setAttribute('aria-label',connectionPaused?translate('လှုပ်ရှားမှုဖွင့်ရန်','Play animation'):translate('လှုပ်ရှားမှုပိတ်ရန်','Pause animation'));connectionMotion.setAttribute('aria-pressed',String(connectionPaused))}
connectionMotion.addEventListener('click',()=>{connectionPaused=!connectionPaused;syncConnectionMotion()});syncConnectionMotion();

const photoViewer=document.getElementById('photoViewer'),viewerImage=document.getElementById('photoViewerImage'),viewerStage=document.getElementById('photoViewerStage'),viewerCaption=document.getElementById('photoViewerCaption'),viewerClose=document.getElementById('photoViewerClose'),viewerPrev=document.getElementById('photoViewerPrev'),viewerNext=document.getElementById('photoViewerNext'),viewerZoom=document.getElementById('photoViewerZoom'),viewerOriginal=document.getElementById('photoViewerOriginal');
let viewerPaths=[],viewerIndex=0,viewerTrigger=null,viewerTitle='';
function zoomPhoto(value){viewerStage.classList.toggle('is-zoomed',value);viewerZoom.setAttribute('aria-pressed',String(value));viewerZoom.textContent=value?translate('ပုံမှန်အရွယ်','Fit photo'):translate('ချဲ့ကြည့်ရန်','Zoom in');if(!value)viewerStage.scrollTo(0,0)}
function showPhoto(i){
 if(!viewerPaths.length)return;
 viewerIndex=(i+viewerPaths.length)%viewerPaths.length;zoomPhoto(false);viewerImage.src=viewerPaths[viewerIndex];viewerImage.alt=translate('အများပြည်သူအတွက် မှတ်တမ်းပုံ','Public event photo')+' '+(viewerIndex+1);
 viewerCaption.textContent=viewerTitle+' · '+(viewerIndex+1)+' / '+viewerPaths.length;viewerOriginal.href=viewerPaths[viewerIndex];viewerPrev.disabled=viewerPaths.length===1;viewerNext.disabled=viewerPaths.length===1;
}
function openPhoto(paths,i,title,trigger){
 if(typeof photoViewer.showModal!=='function'||photoViewer.open)return false;
 viewerPaths=paths;viewerTitle=title;viewerTrigger=trigger;
 document.getElementById('photoViewerTitle').textContent=translate('မှတ်တမ်းဓာတ်ပုံများ','Photo gallery');viewerClose.setAttribute('aria-label',translate('ပိတ်ရန်','Close photo'));viewerPrev.setAttribute('aria-label',translate('ရှေ့ပုံ','Previous photo'));viewerNext.setAttribute('aria-label',translate('နောက်ပုံ','Next photo'));viewerOriginal.textContent=translate('ပုံအပြည့်ဖွင့်ရန်','Open original photo')+' ↗';
 showPhoto(i);photoViewer.showModal();viewerClose.focus({preventScroll:true});return true;
}
viewerClose.addEventListener('click',()=>photoViewer.close());
photoViewer.addEventListener('cancel',e=>{e.preventDefault();photoViewer.close()});
photoViewer.addEventListener('close',()=>{const trigger=viewerTrigger;viewerPaths=[];viewerTrigger=null;viewerImage.removeAttribute('src');viewerOriginal.removeAttribute('href');if(trigger?.isConnected)trigger.focus({preventScroll:true})});
photoViewer.addEventListener('click',e=>{if(e.target===photoViewer){const r=photoViewer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)photoViewer.close()}});
photoViewer.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showPhoto(viewerIndex+(e.key==='ArrowLeft'?-1:1))}});
viewerPrev.addEventListener('click',()=>showPhoto(viewerIndex-1));viewerNext.addEventListener('click',()=>showPhoto(viewerIndex+1));viewerZoom.addEventListener('click',()=>zoomPhoto(viewerZoom.getAttribute('aria-pressed')!=='true'));
function photoLink(url,i,paths,record,im=null){
 if(!im){im=elem('img',null,'news-image');im.src=url;im.alt=translate('အများပြည်သူအတွက် မှတ်တမ်းပုံ','Public event photo')+' '+(i+1);im.loading='lazy';im.decoding='async';im.width=960;im.height=640}
 const link=elem('a',null,'photo-link');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label',translate('ဓာတ်ပုံ ချဲ့ကြည့်ရန်','View larger photo')+' '+(i+1));link.append(im);
 link.addEventListener('click',e=>{if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;if(openPhoto(paths,i,language==='en'?(record.titleEn||record.title):record.title,link))e.preventDefault()});
 return link;
}
function renderGallery(target,record){
 if(!remoteAPI)return;
 const paths=DCM_NEWS.galleryList(record).map(path=>remoteAPI.publicImage(path)).filter(Boolean);if(!paths.length)return;
 function item(url,i){return photoLink(url,i,paths,record)}
 const section=elem('div',null,'photo-carousel'),stage=elem('div',null,'gallery-slide');section.setAttribute('role','region');section.setAttribute('aria-label',translate('ဓာတ်ပုံများ','Photo gallery'));section.append(stage);target.append(section);
 let index=0,playing=false,last=Date.now(),hover=false;
 const controls=elem('div',null,'gallery-controls'),prev=elem('button','‹'),next=elem('button','›'),toggle=elem('button'),count=elem('span',null,'gallery-counter');
 for(const button of [prev,next,toggle])button.type='button';
 prev.setAttribute('aria-label',translate('ရှေ့ပုံ','Previous photo'));next.setAttribute('aria-label',translate('နောက်ပုံ','Next photo'));count.setAttribute('aria-live','off');
 function show(i){index=(i+paths.length)%paths.length;stage.replaceChildren(item(paths[index],index));count.textContent=(index+1)+' / '+paths.length;last=Date.now()}
 function sync(){toggle.textContent=playing?translate('ရပ်ရန်','Pause'):translate('ဖွင့်ရန်','Play');toggle.setAttribute('aria-label',playing?translate('ဓာတ်ပုံ အလိုအလျောက်ပြသမှု ရပ်ရန်','Pause automatic slideshow'):translate('ဓာတ်ပုံ အလိုအလျောက်ပြသမှု ဖွင့်ရန်','Play automatic slideshow'))}
 prev.onclick=()=>{show(index-1)};next.onclick=()=>{show(index+1)};toggle.onclick=()=>{playing=!playing;last=Date.now();sync()};section.addEventListener('mouseenter',()=>{hover=true});section.addEventListener('mouseleave',()=>{hover=false;last=Date.now()});
 show(0);
 if(paths.length>1){controls.append(prev,count,toggle,next);section.append(controls);sync();
 const more=elem('details',null,'photo-gallery-more');more.append(elem('summary',translate('မှတ်တမ်းဓာတ်ပုံများ ကြည့်ရန်','View photo gallery')+' ('+paths.length+')'));const rest=elem('div',null,'public-photo-grid');paths.forEach((url,i)=>rest.append(item(url,i)));more.append(rest);target.append(more);
 activeSlides.push(()=>{const r=section.getBoundingClientRect();if(playing&&!photoViewer.open&&!document.hidden&&!hover&&!section.contains(document.activeElement)&&r.bottom>0&&r.top<innerHeight&&Date.now()-last>=5500)show(index+1)});
 }
}
setInterval(()=>activeSlides.forEach(step=>step()),1000);
function renderImportant(){const root=document.getElementById('importantFeed'),msg=document.getElementById('importantStatus');root.replaceChildren();const notes=activities.filter(a=>a.category==='announcement'||a.category==='emergency').slice(0,3);msg.hidden=notes.length>0&&!remoteError;msg.textContent=remoteError?translate('လက်ရှိ ထုတ်ပြန်ချက်များ ရယူမရသေးပါ။','Live announcements temporarily unavailable.'):!loaded?(loadError?translate('ထုတ်ပြန်ချက်များ ရယူမရသေးပါ။','Could not load announcements.'):translate('ထုတ်ပြန်ချက်များကို ရယူနေပါသည်။','Loading announcements…')):translate('လက်ရှိ အရေးကြီးထုတ်ပြန်ချက် မရှိသေးပါ။','No important announcements at this time.');for(const a of notes){const card=elem('article',null,'important-card font-'+DCM_NEWS.fontStyle(a.font_style)+(a.category==='emergency'?' emergency':''));card.append(categoryTag(a.category,translate(...categories[a.category])+' · '+a.date),elem('h3',language==='en'?(a.titleEn||a.title):a.title),elem('p',language==='en'?(a.summaryEn||a.summary):a.summary));renderGallery(card,a);if(a.link){try{let u=new URL(a.link);if(u.protocol==='https:'&&!u.username&&!u.password){const link=elem('a',translate('ပိုမိုဖတ်ရှုရန်','More details'),'btn outline');link.href=u.href;link.target='_blank';link.rel='noopener noreferrer';card.append(link)}}catch{}}root.append(card)}}
function renderUpcoming(){
 const root=document.getElementById('upcomingFeed'),msg=document.getElementById('upcomingStatus');root.replaceChildren();
 document.getElementById('upcomingHeading').textContent=translate('လာမည့်ရက်စွဲပါ လှုပ်ရှားမှုသတင်းများ','Future-dated activity posts');
 document.getElementById('upcomingNote').textContent=translate('အများပြည်သူသို့ ထုတ်ပြန်ထားသော အနာဂတ်ရက်စွဲပါ သတင်းများသာ ဖြစ်ပါသည်။ ပွဲရက်နှင့် အချိန်ကို သက်ဆိုင်ရာထုတ်ပြန်ချက်တွင် စစ်ဆေးပါ။','Only published activity posts with upcoming dates are shown here. This is not a confirmed event calendar; check individual announcements for event times.');
 const pts=new Intl.DateTimeFormat('en',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()),part=t=>pts.find(p=>p.type===t)?.value;
 const now=part('year')+'-'+part('month')+'-'+part('day');
 const kinds=new Set(['community','meeting','celebration','education','outreach','sports','culture','youth','family','volunteer','fundraising','training']);
 const dates=activities.filter(a=>kinds.has(a.category)&&a.date>=now&&Number.isFinite(Date.parse(a.date+'T00:00:00Z'))&&new Date(a.date+'T00:00:00Z').toISOString().slice(0,10)===a.date).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
 msg.hidden=dates.length>0&&!remoteError;
 msg.textContent=remoteError?translate('လက်ရှိ လှုပ်ရှားမှုသတင်းများ ရယူမရသေးပါ။','Live activity posts are temporarily unavailable.'):!loaded?translate('သတင်းများကို ရယူနေပါသည်။','Loading activity posts…'):translate('လက်ရှိ လာမည့်ရက်စွဲပါ ထုတ်ပြန်ထားသော လှုပ်ရှားမှုသတင်း မရှိသေးပါ။','No published activity posts with upcoming dates at this time.');
 for(const a of dates){const card=elem('div',null,'upcoming-card'),d=new Date(a.date+'T00:00:00Z'),languageCode=language==='en'?'en-GB':'my-MM',date=elem('time',new Intl.DateTimeFormat(languageCode,{dateStyle:'medium',timeZone:'UTC'}).format(d));date.dateTime=a.date;
 const title=language==='en'?(a.titleEn||a.title):a.title,link=elem('a',translate('သတင်းကြည့်ရန်','View post')+' →');link.href='#activities';link.addEventListener('click',()=>{filter.value=a.category;document.getElementById('activitySearch').value=title;renderActivities()});
 card.append(date,categoryTag(a.category,translate(...categories[a.category])),elem('strong',title));if(a.location)card.append(elem('small',a.location));card.append(link);root.append(card)}
}
function renderFeaturedStory(){
 const root=document.getElementById('featuredStory');root.replaceChildren();root.hidden=true;
 if(!loaded||!remoteAPI)return;
 // Only use images already present in approved public posts.
 let story=null,photo=null;
 for(const candidate of activities){
  const path=DCM_NEWS.galleryList(candidate).map(p=>remoteAPI.publicImage(p)).find(Boolean);
  if(path){story=candidate;photo=path;break}
 }
 if(!story)return;
 const figure=elem('figure',null,'featured-photo'),img=elem('img');
 img.src=photo;img.alt=translate('အများပြည်သူသို့ ထုတ်ပြန်ထားသော လှုပ်ရှားမှုမှတ်တမ်းပုံ','Published community activity photograph');img.width=960;img.height=640;img.decoding='async';img.loading='lazy';
 figure.append(photoLink(photo,0,DCM_NEWS.galleryList(story).map(p=>remoteAPI.publicImage(p)).filter(Boolean),story,img));
 const caption=elem('figcaption',translate('အသိုင်းအဝိုင်း မှတ်တမ်း','Community moments'));figure.append(caption);
 const body=elem('div',null,'featured-body'),meta=elem('div',null,'featured-meta');
 meta.append(elem('span',translate(...categories[story.category]),'featured-category'),elem('time',story.date));meta.lastElementChild.dateTime=story.date;
 const title=elem('h2',language==='en'?(story.titleEn||story.title):story.title);
 const summary=elem('p',language==='en'?(story.summaryEn||story.summary):story.summary,'featured-summary');
 const link=elem('a',translate('သတင်းအားလုံး ကြည့်ရန်','Browse all news')+' →','btn primary');link.href='#activities';
 link.addEventListener('click',event=>{event.preventDefault();filter.value='';document.getElementById('activitySearch').value='';renderActivities();location.hash='activities'});
 body.append(elem('span',translate('လှုပ်ရှားမှုပုံရိပ်များ','COMMUNITY IN FOCUS'),'eyebrow'),title,meta,summary,link);
 root.append(figure,body);root.hidden=false;
 img.addEventListener('error',()=>{if(root.contains(img))root.hidden=true},{once:true});
}
function renderActivities(){activeSlides.length=0;renderImportant();renderUpcoming();renderFeaturedStory();const parent=document.getElementById('activityFeed'),status=document.getElementById('activityStatus');parent.replaceChildren();if(!loaded){status.hidden=false;status.textContent=loadError?translate('သတင်းများ ရယူမရသေးပါ။ နောက်မှ ပြန်ကြည့်ပါ။','Could not load activity updates. Please try again later.'):translate('အတည်ပြုထားသော သတင်းများကို ရယူနေပါသည်။','Loading approved activity updates…');return}
 const q=document.getElementById('activitySearch').value.trim().toLowerCase();const items=activities.filter(a=>(!filter.value||a.category===filter.value)&&(!q||[a.title,a.summary,a.titleEn,a.summaryEn,a.location].join(' ').toLowerCase().includes(q)));
 status.hidden=items.length>0&&!remoteError;status.textContent=remoteError?translate('လက်ရှိ live သတင်းအသစ်များ ရယူမရသေးပါ။ ရှိပြီးသား အများသုံးသတင်းများကို ပြသထားသည်။','Live updates are temporarily unavailable. Showing existing public announcements, if any.'):activities.length?translate('ဤအမျိုးအစားတွင် သတင်းမရှိသေးပါ။','No activities in this category.'):translate('လောလောဆယ် အတည်ပြုပြီး အများပြည်သူထံ ထုတ်ပြန်ထားသော activity သတင်း မရှိသေးပါ။','No community activity announcements have been published yet.');
 for(const a of items){const c=elem('article',null,'activity-card font-'+DCM_NEWS.fontStyle(a.font_style));let d=a.date;try{d=new Intl.DateTimeFormat(language==='en'?'en-GB':'my-MM',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(a.date+'T00:00:00Z'))}catch{}
 const meta=elem('div',null,'news-card-meta'),date=elem('time',d);date.dateTime=a.date;meta.append(categoryTag(a.category,translate(...(categories[a.category]||categories.other))),date);c.append(meta,elem('h3',language==='en'?(a.titleEn||a.title):a.title),elem('p',language==='en'?(a.summaryEn||a.summary):a.summary));
 if(a.location)c.append(elem('p',a.location,'activity-meta'));if(a.link){try{let u=new URL(a.link);if(u.protocol==='https:'&&!u.username&&!u.password){const link=elem('a',translate('ပိုမိုဖတ်ရှုရန်','More details'),'btn outline');link.href=u.href;link.target='_blank';link.rel='noopener noreferrer';c.append(link)}}catch{}}
 renderGallery(c,a);
 parent.append(c)
 }
}
function chooseLanguage(lang){language=lang;document.documentElement.lang=lang;document.getElementById('langMy').setAttribute('aria-pressed',String(lang==='my'));document.getElementById('langEn').setAttribute('aria-pressed',String(lang==='en'));
 try{localStorage.setItem('dcm-public-language',lang)}catch{}for(const t of textNodes)t.node.nodeValue=t.original.replace(t.value,t.pair[lang==='en'?1:0]);
 document.querySelector('.hero-title').textContent=translate('အတူတကွ ခွန်အားဖြစ်စေမယ့် လူမှုအသိုင်းအဝိုင်း','Building strength together as a community');search.placeholder=translate('UNHCR၊ ဥပဒေ၊ ကျန်းမာရေး၊ ပညာရေး…','UNHCR, legal, health, education…');filterResources();renderSettingsLabels();renderActivities();updateNewYear();
}
// Time-gated display based on explicit Malaysia UTC offset.
const newYearGreeting=document.getElementById('newYearGreeting');
const newYearStart=Date.parse('2027-01-01T00:00:00+08:00'),newYearEnd=Date.parse('2027-01-08T00:00:00+08:00');
let greetingTimer,fireworkTimer,celebrated=false;
const celebrateButton=document.getElementById('newYearCelebrate'),fireworks=document.getElementById('newYearFireworks');
function clearFireworks(){clearTimeout(fireworkTimer);fireworks.setAttribute('hidden','');fireworks.classList.remove('fireworks-active')}
function translateCelebration(){
 celebrateButton.textContent=celebrated?translate('နှစ်သစ်မင်္ဂလာ!','Happy New Year!'):translate('နှစ်သစ်ကို ကြိုဆိုမယ်','Celebrate the New Year');
 document.getElementById('newYearCelebrateStatus').textContent=celebrated?translate('၂၀၂၇ ခုနှစ်သစ် မင်္ဂလာရှိပါစေ။','Wishing you a wonderful 2027.'):'';
}
celebrateButton.addEventListener('click',()=>{
 if(celebrated||newYearGreeting.hidden)return;
 celebrated=true;celebrateButton.setAttribute('aria-disabled','true');translateCelebration();
 fireworks.removeAttribute('hidden');fireworks.classList.add('fireworks-active');fireworkTimer=setTimeout(clearFireworks,2000);
});
function updateNewYear(){
 const now=Date.now(),visible=now>=newYearStart&&now<newYearEnd;
 translateCelebration();document.getElementById('newYearHeading').textContent=translate('နှစ်သစ်မင်္ဂလာ ၂၀၂၇','Happy New Year 2027');
 document.getElementById('newYearMessage').textContent=translate('၂၀၂၇ ခုနှစ်သစ်တွင် မိသားစုတိုင်း ငြိမ်းချမ်းခြင်း၊ ကျန်းမာခြင်းနှင့် သာယာဝပြောခြင်းများ ရရှိကြပါစေ။ စည်းလုံးညီညွတ်စွာ ပိုမိုကောင်းမွန်သော အနာဂတ်ကို အတူတကွ တည်ဆောက်နိုင်ကြပါစေ။','May the New Year bring peace, good health and prosperity to every family. United in hope, may we build a brighter future together.');
 if(visible&&newYearGreeting.hidden){const img=newYearGreeting.querySelector('img');if(!img.hasAttribute('src'))img.src=img.dataset.src;newYearGreeting.hidden=false;if(!saveData&&!reducedMotion.matches)newYearGreeting.classList.add('new-year-enter')}
 else if(!visible){newYearGreeting.hidden=true;newYearGreeting.classList.remove('new-year-enter');clearFireworks()}
 clearTimeout(greetingTimer);if(now<newYearEnd){const next=now<newYearStart?newYearStart:newYearEnd;greetingTimer=setTimeout(updateNewYear,Math.min(60000,Math.max(1,next-now)))}
}
document.addEventListener('visibilitychange',updateNewYear);
window.addEventListener('pageshow',updateNewYear);
const prefs={normal:'normal',large:'large',extra:'extra'};let size='normal';try{const v=localStorage.getItem('dcm-public-text-size');if(Object.hasOwn(prefs,v))size=v}catch{}
const settingsPanel=document.getElementById('settingsPanel'),settingsButton=document.getElementById('settingsButton'),settingsLanguage=document.getElementById('settingsLanguage'),settingsText=document.getElementById('settingsText');
function applySize(value){size=Object.hasOwn(prefs,value)?value:'normal';document.documentElement.dataset.textSize=size;settingsText.value=size;try{localStorage.setItem('dcm-public-text-size',size)}catch{}}
function renderSettingsLabels(){const set=(id,my,en)=>document.getElementById(id).textContent=translate(my,en);set('settingsButtonLabel','ဆက်တင်','Settings');set('settingsHeading','Website ဆက်တင်များ','Website settings');set('settingsHelp','ဤ ဆက်တင်များကို သင့်စက်တွင်သာ မှတ်ထားပါမည်။','These preferences are saved on this device only.');set('settingsLanguageLabel','ဘာသာစကား','Language');set('settingsTextLabel','စာလုံးအရွယ်အစား','Text size');set('settingsReset','မူလဆက်တင်','Reset preferences');set('settingsClose','ပိတ်ရန်','Close');set('importantHeading','ရုံး၏ အရေးကြီးထုတ်ပြန်ချက်များ','Official & important statements');set('activitySearchLabel','သတင်းရှာရန်','Search news');document.getElementById('activitySearch').placeholder=translate('ခေါင်းစဉ်၊ သတင်းစာသား…','Search title or post text…');set('mottoTranslation','နှလုံးသား၊ အတွေးအမြင်နှင့် လက်များ အတူတကွ','Unity · dignity · community');settingsLanguage.value=language;syncConnectionMotion();settingsText.options[0].textContent=translate('ပုံမှန်','Normal');settingsText.options[1].textContent=translate('ကြီး','Large');settingsText.options[2].textContent=translate('ပိုကြီး','Extra large');for(const o of filter.options)o.textContent=o.value?translate(...categories[o.value]):translate('အမျိုးအစား အားလုံး','All categories');}
settingsButton.onclick=()=>{settingsPanel.hidden=!settingsPanel.hidden;settingsButton.setAttribute('aria-expanded',String(!settingsPanel.hidden));if(!settingsPanel.hidden)settingsPanel.scrollIntoView({behavior:'smooth',block:'nearest'})};document.getElementById('settingsClose').onclick=()=>{settingsPanel.hidden=true;settingsButton.setAttribute('aria-expanded','false');document.getElementById('menuButton').focus({preventScroll:true})};settingsLanguage.onchange=()=>chooseLanguage(settingsLanguage.value);settingsText.onchange=()=>applySize(settingsText.value);document.getElementById('settingsReset').onclick=()=>{applySize('normal');chooseLanguage('my')};applySize(size);

document.getElementById('langMy').onclick=()=>chooseLanguage('my');document.getElementById('langEn').onclick=()=>chooseLanguage('en');
search.oninput=filterResources;filter.onchange=renderActivities;document.getElementById('activitySearch').oninput=renderActivities;chooseLanguage(language);
async function loadActivities(){
 const local=fetch('activities.json',{cache:'no-store',credentials:'omit'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{if(d.schema!==1||!Array.isArray(d.activities))throw Error();return d.activities});
 const remote=remoteAPI?remoteAPI.feed().then(rows=>{if(!Array.isArray(rows))throw Error();return rows.map(r=>({...r,titleEn:r.title_en,summaryEn:r.summary_en}))}):Promise.resolve([]);
 const [a,b]=await Promise.allSettled([local,remote]);remoteError=!!remoteAPI&&b.status==='rejected';
 if(a.status==='rejected'&&b.status==='rejected'){loadError=true;renderActivities();return}
 if(a.status==='rejected'&&!remoteAPI){loadError=true;renderActivities();return}
 activities=[...(b.status==='fulfilled'?b.value:[]),...(a.status==='fulfilled'?a.value:[])].filter(a=>a&&typeof a.title==='string'&&typeof a.summary==='string'&&/^\d{4}-\d\d-\d\d$/.test(a.date)&&Object.hasOwn(categories,a.category)).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,200);loaded=true;renderActivities();
}
loadActivities();
const yearLabel=document.getElementById('copyrightYear');if(yearLabel)yearLabel.textContent=String(new Date().getFullYear());

// Reveal the real community content once as it becomes visible; never hide content.
if('IntersectionObserver' in window&&!saveData&&!reducedMotion.matches){
 const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('reveal-in');reveal.unobserve(entry.target)}
 },{threshold:.12});
 for(const card of document.querySelectorAll('.community-banner,.hero,.pathway-grid>a,.overview article,.resource-grid article,.contact-card,.privacy,.membership-guide,.upcoming-activities,.service-shortcut'))reveal.observe(card);
}
