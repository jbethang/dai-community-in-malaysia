(function(root){
'use strict';
const CATEGORY_LABELS=Object.freeze({"community":["လူမှုရေး","Community"],"education":["ပညာရေး","Education"],"outreach":["အသိုင်းအဝိုင်းကူညီမှု","Outreach"],"meeting":["အစည်းအဝေး","Meeting"],"celebration":["အခမ်းအနား","Celebration"],"other":["အခြား","Other"],"announcement":["ရုံး၏ အရေးကြီးထုတ်ပြန်ချက်","Official / important statement"],"news":["သတင်း","Community news"],"health":["ကျန်းမာရေး","Health"],"legal":["ဥပဒေဆိုင်ရာ အချက်အလက်","Legal information"],"humanitarian":["လူသားချင်းစာနာမှု အကူအညီ","Humanitarian assistance"],"employment":["အလုပ်အကိုင်နှင့် အသက်မွေးဝမ်းကျောင်း","Employment & livelihoods"],"sports":["အားကစား","Sports"],"culture":["ယဉ်ကျေးမှု","Culture"],"youth":["လူငယ်ရေးရာ","Youth"],"family":["မိသားစုနှင့် ကလေးများ","Families & children"],"volunteer":["စေတနာ့ဝန်ထမ်း","Volunteering"],"fundraising":["ရန်ပုံငွေရှာဖွေရေး","Fundraising"],"emergency":["အရေးပေါ်ထုတ်ပြန်ချက်","Emergency announcement"],"training":["သင်တန်းနှင့် အလုပ်ရုံဆွေးနွေးပွဲ","Training & workshops"]});
const CATEGORIES=Object.freeze(Object.keys(CATEGORY_LABELS));
const FONT_STYLES=Object.freeze(['system','myanmar-sans','myanmar-serif']);
function fontStyle(value){return FONT_STYLES.includes(value)?value:'system'}
function config(raw){
 if(!raw||typeof raw.url!=='string'||typeof raw.publishableKey!=='string')return null;
 let u;try{u=new URL(raw.url)}catch{return null}
 if(u.protocol!=='https:'||!/^([a-z0-9-]+)\.supabase\.co$/.test(u.hostname)||u.username||u.password||u.port||u.pathname!=='/'||u.search||u.hash||!/^sb_publishable_[A-Za-z0-9_-]{16,}$/.test(raw.publishableKey))return null;
 return {url:u.origin,key:raw.publishableKey};
}
function safeLink(value){if(!value)return '';let u;try{u=new URL(value)}catch{throw Error('Invalid link')};if(u.protocol!=='https:'||u.username||u.password)throw Error('Use a public HTTPS link');return u.href}
function clean(value,max,required=false){const v=String(value??'').trim();if(v.length>max||(required&&!v))throw Error('Please check field lengths.');return v}
function payload(raw){
 const date=clean(raw.date,10,true);if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date+'T00:00:00Z'))||new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date)throw Error('Valid date required.');
 if(!CATEGORIES.includes(raw.category))throw Error('Choose a valid category.');
 if(raw.font_style!==undefined&&!FONT_STYLES.includes(raw.font_style))throw Error('Choose a valid font.');
 if(raw.approved!==true)throw Error('Confirm the content is approved for public release.');
 return {date,category:raw.category,font_style:fontStyle(raw.font_style),title:clean(raw.title,160,true),summary:clean(raw.summary,6000,true),title_en:clean(raw.title_en,160),summary_en:clean(raw.summary_en,6000),location:clean(raw.location,160),link:safeLink(clean(raw.link,500)),approved:true,published:true};
}
function imagePath(path){return typeof path==='string'&&/^approved\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(path)}
function galleryPath(path){return imagePath(path)||(typeof path==='string'&&/^archive\/(futsal-2026|culture-2026-part-two)\/[a-z]+-[0-9]{2}\.webp$/.test(path))}
function galleryList(record){const v=[record?.image_path,...(Array.isArray(record?.gallery_paths)?record.gallery_paths:[])];return [...new Set(v.filter(galleryPath))].slice(0,30)}
function validId(id){return typeof id==='string'&&/^[0-9a-f-]{36}$/.test(id)}
function api(c,request=fetch){
 if(!c)throw Error('Backend not connected.');
 async function call(path,{method='GET',data,token,headers={}}={}){
   const h={apikey:c.key,...headers};if(token)h.Authorization='Bearer '+token;
   let body;if(data!==undefined){if(data instanceof Blob){body=data}else{h['Content-Type']='application/json';body=JSON.stringify(data)}}
   const r=await request(c.url+path,{method,headers:h,body,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'});
   if(!r.ok)throw Error('Request failed ('+r.status+'). Check connection, permissions or sign in again.');
   const s=await r.text();return s?JSON.parse(s):null;
 }
 return {login:(email,password)=>call('/auth/v1/token?grant_type=password',{method:'POST',data:{email,password}}),
   canPublish:token=>call('/rest/v1/rpc/dcm_can_publish',{method:'POST',data:{},token}),
   account:token=>call('/auth/v1/user',{token}),
   mfaAllowed:token=>call('/rest/v1/rpc/dcm_mfa_enrollment_allowed',{method:'POST',data:{},token}),
   mfaEnroll:token=>call('/auth/v1/factors',{method:'POST',token,data:{factor_type:'totp',friendly_name:'DCM authenticator'}}),
   mfaChallenge:(token,id)=>{if(!validId(id))throw Error('Invalid MFA factor');return call('/auth/v1/factors/'+id+'/challenge',{method:'POST',data:{},token})},
   mfaVerify:(token,id,challenge,code)=>{if(!validId(id)||!validId(challenge)||!/^\d{6}$/.test(code))throw Error('Invalid verification');return call('/auth/v1/factors/'+id+'/verify',{method:'POST',data:{challenge_id:challenge,code},token})},
   accountUpdate:(token,data)=>call('/auth/v1/user',{method:'PUT',token,data}),
   logout:token=>call('/auth/v1/logout?scope=local',{method:'POST',token}),
   feed:()=>call('/rest/v1/dcm_news?select=id,date,category,font_style,gallery_paths,title,summary,title_en,summary_en,location,link,image_path&published=eq.true&approved=eq.true&order=date.desc,created_at.desc&limit=200'),
   adminFeed:token=>call('/rest/v1/dcm_news?select=id,date,category,font_style,gallery_paths,title,summary,title_en,summary_en,location,link,image_path,published&order=date.desc,created_at.desc&limit=200',{token}),
   save:(token,data,id)=>{if(id&&!validId(id))throw Error('Invalid post ID');return call('/rest/v1/dcm_news'+(id?'?id=eq.'+id:''),{method:id?'PATCH':'POST',token,data,headers:{Prefer:'return=representation'}})},
   unpublish:(token,id)=>{if(!validId(id))throw Error('Invalid post ID');return call('/rest/v1/dcm_news?id=eq.'+id,{method:'PATCH',token,data:{published:false},headers:{Prefer:'return=representation'}})},
   upload:(token,path,file)=>{if(!imagePath(path))throw Error('Invalid image path');return call('/storage/v1/object/dcm-news-images/'+path,{method:'POST',token,data:file,headers:{'Content-Type':file.type,'x-upsert':'false'}})},
   deleteImage:(token,path)=>{if(!imagePath(path))throw Error('Invalid image path');return call('/storage/v1/object/dcm-news-images',{method:'DELETE',token,data:{prefixes:[path]}})},
   publicImage:path=>imagePath(path)?c.url+'/storage/v1/object/public/dcm-news-images/'+path:galleryPath(path)?path:''
 };
}
async function imageFile(file){
 if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size<12||file.size>2097152)throw Error('Choose JPG, PNG or WebP, up to 2 MB.');
 const h=new Uint8Array(await file.slice(0,12).arrayBuffer());
 const jpg=h[0]===255&&h[1]===216&&h[2]===255,png=[137,80,78,71,13,10,26,10].every((v,i)=>h[i]===v),webp=String.fromCharCode(...h.slice(0,4))==='RIFF'&&String.fromCharCode(...h.slice(8,12))==='WEBP';
 if(!((file.type==='image/jpeg'&&jpg)||(file.type==='image/png'&&png)||(file.type==='image/webp'&&webp)))throw Error('Image format not recognised.');
 return file;
}
const exports={CATEGORIES,CATEGORY_LABELS,FONT_STYLES,fontStyle,galleryPath,galleryList,config,safeLink,payload,imagePath,api,imageFile};if(typeof module==='object'&&module.exports)module.exports=exports;else root.DCM_NEWS=Object.freeze(exports)
})(typeof window!=='undefined'?window:globalThis);
