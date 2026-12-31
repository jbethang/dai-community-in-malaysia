// Public intake; deploy with --no-verify-jwt. Verify Turnstile, then call the private grant.
const origin='https://daicommunitymalaysia.com';
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'apikey, content-type','Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'};
const response=(value:unknown,status=200)=>new Response(JSON.stringify(value),{status,headers});
Deno.serve(async req=>{
 if(req.headers.get('origin')!==origin)return response({error:'Request denied'},403);
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return response({error:'Method denied'},405);
 try{
 const secret=Deno.env.get('TURNSTILE_SECRET_KEY'),url=Deno.env.get('SUPABASE_URL'),key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
 if(!secret||!url||!key)return response({error:'Unavailable'},503);
 const reader=req.body?.getReader();if(!reader)return response({error:'Invalid request'},400);
 const chunks:Uint8Array[]=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>300000){await reader.cancel();return response({error:'Invalid request'},413)}chunks.push(value)}
 const raw=new Uint8Array(size);let offset=0;for(const chunk of chunks){raw.set(chunk,offset);offset+=chunk.length}
 const body=JSON.parse(new TextDecoder().decode(raw)),token=body?.turnstileToken,p=body?.payload;
 if(typeof token!=='string'||!token||token.length>2048||!p||typeof p!=='object')return response({error:'Invalid request'},400);
 const check=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret,response:token}),signal:AbortSignal.timeout(8000)});
 if(!check.ok)return response({error:'Verification unavailable'},503);
 const verdict=await check.json();
 if(verdict.success!==true||verdict.hostname!=='daicommunitymalaysia.com'||verdict.action!=='member_intake')return response({error:'Verification failed'},403);
 const allowed=['p_kind','p_name','p_email','p_phone','p_age','p_card','p_message','p_photo','p_consent'];
 const payload=Object.fromEntries(allowed.map(k=>[k,p[k]??null]));
 const db=await fetch(url+'/rest/v1/rpc/dcm_member_submit',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(10000)});
 if(!db.ok)return response({error:'Request unavailable'},400);
 const receipt=await db.json();if(typeof receipt!=='string'||!/^[0-9a-f-]{36}$/i.test(receipt))return response({error:'Request unavailable'},502);
 return response(receipt);
 }catch{return response({error:'Request unavailable'},400)}
});
