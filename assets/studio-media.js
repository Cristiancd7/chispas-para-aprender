(() => {
"use strict";
const types = new Set(["video-quiz","dictation","slides","dialogue"]);
const clean = value => typeof value === "string" ? value.trim() : "";
const normalize = value => clean(value).normalize("NFC").replace(/\s+/gu, " ").toLocaleLowerCase("es");
const make = (tag, className, content) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
};
function source(value, kind) {
  const raw=clean(value);
  if (!raw) return "";
  const inline=kind==="video" ? /^data:video\/(?:mp4|webm|ogg);base64,/i : /^data:image\/(?:png|jpe?g|webp|gif|avif);base64,/i;
  if (inline.test(raw)) return raw;
  try {
    const url=new URL(raw,document.baseURI);
    if (url.origin!==location.origin || url.username || url.password) return "";
    return /^https?:$/.test(url.protocol)||url.protocol==="blob:" ? url.href : "";
  } catch {return "";}
}
const langOf = row => /^en\b/i.test(clean(row.lang))?"en-US":"es-CO";
function localVoice(lang) {
  const all = window.speechSynthesis?.getVoices().filter(voice=>voice.localService) || [];
  return all.find(voice=>voice.lang.toLowerCase()===lang.toLowerCase()) ||
    all.find(voice=>voice.lang.toLowerCase().split("-")[0]===lang.toLowerCase().split("-")[0]);
}
function mount(host, config={}) {
  if (!(host instanceof HTMLElement)) throw TypeError("Se necesita un área para reproducir la actividad.");
  const {type,onComplete}=config;
  const rows=Array.isArray(config.items)?config.items.slice(0,30).filter(row=>row && typeof row==="object"):[];
  const card=make("section","sm-card"),bar=make("div","sm-bar"),progress=make("b","sm-progress"),stage=make("div","sm-stage");
  const feedback=make("p","sm-status");
  feedback.setAttribute("role","status");feedback.setAttribute("aria-atomic","true");
  let alive=true,done=false,index=0,correct=0,video=null,questionOpen=false,utterance=null,opening=false;
  const controller=new AbortController();
  const listen=(el,event,fn)=>el.addEventListener(event,fn,{signal:controller.signal});
  host.append(card);card.append(bar,feedback,stage);bar.append(progress);
  const announce=(msg,state="")=>{feedback.textContent=msg;feedback.dataset.state=state;};
  const button=(label,key,fn,kind)=> {
    const el=make("button","sm-button"+(kind?" sm-"+kind:""),label);
    el.type="button";if(key)el.dataset.studioMedia=key;
    listen(el,"click",fn);return el;
  };
  const focus=(el)=>{if(el){el.tabIndex=el.tabIndex===-1?0:el.tabIndex;el.focus({preventScroll:true});}};
  let stageHeading=null;
  function showHeading(label, active=false) {
    stageHeading=make("h3","sm-prompt",label);
    stageHeading.tabIndex=-1;stage.append(stageHeading);
    if(active)stageHeading.focus({preventScroll:true});
    return stageHeading;
  }
  function stopVoice() {
    if(utterance){
      const last=utterance;utterance=null;last.onend=null;last.onerror=null;
      try{window.speechSynthesis?.cancel();}catch{}
    }
  }
  function speak(line,lang){
    if(!clean(line))return false;
    try {
      const voice=localVoice(lang);
      if(!voice || !window.SpeechSynthesisUtterance)return false;
      stopVoice();
      const speech=new SpeechSynthesisUtterance(line);
      speech.voice=voice;speech.lang=voice.lang;speech.rate=.85;utterance=speech;
      speech.onend=()=>{if(utterance===speech)utterance=null;};
      speech.onerror=()=>{if(utterance===speech){utterance=null;announce("No pudimos reproducir la voz. Puedes seguir con la versión escrita.");}};
      window.speechSynthesis.speak(speech);return true;
    }catch{return false;}
  }
  function finish(scored) {
    if (!alive||done) return;
    done=true;stopVoice();video?.pause();video?.classList.remove("sm-locked");
    stage.replaceChildren();
    progress.textContent="Actividad terminada";
    showHeading(scored?"¡Reto completado!":"¡Recorrido completado!",true);
    announce(scored?"Acertaste "+correct+" de "+rows.length+".":"Listo. Ya recorriste las "+rows.length+" partes.", "good");
    if(typeof onComplete==="function")onComplete({correct:scored?correct:rows.length,total:rows.length});
  }
  function move(delta, scored) {
    if(!alive||done)return;
    stopVoice();
    const target=index+delta;
    if(target>=rows.length){finish(scored);return;}
    if(target<0)return;
    index=target;render(true);
  }
  function release() {
    if(!alive)return;alive=false;controller.abort();stopVoice();
    if(video){video.pause();video.removeAttribute("src");video.load();}
    card.remove();
  }
  const required={
    "dictation":row=>!!clean(row.answer),
    "slides":row=>!!clean(row.prompt)||!!clean(row.text||row.answer)||!!source(row.image,"image"),
    "dialogue":row=>!!clean(row.prompt||row.text),
    "video-quiz":row=>{
      const options=Array.isArray(row.options)?row.options.map(normalize).filter(Boolean):[];
      return clean(row.prompt)&&options.length>=2&&options.length<=8&&new Set(options).size===options.length&&options.includes(normalize(row.answer))
        && row.time!==""&&row.time!==null&&Number.isFinite(Number(row.time))&&Number(row.time)>=0;
    }
  };
  if(!types.has(type)||!rows.length||!rows.every(required[type])){
    announce("Revisa el contenido antes de jugar. Falta completar una o más partes.","bad");
    return release;
  }
  function visual(row) {
    const src=source(row.image,"image");
    if(!src)return;
    const img=make("img","sm-image");
    img.alt=clean(row.imageAlt);img.decoding="async";img.src=src;stage.append(img);
  }
  function render(active=false) {
    stage.replaceChildren();
    announce("");
    const row=rows[index];
    progress.textContent=(type==="dictation"?"Palabra ":type==="slides"?"Diapositiva ":"Turno ")+(index+1)+" de "+rows.length;
    if(type==="dictation"){
      showHeading(clean(row.prompt)||"Escucha y escribe",active);
      const line=clean(row.answer), written=make("p","sm-transcript",line);written.hidden=true;
      const hear=button("Escuchar dictado","hear",()=>{if(!speak(line,langOf(row)))announce("No hay una voz de este idioma disponible en el dispositivo. Puedes usar la versión escrita.");});
      const reveal=button("Ver versión escrita","transcript",()=>{
        written.hidden=!written.hidden;reveal.textContent=written.hidden?"Ver versión escrita":"Ocultar versión escrita";reveal.setAttribute("aria-expanded",String(!written.hidden));
      });reveal.setAttribute("aria-expanded","false");
      const actions=make("div","sm-actions");actions.append(hear,reveal);
      const form=make("form","sm-form"),label=make("label","sm-label","Tu respuesta"),field=make("input","sm-input");
      field.maxLength=500;field.required=true;field.autocomplete="off";field.spellcheck=false;field.setAttribute("autocapitalize","off");
      label.append(field);
      const check=button("Comprobar","check",()=>{},"primary");check.type="submit";
      const next=button(index===rows.length-1?"Ver resultado":"Continuar","next",()=>move(1,true),"primary");
      next.hidden=true;form.append(label,check);stage.append(actions,written,form,next);
      listen(form,"submit",event=>{
        event.preventDefault();if(field.disabled||!clean(field.value))return;
        const ok=normalize(field.value)===normalize(line);
        if(ok)correct++;
        announce(ok?"¡Bien hecho!":"La respuesta era: "+line,ok?"good":"bad");
        stopVoice();field.disabled=true;check.hidden=true;next.hidden=false;focus(next);
      });
      return;
    }
    if(type==="slides"){
      showHeading(clean(row.prompt)||"Explora esta idea",active);visual(row);
      const line=clean(row.text||row.answer);if(line)stage.append(make("p","sm-body",line));
    } else {
      stage.dataset.turn=String(index%2);
      showHeading(clean(row.speaker)||"Personaje",active);visual(row);
      const line=clean(row.text||row.prompt), bubble=make("blockquote","sm-bubble",line);
      stage.append(bubble,button("Escuchar el diálogo","hear",()=>{if(!speak(line,langOf(row)))announce("No hay una voz compatible en este dispositivo. El diálogo está escrito arriba.");}));
    }
    const actions=make("div","sm-actions");
    const prev=button("Anterior","previous",()=>move(-1,false));prev.disabled=index===0;
    actions.append(prev,button(index===rows.length-1?"Terminar":"Siguiente","next",()=>move(1,false),"primary"));stage.append(actions);
  }
  if(type!=="video-quiz"){render();return release;}
  const url=source(config.video||rows.find(row=>clean(row.video))?.video,"video");
  if(!url || rows.some((row,i)=>i>0&&Number(row.time)<=Number(rows[i-1].time))){
    announce("Usa un video local o del mismo sitio y ordena las preguntas por tiempos distintos.","bad");return release;
  }
  video=make("video","sm-video");
  video.controls=true;video.preload="metadata";video.playsInline=true;video.disablePictureInPicture=true;
  video.setAttribute("aria-label","Video de la actividad");
  card.insertBefore(video,feedback);video.src=url;
  progress.textContent="Video con "+rows.length+" preguntas";
  announce("Reproduce el video. Se detendrá para mostrar cada pregunta.");
  listen(video,"loadedmetadata",()=>{
    if(!Number.isFinite(video.duration))return;
    if(rows.some(row=>Number(row.time)>video.duration+.05)){
      video.pause();stage.replaceChildren();video.hidden=true;
      announce("Hay una pregunta que empieza después de que termina el video.","bad");
    }
  });
  listen(video,"error",()=>{questionOpen=false;stage.replaceChildren();announce("No pudimos abrir este video. Usa un archivo compatible.","bad");});
  function ask(){
    if(done||questionOpen||!alive||video.hidden||index>=rows.length)return;
    const row=rows[index];questionOpen=true;opening=true;
    video.pause();video.classList.add("sm-locked");video.removeAttribute("controls");
    if(video.currentTime>Number(row.time)+.1)try{video.currentTime=Number(row.time);}catch{}
    stage.replaceChildren();announce("");
    progress.textContent="Pregunta "+(index+1)+" de "+rows.length;
    showHeading(row.prompt,true);
    const choices=make("div","sm-options");stage.append(choices);
    let answered=false;
    for(const option of row.options.map(clean).filter(Boolean)){
      choices.append(button(option,"option",()=>{
        if(answered)return;answered=true;
        const ok=normalize(option)===normalize(row.answer);if(ok)correct++;
        choices.querySelectorAll("button").forEach(control=>{control.disabled=true;if(normalize(control.textContent)===normalize(row.answer))control.classList.add("sm-answer");});
        announce(ok?"¡Bien hecho!":"La respuesta era: "+row.answer,ok?"good":"bad");
        const last=index===rows.length-1;
        const next=button(last?"Ver resultado":"Seguir viendo","next",()=>{
          if(last){finish(true);return;}
          index++;questionOpen=false;opening=false;video.classList.remove("sm-locked");video.controls=true;
          stage.replaceChildren();announce("Continúa viendo el video.");video.focus({preventScroll:true});
          video.play()?.catch(()=>announce("Pulsa reproducir para continuar."));
        },"primary");stage.append(next);focus(next);
      }));
    }
    opening=false;
  }
  const atCue=()=>!done&&!questionOpen&&index<rows.length&&video.currentTime+.05>=Number(rows[index].time);
  listen(video,"play",()=>{if(questionOpen){video.pause();return;}if(atCue())ask();});
  listen(video,"timeupdate",()=>{if(!opening&&atCue())ask();});
  listen(video,"ended",()=>{if(atCue())ask();});
  return release;
}
Object.defineProperty(window,"ChisStudioMedia",{value:Object.freeze({mount}),configurable:true});
})();
