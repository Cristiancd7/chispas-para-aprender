(() => {
  const id = document.currentScript?.dataset.campaign;
  if (!id) return;
  if (new URLSearchParams(location.search).get("modo")!=="rapido") {
    location.replace("../campaign.html?juego="+encodeURIComponent(id));
    return;
  }
  if (id==="verb-express") return;
  const quick={
    "memoria-del-bosque":["#level-title",0,"Voltea dos cartas por turno y encuentra las parejas iguales."],
    "ritmo-de-luciernagas":["#level",1,"Observa las luces y toca las luciérnagas en el mismo orden."],
    "detectives-de-palabras":["#clue",2,"Escucha la pista y elige la palabra."],
    "story-steps":["#story-name",3,"Put the three scenes in order. What happens first, next and last?"]
  };
  if(!quick[id])return;
  const [selector,scene,instruction]=quick[id];
  document.addEventListener("DOMContentLoaded",()=>{
    const $=selector=>document.querySelector(selector);
    const target=$(selector);
    const english=id==="story-steps";
    const rhythm=id==="ritmo-de-luciernagas";
    if(!target)return;
    const css=document.createElement("link");
    css.rel="stylesheet";
    css.href="../quick.css?v=1";
    document.head.append(css);
    document.body.classList.add("quick-world");
    document.body.style.setProperty("--photo-x",scene%3*50+"%");
    document.body.style.setProperty("--photo-y",Math.floor(scene/3)*50+"%");
    const speaker=document.createElement("button");
    speaker.type="button";
    speaker.className="quick-read";
    speaker.textContent=english?"Escuchar en inglés":"Escuchar";
    const help=document.createElement("span");
    help.setAttribute("role","status");
    const bar=document.createElement("div");
    bar.className="quick-bar";
    bar.append(speaker,help);
    const anchor=$(".story-intro") || $(".hero h1 + p");
    if(anchor)anchor.after(bar);
    else target.after(bar);
    let active;
    function stop(){
      active=null;
      window.speechSynthesis?.cancel();
      speaker.classList.remove("reading");
    }
    function read(message){
      stop();
      help.textContent="";
      function fallback(){help.textContent="No se pudo iniciar la voz. Lee las instrucciones en pantalla.";}
      if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return fallback();
      const voice=new SpeechSynthesisUtterance(message);
      voice.lang=english?"en-US":"es-CO";
      voice.rate=.86;
      voice.onstart=()=>{if(voice===active)speaker.classList.add("reading");};
      voice.onerror=e=>{
        if(voice!==active)return;
        speaker.classList.remove("reading");
        if(!["canceled","interrupted"].includes(e.error))fallback();
      };
      voice.onend=()=>{if(voice===active)speaker.classList.remove("reading");};
      active=voice;
      window.ChisArcade?.duck(message.length*90);
      window.speechSynthesis.speak(voice);
    }
    function prompt(){
      const title=english?target.querySelector("[lang=en]")?.textContent:target.textContent;
      read(instruction+" "+(title??""));
    }
    function enabled(){
      try{return localStorage.getItem("chispas-arcade-narration")!=="off";}catch{return true;}
    }
    speaker.addEventListener("click",prompt);
    if(english&&$("#story-es")?.getAttribute("aria-pressed")==="false")$("#story-es").click();
    if(english)$("#story-options")?.addEventListener("click",event=>{
      const line=event.target.closest(".story-choice")?.querySelector("strong")?.textContent;
      if(line&&enabled())read(line);
    });
    if(!rhythm){
      new MutationObserver(()=>{if(enabled()&&!document.hidden)prompt();}).observe(
        target,{childList:true,subtree:true,characterData:true});
    }else{
      for(const button of [$("#action"),$("#replay")])button?.addEventListener("click",stop,true);
    }
    window.addEventListener("pagehide",stop);
    document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
    if(enabled()&&navigator.userActivation?.isActive)prompt();
  });
})();
