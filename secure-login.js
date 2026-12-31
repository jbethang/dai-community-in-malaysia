/* Accessible visibility control only. Authentication remains in the existing app. */
(()=>{'use strict';for(const card of document.querySelectorAll('.secure-login')){
 const form=card.querySelector('form'),input=form?.elements.password,toggle=card.querySelector('.secure-password-toggle');
 if(!input||!toggle)continue;
 const set=show=>{input.type=show?'text':'password';toggle.setAttribute('aria-pressed',String(show));toggle.setAttribute('aria-label',show?'Hide password':'Show password')};
 toggle.addEventListener('click',()=>set(input.type==='password'));form.addEventListener('submit',()=>set(false),true);form.addEventListener('reset',()=>set(false));
 new MutationObserver(()=>{if(card.hidden)set(false)}).observe(card,{attributes:true,attributeFilter:['hidden']});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)set(false)});
}})();
