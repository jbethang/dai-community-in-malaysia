const origin='https://daicommunitymalaysia.com';
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'apikey, content-type','Cache-Control':'no-store','Vary':'Origin','Content-Type':'application/json'};
const reply=(status:number)=>new Response(null,{status,headers});
// Public, write-only telemetry. The publishable key is not a secret.
const allowedKey="sb_publishable_rJxpAMMyWzZTB5pkaxlc9A_TZHZZJTU";
Deno.serve(async req=>{
 if(req.headers.get('origin')!==origin)return reply(403);
 if(req.method==='OPTIONS')return reply(204);
 if(req.method!=='POST'||req.headers.get('apikey')!==allowedKey)return reply(403);
 try{
 const reader=req.body?.getReader();if(!reader)return reply(400);
 let size=0;const chunks=[];
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>1024){await reader.cancel();return reply(413)}chunks.push(value)}
 const raw=new Uint8Array(size);let start=0;for(const chunk of chunks){raw.set(chunk,start);start+=chunk.length}
 const data=JSON.parse(new TextDecoder().decode(raw));
 if(!['mobile','tablet','desktop'].includes(data?.device)||!['home','announcements','about','activities'].includes(data?.event)||typeof data?.new_visit!=='boolean')return reply(400);
 const url=Deno.env.get('SUPABASE_URL'),key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');if(!url||!key)return reply(503);
 // Country supplied by the hosting gateway; never read or forward a raw IP.
 const code=req.headers.get('cf-ipcountry')?.toUpperCase()||'ZZ';
 const valid=(s:unknown):s is string=>typeof s==='string'&&/^[A-Z]{2}$/.test(s)&&s!=='XX'&&s!=='ZZ';
 // Same-origin Cloudflare country code is a best-effort fallback, not an authentication signal.
 const country=valid(code)?code:valid(data?.country)?data.country:'ZZ';
 const r=await fetch(url+'/rest/v1/rpc/dcm_analytics_record_country',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({p_device:data.device,p_event:data.event,p_new_visit:data.new_visit,p_country:country}),signal:AbortSignal.timeout(5000)});
 if(!r.ok)return reply(503);
 return reply((await r.json())===true?204:429);
 }catch{return reply(400)}
});
