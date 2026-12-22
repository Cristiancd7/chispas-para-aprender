(() => {
"use strict";
const {types,groups}=window.ChisStudioCatalog;
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const normalize=v=>String(v??"").normalize("NFKC").trim().toLowerCase();
const split=v=>String(v??"").split(/[|\n]+/).map(x=>x.trim()).filter(Boolean);
const aliases={anagram:"anagrama ordenar letras",wheel:"ruleta aleatoria",boxes:"abrecajas",reorder:"reordenar ordenar palabras filas",quiz:"cuestionario test",sort:"ordenar por grupo relacionar grupos",match:"une las parejas relacionar columnas",flash:"tarjetas flash", "draw-cards":"cartas al azar",cloze:"completar frase", "quiz-show":"concurso de preguntas","clear-match":"cada oveja con su pareja",hangman:"ahorcado",memory:"memoria memory parejas", "flip-cards":"fichas giratorias", "word-search":"sopa de letras",diagram:"mapa interactivo diagrama con etiquetas",crossword:"crucigrama",maze:"persecucion laberinto",mosaic:"acertijo visual adivinanza",moles:"aplastatopos",plane:"avion asterquiz naves",balloons:"explotaglobos",sequence:"orden correcto filas",observe:"observar y memorizar",wager:"cuestionario pierde o gana",magnets:"palabras magneticas",fruit:"fruta voladora",math:"generador de matematicas",binary:"emparejamiento o no si o no", "quick-sort":"clasificacion rapida",spell:"deletrea",write:"escribe la respuesta",jigsaw:"puzzle rompecabezas",pond:"froggy jumps", "letter-wheel":"ruleta de palabras", "video-quiz":"video quiz",dictation:"dictado",slides:"presentacion",dialogue:"dialogo"};
const duplicate=xs=>new Set(xs.map(normalize)).size!==xs.length;
const plain=x=>typeof x==="string"?x:"";
const letters=/^[\p{L}]+$/u;
const clone=x=>JSON.parse(JSON.stringify(x));
const blank=()=>({prompt:"",options:[],answer:""});
const engines=[
 ["ChisStudioAction","moles plane balloons fruit maze quiz-show wager true-false"],
 ["ChisStudioPuzzles","diagram word-search crossword mosaic spell hangman"],
 ["ChisStudioMedia","video-quiz dictation slides dialogue"],
 ["ChisStudioExtras","jigsaw pond letter-wheel"]
];
function mechanics(t){
 const id=t==="math"?"quiz":t==="binary"?"true-false-simple":t;
 const key=engines.find(([,list])=>list.split(" ").includes(id))?.[0]||"ChisStudioBasic";
 return [window[key],id];
}
function math(operation="suma",max=10,count=5){
 const random=n=>Math.floor(Math.random()*n);
 const questions=[];
 for(let i=0;i<count;i++){
  let a=1+random(max),b=1+random(max);
  if(operation==="resta"&&b>a)[a,b]=[b,a];
  const result=operation==="resta"?a-b:operation==="multiplica"?a*b:a+b;
  const candidates=[...new Set([result,Math.max(0,result-1),result+1,result+2])].slice(0,3);
  for(let j=candidates.length-1;j>0;j--){const k=random(j+1);[candidates[j],candidates[k]]=[candidates[k],candidates[j]];}
  questions.push({prompt:a+" "+({suma:"+",resta:"−",multiplica:"×"}[operation])+" "+b+" = ?",options:candidates.map(String),answer:String(result)});
 }
 return questions;
}
function imageOK(src){return /^assets\/studio-[\w.-]+\.(?:svg|png|jpg|webp)$/i.test(src||"")||/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src||"");}
function videoOK(src){return /^assets\/studio-[\w.-]+\.(?:mp4|webm)$/i.test(src||"")||/^data:video\/(?:mp4|webm);base64,[A-Za-z0-9+/=]+$/.test(src||"");}
function field(label,name,value,max=220,placeholder="",textarea=false){
 const attr=' data-field="'+name+'" maxlength="'+max+'" placeholder="'+esc(placeholder)+'"';
 return '<label>'+esc(label)+(textarea?'<textarea'+attr+' rows="2">'+esc(value)+'</textarea>':'<input type="text"'+attr+' value="'+esc(value)+'">')+'</label>';
}
const starters=[
 ["Sonidos iniciales","balloons","sol",[["Empieza por m","Mano","Pato","Sol"],["Empieza por l","Luna","Sopa","Mesa"],["Empieza por p","Pato","Gato","Dado"],["Empieza por s","Sol","Flor","Taza"]]],
 ["Explora el océano","pond","pez",[["¿Qué animal respira por branquias?","Pez","Delfín","Ballena"],["¿Qué necesita una tortuga marina para respirar?","Aire","Arena","Algas"],["¿Qué protege el cuerpo de un cangrejo?","Caparazón","Plumas","Pelo"]]],
 ["El mercado","quiz-show","manzana",[["Tienes 8 mangos y vendes 3. ¿Cuántos quedan?","5","11","6"],["Hay 3 bolsas de 4 peras cada una. ¿Cuántas peras hay?","12","7","9"],["Reparte 10 uvas por igual entre 2 personas.","5 por persona","4 por persona","6 por persona"]]],
 ["Acciones en inglés","memory","pelota",[["Jump","Saltar"],["Run","Correr"],["Read","Leer"],["Swim","Nadar"],["Write","Escribir"],["Sing","Cantar"]]],
 ["La huerta","sequence","flor",[["Ordena los pasos de la siembra.","Hacer un hueco","Poner la semilla","Cubrir con tierra","Regar un poco"],["Ordena el crecimiento.","Semilla","Brote","Planta con flores","Fruto"]]],
 ["Animales ocultos","word-search","gato",[["Maúlla","GATO"],["Salta en la laguna","SAPO"],["Tiene orejas largas y salta","CONEJO"],["Nada con aletas","PEZ"],["Tiene plumas y dice cuac","PATO"]]],
 ["Sílabas inversas","moles","árbol",[["¿Cómo empieza árbol?","ar","ra","al"],["¿Cómo empieza isla?","is","si","il"],["¿Cómo empieza alto?","al","la","ar"],["¿Cómo empieza antes?","an","na","en"]]],
 ["Cuidarnos en clase","maze","corazón",[["Una persona se cae. ¿Cómo ayudas?","Aviso a un adulto","Me río","Me voy"],["¿Qué haces si necesitas un lápiz?","Lo pido prestado","Lo tomo sin permiso","Lo escondo"],["Dos personas quieren hablar. ¿Qué propones?","Turnarnos","Gritar","Interrumpir"]]],
 ["El cielo","match","luna",[["Sol","Estrella cercana"],["Luna","Satélite de la Tierra"],["Tierra","Planeta donde vivimos"],["Telescopio","Instrumento para mirar objetos lejanos"]]],
 ["Construye frases","magnets","libro",[["Ordena la pregunta.","¿Dónde","está","mi libro?"],["Ordena la oración.","Las niñas","leen","un cuento."],["Arma la exclamación.","¡Qué","bonita","historia!"]]],
 ["Formas y pistas","plane","triángulo",[["Tengo tres lados.","Triángulo","Círculo","Cuadrado"],["Mi borde es curvo y no tengo esquinas.","Círculo","Triángulo","Cuadrado"],["Tengo cuatro lados iguales y cuatro ángulos rectos.","Cuadrado","Círculo","Triángulo"]]],
 ["Palabras del hogar","spell","casa",[["La usas para entrar","PUERTA"],["Por ella entra la luz","VENTANA"],["La usas para dormir","CAMA"],["Tiene patas y sirve para comer sobre ella","MESA"]]]
];
function makeStarter([title,template,,rows]){
 const mode=types[template].mode;
 return {title,template,items:rows.map(([prompt,...parts],i)=>{
 const options=mode==="choice"||mode==="order"?parts.slice():[];
 if(mode==="choice")options.splice((i+1)%options.length,0,options.shift());
 return {prompt,answer:mode==="order"?"":parts[0],options};
 })};
}
function starterCards(){
 return '<section class="st-starters"><h3>Listas para adaptar</h3><p>Elige una actividad, cambia las preguntas y prueba cómo se juega.</p><div class="st-quick">'+starters.map(([title,id,art,rows],i)=>'<button type="button" data-act="starter" data-pick="'+i+'">'+(typeof wordArtMarkup==="function"?wordArtMarkup(art):"")+'<span><b>'+title+'</b><small>'+esc(types[id].title)+' · '+rows.length+' retos</small></span></button>').join("")+'</div></section>';
}
function draftSlide(q,i){
 const chips=q.options?.length?q.options:q.answer?[q.answer]:[];
 return '<div class="preview-live"><b>'+esc(q.prompt||"Aquí aparecerá tu reto")+'</b><div>'+chips.map(t=>'<span class="'+(t===q.answer?'is-key':'')+'">'+esc(t)+'</span>').join("")+'</div></div>';
}
function refreshSlide(el,q,i){const node=el.querySelector('.preview-live');if(node)node.outerHTML=draftSlide(q,i);}

function main(root,getSession){
 const $=s=>root.querySelector(s);
 const st={step:"pick",tier:"all",group:"all",search:"",order:"recommended",draft:null,id:null,quota:null,shelf:[],visible:[6,6],identity:null,load:0,dirty:false,gameBack:"pick",busy:false};
 let dispose=null;
 const btn=(action,label,main=false,attrs="")=>'<button type="button" class="st-btn'+(main?' st-btn-main':'')+'" data-act="'+action+'" '+attrs+'>'+esc(label)+'</button>';
 root.innerHTML='<section class="st-hero"><div><p class="st-over">Chispas · Taller docente</p><h2 id="st-heading">Estudio de actividades</h2><p>Elige cómo van a jugar, escribe tus retos y pruébalos antes de guardarlos.</p></div><div class="st-plan" id="st-plan" role="status"></div></section>'+
 '<ol class="st-steps" aria-label="Pasos para crear una actividad"><li data-step="pick"><span>1</span> Plantilla</li><li data-step="edit"><span>2</span> Contenido</li><li data-step="play"><span>3</span> Probar</li></ol>'+
 '<div id="st-pick"><div id="st-owned" class="st-section" hidden></div>'+starterCards()+'<div class="st-layout"><aside class="st-side" aria-label="Filtros de plantillas"><h3 class="st-sidehead">Busca a tu manera</h3><p class="st-hint st-sidecopy">Filtra por tema o nivel.</p><div class="st-tool-inputs">'+
 '<label>Busca una plantilla<input id="st-search" type="search" autocomplete="off" placeholder="Ej. memoria, dictado, palabras"></label>'+
 '<label>Familia<select id="st-group"><option value="all">Todas las familias</option>'+Object.entries(groups).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join("")+'</select></label>'+
 '<label>Orden<select id="st-order"><option value="recommended">Recomendadas</option><option value="alpha">A – Z</option></select></label></div>'+
 '<div class="st-sorters st-filter-group" role="group" aria-label="Nivel"><button type="button" class="st-btn" data-tier="all">Todas</button><button type="button" class="st-btn" data-tier="0">Básicas</button><button type="button" class="st-btn" data-tier="1">Avanzadas</button></div>'+
 '</aside><section class="st-cardmain" aria-labelledby="st-catalog-title"><header><h3 id="st-catalog-title">Elige una plantilla</h3><p id="st-count" class="st-hint" role="status"></p></header><div id="st-list"></div></section></div></div>'+
 '<section id="st-edit" class="st-section st-author" hidden></section>'+
 '<section id="st-play" class="st-section st-player" hidden><div class="st-actions">'+btn("return","Volver")+'</div><h3 id="st-game-title" tabindex="-1"></h3><div id="st-game"></div><p id="st-game-outcome" class="st-status" role="status"></p></section>'+
 '<p id="st-status" class="st-status" role="status"></p>';
 const status=(text="")=>{$("#st-status").textContent=text;};
 const session=()=>getSession?.()||{};
 const updateIdentity=()=>{
   const s=session(), id=s.user?.id||null;
   if(id===st.identity)return;
   st.identity=id;st.quota=null;st.shelf=[];st.id=null;st.draft=null;st.dirty=false;st.load++;
   if(st.step!=="pick")go("pick");
 };
 function showPlan(){
   let title="Vista de prueba",copy="Prueba todos los formatos. El plan previsto incluye tres creaciones gratis; el guardado y los pagos aún no están activos.";
   if(st.quota?.plan==="pro"){title="Acceso Pro";copy="Guardado sin límite de creaciones nuevas.";}
   else if(st.quota?.plan==="free"){
     title=(st.quota.remaining??0)+" de "+st.quota.free_limit+" creaciones gratis disponibles";
     copy=st.quota.remaining>0?"Pruébalas en cualquier plantilla. Editar una actividad ya guardada no usa cupo.":"Puedes editar tus actividades y probar ejemplos. El pago de Pro no está disponible aquí.";
   } else if(st.busy){title="Verificando tu plan";copy="Comprobando el guardado con tu cuenta.";}
   $("#st-plan").innerHTML="<strong>"+esc(title)+"</strong><p>"+esc(copy)+"</p>";
   const owned=$("#st-owned");
   owned.hidden=!st.shelf.length;
   owned.innerHTML=st.shelf.length?'<h3>Mis creaciones del Estudio</h3><div class="st-shelf">'+st.shelf.map(a=>btn("open",a.title||"Sin título",false,'data-id="'+esc(a.id)+'"')).join("")+"</div>":"";
 }
 async function refresh(){
   updateIdentity();
   const s=session();
   const epoch=++st.load;
   if(!s.user?.id||!s.client?.rpc){st.quota=null;st.busy=false;showPlan();return;}
   st.busy=true;showPlan();
   try{
     const a=await Promise.all([s.client.rpc("chispas_workshop_quota"),s.client.rpc("chispas_studio_list")]);
     if(epoch!==st.load)return;
     st.quota=a[0].error?null:a[0].data;
     st.shelf=a[1].error?[]:(Array.isArray(a[1].data)?a[1].data:[]);
   }catch{if(epoch===st.load){st.quota=null;st.shelf=[];}}
   finally{if(epoch===st.load){st.busy=false;showPlan();}}
 }
 function go(step){
   dispose?.();dispose=null;
   st.step=step;
   for(const id of ["pick","edit","play"])$("#st-"+id).hidden=id!==step;
   root.querySelectorAll("[data-step]").forEach(el=>el.dataset.step===step?el.setAttribute("aria-current","step"):el.removeAttribute("aria-current"));
   status();
   if(step==="pick"){$("#st-game").replaceChildren();renderCatalog();}
   if(step==="edit")renderEditor();
 }
 function renderCatalog(){
   const term=normalize(st.search).normalize("NFD").replace(/\p{M}/gu,"");
   let list=Object.values(types).filter(t=>(st.tier==="all"||+st.tier===t.tier)&&(st.group==="all"||st.group===t.group)&&
    normalize(t.title+" "+t.description+" "+t.id+" "+(aliases[t.id]||"")).normalize("NFD").replace(/\p{M}/gu,"").includes(term));
   if(st.order==="alpha")list=list.sort((a,b)=>a.title.localeCompare(b.title,"es"));
   $("#st-count").textContent=list.length+" "+(list.length===1?"plantilla":"plantillas");
   root.querySelectorAll("[data-tier]").forEach(el=>{const on=el.dataset.tier===st.tier;el.classList.toggle("st-btn-main",on);el.setAttribute("aria-pressed",String(on));});
   const card=t=>'<article class="st-card" data-group="'+t.group+'"><div class="st-art st-art-illustrated" aria-hidden="true">'+(window.ChisStudioArt?.render(t.id)||'<span>'+esc(t.glyph)+'</span>')+'</div><div class="st-card-copy"><p class="st-tag">'+esc(groups[t.group])+'</p><h4>'+esc(t.title)+'</h4><p>'+esc(t.description)+'</p></div><div class="st-card-actions">'+btn("adapt","Adaptar ejemplo",true,'data-template="'+t.id+'" aria-label="Adaptar ejemplo: '+esc(t.title)+'"')+btn("choose","En blanco",false,'data-template="'+t.id+'" aria-label="Crear: '+esc(t.title)+'"')+btn("example","Ver ejemplo",false,'data-template="'+t.id+'" aria-label="Ver ejemplo: '+esc(t.title)+'"')+'</div></article>';
   $("#st-list").innerHTML=list.length?[0,1].map(i=>{
     const g=list.filter(x=>x.tier===i);const shown=g.slice(0,st.visible[i]);return g.length?'<section class="st-section"><h3>'+ (i?"Avanzadas":"Básicas") +'</h3><div class="st-grid">'+shown.map(card).join("")+"</div>"+(shown.length<g.length?'<div class="st-pager">'+btn("more","Ver más "+(i?"avanzadas":"básicas"),false,'data-more="'+i+'"')+'<small>'+shown.length+' de '+g.length+'</small></div>':"")+"</section>":"";
   }).join(""):'<p class="st-callout">No encontramos plantillas con esa búsqueda. Prueba otra palabra o quita los filtros.</p>';
 }
 function start(t,example=false){
   if(st.dirty&&!confirm("¿Cambiar de plantilla? Los cambios que no guardaste se perderán."))return;
   st.id=null;st.dirty=false;
   const examples=t.mode==="math"?math():clone(t.examples);
   st.draft={title:example?t.title:"",template:t.id,items:example?examples:[blank()]};
   if(example){st.gameBack="pick";run({...st.draft},true);}
   else {go("edit");$("#st-title").focus();}
 }
 function mediaMarkup(q,kind){
   const img=q.image;
   const pins=Array.isArray(q.labels)?q.labels:[];
   const list=pins.map((x,i)=>'<span class="st-pin" aria-hidden="true" style="left:'+Number(x.x)+'%;top:'+Number(x.y)+'%">'+(i+1)+'</span>').join("");
   return '<label>Ilustración '+(kind==="slides"?"(opcional)":"")+'<input type="file" data-file="image" accept="image/png,image/jpeg,image/webp"></label>'+
     (imageOK(img)?'<figure class="st-preview-figure" '+(kind==="diagram"?'data-map=""':'')+'><img alt="Previsualización de la ilustración" src="'+esc(img)+'">'+list+'</figure>'+btn("remove-image","Quitar ilustración"):"");
 }
 const selectLang=q=>'<label>Idioma de lectura<select data-field="lang"><option value="es-CO">Español</option><option value="en-US" '+(q.lang==="en-US"?"selected":"")+'>Inglés</option></select></label>';
 function row(q,i,t){
   const m=t.mode, needPrompt=!["deck","puzzle","math"].includes(m);
   let html=needPrompt?field(m==="pair"?"Anverso o palabra":m==="slides"?"Título de la diapositiva":m==="dialogue"?"Texto del turno":"Consigna o pista","prompt",q.prompt,300,"Escribe aquí",m==="dialogue"):"";
   const inputOpt=(label,hint="")=>field(label,"options",q.options?.join("\n")||"",1300,hint,true);
   const inputAnswer=(label,hint="")=>field(label,"answer",q.answer,["slides","dictation"].includes(m)?450:180,hint,m==="slides");
   if(["choice","observe","image","video","math","cloze"].includes(m))html+='<div class="st-fields">'+inputOpt(m==="observe"?"Distractores, uno por línea":"Opciones, una por línea",m==="cloze"?"Incluye la palabra correcta":"Ej. manzana") + inputAnswer(m==="observe"?"Elemento que se verá":"Respuesta correcta")+"</div>";
   if(m==="order")html+=inputOpt("Piezas en el orden correcto, una por línea","Primera pieza\nSegunda pieza")+'<p class="st-hint">El juego mezclará estas piezas. No necesitas escribir el orden dos veces.</p>';
   if(m==="word"||m==="pair"||m==="deck"||m==="slides")html+=inputAnswer(m==="pair"?"Reverso, pareja o definición":m==="deck"?"Contenido secreto":m==="slides"?"Contenido de la diapositiva":"Respuesta");
   if(m==="tf")html+='<label>Respuesta correcta<select data-field="answer"><option value="">Selecciona una opción</option><option '+(q.answer==="Verdadero"?"selected":"")+'>Verdadero</option><option '+(q.answer==="Falso"?"selected":"")+'>Falso</option></select></label>';
   if(m==="wheel-letters")html+='<div class="st-fields">'+field("Letra inicial","letter",q.letter,1,"Ej. L")+inputAnswer("Respuesta")+"</div>";
   if(m==="dictation")html+=inputAnswer("Texto que se va a dictar")+selectLang(q);
   if(m==="dialogue")html+='<div class="st-fields">'+field("Nombre o rol","speaker",q.speaker,48,"Ej. Lina")+selectLang(q)+"</div>";
   if(m==="video")html+='<label>Segundo en el que se pausa<input type="number" data-field="time" min="0" max="3600" step="0.1" value="'+esc(q.time??"")+'"></label>';
   if(["diagram","image","puzzle","slides"].includes(m))html+=mediaMarkup(q,m);
   if(m==="diagram"){
     html+='<p class="st-hint">Pulsa sobre la imagen para ubicar un pin. También puedes escribir sus coordenadas entre 0 y 100.</p>';
     html+=(q.labels||[]).map((l,j)=>'<div class="st-fields st-label-row" data-label="'+j+'">'+field("Etiqueta "+(j+1),"labelText",l.text,90)+
     '<div class="st-actions"><label>X %<input type="number" min="0" max="100" data-field="labelX" value="'+esc(l.x)+'"></label><label>Y %<input type="number" min="0" max="100" data-field="labelY" value="'+esc(l.y)+'"></label>'+btn("remove-pin","Quitar pin")+'</div></div>').join("")+btn("add-pin","Añadir pin");
   }
   if(m==="puzzle"||m==="deck"||m==="math")html=field(m==="deck"?"Pista o nombre de la carta (opcional)":"Consigna (opcional)","prompt",q.prompt)+html;
   return '<fieldset class="st-row" data-row="'+i+'"><legend>'+({slides:"Diapositiva",dialogue:"Turno",diagram:"Ilustración",deck:"Ficha"}[m]||"Reto")+" "+(i+1)+'</legend>'+draftSlide(q,i)+html+'<div class="st-actions">'+(i>0?btn("up","↑ Subir"):"")+(i+1<st.draft.items.length?btn("down","↓ Bajar"):"")+'</div>'+
    (st.draft.items.length>1?'<div class="st-actions">'+btn("remove","Quitar",false,'aria-label="Quitar elemento '+(i+1)+'"')+"</div>":"")+"</fieldset>";
 }
 function renderEditor(){
   const a=st.draft,t=types[a.template];
   const capped=st.quota?.plan==="free"&&st.quota.remaining<=0&&!st.id;
   const cap=(t.mode==="diagram"||t.mode==="puzzle")?1:(["word-search","crossword"].includes(t.id)?16:20);
   $("#st-edit").innerHTML='<div class="st-actions">'+btn("catalog","Volver a plantillas")+'</div><h3>'+esc(t.title)+'</h3><p class="st-hint">'+esc(t.description)+'</p>'+
   (capped?'<p class="st-callout">Ya usaste tus tres creaciones gratis. Puedes probar el ejemplo o editar una de tus actividades guardadas.</p>':'')+
   '<form class="st-form" novalidate><div class="st-fields"><label>Título de tu actividad<input type="text" maxlength="100" id="st-title" value="'+esc(a.title)+'" placeholder="Ej. Aventuras con las vocales"></label></div>'+
   (t.mode==="math"?'<div class="st-fields"><label>Operación<select id="st-math-op"><option value="suma">Suma</option><option value="resta">Resta</option><option value="multiplica">Multiplicación</option></select></label><label>Números hasta <select id="st-math-max"><option>10</option><option>20</option><option>50</option></select></label></div>'+btn("generate","Generar cinco ejercicios"):'')+
   (t.mode==="video"?'<label>Video MP4 o WebM (hasta 450 KB)<input data-field="video" data-file="video" type="file" accept="video/mp4,video/webm"></label>'+(videoOK(a.video)?'<p class="st-hint">Video adjunto listo.</p>':'<p class="st-hint">Usa un clip breve. No se incrustan reproductores externos.</p>'):'')+
   '<div class="st-rows">'+a.items.map((q,i)=>row(q,i,t)).join("")+'</div><div class="st-actions">'+
   (cap>1?btn("add","Agregar",false,a.items.length>=cap?"disabled":""):"")+btn("sample","Cargar ejemplo")+
   '</div><div class="st-actions">'+btn("preview","Probar actividad",true)+btn("save",st.id?"Guardar cambios":"Guardar actividad",false,capped?"disabled":"")+"</div></form>";
 }
 function validate(a){
   const t=types[a.template],m=t.mode;
   if(!a.title.trim())return "Ponle un título a tu actividad.";
   if(!Array.isArray(a.items)||!a.items.length||a.items.length>20)return "Agrega entre 1 y 20 elementos.";
   if(["word-search","crossword"].includes(t.id)&&a.items.length<2)return "Añade al menos dos palabras.";
   if(["match","clear-match","memory","observe"].includes(t.id)&&a.items.length<2)return "Añade al menos dos elementos para jugar.";
   if(["word-search","crossword"].includes(t.id)&&duplicate(a.items.map(q=>normalize(q.answer).normalize("NFD").replace(/\p{M}/gu,""))))return "No repitas palabras en la cuadrícula.";
   if(t.id==="letter-wheel"&&duplicate(a.items.map(q=>q.letter||"")))return "Usa cada letra una sola vez.";
   if(m==="video"&&!videoOK(a.video))return "Adjunta un video MP4 o WebM válido.";
   let clock=-1;
   for(const [i,q] of a.items.entries()){
     const prefix="Elemento "+(i+1)+": ";
     if(!["deck","puzzle"].includes(m)&&!q.prompt?.trim()&&m!=="dictation")return prefix+"escribe una consigna o un texto.";
     if(["pair","deck","slides","word","cloze","video","choice","image","wheel-letters","dictation","math"].includes(m)&&!q.answer?.trim())return prefix+"completa la respuesta o el contenido.";
     if(["choice","cloze","math","video"].includes(m)||(m==="image"&&q.options?.length)){
       const max=["plane","pond"].includes(t.id)?3:6;
       if(!q.options||q.options.length<2||q.options.length>max||duplicate(q.options))return prefix+"usa entre 2 y "+max+" opciones distintas.";
       if(!q.options.some(x=>normalize(x)===normalize(q.answer)))return prefix+"la respuesta correcta debe coincidir con una opción.";
     }
     if(m==="order"&&(q.options.length<2||q.options.length>12))return prefix+"escribe entre 2 y 12 piezas.";
     if(m==="observe"&&(!q.options.length||duplicate(q.options)||q.options.some(x=>normalize(x)===normalize(q.answer))))return prefix+"añade distractores distintos a lo observado.";
     if(m==="tf"&&!["Verdadero","Falso"].includes(q.answer))return prefix+"elige Verdadero o Falso.";
     if(m==="video"){if(q.time===""||!Number.isFinite(+q.time)||+q.time<0||+q.time>3600||+q.time<=clock)return prefix+"escribe un segundo válido, posterior al anterior.";clock=+q.time;}
     if(["diagram","image","puzzle"].includes(m)&&!imageOK(q.image))return prefix+"adjunta una ilustración.";
     if(m==="slides"&&q.image&&!imageOK(q.image))return prefix+"la ilustración no es compatible.";
     if(m==="diagram"&&(!Array.isArray(q.labels)||!q.labels.length||q.labels.some(p=>!p.text?.trim()||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<0||p.x>100||p.y<0||p.y>100)||duplicate((q.labels||[]).map(x=>x.text))))return prefix+"añade pines con nombres distintos y coordenadas válidas.";
     if(m==="dialogue"&&!q.speaker?.trim())return prefix+"escribe quién habla.";
     if(["word-search","crossword","spell","hangman"].includes(t.id)&&(q.answer.length<2||q.answer.length>(["word-search","crossword"].includes(t.id)?18:24)||!letters.test(q.answer)))return prefix+"usa una sola palabra de 2 a "+(["word-search","crossword"].includes(t.id)?"18":"24")+" letras.";
     if(m==="wheel-letters"&&(!/^[A-ZÑ]$/i.test(q.letter||"")||!normalize(q.answer).normalize("NFD").replace(/(?<!n)\p{M}/gu,"").startsWith(normalize(q.letter).normalize("NFD"))))return prefix+"la respuesta debe empezar por la letra elegida.";
   }
   if(new TextEncoder().encode(JSON.stringify(a)).length>745000)return "La actividad pesa demasiado para guardarla. Usa imágenes más ligeras o un video más corto.";
   return "";
 }
 function engineItems(a){
   if(a.template==="video-quiz")return a.items.map(q=>({...q,time:+q.time,video:a.video}));
   if(a.template==="sort"||a.template==="quick-sort")return a.items;
   return a.items;
 }
 function run(a,example=false){
   const t=types[a.template],[engine,id]=mechanics(t.id);
   if(!engine?.mount){status("El reproductor aún no terminó de cargar.");return;}
   go("play");
   $("#st-game-title").textContent=example?"Ejemplo: "+t.title:a.title;
   $("#st-game-outcome").textContent="";
   try{
     dispose=engine.mount($("#st-game"),{type:id,items:engineItems(a),onComplete:r=>{
       $("#st-game-outcome").textContent=example?"Ejemplo terminado. Puedes volver a las plantillas y crear el tuyo.":"Vista previa terminada. Vuelve al editor para guardar.";
     }});
   }catch{ $("#st-game").replaceChildren();status("No pudimos iniciar este juego. Revisa el contenido y vuelve a intentarlo."); }
   $("#st-game-title").focus();
 }
 async function save(button){
   const a=st.draft;const error=validate(a);if(error){status(error);return;}
   const s=session();
   if(!s.user?.id||!st.quota||!s.client?.rpc){status("Probaste la actividad, pero el guardado en cuenta todavía no está disponible. No se ha consumido ningún cupo.");return;}
   if(!st.id&&st.quota.plan==="free"&&st.quota.remaining<=0){status("Alcanzaste el límite de creaciones gratis. Tus actividades ya guardadas siguen disponibles.");return;}
   // Retain the same UUID on uncertain responses; a retry cannot charge a second credit.
   if(!st.saveId||st.savedObject!==a){st.saveId=st.id||crypto.randomUUID();st.savedObject=a;}
   const id=st.saveId, uid=s.user.id;
   button.disabled=true;status("Guardando de forma privada…");
   try{
     const out=await s.client.rpc("chispas_studio_save",{p_id:id,p_payload:a});
     if(session().user?.id!==uid||st.draft!==a)return;
     if(out.error)throw out.error;
     st.id=id;st.dirty=false;st.quota=out.data;
     status("Actividad guardada en tu cuenta.");showPlan();await refresh();
   }catch(e){
     if(session().user?.id===uid&&st.draft===a)status(/quota_reached/i.test(e?.message||"")?"Alcanzaste el límite de tres creaciones gratis.": "No se confirmó el guardado. Conserva esta pantalla y vuelve a intentarlo.");
   }finally{if(button.isConnected)button.disabled=false;}
 }
 async function open(button){
   const s=session(),id=button.dataset.id;
   if(!s.user?.id||!s.client?.rpc)return;
   if(st.dirty&&!confirm("¿Abrir otra actividad y descartar estos cambios?"))return;
   status("Abriendo tu actividad…");
   try{
     const r=await s.client.rpc("chispas_studio_get",{p_id:id});
     if(session().user?.id!==s.user.id)return;
     if(r.error||!r.data?.items||!types[r.data?.template])throw Error();
     st.draft=clone(r.data);st.id=id;st.dirty=false;go("edit");$("#st-title").focus();
   }catch{status("No pudimos abrir esa actividad.");}
 }
 function newPin(x=50,y=50,q){
   if(!q?.image)return status("Añade una ilustración antes de ubicar un pin.");
   q.labels ||= [];
   if(q.labels.length>=10)return status("Puedes añadir hasta 10 pines por dibujo.");
   q.labels.push({text:"",x:Math.round(x),y:Math.round(y)});st.dirty=true;renderEditor();
   root.querySelector('.st-label-row:last-of-type input[data-field="labelText"]')?.focus();
 }
 function imageData(file){
   return new Promise((resolve,reject)=>{
     if(!/^(image\/(?:jpeg|png|webp))$/.test(file.type)||file.size>7e6)return reject(Error("Elige una imagen PNG, JPG o WebP de hasta 7 MB."));
     const url=URL.createObjectURL(file),pic=new Image();
     pic.onerror=()=>{URL.revokeObjectURL(url);reject(Error("No se pudo abrir la imagen."));};
     pic.onload=()=>{try{
       const c=document.createElement("canvas"), scale=Math.min(1,640/Math.max(pic.width,pic.height));
       c.width=Math.max(1,Math.round(pic.width*scale));c.height=Math.max(1,Math.round(pic.height*scale));
       c.getContext("2d").drawImage(pic,0,0,c.width,c.height);
       const result=c.toDataURL("image/webp",.74);
       if(!imageOK(result)||result.length>400000)throw Error("La imagen pesa demasiado.");
       resolve(result);
     }catch(e){reject(e);}finally{URL.revokeObjectURL(url);}};
     pic.src=url;
   });
 }
 function videoData(file){
   return new Promise((resolve,reject)=>{
     if(!/^video\/(mp4|webm)$/.test(file.type)||file.size>450000)return reject(Error("Usa un MP4 o WebM de hasta 450 KB."));
     const r=new FileReader();
     r.onerror=()=>reject(Error("No se pudo leer el video."));
     r.onload=()=>videoOK(r.result)?resolve(r.result):reject(Error("Video no compatible."));
     r.readAsDataURL(file);
   });
 }
 $("#st-search").addEventListener("input",e=>{st.search=e.target.value;st.visible=[6,6];renderCatalog();});
 $("#st-group").addEventListener("change",e=>{st.group=e.target.value;st.visible=[6,6];renderCatalog();});
 $("#st-order").addEventListener("change",e=>{st.order=e.target.value;st.visible=[6,6];renderCatalog();});
 root.addEventListener("input",e=>{
   const a=st.draft;if(!a||e.target.type==="file")return;
   if(e.target.id==="st-title"){a.title=e.target.value;st.dirty=true;return;}
   const field=e.target.dataset.field,view=e.target.closest("[data-row]");if(!field||!view)return;
   const q=a.items[+view.dataset.row];
   const lbl=e.target.closest("[data-label]");
   if(lbl){
     const item=q.labels[+lbl.dataset.label];
     if(field==="labelText")item.text=e.target.value.trim();
     else item[field==="labelX"?"x":"y"]=e.target.value===""?null:Number(e.target.value);
     const pin=view.querySelectorAll(".st-pin")[+lbl.dataset.label];
     if(pin&&Number.isFinite(item.x)&&Number.isFinite(item.y)){pin.style.left=item.x+"%";pin.style.top=item.y+"%";}
   } else q[field]=field==="options"?split(e.target.value):e.target.value;
   st.dirty=true;refreshSlide(view,q,+view.dataset.row);
 });
 root.addEventListener("change",async e=>{
   const type=e.target.dataset.file,a=st.draft;if(!type||!a||!e.target.files?.[0])return;
   const q=a.items[+e.target.closest("[data-row]")?.dataset.row];
   try{const value=await (type==="image"?imageData(e.target.files[0]):videoData(e.target.files[0]));
     if(st.draft!==a||st.step!=="edit"||(type==="image"&&!a.items.includes(q)))return;
     if(type==="image"){q.image=value;if(types[a.template].mode==="diagram")q.labels=[];}else a.video=value;
     st.dirty=true;renderEditor();status("Archivo listo.");
   }catch(e){status(e.message||"Archivo no compatible.");}
 });
 root.addEventListener("click",e=>{
   const tier=e.target.closest("[data-tier]");if(tier){st.tier=tier.dataset.tier;renderCatalog();return;}
   const button=e.target.closest("[data-act]");
   if(!button){
     const map=e.target.closest("[data-map]"),view=e.target.closest("[data-row]");
     if(map&&view){const rect=map.getBoundingClientRect();newPin((e.clientX-rect.left)/rect.width*100,(e.clientY-rect.top)/rect.height*100,st.draft.items[+view.dataset.row]);}
     return;
   }
   const op=button.dataset.act,t=types[button.dataset.template];
   switch(op){
     case "adapt":case "starter":{
       if(st.dirty&&!confirm("¿Abrir la plantilla y descartar los cambios sin guardar?"))return;
       if(op==="starter")st.draft=makeStarter(starters[+button.dataset.pick]);
       else{const items=t.mode==="math"?math():clone(t.examples);st.draft={template:t.id,title:t.title,items};if(t.mode==="video")st.draft.video=items[0].video;}
       st.id=null;st.dirty=true;go("edit");$("#st-title").focus();return;
     }
     case "more":{
       const section=button.closest(".st-section"),first=section.querySelectorAll(".st-card").length;
       st.visible[+button.dataset.more]+=6;const index=Array.from($("#st-list").children).indexOf(section);
       renderCatalog();$("#st-list").children[index]?.querySelectorAll(".st-card")[first]?.querySelector("button")?.focus();return;
     }
     case "choose":start(t);return;
     case "example":{
       if(st.dirty&&!confirm("¿Abrir otro ejemplo y descartar los cambios sin guardar?"))return;
       const items=t.mode==="math"?math():clone(t.examples);
       st.dirty=false;st.draft=null;st.gameBack="pick";run({title:t.title,template:t.id,items,video:items[0]?.video},true);return;
     }
     case "open":void open(button);return;
     case "catalog":go("pick");return;
     case "return":go(st.gameBack);return;
   }
   const a=st.draft;if(!a)return;
   const ix=button.closest("[data-row]")?.dataset.row,q=a.items[+ix];
   if(q&&(op==="up"||op==="down")){
    const dest=+ix+(op==="up"?-1:1);if(!a.items[dest])return;
    [a.items[ix],a.items[dest]]=[a.items[dest],q];st.dirty=true;renderEditor();root.querySelector('[data-row="'+dest+'"] input,[data-row="'+dest+'"] textarea')?.focus();return;
   }
   if(op==="sample"){
     if(st.dirty&&!confirm("¿Reemplazar el contenido actual por un ejemplo?"))return;
     const d=types[a.template];a.items=d.mode==="math"?math():clone(d.examples);a.title ||=d.title;
     if(d.mode==="video")a.video=a.items[0]?.video;st.dirty=true;renderEditor();
   }
   if(op==="add"){a.items.push(blank());st.dirty=true;renderEditor();root.querySelector('.st-row:last-child input')?.focus();}
   if(op==="remove"&&q&&a.items.length>1){a.items.splice(+ix,1);st.dirty=true;renderEditor();root.querySelector('[data-act="add"]')?.focus();}
   if(op==="generate"){a.items=math($("#st-math-op").value,+$("#st-math-max").value);st.dirty=true;renderEditor();status("Cinco ejercicios listos.");}
   if(op==="remove-image"&&q){delete q.image;delete q.labels;st.dirty=true;renderEditor();}
   if(op==="add-pin")newPin(50,50,q);
   if(op==="remove-pin"&&q){q.labels.splice(+button.closest("[data-label]").dataset.label,1);st.dirty=true;renderEditor();}
   if(op==="preview"){const error=validate(a);if(error)return status(error);st.gameBack="edit";run(a);}
   if(op==="save")void save(button);
 });
 root.addEventListener("submit",e=>{e.preventDefault();const b=root.querySelector('[data-act="preview"]');if(b&&!b.disabled)b.click();});
 go("pick");showPlan();
 return {refresh,validate,leave(){dispose?.();dispose=null;if(st.step==="play")go(st.gameBack);}};
}
window.ChisStudioEditor=Object.freeze({main,math});
})();
