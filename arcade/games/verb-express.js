
{
const $=s=>document.querySelector(s),scr=$('#scr');
const V=[['run','🏃','correr',['corro','corres','corremos','corren']],['eat','😋','comer',['como','comes','comemos','comen']],['sleep','😴','dormir',['duermo','duermes','dormimos','duermen']],['swim','🏊','nadar',['nado','nadas','nadamos','nadan']],['jump','🦘','saltar',['salto','saltas','saltamos','saltan']],['dance','💃','bailar',['bailo','bailas','bailamos','bailan']],['sing','🎤','cantar',['canto','cantas','cantamos','cantan']],['read','📖','leer',['leo','lees','leemos','leen']],['play','⚽','jugar',['juego','juegas','jugamos','juegan']],['walk','🚶','caminar',['camino','caminas','caminamos','caminan']],['cook','🍳','cocinar',['cocino','cocinas','cocinamos','cocinan']],['write','✏️','escribir',['escribo','escribes','escribimos','escriben']]];
const P={I:['🙋','Yo',0],You:['👉','Tú',1],We:['👫','Nosotros',2],They:['👨‍👩‍👧','Ellos',3]};
const L4=[
 [['I','eat','an apple'],['🙋','😋','🍎'],'Yo como una manzana.'],
 [['You','play','soccer'],['👉','⚽'],'Tú juegas fútbol.'],
 [['We','sing','a song'],['👫','🎤','🎵'],'Nosotros cantamos una canción.'],
 [['They','swim','in the pool'],['👨‍👩‍👧','🏊'],'Ellos nadan en la piscina.'],
 [['I','read','a book'],['🙋','📖'],'Yo leo un libro.'],
 [['We','dance','at the party'],['👫','💃','🎉'],'Nosotros bailamos en la fiesta.'],
 [['They','run','in the park'],['👨‍👩‍👧','🏃','🌳'],'Ellos corren en el parque.'],
 [['You','cook','rice'],['👉','🍳','🍚'],'Tú cocinas arroz.'],
 [['I','sleep','in my bed'],['🙋','😴','🛏️'],'Yo duermo en mi cama.'],
 [['We','write','a letter'],['👫','✏️','✉️'],'Nosotros escribimos una carta.']];
const L5=[
 [['He','eats','an apple'],['👦','😋','🍎'],'Él come una manzana.','eat'],
 [['She','plays','soccer'],['👧','⚽'],'Ella juega fútbol.','play'],
 [['It','runs','fast'],['🐶','🏃','💨'],'Eso (el perro) corre rápido.','run'],
 [['She','sings','a song'],['👧','🎤','🎵'],'Ella canta una canción.','sing'],
 [['He','swims','in the pool'],['👦','🏊'],'Él nada en la piscina.','swim'],
 [['She','reads','a book'],['👧','📖'],'Ella lee un libro.','read'],
 [['He','cooks','rice'],['👦','🍳','🍚'],'Él cocina arroz.','cook'],
 [['It','sleeps','in the box'],['🐱','😴','📦'],'Eso (el gato) duerme en la caja.','sleep'],
 [['She','dances','at the party'],['👧','💃','🎉'],'Ella baila en la fiesta.','dance'],
 [['He','writes','a letter'],['👦','✏️','✉️'],'Él escribe una carta.','write']];
const ST=[['WORD TOWN','🏘️','Pueblo de las Palabras'],['GUESS CAVE','🦇','Cueva de las Adivinanzas'],['TRAIN BRIDGE','🌉','Puente del Tren'],['BIG HILL','⛰️','Colina Grande'],['MAGIC S CASTLE','🏰','Castillo de la S Mágica']];
const ROLE=['who','do','what'],LAB=['WHO?','ACTION','WHAT? WHERE?'],LABES=['¿Quién?','Acción','¿Qué? ¿Dónde?'];
const HINT={who:'First: WHO? The blue one!',do:'Now: the ACTION! The red one!',what:'Last: WHAT or WHERE? The yellow one!'};
const HINTX={who:'First: WHO?',do:'Now: the ACTION!',what:'Last: WHAT or WHERE?'};
const HINTES={who:'Primero: ¿QUIÉN? ¡El azul!',do:'Ahora: ¡la ACCIÓN! ¡El rojo!',what:'Por último: ¿QUÉ o DÓNDE? ¡El amarillo!'};
const HINTXES={who:'Primero: ¿QUIÉN?',do:'Ahora: ¡la ACCIÓN!',what:'Por último: ¿QUÉ o DÓNDE?'};
const PRAISE=['GREAT!','SUPER!','YES!','AWESOME!','COOL!','WELL DONE!'],PRAISEES=['¡Genial!','¡Súper!','¡Sí!','¡Increíble!','¡Chévere!','¡Muy bien!'];
const E=t=>`<span class="es" lang="es">${t}</span>`;
const INTRO=[['PIP','Hi! I am Pip. This is my train!','¡Hola! Soy Pip. ¡Este es mi tren!'],['PIP','My train carries words.','Mi tren lleva palabras.'],['MIXY','Ha ha! I am Mixy! I mix up all the words!','¡Ja, ja! ¡Soy Mixy! ¡Desordeno todas las palabras!'],['PIP','Oh no! My train can not go!','¡Oh, no! ¡Mi tren no puede andar!'],['PIP','Help me fix the train. Let\'s go!','Ayúdame a arreglar el tren. ¡Vamos!']];
const PRE=[
 [['PIP','Welcome to Word Town!','¡Bienvenido al Pueblo de las Palabras!'],['PIP','Action words live here. Run! Jump! Eat!','Aquí viven las palabras de acción. ¡Correr! ¡Saltar! ¡Comer!'],['PIP','Press ✕ on every word. Listen!','Presiona ✕ en cada palabra. ¡Escucha!']],
 [['MIXY','Ha ha! I hid the words in my cave!','¡Ja, ja! ¡Escondí las palabras en mi cueva!'],['PIP','Look at the picture. Find the action word!','Mira el dibujo. ¡Encuentra la palabra de acción!']],
 [['PIP','Mixy broke my train!','¡Mixy rompió mi tren!'],['PIP','A train needs order.','Un tren necesita orden.'],['PIP','First: WHO? The blue car. Then: the ACTION. The red car.','Primero: ¿QUIÉN? El vagón azul. Después: la ACCIÓN. El vagón rojo.']],
 [['PIP','Big train! Three cars!','¡Tren grande! ¡Tres vagones!'],['PIP','WHO, then ACTION, then WHAT or WHERE.','QUIÉN, luego ACCIÓN, luego QUÉ o DÓNDE.'],['PIP','I eat an apple. Easy!','Yo como una manzana. ¡Fácil!']],
 [['MIXY','My castle has a magic trick!','¡Mi castillo tiene un truco mágico!'],['PIP','With HE, SHE and IT, the action gets an S!','Con HE (él), SHE (ella) e IT (eso), ¡la acción lleva S!'],['PIP','He runs. She eats. It jumps. Hear the S? Sss!','Él corre. Ella come. Eso salta. ¿Oyes la S? ¡Sss!']]];
const CLRES=['¡Grr! ¡Te sabes las palabras!','¡No! ¡Encontraste mis palabras!','¿Qué? ¡El tren se mueve!','¡Oh, no! ¡También los trenes grandes!','¡Encontraste la S mágica!'];
const CLR=['Grr! You know the words!','No! You found my words!','What? The train moves!','Oh no! Big trains too!','You found the magic S!'];
const END=[['MIXY','OK, OK. I am sorry.','Está bien, está bien. Lo siento.'],['MIXY','Can I ride the train too?','¿Puedo subir al tren también?'],['PIP','Yes! Hop on, Mixy!','¡Sí! ¡Súbete, Mixy!'],['PIP','Thank you, hero! You fixed the train!','¡Gracias, héroe! ¡Arreglaste el tren!']];

/* pixel sprites */
const PIP=['....RRRR....','...RRRRRR...','..RRRRRRRRR.','...SSSSSS...','...SKSSKS...','...SSSSSS...','...SSMMSS...','....SSSS....','..BBBBBBBB..','.SBBBBBBBBS.','.SBBBBBBBBS.','...BBBBBB...','...NN..NN...','...KK..KK...'];
const MIX=['.G........G.','.GG......GG.','..PPPPPPPP..','.PPPPPPPPPP.','.PPWKPPWKPP.','.PPWWPPWWPP.','.PPPPPPPPPP.','.PPKWKWKWPP.','.PPPKKKKPPP.','..PPPPPPPP..','..PP....PP..','.PPP....PPP.'];
const PAL={R:'#ff004d',S:'#ffccaa',K:'#000',M:'#7e2553',B:'#29adff',N:'#1d2b53',G:'#00e436',P:'#83769c',W:'#fff1e8'};
function spr(g,s){let r='';g.forEach((row,y)=>[...row].forEach((c,x)=>{if(c!=='.')r+=`<rect x="${x}" y="${y}" width="1.05" height="1.05" fill="${PAL[c]}"/>`}));return `<svg class="spr" viewBox="0 0 ${g[0].length} ${g.length}" width="${g[0].length*s}" height="${g.length*s}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`}
const IC={};
function img(e,sz){if(!(e in IC)){try{const c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d');x.font='19px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,12,13);IC[e]=c.toDataURL()}catch(_){IC[e]=''}}
 return IC[e]?`<img class="pi" src="${IC[e]}" width="${sz}" height="${sz}" alt="">`:`<span style="font-size:${sz*.7}px">${e}</span>`}

