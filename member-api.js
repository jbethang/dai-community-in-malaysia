(function(root){
'use strict';
function api(c,request=fetch){
 if(!c)throw Error('Service unavailable');
 async function call(path,data,token){
  const h={apikey:c.key,'Content-Type':'application/json'};if(token)h.Authorization='Bearer '+token;
  const r=await request(c.url+path,{method:'POST',headers:h,body:JSON.stringify(data),credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'});
  if(!r.ok)throw Error('Request unavailable');
  return r.json();
 }
 const rpc=(name,data,token)=>call('/rest/v1/rpc/dcm_member_'+name,data,token);
 return {available:()=>rpc('available',{}),submit:p=>rpc('submit',p),canReview:t=>rpc('can_review',{},t),inbox:t=>rpc('inbox',{},t),detail:(t,id)=>rpc('detail',{p_id:id},t),status:(t,id,status)=>rpc('status',{p_id:id,p_status:status},t),remove:(t,id)=>rpc('delete',{p_id:id},t)};
}
async function jpeg(file){
 if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5242880||file.size<12)throw Error('Choose an image up to 5 MB');
 await DCM_NEWS.imageFile(file.size<=2097152?file:new File([await file.slice(0,12).arrayBuffer()],file.name,{type:file.type}));
 const bitmap=await createImageBitmap(file);
 try{
  const c=document.createElement('canvas');const ratio=Math.min(1,960/Math.max(bitmap.width,bitmap.height));
  c.width=Math.max(1,Math.round(bitmap.width*ratio));c.height=Math.max(1,Math.round(bitmap.height*ratio));
  const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(bitmap,0,0,c.width,c.height);
  for(let q=.85;q>=.25;q-=.10){
   const s=c.toDataURL('image/jpeg',q).split(',')[1];
   if(s&&s.length<=273068)return s;
  }
  throw Error('Photo too large');
 }finally{bitmap.close()}
}
const exports={api,jpeg};if(typeof module==='object'&&module.exports)module.exports=exports;else root.DCM_MEMBER=Object.freeze(exports);
})(typeof window!=='undefined'?window:globalThis);
