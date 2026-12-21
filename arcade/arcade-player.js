/* User-activated, original arcade music and controls. No external assets. */
(() => {
  'use strict';
  const mount=document.querySelector('[data-arcade-controls]');
  if(!mount || mount.dataset.arcadeReady==='true')return;
  mount.dataset.arcadeReady='true';
  mount.classList.add('arcade-controls');
  mount.setAttribute('role','group');
  mount.setAttribute('aria-label',document.body.classList.contains('bilingual-arcade')?'Arcade controls':'Controles del Arcade');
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
  const themeName=document.body.dataset.arcadeTheme;
  const theme=themes[themeName]||themes.forest;
  const Audio=window.AudioContext||window.webkitAudioContext;
  const effectsKey="chispas-arcade-effects-v2";
  let preferred=true;
  try{preferred=localStorage.getItem(effectsKey)!=="off";}catch{}
  let ctx,musicBus,effectsBus,musicOn=false,effectsOn=!!effectsButton&&preferred,ducked=false,timer=null,nextBeat=0,beat=0;
  if(effectsOn)setButton(effectsButton,'Efectos activados',true);
  const musicNodes=new Set(),effectNodes=new Set();
  let duckTimer=null;
  const musicVolume=()=>ducked ? 0 : duckTimer!==null ? .06 : .22;
  if(!Audio){
    musicButton.disabled=true;musicButton.title=localized('La música no está disponible en este navegador.');
    if(effectsButton){effectsButton.disabled=true;effectsButton.title=localized('Los efectos no están disponibles en este navegador.');}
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
    if(effectsOn){effectsOn=false;stopNodes(effectNodes);setButton(effectsButton,'Efectos',false);say('');
      try{localStorage.setItem(effectsKey,"off");}catch{}return;}
    effectsPending=true;const ok=await readyAudio();effectsPending=false;
    if(!ok){say('Los efectos no están disponibles en este navegador.');return;}
    effectsOn=true;setButton(effectsButton,'Efectos activados',true);say('');
    try{localStorage.setItem(effectsKey,"on");}catch{}effect('tap');
  });
  // Short-short steam whistle, accelerating exhaust and paired rail joints.
  let departureBuffer;
  function trainDeparture(){
    if(!departureBuffer){
      const rate=ctx.sampleRate;
      departureBuffer=ctx.createBuffer(1,Math.ceil(rate*1.25),rate);
      const samples=departureBuffer.getChannelData(0);
      const tau=2*Math.PI;
      let phase=0,air=0,bass=0;
      const beats=[.19,.435,.643,.82,.97,1.098];
      for(let n=0;n<samples.length;n++){
        const t=n/rate,noise=Math.random()*2-1;
        air+=.19*(noise-air);bass+=.044*(noise-bass);
        const u=t<.275?t:t-.275,len=t<.275?.205:.455;
        const env=Math.max(0,Math.min(1,u/.033,(len-u)/.088));
        phase+=tau*(368-35*Math.exp(-u*85)+3*Math.sin(tau*5*t)-17*u)/rate;
        let v=env*(.38*Math.sin(phase)+.245*Math.sin(phase*1.197)+.17*Math.sin(phase*1.503)+.075*Math.sin(phase*2.01)+.2*air);
        for(const beat of beats){
          const d=t-beat;
          if(d<0||d>.27)continue;
          const puff=Math.min(1,d/.018)*Math.exp(-d*19);
          v+=puff*(1.7*air+2.9*bass+.23*Math.sin(tau*88*d));
          for(const x of [d,d-.052]){
            if(x>=0)v+=Math.exp(-x*77)*(.32*Math.sin(tau*154*x)+.22*noise);
          }
        }
        samples[n]=Math.tanh(v*1.4)*Math.min(1,(1.25-t)/.14);
      }
    }
    const source=ctx.createBufferSource();
    source.buffer=departureBuffer;
    source.connect(effectsBus);effectNodes.add(source);
    source.onended=()=>{effectNodes.delete(source);source.disconnect()};
    source.start();
  }
  const motifs={
    departure:[],
    tap:[[67],.07,'triangle'],grab:[[72,76],.075,'sine'],flip:[[76,71],.09,'triangle'],
    place:[[67,74],.10,'sine'],remove:[[72,64],.09,'triangle'],
    snap:[[79,84],.12,'triangle'],step:[[65],.085,'sine'],
    correct:[[72,79],.18,'sine'],wrong:[[57,53],.15,'triangle'],
    win:[[72,76,79,84],.22,'sine'],celebrate:[[76,79,84,88],.22,'triangle'],reward:[[84,88],.16,'sine']
  };
  let cue=0,lastPlayed=-100,lastEffect="",pendingCue=0;
  function effect(key) {
    if(!effectsOn||document.hidden||!Object.hasOwn(motifs,key))return;
    const stamp=++cue;
    function sound(){
      if(!effectsOn||document.hidden||ctx?.state!=="running")return;
      const elapsed=performance.now()-lastPlayed;
      if(elapsed<85 && key===lastEffect)return;
      if(elapsed<95 && key==="tap")return;
      if(elapsed<260 && key==="reward" && /^(win|correct)$/.test(lastEffect))return;
      lastPlayed=performance.now();lastEffect=key;
      if(key==="departure"){trainDeparture();return;}
      const [notes,duration,wave]=motifs[key],now=ctx.currentTime+.014;
      const shift=({forest:0,fireflies:2,train:5,detective:-3,story:3})[themeName]??0;
      notes.forEach((note,i)=>tone(effectsBus,note+shift,now+i*Math.min(.115,duration*.85),duration,key==="tap"?.17:.30,wave));
    }
    if(ctx?.state==="running"){sound();return;}
    pendingCue=stamp;
    void readyAudio().then(ok=>{if(ok&&pendingCue===stamp)sound();});
  }
  // First child gesture unlocks local sound. Specific game effects beat the fallback UI tick.
  if(effectsButton) {
    const activate=()=>{if(effectsOn&&ctx?.state!=="running")void readyAudio();};
    document.addEventListener("pointerdown",activate,{capture:true,passive:true});
    document.addEventListener("keydown",activate,{capture:true,passive:true});
    let beforeCue=0;
    document.addEventListener("click",()=>{beforeCue=cue;},true);
    document.addEventListener("click",event=>{
      const b=event.target.closest?.('button:not(:disabled),summary,a');
      if(!b||b.closest('[data-arcade-controls]')||b.matches(".read-prompt"))return;
      if(beforeCue===cue)effect(b.dataset.move?"step":"tap");
    });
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
    duckTimer=setTimeout(()=>{
      duckTimer=null;
      if(musicBus)musicBus.gain.setTargetAtTime(musicVolume(),ctx.currentTime,.05);
      if(effectsBus)effectsBus.gain.setTargetAtTime(.28,ctx.currentTime,.03);
    },Math.max(80,Math.min(15000,Number(ms)||1000)));
    if(musicBus)musicBus.gain.setTargetAtTime(musicVolume(),ctx.currentTime,.02);
    if(effectsBus)effectsBus.gain.setTargetAtTime(.18,ctx.currentTime,.01);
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
