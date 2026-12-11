(()=>{
'use strict';
const titles={anagram:'Letras revueltas',wheel:'Rueda de sorpresas',boxes:'Cajas sorpresa',reorder:'Ponlo en orden',quiz:'Desafío de preguntas',sort:'Cada cosa en su grupo',match:'Conecta las parejas',flash:'Tarjetas de repaso','draw-cards':'Mazo sorpresa',cloze:'Completa la frase','clear-match':'Parejas que desaparecen','flip-cards':'Fichas giratorias',memory:'Memoria de parejas',observe:'Mira y recuerda','true-false-simple':'Verdadero o falso',write:'Escribe la respuesta'};
const norm=s=>String(s??'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('es');
const words=s=>String(s??'').trim().split(/\s+/).filter(Boolean);
const unique=xs=>[...new Map(xs.filter(x=>norm(x)).map(x=>[norm(x),String(x)])).values()];
const mix=xs=>{const copy=Array.from(xs);for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;};
const elt=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el;};
const button=(txt,fn,cls='')=>{const el=elt('button','csb-btn'+(cls?' '+cls:''),txt);el.type='button';el.addEventListener('click',fn);return el;};
// Only known, exact visual vocabulary. No arbitrary drawing for an unknown term.
const illustrated=new Set(['agua','luna','sol','nube','flor','mariposa','abeja','pato','perro','gato','oso','casa','pelota','pera','piña','uva','manzana','zanahoria','rojo','verde','azul','amarillo']);
const withIllustration=(el,label)=>{
  el.textContent=label;
  const key=norm(label);
  if(illustrated.has(key)&&typeof window.artKey==='function'&&window.artKey(key)===key&&typeof window.wordArtUrl==='function'){
    try{
      const img=elt('img','csb-word-art');img.src=window.wordArtUrl(key);img.alt='';img.width=65;img.height=65;
      el.prepend(img);
    }catch{/* A missing illustration leaves only the literal label. */}
  }
  return el;
};
const usable=item=>item&&typeof item==='object'&&(norm(item.prompt)||norm(item.answer));
const options=item=>Array.isArray(item?.options)?item.options.map(String).filter(s=>norm(s)).slice(0,18):[];
const letterPieces=s=>Array.from(String(s??'').normalize('NFC')).filter(x=>!/\s/.test(x));
const mapType=type=>({magnetic:'reorder','correct-order':'reorder','match-or-not':'match-boolean','quick-sort':'sort','rotating-cards':'flip-cards',sequence:'reorder',magnets:'reorder'}[type]??type);
function mount(host,{type,items,onComplete=()=>{}}={}){
 if(!host)return ()=>{};
 type=mapType(type);
 const data=Array.isArray(items)?items.filter(usable).slice(0,24).map(q=>({prompt:String(q.prompt??''),answer:String(q.answer??''),options:options(q)})):[];
 let index=0,correct=0,dispose=false,done=false,cleanup=()=>{},drawn=[];
 const root=elt('section','csb');root.dataset.type=type||'';host.replaceChildren(root);
 const top=elt('header','csb-top'),marker=elt('p','csb-kicker','Taller de Chispas'),heading=elt('h2','csb-heading',titles[type]||'Actividad de Chispas'),counter=elt('p','csb-count');
 heading.tabIndex=-1;top.append(marker,heading,counter);root.append(top);
 const board=elt('div','csb-board'),status=elt('p','csb-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.hidden=true;root.append(board,status);
 const tell=(message,mood='')=>{status.textContent=message;status.dataset.mood=mood;status.hidden=!message;};
 const clear=()=>{cleanup();cleanup=()=>{};board.replaceChildren();tell('');};
 const quit=()=>{if(dispose)return;dispose=true;cleanup();root.remove();};
 const finish=(total=data.length)=>{
   if(dispose||done)return;
   done=true;clear();counter.textContent='Actividad completa';
   const review=['wheel','boxes','flash','draw-cards','flip-cards'].includes(type);
   board.append(elt('p','csb-finish',review?'¡Terminaste el repaso!':'¡Terminaste el desafío!'),elt('p','csb-hint',review?('Exploraste '+total+' de '+total+' elementos.'):(correct+' de '+total+' correctas.')));
   heading.focus();onComplete({correct,total});
 };
 const title=(value)=>{const el=elt('h3','csb-prompt',value);board.append(el);return el;};
 const hint=value=>board.append(elt('p','csb-hint',value));
 const setProgress=(n,total=data.length)=>{counter.textContent='Reto '+n+' de '+total;};
 const next=(right,wanted)=>{
   if(dispose||done)return;
   correct+=Number(right);tell(right?'¡Bien hecho!':wanted?('La respuesta es: '+wanted):'¡Sigue practicando!',right?'yes':'no');
   board.querySelectorAll('button,input').forEach(x=>x.disabled=true);
   let go=button(index+1===data.length?'Ver resultado':'Siguiente reto',()=>{index++;drawRound();},'csb-primary');board.append(go);go.focus();
 };
 const deckMark=(count,total)=>{counter.textContent=count+' de '+total+' encontrados';};
 function choice(q,isBool=false,byGroups=false){
   title(q.prompt||'Elige la opción correcta');
   if(byGroups)hint('Elige el grupo al que pertenece.');
   const list=mix(unique([...(isBool?['Verdadero','Falso']:q.options),...(isBool?[]:[q.answer])]));
   if(list.length<2){hint('Esta pregunta necesita al menos dos opciones.');board.append(button('Saltar pregunta',()=>next(false,'')));return;}
   const grid=elt('div','csb-choices');board.append(grid);
   list.forEach(x=>grid.append(button(x,()=>next(norm(x)===norm(q.answer),q.answer),'csb-chip')));
 }
 function typed(q){
   title(q.prompt||'Escribe lo que falta.');
   const form=elt('form','csb-typed'),label=elt('label','csb-field','Tu respuesta'),input=elt('input','csb-input'),submit=elt('button','csb-btn csb-primary','Comprobar');
   input.required=true;input.maxLength=300;input.autocomplete='off';submit.type='submit';
   label.append(input);form.append(label,submit);board.append(form);
   form.addEventListener('submit',event=>{event.preventDefault();if(!norm(input.value)){tell('Escribe una respuesta primero.');return;}
   next(norm(input.value)===norm(q.answer),q.answer);});
 }
 function pieces(q){
   const anagram=type==='anagram',cloze=type==='cloze';
   const line=q.prompt|| (anagram?'Forma la palabra':cloze?'Completa los espacios':'Pon todas las piezas en orden');
   title(line);hint('Toca cada ficha para ponerla en su lugar. Toca una ficha elegida para devolverla.');
   let target=anagram?letterPieces(q.answer):type==='cloze'?[q.answer]:q.answer&&q.answer.includes('|')?q.answer.split('|').map(x=>x.trim()):words(q.answer);
   if(!anagram&&!cloze&&q.options.length>1)target=q.options;
   target=target.filter(s=>norm(s));
   if(!target.length){board.append(button('Saltar pregunta',()=>next(false,'')));return;}
   const candidates=mix(cloze?unique([...q.options,...target]):target).map((val,id)=>({val,id}));
   const picked=[];
   const tray=elt('div','csb-tray'),pool=elt('div','csb-pool');tray.setAttribute('aria-label','Fichas seleccionadas');pool.setAttribute('aria-label','Fichas disponibles');
   const check=button('Comprobar',()=>{const result=picked.map(it=>norm(it.val));next(result.every((s,i)=>s===norm(target[i])),target.join(anagram?'':' '));},'csb-primary');
   function paint(focusIndex){
     tray.replaceChildren();pool.replaceChildren();
     if(!picked.length)tray.append(elt('span','csb-empty','Aquí aparecen tus fichas'));
     picked.forEach((it,i)=>{const x=button(it.val,()=>{picked.splice(i,1);paint(it.id);},'csb-chip');x.setAttribute('aria-label','Quitar '+it.val);tray.append(x);});
     candidates.forEach(it=>{const x=button(it.val,()=>{if(picked.length<target.length){picked.push(it);paint();(pool.querySelector('button:not([disabled])')||check).focus();}},'csb-chip');
     x.dataset.num=String(it.id);x.disabled=picked.includes(it)||picked.length===target.length;pool.append(x);});
     check.disabled=picked.length!==target.length;
     if(focusIndex!==undefined)pool.querySelector('[data-num="'+focusIndex+'"]')?.focus();
   }
   board.append(tray,pool,check);paint();
 }
 function drawRound(){
   clear();if(index>=data.length){finish();return;}
   setProgress(index+1);
   const q=data[index];
   if(type==='write')typed(q);
   else if(['anagram','reorder','cloze'].includes(type))pieces(q);
   else choice(q,type==='true-false-simple'||type==='match-boolean',type==='sort');
 }
 function flipCards(){
   title('Voltea las fichas');hint('Cada ficha tiene una pista en un lado y su respuesta en el otro.');
   const marked=new Set(),grid=elt('div','csb-flip-grid'),check=button('Terminar el repaso',()=>{correct=data.length;finish();},'csb-primary');
   check.disabled=true;
   const progress=()=>{counter.textContent=marked.size+' de '+data.length+' exploradas';};
   data.forEach((q,i)=>{
     const b=button(q.prompt||('Ficha '+(i+1)),()=>{
       const flip=b.dataset.side!=='reverse';b.dataset.side=flip?'reverse':'front';label.textContent=flip?(q.answer||q.prompt):(q.prompt||('Ficha '+(i+1)));
       b.setAttribute('aria-pressed',String(flip));face.textContent=flip?'Respuesta':'Pista';
       if(flip)marked.add(i);check.disabled=marked.size!==data.length;progress();
     },'csb-flip');
     b.replaceChildren();b.dataset.side='front';b.setAttribute('aria-pressed','false');
     const face=elt('span','csb-face','Pista'),label=elt('span','csb-flip-text',q.prompt||('Ficha '+(i+1)));b.append(face,label);grid.append(b);
   });
   board.append(grid,check);progress();
 }
 function deck(){
   const isFlash=type==='flash',isBoxes=type==='boxes',isWheel=type==='wheel';
   const order=isWheel||type==='draw-cards'?mix(data.map((_,i)=>i)):data.map((_,i)=>i);
   const revealed=new Set();let pos=0;
   const display=elt('div','csb-display'),controls=elt('div','csb-controls');board.append(display,controls);
   const progress=()=>{counter.textContent=revealed.size+' de '+data.length+' explorados';};
   const complete=()=>{correct=data.length;finish();};
   if(isBoxes){
     title('Abre las cajas');hint('Cada caja guarda una sorpresa. Puedes volver a leerla.');
     const panel=elt('div','csb-boxes'),finishBtn=button('Terminar',complete,'csb-primary');finishBtn.disabled=true;
     const readout=elt('p','csb-display');readout.setAttribute('aria-live','polite');board.append(panel,readout,finishBtn);
     data.forEach((q,i)=>{
       const x=button('Caja '+(i+1),()=>{revealed.add(i);x.dataset.open='yes';x.textContent='Caja '+(i+1)+' · abierta';const content=[q.prompt,q.answer].filter(Boolean).join(' — ');withIllustration(readout,q.answer||q.prompt);if(content!==(q.answer||q.prompt))readout.append(document.createTextNode(' · '+q.prompt));finishBtn.disabled=revealed.size<data.length;progress();},'csb-box');panel.append(x);
     });progress();return;
   }
   if(isWheel){
     const wheel=elt('div','csb-wheel');wheel.setAttribute('aria-hidden','true');display.append(wheel);
     const pointer=elt('span','csb-wheel-pointer','◆');display.append(pointer);
   }
   const announcement=elt('p','csb-deck-card');announcement.setAttribute('aria-live','polite');display.append(announcement);
   const nextBtn=button(isWheel?'Girar la rueda':isFlash?'Siguiente tarjeta':'Sacar una carta',()=>show(), 'csb-primary');
   let flip=null;
   if(isFlash){
     flip=button('Voltear tarjeta',()=>{
       const idx=order[Math.max(0,pos-1)],q=data[idx],on=announcement.dataset.side==='answer';
       if(!on){revealed.add(idx);progress();}withIllustration(announcement,on?q.prompt:(q.answer||q.prompt));announcement.dataset.side=on?'front':'answer';
       if(pos===order.length&&revealed.has(idx)){nextBtn.disabled=false;nextBtn.textContent='Terminar';}
       else nextBtn.disabled=!revealed.has(idx);
     });controls.append(flip);
   }
   controls.append(nextBtn);
   function show(){
     if(pos>=order.length){if(revealed.size===data.length)complete();return;}
     const idx=order[pos++],q=data[idx];
     if(isWheel){const wheel=display.querySelector('.csb-wheel');wheel.style.transform='rotate('+(pos*355+idx*33)+'deg)';}
     announcement.dataset.side='front';withIllustration(announcement,isFlash?q.prompt:(q.answer||q.prompt));if(!isFlash&&q.prompt&&q.answer)announcement.append(document.createTextNode(' · '+q.prompt));
     if(!isFlash)revealed.add(idx);
     nextBtn.disabled=isFlash;
     nextBtn.textContent=pos===order.length&&!isFlash?'Terminar':isWheel?'Girar de nuevo':isFlash?'Siguiente tarjeta':'Sacar otra carta';
     progress();
   }
   if(isFlash)show();else{announcement.textContent=isWheel?'¿Qué te tocará?':'El mazo está listo.';progress();}
 }
 function pairGame(){
   const pairs=data.filter(q=>norm(q.prompt)&&norm(q.answer)).slice(0,12),total=pairs.length,found=new Set();
   if(!total){hint('Agrega al menos una pareja, con una pista y su respuesta.');return;}
   if(type==='memory'){
     title('Voltea dos fichas y encuentra su pareja');
     const grid=elt('div','csb-memory'),tiles=mix(pairs.flatMap((q,i)=>[{i,t:q.prompt},{i,t:q.answer}])),open=[];
     let timer=0;cleanup=()=>clearTimeout(timer);
     tiles.forEach((tile,i)=>{
       const b=button('✦',()=>{
         if(open.length>=2)return;
         withIllustration(b,tile.t);b.dataset.up='true';b.setAttribute('aria-label',tile.t);b.disabled=true;open.push({tile,b,i});
         if(open.length!==2){grid.querySelector('button:not([disabled])')?.focus({preventScroll:true});return;}
         const [a,z]=open;
         if(a.tile.i===z.tile.i){
           found.add(a.tile.i);a.b.dataset.matched=z.b.dataset.matched='true';open.length=0;deckMark(found.size,total);tell('¡Encontraste una pareja!','yes');
           if(found.size===total){correct=total;finish(total);}else grid.querySelector('button:not([disabled])')?.focus({preventScroll:true});
         }else{
           tell('No son pareja. Mira otra vez.','no');
           timer=setTimeout(()=>{open.length=0;[a,z].forEach(({b,i})=>{b.textContent='✦';delete b.dataset.up;b.setAttribute('aria-label','Ficha '+(i+1)+', tapada');b.disabled=false;});a.b.focus({preventScroll:true});},900);
         }
       },'csb-memory-tile');
       b.setAttribute('aria-label','Ficha '+(i+1)+', tapada');grid.append(b);
     });
     board.append(grid);deckMark(0,total);return;
   }
   if(type==='clear-match')title('Encuentra la pareja antes de pasar a la siguiente');
   else title('Une cada pista con su respuesta');
   const panel=elt('div','csb-match'),left=elt('div','csb-stack'),right=elt('div','csb-stack'),deck=mix(pairs.map((_,i)=>i));panel.append(left,right);board.append(panel);
   let selected=type==='clear-match'?0:null;
   function paint(){
     left.replaceChildren();right.replaceChildren();deckMark(found.size,total);
     if(type==='clear-match'){left.append(elt('p','csb-display',pairs[selected].prompt));}
     else pairs.forEach((q,i)=>{
       const el=button(q.prompt,()=>{selected=i;paint();right.querySelector('button:not([disabled])')?.focus();},'csb-chip');
       el.disabled=found.has(i);el.setAttribute('aria-pressed',String(selected===i));left.append(el);
     });
     deck.forEach(i=>{
       if(type==='clear-match'&&found.has(i))return;
       const el=button(pairs[i].answer,()=>{
         if(selected===null){tell('Primero elige una pista.');return;}
         if(norm(pairs[selected].answer)!==norm(pairs[i].answer)){tell('Esta respuesta no coincide. Intenta otra.','no');return;}
         found.add(selected);if(selected!==i){const k=deck.indexOf(i),l=deck.indexOf(selected);[deck[k],deck[l]]=[deck[l],deck[k]];}
         tell('¡Pareja encontrada!','yes');
         if(found.size===total){correct=total;finish(total);return;}
         selected=type==='clear-match'?pairs.findIndex((_,i)=>!found.has(i)):null;paint();(type==='clear-match'?right:left).querySelector('button:not([disabled])')?.focus();
       },'csb-chip');el.disabled=found.has(i);right.append(el);
     });
   }paint();
 }
 function observe(){
   const seen=unique(data.map(q=>q.answer||q.prompt));
   const extras=unique(data.flatMap(q=>q.options)).filter(s=>!seen.some(x=>norm(x)===norm(s))).slice(0,seen.length+4);
   if(!seen.length){hint('Agrega los elementos que se deben recordar.');return;}
   title('Mira y memoriza');hint('Tómate el tiempo que necesites. Luego esconde la lista.');
   const tokens=elt('ul','csb-observe-list');seen.forEach(x=>tokens.append(withIllustration(elt('li','csb-chip'),x)));board.append(tokens);
   board.append(button('Ya los memoricé',()=>{
     clear();title('¿Cuáles viste?');hint('Marca los elementos que estaban en la lista.');
     const pool=elt('div','csb-choices'),picked=new Set();board.append(pool);
     (mix([...seen,...extras])).forEach(x=>{
       const b=button(x,()=>{if(!picked.delete(x))picked.add(x);b.setAttribute('aria-pressed',String(picked.has(x)));},'csb-chip');b.setAttribute('aria-pressed','false');pool.append(withIllustration(b,x));
     });
     board.append(button('Comprobar',()=>{
       const wrong=Array.from(picked).filter(x=>!seen.includes(x)).length;
       correct=Math.max(0,seen.filter(x=>picked.has(x)).length-wrong);finish(seen.length);
     },'csb-primary'));
     pool.querySelector('button')?.focus();
   },'csb-primary'));
   counter.textContent=seen.length+' elementos';
 }
 if(!data.length){hint('Agrega contenido al editor para probar esta actividad.');return quit;}
 if(type==='flip-cards')flipCards();
 else if(['wheel','boxes','flash','draw-cards'].includes(type))deck();
 else if(['memory','match','clear-match'].includes(type))pairGame();
 else if(type==='observe')observe();
 else if(['anagram','reorder','quiz','sort','cloze','write','true-false-simple','match-boolean'].includes(type))drawRound();
 else hint('No se encontró esta plantilla.');
 return quit;
}
window.ChisStudioBasic=Object.freeze({mount,types:Object.freeze([...Object.keys(titles),'magnetic','correct-order','match-or-not','quick-sort','rotating-cards','sequence','magnets'])});
})();