/* save */
let S={stars:0,un:0,intro:0,end:0,expert:false,es:true};
try{const r=JSON.parse(localStorage.getItem('verbexpress-v1'));if(r && typeof r==='object'){S.stars=Number.isSafeInteger(r.stars)&&r.stars>=0?r.stars:0;S.un=Number.isInteger(r.un)?Math.max(0,Math.min(4,r.un)):0;S.intro=r.intro===1?1:0;S.end=r.end===1?1:0;S.expert=r.expert===true;S.es=r.es!==false}}catch(e){}
const save=()=>{try{localStorage.setItem('verbexpress-v1',JSON.stringify(S))}catch(e){}};

/* sound and voice */
let sound=true,ac=null,vEn=null;
const pickV=()=>{try{const vs=speechSynthesis.getVoices();vEn=vs.find(v=>/^en[-_]US/i.test(v.lang)&&/google|samantha|aria|jenny/i.test(v.name))||vs.find(v=>/^en[-_]US/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang))||null}catch(e){}};
try{pickV();speechSynthesis.onvoiceschanged=pickV}catch(e){}
function say(t,queue){if(!sound)return;try{if(!queue)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/✕/g,'X').replace(/\b[A-Z]{2,}\b/g,m=>m.toLowerCase()));u.lang='en-US';if(vEn)u.voice=vEn;u.rate=.82;try{window.ChisArcade?.duck(Math.min(8000,500+t.length*85))}catch(_){};speechSynthesis.speak(u)}catch(e){}}
function tone(f,d,t0,type){if(!sound)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.type=type||'square';o.frequency.value=f;const t=ac.currentTime+(t0||0);g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
const blip=()=>tone(660,.06),ding=()=>{tone(988,.08);tone(1319,.12,.08)},boo=()=>{tone(196,.12,0,'sawtooth');tone(147,.2,.12,'sawtooth')};
const yay=()=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,.12,i*.09));
const choo=()=>[0,.3,.6].forEach(t=>tone(110,.18,t,'square'));

