/* Chispita: shared presenter; audio begins with a user gesture for the homepage and activities. */
(() => {
  'use strict';
  if (window.ChispitaHost) return;
  const ID='chispita-shared-host', KEY='chispita-presenter-v1';
  const speech=window.speechSynthesis;
  let wonGesture=false, own=null, last='', lastAt=0, current='', enabled=false, dismissed=false, shown=false;
  let box, message, portrait, toggle, repeat, close, style, obs, dockLesson=null, routeTimer=0, clearTimer=0, voiceTimer=0, soundTurn=0, lastLang='es-CO', attempts=0;
  const now=()=>Date.now();
  const prefs=(value)=>{try{if(value!==undefined)localStorage.setItem(KEY,value?'on':'off');return localStorage.getItem(KEY)!=='off';}catch{return true;}};
  enabled=prefs();
  const min=(s,n=230)=>String(s??'').replace(/\s+/g,' ').trim().slice(0,n);
  function visible(el) { return !!el && !el.closest('[hidden],[inert],[aria-hidden="true"]') && el.getClientRects().length>0; }
  const guidance={"home":["es","¡Hola! Soy Chispita. Aquí puedes elegir una actividad, jugar en Arcade o explorar los mundos de Entorno."],"catalog":["es","Estás en Actividades. Busca un tema para practicar o abre su cuadernillo para imprimir."],"catalogEn":["es","En Inglés puedes practicar palabras y verbos. Usa el botón de escuchar para oír cómo se pronuncian."],"avatar":["es","Este es tu vestidor. Cambia el cabello, la ropa y los accesorios, y guarda tu personaje."],"profile":["es","En Mi perfil puedes ver tus Chispitas y revisar las actividades que ya completaste."],"editor":["es","Estás en el creador. Elige una plantilla, arma tu actividad y pruébala antes de guardarla."],"arcade":["es","Bienvenido a Arcade. Cada juego tiene un reto distinto. Elige una tarjeta para empezar."],"reading":["es","Esta es la ruta de lectura. Mira primero la palabra completa y relaciónala con su dibujo."],"room":["es","Esta es la sala de clase. Si tienes un código del docente, úsalo para entrar al mismo reto que tu grupo."],"teacher":["es","Este espacio es para docentes. Aquí encuentras materiales y opciones para crear actividades o trabajar con tu grupo."],"pilot":["es","Este es el espacio del piloto. Aquí puedes preparar una prueba de lectura y revisar sus resultados."],"reference":["es","Estas son las referencias. Aquí puedes consultar los recursos que sirvieron para crear las actividades."],"solar":["en","Let's visit the Solar System! Tap a planet to see it up close."],"stars":["en","Look up! Explore the stars and find the shapes they make together."],"seasons":["en","Let's explore the seasons. Watch how the same place changes during the year."],"weather":["en","This is the weather lab. Try the controls to see rain, wind, and sunshine."],"christmas":["en","Welcome to the winter village. Explore the lights, snow, and Santa's sleigh."],"worlds":["es","Estás en Entorno. Elige el universo, las estaciones, el clima o la aldea navideña para explorarlos."],"train":["en","Welcome aboard! Put the words in order to build a sentence in the present simple."],"gameEn":["en","Read the challenge in English. You can listen to it before choosing an answer."],"math":["es","En este reto, cuenta o compara los dibujos antes de responder."],"letters":["es","Mira las letras y escucha sus sonidos. Después elige la sílaba o la palabra que corresponde."],"sequence":["es","Observa los dibujos. Piensa qué pasa al principio, luego y al final."],"gameEs":["es","Mira la ilustración y lee la consigna. Puedes escucharla antes de responder."],"puzzle":["en","Look at the picture and place the pieces where they fit. You can move them again."],"memory":["en","Turn over two cards and try to remember where each picture is hiding."],"rhythm":["en","Listen to the rhythm and repeat it. Start slowly so you can follow the pattern."],"detectives":["en","Read the clues and choose the word that fits. Check each clue before you answer."],"arcadeEn":["en","Listen to the instructions, then take your first turn."],"roomLive":["es","Ya estás en una sala. Responde la pregunta cuando aparezca y espera a que tu docente avance."],"privacy":["es","Estás en la página de privacidad. Aquí puedes leer qué se guarda y cómo se usa en Chispas."]};
  const replies={"es":{"retry":["Esa no era. Sigue intentando. Mira la pista y prueba otra vez.","Casi. Vuelve a mirar las opciones y prueba otra vez.","Todavía no. Tómate tu tiempo y sigue intentando."],"success":["¡Bien hecho! ¿Vamos con el siguiente reto?"]},"en":{"retry":["Not quite. Keep trying! Look at the clue and try again.","Take another look at the clue. You can try again."],"success":["Nice work! Ready for the next challenge?"]}};
  function context(){
    const params=new URLSearchParams(location.search), activity=params.get('actividad')||params.get('activity')||'', game=params.get('juego')||params.get('game')||'';
    const path=location.pathname.toLowerCase(), pane=document.querySelector('#game:not([hidden])'), local=pane?.dataset?.chispitaActivity||'', lang=pane?.dataset?.chispitaLanguage;
    const section=['game','catalog','avatar','profile','editor','home'].find(id=>visible(document.getElementById(id)))||'';
    const key=(local||((section==='game'||!section)?activity:'')||game||path).toLowerCase();
    const activeScene=[...document.querySelectorAll('#tabs button')].find(b=>visible(b)&&b.matches('.on,.active,.current,[aria-pressed="true"],[aria-current]'));
    const scene=(visible(document.getElementById('app'))?activeScene?.textContent||document.querySelector('#name')?.textContent||'':'').toLowerCase();
    const campaign=(params.get('campaign')||params.get('id')||location.hash||'').toLowerCase();
    const clue=(key+' '+campaign+' '+document.title).toLowerCase();
    const blocked=[...document.querySelectorAll('[data-chispita-host="off"]')].some(visible);
    let area;
    if(/\/entorno/.test(path)){
      area=/constel|stars|estrellas/.test(scene)?'stars':/seasons|estaci/.test(scene)?'seasons':/weather|clima/.test(scene)?'weather':/christmas|navidad/.test(scene)?'christmas':/solar|univers|planet/.test(scene)?'solar':'worlds';
    }else if(/\/arcade\/(index\.html)?$/.test(path)&&!game){area='arcade';}
    else if(/present-rail|present-simple-express|verb-express/.test(clue)){area='train';}
    else if(/\/arcade\//.test(path)||game){
      area=/jigsaw|puzzle/.test(clue)?'puzzle':/memoria|memory/.test(clue)?'memory':/ritmo|rhythm/.test(clue)?'rhythm':/detective/.test(clue)?'detectives':'arcadeEn';
    }else if(/\/sala\.html$/.test(path)){area=visible(document.getElementById('room'))?'roomLive':'room';}
    else if(/\/ruta-lectura/.test(path)){area='reading';}
    else if(/\/docentes/.test(path)){area='teacher';}
    else if(/\/piloto/.test(path)){area='pilot';}
    else if(/\/privacidad/.test(path)){area='privacy';}
    else if(/\/referentes/.test(path)){area='reference';}
    else if(section==='game'){
      area=lang==='en'||/english|traffic-light/.test(key)?'gameEn':/serie|secuencia/.test(key)?'sequence':/silaba|silabario|letras|vocal/.test(key)?'letters':/num|fruta|compara|mates|cuenta/.test(key)?'math':'gameEs';
    }else if(section==='catalog'&&document.getElementById('activity-topic')?.value==='ingles'){area='catalogEn';}
    else area=guidance[section]?section:'home';
    const english=guidance[area]?.[0]==='en';
    return {id:path+'|'+area+'|'+activity+'|'+game+'|'+local+(blocked?'|off':''),blocked,player:!!local||section==='game'||(/\/arcade\//.test(path)&&area!=='arcade'),english,area};
  }
  function icon(){
    return '<svg viewBox="0 0 84 84" aria-hidden="true"><defs><linearGradient id="chpGlow" x2=".8" y2="1"><stop stop-color="#fff8b3"/><stop offset="1" stop-color="#ffc24e"/></linearGradient></defs><path d="M42 7c2.8 0 4.7 4.3 7.5 9.1l8 13 15.1 4.6c5.7 1.6 7.3 4.3 1.2 10l-11.3 10 1.2 16c.5 5.3-2.3 6.2-7.7 3.1l-14-8-14 8c-5.4 3.1-8.2 2.2-7.7-3.1l1.2-16-11.3-10c-6.1-5.7-4.5-8.4 1.2-10l15.1-4.6 8-13C37.3 11.3 39.2 7 42 7Z" fill="url(#chpGlow)" stroke="#98571e" stroke-width="2"/><path d="M23 37c7-2 13-13 16-20" fill="none" stroke="#fffad2" stroke-width="2.2" stroke-linecap="round"/><g class="chp-eyes" fill="#3d244b"><ellipse cx="34" cy="42" rx="2.4" ry="3.5"/><ellipse cx="50" cy="42" rx="2.4" ry="3.5"/></g><g fill="#ff977a" opacity=".7"><ellipse cx="28" cy="48" rx="3.7" ry="1.8"/><ellipse cx="56" cy="48" rx="3.7" ry="1.8"/></g><path class="chp-mouth" d="M37.4 49.5Q42 55 46.6 49.5" fill="none" stroke="#4d2c51" stroke-width="1.8" stroke-linecap="round"/></svg>';
  }
  function btn(label, className){
    const e=document.createElement('button'); e.type='button'; e.className=className;e.textContent=label;return e;
  }
  function setup(){
    if(box) return; if(!document.body) return;
    style=document.createElement('style');
    style.textContent=`
    #${ID}{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:1000;display:flex;align-items:flex-end;gap:6px;max-width:calc(100vw - 22px);font:600 14px/1.45 system-ui,sans-serif;color:#221c36;pointer-events:none;isolation:isolate}
    #${ID}[hidden]{display:none!important}#${ID} .chp-card{width:min(272px,calc(100vw - 76px));box-sizing:border-box;border:1px solid #c4a3e7;border-radius:14px;background:#fff9ed;color:#231b39;box-shadow:0 10px 32px #1e124633;padding:10px 12px;pointer-events:auto}
    #${ID} .chp-top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}#${ID} .chp-name{color:#663d8f;font-size:12px;font-weight:800;letter-spacing:.045em}#${ID} .chp-copy{margin:4px 0 8px;overflow-wrap:anywhere;font-size:14px;font-weight:625;line-height:1.4}
    #${ID} button{font:inherit;cursor:pointer;min-height:30px;min-width:30px;padding:3px 8px;background:#fff;border:1px solid #d4bde8;border-radius:8px;color:#402565;box-sizing:border-box}#${ID} button:focus-visible{outline:3px solid #6f36b4;outline-offset:2px}#${ID} .chp-close{margin:-4px -5px 0 0;min-height:26px;min-width:26px;padding:0;font-size:18px;background:transparent;border:0}
    #${ID} .chp-tools{display:flex;gap:4px;flex-wrap:wrap}#${ID} .chp-tools button{font-size:11px}#${ID} .chp-tools button[aria-pressed="true"]{background:#eaddf6;border-color:#9b71c4}
    #${ID} .chp-star{order:2;pointer-events:auto;border:0;padding:0;background:transparent;filter:drop-shadow(0 4px 8px #2b194344);width:53px;height:53px;flex:0 0 53px}#${ID} .chp-star svg{width:100%;height:100%;display:block;transform-origin:center 66%;animation:chp-float 3.9s ease-in-out infinite}#${ID} .chp-eyes{transform-origin:42px 42px;animation:chp-blink 6s ease-in-out infinite}
    #${ID}[data-speaking] .chp-mouth{transform-origin:42px 50px;animation:chp-mouth .27s ease-in-out infinite alternate}#${ID}[data-collapsed] .chp-card{display:none}#${ID}:not([data-collapsed]) .chp-card{animation:chp-in .31s cubic-bezier(.2,.78,.32,1.08) both}
    @keyframes chp-float{50%{transform:translateY(-5px) rotate(5deg)}}@keyframes chp-blink{46%,50%{transform:scaleY(1)}48%{transform:scaleY(.15)}}@keyframes chp-mouth{to{transform:scaleY(1.74) translateY(1px)}}@keyframes chp-in{from{opacity:0;transform:translateX(15px) scale(.96)}}
    @media(max-width:520px){#${ID}{right:max(6px,env(safe-area-inset-right));bottom:max(7px,env(safe-area-inset-bottom));gap:3px}#${ID} .chp-star{width:43px;height:43px;flex-basis:43px}#${ID} .chp-card{width:min(245px,calc(100vw - 55px));padding:8px 9px}#${ID} button{min-height:36px}}
    .chp-activity-dock{display:block;min-width:0;margin-top:12px}
    .chp-activity-dock #chispita-shared-host[data-lane]{position:static;inset:auto;z-index:auto;width:100%;max-width:100%;align-items:center;gap:9px}
    .chp-activity-dock #chispita-shared-host .chp-star{order:0;width:44px;height:44px;flex:0 0 44px}
    .chp-activity-dock #chispita-shared-host .chp-card{width:auto;max-width:min(100%,38rem);box-shadow:none;border-radius:12px}
    .chp-activity-dock #chispita-shared-host .chp-copy{margin-bottom:5px}
    @media(max-width:520px){.chp-activity-dock #chispita-shared-host .chp-star{width:36px;height:36px;flex-basis:36px}.chp-activity-dock #chispita-shared-host .chp-card{padding:7px 9px}}
    @media(prefers-reduced-motion:reduce){#chispita-shared-host *,#chispita-shared-host *::before,#chispita-shared-host *::after{animation:none!important;transition:none!important}}
    `;
    document.head.append(style);
    box=document.createElement('aside');box.id=ID;box.hidden=true;box.setAttribute('aria-label','Chispita');box.dataset.collapsed='';
    portrait=btn('','chp-star');portrait.innerHTML=icon();portrait.setAttribute('aria-label','Mostrar u ocultar a Chispita');portrait.setAttribute('aria-expanded','false');
    const card=document.createElement('div');card.className='chp-card';
    const top=document.createElement('div');top.className='chp-top';const name=document.createElement('span');name.className='chp-name';name.textContent='CHISPITA';
    close=btn('×','chp-close');close.setAttribute('aria-label','Ocultar mensaje');top.append(name,close);
    message=document.createElement('p');message.className='chp-copy';message.setAttribute('role','status');message.setAttribute('aria-live','polite');
    const tools=document.createElement('div');tools.className='chp-tools';toggle=btn('Activar voz','chp-toggle');repeat=btn('Escuchar','chp-repeat');tools.append(toggle,repeat);card.append(top,message,tools);box.append(portrait,card);
    document.body.append(box);
    portrait.onclick=()=>{if(box.hidden)return;if(box.hasAttribute('data-collapsed')){dismissed=false;show(true);if(!message.textContent)intro(context(),false);}else {dismissed=true;collapse(true);}};
    close.onclick=()=>{dismissed=true;collapse(true);portrait.focus({preventScroll:true});};
    toggle.onclick=()=>{wonGesture=true;enabled=!enabled;prefs(enabled);syncToggle();if(enabled)speak(message.textContent,lastLang);};
    repeat.onclick=()=>{wonGesture=true;speak(message.textContent,lastLang);};syncToggle();
  }
  function syncToggle(){if(!toggle)return;toggle.textContent=enabled?'Silenciar guía':'Activar voz';toggle.setAttribute('aria-pressed',String(enabled));}
  function show(keep=false){if(!box)return;box.hidden=false;delete box.dataset.collapsed;portrait.setAttribute('aria-expanded','true');clearTimeout(clearTimer);if(!keep)clearTimer=setTimeout(()=>collapse(false),8500);}
  function collapse(user){if(!box)return;box.dataset.collapsed='';portrait.setAttribute('aria-expanded','false');clearTimeout(clearTimer);if(user&&!speech?.speaking)delete box.dataset.speaking;}
  function busy(){
    if(document.hidden || own || speech?.speaking || speech?.pending)return true;
    const v=window.ChisVoice;
    if(v && (v.speaking===true||v.busy===true||(typeof v.isSpeaking==='function'&&v.isSpeaking())||(typeof v.isBusy==='function'&&v.isBusy())))return true;
    return [...document.querySelectorAll('audio,video')].some(m=>!m.paused&&!m.ended&&!m.muted&&m.volume>0);
  }
  function speak(text,lang){
    text=min(text);if(!text||!wonGesture||busy()||context().blocked)return false;
    const v=window.ChisVoice;
    if(v?.speak){
      const turn=++soundTurn;box.dataset.speaking='';
      const finish=()=>{if(turn===soundTurn)delete box.dataset.speaking;};
      try{
        const r=v.speak(text,{lang,character:'chispita',rate:.90,pitch:1.3,interrupt:false,onstart:()=>{if(turn===soundTurn)box.dataset.speaking='';},onend:finish,onerror:finish});
        if(!r){finish();}else{
        if(typeof r.then==='function')r.catch(finish);
        setTimeout(()=>{if(turn===soundTurn)delete box.dataset.speaking;},Math.min(7200,750+text.length*65));return true;}
      }catch{delete box.dataset.speaking;}
    }
    if(!speech||!window.SpeechSynthesisUtterance)return false;
    const u=new SpeechSynthesisUtterance(text);const key=lang.slice(0,2);
    const valid=speech.getVoices().filter(v=>v.localService&&v.lang.toLowerCase().startsWith(key));
    if(!valid.length)return false;
    const pattern=/samantha|victoria|zira|jenny|aria|ana|paulina|sabina|helena|monica|mónica|lucia|sofia|dalia|elvira|female|google.*english/i;
    u.voice=valid.find(x=>pattern.test(x.name)&&x.localService)||valid.find(x=>pattern.test(x.name))||valid.find(x=>x.localService)||valid[0]||null;
    u.lang=u.voice?.lang||lang; u.pitch=1.36;u.rate=.94;u.volume=.77;
    own=u;box.dataset.speaking='';
    const end=()=>{if(own===u){own=null;delete box.dataset.speaking;}};
    u.onend=end;u.onerror=end;try{speech.speak(u);setTimeout(end,Math.min(12000,1200+text.length*99));return true;}catch{end();return false;}
  }
  function say(text, options={}){
    setup();if(!box||context().blocked)return false;
    const lang=options.lang||(context().english?'en-US':'es-CO'), t=min(text);
    if(!t||!options.force&&t===last&&now()-lastAt<16000)return false;
    if(dismissed&&!options.force)return false;
    last=t;lastAt=now();lastLang=lang; message.lang=lang;message.textContent=t;
    place();show(options.keep===true);
    clearTimeout(voiceTimer);
    if(options.voice!==false&&enabled&&!speak(t,lang)&&wonGesture&&busy()){
      const from=context().id;
      const tryOnce=left=>{voiceTimer=setTimeout(()=>{if(!enabled||dismissed||document.hidden||context().id!==from||message.textContent!==t)return;if(!speak(t,lang)&&left>0&&busy())tryOnce(left-1);},360);};
      tryOnce(3);
    }
    return true;
  }
  function intro(c,voiced){
    if(c.blocked)return;
    if(box)delete box.dataset.reaction;
    const [locale,text]=guidance[c.area]||guidance.home;
    say(text,{voice:voiced,force:true,lang:locale==='en'?'en-US':'es-CO'});
  }
  function place(){
    if(!box)return;
    const lesson=document.querySelector('#game:not([hidden]) > .panel');
    if(lesson&&dockLesson!==lesson&&box.dataset.reaction){
      clearTimeout(voiceTimer);delete box.dataset.reaction;message.textContent='';collapse(false);
    }
    dockLesson=lesson;
    let dock=lesson?.querySelector(':scope > .chp-activity-dock');
    if(lesson&&!dock){
      dock=document.createElement('div');dock.className='chp-activity-dock';
      lesson.append(dock);
    }
    const full=document.fullscreenElement,modal=[...document.querySelectorAll('dialog[open]')].filter(visible).at(-1);
    const parent=dock|| (full&&!/^(CANVAS|VIDEO)$/.test(full.nodeName)?full:modal||document.body);
    if(box.parentElement!==parent)parent.append(box);
  }
  function reaction(kind,lang){
    const locale=/^en/i.test(lang||'')?'en':'es',variants=replies[locale][kind];
    if(!variants)return;
    const message=variants[kind==='retry'?attempts++%variants.length:0];
    if(say(message,{lang:locale==='en'?'en-US':'es-CO',kind,keep:true}))box.dataset.reaction=kind;
  }
  function route(){
    setup();if(!box)return;place();
    const c=context();
    if(c.id===current)return;
    current=c.id;last='';attempts=0;dismissed=false;shown=false;clearTimeout(voiceTimer);
    if(c.blocked){box.hidden=true;return;}
    const before=box.getBoundingClientRect();
    box.hidden=false;box.dataset.lane=c.player?"game":"page";
    const after=box.getBoundingClientRect();
    if(before.width&&after.width&&(Math.abs(before.left-after.left)>8)&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
      box.animate([{translate:(before.left-after.left)+"px 0"},{translate:"0 0"}],{duration:480,easing:"cubic-bezier(.24,.88,.33,1)"});
    }
    // Every route starts with a readable welcome. Automatic audio only after consent and a user gesture.
    shown=true;intro(c,wonGesture);
  }
  function classify(text){
    const t=(text||'').toLowerCase();
    if(/\b(incorrecto|incorrecta|int[ée]ntalo|vuelve a intentar|prueba otra vez|esa no era|no es correcto|respuesta equivocada|try again|not quite|incorrect|wrong answer)\b/.test(t))return 'retry';
    if(/\b(correcto|correcta|muy bien|bien hecho|lograste|acertaste|ganaste|correct|well done|great job|you win|you won|nice work)\b/.test(t))return 'success';
    return '';
  }
  const feedbackSel='[data-chispita-feedback],.answer-feedback,.activity-feedback,.game-feedback,#feedback';
  function observe(records){
    let relevant=false;
    for(const r of records){const target=r.target.nodeType===1?r.target:r.target.parentElement;if(target?.closest('#'+ID))continue;relevant=true;break;}
    if(!relevant)return;
    clearTimeout(routeTimer);routeTimer=setTimeout(route,110);
    if(!shown||dismissed||now()-lastAt<1800||!context().player||context().blocked)return;
    for(const r of records){
      const p=r.target.nodeType===1?r.target:r.target.parentElement;
      if(p?.closest('#'+ID))continue;
      const options=[p?.closest(feedbackSel),...[...r.addedNodes||[]].filter(e=>e.nodeType===1).map(e=>e.matches(feedbackSel)?e:e.querySelector(feedbackSel))];
      for(const e of options){if(!e||!visible(e)||e.dataset.chispitaExplicit||e.closest('#'+ID))continue;const v=min(e.textContent,110),k=classify(v);if(!k)continue;
        const c=context();reaction(k,c.english?'en-US':'es-CO');return;
      }
    }
  }
  function init(){
    document.documentElement.dataset.chispitaPresenter="active";
    const deDupe=document.createElement("style");deDupe.textContent='html[data-chispita-presenter="active"] .chispita,html[data-chispita-presenter="active"] .chis-audio-cue{display:none!important}';
    deDupe.textContent+='@media(min-width:900px){#chispita-shared-host[data-lane=game]{left:max(15px,env(safe-area-inset-left));right:auto}#chispita-shared-host[data-lane=game] .chp-top{justify-content:space-between}}';
    document.head.append(deDupe);
    setup();route();
    obs=new MutationObserver(observe);obs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','aria-hidden','data-chispita-host','open','aria-pressed','aria-current','class']});
    document.addEventListener('chispita:cue',e=>{const {text,...options}=e.detail||{};say(text,options);});
    window.addEventListener('popstate',route);window.addEventListener('hashchange',route);
    document.addEventListener('fullscreenchange',place);
    document.addEventListener('change',e=>{if(e.target?.id==='activity-topic')route();});
    const gesture=e=>{if(e.isTrusted){wonGesture=true;window.ChisVoice?.unlock?.();const c=context();if(enabled&&!dismissed&&!c.blocked){clearTimeout(voiceTimer);voiceTimer=setTimeout(()=>{const fresh=context();if(fresh.id===c.id)intro(fresh,true);},170);}document.removeEventListener('pointerup',gesture,true);document.removeEventListener('keydown',gesture,true);}};
    document.addEventListener('pointerup',gesture,{capture:true,passive:true});document.addEventListener('keydown',gesture,{capture:true,passive:true});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)collapse(false);});
  }
  window.ChispitaHost={say,reaction,hide:()=>{dismissed=true;collapse(true);},reread:()=>message&&speak(message.textContent,lastLang)};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
