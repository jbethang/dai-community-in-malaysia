(function(root){
'use strict';
async function verify(api,initial){
 const token=initial?.access_token;if(!token)throw Error('Sign-in failed.');
 const user=await api.account(token);
 let factor=(user.factors||[]).find(f=>f.factor_type==='totp'&&f.status==='verified'),secret='';
 if(!factor){
   if(await api.mfaAllowed(token)!==true)throw Error('Contact the owner for supervised authenticator setup.');
   const e=await api.mfaEnroll(token);if(!e?.id||!e?.totp?.secret)throw Error('Setup failed.');
   factor={id:e.id};secret=e.totp.secret;
 }
 const challenge=await api.mfaChallenge(token,factor.id);
 const code=root.prompt(secret?'Add this private time-based setup key in your authenticator app, then enter its current six-digit code.\n\n'+secret:'Enter your authenticator six-digit code.');
 secret='';
 if(!code||!/^\d{6}$/.test(code.trim()))throw Error('Verification cancelled or invalid.');
 const result=await api.mfaVerify(token,factor.id,challenge.id,code.trim());
 if(!result?.access_token||!Number.isFinite(result.expires_in)||result.expires_in<=0)throw Error('Verification failed.');
 return {...result,user:result.user||initial.user||user};
}
function idleLock(onLock,minutes=10){
 let timer=null,expires=0,lastActivity=0,active=false;
 function stop(){active=false;expires=0;if(timer!==null)root.clearTimeout(timer);timer=null}
 function touch(){if(!active)return;if(timer!==null)root.clearTimeout(timer);
 const now=Date.now();if(now-lastActivity>=minutes*60000){stop();onLock();return}lastActivity=now;
 const ms=Math.min(expires-now,minutes*60000);if(ms<=0){stop();onLock();return}
 timer=root.setTimeout(()=>{stop();onLock()},ms)}
 function start(seconds){stop();if(!Number.isFinite(seconds)||seconds<=0)throw Error('Invalid session');active=true;lastActivity=Date.now();expires=lastActivity+seconds*1000;touch()}
 for(const e of ['pointerdown','keydown','scroll','touchstart'])root.addEventListener(e,touch,{passive:true});
 root.addEventListener('pagehide',()=>{if(active){stop();onLock()}});
 return {start,stop};
}
const v={verify,idleLock};if(typeof module==='object'&&module.exports)module.exports=v;else root.DCM_SECURITY=Object.freeze(v)
})(typeof window!=='undefined'?window:globalThis);