const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const hud=(t,x,es)=>`<div class="hud"><span>${t}${es?E(es):''}</span><span>${x||''}</span><span>★ <b>${S.stars}</b></span></div>`;
const KEYS={ok:['✕','k-ok'],back:['○','k-back'],listen:['△','k-listen'],hint:['□','k-hint'],start:['OPTIONS','k-start']};
const KES={NEXT:'seguir',SKIP:'saltar',ENTER:'entrar',TITLE:'inicio',CONTINUE:'seguir','PLAY AGAIN':'jugar otra vez',LISTEN:'escuchar',MAP:'mapa',CHOOSE:'escoger','NEXT TRAIN':'otro tren',PUT:'poner',UNDO:'quitar',HELP:'ayuda'};
const keys=l=>`<div class="keys">${l.map(([a,t])=>`<button class="key ${KEYS[a][1]}" data-a="${a}" tabindex="-1"><i>${KEYS[a][0]}</i><span>${t}${E(KES[t]||'')}</span></button>`).join('')}</div>`;

let cur=null;
const show=s=>{cur=s;s.draw()};
function act(a){
 if(a==='lang'){S.es=!S.es;save();document.body.classList.toggle('noes',!S.es);$('#lang').textContent='ESPAÑOL: '+(S.es?'SÍ':'NO');return}
 if(a==='colors'){S.expert=!S.expert;save();blip();if(cur&&cur.colors)cur.draw();return}
 if(cur&&cur.input)cur.input(a);
}

