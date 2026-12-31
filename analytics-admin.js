(function(root){
'use strict';
const el=id=>document.getElementById(id);
const number=n=>Number.isFinite(Number(n))?Math.max(0,Number(n)):0;
const label={mobile:'Mobile',tablet:'Tablet',desktop:'Computer',announcements:'Announcements',about:'About us',activities:'Activities'};
let current=0;
function clear(){current++;for(const id of ['analyticsStats','analyticsDays','analyticsDevices','analyticsSections','analyticsCountries'])el(id)?.replaceChildren();if(el('analyticsStatus'))el('analyticsStatus').textContent='';}
function node(tag,text){const e=document.createElement(tag);if(text!=null)e.textContent=text;return e}
function stats(d){const target=el('analyticsStats');target.replaceChildren();for(const [title,val] of [['Page views',d.pageviews],['Estimated visits',d.estimated_visits]]){const box=node('div');box.className='inbox-stat';box.append(node('strong',number(val).toLocaleString()),node('small',title));target.append(box)}}
function countryName(code){if(code==='ZZ')return 'Unknown / not recorded';try{return new Intl.DisplayNames(['en'],{type:'region'}).of(code)||code}catch{return code}}
function bars(id,rows,key,val){const target=el(id);if(!target)return;target.replaceChildren();if(!Array.isArray(rows)||!rows.length||rows.every(r=>number(r[val])===0)){target.append(node('p','No recorded activity yet.'));return}
const max=Math.max(1,...rows.map(r=>number(r[val])));for(const r of rows){const li=node('div');li.className='analytics-row';const name=String(r[key]??'');const display=key==='country'?countryName(name):label[name]||name;li.append(node('span',display));const progress=node('progress');progress.max=max;progress.value=number(r[val]);progress.setAttribute('aria-label',display+' activity');li.append(progress,node('strong',number(r[val]).toLocaleString()));target.append(li)}}
async function load(config,access,days){
 const rev=++current, status=el('analyticsStatus');if(!status||!config||!access)return;status.textContent='Loading analytics…';
 try{const r=await fetch(config.url+'/rest/v1/rpc/dcm_analytics_report',{method:'POST',headers:{apikey:config.key,Authorization:'Bearer '+access,'Content-Type':'application/json'},body:JSON.stringify({p_days:days}),cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
 if(!r.ok)throw Error('Analytics unavailable or not authorised.');const d=await r.json();if(rev!==current)return;if(!d||!Array.isArray(d.days))throw Error('Unexpected report');
 stats(d);bars('analyticsDays',d.days,'day','pageviews');bars('analyticsDevices',d.devices,'device','pageviews');bars('analyticsSections',d.sections,'section','clicks');bars('analyticsCountries',d.countries,'country','pageviews');
 status.textContent=d.start_date+' – '+d.end_date+' · Malaysia time. '+(number(d.pageviews)?'Updated just now.':'No visits recorded yet.');
 }catch{if(rev===current){clear();el('analyticsStatus').textContent='Analytics unavailable. Refresh or sign in again.'}}
}
root.DCM_ANALYTICS=Object.freeze({load,clear})
})(window);
