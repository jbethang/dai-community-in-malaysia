'use strict';
const pairs=[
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
 ['ဤ website မှာ စာရင်းသွင်းခြင်း၊ တရားဝင်လျှောက်လွှာတင်ခြင်း သို့မဟုတ် အရေးပေါ်ကူညီမှုကို လက်ခံခြင်း မရှိပါ။ တိုက်ရိုက်အကူအညီအတွက် ဖော်ပြထားသည့် အဖွဲ့အစည်းများ၏ official website ကိုသာ အသုံးပြုပါ။ ဝန်ဆောင်မှုရရှိမည်ဟု မည်သူကမျှ အာမခံမပေးနိုင်ပါ။','This website does not accept registrations, official applications or emergency requests. For assistance, contact the listed organisations through their official websites. Services and eligibility are not guaranteed.'],
 ['အရင်းအမြစ်များ စစ်ဆေးခဲ့သည့်ရက် – ၂၀၂၆ ဒီဇင်ဘာ ၂၆။','Official source links checked: 26 December 2026.'],
 ['ကိုယ်ရေးအချက်အလက် လုံခြုံမှု','Your privacy'],
 ['ဤ public website သည် အဖွဲ့ဝင်များ၏ အမည်စာရင်း၊ နေရပ်လိပ်စာ၊ တရားဝင်မှတ်ပုံတင်အမှတ်၊ စာရွက်စာတမ်း၊ ကတ်စာရင်း၊ ရုံးတွင်းမှတ်တမ်းများကို သိမ်းဆည်းခြင်း၊ ဖော်ပြခြင်း မပြုပါ။','This public website does not collect or display member lists, addresses, official identification numbers, documents, card registers or internal office records.'],
 ['ဆက်သွယ်ရေးအတွက် မိမိယုံကြည်သည့် ခွင့်ပြုထားသော ရုံးတာဝန်ရှိသူမှတစ်ဆင့် ဆောင်ရွက်ပါ။ ကိုယ်ရေးအချက်အလက်များကို public comments သို့မဟုတ် မယုံကြည်ရသော link များတွင် မတင်ပါနှင့်။','Contact a trusted authorised office official. Do not share sensitive personal information in public comments or through untrusted links.'],
 ['သီးသန့် ရုံးသုံးစနစ်','Private Office Portal'],
 ['Admin များကိုသာ ရုံးမှတ်တမ်းများ စီမံခွင့်ပေးထားပါသည်။ ခွင့်ပြုထားသည့် ဥက္ကဋ္ဌ၊ အတွင်းရေးမှူးနှင့် ရုံးတာဝန်ရှိသူများက ဖတ်ရှုခွင့်သာ ရရှိနိုင်သည်။ သီးသန့်ရုံးသုံးစနစ်ကို ဤ public website တွင် မဖော်ပြထားပါ။','Administrator accounts manage office records. Approved chairperson, secretary and office-leader accounts can read authorised records only. The separate private system is not publicly hosted here.'],
 ['အများပြည်သူအတွက် အချက်အလက် · ဤ website သည် ကိုယ်ရေးအချက်အလက် မစုဆောင်းပါ · ဖော်ပြထားသော အဖွဲ့အစည်းများက ထောက်ခံပေးသည်ဟု မဆိုလိုပါ။','Public information · No personal data collected by this website · No affiliation with listed service providers is implied.']
];
const dict=new Map();for(const p of pairs){dict.set(p[0],p);dict.set(p[1],p)}
const textNodes=[],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let node;
while(node=w.nextNode()){const value=node.nodeValue.trim(),pair=dict.get(value);if(pair&&!node.parentElement.closest('script,style,#activityFeed,#activityStatus'))textNodes.push({node,pair,original:node.nodeValue,value})}
let language='my';try{if(localStorage.getItem('dcm-public-language')==='en')language='en'}catch{}
let activities=[],loaded=false,loadError=false,remoteError=false;
const remoteConfig=DCM_NEWS.config(window.DCM_NEWS_CONFIG), remoteAPI=remoteConfig?DCM_NEWS.api(remoteConfig):null;
const search=document.getElementById('resourceSearch'),cards=[...document.querySelectorAll('#resources article')],empty=document.getElementById('noResources'),filter=document.getElementById('activityCategory');
const categories={community:['လူမှုရေး','Community'],education:['ပညာရေး','Education'],outreach:['အသိုင်းအဝိုင်းကူညီမှု','Outreach'],meeting:['အစည်းအဝေး','Meeting'],celebration:['အခမ်းအနား','Celebration'],other:['အခြား','Other']};
const translate=(my,en)=>language==='en'?en:my;
const elem=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
function filterResources(){const q=search.value.trim().toLowerCase();let n=0;for(const c of cards){const match=(c.dataset.search+' '+c.textContent).toLowerCase().includes(q);c.hidden=!match;n+=Number(match)}empty.hidden=!!n}
function renderActivities(){const parent=document.getElementById('activityFeed'),status=document.getElementById('activityStatus');parent.replaceChildren();if(!loaded){status.hidden=false;status.textContent=loadError?translate('သတင်းများ ရယူမရသေးပါ။ နောက်မှ ပြန်ကြည့်ပါ။','Could not load activity updates. Please try again later.'):translate('အတည်ပြုထားသော သတင်းများကို ရယူနေပါသည်။','Loading approved activity updates…');return}
 const items=activities.filter(a=>!filter.value||a.category===filter.value);
 status.hidden=items.length>0&&!remoteError;status.textContent=remoteError?translate('လက်ရှိ live သတင်းအသစ်များ ရယူမရသေးပါ။ ရှိပြီးသား အများသုံးသတင်းများကို ပြသထားသည်။','Live updates are temporarily unavailable. Showing existing public announcements, if any.'):activities.length?translate('ဤအမျိုးအစားတွင် သတင်းမရှိသေးပါ။','No activities in this category.'):translate('လောလောဆယ် အတည်ပြုပြီး အများပြည်သူထံ ထုတ်ပြန်ထားသော activity သတင်း မရှိသေးပါ။','No community activity announcements have been published yet.');
 for(const a of items){const c=elem('article',null,'activity-card');let d=a.date;try{d=new Intl.DateTimeFormat(language==='en'?'en-GB':'my-MM',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(a.date+'T00:00:00Z'))}catch{}
 c.append(elem('span',translate(...(categories[a.category]||categories.other))+' · '+d,'tag'),elem('h3',language==='en'?(a.titleEn||a.title):a.title),elem('p',language==='en'?(a.summaryEn||a.summary):a.summary));
 if(a.location)c.append(elem('p',a.location,'activity-meta'));if(a.link){try{let u=new URL(a.link);if(u.protocol==='https:'&&!u.username&&!u.password){const link=elem('a',translate('ပိုမိုဖတ်ရှုရန်','More details'),'btn outline');link.href=u.href;link.target='_blank';link.rel='noopener noreferrer';c.append(link)}}catch{}}
 if(a.image_path&&remoteAPI){const u=remoteAPI.publicImage(a.image_path);if(u){const im=elem('img',null,'news-image');im.src=u;im.alt=translate('အများပြည်သူအတွက် သတင်းဓာတ်ပုံ','Public activity photo');im.loading='lazy';c.prepend(im)}}
 parent.append(c)
 }
}
function chooseLanguage(lang){language=lang;document.documentElement.lang=lang;document.getElementById('langMy').setAttribute('aria-pressed',String(lang==='my'));document.getElementById('langEn').setAttribute('aria-pressed',String(lang==='en'));
 try{localStorage.setItem('dcm-public-language',lang)}catch{}for(const t of textNodes)t.node.nodeValue=t.original.replace(t.value,t.pair[lang==='en'?1:0]);
 document.querySelector('.hero h1').textContent=translate('အတူတကွ ခွန်အားဖြစ်စေမယ့် လူမှုအသိုင်းအဝိုင်း','Building strength together as a community');search.placeholder=translate('UNHCR၊ ဥပဒေ၊ ကျန်းမာရေး၊ ပညာရေး…','UNHCR, legal, health, education…');filterResources();renderActivities();
}
document.getElementById('langMy').onclick=()=>chooseLanguage('my');document.getElementById('langEn').onclick=()=>chooseLanguage('en');
search.oninput=filterResources;filter.onchange=renderActivities;chooseLanguage(language);
async function loadActivities(){
 const local=fetch('activities.json',{cache:'no-store',credentials:'omit'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{if(d.schema!==1||!Array.isArray(d.activities))throw Error();return d.activities});
 const remote=remoteAPI?remoteAPI.feed().then(rows=>{if(!Array.isArray(rows))throw Error();return rows.map(r=>({...r,titleEn:r.title_en,summaryEn:r.summary_en}))}):Promise.resolve([]);
 const [a,b]=await Promise.allSettled([local,remote]);remoteError=!!remoteAPI&&b.status==='rejected';
 if(a.status==='rejected'&&b.status==='rejected'){loadError=true;renderActivities();return}
 if(a.status==='rejected'&&!remoteAPI){loadError=true;renderActivities();return}
 activities=[...(b.status==='fulfilled'?b.value:[]),...(a.status==='fulfilled'?a.value:[])].filter(a=>a&&typeof a.title==='string'&&typeof a.summary==='string'&&/^\d{4}-\d\d-\d\d$/.test(a.date)&&Object.hasOwn(categories,a.category)).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,200);loaded=true;renderActivities();
}
loadActivities();