/* screens */
const Title={draw(){scr.innerHTML=`<div class="title"><div class="logo">VERB<br>EXPRESS</div>${E('El tren de los verbos')}<div>${spr(PIP,9)} &nbsp; ${spr(MIX,8)}</div>
 <button class="cta px" data-a="ok"><span class="blink">▶ PRESS START</span></button>
 <p class="mini">CLICK OR PRESS ENTER ONCE TO TURN ON SOUND${E('Haz clic o presiona Enter una vez para activar el sonido')}</p></div>`},
 input(a){if(a==='ok'||a==='start'){yay();show(S.intro?Map:story(INTRO,()=>{S.intro=1;save();show(Map)}))}}};

function story(lines,next){let i=0,tm=null,full=false;
 const o={draw(){const [who,t,es]=lines[i];const cast=lines.some(l=>l[0]==='MIXY');
  scr.innerHTML=`<div class="scene"><div class="actors">${spr(PIP,9)}${cast?spr(MIX,9):''}</div>
  <div class="dlg px" data-a="ok"><div>${spr(who==='MIXY'?MIX:PIP,5)}</div><div style="flex:1"><b>${who}</b><p id="tx"></p>${E(es)}<span class="nextk blink">✕ ▶</span></div></div></div>${keys([['ok','NEXT'],['start','SKIP']])}`;
  say(t);full=false;const tx=$('#tx');let n=0;clearInterval(tm);
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){tx.textContent=t;full=true;return}
  tm=setInterval(()=>{n++;tx.textContent=t.slice(0,n);if(n%2)tone(880,.02);if(n>=t.length){clearInterval(tm);full=true}},35)},
 input(a){if(a==='start'){clearInterval(tm);next();return}
  if(a!=='ok')return;if(!full){clearInterval(tm);$('#tx').textContent=lines[i][1];full=true;return}
  i++;blip();if(i<lines.length)o.draw();else{try{speechSynthesis.cancel()}catch(e){}next()}}};
 return o}

const Map={sel:0,draw(){this.sel=Math.min(this.sel,4);
 scr.innerHTML=hud('WORLD MAP','','Mapa')+`<p class="task">CHOOSE A STAGE!${E('¡Escoge un escenario!')}</p><div class="map">${ST.map((s,i)=>{const lock=i>S.un;
  return `<button class="node px ${i===this.sel?'cur':''} ${lock?'lock':''}" data-pick="${i}" tabindex="-1"><span class="who">${i===this.sel?spr(PIP,5):''}</span>${img(lock?'🔒':s[1],64)}<span>${s[0]}${E(s[2])}</span><small>${i<S.un||(i===4&&S.end)?'★ CLEAR':lock?'LOCKED':'GO!'}</small></button>`}).join('')}</div>
  ${keys([['ok','ENTER'],['back','TITLE']])}`},
 input(a){if(a==='left'||a==='up'){this.sel=Math.max(0,this.sel-1);blip();this.draw()}
  else if(a==='right'||a==='down'){this.sel=Math.min(4,this.sel+1);blip();this.draw()}
  else if(a==='back')show(Title);
  else if(a==='ok'){const i=this.sel;if(i>S.un){boo();say('Locked! Finish the stage before.');return}
   ding();show(story(PRE[i],()=>show([Learn,Guess,Build,Build,Build][i](i))))}},
 pick(i){if(i>S.un){this.sel=i;this.draw();this.input('ok');return}this.sel=i;this.input('ok')}};

