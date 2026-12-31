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
 return {available:()=>rpc('available',{}),submit:(p,turnstileToken)=>call('/functions/v1/member-intake',{payload:p,turnstileToken}),canReview:t=>rpc('can_review',{},t),inbox:t=>rpc('inbox',{},t),detail:(t,id)=>rpc('detail',{p_id:id},t),status:(t,id,status)=>rpc('status',{p_id:id,p_status:status},t),remove:(t,id)=>rpc('delete',{p_id:id},t)};
}
async function jpeg(file){
 if(!file||file.size>12582912||file.size<12)throw Error('Choose a JPG, PNG or WebP photo up to 12 MB.');
 const h=new Uint8Array(await file.slice(0,12).arrayBuffer());
 const jpg=h[0]===255&&h[1]===216&&h[2]===255,png=[137,80,78,71,13,10,26,10].every((v,i)=>h[i]===v),webp=String.fromCharCode(...h.slice(0,4))==='RIFF'&&String.fromCharCode(...h.slice(8,12))==='WEBP';
 if(!jpg&&!png&&!webp)throw Error('Photo format must be JPG, PNG or WebP. Convert HEIC or other formats first.');
 const blob=new Blob([file],{type:jpg?'image/jpeg':png?'image/png':'image/webp'});
 let bitmap=null,url=null;
 try{
  if(typeof createImageBitmap==='function'){try{bitmap=await createImageBitmap(blob)}catch{}}
  if(!bitmap){url=URL.createObjectURL(blob);bitmap=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Could not open photo. Try another image.'));im.src=url})}
  const w=bitmap.naturalWidth||bitmap.width,h=bitmap.naturalHeight||bitmap.height;
  if(!w||!h)throw Error('Photo could not be opened.');
  const c=document.createElement('canvas');const ratio=Math.min(1,960/Math.max(w,h));
  c.width=Math.max(1,Math.round(w*ratio));c.height=Math.max(1,Math.round(h*ratio));
  const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(bitmap,0,0,c.width,c.height);
  for(let q=.85;q>=.25;q-=.10){const s=c.toDataURL('image/jpeg',q).split(',')[1];if(s&&s.length<=273068)return s}
  throw Error('Photo too large after compression. Choose another photo.');
 }finally{if(bitmap&&typeof bitmap.close==='function')bitmap.close();if(url)URL.revokeObjectURL(url)}
}
const exports={api,jpeg};if(typeof module==='object'&&module.exports)module.exports=exports;else root.DCM_MEMBER=Object.freeze(exports);
})(typeof window!=='undefined'?window:globalThis);
