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
  const foods=[
 ["apple","una manzana","🍎"],["pumpkin","una calabaza","🎃"],["corn","maíz","🌽"],["soup","sopa","🍲"],["pie","pastel","🥧"],["turkey","pavo","🍗"],["sweet potato","batata","🍠"],["cinnamon roll","un rollo de canela","roll"],["apple cider","sidra de manzana","cider"],["hot cocoa","chocolate caliente","cocoa"],["milk","leche","🥛"],["water","agua","💧"],["tea","té","🍵"],["apple juice","jugo de manzana","juice"]
 ];
 const subjects=[
 ["That is Ben. I see ___ every morning.","Ese es Ben. Lo veo cada mañana.","him","Ben"],
 ["Where is my phone? I can’t find ___.","¿Dónde está mi teléfono? No lo encuentro.","it","my phone"],
 ["Anna can’t do her homework. Can you help ___?","Anna necesita ayuda con su tarea. ¿Puedes ayudarla?","her","Anna"],
 ["I see hedgehogs. I like ___.","Veo erizos. Me gustan.","them","hedgehogs"],
 ["They are your friends. Help ___, please.","Son tus amigos. Ayúdalos, por favor.","them","your friends"],
 ["I am here! Can you see ___?","¡Estoy aquí! ¿Puedes verme?","me","I"],
 ["We are your friends. Can you help ___?","Somos tus amigos. ¿Puedes ayudarnos?","us","we"],
 ["The children are here. Look at ___!","Los niños están aquí. ¡Míralos!","them","the children"],
 ["Jake is not here. Please call ___.","Jake no está aquí. Llámalo, por favor.","him","Jake"],
 ["I see a squirrel. Let’s feed ___.","Veo una ardilla. Démosle de comer.","it","a squirrel"],
 ["Kate is a nice girl. I like ___.","Kate es muy amable. Me cae bien.","her","Kate"],
 ["My parents aren’t home. I can’t see ___.","Mis padres no están en casa. No los veo.","them","my parents"],
 ["This is my book. I read ___ every day.","Este es mi libro. Lo leo todos los días.","it","my book"],
 ["Please listen to ___. I have an idea.","Escúchame, por favor. Tengo una idea.","me","I"],
 ["This is my pen. Can you give ___ to me?","Este es mi bolígrafo. ¿Puedes dármelo?","it","my pen"],
 ["I am hungry. Can you give ___ some food?","Tengo hambre. ¿Puedes darme algo de comer?","me","I"],
 ["You are my friend. I can help ___.","Eres mi amigo. Puedo ayudarte.","you","you"],
 ["I can see Tom. Can you see ___?","Veo a Tom. ¿Puedes verlo?","him","Tom"]
 ];
 const foodBank=foods.map(([word,es,art],i)=>{
 const drink=i>=8,verb=drink?"drink":"eat",options=[word];
 for(const j of [i+3,i+7,i+10,i+1,i+2]){
 const candidate=foods[j%14][0];
 if(options.length<4&&!options.includes(candidate)&&!([8,13].includes(i)&&[8,13].includes(j%14)))options.push(candidate);
 }
 const article=[0,7].includes(i)?(i===0?"an ":"a "):"";
 return {en:"I "+verb+" "+article+"___.",es:(drink?"Bebo ":"Como ")+es+".",art,options,answer:0,explainEs:drink?"Drink significa beber.":"Eat significa comer."};
 });
 const pronounBank=subjects.map(([en,es,word,subject],i)=>{
 const others=["me","you","him","her","it","us","them"].filter(t=>t!==word);
 return {en,es,options:[word,...[0,2,4].map(j=>others[(j+i)%6])],answer:0,explainEs:subject+" → "+word};
 });
 const themes=[
 {id:"past-simple-spotlight",title:"Past Simple Spotlight",label:"Pasado simple",art:"past",sets:bank,tokens:["libro","estrella","sol"],tags:"verbos pasado simple did irregular"},
 {id:"fall-food-drinks",title:"Fall Food & Drinks",label:"Comidas y bebidas",art:"food",sets:foodBank.map(q=>[q]),tokens:["manzana","taza","pera"],tags:"eat drink alimentos otoño comidas bebidas"},
 {id:"object-pronouns",title:"Object Pronouns",label:"Pronombres de objeto",art:"people",sets:pronounBank.map(q=>[q]),tokens:["mano","libro","estrella"],tags:"pronombres objeto complemento me you him her it us them"}
 ];
 function deck(theme,random=Math.random){
 const questions=theme.sets.map(pair=>pair[Math.floor(random()*pair.length)]);
 if(theme!==themes[0])mix(questions,random);
 return questions.map(q=>({...q,order:mix([0,1,2,3],random)}));
 }
 function mix(a,r=Math.random){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
 if(typeof module!=="undefined"&&module.exports){module.exports={themes,deck,worked};return;}
 if(typeof extraActivities==="undefined"||typeof play==="undefined")return;
 const activities=themes.map(t=>({id:t.id,title:t.title,category:"ingles",level:1,rich:true,tokens:t.tokens,topic:"Concurso · "+t.label+" · "+t.sets.length+" preguntas",tags:"concurso quiz inglés spotlight "+t.tags,questions:t.sets.map(([q],i)=>{const order=q.options.slice();order.push(...order.splice(0,(i+1)%4));return {kind:"choice",prompt:q.en,options:order,answer:q.options[q.answer],hint:q.art?q.es:""};})}));
 if(extraActivities.some(a=>a.id===themes[0].id))return;
 extraActivities.unshift(...activities);
 if(typeof newCatalog!=="undefined"&&newCatalog?.games)newCatalog.games.push(...activities);
 const originalPlay=play;
 play=function(a,back="catalog",practice=false){
 const t=themes.find(t=>t.id===a?.id);
 if(!t)return originalPlay(a,back,practice);
 mount(back,practice,t);
 };
 const id=themes[0].id,activity=activities[0];
const path=new URL(document.currentScript.src);const css=document.createElement("style");css.textContent="#main-content #game:has(.liteTV){max-width:none;margin:0}\nhtml:has(.liteTV:fullscreen),html:has(.liteTV.spot-full-fallback){overflow:hidden}\n.liteTV{--edge:#9484ee;--gold:#ffdc6e;position:relative;isolation:isolate;color:white;background:radial-gradient(ellipse at 50% 120%,#7241df,transparent 60%),radial-gradient(ellipse at 50% 0,#382a82,transparent 70%),#100d35;min-height:76dvh;border-radius:28px;overflow:auto;font-family:Lexend,sans-serif;color-scheme:dark}\n.liteTV:fullscreen,.liteTV.spot-full-fallback{position:fixed;inset:0;z-index:2147483600;width:100%;height:100dvh;border-radius:0;margin:0}\n.liteTV:before,.liteTV:after{content:\"\";pointer-events:none;position:absolute;inset:0;z-index:-1;background:linear-gradient(115deg,transparent 9%,#96cfff1f 9.2%,transparent 32%),radial-gradient(ellipse 45% 6% at 50% 97%,transparent 96%,#bc9aff38 98%,transparent);border-radius:inherit}\n.liteTV:after{transform:scaleX(-1)}\n.liteTV .tvFrame{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:76dvh;padding:clamp(20px,4vh,52px) 5%;box-sizing:border-box;position:relative}\n.liteTV:is(:fullscreen,.spot-full-fallback) .tvFrame{min-height:100dvh}\n.liteTV .tvTop{position:absolute;top:14px;left:2%;right:2%;display:flex;justify-content:space-between}\n.liteTV button{cursor:pointer;font:700 1rem Lexend,sans-serif;border:2px solid #ad9dee;background:#2a225b;color:#fff;border-radius:18px;padding:14px;transition:background .17s,box-shadow .17s}\n.liteTV .tvTop button{font-size:.92rem;border:1px solid #ffffff50;padding:11px 16px;border-radius:24px;background:#130f3b88}\n.liteTV :is(h1,h2,p){color:white;margin:0;text-align:center;line-height:1.15;text-wrap:balance;max-width:none}\n.liteTV h1{font:800 clamp(2.1rem,4.6vw,4.8rem)/1.08 \"Baloo 2\",sans-serif}\n.liteTV .tvPage{width:min(1160px,100%);display:grid;justify-items:center;gap:clamp(16px,3vh,36px);padding-block:54px 10px;text-align:center}\n.liteTV .tvPage.live{width:min(1320px,100%);padding:0;gap:clamp(28px,6vh,75px)}\n.liteTV .tvQuestion{display:flex;align-items:center;justify-content:center;gap:20px;width:100%}\n.liteTV .tvQuestion h1{font-size:clamp(2.25rem,min(4.5vw,7dvh),5.5rem);max-width:24em}\n.liteTV .tvQuestion em{display:inline-block;width:2.2em;border-bottom:.09em solid var(--gold);vertical-align:baseline}\n.liteTV .tvChoices,.liteTV .topics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(14px,2.6vh,32px) clamp(18px,2.3vw,42px);width:100%}\n.liteTV .tvAnswer{display:grid;grid-template-columns:auto 1fr;align-items:center;text-align:left;gap:clamp(14px,1.7vw,28px);padding:clamp(12px,1.5vw,25px) 5%;font:800 clamp(1.6rem,2.8vw,3.4rem)/1.12 \"Baloo 2\",sans-serif;min-height:clamp(88px,15dvh,170px);background:linear-gradient(160deg,#49338b,#251e60 68%);border-radius:42px;border:2px solid #b8adff;box-shadow:inset 0 3px #ffffff14,0 6px #0a082b99}\n.liteTV .tvAnswer b{display:grid;place-items:center;background:#120f40;color:var(--gold);width:1.95em;height:1.95em;border-radius:50%;font:800 .8em Lexend,sans-serif;border:1px solid #9e8bf4}\n.liteTV .long .tvAnswer{font-size:clamp(1.2rem,2vw,2.5rem)}\n.liteTV .topics{grid-template-columns:repeat(3,minmax(0,1fr))}\n.liteTV .topics button{display:grid;justify-items:center;align-content:center;gap:8px;min-height:240px;background:linear-gradient(150deg,#574298,#261e60);border-radius:32px;border-color:#ae96ff;box-shadow:0 7px #120938}\n.liteTV .topics button:nth-child(2){background:linear-gradient(150deg,#953c48,#501736);border-color:#ffb46c}\n.liteTV .topics button:nth-child(3){background:linear-gradient(150deg,#146379,#113666);border-color:#6ae8de}\n.liteTV .topics strong,.liteTV .tvSolution{font:800 clamp(1.5rem,2.15vw,2.8rem)/1.14 \"Baloo 2\",sans-serif}\n.liteTV .topics small{font-size:1rem;color:#fff;font-weight:500}\n.liteTV .tvGo{background:var(--gold);color:#24154b;min-width:min(100%,270px);font-size:1.3rem;border-color:#ffecb2;box-shadow:0 5px #c8802c}\n.liteTV .mark{color:#aafbea;font:800 1.3rem Lexend,sans-serif;letter-spacing:.12em}\n.liteTV .example{font-size:clamp(1.1rem,2vw,1.6rem);color:#e2daff;line-height:1.4}\n.liteTV .medal{width:90px;height:90px;border-radius:50%;display:grid;place-items:center;color:#123c37;background:#80f3c9;font:bold 4rem Arial;box-shadow:0 0 40px #3effc338}\n.liteTV .miss{color:#611234;background:#ffadc0}\n.liteTV .rank{list-style:none;margin:0;padding:0;width:min(580px,100%);display:grid;gap:8px}\n.liteTV .rank li{display:flex;align-items:center;justify-content:space-between;border-radius:18px;background:#ffffff15;padding:12px 22px;font-size:1.2rem}\n.liteTV .rank .me{background:var(--gold);color:#21154b}\n.liteTV .foodPic{flex:none;display:grid;place-items:center;width:1.45em;height:1.35em;font-size:clamp(76px,9vw,144px);background:#fff5df;border-radius:36px;box-shadow:0 6px #feaf50}\n.liteTV .foodPic svg,.liteTV .topics svg{height:1em;width:1em;display:block}\n.liteTV .topics svg{width:118px;height:105px}\n.liteTV button:focus-visible{outline:4px solid white;outline-offset:5px}\n.liteTV h1:focus{outline:none}\n@media(hover:hover){.liteTV button:hover{background:#ffdc6e;color:#20144a;border-color:#fff6b2;box-shadow:0 0 30px #ffc14d55}.liteTV .topics button:hover small{color:#281542}}\n.liteTV button:active{background:#fff0ac;color:#170b42}\n@media(prefers-reduced-motion:no-preference){.liteTV .medal,.liteTV .tvPage:not(.live) .tvSolution{animation:tvGlow .34s ease-out}@keyframes tvGlow{from{opacity:0;transform:translateY(12px)}}}\n@media(max-width:720px) and (orientation:portrait){.liteTV .tvPage.live{gap:28px}.liteTV .tvChoices,.liteTV .topics{grid-template-columns:1fr;gap:12px}.liteTV .tvAnswer,.liteTV .long .tvAnswer{min-height:clamp(60px,9dvh,88px);border-radius:23px;font-size:clamp(1.2rem,5vw,1.7rem);padding:10px 16px}.liteTV .tvQuestion{flex-direction:column;gap:14px}.liteTV .tvQuestion h1{font-size:clamp(1.65rem,7vw,2.6rem)}.liteTV .topics button{min-height:106px;grid-template-columns:26% 1fr;text-align:left;justify-items:start;gap:4px 10px;border-radius:24px}.liteTV .topics svg{grid-row:span 2;width:100%;height:76px}.liteTV .topics strong{font-size:1.3rem}.liteTV .topics small{font-size:.9rem}.liteTV .mark{font-size:1rem}.liteTV .tvTop button{font-size:.79rem;padding:11px}.liteTV .tvPage{gap:16px}}\n@media(max-height:520px) and (orientation:landscape){.liteTV .tvFrame{padding:12px 4%}.liteTV .tvPage.live{gap:18px}.liteTV .tvQuestion h1,.liteTV h1{font-size:1.8rem}.liteTV .tvAnswer,.liteTV .long .tvAnswer{font-size:1.15rem;min-height:62px;padding:8px 14px}.liteTV .topics button{min-height:119px;padding:7px}.liteTV .topics svg{height:49px;width:66px}.liteTV .topics strong{font-size:1.2rem}.liteTV .topics small{font-size:.8rem}.liteTV .tvPage{gap:10px}.liteTV .medal{width:50px;height:50px;font-size:2rem}.liteTV .foodPic{font-size:60px}}\n.liteTV .tvQuestion h1{color:white!important}.liteTV .tvAnswer:hover span{color:inherit}.liteTV .foodPic{font-family:\"Segoe UI Emoji\",\"Apple Color Emoji\",sans-serif}.liteTV .tvQuestion{background:transparent;border:none;box-shadow:none}.liteTV .tvQuestion em{height:.2em}.spotlight-feature:not([hidden]){display:flex;gap:16px;flex-wrap:wrap;align-items:center;justify-content:space-between;color:#fff;background:linear-gradient(120deg,#22154f,#6235b2);padding:24px 5%;border-radius:24px;margin:20px 0}.spotlight-feature h2,.spotlight-feature p{color:#fff;margin:0}.spotlight-feature small{font-weight:800;color:#ffdb68}.spotlight-feature-play{font-weight:bold;color:#201446!important;background:#ffdc6e;border-radius:22px;padding:16px 26px;text-decoration:none}.spotlight-feature-play:hover{background:white}";document.head.append(css);
  const filters=document.getElementById("search-form");
  if(filters){
    const feature=el("aside",null,"spotlight-feature");
    feature.id="past-simple-feature";
    const copy=el("div");
    copy.append(el("small","NUEVO · INGLÉS"),el("h2","Chispas TV"),
      el("p","Pasado simple, comidas y bebidas o pronombres. Elige un tema y juega."));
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
  function worked(q) {
    const parts=q.options[q.answer].split(" / ");let i=0;
    return /_/.test(q.en)?q.en.replace(/_+/g,()=>parts[i++]||parts.at(-1)):q.options[q.answer];
  }
  const studioCast=[
    {name:"Maya",tag:"mint",skill:.93,pace:[.23,.45]},
    {name:"Leo",tag:"gold",skill:.84,pace:[.37,.66]},
    {name:"Luna",tag:"rose",skill:.82,pace:[.46,.73]}
  ];
function art(k){
 const svg=el("span");
 const leaf='<path fill="#60c67b" d="M50 28Q47 6 80 8Q76 28 50 28Z"/>';
 const cup='<path fill="#f7b35c" d="M71 42Q103 29 94 60Q91 72 69 72Z"/><path fill="#fff0ce" d="M14 36H77V67Q74 90 45 90Q16 89 14 65Z"/>';
 const ice='<path fill="#fff7e2" d="M16 34Q7 24 26 21Q17 13 37 13L45 4Q72 12 65 21Q83 28 73 34Z"/>';
 const art={
 past:'<circle fill="#ffc84e" cx="50" cy="50" r="43"/><circle cx="50" cy="50" r="34" fill="#fff9e9"/><path d="M50 27V51L67 62" fill="none" stroke-width="7"/><path d="M18 10L5 32L31 31" fill="#68efd9"/>',
 food:'<path d="M11 46Q19 31 33 42Q49 31 57 47Q64 68 45 86Q35 90 30 86Q16 90 10 69Z" fill="#ff634b"/><path d="M33 42L28 26M33 37Q34 21 51 23Q51 39 33 37" fill="#90df79"/><g transform="translate(44 1) scale(.6 .9)">'+cup+ice+'</g>',
 people:'<path d="M8 15H70Q79 15 79 25V50Q79 60 69 60H33L14 75V60Q3 60 3 49V24Q3 15 8 15" fill="#ffca58"/><path d="M46 43H89Q97 43 97 51V74Q97 81 88 81V94L72 81H46Q38 81 38 72V52Q38 43 46 43" fill="#ecfcff"/><path d="M18 32H53M50 61H82" stroke-width="7"/>',
 roll:'<path d="M10 49Q8 83 22 87Q50 97 80 86Q95 81 90 47" fill="#e3a15d"/><ellipse cx="50" cy="45" rx="41" ry="31" fill="#ffda90"/><path d="M49 45Q59 38 62 46Q62 60 43 57Q22 54 30 37T66 29Q85 40 73 55L68 73" stroke="#994c2e" stroke-width="7" fill="none"/><path d="M13 50Q16 44 21 55T36 58T53 60T72 64T88 49" fill="none" stroke="#fff" stroke-width="6"/>',
 cider:cup+'<ellipse cx="45" cy="36" rx="32" ry="8" fill="#f59026"/><path d="M54 33L69 7L76 10L63 36Z" fill="#ac552b"/><path d="M34 58Q36 51 45 55Q60 49 58 65Q55 76 45 72Q35 75 34 58Z" fill="#ff5345"/><path d="M45 55L43 48"/>',
 cocoa:cup+'<ellipse cx="45" cy="36" rx="32" ry="8" fill="#894022"/>'+ice+'<path fill="#8c4631" d="M33 58L53 53L57 72L37 77Z"/><path d="M43 56L47 74M35 67L55 62"/>',
 juice:'<path d="M56 32V9H82" fill="none" stroke="#419ebe" stroke-width="8"/><path d="M20 28H80V91H20Z" fill="#ffca56"/><path d="M26 28V17H48V28M70 28V91" fill="#ff9231"/><path d="M30 55Q33 43 45 50Q58 43 61 56Q63 78 45 76Q27 79 30 55Z" fill="#f44"/><path d="M45 50Q45 36 58 40Q56 49 45 50Z" fill="#66d386"/>',
 "🎃":'<path d="M45 34L47 10H57L56 34" fill="#638233"/><ellipse cx="50" cy="58" rx="45" ry="32" fill="#f58023"/><ellipse cx="50" cy="58" rx="31" ry="34" fill="#ffa319"/><ellipse cx="50" cy="58" rx="14" ry="34" fill="#ffbe28"/>',
 "🍗":'<path fill="#fff" d="M61 36L78 19Q76 6 88 10Q96 11 94 20Q101 31 87 31L73 45"/><ellipse cx="45" cy="61" rx="40" ry="26" fill="#aa4d20"/><path fill="#e48938" d="M27 56Q16 76 40 80Q61 81 62 60L79 43L67 32L48 49Q36 44 27 56"/><path d="M8 75Q52 96 93 74L82 90H19Z" fill="#98e6dc"/>',
 "🍎":'<path d="M49 30L43 10"/>'+leaf+'<path fill="#f23641" d="M50 31Q8 9 8 53Q13 98 50 87Q85 101 92 53Q94 8 50 31Z"/><path d="M21 49Q22 38 33 38" fill="none" stroke="#fff" stroke-width="6"/>'
 };
 if(art[k])svg.innerHTML='<svg aria-hidden="true" viewBox="0 0 100 100"><g stroke="#301c39" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">'+art[k]+'</g></svg>';else svg.textContent=k;
 return svg;
}
function studioHost(){const n=el("div");n.innerHTML='<svg class="hostStar" viewBox="0 0 220 210" aria-hidden="true"><defs><linearGradient id="starGold" x2=".7" y2="1"><stop stop-color="#fff4a1"/><stop offset=".55" stop-color="#ffd454"/><stop offset="1" stop-color="#ef922a"/></linearGradient></defs><path d="M110 12 Q116 10 121 23 L145 70 199 78 Q212 80 203 92 L165 130 174 184 Q176 197 164 191 L110 165 59 191 Q46 198 48 184 L56 130 17 92 Q7 81 22 78 L76 70 101 23 Q105 12 110 12Z" fill="url(#starGold)" stroke="#b97528" stroke-width="5"/><ellipse cx="85" cy="103" rx="8" ry="12" fill="#38224d"/><ellipse cx="135" cy="103" rx="8" ry="12" fill="#38224d"/><circle cx="83" cy="99" r="3" fill="white"/><circle cx="133" cy="99" r="3" fill="white"/><ellipse cx="70" cy="121" rx="11" ry="5" fill="#f59a88"/><ellipse cx="150" cy="121" rx="11" ry="5" fill="#f59a88"/><path class="mouthSmile" d="M98 123 Q110 137 122 123" fill="none" stroke="#532c45" stroke-width="5" stroke-linecap="round"/><ellipse class="mouthOpen" cx="110" cy="127" rx="10" ry="8" fill="#532c45" style="transform-origin:110px 127px"/><path d="M150 99 Q170 94 169 117 Q166 132 143 132" fill="none" stroke="#493278" stroke-width="6" stroke-linecap="round"/><rect x="136" y="127" width="14" height="9" rx="4" fill="#493278"/></svg>';return n;}
function studioDecor(){const d=el("div",null,"studioDecor");d.setAttribute("aria-hidden","true");d.append(el("i",null,"beam"),el("i",null,"beam"));const a=el("div",null,"audience");for(let i=0;i<20;i++){const p=el("i",null,"spectator");p.style.animationDelay=(i%5)*.12+"s";a.append(p);}d.append(a);return d;}

function mount(back,practice,initial){
    let theme=initial,questions=[],index=0,correct=0,rivals=[],state="",rewarded=false,cssFull=false,fullWanted=false,speaking=0;
    const audio=showAudio(),host=document.getElementById("game"),view=el("section",null,"spotlight liteTV"),frame=el("div",null,"tvFrame");
    view.lang="es";view.setAttribute("aria-label","Chispas TV");view.dataset.chispitaHost="off";
    view.append(frame);session=null;show("game");host.replaceChildren(view);
    const cue=name=>audio.effect(name),bed=name=>audio.setBed?.(name);
    let speechVersion=0;
    function narrate(...lines){
      const version=++speechVersion;speaking=0;view.classList.remove("spot-speaking");window.ChisVoice?.stop();
      (lines.filter(Boolean)).forEach((line,i)=>window.ChisVoice?.speak(line,{rate:.89,lang:"en-US",character:"chispita",queue:i>0,onstart:()=>{
        if(version!==speechVersion)return;
        speaking++;view.classList.add("spot-speaking");audio.duck(Math.min(10000,670+line.length*80));
      },onend:()=>{if(version===speechVersion && --speaking<=0){speaking=0;view.classList.remove("spot-speaking");}},onerror:()=>{if(version===speechVersion){speaking=0;view.classList.remove("spot-speaking");}}}));
    }
    function syncFullButton(){
     const b=frame.querySelector("[data-full-tv]");
     if(b)b.textContent=(cssFull||document.fullscreenElement===view)?"Salir de pantalla completa":"Pantalla completa";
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
    function keyboard(e){
     if(e.key==="Escape"&&cssFull){exitFull();return;}
     if(state==="live"&&!e.repeat&&!e.altKey&&!e.metaKey&&!e.ctrlKey){
       const i="abcd".indexOf(e.key.toLowerCase());
       if(i>=0)frame.querySelectorAll(".tvAnswer")[i]?.click();
     }
    }
    function stop(){speechVersion++;audio.stop();window.ChisVoice?.stop();}
    function onVisibility(){if(document.hidden)stop();else if(state!=="intro")audio.music();}
    function release(){
     stop();exitFull();document.removeEventListener("fullscreenchange",syncFullButton);document.removeEventListener("keydown",keyboard);document.removeEventListener("visibilitychange",onVisibility);
    }
    function leave(){observer.disconnect();release();show(back==="home"?"home":"catalog");}
    const observer=new MutationObserver(()=>{if(!view.isConnected||host.hidden){observer.disconnect();release();}});
    observer.observe(host,{childList:true,attributes:true,attributeFilter:["hidden"]});
    document.addEventListener("fullscreenchange",syncFullButton);
    document.addEventListener("keydown",keyboard);document.addEventListener("visibilitychange",onVisibility);
    function page(kind){
      state=kind;view.dataset.phase=kind;frame.replaceChildren(studioDecor());
      if(kind!=="live"){
        const nav=el("div",null,"tvTop"),full=control("",null,toggleFull);
        full.dataset.fullTv="";
        nav.append(control("← Actividades",null,leave),full);frame.append(nav);syncFullButton();
      }
      const area=el("div",null,"tvPage "+kind);frame.append(area);view.scrollTop=0;return area;
    }
    function focusTitle(){const h=frame.querySelector("h1");h.tabIndex=-1;h.focus({preventScroll:true});}
    function intro(){
      const area=page("intro"),choices=el("div",null,"topics");
      area.append(studioHost(),el("div","✦ CHISPAS TV · ON AIR ✦","mark"),el("h1","Elige tu concurso"),choices);
      for(const t of [theme,...themes.filter(x=>x!==theme)]){
        const b=control(null,null,()=>begin(t));b.append(art(t.art),el("strong",t.title),el("small",t.label+" · "+t.sets.length));choices.append(b);
      }
      focusTitle();
    }
    function welcome(){stop();const area=page("welcome");area.append(el("div","CHISPAS TV · EN DIRECTO","studioSign"),studioHost(),el("h1","¡Bienvenido al gran concurso!"),control("Entrar al estudio",null,()=>{audio.unlock();enterFull();bed("lobby");audio.music();cue("start");cue("applause");intro();narrate("Welcome to Chispas TV! I am Chispita, your host. Choose your challenge!");},"tvGo"));focusTitle();}
    function begin(t){
      theme=t;questions=deck(t);correct=index=0;rewarded=false;
      rivals=studioCast.map(p=>({...p,n:0}));
      audio.unlock();enterFull();audio.music();cue("start");ask();
    }
    function ask(){
      const area=page("live"),q=questions[index],head=el("div",null,"tvQuestion"),title=el("h1");
      title.lang="en";title.setAttribute("aria-label",q.en.replace(/_+/g,"blank"));
      q.en.split(/_+/).forEach((part,i)=>{if(i)title.append(el("em"));title.append(part);});
      if(q.art){const pic=art(q.art);pic.className="foodPic";pic.setAttribute("role","img");pic.setAttribute("aria-label",q.es);head.append(pic);}
      head.append(title);
      const list=el("div",null,"tvChoices"+(q.options.some(o=>o.length>16)?" long":""));list.lang="en";
      q.order.forEach((v,j)=>{
       const button=control(null,null,()=>{if(state==="live"&&questions[index]===q)review(v);},"tvAnswer");
       button.append(el("b","ABCD"[j]),el("span",q.options[v]));list.append(button);
      });
      area.append(head,list);focusTitle();bed("question");if(index)cue("next");
      narrate(q.en.replace(/_+/g," blank "),...q.order.map(i=>q.options[i]));
    }
    function review(v){
      const q=questions[index],right=v===q.answer,last=index===questions.length-1;
      if(right)correct++;
      rivals.forEach(p=>{if(Math.random()<p.skill)p.n++;});
      const area=page("review");
      bed("result");cue(right?"right":"lose");if(right)cue("applause");
      const line=el("p",worked(q),"tvSolution");line.lang="en";
      area.append(studioHost(),el("div",right?"✓":"×",right?"medal":"medal miss"),el("h1",right?"¡Muy bien!":"La respuesta era "+q.options[q.answer]),line,el("p",q.es,"example"));
      if(!right&&q.explainEs)area.append(el("p",q.explainEs,"example"));
      const next=control(last?"Ver ranking →":"Siguiente →",null,()=>{
       if(state!=="review")return;
       if(last)finish();else{index++;ask();}
      },"tvGo");
      area.append(next);focusTitle();narrate(right?"Correct!":"Not quite.",worked(q));
    }
    function finish(){
      const area=page("final"),win=correct===questions.length;
      if(win&&!rewarded)rewarded=finishRoom(activities[themes.indexOf(theme)],practice);
      const scores=[{name:"Tú",n:correct,me:true},...rivals].sort((a,b)=>b.n-a.n||Number(!!b.me)-Number(!!a.me));
      const list=el("ol",null,"rank");
      scores.forEach((p,i)=>{const li=el("li",null,p.me?"me":"");li.append(el("b",(scores.findIndex(x=>x.n===p.n)+1)+" · "+p.name),el("span",p.n+" / "+questions.length));list.append(li);});
      area.append(studioHost(),el("div",rewarded?"✦ +10 Chispitas":"✦ CHISPAS TV","mark"),el("h1",win?"¡Ronda perfecta!":correct+" de "+questions.length+" aciertos"),el("p","Ranking final · Rivales virtuales","example"),list,control("Volver a jugar",null,()=>begin(theme),"tvGo"),control("Elegir otro tema",null,intro));
      focusTitle();cue(win?"win":"finish");narrate(win?"Perfect score!":"Round complete.");
    }
    welcome();
  }
  const linked=activities.find(a=>new URLSearchParams(location.search).get("actividad")==="activity-"+a.id);
  if(linked){
    const notice=document.getElementById("shared-activity-notice");if(notice)notice.hidden=true;
    const launch=()=>{if(new URLSearchParams(location.search).get("actividad")==="activity-"+linked.id&&!document.querySelector(".liteTV"))play(linked,"catalog",!!prefs.simple);};
    if(typeof account!=="undefined"&&account.checking){
      const start=Date.now(),timer=setInterval(()=>{if(!account.checking||Date.now()-start>2500){clearInterval(timer);launch();}},100);
    }else launch();
  }
})();
if(typeof document!=="undefined"){const style=document.createElement('style');style.textContent=".liteTV .studioDecor{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:-1}.liteTV .beam{position:absolute;top:-10%;width:32%;height:95%;background:linear-gradient(#c9aaff55,transparent);clip-path:polygon(47% 0,53% 0,100% 100%,0 100%);transform-origin:50% 0;animation:tvSweep 7s ease-in-out infinite alternate}.liteTV .beam:nth-child(2){right:0;animation-delay:-3s;background:linear-gradient(#65dfff66,transparent)}@keyframes tvSweep{from{transform:rotate(-22deg)}to{transform:rotate(22deg)}}.liteTV .audience{position:absolute;bottom:0;left:0;right:0;display:flex;justify-content:space-around;align-items:end;height:65px;opacity:.55}.liteTV .spectator{width:5%;height:34px;background:#0a0826;border-radius:50% 50% 0 0;position:relative}.liteTV .spectator:before{content:'';position:absolute;width:24px;height:24px;left:calc(50% - 12px);top:-19px;border-radius:50%;background:#0a0826}.liteTV[data-phase=review] .spectator,.liteTV[data-phase=final] .spectator{animation:tvBounce .65s alternate infinite}.liteTV .hostStar{width:clamp(85px,15vh,155px);height:auto;filter:drop-shadow(0 8px 18px #ffc94c55);animation:tvFloat 2s ease-in-out infinite}.liteTV .hostStar .mouthOpen{opacity:0}.liteTV.spot-speaking .hostStar .mouthOpen{opacity:1;animation:tvTalk .22s infinite alternate}.liteTV.spot-speaking .hostStar .mouthSmile{opacity:0}@keyframes tvTalk{to{transform:scaleY(.4)}}@keyframes tvFloat{50%{transform:translateY(-9px) rotate(3deg)}}@keyframes tvBounce{to{transform:translateY(-9px)}}.liteTV .tvPage.intro{gap:14px}.liteTV .tvPage.intro .topics button{min-height:160px}.liteTV .tvPage.intro .topics svg{height:78px}.liteTV .tvPage.live{position:relative}.liteTV .tvAnswer{transition:transform .2s,background .2s}.liteTV .tvAnswer:hover{transform:translateY(-3px)}.liteTV .tvPage.review,.liteTV .tvPage.final{padding-bottom:70px}.liteTV .tvPage.review .hostStar{width:85px}.liteTV .tvPage.welcome{gap:20px}.liteTV .tvPage.welcome .hostStar{width:clamp(150px,30vh,290px)}.liteTV .studioSign{color:#ffdc6e;letter-spacing:.2em;font-weight:800}.liteTV .tvFrame{isolation:isolate}@media(prefers-reduced-motion:reduce){.liteTV *{animation:none!important}}";document.head.append(style);}
