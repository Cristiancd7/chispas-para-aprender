(() => {
  "use strict";

  const root = document.querySelector("#campaign");
  const params = new URLSearchParams(location.search);
  const requested = params.get("juego");
  const id = requested==="word-puzzle-expedition" && params.get("modo")!=="letras" ? "picture-puzzle" : requested;
  const {games,lexicon} = window.ChispasCampaigns;
  const game = games[id];
  if (!Object.hasOwn(games,id)) {
    root.querySelector("h1").textContent = "Elige una aventura en el Arcade";
    return;
  }
  const captions = window.ChispasCaptions;
  const locale = window.ChispasEnglish;
  const tr = locale?.translate ?? (text=>text);
  const narration = locale?.stories[id] ?? captions.stories[id];
  if (locale) {
    document.documentElement.lang="en";
    document.body.classList.add("bilingual-arcade");
    document.body.dataset.rewardGame=id;
    const ledgerBar=document.querySelector("[data-arcade-ledger]");
    if(ledgerBar)ledgerBar.hidden=false;
    const exit = document.querySelector(".campaign-nav > a");
    exit.textContent="Arcade";
    exit.href="./#game-"+id;
    exit.setAttribute("aria-label","Back to Arcade · Volver al Arcade");
  }
  function spanish(host,text) {
    const caption=document.createElement("span");
    caption.className="arcade-es-note";
    caption.lang="es";
    caption.textContent=text;
    host.append(caption);
  }
  function feedbackLine(host,text,english=tr(text)) {
    host.textContent=english;
    if (locale && english!==text) spanish(host,text);
  }

  const controls = document.querySelector("[data-arcade-controls]");
  const world=id==="verb-express" ? null : window.PlayWorld.install({id,game,root,node,button,controls});
  document.body.dataset.arcadeTheme = game.theme;
  document.title = tr(game.title)+" · Chispas Arcade";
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
    if (text !== undefined) {
      const original=className?.includes("subtitle") || className==="campaign-english";
      element.textContent=original ? text : tr(text);
      if (locale && !original && element.textContent!==text && ["summary","button"].includes(tag))
        spanish(element,text);
    }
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
    if (world) return world.stop();
    if (game.english) window.speechSynthesis?.cancel();
  }
  function speak(text, fallback) {
    if (world) return world.announce(text,"en-US",true,fallback);
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      fallback();
      return;
    }
    stopSpeech();
    const voice = window.ChispasNarrator.utterance(text);
    if(!voice){fallback();return;}
    const token = renderToken;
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
        speak(english,()=>{status.textContent=locale?"English narration is unavailable in this browser.":"La voz en inglés no está disponible en este navegador.";});
      }),status);
      block.append(player);
    }
    return block;
  }
  function storyLine(english, spanish) {
    return english ? bilingual(english,spanish) : node("p",spanish,"campaign-lead");
  }
  function screen(focus=true,view="brief") {
    root.dataset.screen=view;
    renderToken++;
    playingPattern=false;
    stopSpeech();
    root.replaceChildren();
    if (focus) window.scrollTo({top:0,behavior:"instant"});
    const hero = node("header",undefined,"campaign-intro");
    const kicker = node("p","Arcade Chispas","campaign-kicker");
    const title = node("h1",game.title);
    if (game.english || locale) title.lang="en";
    title.tabIndex=-1;
    hero.append(kicker,title);
    root.append(hero);
    if (focus) title.focus({preventScroll:true});
    return hero;
  }
  function map(focus) {
    const hero = screen(focus,"map");
    if(!world){
      const art=document.querySelector("#pip-art");
      if(art)hero.append(art.content.cloneNode(true));
    }
    hero.append(storyLine(narration?.intro,game.intro));
    const actions = node("div",undefined,"campaign-actions");
    const done = progress.chapter===total;
    const partial=game.type==="jigsaw"&&!done&&window.ChispasJigsaw.count(game.chapters[progress.chapter].tasks[0]);
    const startText = done ? "Volver a jugar" : progress.chapter || progress.task || partial ? "Continuar aventura" : "Empezar aventura";
    actions.append(button(startText,()=>brief(done?0:progress.chapter), "primary"));
    if (["order","sequence","memory","rhythm","choice"].includes(game.type)) {
      const quick = node("a","Modo rápido");
      quick.href=id==="verb-express" ? "games/"+id+".html?modo=rapido" : "campaign.html?juego="+id+"&quick=1&v=12";
      if(locale)spanish(quick,"Juego rápido");
      actions.append(quick);
    }
    if (game.type==="jigsaw") {
      const letters=node("a","Jugar con letras");
      letters.href="campaign.html?juego=word-puzzle-expedition&modo=letras&v=12";
      actions.append(letters);
    }
    hero.append(actions);
    const overview = node("section",undefined,"campaign-panel");
    overview.append(node("h2","Mapa de capítulos"),node("p",progress.chapter+" de "+total+" capítulos completados."));
    const list = node("ol",undefined,"campaign-map");
    game.chapters.forEach((chapter,index)=>{
      const item = node("li");
      const name=locale ? narration?.chapters[index]?.title ?? chapter.name : chapter.name;
      const open = button(name,()=>brief(index),"chapter");
      if (game.english && world) open.lang = "en";
      open.disabled = index > progress.chapter;
      const detail = index < progress.chapter ? "Completado" : index > progress.chapter ? "Bloqueado" :
        progress.task ? "En curso" : chapter.tasks.length+" retos";
      const board=chapter.tasks[0];
      const placed=game.type==="jigsaw"?window.ChispasJigsaw.count(board):0;
      const info=game.type==="jigsaw" ? (placed?placed+" / ":"")+board.cols*board.rows+" piezas" : detail;
      item.dataset.state=index<progress.chapter?"done":open.disabled?"locked":"active";
      item.append(open,node("small",info));
      list.append(item);
    });
    overview.append(list);
    root.append(overview);
    if (done) overview.append(storyLine(narration?.finale,game.finale));
    world?.show("map",done?0:progress.chapter,narration?.intro??game.intro,focus);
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
    world?.show("brief",index,english?.story??chapter.story);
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
    world?.win(turn.panel);
    remember();
    const last = taskIndex+1===game.chapters[chapterIndex].tasks.length;
    const panel=turn.panel;
    sessionSound(last?"win":"correct");
    const ledger=window.ChisArcadeRewards;
    const awardChapter=chapterIndex+1,awardTask=taskIndex+1;
    const postAward=()=>ledger.winRound(id,awardChapter,awardTask,last,last&&awardChapter===total).then(receipt=>{
      document.dispatchEvent(new CustomEvent("chis-arcade-award",{detail:{game:id,amount:receipt.amount}}));
      if(receipt.pending&&panel.isConnected){
        const retry=button("Retry wallet sync",()=>{retry.disabled=true;disconnected.remove();void postAward();});
        const disconnected=node("p","Could not reach your account wallet.","campaign-instruction");
        spanish(disconnected,"No se pudo abrir tu saldo. Vuelve a intentar para guardar el premio.");
        disconnected.append(retry);
        panel.append(disconnected);
        return;
      }
      if(!receipt.amount||!panel.isConnected)return;
      const note=node("div",undefined,"arcade-award");
      note.setAttribute("role","status");
      const extra=receipt.earned.map(e=>({round:"First clear",chapter:"Chapter badge",adventure:"Adventure chest",passport:"Arcade passport"})[e.kind]);
      note.append(node("strong","✦ +"+receipt.amount+" Chispitas"),node("span",extra.join(" · ")));
      if(locale)spanish(note,"Premio por completar el reto");
      panel.append(note);
      sessionSound("reward");
    });
    if(ledger)void postAward();
    feedbackLine(turn.status,feedback);
    turn.status.dataset.result="success";
    turn.panel.querySelectorAll("button[data-play]").forEach(control=>control.disabled=true);
    const next = button(last?"Cerrar capítulo":"Siguiente reto",()=>{
      if (last) summary(); else {taskIndex++;challenge();}
    },"primary");
    turn.actions.append(next);
    next.focus();
  }
  function incorrect(text) {
    sessionSound("wrong");
    feedbackLine(turn.status,text);
    turn.status.dataset.result="retry";
  }
  function summary() {
    screen(true,"summary");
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
    sessionSound("celebrate");
    world?.show("summary",chapterIndex,narration?.chapters[chapterIndex].ending??chapter.ending);
  }
  function playButton(text, action, style) {
    const element=button(text,action,style);
    element.dataset.play="";
    return element;
  }
  function hint(task) {
    if (!task.hint) return;
    const help=node("details",undefined,"campaign-hint");
    const localized=id==="detectives-de-palabras" ? locale.detective[chapterIndex*3+taskIndex].hint : locale.hints[id]?.[chapterIndex]?.[taskIndex];
    const hintBody=node("p",localized??task.hint);
    if(localized)spanish(hintBody,task.hint);
    help.append(node("summary","Ver una pista"),hintBody);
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
    tray.setAttribute("aria-label",letters?"Placed letters":"Your sequence");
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
          feedbackLine(turn.status,"El audio no está disponible. Puedes leer la solución. "+answer,"Audio is unavailable. You can read the answer. "+answer);
        }));
        turn.actions.prepend(listen);
      } else {
        incorrect(letters?"Todavía no forma la palabra. Puedes quitar piezas o consultar la pista.":
          scenes?"Revisa qué escena depende de que ocurra otra primero.":"Revisa el sujeto, el verbo y las palabras que cambian el sentido.");
      }
    },"primary");
    const reset=playButton("Quitar todas",()=>{sessionSound("remove");picked.length=0;refresh();pool.firstElementChild?.focus();});
    const pieces=tiles.map((label,index)=>{
      const tile=playButton(label,()=>{
        if (picked.length>=task.answer.length) return;
        if (world && scenes) world.announce(label,"en-US");
        if (id==="verb-express") speak(label,()=>{});
        sessionSound("place");
        picked.push(index);
        refresh();
        if(world)LivingStage.fly(tile,tray.children[picked.length-1].firstElementChild);
        const next=pieces.slice(index+1).find(element=>!element.disabled)||pieces.find(element=>!element.disabled);
        (check.disabled?next:check)?.focus();
      });
      tile.lang="en";
      if (translations) {
        const subtitle=node("span",translations.get(label),"campaign-tile-subtitle");
        subtitle.lang="es";
        subtitle.hidden=true;
        tile.append(subtitle);
        tile.append(LivingStage.photo(task,chapterIndex,taskIndex,label));
      }
      return tile;
    });
    function refresh() {
      tray.replaceChildren();
      for (let i=0;i<task.answer.length;i++) {
        const item=node("li");
        if (i<picked.length) {
          const piece=playButton(tiles[picked[i]],()=>{
            sessionSound("remove");
            const [index]=picked.splice(i,1);
            refresh();
            pieces[index].focus();
          });
          piece.lang="en";
          piece.setAttribute("aria-label","Remove "+tiles[picked[i]]);
          if(scenes)piece.prepend(LivingStage.photo(task,chapterIndex,taskIndex,tiles[picked[i]]));
          item.append(piece);
        } else item.append(node("span",String(i+1),"campaign-empty"));
        tray.append(item);
      }
      pieces.forEach((element,index)=>element.disabled=picked.includes(index)||picked.length>=task.answer.length);
      check.disabled=picked.length!==task.answer.length;
      reset.disabled=!picked.length;
      if(letters){
        const sky=turn.panel.querySelector(".constellation");
        if(sky)[...sky.children].forEach((star,i)=>star.classList.toggle("alight",i<picked.length));
      }
    }
    pool.append(...pieces);
    turn.panel.insertBefore(tray,turn.status);
    if (translations) {
      const toggle=button("Subtítulos en español",()=>{
        const showing=toggle.getAttribute("aria-pressed")!=="true";
        toggle.setAttribute("aria-pressed",String(showing));
        pieces.forEach(piece=>{piece.firstElementChild.hidden=!showing;});
      });
      toggle.setAttribute("aria-pressed","true");
      pieces.forEach(piece=>{piece.firstElementChild.hidden=false;});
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
      const radio=node("div",undefined,"radio-scope");
      radio.setAttribute("aria-hidden","true");
      for(let band=0;band<28;band++) {
        const bar=node("i");
        bar.style.animationDelay=-band*.37+"s";
        radio.append(bar);
      }
      turn.panel.insertBefore(radio,turn.status);
      const transcript=node("details",undefined,"campaign-hint");
      const wording=node("p",task.audio);
      wording.lang="en";
      transcript.append(node("summary","Leer el mensaje en inglés"),wording);
      const subtitles=node("details",undefined,"campaign-hint");
      const esCaption=node("p",captions.radio[chapterIndex][taskIndex],"campaign-subtitle");
      esCaption.lang="es";
      subtitles.append(node("summary","Ver subtítulos en español"),esCaption);
      if(locale) subtitles.open=true;
      const listen=playButton("Escuchar mensaje",()=>speak(task.audio,()=>{
        transcript.open=true;
        feedbackLine(turn.status,"El audio no está disponible. Puedes leer el mensaje.");
      }),"primary transmit");
      turn.panel.insertBefore(listen,turn.status);
      turn.panel.insertBefore(transcript,turn.status);
      turn.panel.insertBefore(subtitles,turn.status);
      if(task.audio.startsWith("When the light turns green")) {
        const lightGuide=node("ol",undefined,"arcade-signal-steps");
        for(const [color,en,es] of [
          ["red","Wait at the red light.","Espera mientras la luz esté en rojo."],
          ["green","Cross when it turns green.","Cruza cuando cambie a verde."],
          ["tower","Meet at the tower.","Ve al punto de encuentro en la torre."]
        ]) {
          const line=node("li",undefined,color);
          line.append(node("strong",en));
          spanish(line,es);
          lightGuide.append(line);
        }
        const demo=node("details",undefined,"campaign-hint");
        const label=node("summary","See the signal as three steps");
        spanish(label,"Ver la señal en tres pasos");
        demo.append(label,lightGuide);
        turn.panel.insertBefore(demo,turn.status);
      }
      turn.transcript=transcript;
    }
    for (const option of shuffle(task.options)) {
      const translated=locale&&id==="detectives-de-palabras" ?
        locale.detective[chapterIndex*3+taskIndex].options[task.options.indexOf(option)] :
        locale&&id==="radio-rescue" ? locale.radio[chapterIndex*3+taskIndex][task.options.indexOf(option)] : option;
      const choice=playButton(translated,()=>{
        if (option===task.answer) {
          stopSpeech();
          choice.classList.add("discovered");
          if (translated!==option) {
            finish("Correct!");
            spanish(turn.status,"¡Correcto!");
          } else finish("¡Correcto!");
        } else {
          choice.classList.add("shaking");
          setTimeout(()=>choice.classList.remove("shaking"),300);
          incorrect("Esa opción cambia un detalle. Revisa el mensaje o prueba con la pista.");
        }
      });
      if (translated!==option) spanish(choice,option);
      pool.append(choice);
    }
    turn.panel.insertBefore(pool,turn.status);
    hint(task);
  }
  function matching(task) {
    const deck=shuffle(task.pairs.flatMap(key=>[{key,face:"image"},{key,face:task.mode==="same"?"image":task.mode}]));
    const board=node("div",undefined,"campaign-memory");
    board.dataset.mode=task.mode;
    board.style.setProperty("--cards",String(({8:4,10:5,12:4,14:5,16:4,18:6,20:5,22:6,24:6})[deck.length]||5));
    const count=node("p","0 de "+task.pairs.length+" parejas","match-count");
    const cards=[];
    let first=-1;
    let locked=false;
    let matched=0;
    const token=renderToken;
    function flip(index) {
      const card=cards[index];
      if (locked || card.dataset.face==="up") return;
      const item=deck[index];
      const [,word,clue]=lexicon[item.key];
      const label=item.face==="clue"?clue:word;
      if(item.face==="image"){
        const face=node("span",undefined,"forest-face");
        const position=Object.keys(lexicon).indexOf(item.key);
        face.style.backgroundPosition=(position%4*100/3)+"% "+(Math.floor(position/4)*100/3)+"%";
        card.firstElementChild.replaceChildren(face);
      }else {
        const english=locale?.lexicon[item.key]?.[item.face==="clue"?1:0]??label;
        card.firstElementChild.textContent=english;
        if(english!==label)spanish(card.firstElementChild,label);
      }
      sessionSound("flip");
      turn.status.textContent="";
      if (item.face==="clue") world.announce(locale?.lexicon[item.key]?.[1] ?? clue,"en-US");
      card.setAttribute("aria-label",item.face==="image"?(locale?"Picture of "+locale.lexicon[item.key][0]:"Dibujo de "+word):(locale?.lexicon[item.key]?.[item.face==="clue"?1:0]??label));
      card.dataset.face="up";
      if (first<0) {first=index;return;}
      if (item.key===deck[first].key) {
        const badge=turn.panel.querySelector(".trophy-case")?.children[matched];
        if(badge){
          const token=LivingStage.sprite(Object.keys(lexicon).indexOf(item.key),"prize");
          badge.append(token);
          LivingStage.fly(card,token);
        }
        for (const match of [cards[first],card]) {
          match.disabled=true;
          match.classList.add("matched");
        }
        first=-1;
        count.textContent=tr(++matched+" de "+task.pairs.length+" parejas");
        if (matched===task.pairs.length) finish("Encontraste todas las parejas.");
        else {
          sessionSound("flip");
          cards.find(next=>!next.disabled)?.focus();
        }
        return;
      }
      locked=true;
      feedbackLine(turn.status,"Son diferentes. Recuerda en qué lugar estaba cada carta.");
      window.setTimeout(()=>{
        if (token!==renderToken) return;
        for (const i of [first,index]) {
          cards[i].dataset.face="down";
          cards[i].setAttribute("aria-label","Card "+(i+1)+" face down");
        }
        first=-1;
        locked=false;
      },task.mode==="clue"?2600:1250);
    }
    deck.forEach((_,i)=>{
      const card=playButton("",()=>flip(i));
      const front=node("span",undefined,"front-side");
      const back=LivingStage.sprite(8);
      back.classList.add("back-side");
      card.append(front,back);
      card.dataset.number=String(i+1);
      card.style.setProperty("--deal",Math.min(i,12)*.025+"s");
      card.setAttribute("aria-label","Card "+(i+1)+" face down");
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
        const notes=turn.panel.querySelector(".light-string");
        if(expected[cursor]===index&&notes)notes.children[cursor].append(LivingStage.sprite(index));
        if (expected[cursor]!==index) {
          incorrect("La señal no coincide. Escúchala de nuevo y aplica la regla.");
          pads.forEach(element=>element.disabled=true);
          replay.focus();
        } else if (++cursor===expected.length) finish("Señal recibida. Encendiste esta parte de la baliza.");
        else feedbackLine(turn.status,cursor+" de "+expected.length+" pulsos correctos.");
      });
      pad.dataset.light=String(index);
      pad.setAttribute("aria-label",tr(name)+" · "+["Green","Pink","Yellow","Blue"][index]);
      pad.prepend(LivingStage.sprite(index));
      pad.disabled=true;
      return pad;
    });
    const wait = ms=>new Promise(resolve=>window.setTimeout(resolve,ms));
    const replay=playButton("Mostrar señal",async()=>{
      stopSpeech();
      const token=renderToken;
      playingPattern=true;
      cursor=0;
      const notes=turn.panel.querySelector(".light-string");
      if(notes)[...notes.children].forEach(lamp=>lamp.replaceChildren());
      replay.disabled=true;
      pads.forEach(pad=>pad.disabled=true);
      turn.status.dataset.result="";
      for (const index of pattern) {
        if (token!==renderToken) return;
        pads[index].classList.add("lit");
        feedbackLine(turn.status,lights[index]);
        tone(index);
        await wait(task.speed*.63);
        pads[index].classList.remove("lit");
        await wait(task.speed*.37);
      }
      if (token!==renderToken) return;
      playingPattern=false;
      replay.disabled=false;
      feedbackLine(replay,"Repetir señal");
      pads.forEach(pad=>pad.disabled=false);
      feedbackLine(turn.status,"Tu turno. Introduce "+expected.length+" pulsos.");
      pads[0].focus();
    },"primary signal-button");
    turn.panel.insertBefore(replay,turn.status);
    input.append(...pads);
    turn.panel.insertBefore(input,turn.status);
  }
  function challenge() {
    const chapter = game.chapters[chapterIndex];
    const task = chapter.tasks[taskIndex];
    const header=screen(true,'play');
    header.append(node("p","Capítulo "+(chapterIndex+1)+" de "+total+" · Reto "+(taskIndex+1)+" de "+chapter.tasks.length,"campaign-counter"));
    if(world&&chapter.tasks.length>1){
      const route=node("span",undefined,"task-route");
      route.setAttribute("aria-hidden","true");
      chapter.tasks.forEach((_,i)=>route.append(node("i",undefined,i===taskIndex?"current":i<taskIndex?"past":"")));
      header.querySelector(".campaign-counter").append(route);
    }
    const panel=node("section",undefined,"campaign-panel");
    const englishPrompt={order:"Build the sentence in English.",listen:"Listen to the message and choose what you would do."}[game.type];
    const originalPrompt=englishPrompt || task.clue || (game.type==="memory"?
      {same:"Encuentra los dibujos iguales.",word:"Une cada dibujo con su palabra.",clue:"Une cada dibujo con su descripción."}[task.mode]:
      rules[task.rule]);
    const detectivePrompt=locale&&id==="detectives-de-palabras" ? locale.detective[chapterIndex*3+taskIndex].clue : null;
    const prompt=node("h2",detectivePrompt??originalPrompt);
    if (game.english || locale) prompt.lang="en";
    prompt.querySelector(".arcade-es-note")?.remove();
    const instruction={order:"Arma la frase en inglés. Algunas piezas sobran.",letters:"Completa la palabra en inglés. Algunas letras sobran.",
      sequence:"Ordena las escenas que pertenecen a la historia. Puede haber escenas extra.",
      memory:"Abre dos cartas por turno y recuerda su posición.",rhythm:"Mira la señal y responde usando la regla de esta ronda."}[game.type];
    const status=node("p","","campaign-status");
    status.setAttribute("role","status");
    const actions=node("div",undefined,"campaign-actions");
    panel.append(prompt);
    const subtitle=game.type==="letters" ? captions.wordClues[chapterIndex][taskIndex] :
      game.type==="sequence" ? captions.scenePrompts[chapterIndex][taskIndex] :
      game.type==="listen" ? task.clue : task.es??"";
    const localizedClue=(detectivePrompt || (locale && originalPrompt!==tr(originalPrompt))) ? originalPrompt : "";
    if (subtitle || localizedClue) {
      const es=node("p",subtitle||localizedClue,"campaign-subtitle");
      es.lang="es";
      panel.append(es);
    }
    if (game.type==="order") {
      const cue=node("p",task.clue,"campaign-subtitle campaign-target");
      cue.lang="es";
      panel.append(cue);
      panel.append(button("Escuchar en inglés",()=>speak("Build the sentence in English. Read the Spanish clue. Some tiles are extra.",()=>{
        feedbackLine(status,"La voz no está disponible. Puedes leer el texto.");
      })));
    }
    const actionGuide=world && {
      choice:"Lee la pista antes de elegir una respuesta.",
      listen:"Escucha el mensaje. Si no oyes la voz, abre la transcripción.",
      jigsaw:"Elige o arrastra una pieza y encájala en el tablero.",
      balloons:"Escucha la pista y toca el globo con la respuesta.",
      reef:"Sigue las instrucciones en orden y lleva a Shelly hasta la perla."
    }[game.type];
    if (instruction || actionGuide) {
      const help=node("p",instruction || actionGuide,"campaign-instruction");
      if(locale && help.textContent!==(instruction||actionGuide))spanish(help,instruction||actionGuide);
      if(game.type==="order" && locale){
        help.textContent="Some tiles are extra.";
        spanish(help,"Arma la frase en inglés. Algunas piezas sobran.");
      }
      panel.append(help);
    }
    panel.append(status,actions);
    root.append(panel);
    turn={panel,status,actions,solved:false};
    if (["order","letters","sequence"].includes(game.type)) ordering(task);
    if (["choice","listen"].includes(game.type)) choices(task);
    if (game.type==="memory") matching(task);
    if (game.type==="rhythm") patterns(task);
    if (world) {
      world.artwork(document.body,world.sceneFor(chapterIndex));
      const spokenInstruction={letters:"Spell the word. Leave out the extra letters.",
        sequence:"Put the scenes in order. Leave out any extra scenes."}[game.type];
      const message=[game.english?spokenInstruction:null,prompt.textContent,task.audio,(!game.english&&instruction)?tr(instruction):null].filter(Boolean).join(" ");
      const transcript=turn.transcript;
      world.prompt(panel,message,"en-US",()=>{if(transcript)transcript.open=true;});
      const api={task,node,button,playButton,shuffle,finish,incorrect,status,announce:world.announce,
        insert:element=>panel.insertBefore(element,status)};
      if(game.type==="jigsaw")window.ChispasJigsaw(api);
      if(game.type==="balloons")window.PlayWorld.balloons(api);
      if(game.type==="reef")window.PlayWorld.reef(api);
      LivingStage.mount({game,panel,task,chapter:chapterIndex,round:taskIndex,node,button,status});
    }
    const back=button("Mapa de capítulos",()=>map(true));
    back.className="campaign-back";
    back.setAttribute("aria-label","Chapter map · Mapa de capítulos");
    header.append(back);
  }
  window.addEventListener("pagehide",()=>{renderToken++;stopSpeech();});
  window.addEventListener("pageshow",event=>{if (event.persisted) map(false);});
  if (params.get("quick")==="1" && id!=="verb-express") challenge(); else map(false);
})();
