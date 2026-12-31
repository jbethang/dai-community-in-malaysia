/* Original badge and racket-tail birds, animated on a transparent canvas.
   Lazy assets, no audio, external requests, persistent identifiers or loop. */
(() => {
  'use strict';
  const stage=document.getElementById('logoFlightStage'),canvas=document.getElementById('logoFlightCanvas'),motion=document.getElementById('connectionMotion');
  if (!stage||!canvas||!canvas.getContext) return;
  const loginMode=stage.dataset.logoContext==='login',speed=loginMode?1.4:1;
  const ctx=canvas.getContext('2d',{alpha:true});
  if (!ctx) return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const slow=()=>Boolean(navigator.connection&&(navigator.connection.saveData||/^(slow-2g|2g)$/.test(navigator.connection.effectiveType||'')));
  const root='assets/logo-flight/';
  const load=name=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=root+name+'.webp'});
  let assets=null,loading=false,finished=false,failed=false,visible=false,frame=0,elapsed=0,last=0,explicit=false;
  const bounds=[{start:.30,end:3.85,points:[[-275,620],[70,440],[350,350],[545,315]]},{start:.80,end:4.27,points:[[1276,130],[1050,-8],[830,80],[617,315]]}];
  const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  const mix=(a,b,t)=>a+(b-a)*t;
  const cubic=(p,t)=>{const q=1-t;return [0,1].map(k=>q*q*q*p[0][k]+3*q*q*t*p[1][k]+3*q*t*t*p[2][k]+t*t*t*p[3][k])};
  function wing(phase,side,spread) {
    const sin=Math.sin(phase),angle=side===1?-1.85+1.25*sin:.90-.80*sin;
    const length=(side===1?190:155)*spread,width=(side===1?100:78)*spread;
    if(length<3)return;
    const ux=-Math.cos(angle),uy=Math.sin(angle),vx=-uy,vy=ux;
    const p=(u,v)=>[-12+ux*u*length+vx*v*width,15+uy*u*length+vy*v*width];
    ctx.beginPath();ctx.moveTo(...p(0,0));ctx.bezierCurveTo(...p(.28,-.85),...p(.76,-1.20),...p(1.04,-.46));
    for(const f of [[1.08,-.12],[.98,.01],[1.02,.27],[.89,.19],[.90,.49],[.75,.34],[.77,.66],[.59,.46],[.61,.78],[.38,.54],[.28,.77]])ctx.lineTo(...p(...f));
    ctx.bezierCurveTo(...p(.01,.58),...p(-.08,.20),...p(0,0));ctx.closePath();ctx.fillStyle=side===1?'#124e31':'#0d3623';ctx.fill();
    ctx.strokeStyle='#316b40';ctx.lineWidth=2;
    for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(...p(.10+i*.09,-.20+i*.03));ctx.bezierCurveTo(...p(.50,-.38+i*.08),...p(.75,-.24+i*.14),...p(1.01-i*.105,-.13+i*.145));ctx.stroke()}
  }
  function bird(n,t) {
    const b=bounds[n],u=(t-b.start)/(b.end-b.start);
    if(u<0)return;
    const rest=u>=1,[x,y]=rest?b.points[3]:cubic(b.points,1-(1-u)**1.25);
    const land=smooth((u-.68)/.32),phase=2*Math.PI*(3.65*(t-b.start)-.40*(t-b.start)**2/(b.end-b.start))+n*1.3;
    const spread=rest?0:(.86+.14*Math.sin(phase))*(1-land),rotation=rest?0:mix(48,0,land)-6*Math.sin(phase)*spread,scale=rest?1:mix(.68,1,smooth(u));
    const turn=n===1&&!rest?smooth((u-.72)/.26):1;
    const mirror=turn<.5?-1:1,compression=Math.max(.11,Math.abs(Math.cos(Math.PI*turn)));
    ctx.save();if(loginMode&&!rest){ctx.shadowColor='rgba(239,221,166,.68)';ctx.shadowBlur=5;}ctx.translate(x,y);ctx.scale(scale*mirror*compression,scale);ctx.rotate(rotation*Math.PI/180);
    wing(phase,-1,spread);wing(phase,1,spread);ctx.drawImage(assets[n+2],-420,-420,840,840);ctx.restore();
  }
  // The text is part of the original raster artwork: reveal the whole outer
  // ring (including every letter) and the green inner disc independently.
  // No retyping, warping or substitution of the official lettering.
  function badgeIntro(t) {
    const u=smooth(t/1.35),cX=541,cY=481,r=300;
    if(t>=1.35){ctx.drawImage(assets[0],0,0,1056,992);return}
    ctx.save();ctx.globalAlpha=smooth((t-.05)/.58);ctx.translate(cX,cY);ctx.rotate(-.65*(1-u));ctx.scale(.91+.09*u,.91+.09*u);ctx.translate(-cX,-cY);
    ctx.beginPath();ctx.rect(-10,-10,1076,1012);ctx.arc(cX,cY,r,0,2*Math.PI);ctx.clip('evenodd');
    ctx.drawImage(assets[0],0,0,1056,992);ctx.restore();
    const inner=smooth((t-.12)/1.18);
    ctx.save();ctx.globalAlpha=smooth((t-.12)/.65);ctx.translate(cX,cY);ctx.scale(.80+.20*inner,.80+.20*inner);ctx.translate(-cX,-cY);
    ctx.beginPath();ctx.arc(cX,cY,r+.4,0,2*Math.PI);ctx.clip();ctx.drawImage(assets[0],0,0,1056,992);ctx.restore();
  }
  function render(t) {
    const px=Math.max(320,Math.min(900,Math.round(stage.clientWidth*Math.min(devicePixelRatio||1,2.5))));
    if(canvas.width!==px||canvas.height!==px){canvas.width=px;canvas.height=px;}
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,px,px);ctx.scale(px/1080,px/1080);
    const scale=mix(.88,.975,smooth(t/4.7));
    ctx.translate(540,540);ctx.scale(scale,scale);ctx.translate(-528,-496);
    if(t<4.72){
      badgeIntro(t);bird(0,t);bird(1,t);
      const fade=smooth((t-4.27)/.45);if(fade>0){ctx.globalAlpha=fade;ctx.drawImage(assets[1],0,0,1056,992);ctx.globalAlpha=1}
    }else ctx.drawImage(assets[1],0,0,1056,992);
    if(t>4.75&&t<5.65){
      const v=(t-4.75)/.9,center=-250+1500*v,g=ctx.createLinearGradient(center-80,180,center+80,820);
      g.addColorStop(0,'#ffffff00');g.addColorStop(.5,'rgba(255,255,255,'+(.14*Math.sin(Math.PI*v))+')');g.addColorStop(1,'#ffffff00');
      ctx.globalCompositeOperation='source-atop';ctx.fillStyle=g;ctx.fillRect(0,0,1056,992);ctx.globalCompositeOperation='source-over';
    }
  }
  function still(state='still'){cancelAnimationFrame(frame);frame=0;last=0;canvas.hidden=true;stage.dataset.state=state}
  function eligible(){return !finished&&!failed&&visible&&stage.getClientRects().length>0&&!document.hidden&&motion?.getAttribute('aria-pressed')!=='true'&&(!reduce.matches||explicit)&&(!slow()||explicit)}
  function tick(now) {
    frame=0;
    if(!eligible()){last=0;if(elapsed>0&&!finished)stage.dataset.state='paused';return}
    if(last)elapsed+=Math.min((now-last)/1000,.1)*speed;
    last=now;render(elapsed);
    if(elapsed>=5.65){finished=true;still('complete');return}
    frame=requestAnimationFrame(tick);
  }
  async function sync(){
    if(!eligible()){
      cancelAnimationFrame(frame);frame=0;last=0;
      if(reduce.matches&&!explicit||slow()&&!explicit){still('still');return}
      if(elapsed>0&&!finished)stage.dataset.state='paused';
      return;
    }
    if(!assets){
      if(loading)return;loading=true;
      try{assets=await Promise.all(['blank','final','bird-0','bird-1'].map(load))}
      catch{failed=true;still();return}
      finally{loading=false}
    }
    if(!eligible()||frame)return;
    render(elapsed);canvas.hidden=false;stage.dataset.state='playing';last=0;frame=requestAnimationFrame(tick);
  }
  motion?.addEventListener('click',()=>{explicit=motion.getAttribute('aria-pressed')==='false';sync()});
  reduce.addEventListener?.('change',()=>{explicit=false;sync()});
  navigator.connection?.addEventListener?.('change',sync);
  document.addEventListener('visibilitychange',sync);
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{threshold:.2}).observe(stage);
  else{visible=true;sync()}
})();
