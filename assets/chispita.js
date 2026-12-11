(() => {
  'use strict';
  if(window.ChisGuide)return;
  const hiddenKey='chispas-estrella-oculta';
  const readHidden=()=>{try{return sessionStorage.getItem(hiddenKey)==='1'}catch{return false}};
  let hidden=readHidden(),greetings=new WeakMap();
  const welcomeKey='chispas-estrella-entrada-v4';
  let welcomed=false;try{welcomed=sessionStorage.getItem(welcomeKey)==='1'}catch{}
  const star='<svg class="chis-star" aria-hidden="true" focusable="false" viewBox="10 10 98 86"><ellipse cx="57" cy="58" rx="44" ry="14" fill="none" stroke="#8669b9" stroke-width="3" opacity=".75" transform="rotate(-22 57 58)"/><path d="M57 24L66.4 45.1L89.3 47.5L72.2 62.9L77 85.5L57 74L37 85.5L41.8 62.9L24.7 47.5L47.6 45.1Z" fill="#2EC4B6" stroke="#1E1440" stroke-width="4.5" stroke-linejoin="round"/><g class="chis-eyes" transform-origin="57px 57px"><circle cx="50" cy="57" r="3.4" fill="#1E1440"/><circle cx="64" cy="57" r="3.4" fill="#1E1440"/></g><path d="M51 65Q57 71 63 65" fill="none" stroke="#1E1440" stroke-width="3.6" stroke-linecap="round"/><g class="chis-spark"><circle cx="96" cy="44" r="5" fill="#ffc85a" stroke="#1E1440" stroke-width="2"/><path d="M28 14l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffc85a" stroke="#8c631e" stroke-width="1.1"/></g></svg>';
  const messages={
    'home':{say:'¡Hola, soy Chispita! Qué bueno que llegaste.',mood:'glance'},
    'reading':{say:'Mira la palabra completa. ¿La has visto antes?',mood:'thought'},
    'arcade':{say:'Ready to play?',es:'¿Listo para jugar?',mood:'glance'},
    'en-catalog':{say:'Let’s learn English!',es:'¡Vamos a aprender inglés!',mood:'glance'},
    'es-good':{say:'¡Vas bien! Fíjate en la pista que te ayudó.',mood:'glance'},
    'en-good':{say:'Nice work! Keep going.',es:'¡Buen trabajo! Sigue así.',mood:'glance'},
    'es-retry':{say:'Sin afán. Mira la pista otra vez antes de elegir.',mood:'thought'},
    'en-retry':{say:'Try again. Take your time.',es:'Inténtalo otra vez, sin afán.',mood:'thought'},
    'es-done':{say:'¡Lo lograste! Ya puedes seguir con otro reto.',mood:'celebrate'},
    'en-done':{say:'You did it! Well done.',es:'¡Lo lograste! Muy bien.',mood:'celebrate'}
  };
  function hide(){hidden=true;try{sessionStorage.setItem(hiddenKey,'1')}catch{}document.querySelectorAll('.chispita').forEach(el=>el.hidden=true);}
  function button(label){
    const el=document.createElement('button');el.type='button';el.className='chis-action';el.setAttribute('aria-label',label);return el;
  }
  function create(key,{live=false}={}){
    const m=messages[key];
    if(!m||hidden||document.documentElement.classList.contains('calm'))return null;
    const root=document.createElement('aside');
    root.className='chispita'+(key==='home'?' chispita-intro':'')+(live?' chispita-play':'');
    root.dataset.mood=m.mood;root.dataset.motion='on';
    root.setAttribute('aria-label','Mensaje de Chispita');
    root.insertAdjacentHTML('afterbegin',(key==='home'?'<span class="chis-trail" aria-hidden="true"></span>':'')+star);
    const copy=document.createElement('div');copy.className='chis-copy';
    if(live)copy.setAttribute('role','status');
    const title=document.createElement('p');title.className='chis-name';title.textContent=m.mood==='thought'?'Chispita piensa':'Chispita';copy.append(title);
    const message=document.createElement('p');message.className='chis-say';
    const spoken=document.createElement('span');spoken.textContent=m.say;if(m.es)spoken.lang='en';message.append(spoken);
    if(m.es){const translation=document.createElement('span');translation.className='chis-translation';translation.lang='es';translation.textContent=m.es;message.append(translation)}
    copy.append(message);root.append(copy);
    const controls=document.createElement('div');controls.className='chis-controls';
    const close=button(key==='home'?'Cerrar bienvenida':'Ocultar a Chispita en esta pestaña');close.textContent='×';close.addEventListener('click',()=>{
      if(key==='home'){
        const title=document.querySelector('#hero-title');if(title){title.tabIndex=-1;title.focus({preventScroll:true});}
        return;
      }
      const section=root.closest('#game,#catalog,#home,main');
      const safe=section?.querySelector('[data-game="next"]:not([hidden])')||section?.querySelector("h1");
      hide();if(safe){if(!safe.hasAttribute('tabindex')&&safe.tagName==='H1')safe.tabIndex=-1;safe.focus({preventScroll:true});}
    });controls.append(close);root.append(controls);
    return root;
  }
  function watch(host,area){
    if(!host||!area||hidden||document.documentElement.classList.contains('calm'))return;
    const peek=document.createElement('span');peek.className='chispita chispita-watch';peek.setAttribute('aria-hidden','true');
    peek.innerHTML=star;
    host.append(peek);
    const look=event=>{
      const tile=event.target.closest('button,input,[role="button"]');
      if(!tile||!area.contains(tile))return;
      const item=tile.getBoundingClientRect(), mascot=peek.getBoundingClientRect();
      peek.dataset.look=item.left+item.width/2<mascot.left+mascot.width/2?'left':'right';
    };
    area.addEventListener('pointerover',look);area.addEventListener('focusin',look);
    area.addEventListener('pointerleave',()=>{delete peek.dataset.look;});
  }
  function returnChime(el){
    let context=null, played=false, closing=false;
    const Tone=window.AudioContext||window.webkitAudioContext;
    const quiet=()=>{try{return JSON.parse(localStorage.getItem('miss-steffi-apoyos-v1')||'{}')?.quiet===true}catch{return false}};
    const close=()=>{if(!context||closing)return;closing=true;try{context.close().catch(()=>{});}catch{}};
    function play(){
      if(played||quiet()||!context||context.state!=='running')return;
      played=true;el.dataset.tintineo='on';
      const cue=el.querySelector('.chis-audio-cue');if(cue&&document.activeElement!==cue)cue.hidden=true;
      try{
        const now=context.currentTime;
        const notes=[880,1318.51,1760];
        notes.forEach((pitch,i)=>{
          const when=now+.006+i*.076,duration=.28+i*.042;
          const oscillator=context.createOscillator(),gain=context.createGain();
          oscillator.type='sine';oscillator.frequency.value=pitch;
          gain.gain.setValueAtTime(.0001,when);
          gain.gain.exponentialRampToValueAtTime(.128/(1+i*.22),when+.009);
          gain.gain.exponentialRampToValueAtTime(.0001,when+duration);
          oscillator.connect(gain).connect(context.destination);oscillator.start(when);oscillator.stop(when+duration+.01);
          oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
        });
      }catch{}
      setTimeout(close,650);
    }
    function trigger(interaction=false){
      if(!Tone||played||closing||quiet()||el.hidden||!el.isConnected||document.hidden)return;
      try{
        context ||= new Tone();
        if(context.state==='running')play();
        else if(interaction)context.resume().then(play).catch(()=>{});
      }catch{}
    }
    return {trigger,close,canPrompt:()=>!!Tone&&!played&&!quiet()};
  }
  function put(host,key,opts={}){
    if(!host||(key==='home'&&welcomed))return;
    const prior=greetings.get(host);if(prior?.key===key&&prior.el.isConnected)return;
    const el=create(key,opts);if(!el)return;
    greetings.set(host,{key,el});
    if(prior?.el.isConnected)prior.el.replaceWith(el);
    else if(opts.after)host.insertAdjacentElement('afterend',el);else host.append(el);
    if(key==='home'){
      welcomed=true;try{sessionStorage.setItem(welcomeKey,'1')}catch{}
      const listening=new AbortController();
      const chime=returnChime(el);
      const cue=button('Oír el tintineo de Chispita');
      cue.className='chis-audio-cue';cue.textContent='Oír tintineo';cue.hidden=true;
      el.querySelector('.chis-copy').append(cue);
      cue.addEventListener('click',()=>{
        const title=document.querySelector('#hero-title');if(title){title.tabIndex=-1;title.focus({preventScroll:true});}
      });
      const arrival=setTimeout(()=>chime.trigger(false),100);
      const showCue=setTimeout(()=>{cue.hidden=!chime.canPrompt();},1150);
      let retired=false;
      const retire=(userActed=false)=>{
        if(retired)return;
        if(!userActed&&el.contains(document.activeElement)){
          el.addEventListener('focusout',()=>setTimeout(()=>retire(),0),{once:true});return;
        }
        retired=true;listening.abort();clearTimeout(arrival);clearTimeout(showCue);
        if(!userActed)chime.close();else setTimeout(chime.close,850);
        if(!el.isConnected||el.hidden)return;
        el.classList.add('chispita-leaving');
        setTimeout(()=>el.remove(),window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:200);
      };
      const options={capture:true,passive:true,signal:listening.signal};
      const soundOnGesture=event=>{if(event.isTrusted)chime.trigger(true);};
      document.addEventListener('pointerdown',event=>{
        if(event.pointerType==='mouse'&&event.isPrimary&&event.button===0)soundOnGesture(event);
      },options);
      document.addEventListener('pointerup',event=>{
        if(event.pointerType!=='mouse'&&event.isPrimary)soundOnGesture(event);
      },options);
      document.addEventListener('keydown',event=>{
        if((event.key==='Enter'||event.key===' ')&&el.contains(event.target))soundOnGesture(event);
      },options);
      document.addEventListener('click',event=>{if(event.isTrusted){soundOnGesture(event);retire(true);}},options);
      setTimeout(retire,9200);
    }
  }
  const ambient=()=>document.querySelectorAll('[data-chispita]').forEach(host=>{
    if(!host.closest('[hidden]'))put(host,host.dataset.chispita);
  });
  window.ChisGuide=Object.freeze({put,ambient,watch});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ambient,{once:true});else ambient();
})();
