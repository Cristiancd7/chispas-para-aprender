"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const base = "https://bouatyeubhkwytexmlyq.supabase.co";
  const apikey = "sb_publishable_wIGIV8Ff3OsFOeMwFpLejQ_cGQDGmiu";
  const html = t => String(t??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const read = (key) => {try{return localStorage.getItem(key);}catch{return null;}};
  const save = (key,value) => {try{value?localStorage.setItem(key,value):localStorage.removeItem(key);}catch{}};
  let icon="estrella";
  try{
    const saved=JSON.parse(read("chispitas-icon")||"null")?.id;
    if(["estrella","libro","casita"].includes(saved))icon=saved;
  }catch{}
  $("room-brand-icon").src="assets/marca-chispas-"+icon+".svg";
  const valid = t => /^[0-9A-F]{8}$/.test(t||"");
  const localHost = "chispas-classroom-host";
  const guestKey = code => "chispas-classroom-guest:"+code;
  const params = new URLSearchParams(location.search);
  const currentCode = (params.get("sala")||"").toUpperCase();
  const rawActivity = params.get("actividad") || "";
  const activityKey = /^(room|sample|activity)-[a-z0-9-]{1,65}$/.test(rawActivity)?rawActivity:"";
  const preferred = activityKey.replace(/^activity-/,"");
  const organizer = !!activityKey && !currentCode;
  const hostParam = params.get("docente")==="1";
  const classroom = globalThis.ChispasExplora({
    act:(id,category,level,title,topic,tags,extra,tokens,questions)=>({id,category,level,title,tokens,questions}),
    qc:(prompt,options,answer,more={})=>({kind:"choice",prompt,options,answer,...more}),
    qo:(prompt,options,answer,more={})=>({kind:"order",prompt,options,answer,...more}),
    qr:()=>{}, duo:(...items)=>({items}),board:(...rows)=>({rows})
  });
  function makeQuestion(q){
    if(typeof q?.prompt!=="string"||!Array.isArray(q.options)||!q.options.every(x=>typeof x==="string"))return null;
    const model=q.teach||q.model;
    const header={prompt:q.prompt,hint:q.hint||"",visual:q.visual||(!model?.onlyWord&&model?.word?{items:[model.word]}:null),
      pict:!!q.pict,modelText:q.teach?.text||(model?.onlyWord||model?.text?model.word:"")};
    if(q.kind==="order"){
      const parts=Array.isArray(q.answer)?q.answer:typeof q.answer==="string"?q.answer.split("|").map(x=>x.trim()):[];
      if(parts.length<2||!parts.every(x=>q.options.includes(x)))return null;
      const correct=parts.join(" → ");
      const options=[...new Set([q.options.join(" → "),correct,[...parts].reverse().join(" → ")])];
      if(options.length<2)return null;
      if(options[0]===correct)options.push(options.shift());
      return {...header,options,answer:options.indexOf(correct)};
    }
    if(q.kind!=="choice")return null;
    const options=[...q.options];return {...header,options,answer:options.indexOf(q.answer)};
  }
  function hasValidatedRoomGame(raw){
    if(!activityKey.startsWith("room-"))return true;
    return raw?.key===activityKey&&raw.unlockChecked===true&&Number.isFinite(raw.checkedAt)&&
      Date.now()-raw.checkedAt>=0&&Date.now()-raw.checkedAt<45*60*1000;
  }
  function selectedPublicGame(){
    try{return JSON.parse(sessionStorage.getItem("chispas-public-room-game:"+activityKey)||"null");}catch{return null;}
  }
  const lockedRoute=organizer&&activityKey.startsWith("room-")&&!hasValidatedRoomGame(selectedPublicGame());
  function priorGame(){
    if(activityKey.startsWith("activity-ca-")||!activityKey)return null;
    try{
      const raw=selectedPublicGame();
      if(!hasValidatedRoomGame(raw))return null;
      if(raw?.key!==activityKey||typeof raw.title!=="string"||!Array.isArray(raw.questions)||!raw.questions.length||raw.questions.length>20)return null;
      const questions=raw.questions.map(makeQuestion);
      if(!questions.every(q=>q&&q.answer>=0&&q.options.length>=2&&q.options.length<=6))return null;
      return {id:"ca-import-"+activityKey.slice(0,46),title:raw.title,questions};
    }catch{return null;}
  }
  const playable=classroom.games.map(g=>({...g,questions:g.questions.map(makeQuestion).filter(q=>q&&q.answer>=0)})).filter(a=>a.questions.length);
  $("activity").innerHTML=classroom.groups.map(g=>`<optgroup label="${html(g.title)}">${playable.filter(a=>a.category===g.key).map(a=>`<option value="${html(a.id)}">${html(a.title)}</option>`).join("")}</optgroup>`).join("");
  const chosen=organizer?(playable.find(a=>a.id===preferred)||priorGame()):null;
  if(lockedRoute){
    $("entry-title").textContent="Este juego no se puede compartir desde aquí";
    $("entry-intro").hidden=false;
    $("entry-intro").textContent="Abre el juego desde Chispas. Si está bloqueado, termina el reto anterior y luego pulsa «Compartir con mi clase».";
    $("join-form").hidden=true;$("host-entry").hidden=true;
    const back=document.createElement("a");back.className="button primary";back.href="./#games-title";back.textContent="Volver a los juegos";
    $("entry-grid").append(back);$("entry-grid").classList.add("organizer-only");
  }else if(organizer){
    $("entry-title").textContent="Organiza una sala para tu clase";
    $("entry-intro").hidden=false;
    $("entry-intro").textContent=chosen?"Juego elegido: "+chosen.title+". Tu sala mostrará el QR, el enlace y quién entra.":"Este juego está disponible para practicar por separado. No se cambiará por otro sin que lo elijas.";
    if(chosen){
      $("game-picker").hidden=true;
      $("selected-game").textContent="Juego seleccionado · "+chosen.title;
      $("selected-game").hidden=false;
      $("prepare-room").textContent="Preparar mi sala";
    }
    $("entry-grid").classList.add("organizer-only");
    $("join-form").hidden=true;
    $("practice").hidden=false;
    const practice=new URL("./",location.href);practice.searchParams.set("actividad",activityKey);
    $("practice-link").href=practice.href;
    if(chosen&&playable.includes(chosen))$("activity").value=preferred;
    else if(!chosen) {const empty=new Option("Selecciona un juego para la sala","",true,true);empty.disabled=true;$("activity").prepend(empty);$("activity").required=true;}
  }
  let inviteShared=false;
  let client=null,profile=null,authPending=null,state=null,mode="",code="",token=null,timer=null,stamp="",busy=false,lastNotice="",authVersion=0,making=false,autoAttempt=false;
  const errors={sign_in:"Inicia sesión como docente.",invalid:"No pudimos preparar ese juego.",not_found:"No encontramos esa sala. Revisa el código o pide uno nuevo.",room_limit:"Tienes varias salas guardadas. Borra una sala anterior antes de abrir otra.",not_joined:"Vuelve a entrar con el código de tu sala.",started:"La sala ya empezó. Pídele al docente un código nuevo.",full:"Esta sala llegó al límite de 60 jugadores.",round_changed:"El reto cambió. Estamos actualizando la pantalla.",no_players:"Espera que entre al menos un jugador."};
  function status(text){$("status").textContent=text||"";}
  function pending(skeleton,areas,waiting){
    $(skeleton).hidden=!waiting;
    for(const id of areas){
      if(waiting)$(id).setAttribute("aria-busy","true");
      else $(id).removeAttribute("aria-busy");
    }
  }
  let entryJobs=0;
  function entryPending(on){
    entryJobs=Math.max(0,entryJobs+(on?1:-1));
    pending("sala-load",["entry"],entryJobs>0);
  }
  async function auth(){
    if(authPending)return authPending;
    pending("host-load",["host-entry"],true);
    $("load-host").disabled=true;
    if(!profile)$("host-label").textContent="Comprobando si ya iniciaste sesión…";
    authPending=(async()=>{
      try{
        if(!client){
          const api=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/+esm");
          client=api.createClient(base,apikey,{auth:{flowType:"pkce",persistSession:true,detectSessionInUrl:false}});
        }
        profile=(await client.auth.getSession()).data.session;
      }catch{profile=null;}
      $("host-form").hidden=!profile;
      $("profile").hidden=!!profile;
      $("load-host").hidden=!!profile;
      $("host-label").textContent=profile?(chosen?"El juego ya está seleccionado.":"Elige un juego, comparte el código y empieza cuando esté la clase."):"Inicia sesión para obtener el QR y el enlace. Tu juego ya elegido se conserva.";
      return profile;
    })();
    try{return await authPending;}finally{
      authPending=null;
      $("load-host").disabled=false;
      pending("host-load",["host-entry"],false);
    }
  }
  async function call(operation,payload={},arg={}){
    if(["create","host","move","delete"].includes(operation)){
      if(!client||!profile)throw Error("sign_in");
      const {data,error}=await client.rpc("chispas_classroom_v1",{operation,room_code:arg.code||code||null,player_token:null,payload});
      if(error)throw Error(error.code==="PGRST202"?"install":"network");
      if(data?.error)throw Error(data.error);
      return data;
    }
    const response=await fetch(base+"/rest/v1/rpc/chispas_classroom_v1",{method:"POST",cache:"no-store",headers:{apikey,"Content-Type":"application/json"},
      body:JSON.stringify({operation,room_code:arg.code||code,player_token:arg.token||token,payload})});
    const result=await response.json();
    if(!response.ok)throw Error(result.code==="PGRST202"?"install":"network");
    if(result?.error)throw Error(result.error);
    return result;
  }
  const roomURL=(c,teacher=false)=>{
    const u=new URL("sala.html",location.href);u.searchParams.set("sala",c);u.searchParams.set("v","fichas");
    if(teacher)u.searchParams.set("docente","1");return u;
  };
  const message=e=>errors[e.message]||(e.message==="install"?"La función de salas todavía no está disponible.":"No se pudo conectar. Revisa la señal y vuelve a intentar.");
  function showRoom(next,role){
    inviteShared=false;
    mode=role;state=next;code=next.code;stamp="";
    $("entry").hidden=true;$("room").hidden=false;
    $("leave").textContent=mode==="host"?"Volver a inicio":"Salir de la sala";
    $("title").textContent=next.title;
    history.replaceState(null,"",roomURL(code,mode==="host"));
    update(next);
    if(mode==="host")save(localHost,code);
    clearTimeout(timer);timer=setTimeout(poll,2000);
  }
  function showEntry(){
    $("project-qr").close();
    authVersion++;clearTimeout(timer);mode="";code="";token=null;state=null;stamp="";busy=false;
    $("entry").hidden=false;$("room").hidden=true;
    const entryURL=new URL("sala.html",location.href);
    if(organizer)entryURL.searchParams.set("actividad",activityKey);
    history.replaceState(null,"",entryURL);
    resumeLink();
  }
  async function poll(){
    if(!mode)return;
    const ver=authVersion;
    try{if(!busy){const out=await call(mode==="host"?"host":"player");if(ver===authVersion){update(out);if(lastNotice)notice("");}}}
    catch(e){if(ver===authVersion){notice(message(e));if(e.message==="not_found"){if(mode==="host")save(localHost,null);return;}}}
    if(ver===authVersion&&mode)timer=setTimeout(poll,document.hidden?4500:2000);
  }
  function notice(text){if(lastNotice!==text){$("notice").textContent=text;lastNotice=text;}}
  function resumeLink(){
    $("resume-room")?.remove();
    const earlier=read(localHost);
    if(profile&&valid(earlier)){
      const link=document.createElement("a");link.className="button";link.id="resume-room";link.textContent="Volver a la última sala";link.href=roomURL(earlier,true);$("host-entry").append(link);
    }
  }
  let joining=false;
  async function join(c){
    if(joining)return;
    joining=true;
    const btn=$("join-form").querySelector("button[type=submit], button:not([type])");
    btn.disabled=true;entryPending(true);status("Entrando a la sala…");
    try{
      const existing=read(guestKey(c)), t=existing||crypto.randomUUID();
      const out=await call("join",{},{code:c,token:t});
      save(guestKey(c),t);token=t;showRoom(out,"guest");status("");
    }finally{joining=false;btn.disabled=false;entryPending(false);}
  }
  function drawQR(value){
    const cn=$("room-qr");if(!cn)return;
    try{
      const qr=qrcode(0,"M");qr.addData(value,"Byte");qr.make();
      const n=qr.getModuleCount(), scale=12;cn.width=cn.height=(n+8)*scale;
      const x=cn.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,cn.width,cn.height);x.fillStyle="#251443";
      for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(qr.isDark(i,j))x.fillRect((j+4)*scale,(i+4)*scale,scale,scale);
      const saveQR=$('save-qr');if(saveQR){saveQR.href=cn.toDataURL('image/png');saveQR.hidden=false;}
    }catch{cn.hidden=true;}
  }
  const marks={pera:"🍐",manzana:"🍎",uva:"🍇",taza:"☕",pelota:"⚽",libro:"📖",mochila:"🎒",casa:"🏠",luna:"🌙",sol:"☀️",flor:"🌼",nube:"☁️",mano:"✋",corazón:"💜",pez:"🐟",pato:"🦆",mariposa:"🦋",conejo:"🐇",círculo:"🟣"};
  const markFor=x=>window.ChisContextArt?.svg(x)||(Object.hasOwn(marks,x)?marks[x]:(x?html(x):"□"));
  function scene(v){
    const rows=v?.rows||[v?.items||[]];
    if(!Array.isArray(rows)||!rows.some(r=>Array.isArray(r)&&r.some(Boolean)))return "";
    const trim=rows.slice(0,3).map(r=>Array.isArray(r)?r.slice(0,7):[]);
    const label=(trim.length>1?trim.map((r,i)=>"Fila "+(i+1)+": "+r.map(x=>x||"casilla vacía").join(", ")):trim.map(r=>r.join(", "))).join(". ");
    return `<div class="scene" role="img" aria-label="${html(label)}">${trim.map(r=>`<div aria-hidden="true">${r.map(x=>`<span>${markFor(x)}</span>`).join("")}</div>`).join("")}</div>`;
  }
  Object.assign(marks,{rojo:"🔴",azul:"🔵",verde:"🟢",amarillo:"🟡",oso:"🐻",mano:"✋",avión:"✈️",elefante:"🐘",iguana:"🦎",mandarina:"🍊",jabón:"🧼",dado:"🎲",carro:"🚗",gato:"🐱",perro:"🐶",sapo:"🐸",estrella:"⭐",cuadrado:"🟦",triángulo:"🔺",izquierda:"⬅️",derecha:"➡️",arriba:"⬆️",abajo:"⬇️"});
  const option=(q,t)=> q.pict&&(Object.hasOwn(marks,t)||window.ChisContextArt?.has(t))?`<span class="choice-icon" aria-hidden="true">${markFor(t)}</span> ${html(t)}`:html(t);
  const pName=n=>"Chispa "+n;
  const active=s=>s.phase==="playing"||s.phase==="review";
  function question(s,guest){
    const q=s.question;if(!q)return "";
    return `<article class="box room-question"><p class="kicker">Reto ${s.turn+1} de ${s.total}</p><h2>${html(q.prompt)}</h2>${q.hint?`<p class="hint">${html(q.hint)}</p>`:""}
      ${q.modelText?`<p class="question-model">${html(q.modelText)}</p>`:""}${scene(q.visual)}<div class="option-grid">${q.options.map((t,i)=>guest&&s.phase==="playing"&&!s.answered?`<button type="button" data-answer="${i}" data-focus="answer-${i}">${option(q,t)}</button>`:`<p class="pill ${s.phase==="review"&&i===q.answer?"correct":""}">${option(q,t)}${s.phase==="review"&&i===q.answer?" ✓":""}</p>`).join("")}</div>
      <div class="actions"><button type="button" data-action="read" data-focus="read">Escuchar reto</button></div>${guest&&s.answered&&s.phase==="playing"?'<p><strong>Respuesta guardada.</strong> Espera al docente.</p>':""}</article>`;
  }
  function hostGuide(s,online){
    const step=s.phase==="done"?3:s.phase!=="lobby"||online>0?2:inviteShared||s.players.length?1:0;
    const steps=[
      ["Proyecta el QR","Escanea o comparte el enlace."],
      ["Espera al grupo",online?online+(online===1?" persona en línea.":" personas en línea."):"Los apodos aparecen al conectarse."],
      ["Empieza",s.phase==="review"?"Revisa y pasa al siguiente reto.":s.phase==="playing"?"Recibe las respuestas.":"Cuando esté el grupo, pulsa Empezar."],
      ["Revisa resultados",s.phase==="done"?"Consulta aciertos del grupo y por apodo.":"Ve los aciertos al cerrar el juego."]
    ];
    return `<section class="host-guide" aria-labelledby="host-guide-title"><p class="kicker" id="host-guide-title">Guía del docente</p>
      <ol>${steps.map(([title,detail],i)=>`<li class="${i===step?"guide-current":i<step?"guide-done":""}"${i===step?' aria-current="step"':""}><span class="guide-number" aria-hidden="true">${i<step?"✓":i+1}</span><div><strong>${title}</strong><span>${detail}</span></div></li>`).join("")}</ol></section>`;
  }
  function hostView(s){
    const online=s.players.filter(p=>p.online).length;
    const answered=s.players.filter(p=>p.answered).length;
    const link=roomURL(s.code).href;
    const label={lobby:"Empezar juego",playing:"Cerrar respuestas",review:s.turn+1===s.total?"Ver resultados finales":"Siguiente reto"}[s.phase];
    const summary=s.tally?.length?`<div class="box"><h3>Resultados por reto</h3>${s.tally.map(t=>`<p>Reto ${t.turn}: ${t.correct} aciertos de ${t.answers} respuestas.</p>`).join("")}</div>`:"";
    const lobby=s.phase==="lobby";
    const guide=hostGuide(s,online);
    const roster=`<aside class="box roster"><div class="panel-heading"><h2>Participantes</h2><span class="count-chip">${online} en línea</span></div>
      <p class="quiet">${s.players.length} registrados${active(s)?` · ${answered} ya respondieron`:""}</p>
      ${s.players.length?`<div class="table"><table><caption class="screen-only">Resultados privados de la clase</caption><thead><tr><th>Jugador</th><th>Conexión</th>${lobby?"":"<th>Respuestas</th><th>Aciertos</th>"}</tr></thead><tbody>${s.players.map(p=>`<tr><th scope="row">${pName(p.number)}</th><td class="${p.online?"in":"out"}">${p.online?"En línea":"Ausente"}</td>${lobby?"":`<td>${p.total}</td><td>${p.correct}</td>`}</tr>`).join("")}</tbody></table></div>`:"<p class=empty-roster>Al conectarse, cada estudiante aparece con su apodo.</p>"}</aside>`;
    const invite=`<section class="invite box" aria-label="Invitar a la clase"><p class="kicker">Invitación</p><h2>Invita a tu clase</h2><p>Desde el celular pueden escanear el QR o abrir el enlace. No necesitan cuenta.</p>
      <div class="invite-grid"><div class="qr-frame"><canvas id="room-qr" class="qr" role="img" aria-label="QR para unirse a la sala"></canvas><div class="qr-tools"><button type="button" data-action="project" data-focus="project">Ampliar QR</button><a id="save-qr" class="button" download="Chispas-sala-QR.png" hidden>Descargar</a></div></div>
      <div class="invite-controls"><p class="code-label">Código de la sala</p><div class="code">${s.code}</div><button class="quiet-button" type="button" data-action="copy-code" data-focus="copy-code">Copiar código</button>
      <label for="join-link">Enlace para estudiantes</label><input id="join-link" type="url" value="${html(link)}" readonly>
      <div class="actions"><button class="primary" type="button" data-action="copy" data-focus="copy">Copiar enlace</button>${typeof navigator.share==="function"?'<button type="button" data-action="share" data-focus="share">Compartir</button>':""}</div></div></div><details class="room-privacy"><summary data-focus="privacy">Privacidad de la sala</summary><p>Chispas asigna apodos; no pide nombres. Solo quien creó la sala ve las respuestas y los aciertos del grupo. <strong>Finalizar</strong> cierra el juego, no borra los resultados. Usa <strong>Borrar sala y resultados</strong> para eliminarlos. <a href="privacidad.html#salas-en-vivo" target="_blank" rel="noopener">Ver privacidad</a>.</p></details></section>`;
    const advance=label?`<button type="button" class="primary" data-action="advance" data-focus="advance"${lobby&&!s.players.length?" disabled":""}>${label}</button>`:"";
    const remove='<button class="danger quiet-button" type="button" data-action="delete" data-focus="delete">Borrar sala y resultados</button>';
    if(lobby)return `${guide}<div class="host-grid">${invite}<div class="host-side">${roster}
      <section class="box start-box"><p class="kicker">Inicio del juego</p><h2>Inicia el juego</h2><p class="quiet">${s.players.length?"Comprueba qué apodos están en línea antes de empezar.":"Primero espera a que entre al menos un estudiante."}</p>${advance}</section></div>
      <div class="room-admin">${remove}</div></div>`;
    return `${guide}<div class="host-grid"><div class="play-panel">${active(s)?question(s,false):""}
      ${s.phase==="done"?'<section class="box final-summary"><p class="kicker">Clase terminada</p><h2>Resultados finales</h2><p>Consulta los aciertos por reto y por apodo. Finalizar no borra los resultados.</p></section>':""}${summary}
      <div class="actions">${advance}${s.phase!=="done"?'<button type="button" data-action="finish" data-focus="finish">Finalizar sala</button>':""}</div></div>
      ${roster}<div class="room-admin">${remove}</div></div>`;

  }
  function guestView(s){
    if(s.phase==="lobby")return '<article class="box"><h2>¡Ya estás en la sala!</h2><p>El juego empieza cuando el docente dé la señal.</p></article>';
    if(s.phase==="done")return `<article class="box"><h2>¡Terminó la clase!</h2><p>Tu resultado: <strong>${s.score} aciertos</strong>.</p><p>El resultado del grupo lo ve el docente.</p></article>`;
    return question(s,true)+(s.phase==="review"?`<p>Hasta ahora: <strong>${s.score} aciertos</strong>. Espera el siguiente reto.</p>`:"");
  }
  function update(s){
    state=s;
    const snapshot=JSON.stringify(s);
    if(stamp===snapshot)return;
    const focused=document.activeElement?.dataset.focus;
    const expandedPrivacy=$("room-content").querySelector(".room-privacy")?.open;
    stamp=snapshot;
    $("mode").textContent=mode==="host"?"Panel del docente · "+s.code:pName(s.number)+" · Sala "+s.code;
    $("room-content").innerHTML=mode==="host"?hostView(s):guestView(s);
    if(mode==="host"&&s.phase==="lobby"){
      drawQR(roomURL(s.code).href);
      if(expandedPrivacy)$("room-content").querySelector(".room-privacy").open=true;
    }
    if(focused)$("room-content").querySelector(`[data-focus="${CSS.escape(focused)}"]`)?.focus({preventScroll:true});
  }
  $("join-form").addEventListener("submit",async ev=>{
    ev.preventDefault();
    const c=$("code").value.trim().toUpperCase();if(!valid(c)){status("Escribe los ocho caracteres del código.");return;}
    try{await join(c);}catch(e){status(message(e));}
  });
  $("practice-copy").addEventListener("click",async()=>{
    const url=$("practice-link").href;
    try{await navigator.clipboard.writeText(url);status("Enlace de práctica copiado.");}catch{window.prompt("Copia el enlace de práctica",url);}
  });
  const activeKey=(game)=>"chispas-ready-room:"+profile?.user?.id+":"+game.id;
  async function setupRoom(game){
    if(!game||making||mode||!profile)return;
    const work=async()=>{
      const keep=read(activeKey(game));
      if(valid(keep)){
        try{
          const found=await call("host",{},{code:keep});
          if(found.phase!=="done"&&found.activity===game.id){showRoom(found,"host");return;}
        }catch(e){if(e.message!=="not_found")throw e;}
        save(activeKey(game),null);
      }
      const created=await call("create",{activity:game.id,title:game.title,questions:game.questions});
      save(activeKey(game),created.code);
      const next=await call("host",{},{code:created.code});
      showRoom(next,"host");
    };
    making=true;$("prepare-room").disabled=true;entryPending(true);status("Preparando el QR y el enlace de tu sala…");
    try{
      if(navigator.locks?.request)await navigator.locks.request(activeKey(game),work);else await work();
      notice("");status("");
    }catch(e){status(message(e));$("prepare-room").textContent="Volver a intentar";}
    finally{making=false;$("prepare-room").disabled=false;entryPending(false);}
  }
  async function begin(){
    const supported=await auth();
    resumeLink();
    if(!supported||mode)return supported;
    if(valid(currentCode)&&hostParam){
      entryPending(true);status("Preparando la sala…");
      try{showRoom(await call("host",{},{code:currentCode}),"host");status("");}catch(e){status(message(e));}
      finally{entryPending(false);}
    }else if(chosen&&!autoAttempt){autoAttempt=true;await setupRoom(chosen);}
    return supported;
  }
  $("load-host").addEventListener("click",async()=>{status("Comprobando la sesión…");const ok=await begin();if(!ok)status("Entra a Mi perfil con tu correo o Google y vuelve a esta pestaña.");});
  $("profile").target="_blank";$("profile").rel="noopener";
  $("host-form").addEventListener("submit",async ev=>{ev.preventDefault();await setupRoom(chosen||playable.find(a=>a.id===$("activity").value));});
  $("leave").addEventListener("click",showEntry);
  $("project-qr").addEventListener("close",()=>{
    $("room-content").querySelector('[data-action="project"]')?.focus({preventScroll:true});
  });
  $("room-content").addEventListener("click",async ev=>{
    const target=ev.target.closest("button");
    if(!target||busy||!state)return;
    const action=target.dataset.action;
    const markShared=()=>{
      if(!inviteShared&&mode==="host"&&state.phase==="lobby"){
        inviteShared=true;
        $("room-content").querySelector(".host-guide").outerHTML=hostGuide(state,state.players.filter(p=>p.online).length);
      }
    };
    if(action==="project"){
      const original=$("room-qr"), canvas=$("screen-qr");
      if(original?.hidden||!original?.width)return;
      canvas.width=original.width;canvas.height=original.height;
      canvas.getContext("2d").drawImage(original,0,0);
      $("project-code").textContent=code;
      $("project-qr").showModal();
      markShared();
      return;
    }
    if(action==="read"){
      const english=String(state.activity||"").startsWith("ca-english-");
      const intro=[state.question?.hint,state.question?.prompt].filter(Boolean);
      const options=state.question?.options||[];
      window.ChisVoice?.stop();
      const start=window.ChisVoice?.speak((english?intro:[...intro,...options]).join(". "),{lang:"es-CO",character:"chispita",rate:.88});
      const end=english&&options.length&&window.ChisVoice?.speak(options.join(" … "),{lang:"en-US",character:"chispita",rate:.84,queue:true});
      if(!start&&!end)notice("La voz no está disponible. Puedes leer la pregunta en pantalla.");
      return;
    }
    if(action==="copy"||action==="copy-code"||action==="share"){
      const u=roomURL(code).href;
      if(action==="share"){
        try{await navigator.share({title:state.title,text:"Entra a nuestra sala de Chispas. Código: "+code,url:u});markShared();}catch(e){if(e.name!=="AbortError")notice("Puedes usar Copiar enlace.");}
        return;
      }
      const value=action==="copy"?u:code;
      try{await navigator.clipboard.writeText(value);markShared();notice(action==="copy"?"Enlace copiado.":"Código copiado.");}
      catch{const input=$("join-link");if(action==="copy"&&input){input.focus();input.select();notice("El enlace está seleccionado. Cópialo con el teclado.");}else window.prompt("Copia el código de la sala",value);}
      return;
    }
    if(action==="delete"&&!window.confirm("¿Borrar esta sala y todos sus resultados?"))return;
    if(action==="finish"&&!window.confirm("¿Finalizar la sala ahora? Finalizar cierra el juego. No borra los resultados."))return;
    const guest=target.dataset.answer!==undefined;
    if(!guest&&!["advance","finish","delete"].includes(action))return;
    busy=true;target.disabled=true;
    const version=authVersion;
    try{
      const out=await(guest?call("answer",{turn:state.turn,choice:Number(target.dataset.answer)}):
        action==="delete"?call("delete"):call("move",{step:action,phase:state.phase,turn:state.turn}));
      if(version!==authVersion)return;
      if(out.deleted){save(localHost,null);showEntry();status("Sala y resultados eliminados.");return;}
      update(out);notice("");
    }catch(e){if(version===authVersion)notice(message(e));}finally{if(version===authVersion)busy=false;target.disabled=false;}
  });
  window.addEventListener("storage",event=>{if(event.key?.startsWith("sb-")&&!mode&&!lockedRoute&&(!valid(currentCode)||hostParam))void begin();});
  if(valid(currentCode)&&!hostParam){
    $("code").value=currentCode;
    if(read(guestKey(currentCode)))join(currentCode).catch(e=>status(message(e)));
  }else if(!lockedRoute)void begin();
})();
