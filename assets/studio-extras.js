(() => {
"use strict";
const el=(tag,cls,txt)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(txt!==undefined)node.textContent=txt;return node;};
const button=(txt,fn,cls="sx-btn")=>{const node=el("button",cls,txt);node.type="button";node.addEventListener("click",fn);return node;};
const norm=(txt)=>String(txt??"").trim().toLocaleLowerCase("es").replace(/ñ/g,"\uE001").normalize("NFD").replace(/\p{M}+/gu,"").replace(/\uE001/g,"ñ").replace(/\s+/g," ");
const shuffle=(list)=>{const out=list.slice();for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
const focus=(e)=>{try{e?.focus({preventScroll:true});}catch{}};
const safeImage=(src)=>{
 if(typeof src!=="string"||!src.trim()||src.length>800000)return null;
 if(/^data:image\/(?:png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(src)&&src.length>32)return src;
 try{const url=new URL(src,document.baseURI);if(url.protocol==="blob:"&&url.origin===location.origin)return url.href;if(url.origin===location.origin&&/^(https?:)$/.test(url.protocol)&&!url.username&&!url.password)return url.href;}catch{}
 return null;
};
const frogSvg='<svg viewBox="0 0 90 75" focusable="false" aria-hidden="true"><path d="M11 49q-8 16 9 15h49q17 1 10-15" fill="#4fa48d" stroke="#29554f" stroke-width="3"/><ellipse cx="45" cy="45" rx="31" ry="21" fill="#75d4a7" stroke="#29554f" stroke-width="3.5"/><circle cx="28" cy="27" r="12" fill="#75d4a7" stroke="#29554f" stroke-width="3.5"/><circle cx="61" cy="27" r="12" fill="#75d4a7" stroke="#29554f" stroke-width="3.5"/><circle cx="31" cy="28" r="3.4" fill="#1b403f"/><circle cx="64" cy="28" r="3.4" fill="#1b403f"/><path d="M37 43q8 8 16 0" fill="none" stroke="#29554f" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="22" cy="43" rx="4" ry="2.25" fill="#f9b1bb"/><ellipse cx="69" cy="43" rx="4" ry="2.25" fill="#f9b1bb"/></svg>';
function mount(host,{type,items,onComplete}={}){
 if(!host||typeof host.replaceChildren!=="function")return ()=>{};
 const rows=Array.isArray(items)?items.filter(row=>row&&typeof row==="object").slice(0,30):[];
 const root=el("section","studio-extras sx-"+String(type||"unknown"));
 const heading=el("h3","sx-heading","");
 const board=el("div","sx-board");
 const status=el("p","sx-status","");status.setAttribute("role","status");
 root.append(heading,board,status);host.replaceChildren(root);
 let disposed=false,finished=false;const timers=new Set();
 function schedule(fn,ms){const id=setTimeout(()=>{timers.delete(id);if(!disposed&&!finished)fn();},ms);timers.add(id);}
 const complete=(correct,total)=>{
  if(disposed||finished)return;finished=true;
  if(typeof onComplete==="function")onComplete({correct,total});
 };
 const bad=(msg)=>{board.replaceChildren(el("p","sx-note",msg));};
 if(type==="jigsaw")jigsaw(rows[0]);else if(type==="pond")pond(rows);else if(type==="letter-wheel")letterWheel(rows);else bad("Este formato no está disponible.");
 return ()=>{disposed=true;for(const id of timers)clearTimeout(id);timers.clear();root.remove();};

 function jigsaw(config){
  heading.textContent=config?.prompt||"Reconstruye la imagen";
  const src=safeImage(config?.image);
  if(!src){bad("Agrega una imagen del sitio o un archivo de imagen válido para armar el rompecabezas.");return;}
  const size=[2,3,4].includes(Number(config.size))?Number(config.size):3;
  const count=size*size,solution=Array.from({length:count},(_,i)=>i);
  const alt=String(config.alt||"Imagen de referencia").trim().slice(0,150);
  function mix(){let out=shuffle(solution);if(out.every((tile,i)=>tile===i))[out[0],out[1]]=[out[1],out[0]];return out;}
  let parts=mix(),selected=null,moves=0;
  const grid=el("div","sx-jig"),buttons=[];grid.setAttribute("role","group");grid.setAttribute("aria-label","Tablero de piezas");grid.style.setProperty("--sx-size",size);
  const controls=el("div","sx-tools"),reference=el("figure","sx-reference");
  const full=el("img","");full.alt=alt;full.src=src;reference.append(full);reference.hidden=true;
  const toggle=button("Ver imagen completa",()=>{
   reference.hidden=!reference.hidden;toggle.textContent=reference.hidden?"Ver imagen completa":"Ocultar imagen completa";toggle.setAttribute("aria-expanded",String(!reference.hidden));
  });toggle.setAttribute("aria-expanded","false");
  const restart=button("Mezclar piezas",()=>{parts=mix();selected=null;moves=0;paint();status.textContent="Piezas mezcladas de nuevo.";focus(buttons[0]);});
  controls.append(toggle,restart);board.append(el("p","sx-note","Elige una pieza y luego otra para intercambiarlas."),controls,reference,grid);
  let broken=false;
  full.addEventListener("error",()=>{if(disposed||broken)return;broken=true;bad("No se pudo abrir la imagen. Revisa el archivo y vuelve a intentarlo.");},{once:true});
  for(let i=0;i<count;i++){
   const tile=button("",()=>{
    if(finished||broken)return;
    if(selected===null){selected=i;paint();status.textContent="Pieza seleccionada. Elige otra para intercambiarla.";return;}
    if(selected===i){selected=null;paint();status.textContent="Selección cancelada.";return;}
    [parts[selected],parts[i]]=[parts[i],parts[selected]];selected=null;moves++;
    paint();
    if(parts.every((piece,p)=>piece===p)){
     status.textContent="¡Imagen completa! Movimientos: "+moves+".";
     for(const node of buttons)node.setAttribute("aria-disabled","true");restart.disabled=true;
     complete(1,1);
    }else status.textContent="Piezas intercambiadas. Movimientos: "+moves+".";
   },"sx-piece");
   tile.style.backgroundImage="url("+JSON.stringify(src)+")";
   tile.addEventListener("keydown",event=>{
    const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-size,ArrowDown:size}[event.key];if(!delta)return;
    event.preventDefault();focus(buttons[i+delta]);
   });
   grid.append(tile);buttons.push(tile);
  }
  function paint(){buttons.forEach((tile,i)=>{
   const piece=parts[i],x=piece%size,y=Math.floor(piece/size);
   tile.style.backgroundPosition=(x/(size-1)*100)+"% "+(y/(size-1)*100)+"%";
   tile.setAttribute("aria-label","Casilla "+(i+1)+", pieza "+(piece+1));tile.setAttribute("aria-pressed",String(selected===i));
  });}paint();
 }

 function pond(all){
  const questions=all.map(row=>({prompt:String(row.prompt||"").trim(),answer:String(row.answer??"").trim(),options:[...new Set((Array.isArray(row.options)?row.options:[]).map(String).map(s=>s.trim()).filter(Boolean))]}))
   .filter(q=>q.prompt&&q.answer&&q.options.length>=2&&q.options.length<=6&&q.options.some(x=>norm(x)===norm(q.answer)));
  heading.textContent="Salta con la rana";
  if(!questions.length){bad("Agrega retos con dos a seis opciones y marca la respuesta correcta.");return;}
  const tracker=el("div","sx-river"),frog=el("span","sx-frog");frog.innerHTML=frogSvg;tracker.setAttribute("aria-hidden","true");
  const islands=el("div","sx-course");for(let i=0,n=Math.min(5,questions.length+1);i<n;i++)islands.append(el("span","sx-lily",""));tracker.append(islands,frog);
  const prompt=el("p","sx-prompt"),counter=el("p","sx-over"),choices=el("div","sx-choices"),nav=el("div","sx-tools");
  const hint=el("p","sx-note","Toca el nenúfar con la respuesta. Si fallas, vuelve a intentar.");
  const next=button("Siguiente salto",()=>{if(!resolved||finished)return;position++;if(position===questions.length){status.textContent="¡Llegaste a la orilla! "+score+" de "+questions.length+" aciertos al primer intento.";next.disabled=true;complete(score,questions.length);return;}render();focus(prompt);});
  next.hidden=true;nav.append(next);board.append(hint,tracker,counter,prompt,choices,nav);prompt.tabIndex=-1;
  let position=0,score=0,resolved=false,retried=false;
  function render(){
   const q=questions[position];resolved=false;retried=false;next.hidden=true;status.textContent="";
   counter.textContent="Salto "+(position+1)+" de "+questions.length;prompt.textContent=q.prompt;choices.replaceChildren();
   for(const option of shuffle(q.options)){
    const choice=button(option,()=>{
     if(resolved||finished)return;
     if(norm(option)!==norm(q.answer)){
      retried=true;choice.disabled=true;choice.classList.add("sx-missed");
      status.textContent="Ese no es el nenúfar. Prueba otro.";focus([...choices.children].find(x=>!x.disabled));return;
     }
     resolved=true;if(!retried)score++;
     choice.classList.add("sx-hit");for(const node of choices.children)node.disabled=true;
     frog.style.left=(6+88*(position+1)/questions.length)+"%";
     frog.classList.remove("sx-jump");void frog.offsetWidth;frog.classList.add("sx-jump");
     status.textContent="¡Buen salto!";next.hidden=false;next.textContent=position===questions.length-1?"Ver resultado":"Siguiente salto";
     focus(next);
    },"sx-btn sx-stone");
    choices.append(choice);
   }
  }
  render();
 }

 function letterWheel(all){
  const letters=new Set(),questions=[];
  for(const row of all){
   const prompt=String(row.prompt||"").trim(),answer=String(row.answer??"").trim();
   const letter=Array.from(String(row.letter||answer).trim())[0]?.toLocaleUpperCase("es");
   if(!letter||!/^\p{L}$/u.test(letter)||!prompt||!answer||letters.has(letter))continue;
   letters.add(letter);questions.push({prompt,answer,letter,result:null});
  }
  heading.textContent="La ronda de las letras";
  if(!questions.length){bad("Escribe al menos una pista y una palabra. Puedes escoger una letra distinta para cada pista.");return;}
  const layout=el("div","sx-wheel-layout"),ring=el("div","sx-ring");ring.setAttribute("role","group");ring.setAttribute("aria-label","Mapa de letras");
  const panel=el("div","sx-wheel-prompt"),intro=el("p","sx-note","Resuelve las pistas en cualquier orden. Puedes pasar y volver después.");
  const index=el("p","sx-over"),clue=el("p","sx-prompt");const form=el("form","sx-letter-form");
  const label=el("label","sx-answer-label","Tu respuesta");const field=el("input","sx-answer");field.autocomplete="off";field.maxLength=150;label.append(field);
  const respond=button("Comprobar",()=>{});respond.type="submit";
  const tools=el("div","sx-tools"),skip=button("Pasar por ahora",()=>{if(finished)return;const pending=nextPending(active);if(pending===active){status.textContent="Esta es la única pista pendiente.";focus(field);return;}pick(pending,true,"Pista pendiente. Puedes volver después.");});
  const done=button("Terminar ronda",()=>{if(finished)return;if(questions.some(q=>q.result===null)){if(!confirmPending){confirmPending=true;status.textContent="Quedan pistas pendientes. Pulsa otra vez «Terminar ronda» para finalizar.";return;}}finish();});
  tools.append(respond,skip,done);form.append(label,tools);panel.append(index,clue,form);
  layout.append(ring,panel);board.append(intro,layout);
  let active=0,confirmPending=false;const links=[];
  const two=questions.length>16,inCount=two?Math.ceil(questions.length/2):0;
  questions.forEach((q,i)=>{
   const inside=two&&i%2===1,n=inside?Math.floor(questions.length/2):questions.length-inCount+(two&&questions.length%2?1:0);
   const k=two?Math.floor(i/2):i;
   const angle=(k/Math.max(1,n))*2*Math.PI-Math.PI/2+(inside?Math.PI/n:0),radius=inside?25:42;
   const node=button(q.letter,()=>pick(i,true),"sx-btn sx-letter");
   node.style.left=(50+radius*Math.cos(angle))+"%";node.style.top=(50+radius*Math.sin(angle))+"%";
   ring.append(node);links.push(node);
  });
  form.addEventListener("submit",event=>{
   event.preventDefault();if(finished)return;
   const q=questions[active];if(q.result!==null)return;
   if(!field.value.trim()){status.textContent="Escribe tu respuesta antes de comprobar.";focus(field);return;}
   const correct=norm(field.value)===norm(q.answer);q.result=correct;confirmPending=false;
   const msg=correct?"¡Bien hecho!":"La respuesta era "+q.answer+".";
   const pending=nextPending(active);
   if(pending<0){finish(msg);return;}
   pick(pending,true,msg);
  });
  function nextPending(after){for(let s=1;s<=questions.length;s++){const i=(after+s)%questions.length;if(questions[i].result===null)return i;}return -1;}
  function repaint(){links.forEach((node,i)=>{const q=questions[i],state=q.result===null?"pendiente":q.result?"correcta":"incorrecta";node.dataset.result=state;node.setAttribute("aria-label",q.letter+", "+state);if(i===active)node.setAttribute("aria-current","true");else node.removeAttribute("aria-current");});}
  function pick(i,focusField=false,msg=""){
   if(finished||i<0)return;active=i;confirmPending=false;
   const q=questions[i];index.textContent="Letra "+q.letter;clue.textContent=q.prompt;field.value="";
   field.disabled=respond.disabled=q.result!==null;skip.disabled=!questions.some(r=>r.result===null);
   status.textContent=msg||(q.result===null?"":q.result?"Letra resuelta.":"La respuesta era "+q.answer+".");
   repaint();if(focusField)focus(q.result===null?field:links[i]);
  }
  function finish(msg=""){
   repaint();const hits=questions.filter(q=>q.result===true).length,remaining=questions.filter(q=>q.result===null).length;
   status.textContent=[msg,"Resultado: "+hits+" de "+questions.length+" correctas.",remaining?remaining+" sin responder.":""].filter(Boolean).join(" ");
   field.disabled=respond.disabled=skip.disabled=done.disabled=true;for(const node of links)node.disabled=true;complete(hits,questions.length);
  }
  pick(0);
 }
}
window.ChisStudioExtras=Object.freeze({mount});
})();