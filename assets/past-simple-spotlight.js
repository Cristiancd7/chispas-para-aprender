if(typeof window!=="undefined"){
/* Original synthesized television score for Chispas, with no samples.
   ChisSpotlightScore(): unlock(), music(), effect(name), stop(), duck(ms),
   setBed(scene): lobby, question, tension, result, off. Off keeps effects enabled.
   Effect names: start, next, clue/help, tension, reveal, correct/right, wrong,
   finish/result, win/success. */
(() => {
  "use strict";
  const chords=[[48,60,63,67,74],[44,56,60,63,70],[51,63,67,70,77],[46,58,62,65,72]];
  const tune={start:[60,67,72,75,79,84],next:[67,72],clue:[72,75,82],
    tension:[48,55,66],reveal:[55,67,74],correct:[67,72,76,79],wrong:[64,61,49],
    finish:[65,62,60,67],win:[60,67,72,76,79,84]};
  const alias={help:"clue",right:"correct",result:"finish",success:"win"};
  window.ChisSpotlightScore=()=>{
    let ac,bed,fx,noise,timer=0,beat=0,at=0,scene="lobby",lastScene="lobby",until=0;
    const musicNodes=new Set(),fxNodes=new Set();
    const hz=n=>440*2**((n-69)/12);
    function unlock(){
      try{
        if(!ac||ac.state==="closed"){
          const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return false;
          ac=new Context();bed=ac.createGain();fx=ac.createGain();
          const mix=ac.createGain(),lim=ac.createDynamicsCompressor();
          lim.threshold.value=-14;lim.knee.value=16;lim.ratio.value=3;lim.attack.value=.008;lim.release.value=.20;
          mix.gain.value=.61;bed.gain.value=.62;fx.gain.value=.80;
          bed.connect(mix);fx.connect(mix);mix.connect(lim).connect(ac.destination);
          noise=ac.createBuffer(1,Math.floor(ac.sampleRate*.14),ac.sampleRate);
          const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
        }
        if(ac.state!=="running")ac.resume().catch(()=>{});
        return true;
      }catch{return false;}
    }
    function play(t,d,v,bus,pool,{n,type="sine",snare=false,kick=false}={}){
      let o,g=ac.createGain(),filter;
      const p=g.gain;p.setValueAtTime(.0001,t);p.exponentialRampToValueAtTime(v,t+.01);
      p.exponentialRampToValueAtTime(.0001,t+d);
      if(n===undefined&&!kick){
        o=ac.createBufferSource();o.buffer=noise;filter=ac.createBiquadFilter();
        filter.type=snare?"bandpass":"highpass";filter.frequency.value=snare?1700:6200;
        o.connect(filter).connect(g);
      }else{
        o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(kick?110:hz(n),t);
        if(kick)o.frequency.exponentialRampToValueAtTime(47,t+.12);o.connect(g);
      }
      g.connect(bus);pool.add(o);
      o.onended=()=>{pool.delete(o);o.disconnect();g.disconnect();filter?.disconnect();};
      o.start(t);o.stop(t+d+.016);
    }
    const m=(t,d,v,n,type)=>play(t,d,v,bed,musicNodes,{n,type});
    function step(t,i){
      const p=i%8,c=chords[Math.floor(i/8)%4],tense=scene==="tension",end=scene==="result";
      if(p===0||(!end&&p===4)){
        play(t,.17,.105,bed,musicNodes,{kick:true});m(t,.40,.13,c[0]-(tense?12:0),"sine");
      }
      if(p===0||p===4)for(const n of c.slice(1,4))m(t,.87,end?.041:.028,n,"triangle");
      if(!end&&(p%2||tense))play(t,.047,.018,bed,musicNodes);
      if(!end&&(p===2||p===6))play(t,.112,.037,bed,musicNodes,{snare:true});
      const phrase=tense?[2,4,3,4,2,4,3,4]:scene==="lobby"?[2,3,4,1,2,4,3,1]:[2,4,3,1,3,4,2,1];
      if(!end||p%2===0){
        const n=c[phrase[p]]+(tense&&p%2?12:0);m(t,.24,.060,n,"triangle");m(t+.05,.18,.019,n+12,"sine");
      }
    }
    function schedule(){
      if(!ac||ac.state!=="running"||scene==="off"||document.hidden)return;
      if(at<ac.currentTime)at=ac.currentTime+.026;
      const bpm={lobby:106,question:114,tension:124,result:88}[scene];
      while(at<ac.currentTime+.16){step(at,beat++);at+=30/bpm;}
    }
    function music(){
      if(scene==="off")scene=lastScene;
      if(timer||!unlock())return;
      schedule();timer=setInterval(schedule,45);
    }
    function cancel(set){for(const o of set)try{o.stop();}catch{}set.clear();}
    function halt(){clearInterval(timer);timer=0;at=0;cancel(musicNodes);}
    function setBed(next){
      if(!["lobby","question","tension","result","off"].includes(next)||next===scene)return;
      if(next==="off"){lastScene=scene;scene=next;halt();return;}
      const on=!!timer;scene=next;beat=0;
      if(on){halt();music();}
    }
    function duck(ms=1100){
      if(!ac||!bed)return;
      const t=ac.currentTime,g=bed.gain;
      until=Math.max(t+Math.min(16,Math.max(.2,Number(ms)/1000||1.1)),until);
      g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(.17,t+.07);
      g.setValueAtTime(.17,until);g.linearRampToValueAtTime(.62,until+.28);
    }
    function applause(at,seconds=1.45){
      for(let i=0;i<46;i++){
        const f=i/46,t=at+f*seconds+Math.random()*.075;
        play(t,.045+Math.random()*.04,(.030+Math.random()*.035)*(1-.68*f),fx,fxNodes,{snare:true});
      }
    }
    function effect(key){
      if(["applause","tick","timeout","lose"].includes(key)){
        if(!unlock())return;
        const t=ac.currentTime+.024;
        if(key==="applause"){applause(t);return;}
        if(key==="tick"){play(t,.09,.045,fx,fxNodes,{n:74,type:"sine"});return;}
        [64,62,59,55].forEach((n,i)=>play(t+i*.235,.43,.074,fx,fxNodes,{n,type:"sine"}));
        [48,51,55].forEach(n=>play(t+.72,.79,.032,fx,fxNodes,{n,type:"triangle"}));
        return;
      }
      key=alias[key]||key;const notes=tune[key];if(!Array.isArray(notes)||!unlock())return;
      const t=ac.currentTime+.025;
      if(key==="win")applause(t+.35,1.65);
      const gap={start:.115,tension:.23,wrong:.15,finish:.17}[key]||.105;
      notes.forEach((n,i)=>{
        const begin=t+i*gap,d=i===notes.length-1?.46:.26;
        play(begin,d,.105,fx,fxNodes,{n,type:"triangle"});
        if(key!=="wrong")play(begin,d*.8,.027,fx,fxNodes,{n:n+12,type:"sine"});
      });
      if(["start","win","correct"].includes(key)){
        const end=t+(notes.length-1)*gap,root=notes.at(-1)-24;
        for(const n of [root,root+7,root+12])play(end,.66,.046,fx,fxNodes,{n,type:"triangle"});
      }
      if(["start","win","reveal","wrong"].includes(key))play(t+.04,.105,.043,fx,fxNodes,{snare:true});
    }
    function stop(){
      halt();cancel(fxNodes);until=0;
      if(ac&&bed){const t=ac.currentTime;bed.gain.cancelScheduledValues(t);bed.gain.setValueAtTime(.62,t);}
    }
    return Object.freeze({unlock,music,effect,stop,duck,setBed});
  };
})();

}
/* Past Simple Spotlight. Original questions and prize ladder; there is no wagering. */
(() => {
  "use strict";
  const levels=[100,200,350,500,750,1000,1500,2200,3500,5000];
  const slots=[
    [
      ["Yesterday, I ___ football after school.","Ayer jugué fútbol después de clase.","played|play|plays|playing",0,"Yesterday tells you the action is finished.","Yesterday indica un momento que ya pasó.","Play is a regular verb: play + -ed = played.","Play es regular: se añade -ed."],
      ["We ___ our room last Saturday.","Limpiamos nuestra habitación el sábado pasado.","clean|cleaned|cleans|cleaning",1,"Look for a finished time in the sentence.","Busca una expresión de tiempo terminado.","Clean is regular. In the past, it becomes cleaned.","Clean es regular: en pasado es cleaned."]
    ],[
      ["Maya ___ to the library this morning.","Maya fue a la biblioteca esta mañana.","go|goes|went|goed",2,"Go is irregular. It does not end in -ed.","Go es irregular. No termina en -ed.","The past form of go is went.","El pasado de go es went."],
      ["Last night, Leo ___ a sandwich.","Anoche, Leo se comió un sándwich.","ate|eat|eated|eats",0,"This verb changes in the past.","Este verbo cambia en pasado.","The past form of eat is ate, not eated.","El pasado de eat es ate, no eated."]
    ],[
      ["My friends ___ happy after the match.","Mis amigos estaban contentos después del partido.","was|is|were|be",2,"My friends means they.","My friends equivale a they.","Use were with you, we and they.","Usa were con you, we y they."],
      ["I ___ tired after the trip.","Yo estaba cansado después del viaje.","am|were|be|was",3,"Match the past form of be to I.","Elige la forma pasada de be que corresponde a I.","With I, he, she and it, use was in an affirmative sentence.","En afirmativo, usa was con I, he, she e it."]
    ],[
      ["Sofía didn’t ___ the movie yesterday.","Sofía no vio la película ayer.","watched|watches|watch|watching",2,"Didn’t already carries the past tense.","Didn’t ya marca el pasado.","After didn’t, use the base form: watch.","Después de didn’t se usa la forma base: watch."],
      ["We didn’t ___ the bus last Friday.","No tomamos el autobús el viernes pasado.","take|took|takes|taken",0,"Don’t put both verbs in the past.","No marques el pasado dos veces.","Didn’t marks the past, so the next verb stays take.","Didn’t marca el pasado; el siguiente verbo queda en take."]
    ],[
      ["___ you visit Grandma last Sunday?","¿Visitaste a la abuela el domingo pasado?","Does|Did|Are|Do",1,"A past question needs a past helper.","Una pregunta en pasado necesita un auxiliar en pasado.","Use Did + subject + base verb.","Usa Did + sujeto + verbo en forma base."],
      ["Did Elena ___ the answer?","¿Elena escribió la respuesta?","wrote|writes|writing|write",3,"The question already starts with Did.","La pregunta ya empieza con Did.","After Did, use write, not wrote.","Después de Did se usa write, no wrote."]
    ],[
      ["Which sentence is correct?","¿Cuál oración está bien escrita?","We studyed last night.|We studied last night.|We studies last night.|We studying last night.",1,"Study ends in a consonant plus y.","Study termina en consonante seguida de y.","With consonant + y, change y to i and add -ed: studied.","Con consonante + y, cambia y por i y agrega -ed: studied."],
      ["Which sentence is correct?","¿Cuál oración está bien escrita?","The bus stoped at the park.|The bus stopped at the park.|The bus stop at the park.|The bus stopping at the park.",1,"Listen to the short vowel in stop.","Escucha la vocal corta de stop.","In stopped, double the final p before adding -ed.","En stopped, duplica la p antes de agregar -ed."]
    ],[
      ["Find the sentence about a finished time.","Encuentra la oración que habla de un momento que ya terminó.","I walk to school every day.|I will walk to school tomorrow.|I walked to school yesterday.|I am walking to school now.",2,"Look for the time word that points back.","Busca la expresión de tiempo que indica pasado.","Yesterday is finished time; walked is in the past simple.","Yesterday indica un tiempo terminado; walked está en Past Simple."],
      ["Where did the class go last Friday?","¿A dónde fue la clase el viernes pasado?","The class goes every Friday.|The class will go tomorrow.|The class is going now.|The class went to the museum.",3,"Answer the question with a place and a past action.","Responde con un lugar y una acción en pasado.","Went is the past of go; to the museum answers where.","Went es el pasado de go; to the museum responde adónde."]
    ],[
      ["Where ___ you yesterday at noon?","¿Dónde estabas ayer al mediodía?","did|were|was|are",1,"Here, the sentence asks about location, not an action.","Aquí se pregunta por ubicación, no por una acción.","Use were with you. The verb be does not need did here.","Usa were con you. El verbo be no necesita did aquí."],
      ["Choose the correct short answer: “Did Noah call?”","Elige la respuesta corta correcta: «¿Noah llamó?»","Yes, he did.|Yes, he does.|Yes, he was.|Yes, he called did.",0,"Repeat the helper from the question.","Repite el auxiliar de la pregunta.","The short affirmative answer uses did: Yes, he did.","La respuesta corta afirmativa usa did: Yes, he did."]
    ],[
      ["I ___ the door, but it didn’t ___.","Empujé la puerta, pero no se abrió.","push / opened|pushed / opened|pushed / open|push / open",2,"Only the first verb needs a past ending.","Solo el primer verbo necesita una terminación de pasado.","Pushed is past; didn’t open keeps open in the base form.","Pushed va en pasado; didn’t open usa open en forma base."],
      ["They ___ the map, but they didn’t ___ the key.","Encontraron el mapa, pero no vieron la llave.","find / saw|found / see|found / saw|find / see",1,"Find is irregular. After didn’t, use the base form.","Find es irregular. Después de didn’t, usa la forma base.","Find becomes found. In the negative, use didn’t see.","Find cambia a found. En negativo se usa didn’t see."]
    ],[
      ["Which question matches “Luna saw a comet last night”?","¿Qué pregunta corresponde a «Luna vio un cometa anoche»?","Did Luna saw a comet last night?|Does Luna see a comet last night?|Did Luna see a comet last night?|Was Luna see a comet last night?",2,"You need Did and the base form of saw.","Necesitas Did y la forma base de saw.","Saw becomes see after Did: Did Luna see…?","Saw vuelve a see después de Did: Did Luna see…?"],
      ["Choose the correct ending: “The lights went out, so we ___ a flashlight.”","Elige cómo termina correctamente: «Las luces se apagaron, así que usamos una linterna».","use|were use|did used|used",3,"The second action also happened in the past.","La segunda acción también ocurrió en el pasado.","Both actions are finished: went out and used.","Las dos acciones terminaron: went out y used."]
    ]
  ];
  const bank=slots.map(pair=>pair.map(([en,es,options,answer,hint,hintEs,explain,explainEs])=>({en,es,options:options.split("|"),answer,hint,hintEs,explain,explainEs})));
  function setup(random=Math.random){
    let index=0,correct=0,check=0,fifty=true,clue=true,result=null,ended=false;
    const picked=bank.map(pair=>pair[Math.floor(random()*pair.length)]);
    const orders=picked.map(q=>{
      const order=q.options.map((_,i)=>i);
      for(let i=order.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
      return order;
    });
    let hidden=[],showClue=false;
    const view=()=>({index,correct,check,fifty,clue,result,ended,hidden:[...hidden],showClue,q:picked[index],order:orders[index]});
    function choose(i){
      if(ended||result!==null||hidden.includes(i)||!orders[index].includes(i))return false;
      const right=i===picked[index].answer;
      result={i,right};
      if(right){correct++;if(correct===3||correct===7)check=correct;}
      return true;
    }
    function use(name){
      if(ended||result!==null)return false;
      if(name==="fifty"&&fifty){fifty=false;hidden=orders[index].filter(i=>i!==picked[index].answer).slice(0,2);return true;}
      if(name==="clue"&&clue){clue=false;showClue=true;return true;}
      return false;
    }
    function advance(){
      if(!result||ended)return false;
      if(!result.right||correct===levels.length){ended=true;return true;}
      index++;result=null;hidden=[];showClue=false;return true;
    }
    function expire(){
      if(ended||result!==null)return false;
      result={i:null,right:false,timeout:true};return true;
    }
    return {view,choose,use,advance,expire};
  }
  const api={levels,bank,setup};
  if(typeof module!=="undefined"&&module.exports){module.exports=api;return;}
  if(typeof extraActivities==="undefined"||typeof play==="undefined")return;
  const id="past-simple-spotlight";
  const activity={
    id,title:"Past Simple Spotlight",level:1,category:"ingles",rich:true,
    topic:"10 preguntas en inglés, dos comodines y una escalera de puntos.",
    tags:"past simple pasado simple verbos inglés concurso preguntas quiz irregular regular did didn't was were millonario",
    extra:"En casa: describe tres cosas que hiciste ayer. Convierte una en pregunta y otra en negativa.",
    tokens:["estrella","libro","reloj"],
    questions:bank.map(([q])=>({kind:"choice",prompt:q.en,options:q.options,answer:q.options[q.answer],hint:q.hint}))
  };
  if(extraActivities.some(a=>a.id===id))return;
  extraActivities.unshift(activity);
  if(typeof newCatalog!=="undefined"&&newCatalog?.games)newCatalog.games.push(activity);
  const originalPlay=play;
  play=function(a,back="catalog",practice=false){
    if(a?.id!==id)return originalPlay(a,back,practice);
    mount(back,practice);
  };
  const path=new URL(document.currentScript.src);
  const css=document.createElement("link");
  css.rel="stylesheet";css.href=new URL("past-simple-spotlight.css?v=5",path);
  document.head.append(css);
  const filters=document.getElementById("search-form");
  if(filters){
    const feature=el("aside",null,"spotlight-feature");
    feature.id="past-simple-feature";
    const copy=el("div");
    copy.append(el("small","NUEVO · INGLÉS"),el("h2","Past Simple Spotlight"),
      el("p","Concurso con presentadora, público, cronómetro y ranking de estudio."));
    copy.querySelector("h2").lang="en";
    const link=el("a","Jugar concurso","spotlight-feature-play");
    const url=new URL("../",path);url.searchParams.set("actividad","activity-"+id);
    link.href=url.href;
    link.addEventListener("click",event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      event.preventDefault();play(activity,"catalog",!!prefs.simple);
    });
    feature.append(copy,link);
    filters.before(feature);
    const filter=()=>{const t=document.getElementById("activity-topic")?.value||"";
      const q=(document.getElementById("activity-search")?.value||"").trim();
      feature.hidden=!!q || (t!==""&&t!=="ingles");};
    const catalogRender=renderCatalog;
    renderCatalog=function(...args){const result=catalogRender(...args);filter();return result;};
    filter();
  }
  if(!document.getElementById("catalog")?.hidden)renderCatalog();

  function el(tag,text,cls){
    const n=document.createElement(tag);
    if(text!==null&&text!==undefined)n.textContent=text;
    if(cls)n.className=cls;
    return n;
  }
  const sub=(parent,es)=>{
    if(es){const n=el("span",es,"spotlight-es");n.lang="es";parent.append(n);}
    return parent;
  };
  const duo=(tag,en,es,cls)=>sub(el(tag,en,cls),es);
  function control(en,es,action,cls){
    const node=duo("button",en,es,cls);
    node.type="button";node.addEventListener("click",action);return node;
  }
  const showPoints=n=>new Intl.NumberFormat("en").format(n);
  function showAudio(){
    if(window.ChisSpotlightScore)return window.ChisSpotlightScore();
    let ac, timer=0, tick=0, duckUntil=0, playing=new Set();
    const patterns={start:[196,294,392,494,587],right:[392,494,587,784],wrong:[294,220,146],win:[392,494,587,784,698,880,1047],next:[294,392],help:[587,784,698],finish:[392,294,349]};
    function unlock(){
      try{ac??=new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=="running")ac.resume().catch(()=>{});}catch{}
    }
    function note(freq,time,len,volume=.09,type="sine"){
      if(!ac||ac.state==="closed")return;
      const o=ac.createOscillator(),g=ac.createGain();
      o.frequency.value=freq;o.type=type;
      g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(volume,time+.022);
      g.gain.exponentialRampToValueAtTime(.0001,time+len);
      o.connect(g).connect(ac.destination);o.start(time);o.stop(time+len+.01);
      playing.add(o);o.onended=()=>{o.disconnect();g.disconnect();playing.delete(o);};
    }
    function effect(id){
      unlock();if(!ac)return; const t=ac.currentTime+.018;
      (patterns[id]||patterns.next).forEach((n,i)=>note(n,t+i*.08,id==="win"?.34:.23,.085,id==="wrong"?"triangle":"sine"));
    }
    function music(){
      if(timer)return;unlock();if(!ac)return;
      const tune=[196,294,392,294,174.61,261.63,349.23,261.63,164.81,246.94,329.63,246.94,146.83,220,293.66,220];
      const beat=()=>{if(document.hidden||ac.state!=="running")return;const t=ac.currentTime+.028,n=tune[tick++%tune.length];const g=performance.now()<duckUntil?.32:1;note(n,t,.28,.023*g,"triangle");if(tick%4===1)note(n/2,t,.6,.032*g);};
      beat();timer=setInterval(beat,270);
    }
    function stop(){clearInterval(timer);timer=0;playing.forEach(o=>{try{o.stop()}catch{}});playing.clear();}
    return {unlock,effect,music,stop,setBed:()=>{},duck:ms=>{duckUntil=performance.now()+ms;}};
  }
  function wideStudio() {
    const art=el("div",null,"spot-tv-set");art.setAttribute("aria-hidden","true");
    const seats=Array.from({length:32},(_,i)=>{
      const col=i%16,row=Math.floor(i/16),x=14+col*63+(row?22:-5),y=330+row*25+((i*37)%11)-5;
      return '<g transform="translate('+x+' '+y+')" fill="'+(row?'#100b26':'#221641')+'"><circle cy="-12" r="'+(7+i%3)+'"/><path d="M-17 17v-7q0-23 17-23t17 23v7Z"/></g>';
    }).join("");
    art.innerHTML='<svg viewBox="0 0 1000 380" preserveAspectRatio="xMidYMid slice" focusable="false"><defs><linearGradient id="tvWall" x2="0" y2="1"><stop stop-color="#08061d"/><stop offset="1" stop-color="#29145d"/></linearGradient><radialGradient id="tvFloor"><stop stop-color="#413397"/><stop offset=".62" stop-color="#22164b"/><stop offset="1" stop-color="#140c2e"/></radialGradient><linearGradient id="tvBeam" x2=".35" y2="1"><stop stop-color="#d4c3ff" stop-opacity=".55"/><stop offset="1" stop-color="#7742ff" stop-opacity="0"/></linearGradient><linearGradient id="tvLed"><stop stop-color="#5234de"/><stop offset=".5" stop-color="#37dcfa"/><stop offset="1" stop-color="#a65cff"/></linearGradient><filter id="tvBloom" x="-20%" y="-80%" width="140%" height="260%"><feGaussianBlur stdDeviation="6"/></filter></defs><path fill="url(#tvWall)" d="M0 0h1000v380H0z"/><path fill="#190d37" d="M0 35 173 53 173 270 0 303zM1000 35 827 53 827 270 1000 303z"/><g fill="none" stroke="#772eda" opacity=".78"><path stroke-width="3" d="M0 85 167 99m-167 42 167 9M0 210l171-16m829-109-167 14m167 42-167 9m167 60-171-16"/><path stroke-width="1" d="M40 42v242m61-232v216m804-216v216m59-226v242"/></g><path fill="#110d29" stroke="#5031a1" stroke-width="8" d="M191 39h618l50 207H141z"/><path stroke="url(#tvLed)" stroke-width="2" fill="#0e0927" d="M206 53h588l37 176H169z"/><path d="M0 279Q500 225 1000 279v101H0z" fill="url(#tvFloor)"/><g fill="none" stroke="#9562fe" opacity=".46"><ellipse cx="500" cy="294" rx="274" ry="30"/><ellipse cx="500" cy="294" rx="215" ry="24"/><ellipse cx="500" cy="294" rx="160" ry="16"/></g><path fill="none" stroke="#4ddbf8" stroke-width="6" opacity=".65" filter="url(#tvBloom)" d="M30 276q470-57 940 0"/><path fill="none" stroke="url(#tvLed)" stroke-width="2" d="M30 276q470-57 940 0"/><g fill="url(#tvBeam)"><path class="tv-beam tv-beam-a" d="M123 0h30l330 297H266z"/><path class="tv-beam tv-beam-b" d="M849 0h30L735 300H526z"/><path class="tv-beam tv-beam-c" d="M488 0h29l90 287H374z"/></g><g fill="#f6c96b" opacity=".78"><circle cx="62" cy="54" r="3"/><circle cx="94" cy="58" r="3"/><circle cx="125" cy="61" r="3"/><circle cx="875" cy="61" r="3"/><circle cx="906" cy="58" r="3"/><circle cx="938" cy="54" r="3"/></g><g class="tv-audience">'+seats+'</g></svg>';
    return art;
  }
  function hostBadge() {
    const art=el("span",null,"spot-tv-host");art.setAttribute("aria-hidden","true");
    art.innerHTML='<svg viewBox="0 0 90 90" focusable="false"><path fill="#2c2258" d="M0 0h90v90H0z"/><circle cx="45" cy="40" r="33" fill="#6a46e7"/><path d="M13 90V78c0-18 12-30 30-30s34 12 34 30v12" fill="#1262ba"/><path d="M28 32c0-16 8-21 18-21 12 0 18 8 18 22v16H25z" fill="#271626"/><path d="M39 51h12v14l-6 5-6-5z" fill="#a65b49"/><path d="M32 29h25v14c0 10-5 16-13 16s-12-7-12-16z" fill="#d58a65"/><path d="M29 33c1-9 10-16 21-15-4 7-11 12-21 15zM54 19c9 7 9 20 7 32l-8 4 4-24z" fill="#271626"/><path d="M37 38h2m10 0h2" stroke="#2d1731" stroke-width="2.3" stroke-linecap="round"/><path class="spot-nova-mouth" d="M40 47q4 5 8 0" fill="#fff"/><path fill="none" stroke="#edeaff" stroke-width="2" d="M30 43c-2-21 30-23 31 0v4q0 7-9 8"/><rect x="28" y="40" width="5" height="11" rx="2" fill="#f0c163"/><rect x="57" y="40" width="5" height="11" rx="2" fill="#f0c163"/><circle cx="51" cy="55" r="2" fill="#f0c163"/></svg>';
    return art;
  }
  const ruleCards=[
    ["Finished time","Tiempo terminado","yesterday / last Saturday","Busca cuándo ocurrió la acción. Si ese tiempo ya terminó, el verbo va en pasado."],
    ["Irregular verbs","Verbos irregulares","go → went  ·  eat → ate","Estos verbos cambian de forma. No se les añade -ed."],
    ["Was or were","Was o were","I / he / she / it → was  ·  we / you / they → were","Mira quién hace la acción antes de elegir was o were."],
    ["Negative form","Forma negativa","didn’t + base verb","Didn’t ya marca el pasado. El verbo que sigue vuelve a su forma base."],
    ["Past questions","Preguntas en pasado","Did + subject + base verb?","Con Did al inicio, no pongas el otro verbo en pasado."],
    ["Spelling changes","Cambios de escritura","study → studied  ·  stop → stopped","En study, cambia y por i antes de -ed. En stop, duplica la p."],
    ["Time clues","Pistas de tiempo","every day ≠ yesterday","Distingue un hábito de una acción que ya ocurrió."],
    ["The right helper","El auxiliar correcto","Did she call? → Yes, she did.  ·  Where were you?","Repite did en la respuesta breve; para una ubicación pasada usa was o were."],
    ["Two actions","Dos acciones","I pushed it, but it didn’t open.","Una acción afirmativa usa pasado; después de didn’t usa el verbo base."],
    ["Putting it together","Aplica la regla","saw → Did … see?  ·  use → used","Decide primero si la frase afirma o pregunta. Así sabrás si necesitas el verbo en pasado o en forma base."]
  ];
  function worked(q) {
    const parts=q.options[q.answer].split(" / ");let i=0;
    return /_/.test(q.en)?q.en.replace(/_+/g,()=>parts[i++]||parts.at(-1)):q.options[q.answer];
  }
  function lesson(s){
    const [en,es,pattern,tip]=ruleCards[s.index];
    const box=el("aside",null,"spot-tv-lesson");
    const hostRow=el("header",null,"spot-tv-host-row");
    hostRow.append(hostBadge(),duo("h2","Instant replay","Así se resuelve"));
    box.append(hostRow);
    const title=duo("p",s.result.right?"Correct!":"Not quite.",""+(s.result.right?"¡Correcto!":"Veamos la respuesta."));
    title.className="spot-tv-result";title.setAttribute("role","status");
    box.append(title,el("p",worked(s.q),"spot-tv-worked"));
    const rule=el("div",null,"spot-tv-rule");
    rule.append(duo("strong",en,es),el("code",pattern),el("p",tip));
    rule.lastChild.lang="es";box.append(rule);
    box.append(duo("p",s.q.explain,s.q.explainEs,"spot-tv-explanation"));
    return box;
  }
  const studioCast=[
    {name:"Maya",initial:"M",tag:"mint",at:8},
    {name:"Leo",initial:"L",tag:"gold",at:6},
    {name:"Luna",initial:"L",tag:"rose",at:4}
  ];
  const bestKey="chis.tv.spotlight.results.v1";
  function getBest(){
    try{const stored=JSON.parse(localStorage.getItem(bestKey)||"[]");return Array.isArray(stored)?stored.filter(x=>x&&Number.isInteger(x.n)&&x.n>=0&&x.n<=10&&Number.isInteger(x.points)&&[0,...levels].includes(x.points)).slice(0,5):[];}catch{return [];}
  }
  function personalScore(s){
    return s.correct===10?levels.at(-1):s.ended?(s.check?levels[s.check-1]:0):(s.correct?levels[s.correct-1]:0);
  }
  function saveBest(s){
    const best=[...getBest(),{n:s.correct,points:personalScore(s)}].sort((a,b)=>b.points-a.points||b.n-a.n).slice(0,5);
    try{localStorage.setItem(bestKey,JSON.stringify(best));}catch{}
  }
  function playerArt(person){
    const badge=el("span",null,"spot-cast-avatar");
    badge.dataset.tag=person.tag;badge.setAttribute("aria-hidden","true");
    badge.innerHTML='<svg viewBox="0 0 48 52" focusable="false"><path class="cast-shirt" d="M5 52V42q0-12 19-12t19 12v10Z"/><path class="cast-hair" d="M10 20C9 1 37 0 38 19l-3 14H12Z"/><path class="cast-skin" d="M20 30h8v9h-8zM14 17q9 2 19-4v10c0 8-4 11-9 11s-10-4-10-11z"/><path fill="none" stroke="#29152e" stroke-width="1.5" stroke-linecap="round" d="M18 23h1m10 0h1m-9 5q3 3 6 0"/><path fill="#fff" opacity=".5" d="M8 41h32v1H8z"/></svg>';
    return badge;
  }
  function mount(back,practice) {
    let run=setup(),phase="intro",rewarded=false,selected=null,clockId=0,preId=0,deadline=0,paused=0,last=-1,remaining=0,speaking=0,opened=false,cssFull=false,fullWanted=false;
    // Allow extra thinking time only when the site's reduced/simplified play preference is on.
    const maxTime=practice?50:35;
    const audio=showAudio(), host=document.getElementById("game"),view=el("section",null,"spotlight"),frame=el("div",null,"spotlight-shell");
    view.lang="en";view.setAttribute("aria-label","Past Simple Spotlight");
    view.append(frame);session=null;show("game");host.replaceChildren(view);
    let applaudId=0;const cue=name=>{audio.effect(name);if(name==='applause'||name==='win'){clearTimeout(applaudId);view.classList.remove('spot-applause');requestAnimationFrame(()=>{if(view.isConnected)view.classList.add('spot-applause');});applaudId=setTimeout(()=>view.classList.remove('spot-applause'),1700);}};
    const bed=name=>audio.setBed?.(name);
    let speechVersion=0;
    function narrate(...lines){
      const version=++speechVersion;speaking=0;view.classList.remove("spot-speaking");window.ChisVoice?.stop();
      (lines.filter(Boolean)).forEach((line,i)=>window.ChisVoice?.speak(line,{rate:.89,lang:"en-US",queue:i>0,onstart:()=>{
        if(version!==speechVersion)return;
        speaking++;view.classList.add("spot-speaking");audio.duck(Math.min(10000,670+line.length*80));
      },onend:()=>{if(version===speechVersion && --speaking<=0){speaking=0;view.classList.remove("spot-speaking");}},onerror:()=>{if(version===speechVersion){speaking=0;view.classList.remove("spot-speaking");}}}));
    }
    function readQuestion(){const {q,order,hidden}=run.view();narrate(q.en,...order.filter(i=>!hidden.includes(i)).map(i=>q.options[i]));}
    function readReview(){const s=run.view();narrate(s.result.timeout?"Time is up.":s.result.right?"Correct!":"Not quite.",worked(s.q),s.q.explain);}
    function syncFullButton(){
      const on=cssFull||document.fullscreenElement===view;
      const b=frame.querySelector("[data-full-tv]");
      if(b){b.firstChild.textContent=on?"↙ Exit full screen":"⛶ Full screen";b.lastChild.textContent=on?"Salir de pantalla completa":"Pantalla completa";b.setAttribute("aria-pressed",String(on));}
    }
    function fallbackFull(enable){
      cssFull=enable;view.classList.toggle("spot-full-fallback",enable);
      document.documentElement.classList.toggle("spot-tv-scroll-lock",enable);
      syncFullButton();
    }
    function enterFull(){
      fullWanted=true;
      if(cssFull||document.fullscreenElement===view)return;
      if(view.requestFullscreen){
        try{const request=view.requestFullscreen();if(request?.catch)request.catch(()=>{if(view.isConnected&&fullWanted)fallbackFull(true);});}
        catch{fallbackFull(true);}
      }else fallbackFull(true);
    }
    function exitFull(){
      fullWanted=false;fallbackFull(false);
      if(document.fullscreenElement===view)document.exitFullscreen?.()?.catch?.(()=>{});
    }
    function toggleFull(){if(cssFull||document.fullscreenElement===view)exitFull();else enterFull();}
    function keyboard(e){if(e.key==="Escape"&&cssFull){e.preventDefault();exitFull();}}
    function paintClock(){
      const target=frame.querySelector("[data-spot-clock]");
      if(target){
        target.textContent=String(remaining).padStart(2,"0");
        const box=target.closest(".spot-tv-clock");
        box.dataset.urgent=String(remaining<=5);box.setAttribute("aria-label",remaining+" seconds left");
        box.style.setProperty("--clock-progress",String(remaining/maxTime));
      }
    }
    function stopClock(){clearInterval(clockId);clockId=0;paused=0;}
    function refreshClock(){
      if(!clockId||document.hidden||paused)return;
      const next=Math.max(0,Math.ceil((deadline-performance.now())/1000));
      if(next===remaining&&last===next)return;
      remaining=next;paintClock();
      if(last!==next){last=next;if(next>0&&next<=5){if(next===5)bed("tension");cue("tick");}}
      if(!next&&run.expire()){stopClock();reveal();}
    }
    function startClock(){
      stopClock();remaining=maxTime;last=-1;deadline=performance.now()+maxTime*1000;
      clockId=setInterval(refreshClock,110);paintClock();
    }
    function onVisibility(){
      if(document.hidden){
        if(clockId&&!paused)paused=performance.now();
      }else if(paused){deadline+=performance.now()-paused;paused=0;refreshClock();}
    }
    document.addEventListener("fullscreenchange",syncFullButton);
    document.addEventListener("keydown",keyboard);
    document.addEventListener("visibilitychange",onVisibility);
    function openEpisode(){
      audio.unlock();if(!opened){opened=true;enterFull();}
      bed("lobby");audio.music();cue("start");cue("applause");
      phase="preflight";draw();narrate("Welcome to Past Simple Spotlight!");
    }
    function startRound(){
      clearInterval(preId);audio.unlock();window.ChisVoice?.stop();selected=null;rewarded=false;run=setup();
      phase="countdown";bed("tension");audio.music();remaining=3;
      draw();cue("tick");
      preId=setInterval(()=>{
        if(document.hidden)return;
        if(--remaining<=0){clearInterval(preId);preId=0;phase="live";remaining=maxTime;bed("question");draw();cue("next");startClock();readQuestion();}
        else{cue("tick");const count=frame.querySelector("[data-pre-count]");if(count)count.textContent=remaining;}
      },1000);
    }
    function reveal(){
      const s=run.view();bed("result");cue(s.result.right?"right":s.result.timeout?"timeout":"lose");
      if(s.result.right)cue("applause");
      draw();readReview();frame.querySelector(".spot-tv-verdict")?.scrollIntoView({block:"nearest",behavior:"instant"});
    }
    function lock(){
      if(clockId&&performance.now()>=deadline){refreshClock();return;}
      if(selected===null||!run.choose(selected))return;
      stopClock();reveal();
    }
    function advance(){
      if(!run.advance())return;selected=null;
      if(run.view().ended){
        const won=run.view().correct===10;
        if(won&&!rewarded)rewarded=finishRoom(activity,practice);
        if(!practice)saveBest(run.view());bed("result");cue(won?"win":"finish");
        draw();narrate(won?"You're at the top of the ladder!":"Round complete.");
      }else{remaining=maxTime;bed("question");draw();cue("next");startClock();readQuestion();}
    }
    function release(){
      stopClock();clearInterval(preId);clearTimeout(applaudId);audio.stop();window.ChisVoice?.stop();exitFull();
      document.removeEventListener("fullscreenchange",syncFullButton);document.removeEventListener("keydown",keyboard);
      document.removeEventListener("visibilitychange",onVisibility);
    }
    function leave(){observer.disconnect();release();show(back==="home"?"home":"catalog");}
    const observer=new MutationObserver(()=>{if(!view.isConnected||host.hidden){observer.disconnect();release();}});
    observer.observe(host,{childList:true,attributes:true,attributeFilter:["hidden"]});
    view.addEventListener("click",()=>audio.unlock(),{capture:true});
    function displayOptions(){
      const bar=el("header",null,"spot-tv-bar");
      bar.append(control("← Activities","Volver",leave,"spot-tv-back"));
      const brand=el("div",null,"spot-tv-brand");brand.append(el("b","CHISPAS"),el("span","TV / 01"));bar.append(brand);
      const full=control("⛶ Full screen","Pantalla completa",toggleFull,"spot-tv-back spot-tv-full");
      full.dataset.fullTv="";bar.append(full);return bar;
    }
    function scoreCast(s,leaderboard=false){
      const studioRound=phase==="live"?(s.result?s.index+1:s.index):0;
      const cast=[{name:"You",label:"Tú",tag:"you",score:personalScore(s),your:true},
        ...studioCast.map(r=>({...r,score:levels[(s.ended?r.at:Math.min(studioRound,r.at))-1]||0}))];
      if(leaderboard)cast.sort((a,b)=>b.score-a.score||Number(!!b.your)-Number(!!a.your));
      const panel=el("section",null,leaderboard?"spot-tv-ranked":"spot-tv-cast");
      panel.append(duo("h2",leaderboard?"Studio ranking":"Tonight’s contestants",leaderboard?"Ranking del estudio":"Participantes del estudio"));
      const list=el("ol");
      for(const [i,p] of cast.entries()){
        const item=el("li");item.dataset.you=String(!!p.your);
        if(leaderboard)item.append(el("i",String(i+1).padStart(2,"0")));
        const txt=el("div");txt.append(duo("strong",p.name,p.label||"Bot de práctica"),el("b",showPoints(p.score)+" pts"));
        item.append(playerArt(p),txt);list.append(item);
      }
      panel.append(list);
      if(leaderboard)panel.append(duo("p","Practice opponents are simulated. Personal records stay on this device.","Los rivales son simulados. Tus récords se guardan en este dispositivo.","spot-tv-local"));
      return panel;
    }
    function personalBoard(){
      const records=getBest();if(!records.length)return null;
      const section=el("section",null,"spot-tv-best");section.append(duo("h2","Your best rounds","Tus mejores rondas"));
      const list=el("ol");records.forEach(e=>list.append(el("li",showPoints(e.points)+" pts · "+e.n+"/10")));section.append(list);return section;
    }
    function presenter(text,es){
      const h=el("div",null,"spot-tv-presenter");const copy=el("div");
      copy.append(duo("b","NOVA · YOUR HOST","Presentadora"),duo("p",text,es));
      h.append(hostBadge(),copy);
      const air=el("span",null,"spot-tv-onvoice");air.setAttribute("aria-hidden","true");for(let i=0;i<5;i++)air.append(el("i"));h.append(air);
      return h;
    }
    function draw(focus="h1"){
      if(!view.isConnected)return;
      const s=run.view(),stage=el("section",null,"spot-tv-main"),grid=el("div",null,"spot-tv-grid");
      grid.append(stage);frame.replaceChildren(displayOptions());syncFullButton();
      const state=phase==="intro"?"standby":phase==="preflight"?"preflight":phase==="countdown"?"countdown":s.ended?(s.correct===levels.length?"victory":"finish"):s.result?(s.result.right?"correct":"wrong"):selected!==null?"locked":"question";
      view.dataset.phase=state;view.dataset.group=String(Math.floor(s.index/4));
      if(phase!=="live"||s.ended){
        const hero=el("section",null,"spot-tv-hero");hero.append(wideStudio());
        const flag=el("div",null,"spot-tv-flag");flag.append(el("i"),el("span",phase==="intro"?"STANDBY / EN ESPERA":"ON AIR / AL AIRE"));
        hero.append(flag,el("div","STUDIO 01","spot-tv-channel"));
        const copy=el("div",null,"spot-tv-intro");
        if(s.ended){
          const won=s.correct===levels.length;
          copy.append(duo("p",won?"TOP OF THE LADDER":"ROUND COMPLETE",won?"En la cima":"Final de la ronda","spot-tv-kicker"),
            duo("h1",won?"Tonight’s champion!":"Round over",won?"¡Tenemos campeón!":"Fin de la ronda"),
            duo("p",showPoints(personalScore(s))+" points banked · "+s.correct+"/10", "Puntos asegurados · "+s.correct+" de 10 correctas","spot-tv-introlead"));
          if(won&&rewarded)copy.append(duo("p","✦ +10 Chispitas","Agregadas a tu saldo","spot-tv-prize"));
          copy.append(control("Play again","Jugar otra vez",startRound,"spot-tv-primary"));
        }else if(phase==="countdown"){
          copy.append(duo("h1","Going live","Salimos al aire"));
          const count=el("strong",String(remaining),"spot-tv-opening-count");count.dataset.preCount="";count.setAttribute("aria-hidden","true");copy.append(count);
        }else{
          copy.append(duo("p","THE ENGLISH QUIZ SHOW","Concurso de inglés","spot-tv-kicker"),el("h1","Past Simple Spotlight"),
            duo("p","Ten questions. Two lifelines. One spotlight.","Diez preguntas, dos comodines y un escenario.","spot-tv-introlead"));
          copy.append(control(phase==="intro"?"▶ Enter the studio":"▶ Start the quiz",phase==="intro"?"Entrar al estudio · pantalla completa y sonido":"Empezar el concurso",phase==="intro"?openEpisode:startRound,"spot-tv-primary"));
        }
        hero.append(copy);stage.append(hero);
        if(phase==="preflight"){
          stage.append(presenter("I’m Nova. Welcome to the studio!","Soy Nova. Tienes "+maxTime+" segundos por pregunta."));
          const tips=el("div",null,"spot-tv-preflight");tips.append(hostBadge(),duo("h2","A quick warm-up","Practica antes de salir al aire"));
          const tr=el("div",null,"spot-tv-tracks");
          for(const [label,es,sample] of [["01 · Finished time","Busca cuándo pasó","Yesterday, I played."],["02 · The grammar clue","Lee las pistas de la frase","Did she play? → Yes, she did."],["03 · Lock it in","Elige y confirma a tiempo",maxTime+" segundos por pregunta"]]){
            const x=el("div");x.append(duo("b",label,es),el("p",sample));tr.append(x);
          }
          tips.append(tr);stage.append(tips,scoreCast(s));
        }
        if(s.ended){stage.append(scoreCast(s,true));const best=personalBoard();if(best)stage.append(best);}
        frame.append(grid);finishDraw(focus);return;
      }
      const side=el("div",null,"spot-tv-side");
      stage.append(presenter(s.result?(s.result.right?"Excellent answer!":"Let’s review that one."):"Here’s your question.",
        s.result?(s.result.right?"¡Muy bien!":"Repasemos la respuesta."):"Esta es tu pregunta."));
      const screen=el("div",null,"spot-tv-question"),banner=el("div",null,"spot-tv-newsline");
      const counter=el("div",null,"spot-tv-clock"),digits=el("b",String(remaining).padStart(2,"0"));
      digits.dataset.spotClock="";counter.setAttribute("role","timer");counter.setAttribute("aria-label",remaining+" seconds left");counter.append(digits,el("span","SEC"));
      banner.append(el("span","● ON AIR"),duo("b","ROUND "+String(s.index+1).padStart(2,"0")+" / 10","Pregunta "+(s.index+1)),counter);
      const meter=el("div",null,"spot-tv-progress");meter.setAttribute("aria-hidden","true");
      for(let i=0;i<levels.length;i++){const tick=el("i");tick.dataset.status=i<s.correct?"done":i===s.index?"now":"later";meter.append(tick);}
      screen.append(banner,meter,el("h1",s.q.en),Object.assign(el("p",s.q.es,"spot-tv-translation"),{lang:"es"}));
      const tools=el("div",null,"spot-tv-tools");
      const fifty=control("◐ 50:50","Quita dos",()=>{if(run.use("fifty")){if(run.view().hidden.includes(selected))selected=null;draw();cue("help");narrate("Two choices removed.");}},"spot-tv-switch");
      const clue=control("✦ Clue","Pista",()=>{if(run.use("clue")){bed("tension");cue("help");draw();narrate("Here is your clue.",s.q.hint);}},"spot-tv-switch");
      const hear=control("♪ Replay voice","Repetir voz",()=>s.result?readReview():readQuestion(),"spot-tv-switch");
      fifty.disabled=!s.fifty||!!s.result;clue.disabled=!s.clue||!!s.result;tools.append(fifty,clue,hear);screen.append(tools);
      if(s.showClue)screen.append(duo("p","✦ "+s.q.hint,s.q.hintEs,"spot-tv-clue"));
      stage.append(screen);
      const answers=el("div",null,"spot-tv-answers");
      s.order.forEach((i,idx)=>{
        if(s.hidden.includes(i))return;
        const b=control(s.q.options[i],null,()=>{selected=i;bed("tension");draw("[data-choice='"+i+"']");},"spot-tv-option");
        b.dataset.choice=i;b.prepend(el("b","ABCD"[idx]));b.disabled=!!s.result;b.setAttribute("aria-pressed",String(i===selected));
        if(s.result&&i===s.q.answer){b.dataset.result="right";b.append(el("span","✓","spot-tv-mark"));}
        else if(s.result&&i===s.result.i){b.dataset.result="wrong";b.append(el("span","×","spot-tv-mark"));}
        answers.append(b);
      });
      stage.append(answers);
      const foot=el("div",null,"spot-tv-foot");
      if(s.result){
        const verdict=duo("div",s.result.right?"✓  CORRECT!":s.result.timeout?"×  TIME’S UP":"×  ROUND LOST",s.result.right?"¡Respuesta correcta!":s.result.timeout?"Se acabó el tiempo":"Perdiste esta ronda","spot-tv-verdict");
        verdict.setAttribute("role","status");stage.append(verdict,lesson(s));
        foot.append(control(s.result.right&&s.correct<10?"Next question":"See results",s.result.right&&s.correct<10?"Siguiente pregunta":"Ver resultado",advance,"spot-tv-primary"));
      }else{
        const go=control("Lock it in","Confirmar respuesta",lock,"spot-tv-primary");go.disabled=selected===null;
        foot.append(duo("p",selected===null?"Choose an answer first.":"Ready? Lock in your answer.",selected===null?"Selecciona una opción.":"Puedes cambiarla antes de confirmar."),go);
      }
      stage.append(foot);
      const ladder=el("aside",null,"spot-tv-ladder");ladder.append(duo("h2","Prize ladder","Escalera de puntos"));
      const list=el("ol");for(let i=levels.length-1;i>=0;i--){
        const li=el("li");li.dataset.rung=s.correct>i?"done":s.index===i?"active":"waiting";
        if(i===s.index)li.setAttribute("aria-current","step");
        if([2,6].includes(i)){li.dataset.safe="";li.title="Punto seguro";}
        li.append(el("span",String(i+1).padStart(2,"0")),el("b",showPoints(levels[i])),el("span",[2,6].includes(i)?"◆":s.correct>i?"✓":""));list.append(li);
      }
      ladder.append(list,duo("p","◆ Checkpoints protect your points.","◆ Puntos seguros.","spot-tv-safe"));
      side.append(ladder,scoreCast(s));grid.append(side);frame.append(grid);paintClock();finishDraw(s.result&&focus==="h1"?".spot-tv-lesson h2":focus);
    }
    function finishDraw(selector){
      const target=frame.querySelector(selector);
      if(target){if(/^H[1-6]$/.test(target.tagName))target.tabIndex=-1;target.focus({preventScroll:true});}
    }
    draw();
  }
  if(new URLSearchParams(location.search).get("actividad")==="activity-"+id){
    const notice=document.getElementById("shared-activity-notice");
    if(notice)notice.hidden=true;
    const launch=()=>{if(new URLSearchParams(location.search).get("actividad")==="activity-"+id&&!document.querySelector(".spotlight"))play(activity,"catalog",!!prefs.simple);};
    if(typeof account!=="undefined"&&account.checking){
      const start=Date.now(),timer=setInterval(()=>{if(!account.checking||Date.now()-start>2500){clearInterval(timer);launch();}},100);
    }else launch();
  }
})();