function clear(i){S.stars+=3;const first=i>=S.un;S.un=Math.max(S.un,Math.min(i+1,4));if(i===4&&first)S.un=4;save();yay();
 const fin=i===4&&!S.end;
 show({draw(){scr.innerHTML=`<div class="clear"><h2>STAGE CLEAR!</h2>${E('¡Escenario superado!')}<div>${img('⭐',64)}${img('⭐',64)}${img('⭐',64)}</div>
  <div class="dlg px" style="max-width:720px;width:100%">${spr(MIX,5)}<div><b>MIXY</b><p>${CLR[i]}</p>${E(CLRES[i])}</div></div></div>${keys([['ok','CONTINUE']])}`;say('Stage clear! '+CLR[i])},
  input(a){if(a!=='ok')return;if(fin)show(story(END,()=>{S.end=1;save();show(TheEnd)}));else{Map.sel=Math.min(i+1,4);show(Map)}}})}

const TheEnd={draw(){scr.innerHTML=`<div class="clear"><h2>THE END</h2>${E('Fin')}<div>${spr(PIP,9)} ${img('🚂',110)} ${spr(MIX,8)}</div><p class="task">YOU ARE A VERB HERO! ★ ${S.stars}${E('¡Eres un héroe de los verbos!')}</p></div>${keys([['ok','PLAY AGAIN']])}`;yay();say('The end. You are a verb hero!')},
 input(a){if(a==='ok'){Map.sel=0;show(Map)}}};

function Learn(){const seen=new Set();let c=0,doneT=false;
 const o={draw(){const cols=innerWidth<=560?3:4;o.cols=cols;
  scr.innerHTML=hud(ST[0][0],`${seen.size} / ${V.length}`,ST[0][2])+`<p class="task">PRESS ✕ ON EVERY WORD!${E('¡Presiona ✕ en cada palabra!')}</p>
  <div class="cards">${V.map((v,i)=>`<button class="card px ${seen.has(i)?'seen':''} ${i===c?'cur':''}" data-pick="${i}" tabindex="-1">${img(v[1],72)}<span>${v[0]}${E(v[2])}</span></button>`).join('')}</div>
  ${keys([['ok','LISTEN'],['start','MAP']])}`},
 input(a){const n=V.length,k=o.cols||4;
  if(a==='left')c=(c+n-1)%n;else if(a==='right')c=(c+1)%n;else if(a==='up'){if(c-k>=0)c-=k}else if(a==='down'){if(c+k<n)c+=k}
  else if(a==='start'){show(Map);return}
  else if(a==='ok'||a==='listen'){seen.add(c);ding();say(V[c][0]+'!');o.draw();
   if(seen.size===n&&!doneT){doneT=true;setTimeout(()=>{if(cur===o)clear(0)},1300)}return}
  else return;blip();o.draw()},
 pick(i){c=i;o.input('ok')}};
 return o}

function Guess(){const qs=shuf(V.map((v,i)=>i)).slice(0,8);let k=0,c=0,ops=[],bad=new Set(),miss=false,lock=false,okI=-1;
 const o={draw(){const q=qs[k];
  scr.innerHTML=hud(ST[1][0],`${k+1} / ${qs.length}`,ST[1][2])+`<p class="task">WHAT IS THE ACTION?${E('¿Cuál es la acción?')}</p><div class="bigpic">${img(V[q][1],170)}</div>
  <div class="opts">${ops.map((i,j)=>`<button class="opt px ${j===c?'cur':''} ${bad.has(j)?'bad':''} ${j===okI?'ok':''}" data-pick="${j}" tabindex="-1">${V[i][0]}</button>`).join('')}</div>
  <p class="msg" id="msg"></p>${keys([['ok','CHOOSE'],['start','MAP']])}`},
 next(){const q=qs[k];ops=shuf([q,...shuf(V.map((v,i)=>i).filter(i=>i!==q)).slice(0,2)]);c=0;bad=new Set();miss=false;lock=false;okI=-1;o.draw();say('What is the action?')},
 input(a){if(a==='start'){show(Map);return}if(lock)return;
  if(a==='left'||a==='up'){c=(c+2)%3;blip();o.draw()}else if(a==='right'||a==='down'){c=(c+1)%3;blip();o.draw()}
  else if(a==='ok'){if(ops[c]===qs[k]){lock=true;okI=c;if(!miss)S.stars++;save();o.draw();const p=PRAISE[k%PRAISE.length];$('#msg').innerHTML=p+E(PRAISEES[k%PRAISEES.length]+' '+V[qs[k]][0]+' = '+V[qs[k]][2]);yay();say(V[qs[k]][0]+'! '+p);
    setTimeout(()=>{if(cur!==o)return;k++;k<qs.length?o.next():clear(1)},1600)}
   else{bad.add(c);miss=true;boo();o.draw();$('#msg').innerHTML='TRY AGAIN!'+E('¡Intenta otra vez!');say(V[ops[c]][0]+'? No. Try again!')}}},
 pick(j){c=j;o.input('ok')}};
 o.draw=o.draw;setTimeout(()=>o.next(),0);ops=[qs[0],0,1];return o}

