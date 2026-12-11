(function(){
"use strict";
const kinds=["diagram","word-search","crossword","mosaic","spell","hangman"];
const letters="ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";
const text=(x)=>String(x??"").trim().slice(0,280);
const plain=(x)=>text(x).toUpperCase().replace(/Ñ/g,"§").normalize("NFD").replace(/\p{M}/gu,"").replace(/§/g,"Ñ");
const word=(x)=>plain(x).replace(/[^A-ZÑ]/g,"");
const same=(a,b)=>plain(a).replace(/\s+/g," ")===plain(b).replace(/\s+/g," ");
const el=(tag,value,cls)=>{const n=document.createElement(tag);if(value!=null)n.textContent=value;if(cls)n.className=cls;return n;};
const append=(parent,...nodes)=>(parent.append(...nodes),parent);
function button(value,action,cls){
 const b=el("button",value,cls||"sp-btn");b.type="button";b.addEventListener("click",action);return b;
}
const shuffle=(x)=>{const a=[...x];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const dirs=[[0,1],[1,0],[1,1],[-1,1],[0,-1],[-1,0],[-1,-1],[1,-1]];
const key=(r,c)=>r+","+c;
const move=(r,c,dr,dc,n)=>[r+dr*n,c+dc*n];
function rows(items){
 const seen=new Set();
 return items.map(i=>({clue:text(i.prompt),w:word(i.answer)})).filter(i=>i.w.length>1&&i.w.length<=18&&!seen.has(i.w)&&seen.add(i.w)).slice(0,16);
}
function wordSearch(entries){
 const size=Math.max(8,...entries.map(i=>i.w.length),Math.ceil(Math.sqrt(entries.reduce((n,i)=>n+i.w.length*2,0))));
 for(let pad=0;pad<=5;pad++){
  const n=size+pad,g=Array.from({length:n},()=>Array(n).fill("")), placements=[];
  for(const entry of [...entries].sort((a,b)=>b.w.length-a.w.length)){
   const possible=[];
   for(let r=0;r<n;r++)for(let c=0;c<n;c++)for(const [dr,dc] of dirs){
    const path=[...entry.w].map((_,i)=>move(r,c,dr,dc,i));
    if(path.every(([y,x],i)=>g[y]?.[x]!==undefined&&(!g[y][x]||g[y][x]===entry.w[i])))possible.push(path);
   }
   if(!possible.length)break;
   const path=possible[Math.floor(Math.random()*possible.length)];
   path.forEach(([r,c],i)=>{g[r][c]=entry.w[i];});placements.push({w:entry.w,path});
  }
  if(placements.length===entries.length)return {g:g.map(row=>row.map(c=>c||letters[Math.floor(Math.random()*letters.length)])),placements};
 }
 return null;
}
function crossword(entries){
 const placed=[], remain=[...entries].sort((a,b)=>b.w.length-a.w.length), cells=new Map();
 function put(e,r,c,d){
  const path=[...e.w].map((_,i)=>move(r,c,d,1-d,i));
  path.forEach(([y,x],i)=>{const k=key(y,x),old=cells.get(k);cells.set(k,{l:e.w[i],mask:(old?.mask||0)|(d?2:1)});});
  placed.push({...e,r,c,d,path});
 }
 if(remain.length)put(remain.shift(),0,0,0);
 for(let change=true;change&&remain.length;){
  change=false;
  for(let j=0;j<remain.length;j++){
   const e=remain[j];let best=null;
   for(const [id,cell] of cells){
    const [y,x]=id.split(",").map(Number);
    for(let i=0;i<e.w.length;i++)if(e.w[i]===cell.l)for(const d of [0,1]){
     if(cell.mask&(d?2:1))continue;
     const dr=d,dc=1-d,r=y-i*dr,c=x-i*dc;
     if(cells.has(key(r-dr,c-dc))||cells.has(key(r+e.w.length*dr,c+e.w.length*dc)))continue;
     const path=[...e.w].map((_,n)=>move(r,c,dr,dc,n));
     let links=0;
     const ok=path.every(([a,b],k)=>{
      const cell=cells.get(key(a,b));
      if(cell){if(cell.l!==e.w[k]||(cell.mask&(d?2:1)))return false;links++;return true;}
      return !cells.has(key(a-dc,b-dr))&&!cells.has(key(a+dc,b+dr));
     });
     if(ok&&(!best||links>best.links))best={r,c,d,links};
    }
   }
   if(best){put(e,best.r,best.c,best.d);remain.splice(j--,1);change=true;}
  }
 }
 return {placed,remain,cells};
}
function imageSrc(x){
 const s=String(x||"").trim();
 if(/^data:image\/(?:avif|gif|png|jpe?g|webp);base64,[a-z0-9+/=]+$/i.test(s))return s;
 if(/^blob:/i.test(s))return s;
 if(s&&!/^[a-z][a-z0-9+.-]*:|^\/\/|[\\\u0000-\u001f\u007f]/i.test(s))return s;
 return "";
}
function imageBox(item){
 const wrap=el("div",null,"sp-image");
 const img=el("img");img.alt=text(item.alt)||"Ilustración del reto";img.referrerPolicy="no-referrer";
 const src=imageSrc(item.image);
 if(!src)return append(wrap,el("p","Agrega una imagen al reto para poder jugar."));
 img.addEventListener("error",()=>{wrap.replaceChildren(el("p","No se pudo cargar la ilustración."));});
 img.src=src;return append(wrap,img);
}
function options(item){
 return [...new Set((Array.isArray(item.options)?item.options:[]).map(text).filter(Boolean))].slice(0,12);
}
function choices(host,item,answer){
 const form=el("form",null,"sp-form"),label=el("label","Tu respuesta"),input=el("input");
 input.required=true;input.maxLength=140;input.autocomplete="off";label.append(input);
 const listed=options(item),correct=text(item.answer);
 const buttons=listed.length>1?[...listed,...(listed.some(x=>same(x,correct))||!correct?[]:[correct])]:listed;
 if(buttons.length>1){
  const box=el("div",null,"sp-flex");for(const op of shuffle(buttons))box.append(button(op,()=>answer(op), "sp-btn"));host.append(box);return;
 }
 const submit=el("button","Comprobar","sp-btn sp-primary");submit.type="submit";
 form.addEventListener("submit",e=>{e.preventDefault();answer(input.value);});append(host,append(form,label,submit));
}
function mount(host,config){
 if(!host||typeof host.replaceChildren!=="function")throw new TypeError("Contenedor de juego inválido");
 const {type,onComplete}=config||{};
 const items=(Array.isArray(config?.items)?config.items:[]).filter(x=>x&&typeof x==="object").slice(0,24);
 const stage=el("section",null,"sp-stage sp-"+(kinds.includes(type)?type:"none"));host.replaceChildren(stage);
 const status=el("p","","sp-status");status.setAttribute("role","status");
 let active=true,ended=false,score=0,index=0,delays=new Set();
 const resetTimers=()=>{for(const timer of delays)clearTimeout(timer);delays.clear();};
 function later(fn,ms){const timer=setTimeout(()=>{delays.delete(timer);if(active&&!ended)fn();},ms);delays.add(timer);}
 function dispose(){active=false;resetTimers();if(stage.parentNode===host)stage.remove();}
 function finish(correct,total){
  if(ended||!active)return;ended=true;resetTimers();
  stage.replaceChildren(el("p","Resultado","sp-kicker"),el("h3","¡Reto terminado!"),el("p",correct+" de "+total+" correctos."));
  onComplete?.({correct,total});
 }
 function alert(msg){status.textContent=msg;}
 function board(title,description,extra){
  status.textContent="";
  stage.replaceChildren(el("p",extra||"Laboratorio Chispas","sp-kicker"),el("h3",title));
  if(description)stage.append(el("p",description,"sp-instructions"));
  const body=el("div",null,"sp-body");
  stage.append(body,status);return body;
 }
 function prep(title,desc){return board(title,desc,"Reto "+(index+1)+" de "+items.length);}
 function next(ok){
  if(!active||ended)return;
  if(ok)score++;index++;resetTimers();
  if(index===items.length)finish(score,items.length);else{
   round();
   const h=stage.querySelector("h3");h.tabIndex=-1;h.focus({preventScroll:true});
  }
 }
 function answer(value,item){
  const ok=same(value,item.answer);
  if(ok)next(true);
  else alert("Aún no. Inténtalo otra vez.");
 }
 function gap(host){host.append(button("Pasar este reto",()=>next(false),"sp-btn sp-quiet"));}

 function searchGame(){
  const entries=rows(items),area=board("Sopa de letras","Elige la primera y la última letra. Las palabras pueden ir en cualquier dirección.");
  const layout=entries.length?wordSearch(entries):null;
  if(!layout){area.append(el("p","Agrega al menos una palabra de 2 a 18 letras."));return;}
  const {g,placements}=layout,n=g.length,frame=el("div",null,"sp-grid-frame"),matrix=el("div",null,"sp-grid sp-ws");matrix.style.setProperty("--sp-cols",n);
  const found=new Set(), marked=new Set(), inputs=[], chips=new Map();let origin=null;
  const menu=el("ul",null,"sp-word-list");
  for(const {w} of placements){const a=el("li",w);chips.set(w,a);menu.append(a);}
  function activate(r,c){
   const current=inputs[r][c];
   if(!origin){origin={r,c,current};current.setAttribute("aria-pressed","true");alert("Primera letra marcada. Elige la última.");return;}
   origin.current.setAttribute("aria-pressed","false");
   const dr=r-origin.r,dc=c-origin.c,path=[];
   if(dr===0||dc===0||Math.abs(dr)===Math.abs(dc)){
    const length=Math.max(Math.abs(dr),Math.abs(dc))+1;
    for(let i=0;i<length;i++)path.push(move(origin.r,origin.c,Math.sign(dr),Math.sign(dc),i));
   }
   origin=null;
   const value=path.map(([y,x])=>g[y][x]).join(""), reverse=[...value].reverse().join("");
   const entry=placements.find(e=>!found.has(e.w)&&(e.w===value||e.w===reverse));
   if(!entry){alert("Esa línea no forma una palabra pendiente.");return;}
   found.add(entry.w);chips.get(entry.w).setAttribute("data-found","");
   chips.get(entry.w).setAttribute("aria-label",entry.w+": encontrada");
   for(const [y,x] of path){marked.add(key(y,x));inputs[y][x].setAttribute("data-found","");}
   alert(entry.w+" encontrada. "+found.size+" de "+placements.length+".");
   if(found.size===placements.length)finish(found.size,placements.length);
  }
  g.forEach((row,r)=>{
   inputs[r]=[];
   row.forEach((letter,c)=>{
    const cell=button(letter,()=>activate(r,c),"sp-cell");
    cell.setAttribute("aria-label",letter+", fila "+(r+1)+", columna "+(c+1));cell.setAttribute("aria-pressed","false");
    cell.tabIndex=r===0&&c===0?0:-1;
    cell.addEventListener("focus",()=>{matrix.querySelector('[tabindex="0"]')?.setAttribute("tabindex","-1");cell.tabIndex=0;});
    cell.addEventListener("keydown",e=>{
     const vector={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];
     if(e.key==="Escape"&&origin){origin.current.setAttribute("aria-pressed","false");origin=null;alert("Selección cancelada.");return;}
     if(vector){e.preventDefault();inputs[r+vector[0]]?.[c+vector[1]]?.focus();}
    });inputs[r][c]=cell;matrix.append(cell);
   });
  });
  append(area,menu,append(frame,matrix),button("Terminar intento",()=>finish(found.size,placements.length),"sp-btn sp-quiet"));
 }
 function crossGame(){
  const entries=rows(items),area=board("Crucigrama","Lee las pistas y escribe las letras. Las palabras comparten casillas donde se cruzan.");
  if(!entries.length){area.append(el("p","Agrega respuestas de 2 a 18 letras."));return;}
  const {placed,remain,cells}=crossword(entries),all=[...cells.keys()].map(k=>k.split(",").map(Number));
  const minR=Math.min(...all.map(p=>p[0])),maxR=Math.max(...all.map(p=>p[0])),minC=Math.min(...all.map(p=>p[1])),maxC=Math.max(...all.map(p=>p[1]));
  const frame=el("div",null,"sp-grid-frame"),matrix=el("div",null,"sp-grid sp-cross");matrix.style.setProperty("--sp-cols",maxC-minC+1);
  const wordStarts=new Map(),inputMap=new Map(),flat=[],follow=new Map();let current=null;
  [...placed].sort((a,b)=>a.r-b.r||a.c-b.c).forEach(p=>{const id=key(p.r,p.c);if(!wordStarts.has(id))wordStarts.set(id,wordStarts.size+1);p.n=wordStarts.get(id);});
  const groups=el("div",null,"sp-cross-clues");
  for(const [d,title] of [[0,"Horizontales"],[1,"Verticales"]]){
   const clues=el("section");clues.append(el("h4",title));
   for(const p of placed.filter(e=>e.d===d).sort((a,b)=>a.n-b.n)){
    clues.append(button(p.n+". "+(p.clue||p.w.length+" letras"),()=>{
     current=p;p.path.map(([r,c])=>inputMap.get(key(r,c))).find(input=>!input.value)?.focus();
     if(!p.path.some(([r,c])=>!inputMap.get(key(r,c)).value))inputMap.get(key(p.r,p.c)).focus();
    }, "sp-btn sp-clue"));
   }
   if(clues.childNodes.length>1)groups.append(clues);
  }
  for(let r=minR;r<=maxR;r++)for(let c=minC;c<=maxC;c++){
   const id=key(r,c),match=cells.get(id),box=el("div",null,match?"sp-slot":"sp-slot sp-wall");
   if(!match){box.setAttribute("aria-hidden","true");matrix.append(box);continue;}
   if(wordStarts.has(id))box.append(el("span",wordStarts.get(id),"sp-number"));
   const input=el("input");input.type="text";input.autocomplete="off";input.autocapitalize="characters";input.maxLength=2;
   input.setAttribute("aria-label","Fila "+(r-minR+1)+", columna "+(c-minC+1)+(wordStarts.has(id)?", pista "+wordStarts.get(id):""));
   input.addEventListener("input",()=>{
    if(!input.value)return;
    input.value=word(input.value).slice(-1);
    if(!input.value)return;
    box.removeAttribute("data-wrong");
    const path=current?.path||follow.get(id)?.path, i=path?.findIndex(([y,x])=>y===r&&x===c)??-1;
    const p=i>=0&&path[i+1];if(p)inputMap.get(key(...p))?.focus();
   });
   input.addEventListener("keydown",e=>{
    const v={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];
    const jump=v&&inputMap.get(key(r+v[0],c+v[1]));
    if(jump){e.preventDefault();jump.focus();}
   });
   input.addEventListener("focus",()=>{if(!current?.path.some(([y,x])=>y===r&&x===c))current=follow.get(id);});
   box.append(input);inputMap.set(id,input);matrix.append(box);
  }
  for(const p of placed)for(const [r,c] of p.path)if(!follow.has(key(r,c)))follow.set(key(r,c),p);
  append(area,append(frame,matrix),groups);
  if(remain.length){
   area.append(el("p","Hay palabras que no se pudieron cruzar. Completa sus pistas en los campos de abajo.","sp-callout"));
   const alternative=el("div",null,"sp-extra");
   for(const p of remain){const l=el("label",p.clue||p.w.length+" letras"),i=el("input");i.maxLength=48;i.autocomplete="off";l.append(i);alternative.append(l);flat.push([p,i]);}
   area.append(alternative);
  }
  const evaluate=()=>{
   let score=0;
   for(const [id,cell] of cells){const input=inputMap.get(id);input.parentNode.toggleAttribute("data-wrong",!!input.value&&word(input.value)!==cell.l);}
   for(const p of placed)if(p.path.map(pos=>word(inputMap.get(key(...pos)).value)).join("")===p.w)score++;
   for(const [p,i] of flat){const ok=word(i.value)===p.w;i.toggleAttribute("data-wrong",!!i.value&&!ok);if(ok)score++;}
   return score;
  };
  area.append(append(el("div",null,"sp-flex"),
    button("Revisar respuestas",()=>{const n=evaluate();if(n===entries.length)finish(n,entries.length);else alert(n+" de "+entries.length+" correctas. Revisa las casillas marcadas.");},"sp-btn sp-primary"),
    button("Terminar intento",()=>finish(evaluate(),entries.length),"sp-btn sp-quiet")));
 }

 function diagram(item){
  const area=prep(text(item.prompt)||"Pon la etiqueta en su lugar","Elige una etiqueta y después toca uno de los puntos de la ilustración.");
  let marks=(Array.isArray(item.labels)?item.labels:[]).filter(o=>o&&text(o.text)&&Number.isFinite(Number(o.x))&&Number.isFinite(Number(o.y))).slice(0,10).map(o=>({text:text(o.text),x:Math.max(4,Math.min(96,Number(o.x))),y:Math.max(5,Math.min(95,Number(o.y)))}));
  if(!marks.length&&text(item.answer))marks=[{text:text(item.answer),x:50,y:50}];
  if(!marks.length||!imageSrc(item.image)){append(area,el("p","Para jugar agrega una imagen y al menos una etiqueta."));gap(area);return;}
  const photo=imageBox(item),pins=[],done=new Set(),action=el("div",null,"sp-flex"),pick=new Map();
  let selected="";
  for(const [i,mark] of marks.entries()){
   const pin=button(String(i+1),()=>{
    if(done.has(i))return;
    if(!selected){alert("Elige primero una etiqueta.");return;}
    if(!same(mark.text,selected)){alert("Esa etiqueta va en otro lugar.");return;}
    done.add(i);pin.setAttribute("data-found","");pin.textContent="✓";pin.disabled=true;
    pin.setAttribute("aria-label","Punto "+(i+1)+": "+mark.text);
    pick.get(selected)?.setAttribute("aria-pressed","false");selected="";
    alert(mark.text+" está en su lugar.");
    if(done.size===marks.length)next(true);
    else action.querySelector("button")?.focus({preventScroll:true});
   },"sp-pin");
   pin.style.insetInlineStart=mark.x+"%";pin.style.insetBlockStart=mark.y+"%";
   pin.setAttribute("aria-label","Punto "+(i+1));pins.push(pin);photo.append(pin);
  }
  const pool=shuffle([...new Set(marks.map(o=>o.text).concat(options(item)))]);
  for(const label of pool){
   const b=button(label,()=>{selected=label;for(const [k,x] of pick)x.setAttribute("aria-pressed",String(k===label));alert("Etiqueta elegida: "+label+". Selecciona el punto.");});
   b.setAttribute("aria-pressed","false");pick.set(label,b);action.append(b);
  }
  append(area,action,photo);gap(area);
 }
 function mosaic(item){
  const area=prep(text(item.prompt)||"Descubre la ilustración","Observa las pistas. Toca «Ya sé» para responder o revela más piezas.");
  if(!imageSrc(item.image)||!text(item.answer)){area.append(el("p","Agrega una ilustración y una respuesta para jugar."));gap(area);return;}
  const photo=imageBox(item),screen=el("div",null,"sp-mosaic-veil");screen.setAttribute("aria-hidden","true");
  const tiles=shuffle(Array.from({length:16},(_,i)=>i));
  const polys=Array.from({length:16},()=>el("span"));screen.append(...polys);photo.append(screen);
  let n=0;
  const formHost=el("div");formHost.hidden=true;
  const reveal=()=>{if(n<16)polys[tiles[n++]].setAttribute("data-revealed","");if(n===16)more.disabled=true;};
  const more=button("Revelar una pieza",()=>{reveal();alert(n+" de 16 piezas visibles.");});
  const guess=button("Ya sé",()=>{formHost.hidden=false;formHost.querySelector("button,input")?.focus({preventScroll:true});},"sp-btn sp-primary");
  choices(formHost,item,value=>answer(value,item));append(area,photo,append(el("div",null,"sp-flex"),guess,more),formHost);
  reveal();reveal();
  if(!document.documentElement.classList.contains("calm")&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
   for(let i=0;i<14;i++)later(reveal,1200*(i+1));
  gap(area);
 }
 function spell(item){
  const correct=word(item.answer),area=prep(text(item.prompt)||"Escribe la palabra","Ordena las letras o escribe tu respuesta. También puedes deshacer una letra.");
  if(!correct||correct.length>24){area.append(el("p","Agrega una respuesta de hasta 24 letras."));gap(area);return;}
  const form=el("form",null,"sp-form"),label=el("label","Tu palabra"),input=el("input");
  input.required=true;input.maxLength=48;input.autocomplete="off";input.autocapitalize="characters";label.append(input);
  const pool=el("div",null,"sp-flex sp-letter-set"),built=el("output","","sp-answer");built.setAttribute("aria-live","polite");
  let selected=[];const ordered=shuffle([...correct]),controls=[];
  const paint=()=>{built.textContent=selected.map(i=>ordered[i]).join("")||"Aquí van las letras";controls.forEach((b,i)=>{b.disabled=selected.includes(i);});};
  for(const [i,l] of ordered.entries()){
   const b=button(l,()=>{selected.push(i);input.value=selected.map(j=>ordered[j]).join("");paint();const next=controls.find((x,j)=>j>i&&!x.disabled)||controls.find(x=>!x.disabled);(next||input).focus({preventScroll:true});},"sp-btn sp-letter");
   b.setAttribute("aria-label","Letra "+l+", ficha "+(i+1));controls.push(b);pool.append(b);
  }
  input.addEventListener("input",()=>{selected=[];paint();});
  const submit=el("button","Comprobar","sp-btn sp-primary");submit.type="submit";
  form.addEventListener("submit",e=>{e.preventDefault();if(word(input.value)===correct)next(true);else alert("Todavía no. Cambia el orden o corrige la palabra.");});
  append(area,built,pool,button("Deshacer última ficha",()=>{selected.pop();input.value=selected.map(i=>ordered[i]).join("");paint();},"sp-btn sp-quiet"),append(form,label,submit));paint();gap(area);
 }
 function hangman(item){
  const correct=word(item.answer),area=prep(text(item.prompt)||"Rescata la palabra","Escoge las letras que faltan para completar la palabra antes de quedarte sin chispas.");
  if(!correct||correct.length>24){area.append(el("p","Agrega una palabra de hasta 24 letras."));gap(area);return;}
  const guesses=new Set(),letterBox=el("div",null,"sp-flex sp-letter-set"),secret=el("p",null,"sp-secret"),remaining=el("p","","sp-answer");
  secret.lang="es";let life=6;
  function paint(){
   secret.textContent=[...correct].map(x=>guesses.has(x)?x:"_").join(" ");
   remaining.textContent="Chispas: "+life+" de 6";
  }
  for(const l of letters){
   const b=button(l,()=>{
    if(life<=0)return;
    guesses.add(l);b.disabled=true;
    const ok=correct.includes(l);if(!ok)life--;
    paint();if([...correct].every(x=>guesses.has(x))){next(true);return;}
    if(life===0){
     alert("La palabra era "+correct+".");letterBox.querySelectorAll("button").forEach(k=>{k.disabled=true;});
     const go=button("Continuar",()=>next(false),"sp-btn sp-primary");area.append(go);go.focus();return;
    }
    alert(ok?l+" está en la palabra.":l+" no está en la palabra.");
    const following=[...letterBox.children].find(k=>!k.disabled);following?.focus({preventScroll:true});
   },"sp-btn sp-letter");
   letterBox.append(b);
  }
  append(area,remaining,secret,letterBox);paint();gap(area);
 }
 function round(){
  const item=items[index];
  if(type==="crossword")crossGame();
  else if(type==="word-search")searchGame();
  else if(type==="diagram")diagram(item);
  else if(type==="mosaic")mosaic(item);
  else if(type==="spell")spell(item);
  else if(type==="hangman")hangman(item);
 }
 if(!kinds.includes(type)||!items.length)board("Prepara tu reto","Selecciona una plantilla compatible y escribe al menos una pregunta.");
 else round();
 return dispose;
}
window.ChisStudioPuzzles=Object.freeze({mount,types:Object.freeze([...kinds])});
})();