(() => {
  'use strict';
  if(window.ChisGuide)return;
  const hiddenKey='chispas-estrella-oculta';
  const readHidden=()=>{try{return sessionStorage.getItem(hiddenKey)==='1'}catch{return false}};
  let hidden=readHidden(),greetings=new WeakMap(),line=null;
  const welcomeKey='chispas-estrella-bienvenida';
  let welcomed=false;try{welcomed=sessionStorage.getItem(welcomeKey)==='1'}catch{}
  const star='<svg class="chis-star" aria-hidden="true" focusable="false" viewBox="10 10 98 86"><ellipse cx="57" cy="58" rx="44" ry="14" fill="none" stroke="#8669b9" stroke-width="3" opacity=".75" transform="rotate(-22 57 58)"/><path d="M57 24L66.4 45.1L89.3 47.5L72.2 62.9L77 85.5L57 74L37 85.5L41.8 62.9L24.7 47.5L47.6 45.1Z" fill="#2EC4B6" stroke="#1E1440" stroke-width="4.5" stroke-linejoin="round"/><g class="chis-eyes" transform-origin="57px 57px"><circle cx="50" cy="57" r="3.4" fill="#1E1440"/><circle cx="64" cy="57" r="3.4" fill="#1E1440"/></g><path d="M51 65Q57 71 63 65" fill="none" stroke="#1E1440" stroke-width="3.6" stroke-linecap="round"/><g class="chis-spark"><circle cx="96" cy="44" r="5" fill="#ffc85a" stroke="#1E1440" stroke-width="2"/><path d="M28 14l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffc85a" stroke="#8c631e" stroke-width="1.1"/></g></svg>';
  const audio='<svg class="chis-audio-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3zm13 0q3 3 0 6m3-9q6 6 0 12"/></svg>';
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
  function stop(){if(!line)return;try{window.speechSynthesis?.cancel()}catch{}line=null;}
  function hide(){hidden=true;try{sessionStorage.setItem(hiddenKey,'1')}catch{}stop();document.querySelectorAll('.chispita').forEach(el=>el.hidden=true);}
  function button(label){
    const el=document.createElement('button');el.type='button';el.className='chis-action';el.setAttribute('aria-label',label);return el;
  }
  function create(key,{live=false}={}){
    const m=messages[key];
    if(!m||hidden||document.documentElement.classList.contains('calm'))return null;
    const root=document.createElement('aside');
    root.className='chispita'+(live?' chispita-play':'');
    root.dataset.mood=m.mood;root.dataset.motion='on';
    root.setAttribute('aria-label','Mensaje de Chispita');
    root.insertAdjacentHTML('afterbegin',star);
    const copy=document.createElement('div');copy.className='chis-copy';
    if(live)copy.setAttribute('role','status');
    const title=document.createElement('p');title.className='chis-name';title.textContent=m.mood==='thought'?'Chispita piensa':'Chispita';copy.append(title);
    const message=document.createElement('p');message.className='chis-say';
    const spoken=document.createElement('span');spoken.textContent=m.say;if(m.es)spoken.lang='en';message.append(spoken);
    if(m.es){const translation=document.createElement('span');translation.className='chis-translation';translation.lang='es';translation.textContent=m.es;message.append(translation)}
    copy.append(message);root.append(copy);
    const controls=document.createElement('div');controls.className='chis-controls';
    if(m.es&&window.speechSynthesis&&window.SpeechSynthesisUtterance){
      const hear=button('Escuchar a Chispita en inglés');hear.innerHTML=audio;hear.addEventListener('click',()=>{
        stop();
        try{window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(m.say);utterance.lang='en-US';utterance.rate=.84;line=utterance;
          utterance.onend=()=>{if(line===utterance)line=null};utterance.onerror=utterance.onend;window.speechSynthesis.speak(utterance)}catch{}
      });controls.append(hear);
    }
    const close=button('Ocultar a Chispita en esta pestaña');close.textContent='×';close.addEventListener('click',()=>{
      const section=root.closest('#game,#catalog,#home,main');
      const safe=section?.querySelector('[data-game="next"]:not([hidden])')||section?.querySelector("h1");
      hide();if(safe){if(!safe.hasAttribute('tabindex')&&safe.tagName==='H1')safe.tabIndex=-1;safe.focus({preventScroll:true});}
    });controls.append(close);root.append(controls);
    return root;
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
      const retire=()=>{if(!el.isConnected||el.hidden)return;
        if(el.contains(document.activeElement)){el.addEventListener('focusout',()=>setTimeout(retire,0),{once:true});return}
        el.classList.add('chispita-leaving');
        setTimeout(()=>el.remove(),window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:260);
      };
      setTimeout(retire,6800);
    }
  }
  const ambient=()=>document.querySelectorAll('[data-chispita]').forEach(host=>{
    if(!host.closest('[hidden]'))put(host,host.dataset.chispita);
  });
  window.ChisGuide=Object.freeze({put,ambient,stop});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ambient,{once:true});else ambient();
})();
