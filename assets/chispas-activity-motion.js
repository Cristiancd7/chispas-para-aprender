(() => {
  'use strict';
  const paths={
    reading:'<path d="M5 8c5-2 9-1 13 2v16c-4-3-8-4-13-2zm26 0c-5-2-9-1-13 2v16c4-3 8-4 13-2z"/><path d="M9 13l5 2m8 0 5-2"/>',
    patterns:'<circle cx="8" cy="18" r="4"/><path d="M14 22l5-9 5 9z"/><rect x="27" y="14" width="5" height="8" rx="1"/>',
    numbers:'<rect x="7" y="17" width="5" height="12" rx="1"/><rect x="16" y="11" width="5" height="18" rx="1"/><rect x="25" y="5" width="5" height="24" rx="1"/>',
    science:'<path d="M14 6h8m-6 0v9L8 27q-2 4 3 4h14q5 0 3-4l-8-12V6M12 23h12"/><circle cx="18" cy="27" r="1"/>',
    language:'<path d="M6 8h24v16H17l-7 5v-5H6zM11 14h14m-14 5h10"/>',
    attention:'<circle cx="17" cy="16" r="9"/><path d="m24 23 7 7M14 13h6m-3-3v6"/>',
    creativity:'<path d="m10 27 4-1 15-15-5-5-15 15-1 7zm11-18 5 5M7 31h22"/>',
    control:'<path d="M5 18h26M5 18l6-6m-6 6 6 6m20-6-6-6m6 6-6 6"/>'
  };
  const groups={
    lectura:'reading',silabas:'reading',fonetico:'reading',secuencias:'patterns',formas:'patterns',matematicas:'numbers',numeros:'numbers',logica:'patterns',ciencias:'science',ingles:'language',emociones:'language',atencion:'attention',memoria:'attention',trazos:'creativity',creatividad:'creativity',lateralidad:'control',coordinacion:'control'
  };
  function mount(){
    const doc=document.documentElement, game=document.getElementById('game'), catalog=document.getElementById('activity-results');
    if(!game||!catalog)return;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)'), active=()=>!reduce.matches&&!['simple','calm','contrast'].some(c=>doc.classList.contains(c));
    const anim=(el,frames,ms)=>{
      if(!active()||!el?.animate||el.hidden)return;
      const effect=el.animate(frames,{duration:ms,easing:'ease-out'});
      effects.add(effect);effect.onfinish=effect.oncancel=()=>effects.delete(effect);
    };
    const effects=new Set();
    const fade=(el,ms=210)=>anim(el,[{opacity:.68},{opacity:1}],ms);
    const mark='data-chis-motion';
    function enhance(){
      if(game.hidden)return;
      const panel=game.querySelector(':scope > .panel');
      if(!panel||panel.hasAttribute(mark))return;
      panel.setAttribute(mark,'');
      const a=typeof session!=='undefined'?session?.activity:null;
      if(!a||a.id?.includes('spotlight')||panel.querySelector('[class*="spotlight"]'))return;
      const board=panel.querySelector('.study-board');
      if(board&&!board.querySelector('img,svg,canvas,.activity-scene,.big-word,.math-bricks,.steps-intro,.lesson-teach')){
        const kind=groups[a.category]||(!a.category?'reading':'');
        if(kind){
          const figure=document.createElement('span');
          figure.className='chis-motion-symbol';figure.setAttribute('aria-hidden','true');
          figure.innerHTML='<svg viewBox="0 0 36 36" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+paths[kind]+'</svg>';
          panel.querySelector('.study-copy h1')?.before(figure);
        }
      }
      ['.study-board','.champion-mark'].forEach(s=>fade(panel.querySelector(s)));
    }
    new MutationObserver(records=>{
      if(game.hidden)return;
      enhance();
      const f=game.querySelector('#feedback');
      if(!f||f.hidden||!records.some(r=>r.target===f))return;
      const a=typeof session!=='undefined'?session?.activity:null;
      if(a?.id?.includes('spotlight'))return;
      fade(f,260);
    }).observe(game,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class']});
    new MutationObserver(()=>{
      if(catalog.closest('[hidden]'))return;
      [...catalog.querySelectorAll('.catalog-card')].forEach((card,i)=>{
        if(card.hasAttribute(mark))return;card.setAttribute(mark,'');if(i<6)fade(card.querySelector('.catalog-art'),190+i*14);
      });
    }).observe(catalog,{childList:true});
    game.addEventListener('click',event=>{
      const b=event.target.closest?.('#play-area button');
      if(!b||b.disabled||b.getAttribute('aria-disabled')==='true')return;
      const a=typeof session!=='undefined'?session?.activity:null;
      if(!a||a.id?.includes('spotlight'))return;
      anim(b,[{filter:'brightness(.89)'},{filter:'brightness(1)'}],175);
    },true);
    const clear=()=>{if(!active())for(const effect of effects)effect.cancel();};
    reduce.addEventListener?.('change',clear);
    new MutationObserver(clear).observe(doc,{attributes:true,attributeFilter:['class']});
    enhance();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
