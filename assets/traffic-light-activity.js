/* The movement-game traffic light: a clear lamp, action and Spanish caption. */
(() => {
  "use strict";
  if(typeof extraActivities==="undefined"||typeof session==="undefined")return;
  const name="Traffic Light";
  const activity=extraActivities.find(a=>a.id==="frena-semaforo");
  if(!activity)return;
  const lights={
    red:{es:"roja",action:"Stop",esAction:"Detente",hint:"Stay very still.",esHint:"Quédate quieto.",icon:"✋"},
    yellow:{es:"amarilla",action:"Wait",esAction:"Espera",hint:"Stay still and get ready to move.",esHint:"Quédate quieto y prepárate para moverte.",icon:"⏳"},
    green:{es:"verde",action:"Go",esAction:"Avanza",hint:"Take one small step.",esHint:"Da un paso pequeño.",icon:"➜"}
  };
  const rows=["red","green","yellow"];
  const mistake="Look at the light that is on, then try again.";
  const actions=Object.values(lights).map(l=>l.action);
  Object.assign(activity,{title:name,topic:"Look at the light and choose the action · Mira la luz y elige la acción",
    extra:"Red: stop. Yellow: wait and get ready. Green: take one small step. / Rojo: detente. Amarillo: espera y prepárate. Verde: da un paso pequeño.",
    questions:rows.map(color=>({kind:"choice",prompt:"What should you do?",hint:"Look for the light that is on.",options:[...actions],answer:lights[color].action,trafficColor:color}))});
  const label=(tag,text,css,lang)=>{
    const el=document.createElement(tag);
    el.textContent=text;
    if(css)el.className=css;
    if(lang)el.lang=lang;
    return el;
  };
  function caption(host,text) {
    host.append(label("span",text,"traffic-es","es"));
  }
  function board(color){
    const current=lights[color];
    const scene=label("section","","chis-traffic-scene","en");
    scene.setAttribute("aria-label",color+" light is on. "+current.hint);
    const tower=label("div","","chis-traffic-tower");
    tower.setAttribute("aria-hidden","true");
    for(const [key,lamp] of Object.entries(lights)){
      const bulb=label("div",lamp.icon,"chis-traffic-lamp is-"+key+(key===color?" active":""));
      tower.append(bulb);
    }
    const copy=label("div","","chis-traffic-copy");
    copy.append(label("strong",color.toUpperCase()+" LIGHT"));
    caption(copy,"Luz "+current.es.toLowerCase());
    const phrase=label("p",current.hint);
    caption(phrase,current.esHint);
    copy.append(phrase);
    scene.append(tower,copy);
    return scene;
  }
  function render(){
    if(session?.activity?.id!==activity.id)return;
    const game=document.getElementById("game");
    const heading=game?.querySelector("h1");
    if(!heading)return;
    const q=session.activity.questions[session.index];
    game.dataset.trafficActivity="1";
    if(!q){
      heading.textContent="Traffic Light complete!";
      heading.lang="en";heading.after(label("p","¡Semáforo completado!","traffic-es","es"));
      return;
    }
    heading.lang="en";
    const titleCaption=label("p","¿Qué debes hacer?","traffic-es","es");
    heading.after(titleCaption,board(q.trafficColor));
    const hint=game.querySelector(".panel > .hint");
    if(hint)caption(hint,"Mira qué luz está encendida.");
    const round=game.querySelector(".game-top > span");
    if(round){
      round.textContent="Challenge "+(session.index+1)+" of "+session.activity.questions.length;
      caption(round,"Reto "+(session.index+1)+" de "+session.activity.questions.length);
    }
    game.querySelectorAll(".answer[data-i]").forEach(button=>{
      const action=session.pieces[Number(button.dataset.i)];
      const item=Object.values(lights).find(l=>l.action===action);
      if(!item)return;
      button.lang="en";button.dataset.sayLang="en-US";
      caption(button,item.esAction);
      const hear=button.parentElement?.querySelector(".hear-answer");
      if(hear){hear.dataset.hearLang="en-US";hear.textContent="Listen";caption(hear,"Escuchar");}
    });
    const mainHear=game.querySelector(".listen-row [data-hear]");
    if(mainHear){
      mainHear.dataset.hearLang="en-US";
      mainHear.dataset.hear="The "+q.trafficColor+" light is on. What should you do?";
      mainHear.textContent="Listen";
      caption(mainHear,"Escuchar");
    }
    const exit=game.querySelector('[data-game="exit"]');
    if(exit){exit.textContent="Back to activities";caption(exit,"Volver a actividades");}
  }
  const beforeNext=next;
  next=function(...args){
    const view=document.getElementById("game");
    if(view)delete view.dataset.trafficActivity;
    const result=beforeNext(...args);
    render();
    return result;
  };
  const beforeFeedback=showFeedback;
  showFeedback=function(right,reveal=false){
    const result=beforeFeedback(right,reveal);
    if(session?.activity?.id===activity.id){
      const feedback=document.getElementById("feedback");
      const question=session.activity.questions[session.index];
      feedback.textContent=right?"Correct! "+lights[question.trafficColor].hint:reveal?"The answer is: "+question.answer+".":mistake;
      feedback.lang="en";
      caption(feedback,right?"¡Correcto! "+lights[question.trafficColor].esHint:reveal?"La respuesta es: "+lights[question.trafficColor].esAction+".":"Mira qué luz está encendida e intenta otra vez.");
      for(const [id,title,es] of [["next","Next","Siguiente"],["reveal","Show the answer","Ver respuesta"]]){
        const b=document.getElementById(id);if(b){b.textContent=title;caption(b,es);}
      }
    }
    return result;
  };
  if(session?.activity?.id===activity.id)next();
  const style=document.createElement("style");
  style.textContent=`
    [data-traffic-activity] .traffic-es{display:block;font-size:.82em;font-weight:500;line-height:1.45;opacity:.88;margin-top:.18rem}
    [data-traffic-activity] h1+.traffic-es{margin:.35rem 0 .75rem}
    .chis-traffic-scene{display:flex;gap:clamp(.9rem,4vw,2rem);justify-content:center;align-items:center;width:min(100%,45rem);margin:1rem auto;padding:clamp(.7rem,2.5vw,1.5rem);border:2px solid #b29ad3;border-radius:1.3rem;background:#f7f1ff;color:#281b42}
    .chis-traffic-tower{display:grid;gap:.48rem;padding:.6rem;background:#251c38;border:3px solid #59456e;border-radius:1.1rem;flex:none}
    .chis-traffic-lamp{width:clamp(2.25rem,11vw,4.5rem);aspect-ratio:1;display:grid;place-items:center;border-radius:50%;font-size:clamp(1rem,5vw,2rem);border:2px solid #775f91;background:#322947;color:#a993c0;opacity:.52}
    .chis-traffic-lamp.active{opacity:1;border-color:#fff;color:#1c1730;box-shadow:0 0 0 3px #be9ce7}
    .chis-traffic-lamp.active.is-red{background:#f58892}.chis-traffic-lamp.active.is-yellow{background:#ffd969}.chis-traffic-lamp.active.is-green{background:#7de4a9}
    .chis-traffic-copy strong{font-size:clamp(1.2rem,4.6vw,2.1rem)}
    .chis-traffic-copy p{margin:.65rem 0 0;font-weight:600}
    html.contrast .chis-traffic-scene{background:#fff;color:#000;border-color:#000}
  `;
  document.head.append(style);
})();
