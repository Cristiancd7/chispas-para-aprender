/* Chispita: shared presenter; audio begins with a user gesture for the homepage and activities. */
(() => {
  'use strict';
  if (window.ChispitaHost) return;
  const ID='chispita-shared-host', KEY='chispita-presenter-v1';
  const speech=window.speechSynthesis;
  let wonGesture=false, own=null, last='', lastAt=0, current='', enabled=false, dismissed=false, shown=false;
  let box, message, portrait, toggle, repeat, close, style, obs, dockLesson=null, routeTimer=0, clearTimer=0, voiceTimer=0, soundTurn=0, lastLang='es-CO', attempts=0;
  const now=()=>Date.now();
  const prefs=(value)=>{try{if(value!==undefined)localStorage.setItem(KEY,value?'on':'off');return localStorage.getItem(KEY)!=='off';}catch{return true;}};
  enabled=prefs();
  const min=(s,n=230)=>String(s??'').replace(/\s+/g,' ').trim().slice(0,n);
  function visible(el) { return !!el && !el.closest('[hidden],[inert],[aria-hidden="true"]') && el.getClientRects().length>0; }
  const guidance={"home":["es","¡Hola! Soy Chispita. Aquí puedes elegir una actividad, jugar en Arcade o explorar los mundos de Entorno."],"catalog":["es","Estás en Actividades. Busca un tema para practicar o abre su cuadernillo para imprimir."],"catalogEn":["es","En Inglés puedes practicar palabras y verbos. Usa el botón de escuchar para oír cómo se pronuncian."],"avatar":["es","Este es tu vestidor. Cambia el cabello, la ropa y los accesorios, y guarda tu personaje."],"profile":["es","En Mi perfil puedes ver tus Chispitas y revisar las actividades que ya completaste."],"editor":["es","Estás en el creador. Elige una plantilla, arma tu actividad y pruébala antes de guardarla."],"arcade":["es","Bienvenido a Arcade. Cada juego tiene un reto distinto. Elige una tarjeta para empezar."],"reading":["es","Esta es la ruta de lectura. Mira primero la palabra completa y relaciónala con su dibujo."],"room":["es","Esta es la sala de clase. Si tienes un código del docente, úsalo para entrar al mismo reto que tu grupo."],"teacher":["es","Este espacio es para docentes. Aquí encuentras materiales y opciones para crear actividades o trabajar con tu grupo."],"pilot":["es","Este es el espacio del piloto. Aquí puedes preparar una prueba de lectura y revisar sus resultados."],"reference":["es","Estas son las referencias. Aquí puedes consultar los recursos que sirvieron para crear las actividades."],"solar":["en","Let's visit the Solar System! Tap a planet to see it up close."],"stars":["en","Look up! Explore the stars and find the shapes they make together."],"seasons":["en","Let's explore the seasons. Watch how the same place changes during the year."],"weather":["en","This is the weather lab. Try the controls to see rain, wind, and sunshine."],"christmas":["en","Welcome to the winter village. Explore the lights, snow, and Santa's sleigh."],"worlds":["es","Estás en Entorno. Elige el universo, las estaciones, el clima o la aldea navideña para explorarlos."],"train":["en","Welcome aboard! Put the words in order to build a sentence in the present simple."],"gameEn":["en","Read the challenge in English. You can listen to it before choosing an answer."],"math":["es","En este reto, cuenta o compara los dibujos antes de responder."],"letters":["es","Mira las letras y escucha sus sonidos. Después elige la sílaba o la palabra que corresponde."],"sequence":["es","Observa los dibujos. Piensa qué pasa al principio, luego y al final."],"gameEs":["es","Mira la ilustración y lee la consigna. Puedes escucharla antes de responder."],"puzzle":["en","Look at the picture and place the pieces where they fit. You can move them again."],"memory":["en","Turn over two cards and try to remember where each picture is hiding."],"rhythm":["en","Listen to the rhythm and repeat it. Start slowly so you can follow the pattern."],"detectives":["en","Read the clues and choose the word that fits. Check each clue before you answer."],"arcadeEn":["en","Listen to the instructions, then take your first turn."],"roomLive":["es","Ya estás en una sala. Responde la pregunta cuando aparezca y espera a que tu docente avance."],"privacy":["es","Estás en la página de privacidad. Aquí puedes leer qué se guarda y cómo se usa en Chispas."]};
  const replies={"es":{"retry":["Esa no era. Sigue intentando. Mira la pista y prueba otra vez.","Casi. Vuelve a mirar las opciones y prueba otra vez.","Todavía no. Tómate tu tiempo y sigue intentando."],"success":["¡Bien hecho! ¿Vamos con el siguiente reto?"]},"en":{"retry":["Not quite. Keep trying! Look at the clue and try again.","Take another look at the clue. You can try again."],"success":["Nice work! Ready for the next challenge?"]}};
  function context(){
    const params=new URLSearchParams(location.search), activity=params.get('actividad')||params.get('activity')||'', game=params.get('juego')||params.get('game')||'';
    const path=location.pathname.toLowerCase(), pane=document.querySelector('#game:not([hidden])'), local=pane?.dataset?.chispitaActivity||'', lang=pane?.dataset?.chispitaLanguage;
    const section=['game','catalog','avatar','profile','editor','home'].find(id=>visible(document.getElementById(id)))||'';
    const key=(local||((section==='game'||!section)?activity:'')||game||path).toLowerCase();
    const activeScene=[...document.querySelectorAll('#tabs button')].find(b=>visible(b)&&b.matches('.on,.active,.current,[aria-pressed="true"],[aria-current]'));
    const scene=(visible(document.getElementById('app'))?activeScene?.textContent||document.querySelector('#name')?.textContent||'':'').toLowerCase();
    const campaign=(params.get('campaign')||params.get('id')||location.hash||'').toLowerCase();
    const clue=(key+' '+campaign+' '+document.title).toLowerCase();
    const blocked=[...document.querySelectorAll('[data-chispita-host="off"]')].some(visible);
    let area;
    if(/\/entorno/.test(path)){
      area=/constel|stars|estrellas/.test(scene)?'stars':/seasons|estaci/.test(scene)?'seasons':/weather|clima/.test(scene)?'weather':/christmas|navidad/.test(scene)?'christmas':/solar|univers|planet/.test(scene)?'solar':'worlds';
    }else if(/\/arcade\/(index\.html)?$/.test(path)&&!game){area='arcade';}
    else if(/present-rail|present-simple-express|verb-express/.test(clue)){area='train';}
    else if(/\/arcade\//.test(path)||game){
      area=/jigsaw|puzzle/.test(clue)?'puzzle':/memoria|memory/.test(clue)?'memory':/ritmo|rhythm/.test(clue)?'rhythm':/detective/.test(clue)?'detectives':'arcadeEn';
    }else if(/\/sala\.html$/.test(path)){area=visible(document.getElementById('room'))?'roomLive':'room';}
    else if(/\/ruta-lectura/.test(path)){area='reading';}
    else if(/\/docentes/.test(path)){area='teacher';}
    else if(/\/piloto/.test(path)){area='pilot';}
    else if(/\/privacidad/.test(path)){area='privacy';}
    else if(/\/referentes/.test(path)){area='reference';}
    else if(section==='game'){
      area=lang==='en'||/english|traffic-light/.test(key)?'gameEn':/serie|secuencia/.test(key)?'sequence':/silaba|silabario|letras|vocal/.test(key)?'letters':/num|fruta|compara|mates|cuenta/.test(key)?'math':'gameEs';
    }else if(section==='catalog'&&document.getElementById('activity-topic')?.value==='ingles'){area='catalogEn';}
    else area=guidance[section]?section:'home';
    const english=guidance[area]?.[0]==='en';
    return {id:path+'|'+area+'|'+activity+'|'+game+'|'+local+(blocked?'|off':''),blocked,player:!!local||section==='game'||(/\/arcade\//.test(path)&&area!=='arcade'),english,area};
  }
function icon(id="sun"){
 return '<svg class="gold-spark" aria-hidden="true" viewBox="0 0 100 100"><defs><radialGradient id="'+id+'" cx=".38" cy=".31" r=".65"><stop stop-color="#fffbb1"/><stop offset=".45" stop-color="#ffdf42"/><stop offset=".78" stop-color="#ffaf27"/><stop offset="1" stop-color="#fa6c25"/></radialGradient></defs><path fill="url(#'+id+')" stroke="#d86426" stroke-width="1.7" d="M44 10 Q50 -1 56 10 L68 30 91 35 Q102 38 93 47 L77 62 79 85 Q80 97 68 91 L50 81 29 92 Q18 96 20 83 L23 62 7 47 Q-2 38 9 35 L32 30Z"/><path d="M37 33 47 15M14 41 25 39" stroke="#fffbc8" stroke-width="4" stroke-linecap="round"/><g class="chp-eyes" fill="#322046"><ellipse cx="39" cy="48" rx="5" ry="7"/><ellipse cx="61" cy="48" rx="5" ry="7"/><g fill="white"><circle cx="38" cy="45" r="2"/><circle cx="60" cy="45" r="2"/></g></g><path d="M44 57Q50 59 56 57Q50 71 44 57" fill="#472039" class="chp-mouth"/><g fill="#ff8764"><ellipse cx="32" cy="57" rx="5" ry="3"/><ellipse cx="68" cy="57" rx="5" ry="3"/></g></svg>';
}

// Rounded star mesh. Share one WebGL context across portraits.
function animateStar(){
 const hero=document.querySelector('.entrance-art .stage'),brand=document.querySelector('.logo');
 const mounts=[portrait,hero,brand].filter(Boolean);
 const scene=document.createElement('canvas'),gl=scene.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:false});
 if(!gl)return;
 const shader=(type,src)=>{
 const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 const program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,`
 attribute vec3 pos,nrm;uniform vec3 rot;varying vec3 P,N;
 void main(){
 vec3 c=cos(rot),s=sin(rot);
 mat3 m=mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.)*mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y)*mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x);
 P=pos;N=m*nrm;vec3 v=m*pos;
 gl_Position=vec4(v.xy*.98,-v.z*.5,1.-v.z*.15);
 }`));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec3 P,N; uniform vec4 face;uniform float mood;
 float oval(vec2 p,vec2 r){return 1.-smoothstep(.92,1.04,length(p/r));}
 void main(){
 vec3 n=normalize(N);vec2 p=P.xy;
 vec3 l=normalize(vec3(-.45,.72,.65));float d=dot(n,l);
 vec3 col=mix(vec3(.95,.32,.035),vec3(1.,.82,.10),smoothstep(-.65,.37,d));
 col=mix(col,vec3(1.,.958,.48),smoothstep(.38,1.,d)*.82);
 col+=vec3(.63,.62,.55)*pow(max(0.,dot(n,normalize(l+vec3(0,0,1)))),38.);
 col+=vec3(.22,.32,.45)*pow(1.-clamp(n.z,0.,1.),3.);
 if(P.z>0.){
 vec3 ink=vec3(.155,.086,.256);
 vec2 e=vec2(abs(p.x)-.208,p.y-.034);
 col=mix(col,vec3(1.,.31,.29),.78*exp(-dot((e-vec2(.108,-.155))*vec2(9.,15.),(e-vec2(.108,-.155))*vec2(9.,15.))));
 vec2 eye=e-vec2(sign(p.x)*face.x,face.y);
 eye.y/=max(.08,face.z);
 if(mood>.5){col=mix(col,ink,oval(vec2(e.x,e.y+.58*abs(e.x)-.06),vec2(.106,.032)));}
 else{
 col=mix(col,ink+vec3(.13,.08,.18)*max(-eye.y*8.,0.),oval(eye,vec2(.091,.124)));
 col=mix(col,vec3(1.),oval(eye+vec2(.025*sign(p.x),-.045),vec2(.032)));
 col=mix(col,vec3(.97,.81,1.),oval(eye-vec2(.024*sign(p.x),-.045),vec2(.013)));
 }
 vec2 b=e-vec2(.0,.19);b.y+=2.1*b.x*b.x+(mood<-.5?.5*b.x:0.);
 col=mix(col,ink,oval(b,vec2(.075,.018)));
 vec2 m=p+vec2(0.,.131);m.y-=p.x*p.x*2.6;
 m.y/=1.+face.w;
 if(mood<-.5)m.y+=p.x*p.x*5.2;
 float mouth=oval(m,vec2(mood<-.5?.066:.115,mood<-.5?.018:.062));
 col=mix(col,mix(ink,vec3(1.,.36,.46),oval(m+vec2(0.,.067),vec2(.085,.045))),mouth);
 }
 gl_FragColor=vec4(col,1.);}`));
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
 const v=[],norm=[],ids=[],n=200,rings=46;
 const point=(t,a)=>{
 const z=Math.cos(t),s=Math.sin(t),k=Math.cos(5*a);
 const radius=s*(.743+.192*s*s*Math.sin(1.32*k)+.037*s*s*Math.cos(10*a));
 return [Math.sin(a)*radius,Math.cos(a)*radius,z*(.32+.085*s*s)]};
 for(let i=0;i<=rings;i++)for(let j=0;j<n;j++){
 const a=j*2*Math.PI/n,t=i*Math.PI/rings;
 v.push(...point(t,a));const h=.001,der=(x,y)=>x.map((m,k)=>m-y[k]);
 const A=der(point(t,a+h),point(t,a-h)),B=der(point(t+h,a),point(t-h,a));
 let normal=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]];
 if(i===0||i===rings)normal=[0,0,i?-1:1];
 const len=Math.hypot(...normal);norm.push(...normal.map(x=>x/len));
 if(i<rings){const x=i*n+j,y=i*n+(j+1)%n;ids.push(x,y,x+n,y,y+n,x+n)}
 }
 for(const [key,data] of [['pos',v],['nrm',norm]]){
 const loc=gl.getAttribLocation(program,key);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);
 }
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ids),gl.STATIC_DRAW);
 const [rot,face,mood]=['rot','face','mood'].map(s=>gl.getUniformLocation(program,s));
 const views=mounts.map(el=>{const c=document.createElement('canvas');c.className='spark-sculpt';c.setAttribute('aria-hidden','true');c.width=c.height=el===hero?560:152;el.append(c);return [el,c.getContext('2d')]});
 let mx=0,my=0,x=0,y=0,then=-1000,until=0,expression=0;
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 document.addEventListener('pointermove',e=>{mx=2*e.clientX/innerWidth-1;my=1-2*e.clientY/innerHeight},{passive:true});
 document.addEventListener('spark-expression',e=>{expression=e.detail==='success'?1:-1;until=performance.now()+1300});
 portrait.addEventListener('pointerenter',()=>{expression=1;until=performance.now()+600});
 function draw(ms){
 if(document.hidden||gl.isContextLost())return;
 const calm=reduce.matches||document.documentElement.matches('.calm,.simple');
 const active=views.filter(([el])=>{const r=el.getBoundingClientRect();return r.width&&r.top<innerHeight&&r.bottom>0});
 if(!active.length||ms-then<(calm?450:active.some(([el])=>el===hero)?40:63))return;
 then=ms;const large=active.some(([el])=>el===hero),w=large?560:152;
 if(scene.width!==w){scene.width=scene.height=w;gl.viewport(0,0,w,w)}
 x+=(mx-x)*.12;y+=(my-y)*.12;
 const t=calm?0:ms*.001,feel=until>ms?expression:0;
 const blink=Math.max(.07,Math.min(1,Math.abs((t+1.1)%4.7-2.35)*8));
 const talk=!calm&&box.hasAttribute('data-speaking')?.46+.43*Math.sin(32*t):0;
 gl.uniform3f(rot,calm?0:-.18*y+.06*Math.sin(2*t),calm?0:x*.32+.12*Math.sin(t*1.35),calm?0:.075*Math.cos(t*1.7)+feel*.14);
 gl.uniform4f(face,calm?0:x*.026,calm?0:y*.02,blink,talk);gl.uniform1f(mood,feel);
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,ids.length,gl.UNSIGNED_SHORT,0);
 for(const [el,ctx] of active){const d=ctx.canvas.width;ctx.clearRect(0,0,d,d);ctx.drawImage(scene,0,0,d,d);if(!el.classList.contains('has-sculpt'))el.classList.add('has-sculpt')}
 }
 scene.addEventListener('webglcontextlost',()=>mounts.forEach(el=>el.classList.remove('has-sculpt')));
 function tick(ms){draw(ms);if(!document.hidden)requestAnimationFrame(tick)}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)requestAnimationFrame(tick)});
 requestAnimationFrame(tick);
}
function playEffects(){
 const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.matches('.calm,.simple');
 function burst(el){
 if(!el||reduce())return;
 const r=el.getBoundingClientRect();
 for(let i=0;i<14;i++){
 const t=i*2*Math.PI/14;
 const flake=document.createElement('span');flake.setAttribute('aria-hidden','true');
 flake.style.cssText='pointer-events:none;position:fixed;z-index:9999;font-size:24px;line-height:1;left:'+Math.min(innerWidth-30,Math.max(30,r.left+r.width/2))+'px;top:'+Math.min(innerHeight-35,Math.max(35,r.top+r.height/2))+'px;color:'+['#f6ae24','#00c4b6','#9159ff','#fc6289'][i%4];
 flake.textContent=i%2?'✦':'•';(document.fullscreenElement||document.body).append(flake);
 const effect=flake.animate([{transform:'translate(-50%,-50%) scale(.1)'},{opacity:1,offset:.35},{transform:'translate('+Math.cos(t)*115+'px,'+(Math.sin(t)*92-32)+'px) rotate(130deg)',opacity:0}],{duration:650+i*17,easing:'ease-out'});
 effect.oncancel=effect.onfinish=()=>flake.remove();
 }
 }
 document.addEventListener('spark-expression',e=>{if(e.detail==='success')burst(document.querySelector('#game:not([hidden]) .answer.good,#game:not([hidden]) #feedback:not([hidden])'))});
 const hub=document.querySelector('.grid article[data-language]')?.closest('.grid');
 if(hub){
 const panel=document.createElement('div');panel.className='spark-playlist';
 const random=btn('Surprise me · Sorpréndeme','spark-random');const label=document.createElement('span');label.setAttribute('role','status');
 panel.append(random,label);hub.before(panel);
 let lastPick;
 random.onclick=()=>{
 const cards=[...hub.querySelectorAll('article[data-language]:not([hidden])')];
 if(!cards.length){label.textContent='No matches · Cambia el filtro';return}
 const options=cards.length===1?cards:cards.filter(c=>c!==lastPick);
 lastPick?.classList.remove('spark-pick');lastPick=options[Math.floor(Math.random()*options.length)];
 lastPick.classList.add('spark-pick');label.textContent=lastPick.querySelector('h3').textContent;
 lastPick.scrollIntoView({behavior:reduce()?'instant':'smooth',block:'center'});lastPick.querySelector('.play')?.focus({preventScroll:true});
 };
 }
 const campaign=document.querySelector('#campaign');
 if(!campaign)return;
 let streak=0,miss=false,prev=null;
 const update=()=>{
 const current=campaign.querySelector('.campaign-counter');
 if(current&&current!==prev){
 prev=current;miss=false;
 const badge=document.createElement('span');badge.className='spark-chain';badge.setAttribute('role','status');badge.textContent='✦ '+streak+' · '+(document.documentElement.lang==='es'?'Racha':'Streak');current.append(badge);
 }
 const result=campaign.querySelector('[data-result="success"],[data-result="retry"]');
 const badge=current?.querySelector('.spark-chain');
 if(!result||!badge||result.dataset.sparkSeen===result.dataset.result)return;
 result.dataset.sparkSeen=result.dataset.result;
 const good=result.dataset.result==='success';
 if(!good){streak=0;miss=true}else if(!miss)streak++;
 badge.textContent='✦ '+streak+' · '+(document.documentElement.lang==='es'?'Racha':'Streak');
 if(good)burst(result);
 document.dispatchEvent(new CustomEvent('spark-expression',{detail:good?'success':'retry'}));
 };
 new MutationObserver(update).observe(campaign,{childList:true,subtree:true,attributes:true,attributeFilter:['data-result']});update();
}
  function btn(label, className){
    const e=document.createElement('button'); e.type='button'; e.className=className;e.textContent=label;return e;
  }
  function setup(){
    if(box) return; if(!document.body) return;
    style=document.createElement('style');
    style.textContent=`
    #${ID}{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:1000;display:flex;align-items:flex-end;gap:6px;max-width:calc(100vw - 22px);font:600 14px/1.45 system-ui,sans-serif;color:#221c36;pointer-events:none;isolation:isolate}
    #${ID}[hidden]{display:none!important}#${ID} .chp-card{width:min(272px,calc(100vw - 76px));box-sizing:border-box;border:1px solid #c4a3e7;border-radius:14px;background:#fff9ed;color:#231b39;box-shadow:0 10px 32px #1e124633;padding:10px 12px;pointer-events:auto}
    #${ID} .chp-top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}#${ID} .chp-name{color:#663d8f;font-size:12px;font-weight:800;letter-spacing:.045em}#${ID} .chp-copy{margin:4px 0 8px;overflow-wrap:anywhere;font-size:14px;font-weight:625;line-height:1.4}
    #${ID} button{font:inherit;cursor:pointer;min-height:30px;min-width:30px;padding:3px 8px;background:#fff;border:1px solid #d4bde8;border-radius:8px;color:#402565;box-sizing:border-box}#${ID} button:focus-visible{outline:3px solid #6f36b4;outline-offset:2px}#${ID} .chp-close{margin:-4px -5px 0 0;min-height:26px;min-width:26px;padding:0;font-size:18px;background:transparent;border:0}
    #${ID} .chp-tools{display:flex;gap:4px;flex-wrap:wrap}#${ID} .chp-tools button{font-size:11px}#${ID} .chp-tools button[aria-pressed="true"]{background:#eaddf6;border-color:#9b71c4}
    #${ID} .chp-star{order:2;pointer-events:auto;border:0;padding:0;background:transparent;filter:drop-shadow(0 4px 8px #2b194344);width:53px;height:53px;flex:0 0 53px}#${ID} .chp-star svg{width:100%;height:100%;display:block;transform-origin:center 66%;animation:chp-float 3.9s ease-in-out infinite}#${ID} .chp-eyes{transform-origin:42px 42px;animation:chp-blink 6s ease-in-out infinite}
    #${ID}[data-speaking] .chp-mouth{transform-origin:42px 50px;animation:chp-mouth .27s ease-in-out infinite alternate}#${ID}[data-collapsed] .chp-card{display:none}#${ID}:not([data-collapsed]) .chp-card{animation:chp-in .31s cubic-bezier(.2,.78,.32,1.08) both}
    @keyframes chp-float{50%{transform:translateY(-5px) rotate(5deg)}}@keyframes chp-blink{46%,50%{transform:scaleY(1)}48%{transform:scaleY(.15)}}@keyframes chp-mouth{to{transform:scaleY(1.74) translateY(1px)}}@keyframes chp-in{from{opacity:0;transform:translateX(15px) scale(.96)}}
    @media(max-width:520px){#${ID}{right:max(6px,env(safe-area-inset-right));bottom:max(7px,env(safe-area-inset-bottom));gap:3px}#${ID} .chp-star{width:43px;height:43px;flex-basis:43px}#${ID} .chp-card{width:min(245px,calc(100vw - 55px));padding:8px 9px}#${ID} button{min-height:36px}}
    .chp-activity-dock{display:block;min-width:0;margin-top:12px}
    .chp-activity-dock #chispita-shared-host[data-lane]{position:static;inset:auto;z-index:auto;width:100%;max-width:100%;align-items:center;gap:9px}
    .chp-activity-dock #chispita-shared-host .chp-star{order:0;width:44px;height:44px;flex:0 0 44px}
    .chp-activity-dock #chispita-shared-host .chp-card{width:auto;max-width:min(100%,38rem);box-shadow:none;border-radius:12px}
    .chp-activity-dock #chispita-shared-host .chp-copy{margin-bottom:5px}
    @media(max-width:520px){.chp-activity-dock #chispita-shared-host .chp-star{width:36px;height:36px;flex-basis:36px}.chp-activity-dock #chispita-shared-host .chp-card{padding:7px 9px}}
    @media(prefers-reduced-motion:reduce){#chispita-shared-host *,#chispita-shared-host *::before,#chispita-shared-host *::after{animation:none!important;transition:none!important}}
#chispita-shared-host .chp-star{width:70px;height:70px;flex-basis:70px;touch-action:manipulation}
#chispita-shared-host .chp-card{border-radius:21px;background:#fffcf4;box-shadow:0 5px #4d2479,0 12px 28px #27195333;padding:12px 15px}
#chispita-shared-host .chp-tools button{min-height:38px;font-size:12px;border-radius:14px}
#chispita-shared-host .chp-tools button:disabled{opacity:.55;cursor:default}
#chispita-shared-host .chp-star.has-sculpt svg,.stage.has-sculpt .gold-spark,.logo.has-sculpt .gold-spark,.stage #entrance-icon,.logo:has(.gold-spark) #brand-icon{display:none!important}
.stage .spark-sculpt,.stage .gold-spark{position:relative;z-index:2;width:76%;height:auto;filter:drop-shadow(0 15px 10px #35155b55)}
.logo .gold-spark,.logo .spark-sculpt,.chp-star .spark-sculpt{display:block;width:100%;height:100%;object-fit:contain}
.logo,.stage{isolation:isolate}
.home-entrance .stage::before{inset:11%;background:radial-gradient(circle at 36% 24%,#c4a6ff,#875af0 51%,#4225a8 95%);border:2px solid #dacadf80}
.stage .float.f4{background:#ffed9e;color:#5c318a}
#chispita-shared-host .chp-eyes,.stage .chp-eyes,.logo .chp-eyes{transform-origin:50px 48px;animation:chp-blink 5s infinite}
#chispita-shared-host[data-speaking] .chp-mouth,.stage .chp-mouth{transform-origin:50px 57px}
#chispita-shared-host .chp-star .spark-sculpt,.stage :is(.spark-sculpt,.gold-spark){animation:gold-bob 3.4s ease-in-out infinite}
@keyframes gold-bob{50%{translate:0 -5%;rotate:-4deg}}
@media(max-width:560px){#chispita-shared-host .chp-star{width:50px;height:50px;flex-basis:50px}.home-entrance .stage{max-width:212px}.stage .float{min-width:44px;height:44px;font-size:1.2rem}}
@media(prefers-reduced-motion:reduce){.stage *,.logo *,#chispita-shared-host *{animation:none!important}}
html:is(.calm,.simple) :is(.logo,.stage,#chispita-shared-host) *{animation:none!important}
@media(max-width:900px){.lab-nav:has(:nth-child(8):last-child){grid-template-columns:repeat(4,1fr)!important}}

.spark-playlist{display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin:14px 0;font-weight:700}
.spark-random,.spark-chain{background:#ffe185;color:#27184c;border:0;border-radius:22px;padding:10px 18px;font:700 1rem Lexend,sans-serif}.spark-random{cursor:pointer;box-shadow:0 4px #b3732c}.spark-chain{display:inline-block;margin-inline-start:10px;padding:4px 10px;font-size:.85rem}
.grid .spark-pick{outline:4px solid #ffe185;outline-offset:3px}
@media(prefers-reduced-motion:no-preference){
.grid article[data-language] .art img{transition:scale .5s,rotate .5s}
.grid article[data-language]:is(:hover,:focus-within) .art img{scale:1.07;rotate:-2deg}
#campaign .campaign-panel{animation:cp-enter .32s ease-out}
#campaign [data-play]:not(:disabled){transition:filter .15s,box-shadow .16s}
#campaign [data-play]:not(:disabled):hover{filter:brightness(1.14);box-shadow:0 0 0 3px #fbc859}
#campaign [data-result=retry]{animation:spark-no .3s ease-out}
@keyframes spark-no{30%{translate:-4px 0}70%{translate:4px 0}}
@keyframes cp-enter{from{opacity:.5;translate:0 9px}}
}
    `;
    document.head.append(style);
    box=document.createElement('aside');box.id=ID;box.hidden=true;box.setAttribute('aria-label','Chispita');box.dataset.collapsed='';
    portrait=btn('','chp-star');portrait.innerHTML=icon();portrait.setAttribute('aria-label','Mostrar u ocultar a Chispita');portrait.setAttribute('aria-expanded','false');
    const card=document.createElement('div');card.className='chp-card';
    const top=document.createElement('div');top.className='chp-top';const name=document.createElement('span');name.className='chp-name';name.textContent='CHISPITA';
    close=btn('×','chp-close');close.setAttribute('aria-label','Ocultar mensaje');top.append(name,close);
    message=document.createElement('p');message.className='chp-copy';message.setAttribute('role','status');message.setAttribute('aria-live','polite');
    const tools=document.createElement('div');tools.className='chp-tools';toggle=btn('Activar voz','chp-toggle');repeat=btn('Escuchar','chp-repeat');tools.append(toggle,repeat);card.append(top,message,tools);box.append(portrait,card);
    document.body.append(box);
    document.querySelector('.entrance-art .stage')?.insertAdjacentHTML('beforeend',icon('spark-home'));
    document.querySelector('.logo:has(#brand-icon)')?.insertAdjacentHTML('beforeend',icon('spark-logo'));
    try{animateStar()}catch{} playEffects();

    portrait.onclick=()=>{if(box.hidden)return;if(box.hasAttribute('data-collapsed')){dismissed=false;show(true);if(!message.textContent)intro(context(),false);}else {dismissed=true;collapse(true);}};
    close.onclick=()=>{dismissed=true;collapse(true);portrait.focus({preventScroll:true});};
    toggle.onclick=()=>{wonGesture=true;enabled=!enabled;prefs(enabled);if(!enabled)quiet();syncToggle();};
    repeat.onclick=()=>{wonGesture=true;speak(message.textContent,lastLang);};syncToggle();
  }
  function quiet(){
    clearTimeout(voiceTimer);soundTurn++;
    if(box)delete box.dataset.speaking;
    own=null;
    if(typeof window.stopSound==='function')window.stopSound();else window.ChisVoice?.stop?.();
    speech?.cancel();
  }
  function syncToggle(){if(!toggle)return;toggle.textContent=enabled?'Silenciar a Chispita':'Activar voz';toggle.setAttribute('aria-pressed',String(enabled));repeat.disabled=!enabled;}
  window.addEventListener('storage',e=>{if(e.key===KEY){enabled=prefs();if(!enabled)quiet();syncToggle()}});
  window.addEventListener('pageshow',()=>{enabled=prefs();syncToggle()});
  function show(keep=false){if(!box)return;box.hidden=false;delete box.dataset.collapsed;portrait.setAttribute('aria-expanded','true');clearTimeout(clearTimer);if(!keep)clearTimer=setTimeout(()=>collapse(false),8500);}
  function collapse(user){if(!box)return;box.dataset.collapsed='';portrait.setAttribute('aria-expanded','false');clearTimeout(clearTimer);if(user&&box.hasAttribute('data-speaking'))quiet();}
  function busy(){
    if(document.hidden || own || speech?.speaking || speech?.pending)return true;
    const v=window.ChisVoice;
    if(v && (v.speaking===true||v.busy===true||(typeof v.isSpeaking==='function'&&v.isSpeaking())||(typeof v.isBusy==='function'&&v.isBusy())))return true;
    return [...document.querySelectorAll('audio,video')].some(m=>!m.paused&&!m.ended&&!m.muted&&m.volume>0);
  }
  function speak(text,lang){
    text=min(text);if(!enabled||!prefs()||!text||!wonGesture||busy()||context().blocked)return false;
    const v=window.ChisVoice;
    if(v?.speak){
      const turn=++soundTurn;box.dataset.speaking='';
      const finish=()=>{if(turn===soundTurn)delete box.dataset.speaking;};
      try{
        const r=v.speak(text,{lang,character:'chispita',rate:.90,pitch:1.3,interrupt:false,onstart:()=>{if(turn===soundTurn)box.dataset.speaking='';},onend:finish,onerror:finish});
        if(!r){finish();}else{
        if(typeof r.then==='function')r.catch(finish);
        setTimeout(()=>{if(turn===soundTurn)delete box.dataset.speaking;},Math.min(7200,750+text.length*65));return true;}
      }catch{delete box.dataset.speaking;}
    }
    if(!speech||!window.SpeechSynthesisUtterance)return false;
    const u=new SpeechSynthesisUtterance(text);const key=lang.slice(0,2);
    const valid=speech.getVoices().filter(v=>v.localService&&v.lang.toLowerCase().startsWith(key));
    if(!valid.length)return false;
    const pattern=/samantha|victoria|zira|jenny|aria|ana|paulina|sabina|helena|monica|mónica|lucia|sofia|dalia|elvira|female|google.*english/i;
    u.voice=valid.find(x=>pattern.test(x.name)&&x.localService)||valid.find(x=>pattern.test(x.name))||valid.find(x=>x.localService)||valid[0]||null;
    u.lang=u.voice?.lang||lang; u.pitch=1.36;u.rate=.94;u.volume=.77;
    own=u;box.dataset.speaking='';
    const end=()=>{if(own===u){own=null;delete box.dataset.speaking;}};
    u.onend=end;u.onerror=end;try{speech.speak(u);setTimeout(end,Math.min(12000,1200+text.length*99));return true;}catch{end();return false;}
  }
  function say(text, options={}){
    setup();if(!box||context().blocked)return false;
    const lang=options.lang||(context().english?'en-US':'es-CO'), t=min(text);
    if(!t||!options.force&&t===last&&now()-lastAt<16000)return false;
    if(dismissed&&!options.force)return false;
    last=t;lastAt=now();lastLang=lang; message.lang=lang;message.textContent=t;
    place();show(options.keep===true);
    clearTimeout(voiceTimer);
    if(options.welcome===true&&enabled)speak(t,lang);




    return true;
  }
  function intro(c,voiced){
    if(c.blocked)return;
    if(box)delete box.dataset.reaction;
    const [locale,text]=guidance[c.area]||guidance.home;
    say(text,{voice:voiced,force:true,lang:locale==='en'?'en-US':'es-CO'});
  }
  function place(){
    if(!box)return;
    const lesson=document.querySelector('#game:not([hidden]) > .panel');
    if(lesson&&dockLesson!==lesson&&box.dataset.reaction){
      clearTimeout(voiceTimer);delete box.dataset.reaction;message.textContent='';collapse(false);
    }
    dockLesson=lesson;
    let dock=lesson?.querySelector(':scope > .chp-activity-dock');
    if(lesson&&!dock){
      dock=document.createElement('div');dock.className='chp-activity-dock';
      lesson.append(dock);
    }
    const full=document.fullscreenElement,modal=[...document.querySelectorAll('dialog[open]')].filter(visible).at(-1);
    const parent=dock|| (full&&!/^(CANVAS|VIDEO)$/.test(full.nodeName)?full:modal||document.body);
    if(box.parentElement!==parent)parent.append(box);
  }
  function reaction(kind,lang){
    document.dispatchEvent(new CustomEvent('spark-expression',{detail:kind}));
    const locale=/^en/i.test(lang||'')?'en':'es',variants=replies[locale][kind];
    if(!variants)return;
    const message=variants[kind==='retry'?attempts++%variants.length:0];
    if(!document.querySelector('#game:not([hidden]) #feedback:not([hidden])')&&say(message,{lang:locale==='en'?'en-US':'es-CO',kind,keep:true}))box.dataset.reaction=kind;
  }
  function route(){
    setup();if(!box)return;place();
    const c=context();
    if(c.id===current)return;
    if(current&&box.hasAttribute('data-speaking'))quiet();const first=!current;    current=c.id;last='';attempts=0;dismissed=false;shown=false;clearTimeout(voiceTimer);
    if(c.blocked){box.hidden=true;return;}
    const before=box.getBoundingClientRect();
    box.hidden=false;box.dataset.lane=c.player?"game":"page";
    const after=box.getBoundingClientRect();
    if(before.width&&after.width&&(Math.abs(before.left-after.left)>8)&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
      box.animate([{translate:(before.left-after.left)+"px 0"},{translate:"0 0"}],{duration:480,easing:"cubic-bezier(.24,.88,.33,1)"});
    }
    // Keep context in the closed card. Voice is reserved for the first welcome or explicit playback.
    shown=true;delete box.dataset.reaction;const [lang,text]=guidance[c.area]||guidance.home;
    lastLang=lang==='en'?'en-US':'es-CO';message.lang=lastLang;message.textContent=text;
    // En pantallas angostas el saludo tapaba los botones: queda guardado y se abre al tocar la estrella.
    if(first&&welcome&&enabled&&!matchMedia("(max-width:760px)").matches)show();else collapse(false);
  }
  function classify(text){
    const t=(text||'').toLowerCase();
    if(/\b(incorrecto|incorrecta|int[ée]ntalo|vuelve a intentar|prueba otra vez|esa no era|no es correcto|respuesta equivocada|try again|not quite|incorrect|wrong answer)\b/.test(t))return 'retry';
    if(/\b(correcto|correcta|muy bien|bien hecho|lograste|acertaste|ganaste|correct|well done|great job|you win|you won|nice work)\b/.test(t))return 'success';
    return '';
  }
  const feedbackSel='[data-chispita-feedback],.answer-feedback,.activity-feedback,.game-feedback,#feedback';
  function observe(records){
    let relevant=false;
    for(const r of records){const target=r.target.nodeType===1?r.target:r.target.parentElement;if(target?.closest('#'+ID))continue;relevant=true;break;}
    if(!relevant)return;
    clearTimeout(routeTimer);routeTimer=setTimeout(route,110);
    if(!shown||dismissed||now()-lastAt<1800||!context().player||context().blocked)return;
    for(const r of records){
      const p=r.target.nodeType===1?r.target:r.target.parentElement;
      if(p?.closest('#'+ID))continue;
      const options=[p?.closest(feedbackSel),...[...r.addedNodes||[]].filter(e=>e.nodeType===1).map(e=>e.matches(feedbackSel)?e:e.querySelector(feedbackSel))];
      for(const e of options){if(!e||!visible(e)||e.dataset.chispitaExplicit||e.closest('#'+ID))continue;const v=min(e.textContent,110),k=classify(v);if(!k)continue;
        const c=context();reaction(k,c.english?'en-US':'es-CO');return;
      }
    }
  }
  const welcome=(()=>{try{
    const key='chis-welcome-visit-v3',nav=performance.getEntriesByType('navigation')[0];
    const fresh=!sessionStorage.getItem(key)&&!['reload','back_forward'].includes(nav?.type);
    sessionStorage.setItem(key,'seen');return fresh;
  }catch{return false}})();
  function init(){
    document.documentElement.dataset.chispitaPresenter="active";
    const deDupe=document.createElement("style");deDupe.textContent='html[data-chispita-presenter="active"] .chispita,html[data-chispita-presenter="active"] .chis-audio-cue{display:none!important}';
    deDupe.textContent+='@media(min-width:900px){#chispita-shared-host[data-lane=game]{left:max(15px,env(safe-area-inset-left));right:auto}#chispita-shared-host[data-lane=game] .chp-top{justify-content:space-between}}';
    document.head.append(deDupe);
    setup();route();
    obs=new MutationObserver(observe);obs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','aria-hidden','data-chispita-host','open','aria-pressed','aria-current','class']});
    document.addEventListener('chispita:cue',e=>{const {text,...options}=e.detail||{};say(text,options);});
    window.addEventListener('popstate',route);window.addEventListener('hashchange',route);
    document.addEventListener('fullscreenchange',place);
    document.addEventListener('change',e=>{if(e.target?.id==='activity-topic')route();});
    const initial=context().id;
    const gesture=e=>{
      if(!e.isTrusted||wonGesture)return;
      wonGesture=true;window.ChisVoice?.unlock?.();
      document.removeEventListener('pointerup',gesture,true);document.removeEventListener('keydown',gesture,true);
      if(!welcome||!enabled||dismissed||e.target.closest?.('#'+ID+',[data-hear],[data-say],input,textarea,select'))return;
      const firstText=message.textContent;
      voiceTimer=setTimeout(()=>{
        if(enabled&&!dismissed&&context().id===initial&&message.textContent===firstText&&!box.hasAttribute('data-collapsed'))speak(firstText,lastLang);
      },120);
    };
    document.addEventListener('pointerup',gesture,{capture:true,passive:true});document.addEventListener('keydown',gesture,{capture:true,passive:true});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)collapse(false);});
  }
  window.ChispitaHost={get enabled(){return enabled},say,reaction,hide:()=>{dismissed=true;collapse(true);},reread:()=>message&&speak(message.textContent,lastLang)};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
