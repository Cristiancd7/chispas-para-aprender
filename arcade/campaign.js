(() => {
  "use strict";

  const root = document.querySelector("#campaign");
  const id = new URLSearchParams(location.search).get("juego");
  const {games,lexicon} = window.ChispasCampaigns;
  const game = games[id];
  if (!Object.hasOwn(games,id)) {
    root.querySelector("h1").textContent = "Elige una aventura en el Arcade";
    return;
  }
  const captions = window.ChispasCaptions;
  const narration = captions.stories[id];

  const controls = document.querySelector("[data-arcade-controls]");
  document.body.dataset.arcadeTheme = game.theme;
  document.title = game.title+" · Arcade Chispas";
  const storageKey = "chis-arcade-campaign-v1:"+id;
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch {}
  const total = game.chapters.length;
  const completed = Number.isInteger(saved?.chapter) ? Math.min(total,Math.max(0,saved.chapter)) : 0;
  const storedTask = completed < total && Number.isInteger(saved?.task) &&
    saved.task >= 0 && saved.task < game.chapters[completed].tasks.length ? saved.task : 0;
  let progress = {chapter:completed, task:storedTask};
  let chapterIndex = 0;
  let taskIndex = 0;
  let renderToken = 0;
  let playingPattern = false;
  let turn;
  let audioContext;

  const sessionSound = name => window.ChisArcade?.effect(name);
  function node(tag, text, className) {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (className) element.className = className;
    return element;
  }
  function button(text, action, style="") {
    const element = node("button",text,style);
    element.type = "button";
    element.addEventListener("click",action);
    return element;
  }
  function shuffle(values) {
    const copy = [...values];
    for (let i=copy.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [copy[i],copy[j]]=[copy[j],copy[i]];
    }
    return copy;
  }
  function stopSpeech() {
    if (game.english) window.speechSynthesis?.cancel();
  }
  function speak(text, fallback) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      fallback();
      return;
    }
    stopSpeech();
    const voice = new SpeechSynthesisUtterance(text);
    const token = renderToken;
    voice.lang = "en-US";
    voice.rate = .8;
    voice.addEventListener("error",event=>{
      if (token === renderToken && !["canceled","interrupted"].includes(event.error)) fallback();
    });
    window.ChisArcade?.duck(Math.min(9000,600+text.length*125));
    window.speechSynthesis.speak(voice);
  }
  function bilingual(english, spanish, voice=true) {
    const block = node("div",undefined,"campaign-narration");
    const line = node("p",english,"campaign-english");
    const subtitle = node("p",spanish,"campaign-subtitle");
    line.lang = "en";
    subtitle.lang = "es";
    block.append(line,subtitle);
    if (voice) {
      const player = node("div",undefined,"campaign-narration-controls");
      const status = node("span","");
      status.setAttribute("role","status");
      player.append(button("Escuchar en inglés",()=>{
        status.textContent="";
        speak(english,()=>{status.textContent="La voz en inglés no está disponible en este navegador.";});
      }),status);
      block.append(player);
    }
    return block;
  }
  function storyLine(english, spanish) {
    return english ? bilingual(english,spanish) : node("p",spanish,"campaign-lead");
  }
  function screen(focus=true) {
    renderToken++;
    playingPattern=false;
    stopSpeech();
    root.replaceChildren();
    const hero = node("header",undefined,"campaign-intro");
    const kicker = node("p","Arcade Chispas","campaign-kicker");
    const title = node("h1",game.title);
    if (game.english) title.lang="en";
    title.tabIndex=-1;
    hero.append(kicker,title);
    root.append(hero);
    if (focus) title.focus();
    return hero;
  }
  function map(focus) {
    const hero = screen(focus);
    hero.append(storyLine(narration?.intro,game.intro));
    const actions = node("div",undefined,"campaign-actions");
    const done = progress.chapter===total;
    const startText = done ? "Volver a jugar" : progress.chapter || progress.task ? "Continuar aventura" : "Empezar aventura";
    actions.append(button(startText,()=>brief(done?0:progress.chapter), "primary"));
    if (id !== "word-puzzle-expedition" && id !== "radio-rescue") {
      const quick = node("a","Modo rápido");
      quick.href="games/"+id+".html?modo=rapido";
      actions.append(quick);
    }
    hero.append(actions);
    const overview = node("section",undefined,"campaign-panel");
    overview.append(node("h2","Mapa de capítulos"),node("p",progress.chapter+" de "+total+" capítulos completados."));
    const list = node("ol",undefined,"campaign-map");
    game.chapters.forEach((chapter,index)=>{
      const item = node("li");
      const open = button(chapter.name,()=>brief(index),"chapter");
      if (id === "story-steps") open.lang = "en";
      open.disabled = index > progress.chapter;
      const detail = index < progress.chapter ? "Completado" : index > progress.chapter ? "Bloqueado" :
        progress.task ? "En curso" : chapter.tasks.length+" retos";
      item.append(open,node("small",detail));
      list.append(item);
    });
    overview.append(list);
    root.append(overview);
    if (done) overview.append(storyLine(narration?.finale,game.finale));
  }
  function brief(index) {
    chapterIndex=index;
    taskIndex=index===progress.chapter?progress.task:0;
    screen();
    const chapter = game.chapters[index];
    const english = narration?.chapters[index];
    const panel = node("section",undefined,"campaign-panel");
    panel.append(node("p","Capítulo "+(index+1)+" de "+total,"campaign-kicker"));
    const title = node("h2",english?.title ?? chapter.name);
    if (english) title.lang="en";
    panel.append(title,storyLine(english?.story,chapter.story));
    const actions=node("div",undefined,"campaign-actions");
    actions.append(button(taskIndex ? "Retomar reto "+(taskIndex+1) : "Jugar capítulo",()=>challenge(),"primary"),
      button("Volver al mapa",()=>map(true)));
    panel.append(actions);
    root.append(panel);
  }
  function remember() {
    const chapter = game.chapters[chapterIndex];
    if (chapterIndex!==progress.chapter || taskIndex!==progress.task) return;
    progress = taskIndex+1===chapter.tasks.length ? {chapter:chapterIndex+1,task:0} :
      {chapter:chapterIndex,task:taskIndex+1};
    try {localStorage.setItem(storageKey,JSON.stringify(progress));} catch {}
  }
  function finish(feedback) {
    if (turn.solved) return;
    turn.solved=true;
    remember();
    sessionSound("correct");
    turn.status.textContent=feedback;
    turn.status.dataset.result="success";
    turn.panel.querySelectorAll("button[data-play]").forEach(control=>control.disabled=true);
    const last = taskIndex+1===game.chapters[chapterIndex].tasks.length;
    const next = button(last?"Cerrar capítulo":"Siguiente reto",()=>{
      if (last) summary(); else {taskIndex++;challenge();}
    },"primary");
    turn.actions.append(next);
    next.focus();
  }
  function incorrect(text) {
    sessionSound("wrong");
    turn.status.textContent=text;
    turn.status.dataset.result="retry";
  }
  function summary() {
    screen();
    const chapter=game.chapters[chapterIndex];
    const final=chapterIndex+1===total;
    const panel=node("section",undefined,"campaign-panel");
    panel.append(node("h2",final?"Aventura completada":"Capítulo completado"),
      storyLine(narration?.chapters[chapterIndex].ending,chapter.ending));
    if (final) panel.append(storyLine(narration?.finale,game.finale));
    const actions=node("div",undefined,"campaign-actions");
    if (!final) actions.append(button("Siguiente capítulo",()=>brief(chapterIndex+1),"primary"));
    actions.append(button("Ver mapa",()=>map(true),final?"primary":""));
    panel.append(actions);
    root.append(panel);
    sessionSound("win");
  }
  function playButton(text, action, style) {
    const element=button(text,action,style);
    element.dataset.play="";
    return element;
  }
  function hint(task) {
    if (!task.hint) return;
    const help=node("details",undefined,"campaign-hint");
    help.append(node("summary","Ver una pista"),node("p",task.hint));
    turn.panel.insertBefore(help,turn.status);
  }
  function ordering(task) {
    const letters=game.type==="letters", scenes=game.type==="sequence";
    const tiles=shuffle([...task.answer,...task.extras]);
    const translations=scenes ? new Map([...task.answer,...task.extras].map(
      (text,index)=>[text,captions.steps[chapterIndex][taskIndex][index]]
    )) : null;
    const picked=[];
    const tray=node("ol",undefined,"campaign-tray");
    tray.setAttribute("aria-label",letters?"Letras colocadas":"Tu orden");
    const pool=node("div",undefined,"campaign-pool");
    pool.dataset.layout=scenes?"scenes":"tiles";
    const check=playButton("Comprobar",()=>{
      if (picked.every((index,i)=>tiles[index]===task.answer[i])) {
        const answer=letters?task.answer.join(""):task.answer.join(" ");
        finish(scenes?"La historia ya sigue el orden correcto.":"Correcto. "+answer);
        if (game.type==="order") {
          turn.panel.insertBefore(bilingual(answer,task.clue,false),turn.actions);
        }
        const listen=button("Escuchar en inglés",()=>speak(letters?answer.toLowerCase():answer,()=>{
          turn.status.textContent="El audio no está disponible. Puedes leer la solución. "+answer;
        }));
        turn.actions.prepend(listen);
      } else {
        incorrect(letters?"Todavía no forma la palabra. Puedes quitar piezas o consultar la pista.":
          scenes?"Revisa qué escena depende de que ocurra otra primero.":"Revisa el sujeto, el verbo y las palabras que cambian el sentido.");
      }
    },"primary");
    const reset=playButton("Quitar todas",()=>{picked.length=0;refresh();pool.firstElementChild?.focus();});
    const pieces=tiles.map((label,index)=>{
      const tile=playButton(label,()=>{
        if (picked.length>=task.answer.length) return;
        picked.push(index);
        refresh();
        const next=pieces.slice(index+1).find(element=>!element.disabled)||pieces.find(element=>!element.disabled);
        (check.disabled?next:check)?.focus();
      });
      tile.lang="en";
      if (translations) {
        const subtitle=node("span",translations.get(label),"campaign-tile-subtitle");
        subtitle.lang="es";
        subtitle.hidden=true;
        tile.append(subtitle);
      }
      return tile;
    });
    function refresh() {
      tray.replaceChildren();
      for (let i=0;i<task.answer.length;i++) {
        const item=node("li");
        if (i<picked.length) {
          const piece=playButton(tiles[picked[i]],()=>{
            const [index]=picked.splice(i,1);
            refresh();
            pieces[index].focus();
          });
          piece.lang="en";
          piece.setAttribute("aria-label","Quitar "+tiles[picked[i]]);
          item.append(piece);
        } else item.append(node("span",String(i+1),"campaign-empty"));
        tray.append(item);
      }
      pieces.forEach((element,index)=>element.disabled=picked.includes(index)||picked.length>=task.answer.length);
      check.disabled=picked.length!==task.answer.length;
      reset.disabled=!picked.length;
    }
    pool.append(...pieces);
    turn.panel.insertBefore(tray,turn.status);
    if (translations) {
      const toggle=button("Subtítulos en español",()=>{
        const showing=toggle.getAttribute("aria-pressed")!=="true";
        toggle.setAttribute("aria-pressed",String(showing));
        pieces.forEach(piece=>{piece.firstElementChild.hidden=!showing;});
      });
      toggle.setAttribute("aria-pressed","false");
      turn.panel.insertBefore(toggle,turn.status);
    }
    turn.panel.insertBefore(pool,turn.status);
    turn.actions.append(check,reset);
    hint(task);
    refresh();
  }
  function choices(task) {
    const pool=node("div",undefined,"campaign-pool");
    if (task.audio) {
      const transcript=node("details",undefined,"campaign-hint");
      const wording=node("p",task.audio);
      wording.lang="en";
      transcript.append(node("summary","Leer el mensaje en inglés"),wording);
      const subtitles=node("details",undefined,"campaign-hint");
      const spanish=node("p",captions.radio[chapterIndex][taskIndex],"campaign-subtitle");
      spanish.lang="es";
      subtitles.append(node("summary","Ver subtítulos en español"),spanish);
      const listen=playButton("Escuchar mensaje",()=>speak(task.audio,()=>{
        transcript.open=true;
        turn.status.textContent="El audio no está disponible. Puedes leer el mensaje.";
      }),"primary");
      turn.panel.insertBefore(listen,turn.status);
      turn.panel.insertBefore(transcript,turn.status);
      turn.panel.insertBefore(subtitles,turn.status);
    }
    for (const option of shuffle(task.options)) {
      pool.append(playButton(option,()=>{
        if (option===task.answer) {
          stopSpeech();
          finish("¡Correcto! "+task.hint);
        } else incorrect("Esa opción cambia un detalle. Revisa el mensaje o prueba con la pista.");
      }));
    }
    turn.panel.insertBefore(pool,turn.status);
    hint(task);
  }
  function matching(task) {
    const deck=shuffle(task.pairs.flatMap(key=>[{key,face:"image"},{key,face:task.mode==="same"?"image":task.mode}]));
    const board=node("div",undefined,"campaign-memory");
    const count=node("p","0 de "+task.pairs.length+" parejas");
    const cards=[];
    let first=-1;
    let locked=false;
    let matched=0;
    const token=renderToken;
    function flip(index) {
      const card=cards[index];
      if (locked || card.dataset.face==="up") return;
      const item=deck[index];
      const [icon,word,clue]=lexicon[item.key];
      const label=item.face==="image"?word:item.face==="word"?word:clue;
      card.textContent=item.face==="image"?icon:label;
      card.setAttribute("aria-label",item.face==="image"?"Dibujo de "+word:label);
      card.dataset.face="up";
      if (first<0) {first=index;return;}
      if (item.key===deck[first].key) {
        for (const match of [cards[first],card]) {
          match.disabled=true;
          match.classList.add("matched");
        }
        first=-1;
        count.textContent=++matched+" de "+task.pairs.length+" parejas";
        if (matched===task.pairs.length) finish("Encontraste todas las parejas.");
        else {
          sessionSound("flip");
          cards.find(next=>!next.disabled)?.focus();
        }
        return;
      }
      locked=true;
      turn.status.textContent="Son diferentes. Recuerda en qué lugar estaba cada carta.";
      window.setTimeout(()=>{
        if (token!==renderToken) return;
        for (const i of [first,index]) {
          cards[i].dataset.face="down";
          cards[i].textContent=String(i+1);
          cards[i].setAttribute("aria-label","Carta "+(i+1)+" boca abajo");
        }
        first=-1;
        locked=false;
      },1100);
    }
    deck.forEach((_,i)=>{
      const card=playButton(String(i+1),()=>flip(i));
      card.setAttribute("aria-label","Carta "+(i+1)+" boca abajo");
      card.dataset.face="down";
      cards.push(card);
    });
    board.append(...cards);
    turn.panel.insertBefore(count,turn.status);
    turn.panel.insertBefore(board,turn.status);
  }
  const lights = ["Hoja","Flor","Estrella","Gota"];
  const rules = {
    same:"Repite los destellos en el mismo orden.",
    reverse:"Repite los destellos del último al primero.",
    "drop-first":"Salta el primer destello y repite el resto en orden.",
    "reverse-drop-last":"Ignora el último destello. Repite los demás del último al primero."
  };
  function tone(index) {
    if (controls.querySelector('[data-arcade-control="effects"]')?.getAttribute("aria-pressed")!=="true") return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      audioContext ||= new Audio();
      if (audioContext.state==="suspended") void audioContext.resume().catch(()=>{});
      const oscillator = audioContext.createOscillator();
      const volume = audioContext.createGain();
      const now=audioContext.currentTime;
      oscillator.frequency.value=[330,440,550,660][index];
      volume.gain.setValueAtTime(.09,now);
      volume.gain.exponentialRampToValueAtTime(.001,now+.19);
      oscillator.connect(volume).connect(audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now+.2);
    } catch {}
  }
  function patterns(task) {
    const input=node("div",undefined,"campaign-pads");
    const pattern=[...shuffle([0,1,2,3]).slice(0,Math.min(4,task.length))];
    while (pattern.length<task.length) pattern.push(Math.floor(Math.random()*lights.length));
    let expected=[...pattern];
    if (task.rule==="drop-first") expected.shift();
    if (task.rule==="reverse-drop-last") expected.pop();
    if (task.rule.startsWith("reverse")) expected.reverse();
    let cursor=0;
    const pads=lights.map((name,index)=>{
      const pad=playButton(name,()=>{
        if (playingPattern) return;
        tone(index);
        if (expected[cursor]!==index) {
          incorrect("La señal no coincide. Escúchala de nuevo y aplica la regla.");
          pads.forEach(element=>element.disabled=true);
          replay.focus();
        } else if (++cursor===expected.length) finish("Señal recibida. Encendiste esta parte de la baliza.");
        else turn.status.textContent=cursor+" de "+expected.length+" pulsos correctos.";
      });
      pad.dataset.light=String(index);
      pad.disabled=true;
      return pad;
    });
    const wait = ms=>new Promise(resolve=>window.setTimeout(resolve,ms));
    const replay=playButton("Mostrar señal",async()=>{
      const token=renderToken;
      playingPattern=true;
      cursor=0;
      replay.disabled=true;
      pads.forEach(pad=>pad.disabled=true);
      turn.status.dataset.result="";
      for (const index of pattern) {
        if (token!==renderToken) return;
        pads[index].classList.add("lit");
        turn.status.textContent=lights[index];
        tone(index);
        await wait(task.speed*.63);
        pads[index].classList.remove("lit");
        await wait(task.speed*.37);
      }
      if (token!==renderToken) return;
      playingPattern=false;
      replay.disabled=false;
      replay.textContent="Repetir señal";
      pads.forEach(pad=>pad.disabled=false);
      turn.status.textContent="Tu turno. Introduce "+expected.length+" pulsos.";
      pads[0].focus();
    },"primary");
    turn.panel.insertBefore(replay,turn.status);
    input.append(...pads);
    turn.panel.insertBefore(input,turn.status);
  }
  function challenge() {
    const chapter = game.chapters[chapterIndex];
    const task = chapter.tasks[taskIndex];
    const header=screen();
    header.append(node("p","Capítulo "+(chapterIndex+1)+" de "+total+" · Reto "+(taskIndex+1)+" de "+chapter.tasks.length,"campaign-counter"));
    const panel=node("section",undefined,"campaign-panel");
    const englishPrompt={order:"Build the sentence in English.",listen:"Listen to the message and choose what you would do."}[game.type];
    const prompt=node("h2",englishPrompt || task.clue || (game.type==="memory"?
      {same:"Encuentra los dibujos iguales.",word:"Une cada dibujo con su palabra.",clue:"Une cada dibujo con su descripción."}[task.mode]:
      rules[task.rule]));
    if (englishPrompt || ["letters","sequence"].includes(game.type)) prompt.lang="en";
    const instruction={order:"Arma la frase en inglés. Algunas piezas sobran.",letters:"Completa la palabra en inglés. Algunas letras sobran.",
      sequence:"Ordena las escenas que pertenecen a la historia. Puede haber escenas extra.",
      memory:"Abre dos cartas por turno y recuerda su posición.",rhythm:"Mira la señal y responde usando la regla de esta ronda."}[game.type];
    const status=node("p","","campaign-status");
    status.setAttribute("role","status");
    const actions=node("div",undefined,"campaign-actions");
    panel.append(prompt);
    const subtitle=game.type==="letters" ? captions.wordClues[chapterIndex][taskIndex] :
      game.type==="sequence" ? captions.scenePrompts[chapterIndex][taskIndex] :
      game.type==="listen" ? task.clue : "";
    if (subtitle) panel.append(node("p",subtitle,"campaign-subtitle"));
    if (game.type==="order") panel.append(node("p",task.clue,"campaign-subtitle campaign-target"));
    if (instruction) panel.append(node("p",instruction,"campaign-instruction"));
    panel.append(status,actions);
    root.append(panel);
    turn={panel,status,actions,solved:false};
    if (["order","letters","sequence"].includes(game.type)) ordering(task);
    if (["choice","listen"].includes(game.type)) choices(task);
    if (game.type==="memory") matching(task);
    if (game.type==="rhythm") patterns(task);
    const back=button("Mapa de capítulos",()=>map(true));
    back.className="campaign-back";
    root.append(back);
  }
  window.addEventListener("pagehide",()=>{renderToken++;stopSpeech();});
  window.addEventListener("pageshow",event=>{if (event.persisted) map(false);});
  map(false);
})();
