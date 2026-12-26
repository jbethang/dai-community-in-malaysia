'use strict';
const search=document.getElementById('resourceSearch'),cards=[...document.querySelectorAll('#resources article')],empty=document.getElementById('noResources');
search.addEventListener('input',()=>{const q=search.value.trim().toLowerCase();let n=0;for(const c of cards){const match=(c.dataset.search+' '+c.textContent).toLowerCase().includes(q);c.hidden=!match;n+=Number(match)}empty.hidden=!!n});
