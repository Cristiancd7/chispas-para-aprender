(()=>{
 const group=document.querySelector('.language-tabs'),input=document.querySelector('#find-game');
 const cards=Array.from(document.querySelectorAll('article[data-language]')),empty=document.querySelector('#no-games');
 if(!group||!input||!empty)return;
 group.hidden=false;
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 const labels=cards.map(c=>norm(c.innerText+' '+c.dataset.alias));
 function update(){
   const filter=group.querySelector('[aria-pressed=true]').dataset.arcadeLang;
   const words=norm(input.value).split(/\s+/);
   cards.forEach((c,i)=>c.hidden=(filter!=='all'&&filter!==c.dataset.language)||!words.every(w=>labels[i].includes(w)));
   const n=cards.filter(c=>!c.hidden).length;
   document.getElementById('arcade-count').textContent=n+(n===1?' game available':' games available');
   empty.hidden=!!n;
 }
 group.addEventListener('click',e=>{
   const btn=e.target.closest('[data-arcade-lang]');if(!btn)return;
   group.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));update();
 });
 input.addEventListener('input',update);
 input.addEventListener('keydown',e=>{if(e.key==='Enter'){const found=cards.filter(c=>!c.hidden);if(found.length===1)found[0].querySelector('.play').click()}});
 empty.querySelector('button').onclick=()=>{input.value='';group.querySelector('[data-arcade-lang=all]').click();input.focus()};
 document.querySelector('.grid').addEventListener('click',e=>{const card=e.target.closest('article');if(!card||!e.target.closest('.play'))return;try{sessionStorage.setItem('chis-game-search',JSON.stringify([card.id,input.value]))}catch{}});
 try{const [id,term]=JSON.parse(sessionStorage.getItem('chis-game-search')||'[]');if(location.hash==='#'+id)input.value=term||''}catch{}
 update();
})();