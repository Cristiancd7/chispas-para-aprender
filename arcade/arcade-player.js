/* User-activated, original arcade music and controls. No external assets. */
(() => {
  'use strict';
  const mount=document.querySelector('[data-arcade-controls]');
  if(!mount || mount.dataset.arcadeReady==='true')return;
  mount.dataset.arcadeReady='true';
  mount.classList.add('arcade-controls');
  mount.setAttribute('role','group');
  mount.setAttribute('aria-label','Controles del Arcade');
  const ownEffects=document.body.hasAttribute('data-arcade-own-effects');
  const icons={
    music:'<path d="M9 17V5l11-2v12M9 8l11-2"/><ellipse cx="6" cy="17" rx="3" ry="2"/><ellipse cx="17" cy="15" rx="3" ry="2"/>',
    effects:'<path d="M3 10h4l5-4v12l-5-4H3zm12-1q3 3 0 6m3-9q6 6 0 12"/>',
    view:'<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/>'
  };
  const svg=key=>'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>';
  const localized=label=>document.body.classList.contains("bilingual-arcade") ?
    ({"Música activada":"Music on","Efectos activados":"Sound effects on","Salir de vista ampliada":"Exit expanded view",
      "La música no está disponible en este navegador.":"Music is unavailable in this browser.",
      "Los efectos no están disponibles en este navegador.":"Sound effects are unavailable in this browser.",
      "Vista ampliada dentro del navegador.":"Expanded view in your browser.",
      "No se pudo salir desde este botón. Usa los controles de tu navegador.":"Use your browser controls to exit."}[label]??window.ChispasEnglish.translate(label)) : label;
  function button(key,title,toggle=true) {
    const b=document.createElement('button');
    b.type='button';b.className='arcade-player-button';b.dataset.arcadeControl=key;
    b.innerHTML=svg(key)+'<span></span>';b.lastElementChild.textContent=localized(title);
    if(toggle)b.setAttribute('aria-pressed','false');
    mount.append(b);return b;
  }
  const musicButton=button('music','Música');
  const effectsButton=ownEffects?null:button('effects','Efectos');
  const viewButton=button('view','Pantalla completa');
  const status=document.createElement('span');
  status.className='arcade-player-status';
  status.setAttribute('role','status');status.setAttribute('aria-live','polite');mount.append(status);
  const say=text=>{status.textContent=localized(text);};
  function setButton(b,title,on) {
    if(!b)return;
    b.lastElementChild.textContent=localized(title);
    b.setAttribute('aria-pressed',String(on));
  }

  // Each row is a distinct original melody and bass figure, expressed in MIDI.
  const themes={
    forest:{beat:.41,type:'triangle',tune:[72,76,79,76,74,77,81,77,72,76,79,84,83,79,76,null],bass:[48,55,50,57,48,55,43,55]},
    fireflies:{beat:.34,type:'sine',tune:[76,null,79,83,81,null,76,74,71,74,76,79,74,null,71,null],bass:[52,59,48,55,50,57,47,54]},
    train:{beat:.30,type:'square',tune:[72,76,79,84,79,76,74,77,79,83,81,77,76,74,72,null],bass:[48,55,48,55,43,50,48,55]},
    detective:{beat:.38,type:'triangle',tune:[67,null,70,71,74,null,73,70,67,63,65,67,66,null,62,null],bass:[43,50,46,53,41,48,38,45]},
    story:{beat:.44,type:'sine',tune:[69,72,76,null,74,72,69,67,65,69,72,77,76,74,72,null],bass:[45,52,43,50,41,48,48,55]}
  };
  const theme=themes[document.body.dataset.arcadeTheme]||themes.forest;
  const Audio=window.AudioContext||window.webkitAudioContext;
  let ctx,musicBus,effectsBus,musicOn=false,effectsOn=false,ducked=false,timer=null,nextBeat=0,beat=0;
  const musicNodes=new Set(),effectNodes=new Set();
  let duckTimer=null;
  const musicVolume=()=>ducked ? 0 : duckTimer!==null ? .06 : .22;
  if(!Audio){
    musicButton.disabled=true;musicButton.title='El navegador no admite música';
    if(effectsButton){effectsButton.disabled=true;effectsButton.title='El navegador no admite efectos';}
  }
  async function readyAudio(){
    if(!Audio)return false;
    try{
      if(!ctx){
        ctx=new Audio();
        musicBus=ctx.createGain();effectsBus=ctx.createGain();
        musicBus.gain.value=musicVolume();effectsBus.gain.value=.28;
        musicBus.connect(ctx.destination);effectsBus.connect(ctx.destination);
      }
      if(ctx.state!=='running'&&!document.hidden)await ctx.resume();
      return ctx.state==='running';
    }catch{return false;}
  }
  const hertz=n=>440*Math.pow(2,(n-69)/12);
  function tone(bus,midi,when,duration,volume,wave){
    if(midi==null||!ctx||ctx.state!=='running')return;
    const osc=ctx.createOscillator(),g=ctx.createGain();
    const attack=Math.min(.055,duration*.23);
    osc.frequency.value=hertz(midi);osc.type=wave;
    g.gain.setValueAtTime(.0001,when);
    g.gain.exponentialRampToValueAtTime(volume,when+attack);
    g.gain.exponentialRampToValueAtTime(.0001,when+duration);
    osc.connect(g);g.connect(bus);osc.start(when);osc.stop(when+duration+.015);
    const nodes=bus===musicBus?musicNodes:effectNodes;nodes.add(osc);
    osc.onended=()=>{nodes.delete(osc);osc.disconnect();g.disconnect();};
  }
  function schedule(){
    if(!musicOn||ducked||document.hidden||ctx?.state!=='running')return;
    if(nextBeat<ctx.currentTime-.09)nextBeat=ctx.currentTime+.045;
    while(nextBeat<ctx.currentTime+.18){
      const note=theme.tune[beat%theme.tune.length];
      tone(musicBus,note,nextBeat,theme.beat*.77,theme.type==='square'?.12:.18,theme.type);
      if(beat%2===0)tone(musicBus,theme.bass[Math.floor(beat/2)%theme.bass.length],nextBeat,theme.beat*1.35,.12,'sine');
      beat++;nextBeat+=theme.beat;
    }
  }
  function stopNodes(nodes){for(const node of nodes){try{node.stop();}catch{}}nodes.clear();}
  function stopMusic(){
    if(timer!==null){clearInterval(timer);timer=null;}
    stopNodes(musicNodes);
  }
  function startMusic(){
    if(timer!==null||!musicOn||ducked||document.hidden||ctx?.state!=='running')return;
    nextBeat=ctx.currentTime+.05;schedule();timer=setInterval(schedule,75);
  }
  let musicPending=false,effectsPending=false;
  musicButton.addEventListener('click',async()=>{
    if(musicPending)return;
    if(musicOn){musicOn=false;stopMusic();setButton(musicButton,'Música',false);say('');return;}
    musicPending=true;const ok=await readyAudio();musicPending=false;
    if(!ok){say('La música no está disponible en este navegador.');return;}
    musicOn=true;setButton(musicButton,'Música activada',true);say('');startMusic();
  });
  if(effectsButton)effectsButton.addEventListener('click',async()=>{
    if(effectsPending)return;
    if(effectsOn){effectsOn=false;stopNodes(effectNodes);setButton(effectsButton,'Efectos',false);say('');return;}
    effectsPending=true;const ok=await readyAudio();effectsPending=false;
    if(!ok){say('Los efectos no están disponibles en este navegador.');return;}
    effectsOn=true;setButton(effectsButton,'Efectos activados',true);say('');
  });
  const motifs={flip:[72],correct:[72,79],wrong:[57,53],win:[72,76,79,84]};
  function effect(key){
    if(!effectsOn||document.hidden||ctx?.state!=='running'||!Object.prototype.hasOwnProperty.call(motifs,key))return;
    const now=ctx.currentTime+.015;
    motifs[key].forEach((note,i)=>tone(effectsBus,note,now+i*.105,key==='flip'?.12:.19,.39,key==='wrong'?'triangle':'sine'));
  }
  // Games with important spoken or rhythmic cues can temporarily pause only the music.
  function pauseMusic(paused){
    ducked=!!paused;
    if(!musicBus)return;
    musicBus.gain.setTargetAtTime(musicVolume(),ctx.currentTime,.02);
    if(ducked)stopMusic();else startMusic();
  }
  function duck(ms=1000){
    if(duckTimer!==null)clearTimeout(duckTimer);
    duckTimer=setTimeout(()=>{duckTimer=null;if(musicBus)musicBus.gain.setTargetAtTime(musicVolume(),ctx.currentTime,.05);},Math.max(80,Math.min(15000,Number(ms)||1000)));
    if(musicBus)musicBus.gain.setTargetAtTime(musicVolume(),ctx.currentTime,.02);
  }
  window.ChisArcade=Object.freeze({effect,pauseMusic,duck});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){stopMusic();stopNodes(effectNodes);if(ctx?.state==='running')void ctx.suspend().catch(()=>{});}
    else if(musicOn||effectsOn){void readyAudio().then(startMusic);}
  });
  window.addEventListener('pagehide',()=>{stopMusic();stopNodes(effectNodes);if(ctx?.state==='running')void ctx.suspend().catch(()=>{});});
  window.addEventListener('pageshow',()=>{if(musicOn||effectsOn)void readyAudio().then(startMusic);});

  let fallback=false,opening=false,savedScroll=null;
  const nativeElement=()=>document.fullscreenElement||document.webkitFullscreenElement;
  const nativeOn=()=>nativeElement()===document.documentElement;
  function syncView(){
    const expanded=fallback||nativeOn();
    document.body.classList.toggle('arcade-expanded',expanded);
    setButton(viewButton,fallback?'Salir de vista ampliada':nativeOn()?'Salir de pantalla completa':'Pantalla completa',expanded);
  }
  function restoreFallback(){
    fallback=false;syncView();
    if(savedScroll!==null){window.scrollTo({top:savedScroll,behavior:'auto'});savedScroll=null;}
    viewButton.focus({preventScroll:true});
    say('');
  }
  function expandedFallback(){
    fallback=true;savedScroll=window.scrollY;syncView();
    say('Vista ampliada dentro del navegador.');
    viewButton.scrollIntoView({block:'nearest',behavior:'auto'});
  }
  async function exitNative(){
    const exit=document.exitFullscreen||document.webkitExitFullscreen;
    if(!exit)return;
    try{await exit.call(document);}catch{say('No se pudo salir desde este botón. Usa los controles de tu navegador.');}
  }
  viewButton.addEventListener('click',async()=>{
    if(opening)return;
    if(fallback){restoreFallback();return;}
    if(nativeOn()){await exitNative();syncView();return;}
    say('');
    const element=document.documentElement;
    // iOS browsers without native element fullscreen still have a responsive expanded view.
    if(typeof element.requestFullscreen!=='function'||document.fullscreenEnabled===false){expandedFallback();return;}
    opening=true;
    try{await element.requestFullscreen();if(!nativeOn())expandedFallback();else syncView();}
    catch{expandedFallback();}
    finally{opening=false;}
  });
  document.addEventListener('fullscreenchange',syncView);
  document.addEventListener('webkitfullscreenchange',syncView);
  document.addEventListener('keydown',event=>{
    if(!fallback||event.key!=='Escape')return;
    event.preventDefault();event.stopImmediatePropagation();restoreFallback();
  },true);
  syncView();
})();