function Build(n){
 const rounds=n===2?shuf(V).slice(0,6).map(v=>{const p=shuf(Object.keys(P))[0];return [[p,v[0]],[P[p][0],v[1]],P[p][1]+' '+v[3][P[p][2]]+'.']}):shuf(n===3?L4:L5).slice(0,6);
 let k=0,w,blocks,placed,c,done,miss,msg;
 const fmt=b=>n===4&&b.r==='do'&&!b.bad?b.t.slice(0,-1)+'<span class="s">s</span>':b.t;
 const avail=()=>blocks.map((b,i)=>i).filter(i=>!placed.includes(i));
 const o={colors:1,
 start(){const r=rounds[k];w=r[0];blocks=w.map((t,i)=>({t,r:ROLE[i]}));if(n===4)blocks.push({t:r[3],r:'do',bad:1});blocks=shuf(blocks);placed=[];c=0;done=false;miss=false;msg='';o.draw();say(n===4?'Who? Action with S. Then what!':'Build the train!')},
 draw(){const r=rounds[k],av=avail();
  scr.innerHTML=hud(ST[n][0],`TRAIN ${k+1} / ${rounds.length}`,ST[n][2])+`<div class="pics">${r[1].map(e=>img(e,96)).join('')}</div><p class="task">${E(r[2])}</p>
  <div class="train" id="tr">${w.map((t,i)=>`<div class="car ${ROLE[i]}">${i?'':'<i></i>'}<span class="lab">${LAB[i]}${E(LABES[i])}</span><span class="slot ${placed[i]!=null?'full':''}">${placed[i]!=null?fmt(blocks[placed[i]]):''}</span></div>`).join('')}</div>
  <div class="pile">${blocks.map((b,i)=>placed.includes(i)?`<span class="blk ghost">${b.t}</span>`:`<button class="blk px ${S.expert?'plain':b.r} ${!done&&i===av[c]?'cur':''}" id="b${i}" data-pick="${i}" tabindex="-1">${fmt(b)}</button>`).join('')}</div>
  <p class="msg">${msg}</p>
  ${keys(done?[['ok','NEXT TRAIN'],['listen','LISTEN']]:[['ok','PUT'],['back','UNDO'],['listen','LISTEN'],['hint','HELP'],['start','MAP']])}`},
 place(i){const b=blocks[i],at=placed.length;
  if(!b.bad&&b.t===w[at]){placed.push(i);c=0;msg='';ding();
   if(placed.length===w.length){done=true;if(!miss)S.stars++;save();msg=PRAISE[k%PRAISE.length]+' ✕ NEXT'+E(PRAISEES[k%PRAISEES.length]+' '+rounds[k][2]);o.draw();$('#tr').classList.add('go');choo();setTimeout(yay,500);say(w.join(' ')+'.');say(PRAISE[k%PRAISE.length],true)}
   else{o.draw();say(b.t)}}
  else{miss=true;boo();msg=b.bad?'ADD THE MAGIC S!'+E('¡Ponle la S mágica!'):(S.expert?HINTX:HINT)[ROLE[at]].toUpperCase()+E((S.expert?HINTXES:HINTES)[ROLE[at]]);o.draw();const el=$('#b'+i);if(el){el.classList.add('no')}
   say(b.bad?'Add the magic S! '+w[0]+' '+w[1]+'.':(S.expert?HINTX:HINT)[ROLE[at]])}},
 input(a){const av=avail();
  if(a==='start'){show(Map);return}
  if(a==='listen'){say(w.join(' ')+'.');return}
  if(done){if(a==='ok'){k++;k<rounds.length?o.start():clear(n)}return}
  if(a==='left'||a==='up'){c=(c+av.length-1)%av.length;blip();o.draw()}
  else if(a==='right'||a==='down'){c=(c+1)%av.length;blip();o.draw()}
  else if(a==='ok')o.place(av[c]);
  else if(a==='back'&&placed.length){placed.pop();c=0;msg='';blip();o.draw()}
  else if(a==='hint'){miss=true;const at=placed.length;const i=blocks.findIndex((b,j)=>!b.bad&&b.t===w[at]&&!placed.includes(j));c=avail().indexOf(i);msg=(S.expert?HINTX:HINT)[ROLE[at]].toUpperCase()+E((S.expert?HINTXES:HINTES)[ROLE[at]]);o.draw();say((S.expert?HINTX:HINT)[ROLE[at]])}},
 pick(i){if(done){o.input('ok');return}c=avail().indexOf(i);o.place(i)}};
 setTimeout(()=>o.start(),0);w=rounds[0][0];blocks=[];placed=[];c=0;done=false;msg='';o.draw=o.draw;
 return o}

