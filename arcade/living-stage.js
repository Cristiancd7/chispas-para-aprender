(() => {
  "use strict";
  const worlds={memory:0,rhythm:1,choice:2,letters:3,sequence:4,listen:5,balloons:6,reef:7};
  const album=[
    [[0,1,2],[3,1,4,3]],
    [[5,6,6,5,5],[7,4,7,8,11]],
    [[9,9,9,9,11],[10,10,11,8,0]],
    [[12,8,12,12,11,12],[13,13,13,13,13,13]],
    [[5,14,14,14,5,14],[14,13,13,13,14,3]],
    [[7,7,4,4,11,3],[15,15,15,15,3,15,3]]
  ];
  const gems={Red:4,Blue:5,Yellow:6,Green:7,Purple:4,Orange:6};
  function sprite(i,cls="treasure"){
    const img=document.createElement("span");
    img.className=cls;
    img.setAttribute("aria-hidden","true");
    img.style.setProperty("--u",i%4*100/3+"%");
    img.style.setProperty("--v",Math.floor(i/4)*100/3+"%");
    return img;
  }
  function photo(task,chapter,round,value){
    const index=[...task.answer,...task.extras].indexOf(value);
    return sprite(album[chapter][round][index],"journal-frame");
  }
  function fly(from,to){
    if(!to||!from.animate||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)return;
    const a=from.getBoundingClientRect(), b=to.getBoundingClientRect();
    const x=b.left-a.left+(b.width-a.width)/2, y=b.top-a.top+(b.height-a.height)/2;
    to.animate([{transform:"translate("+(-x)+"px,"+(-y)+"px) scale(1.4) rotate(-9deg)"},{transform:"translate("+(-x*.45)+"px,"+(-y*.5-45)+"px) scale(1.15)"},{transform:"none"}],{duration:450,easing:"ease-out"});
  }
  function mount({game,panel,task,chapter,round,node,button,status}){
    const type=game.type;
    if(!Object.hasOwn(worlds,type))return;
    const n=worlds[type];
    const board=node("div",undefined,"landscape");
    const scenery=node("div",undefined,"panorama");
    scenery.setAttribute("aria-hidden","true");
    board.style.setProperty("--image",n<4?'url("realms.webp")':'url("journeys.webp")');
    board.style.setProperty("--cx",(n%2)*100+"%");
    board.style.setProperty("--cy",(Math.floor(n%4/2))*100+"%");
    board.append(scenery);
    const dust=node("div",undefined,"floating-lights");
    dust.setAttribute("aria-hidden","true");
    for(let i=0;i<13;i++){
      const dot=node("i");
      dot.style.left=(4+i*37%92)+"%";
      dot.style.top=(20+i*19%77)+"%";
      dot.style.animationDelay=-1.7*i+"s";
      dust.append(dot);
    }
    board.append(dust);
    const q=s=>panel.querySelector(s);
    panel.insertBefore(board,status);
    const pool=q(".campaign-pool");
    const tray=q(".campaign-tray");
    const hint=q(".campaign-hint");
    const add=(...elements)=>elements.filter(Boolean).forEach(e=>board.append(e));
    if(type==="memory"){
      const cabinet=node("div",undefined,"trophy-case");
      cabinet.setAttribute("aria-hidden","true");
      for(let i=0;i<task.pairs.length;i++)cabinet.append(node("span"));
      const count=q(".match-count");
      const meter=node("div",undefined,"memory-meter");
      meter.append(count,cabinet);
      add(meter,q(".campaign-memory"));
    }
    if(type==="rhythm"){
      const notes=node("div",undefined,"light-string");
      notes.setAttribute("aria-hidden","true");
      const skipped=task.rule.includes("drop")?1:0;
      for(let i=0;i<task.length-skipped;i++)notes.append(node("span"));
      add(notes,q(".campaign-pads"),q(".signal-button"));
    }
    if(type==="choice"){
      const guide=node("div",undefined,"detective-guide");
      const label=node("span","Case "+(chapter+1)+" · Clue "+(round+1));
      window.ChispasEnglish.addCaption(label,"Caso "+(chapter+1)+" · Pista "+(round+1));
      const inspect=button("Find a hint",()=>{
        hint.open=!hint.open;
        inspect.setAttribute("aria-expanded",String(hint.open));
        if(hint.open)inspect.classList.add("inspecting");
        else inspect.classList.remove("inspecting");
      },"glass-tool");
      window.ChispasEnglish.addCaption(inspect,"Buscar pista");
      inspect.prepend(sprite(9));
      inspect.setAttribute("aria-expanded","false");
      guide.append(sprite(13),label,inspect);
      hint.addEventListener("toggle",()=>{
        inspect.setAttribute("aria-expanded",String(hint.open));
        inspect.classList.toggle("inspecting",hint.open);
      });
      add(guide,hint,pool);
    }
    if(type==="letters"){
      const sky=node("div",undefined,"constellation");
      sky.setAttribute("aria-hidden","true");
      for(let i=0;i<task.answer.length;i++){
        const star=sprite(11);
        star.style.setProperty("--alt",Math.round(23*Math.sin(i*1.8))+"px");
        sky.append(star);
      }
      add(sky,tray,pool);
    }
    if(type==="sequence"){
      const book=node("div",undefined,"journal-title");
      const cover=sprite([0,5,11,12,14,15][chapter],"journal-frame");
      book.append(cover,node("span",game.chapters[chapter].name));
      book.lang="en";
      add(book,tray,pool);
    }
    if(type==="listen"){
      const receiver=node("div",undefined,"receiver");
      const dial=node("div",undefined,"tuning");
      const freq=node("span","CH 0"+(chapter+1)+"   •   "+(95+chapter)+"."+round+" FM");
      dial.append(freq,q(".radio-scope"),q(".transmit"));
      receiver.append(sprite(14),dial,sprite(10));
      add(receiver,pool);
    }
    if(type==="balloons"){
      const field=q(".air-field");
      const used=new Set();
      [...field.children].forEach((b,i)=>{
        const value=b.dataset.word;
        let art=gems[value]??[4,5,6,7][i];
        while(used.has(art))art=4+(art-3)%4;
        used.add(art);
        const balloon=sprite(art);
        if(value==="Purple")balloon.style.filter="hue-rotate(-75deg)";
        if(value==="Orange")balloon.style.filter="hue-rotate(-23deg)";
        b.prepend(balloon);
      });
      add(field);
    }
    if(type==="reef"){
      const fish=sprite(15);
      fish.classList.add("swimming");
      add(fish,q(".reef-layout"));
    }
  }
  window.LivingStage={mount,sprite,photo,fly};
})();
