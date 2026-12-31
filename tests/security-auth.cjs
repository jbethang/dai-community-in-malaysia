'use strict';
const assert=require('node:assert/strict');
const {verify}=require('../security-auth.js');
(async()=>{
 const calls=[];global.prompt=()=> '123456';
 const api={account:async()=>({factors:[{id:'factor',factor_type:'totp',status:'verified'}]}),mfaChallenge:async(t,id)=>{calls.push(['challenge',t,id]);return {id:'challenge'}},mfaVerify:async(t,id,ch,code)=>{calls.push(['verify',t,id,ch,code]);return {access_token:'aal2-session',expires_in:600}}};
 const s=await verify(api,{access_token:'initial',user:{email:'synthetic@example.invalid'}});
 assert.equal(s.access_token,'aal2-session');assert.equal(calls[1][4],'123456');
 await assert.rejects(()=>verify({...api,account:async()=>({factors:[]}),mfaAllowed:async()=>false},{access_token:'initial'}),/supervised/);
 global.prompt=()=>null;await assert.rejects(()=>verify(api,{access_token:'initial'}),/cancelled/);
 console.log('Security auth mock tests passed');
})().catch(e=>{console.error(e);process.exitCode=1});
