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
    return {view,choose,use,advance};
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
  css.rel="stylesheet";css.href=new URL("past-simple-spotlight.css?v=1",path);
  document.head.append(css);
  if(!window.ChispasNarrator){
    const voice=document.createElement("script");
    voice.src=new URL("../arcade/narrator.js?v=1",path);
    document.head.append(voice);
  }
  const filters=document.getElementById("search-form");
  if(filters){
    const feature=el("aside",null,"spotlight-feature");
    feature.id="past-simple-feature";
    const copy=el("div");
    copy.append(el("small","NUEVO · INGLÉS"),el("h2","Past Simple Spotlight"),
      el("p","Concurso de 10 preguntas con escalera de puntos y dos comodines."));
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
  function mount(back,practice) {
    let run=setup(),phase="intro",rewarded=false;
    const host=document.getElementById("game");
    const view=el("section",null,"spotlight");
    view.lang="en";
    view.setAttribute("aria-label","Past Simple Spotlight");
    const frame=el("div",null,"spotlight-shell");
    view.append(frame);
    session=null;
    show("game");
    host.replaceChildren(view);
    function reset(){run=setup();phase="play";rewarded=false;draw();}
    function leave(){
      try{window.speechSynthesis?.cancel();}catch{}
      show(back==="home"?"home":"catalog");
    }
    function draw(){
      if(!view.isConnected)return;
      const s=run.view();
      frame.replaceChildren();
      const toolbar=el("header",null,"spotlight-bar");
      toolbar.append(control("← Activities","Actividades",leave,"spotlight-quiet"),
        duo("p","CHISPAS  /  ENGLISH LAB","Concurso de inglés","spotlight-kicker"),
        duo("span",showPoints(s.correct?levels[s.correct-1]:0)+" points","Puntos de la partida","spotlight-score"));
      frame.append(toolbar);
      const layout=el("div",null,"spotlight-layout");
      const stage=el("section",null,"spotlight-stage");
      layout.append(stage);
      const ladder=el("aside",null,"spotlight-ladder");
      ladder.append(duo("h2","Prize ladder","Escalera de puntos"));
      const list=el("ol");
      for(let i=levels.length-1;i>=0;i--){
        const line=el("li",null,"spotlight-rung");
        if(s.correct>i)line.dataset.state="done";
        if(phase==="play"&&!s.ended&&s.index===i)line.dataset.state="current";
        if([2,6].includes(i)){line.dataset.checkpoint="";line.title="Checkpoint / Punto seguro";}
        line.append(el("small",String(i+1).padStart(2,"0")),el("b",showPoints(levels[i])),el("span",[2,6].includes(i)?"◆":s.correct>i?"✓":""));
        if(phase==="play"&&!s.ended&&s.index===i)line.setAttribute("aria-current","step");
        list.append(line);
      }
      ladder.append(list,duo("p","◆ Checkpoint: keep these points if you miss.","◆ Punto seguro: conservas estos puntos si fallas.","spotlight-legend"));
      layout.append(ladder);frame.append(layout);
      if(phase==="intro"){
        stage.append(el("p","✦  THE QUIZ STAGE","spotlight-overline"),
          el("h1","Past Simple Spotlight","spotlight-title"),
          duo("p","Ten questions. Two lifelines. One climb to the top.","Diez preguntas, dos comodines y una escalera hasta la cima.","spotlight-lead"));
        const legend=el("div",null,"spotlight-intro-notes");
        legend.append(duo("span","50:50 · remove two choices","50:50 · elimina dos opciones"),
          duo("span","Clue · get a grammar tip","Pista · recibe una ayuda gramatical"),
          duo("span","No countdown · play at your pace","Sin cronómetro · juega a tu ritmo"));
        stage.append(legend,control("Start the quiz","Empezar",reset,"spotlight-primary"));
      }else if(s.ended){
        const won=s.correct===levels.length;
        const safe=s.check?levels[s.check-1]:0;
        stage.append(el("p",won?"✦  TOP OF THE LADDER":"◆  CHECKPOINT","spotlight-overline"),
          duo("h1",won?"Champion of the Past!":"Good round!",won?"¡Campeón del pasado!":"¡Buena ronda!","spotlight-title"),
          duo("p",showPoints(won?levels.at(-1):safe)+" points banked",showPoints(won?levels.at(-1):safe)+" puntos asegurados","spotlight-lead"),
          duo("p",s.correct+" of 10 correct",s.correct+" de 10 correctas"));
        if(won&&rewarded)stage.append(duo("p","✦ +10 Chispitas added to your balance.","✦ +10 Chispitas en tu saldo.","spotlight-earned"));
        stage.append(control("Play again","Volver a jugar",reset,"spotlight-primary"));
      }else{
        stage.append(el("p","QUESTION "+(s.index+1)+" / 10","spotlight-overline"));
        const title=el("h1",s.q.en,"spotlight-question");
        stage.append(title,el("p",s.q.es,"spotlight-translation"));
        stage.lastElementChild.lang="es";
        const assists=el("div",null,"spotlight-assists");
        const fifty=control("◐ 50:50","Quitar dos",()=>{if(run.use("fifty"))draw();},"spotlight-quiet");
        const clue=control("✧ Clue","Pista",()=>{if(run.use("clue"))draw();},"spotlight-quiet");
        const hear=control("♪ Listen","Escuchar",()=>{
          try{
            const message=s.q.en.replace(/_+/g," blank ");
            const utterance=window.ChispasNarrator?.utterance(message);
            if(!utterance)throw new Error("No narration");
            speechSynthesis.cancel();speechSynthesis.speak(utterance);
          }catch{const n=duo("p","Narration is unavailable. You can read the question.","La voz no está disponible. Puedes leer la pregunta.");n.setAttribute("role","status");assists.after(n);}
        },"spotlight-quiet");
        fifty.disabled=!s.fifty||!!s.result;clue.disabled=!s.clue||!!s.result;
        assists.append(fifty,clue,hear);stage.append(assists);
        if(s.showClue)stage.append(duo("p",s.q.hint,s.q.hintEs,"spotlight-hint"));
        const answers=el("div",null,"spotlight-answers");
        s.order.forEach((i,idx)=>{
          if(s.hidden.includes(i))return;
          const answer=control(s.q.options[i],null,()=>{if(run.choose(i))draw();},"spotlight-answer");
          answer.prepend(el("b","ABCD"[idx],"spotlight-letter"));
          answer.disabled=!!s.result;
          if(s.result&&i===s.q.answer)answer.dataset.result="correct";
          else if(s.result&&i===s.result.i)answer.dataset.result="wrong";
          answers.append(answer);
        });
        stage.append(answers);
        if(s.result){
          const result=duo("p",(s.result.right?"Correct. ":"Not quite. ")+s.q.explain,
            (s.result.right?"¡Correcto! ":"Casi. ")+s.q.explainEs,"spotlight-feedback");
          result.setAttribute("role","status");
          result.dataset.result=s.result.right?"correct":"wrong";
          stage.append(result);
          const next=control(s.result.right&&s.correct<10?"Next question":"See results",
            s.result.right&&s.correct<10?"Siguiente pregunta":"Ver resultado",()=>{
              if(!run.advance())return;
              if(run.view().ended&&run.view().correct===10&&!rewarded)rewarded=finishRoom(activity,practice);
              draw();
            },"spotlight-primary");
          stage.append(next);
          requestAnimationFrame(()=>{if(next.isConnected)next.focus({preventScroll:true});});
        }
      }
      const focus=stage.querySelector("h1");
      if(focus&&!s.result){focus.tabIndex=-1;focus.focus({preventScroll:true});}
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
