/* Chispita: shared presenter; audio begins with a user gesture for the homepage and activities. */
(() => {
  'use strict';
  if (window.ChispitaHost) return;
  const ID='chispita-shared-host', KEY='chispita-presenter-v1';
  const speech=window.speechSynthesis;
  let wonGesture=false, own=null, last='', lastAt=0, current='', enabled=false, dismissed=false, shown=false;
  let box, message, portrait, toggle, repeat, close, style, obs, routeTimer=0, clearTimer=0, soundTurn=0, lastLang='es-CO';
  const now=()=>Date.now();
  const prefs=(value)=>{try{if(value!==undefined)localStorage.setItem(KEY,value?'on':'off');return localStorage.getItem(KEY)!=='off';}catch{return true;}};
  enabled=prefs();
  const min=(s,n=230)=>String(s??'').replace(/\s+/g,' ').trim().slice(0,n);
  function visible(el) { return !!el && !el.closest('[hidden],[inert],[aria-hidden="true"]') && el.getClientRects().length>0; }
  function context(){
    const params=new URLSearchParams(location.search), activity=params.get('actividad')||params.get('activity')||'', game=params.get('juego')||params.get('game')||'';
    const path=location.pathname.toLowerCase(), pane=document.querySelector('#game:not([hidden])'), local=pane?.dataset?.chispitaActivity||'', localLang=pane?.dataset?.chispitaLanguage;
    const key=(activity||game||local||path).toLowerCase();
    const english=localLang==='en'||/(english|past-simple|spotlight|present-|verb-express|radio-rescue|traffic-light|picture-puzzle)/.test(key)||document.documentElement.lang.toLowerCase().startsWith('en');
    const blocked=/past-simple-spotlight/.test(key)||[...document.querySelectorAll('[data-chispita-host="off"]')].some(visible);
    const standalone=/\/arcade\/(?!index\.html$)[^/]+/.test(path)||!!game||/\/entorno\//.test(path);
    const title=activity?document.querySelector('[data-activity-title],#activityTitle,#activityModalTitle')?.textContent:document.querySelector('main h1,h1')?.textContent;
    return { id:path+'|'+activity+'|'+game+'|'+local+(blocked?'|off':''), blocked, player:!!activity||!!local||standalone, english, title:min(title,70) };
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
    @media(prefers-reduced-motion:reduce){#${ID} *,#${ID} *::before,#${ID} *::after{animation:none!important;transition:none!important}}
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
    show(options.keep===true);
    if(options.voice!==false&&enabled)speak(t,lang);
    return true;
  }
  function intro(c, voiced){
    if(c.blocked)return;
    const text=c.english
      ? c.player?'Hi, I’m Chispita! Take your time, read the challenge, and give it a try.':'Hi, I’m Chispita! Pick an activity and let’s learn together.'
      : c.player?'¡Hola, soy Chispita! Lee la consigna con calma y prueba tu primera respuesta.':'¡Hola, soy Chispita! Elige una actividad y te acompaño a aprender.';
    say(text,{voice:voiced,force:true,lang:c.english?'en-US':'es-CO'});
  }
  function place(){
    if(!box)return;const full=document.fullscreenElement;const modal=[...document.querySelectorAll('dialog[open]')].filter(visible).at(-1);
    const parent=full&&!/^(CANVAS|VIDEO)$/.test(full.nodeName)?full:modal||document.body;if(box.parentElement!==parent)parent.append(box);
  }
  function route(){
    setup();if(!box)return;place();
    const c=context();
    if(c.id===current)return;
    current=c.id;last='';dismissed=false;shown=false;
    if(c.blocked){box.hidden=true;return;}
    const before=box.getBoundingClientRect();
    box.hidden=false;box.dataset.lane=c.player?"game":"page";
    const after=box.getBoundingClientRect();
    if(before.width&&after.width&&(Math.abs(before.left-after.left)>8)&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
      box.animate([{translate:(before.left-after.left)+"px 0"},{translate:"0 0"}],{duration:480,easing:"cubic-bezier(.24,.88,.33,1)"});
    }
    // Every route starts with a readable welcome. Automatic audio only after consent and a user gesture.
    shown=true;
    // En pantallas angostas el saludo tapaba los botones: queda guardado y se abre al tocar la estrella.
    if(matchMedia("(max-width:760px)").matches){intro(c,false);collapse(false);}else intro(c,wonGesture);
  }
  function classify(text){
    const t=(text||'').toLowerCase();
    if(/\b(correcto|correcta|muy bien|bien hecho|lograste|acertaste|ganaste|correct|well done|great job|you win|you won|nice work)\b/.test(t))return 'success';
    if(/\b(incorrecto|incorrecta|int[ée]ntalo|vuelve a intentar|no es correcto|respuesta equivocada|try again|not quite|incorrect|wrong answer)\b/.test(t))return 'retry';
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
      for(const e of options){if(!e||!visible(e)||e.closest('#'+ID))continue;const v=min(e.textContent,110),k=classify(v);if(!k)continue;
        const c=context(), tips=c.english?{success:'Nice work! Ready for the next challenge?',retry:'Take another look at the clue. You can try again.'}:{success:'¡Bien hecho! ¿Vamos con el siguiente reto?',retry:'Mira la pista otra vez. Puedes volver a intentarlo.'};
        say(tips[k],{lang:c.english?'en-US':'es-CO',kind:k});return;
      }
    }
  }
  function init(){
    document.documentElement.dataset.chispitaPresenter="active";
    const deDupe=document.createElement("style");deDupe.textContent='html[data-chispita-presenter="active"] .chispita,html[data-chispita-presenter="active"] .chis-audio-cue{display:none!important}';
    deDupe.textContent+='@media(min-width:900px){#chispita-shared-host[data-lane=game]{left:max(15px,env(safe-area-inset-left));right:auto}#chispita-shared-host[data-lane=game] .chp-top{justify-content:space-between}}';
    document.head.append(deDupe);
    setup();route();
    obs=new MutationObserver(observe);obs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','aria-hidden','data-chispita-host','open']});
    document.addEventListener('chispita:cue',e=>{const {text,...options}=e.detail||{};say(text,options);});
    window.addEventListener('popstate',route);window.addEventListener('hashchange',route);
    document.addEventListener('fullscreenchange',place);
    const gesture=e=>{if(e.isTrusted){wonGesture=true;window.ChisVoice?.unlock?.();const c=context();if(c.player&&enabled&&!dismissed&&!c.blocked)intro(c,true);document.removeEventListener('pointerup',gesture,true);document.removeEventListener('keydown',gesture,true);}};
    document.addEventListener('pointerup',gesture,{capture:true,passive:true});document.addEventListener('keydown',gesture,{capture:true,passive:true});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)collapse(false);});
  }
  window.ChispitaHost={say,hide:()=>{dismissed=true;collapse(true);},reread:()=>message&&speak(message.textContent,lastLang)};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
