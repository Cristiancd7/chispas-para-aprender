"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const base = "https://bouatyeubhkwytexmlyq.supabase.co";
  const apikey = "sb_publishable_wIGIV8Ff3OsFOeMwFpLejQ_cGQDGmiu";
  const html = t => String(t??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const read = (key) => {try{return localStorage.getItem(key);}catch{return null;}};
  const save = (key,value) => {try{value?localStorage.setItem(key,value):localStorage.removeItem(key);}catch{}};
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
    if(q.kind==="order"){
      const order=q.answer.join(" → "), variants=[q.options.join(" → "),order,[...q.answer].reverse().join(" → ")];
      const options=[...new Set(variants)];
      if(!options.includes(order)||options.length<2)return null;
      return {prompt:q.prompt,hint:q.hint||"",options,answer:options.indexOf(order),visual:q.visual};
    }
    if(q.kind!=="choice")return null;
    const options=[...q.options];return {prompt:q.prompt,hint:q.hint||"",options,answer:options.indexOf(q.answer),visual:q.visual};
  }
  const playable=classroom.games.map(g=>({...g,questions:g.questions.map(makeQuestion).filter(q=>q&&q.answer>=0)})).filter(a=>a.questions.length);
  $("activity").innerHTML=classroom.groups.map(g=>`<optgroup label="${html(g.title)}">${playable.filter(a=>a.category===g.key).map(a=>`<option value="${html(a.id)}">${html(a.title)}</option>`).join("")}</optgroup>`).join("");
  if(organizer){
    const chosen=playable.find(a=>a.id===preferred);
    $("entry-title").textContent="Organiza una sala para tu clase";
    $("entry-intro").hidden=false;
    $("entry-intro").textContent=chosen?"Juego elegido: "+chosen.title+". Desde la sala verás el código, quién entró y los resultados.":"Este juego está disponible para practicar por separado. Para crear una sala en vivo, elige uno de los juegos compatibles.";
    $("entry-grid").classList.add("organizer-only");
    $("join-form").hidden=true;
    $("practice").hidden=false;
    const practice=new URL("./",location.href);practice.searchParams.set("actividad",activityKey);
    $("practice-link").href=practice.href;
    if(chosen)$("activity").value=preferred;
    else {const empty=new Option("Selecciona un juego para la sala","",true,true);empty.disabled=true;$("activity").prepend(empty);$("activity").required=true;}
  }
  let client=null,profile=null,authPending=null,state=null,mode="",code="",token=null,timer=null,stamp="",busy=false,lastNotice="",authVersion=0;
  const errors={sign_in:"Inicia sesión como docente.",invalid:"No pudimos preparar ese juego.",not_found:"No encontramos esa sala. Revisa el código o pide uno nuevo.",room_limit:"Tienes varias salas guardadas. Borra una sala anterior antes de abrir otra.",not_joined:"Vuelve a entrar con el código de tu sala.",started:"La sala ya empezó. Pídele al docente un código nuevo.",full:"Esta sala llegó al límite de 60 jugadores.",round_changed:"El reto cambió. Estamos actualizando la pantalla.",no_players:"Espera que entre al menos un jugador."};
  function status(text){$("status").textContent=text||"";}
  async function auth(){
    if(authPending)return authPending;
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
      $("host-label").textContent=profile?"Elige un juego, comparte el código y empieza cuando esté la clase.":"Inicia sesión en Mi perfil, luego vuelve a esta pestaña.";
      return profile;
    })();
    try{return await authPending;}finally{authPending=null;}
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
    const u=new URL("sala.html",location.href);u.searchParams.set("sala",c);
    if(teacher)u.searchParams.set("docente","1");return u;
  };
  const message=e=>errors[e.message]||(e.message==="install"?"La función de salas todavía no está disponible.":"No se pudo conectar. Revisa la señal y vuelve a intentar.");
  function showRoom(next,role){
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
  async function join(c){
    const existing=read(guestKey(c)), t=existing||crypto.randomUUID();
    const out=await call("join",{},{code:c,token:t});
    save(guestKey(c),t);token=t;showRoom(out,"guest");status("");
  }
  function drawQR(value){
    const cn=$("room-qr");if(!cn)return;
    try{
      const qr=qrcode(0,"M");qr.addData(value,"Byte");qr.make();
      const n=qr.getModuleCount(), scale=5;cn.width=cn.height=(n+8)*scale;
      const x=cn.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,cn.width,cn.height);x.fillStyle="#251443";
      for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(qr.isDark(i,j))x.fillRect((j+4)*scale,(i+4)*scale,scale,scale);
    }catch{cn.hidden=true;}
  }
  const marks={pera:"🍐",manzana:"🍎",uva:"🍇",taza:"☕",pelota:"⚽",libro:"📖",mochila:"🎒",casa:"🏠",luna:"🌙",sol:"☀️",flor:"🌼",nube:"☁️",mano:"✋",corazón:"💜",pez:"🐟",pato:"🦆",mariposa:"🦋",conejo:"🐇",círculo:"🟣"};
  function scene(v){
    const rows=v?.rows||[v?.items||[]];
    if(!Array.isArray(rows)||!rows.some(r=>Array.isArray(r)&&r.some(x=>Object.hasOwn(marks,x))))return "";
    const trim=rows.slice(0,3).map(r=>Array.isArray(r)?r.slice(0,7):[]);
    const label=(trim.length>1?trim.map((r,i)=>"Fila "+(i+1)+": "+r.map(x=>x||"casilla vacía").join(", ")):trim.map(r=>r.join(", "))).join(". ");
    return `<div class="scene" role="img" aria-label="${html(label)}">${trim.map(r=>`<div aria-hidden="true">${r.map(x=>`<span>${marks[x]||"□"}</span>`).join("")}</div>`).join("")}</div>`;
  }
  const pName=n=>"Chispa "+n;
  const active=s=>s.phase==="playing"||s.phase==="review";
  function question(s,guest){
    const q=s.question;if(!q)return "";
    return `<article class="box room-question"><p class="kicker">Reto ${s.turn+1} de ${s.total}</p><h2>${html(q.prompt)}</h2>${q.hint?`<p class="hint">${html(q.hint)}</p>`:""}
      ${scene(q.visual)}<div class="option-grid">${q.options.map((t,i)=>guest&&s.phase==="playing"&&!s.answered?`<button type="button" data-answer="${i}" data-focus="answer-${i}">${html(t)}</button>`:`<p class="pill ${s.phase==="review"&&i===q.answer?"correct":""}">${html(t)}${s.phase==="review"&&i===q.answer?" ✓":""}</p>`).join("")}</div>
      <div class="actions"><button type="button" data-action="read" data-focus="read">Escuchar reto</button></div>${guest&&s.answered&&s.phase==="playing"?'<p><strong>Respuesta guardada.</strong> Espera al docente.</p>':""}</article>`;
  }
  function hostView(s){
    const online=s.players.filter(p=>p.online).length;
    const answered=s.players.filter(p=>p.answered).length;
    const link=roomURL(s.code).href;
    const label={lobby:"Empezar juego",playing:"Cerrar respuestas",review:s.turn+1===s.total?"Ver resultados finales":"Siguiente reto"}[s.phase];
    const summary=s.tally?.length?`<div class="box"><h3>Resultados por reto</h3>${s.tally.map(t=>`<p>Reto ${t.turn}: ${t.correct} aciertos de ${t.answers} respuestas.</p>`).join("")}</div>`:"";
    return `<div class="grid"><div>
      ${s.phase==="lobby"?`<div class="box room-question"><h2>Invita a tu clase</h2><div class="code">${s.code}</div><canvas id="room-qr" class="qr" role="img" aria-label="QR para unirse a la sala"></canvas><button type="button" data-action="copy" data-focus="copy">Copiar enlace para la clase</button><p class="quiet">Comparte este código o QR. Los apodos se asignan automáticamente.</p></div>`:""}
      ${active(s)?question(s,false):""}${summary}
      <div class="actions">${label?`<button type="button" class="primary" data-action="advance" data-focus="advance">${label}</button>`:""}
      ${s.phase==="lobby"?"":s.phase!=="done"?'<button type="button" data-action="finish" data-focus="finish">Finalizar sala</button>':""}
      <button class="danger" type="button" data-action="delete" data-focus="delete">Borrar sala y resultados</button></div></div>
      <aside class="box"><h2>Participantes</h2><p>${online} en línea de ${s.players.length} registrados${active(s)?` · ${answered} ya respondieron`:""}</p>
      ${s.players.length?`<div class="table"><table><caption class="screen-only">Resultados privados de la clase</caption><thead><tr><th>Jugador</th><th>Conexión</th><th>Respuestas</th><th>Aciertos</th></tr></thead><tbody>${s.players.map(p=>`<tr><th scope="row">${pName(p.number)}</th><td class="${p.online?"in":"out"}">${p.online?"En línea":"Ausente"}</td><td>${p.total}</td><td>${p.correct}</td></tr>`).join("")}</tbody></table></div>`:"<p>Cuando alguien entre, aparecerá aquí.</p>"}</aside></div>`;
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
    stamp=snapshot;
    $("mode").textContent=mode==="host"?"Panel del docente · "+s.code:pName(s.number)+" · Sala "+s.code;
    $("room-content").innerHTML=mode==="host"?hostView(s):guestView(s);
    if(mode==="host"&&s.phase==="lobby")drawQR(roomURL(s.code).href);
    if(focused)$("room-content").querySelector(`[data-focus="${CSS.escape(focused)}"]`)?.focus({preventScroll:true});
  }
  $("join-form").addEventListener("submit",async ev=>{
    ev.preventDefault();
    const c=$("code").value.trim().toUpperCase();if(!valid(c)){status("Escribe los ocho caracteres del código.");return;}
    const btn=ev.submitter;btn.disabled=true;status("Entrando a la sala…");
    try{await join(c);}catch(e){status(message(e));}finally{btn.disabled=false;}
  });
  $("practice-copy").addEventListener("click",async()=>{
    const url=$("practice-link").href;
    try{await navigator.clipboard.writeText(url);status("Enlace de práctica copiado.");}catch{window.prompt("Copia el enlace de práctica",url);}
  });
  $("load-host").addEventListener("click",async()=>{status("Comprobando la sesión…");const ok=await auth();resumeLink();status(ok?"":"Entra a Mi perfil con tu correo o Google y vuelve a esta pestaña.");});
  $("profile").target="_blank";$("profile").rel="noopener";
  $("host-form").addEventListener("submit",async ev=>{
    ev.preventDefault();
    const game=playable.find(a=>a.id===$("activity").value);if(!game)return;
    const btn=ev.submitter;btn.disabled=true;status("Creando la sala…");
    try{const created=await call("create",{activity:game.id,title:game.title,questions:game.questions});
      const next=await call("host",{},{code:created.code});showRoom(next,"host");notice("");status("");
    }catch(e){status(message(e));}finally{btn.disabled=false;}
  });
  $("leave").addEventListener("click",showEntry);
  $("room-content").addEventListener("click",async ev=>{
    const target=ev.target.closest("button");
    if(!target||busy||!state)return;
    const action=target.dataset.action;
    if(action==="read"){
      if(!("speechSynthesis" in window))return;
      speechSynthesis.cancel();const say=new SpeechSynthesisUtterance([state.question?.hint,state.question?.prompt,...(state.question?.options||[])].filter(Boolean).join(". "));say.lang="es-CO";speechSynthesis.speak(say);return;
    }
    if(action==="copy"){
      const u=roomURL(code).href;
      try{await navigator.clipboard.writeText(u);notice("Enlace copiado.");}catch{window.prompt("Copia el enlace de la sala",u);}
      return;
    }
    if(action==="delete"&&!window.confirm("¿Borrar esta sala y todos sus resultados?"))return;
    if(action==="finish"&&!window.confirm("¿Finalizar la sala ahora?"))return;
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
  window.addEventListener("storage",event=>{if(event.key?.startsWith("sb-")&&!mode&&(!valid(currentCode)||hostParam))auth().then(resumeLink);});
  if(valid(currentCode)&&!hostParam){
    $("code").value=currentCode;
    if(read(guestKey(currentCode)))join(currentCode).catch(e=>status(message(e)));
  }else{
    auth().then(async session=>{
      resumeLink();
      if(valid(currentCode)&&hostParam&&session){
        try{showRoom(await call("host",{},{code:currentCode}),"host");}catch(e){status(message(e));}
      }
    });
  }
})();
