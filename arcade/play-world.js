(() => {
  "use strict";
  const scenes={
    "memoria-del-bosque":0,"ritmo-de-luciernagas":1,"detectives-de-palabras":2,
    "story-steps":3,"picture-puzzle":4,"radio-rescue":5,"sky-courier":6,
    "reef-routes":7,"word-puzzle-expedition":8
  };
  function install({id,game,root,node,button,controls}) {
    const body=document.body;
    const scene=scenes[id];
    body.classList.add("immersive");
    body.dataset.adventure=game.type;
    const particles=node("div",undefined,"atmosphere");
    particles.setAttribute("aria-hidden","true");
    for (let i=0;i<15;i++) {
      const spark=node("i");
      spark.style.left=(i*37%101)+"%";
      spark.style.top=(i*23%96)+"%";
      spark.style.animationDelay=-i*1.21+"s";
      particles.append(spark);
    }
    body.prepend(particles);
    function artwork(host,index) {
      host.style.setProperty("--sx",(index%3*50)+"%");
      host.style.setProperty("--sy",(Math.floor(index/3)*50)+"%");
      host.dataset.scene=String(index);
    }
    artwork(body,scene);
    let enabled=true;
    try {enabled=localStorage.getItem("chispas-arcade-narration")!=="off";}catch{}
    const reader=button("",()=>{
      enabled=!enabled;
      try {localStorage.setItem("chispas-arcade-narration",enabled?"on":"off");}catch{}
      update();
      if (enabled) announce(current.text,current.lang);
      else stop();
    },"arcade-player-button");
    const text=node("span");
    reader.append(text);
    function update() {
      reader.setAttribute("aria-pressed",String(enabled));
      text.textContent=enabled?"Voz activada":"Activar voz";
    }
    update();
    controls.append(reader);
    const error=node("span","","voice-notice");
    error.setAttribute("role","status");
    controls.append(error);
    let current={text:"",lang:"es-CO"};
    let utterance=null;
    function stop() {
      utterance=null;
      if(window.speechSynthesis)window.speechSynthesis.cancel();
      body.classList.remove("speaking");
    }
    function announce(message,lang="es-CO",manual=false,fallback) {
      if(!message)return;
      if(!manual)current={text:message,lang};
      if(!enabled&&!manual)return;
      stop();
      error.textContent="";
      const unavailable=()=>{
        body.classList.remove("speaking");
        error.textContent="La voz no está disponible. Puedes leer el texto.";
        fallback?.();
      };
      if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){unavailable();return;}
      try{
        const voice=new SpeechSynthesisUtterance(message.replace(/_+/g,lang.startsWith("es")?" espacio en blanco ":" blank "));
        utterance=voice;
        voice.rate=.86;
        voice.lang=lang;
        const voices=window.speechSynthesis.getVoices();
        const chosen=voices.find(v=>v.lang===lang) || voices.find(v=>v.lang.split(/[-_]/)[0]===lang.slice(0,2));
        if(chosen)voice.voice=chosen;
        voice.onstart=()=>{if(utterance===voice)body.classList.add("speaking");};
        voice.onend=()=>{if(utterance===voice)body.classList.remove("speaking");};
        voice.onerror=event=>{
          if(utterance!==voice||["canceled","interrupted"].includes(event.error))return;
          if(event.error==="not-allowed")error.textContent="Pulsa Escuchar para oír la lectura.";
          else unavailable();
        };
        window.ChisArcade?.duck(500+message.length*95);
        window.speechSynthesis.speak(voice);
      } catch {unavailable();}
    }
    function sceneFor(chapter) {
      return game.type==="jigsaw" ? game.chapters[chapter]?.tasks[0].scene??scene : scene;
    }
    function show(view,chapter,copy,read=true) {
      const index=sceneFor(chapter);
      artwork(body,index);
      root.dataset.screen=view;
      const host=view==="map"?root.querySelector("header"):root.querySelector("section");
      const hero=node("div",undefined,"scene-window");
      hero.setAttribute("aria-hidden","true");
      const photo=node("div",undefined,"scene-photo");
      const glints=node("div",undefined,"glints");
      for(let i=0;i<8;i++) glints.append(node("i"));
      hero.append(photo,glints);
      host.prepend(hero);
      if(view==="map"){
        const list=root.querySelector(".campaign-map");
        [...list.children].forEach((li,i)=>{
          const badge=node("span",String(i+1),"landmark");
          badge.setAttribute("aria-hidden","true");
          li.prepend(badge);
          if(game.type==="jigsaw"){
            const sample=node("div",undefined,"scene-photo sample");
            artwork(sample,sceneFor(i));
            sample.setAttribute("aria-hidden","true");
            li.prepend(sample);
          }
        });
      }
      const lang=game.english?"en-US":"es-CO";
      if(!game.english) {
        const repeat=button("Escuchar",()=>announce(copy,lang,true),"read-prompt");
        host.insertBefore(repeat,host.querySelector(".campaign-actions")??host.querySelector(".campaign-lead")?.nextSibling??null);
      }
      if(read)announce(copy,lang);
      else current={text:copy,lang};
    }
    function prompt(panel,message,locale,fallback) {
      root.dataset.screen="play";
      const heading=panel.querySelector("h2");
      const bar=node("div",undefined,"mission");
      const image=node("div",undefined,"scene-photo mission-photo");
      image.setAttribute("aria-hidden","true");
      const repeat=button("Escuchar",()=>announce(message,locale,true,fallback),"read-prompt");
      panel.insertBefore(bar,heading);
      bar.append(image,heading,repeat);
      announce(message,locale,false,fallback);
    }
    function win(panel) {
      stop();
      root.querySelector(".task-route")?.querySelector(".current")?.classList.add("past");
      panel.classList.add("won");
      const burst=node("div",undefined,"burst");
      burst.setAttribute("aria-hidden","true");
      for (let i=0;i<18;i++) {
        const spark=node("i");
        spark.style.setProperty("--x",Math.cos(i*2.4)*(60+8*i)+"px");
        spark.style.setProperty("--y",Math.sin(i*2.4)*(75+5*i)+"px");
        burst.append(spark);
      }
      body.append(burst);
      setTimeout(()=>burst.remove(),1100);
    }
    document.addEventListener("visibilitychange",()=>{if (document.hidden)stop();});
    return {show,prompt,stop,announce,win,artwork,sceneFor};
  }

  function balloons({task,playButton,shuffle,finish,incorrect,insert}) {
    const field=document.createElement("div");
    field.className="air-field";
    for(const [index,option] of shuffle(task.options).entries()) {
      const balloon=playButton(option,()=>{
        if(task.answer===option) {
          balloon.classList.add("delivered");
          finish("¡Entrega completada! "+option);
        } else {
          balloon.classList.add("missed");
          setTimeout(()=>balloon.classList.remove("missed"),400);
          incorrect("Escucha otra vez y elige otro globo.");
        }
      },"balloon");
      balloon.lang="en";
      const paints={Red:"#de4359",Green:"#228b60",Blue:"#2675bf",Yellow:"#ecb425",Purple:"#934dae",Orange:"#e37632"};
      balloon.style.setProperty("--balloon",paints[option]??["#db457e","#2675bf","#ed9424","#2f9d83"][index]);
      balloon.style.setProperty("--wait",-index*1.4+"s");
      field.append(balloon);
    }
    insert(field);
  }
  function reef({task,node,playButton,finish,incorrect,insert,status}) {
    const layout=node("div",undefined,"reef-layout");
    const water=node("div",undefined,"water");
    const trail=node("div",undefined,"swim-steps");
    const pad=node("div",undefined,"swim-pad");
    const turtle=node("span","","turtle");
    const pearl=node("span","","pearl");
    const cells=[];
    for(let i=0;i<25;i++){
      const cell=node("span","");
      cell.className="wave";
      cells.push(cell);
      water.append(cell);
    }
    const moves={L:["←","Left"],R:["→","Right"],U:["↑","Up"],D:["↓","Down"]};
    const offsets={L:-1,R:1,U:-5,D:5};
    const path=[12];
    for(const key of task.steps)path.push(path[path.length-1]+offsets[key]);
    cells[path[path.length-1]].append(pearl);
    water.append(turtle);
    turtle.setAttribute("aria-hidden","true");
    const moveTo=cell=>{
      turtle.style.left=(cell%5*20+10)+"%";
      turtle.style.top=(Math.floor(cell/5)*20+10)+"%";
    };
    moveTo(12);
    let cursor=0;
    for(const step of task.steps) trail.append(node("span",task.steps.length>3?"·":moves[step][0]));
    const arrows={ArrowLeft:"L",ArrowRight:"R",ArrowUp:"U",ArrowDown:"D"};
    function swim(direction) {
      if(cursor===task.steps.length)return;
      if(direction!==task.steps[cursor]) {
        incorrect("Vuelve a escuchar el paso "+(cursor+1)+".");
        turtle.classList.add("shaking");
        setTimeout(()=>turtle.classList.remove("shaking"),280);
        return;
      }
      window.ChisArcade?.effect("flip");
      cells[path[cursor]].classList.add("visited");
      trail.children[cursor].textContent=moves[direction][0];
      trail.children[cursor].classList.add("taken");
      moveTo(path[++cursor]);
      if(cursor===task.steps.length) {
        pearl.classList.add("collected");
        finish("¡Llegaste a la perla!");
      } else status.textContent="Paso "+cursor+" de "+task.steps.length+".";
    }
    for(const key of ["U","L","D","R"]) {
      const control=playButton(moves[key][0],()=>swim(key));
      control.setAttribute("aria-label",moves[key][1]);
      control.lang="en";
      control.dataset.move=key;
      pad.append(control);
    }
    const arrowControl=e=>{
      if(!layout.isConnected){document.removeEventListener("keydown",arrowControl);return;}
      const key=arrows[e.key];
      if(!key||e.repeat||e.altKey||e.ctrlKey||e.metaKey||cursor===task.steps.length)return;
      e.preventDefault();
      swim(key);
    };
    document.addEventListener("keydown",arrowControl);
    const helm=node("div",undefined,"helm");
    helm.append(trail,pad);
    layout.append(water,helm);
    insert(layout);
  }
  window.PlayWorld={install,balloons,reef};
})();