/* input: clicks, keyboard, controller */
scr.addEventListener('click',e=>{const a=e.target.closest('[data-a]'),p=e.target.closest('[data-pick]');
 if(p&&cur&&cur.pick)cur.pick(+p.dataset.pick);else if(a)act(a.dataset.a)});
const KM={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Enter:'ok',' ':'ok',Backspace:'back',Escape:'start',l:'listen',L:'listen',h:'hint',H:'hint',c:'colors',C:'colors',e:'lang',E:'lang'};
addEventListener('keydown',e=>{const a=KM[e.key];if(!a||e.defaultPrevented||(e.key==='Escape'&&document.documentElement.classList.contains('arcade-expanded'))||e.target.closest('.adult,.bar,.arcade-back,[data-arcade-controls]')||((e.key==='Enter'||e.key===' ')&&e.target.closest('.cta')))return;e.preventDefault();if(!e.repeat||/left|right|up|down/.test(a))act(a)});
const BM={0:'ok',1:'back',2:'hint',3:'listen',8:'colors',9:'start',12:'up',13:'down',14:'left',15:'right'};
const prev={};let axT=0;
function poll(t){let any=false;const gps=navigator.getGamepads?navigator.getGamepads():[];
 for(const gp of gps){if(!gp)continue;any=true;
  for(const b in BM){const p=!!(gp.buttons[b]&&gp.buttons[b].pressed),id=gp.index+':'+b;if(p&&!prev[id])act(BM[b]);prev[id]=p}
  const x=gp.axes[0]||0,y=gp.axes[1]||0;
  if(Math.abs(x)>.6||Math.abs(y)>.6){if(t-axT>280){axT=t;act(Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up'))}}else axT=0}
 const pd=$('#pad');if(pd.classList.contains('on')!==any){pd.classList.toggle('on',any);pd.textContent=any?'🎮 CONTROLLER READY':'🎮 NO CONTROLLER'}
 requestAnimationFrame(poll)}
try{requestAnimationFrame(poll)}catch(e){}
addEventListener('gamepadconnected',()=>ding());

const lang=()=>{document.body.classList.toggle('noes',!S.es);$('#lang').textContent='ESPAÑOL: '+(S.es?'SÍ':'NO')};lang();
$('#lang').onclick=()=>{S.es=!S.es;save();lang()};
$('#snd').onclick=()=>{sound=!sound;$('#snd').textContent='SOUND: '+(sound?'ON':'OFF');if(!sound)try{speechSynthesis.cancel()}catch(e){}};
addEventListener('resize',()=>{if(cur&&cur.cols&&(innerWidth<=560?3:4)!==cur.cols)cur.draw()});
show(Title);
}
