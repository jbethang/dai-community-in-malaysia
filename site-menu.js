'use strict';
(() => {
 const menu=document.getElementById('siteMenu'),trigger=document.getElementById('menuButton'),close=document.getElementById('menuClose'),settings=document.getElementById('drawerSettings');
 if(!menu||!trigger||typeof menu.showModal!=='function')return;
 document.documentElement.classList.add('has-site-menu');trigger.hidden=false;
 function syncClosed(){if(menu.open)return;trigger.setAttribute('aria-expanded','false');document.body.classList.remove('drawer-open');trigger.focus({preventScroll:true})}
 function hide(){if(menu.open)menu.close();syncClosed()}
 trigger.addEventListener('click',()=>{
  if(menu.open)return;
  trigger.setAttribute('aria-expanded','true');menu.showModal();document.body.classList.add('drawer-open');close.focus();
 });
 close.addEventListener('click',hide);
 menu.addEventListener('cancel',e=>{e.preventDefault();hide()});
 menu.addEventListener('close',syncClosed);
 menu.addEventListener('click',e=>{
  if(e.target===menu){const r=menu.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hide()}
  if(e.target.closest('a[href]'))hide();
 });
 settings.addEventListener('click',()=>{hide();const panel=document.getElementById('settingsPanel'),button=document.getElementById('settingsButton');if(panel.hidden)button.click();panel.scrollIntoView({block:'start'});});
 document.querySelectorAll('#siteMenu details').forEach(group=>group.addEventListener('toggle',()=>{if(group.open)document.querySelectorAll('#siteMenu details[open]').forEach(other=>{if(other!==group)other.open=false})}));
})();
