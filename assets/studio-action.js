(() => {
  'use strict';
  const configs=Object.freeze({
    moles:['Túneles sorpresa','Toca solo el topo con la respuesta correcta. También puedes usar la tecla del número de su túnel.'],
    plane:['Piloto de las nubes','Cambia de carril con ↑ y ↓ o toca una pista. Pulsa Volar para elegir.'],
    balloons:['Globos al buzón','Revienta el globo. Envíalo al buzón con la definición correcta.'],
    fruit:['Frutas viajeras','Atrapa la fruta que lleva la respuesta correcta.'],
    maze:['Senderos secretos','Busca la puerta correcta con las flechas o los botones. Evita la sombra que patrulla el sendero.'],
    'quiz-show':['Estudio de preguntas','Responde antes de que el reloj llegue a cero. Tienes dos comodines para toda la partida.'],
    wager:['Atrévete a sumar','Elige cuántos puntos arriesgar antes de responder.'],
    'true-false':['¿Cierto o no?','Decide si cada frase es verdadera o falsa.']
  });
  const timedTypes=new Set(['quiz-show','true-false']);
  const mazeMap=['..0......','.#####.#.','...S...#1','.###.#.#.','..2#...#.','.#...#...','3..#4...5'];
  const wait=(n)=>Math.max(12,Math.min(90,Number(n)||0));
  const norm=(v)=>String(v??'').trim().normalize('NFC').toLocaleLowerCase('es');
  const trueWords=new Set(['true','verdadero','sí','si','cierto','correcto','1']);
  const falseWords=new Set(['false','falso','no','incorrecto','0']);
  const el=(tag,cls='',content='')=>{const e=document.createElement(tag);if(cls)e.className=cls;if(content!=='')e.textContent=content;return e;};
  function normalized(row,type){
    if(!row||typeof row!=='object')return null;
    const prompt=String(row.prompt??'').trim().slice(0,420);
    let options=[...new Set((Array.isArray(row.options)?row.options:[]).map(v=>String(v??'').trim().slice(0,180)).filter(Boolean))].slice(0,6);
    let key=norm(row.answer);
    if(type==='true-false'){
      options=['Verdadero','Falso'];key=trueWords.has(key)?'verdadero':falseWords.has(key)?'falso':key;
    }
    const answer=options.findIndex(v=>norm(v)===key);
    if(!prompt||options.length<2||answer<0||new Set(options.map(norm)).size!==options.length)return null;
    return {prompt,options,answer,seconds:row.seconds?wait(row.seconds):type==='true-false'?16:28};
  }

  function mount(host,config={}){
    if(!host||typeof host.replaceChildren!=='function')throw new TypeError('Elige un contenedor para el juego.');
    active.get(host)?.();
    const {type,items,onComplete}=config;
    const spec=Object.hasOwn(configs,type)?configs[type]:null;
    const rows=Array.isArray(items)&&spec?items.slice(0,100).map(row=>normalized(row,type)):null;
    if(!spec||!rows?.length||rows.includes(null)){
      const note=el('p','sa-validation','No se pudo iniciar. Agrega un enunciado y al menos dos opciones distintas; una debe ser la respuesta correcta.');
      note.setAttribute('role','status');host.replaceChildren(note);
      return ()=>{if(note.parentElement===host)note.remove();};
    }

    const root=el('section','sa-game');
    root.dataset.type=type;
    const header=el('header','sa-head');
    const left=el('div');
    const brand=el('p','sa-brand','CHISPAS · TALLER');
    const title=el('h2','sa-title',spec[0]);
    left.append(brand,title);
    const points=el('p','sa-points');
    header.append(left,points);
    const hud=el('div','sa-hud');
    const steps=el('p','sa-step');
    const tempo=el('div','sa-tempo');
    const timing=el('p','sa-clock');
    const tick=el('progress','sa-tick');
    tick.setAttribute('aria-label','Tiempo restante');
    tempo.append(timing,tick);
    hud.append(steps,tempo);
    const prompt=el('h3','sa-prompt');prompt.tabIndex=-1;
    const instructions=el('p','sa-help',spec[1]);
    const stage=el('div','sa-stage');
    const foot=el('div','sa-foot');
    const message=el('p','sa-feedback');message.setAttribute('role','status');
    const next=makeButton('Siguiente',()=>draw(true),'sa-btn sa-next');next.hidden=true;
    foot.append(message,next);
    root.append(header,hud,prompt,instructions,stage,foot);
    host.replaceChildren(root);
    let index=-1,correct=0,score=type==='wager'?10:0,locked=false,done=false,stopped=false;
    let timer=null,endAt=0,remaining=0,moveTimer=null,timed=timedTypes.has(type),still=false;
    let quiet=false,ctx;try{const prefs=JSON.parse(localStorage.getItem('miss-steffi-apoyos-v1')||'{}');quiet=!!prefs?.quiet;still=!!prefs?.calm;}catch{}
    const reduced=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
    let aidRemove=true,aidTime=true;
    const lifetime=new AbortController();
    const opts={signal:lifetime.signal};
    const lowered=()=>still||!!reduced?.matches;
    let onMotion=()=>{};
    function makeButton(label,fn,cls='sa-btn'){
      const button=el('button',cls,label);button.type='button';button.addEventListener('click',fn);return button;
    }
    function halt(){clearInterval(timer);clearTimeout(moveTimer);timer=moveTimer=null;}
    function dispose(){
      if(stopped)return;stopped=true;halt();lifetime.abort();if(ctx?.state!=='closed')ctx?.close?.().catch(()=>{});
      if(active.get(host)===dispose)active.delete(host);
      if(root.parentElement===host)root.remove();
    }
    active.set(host,dispose);
    const mode=timed?makeButton('Sin reloj',()=>{timed=false;halt();tempo.hidden=true;mode.hidden=true;const aid=stage.querySelector('.sa-time-aid');if(aid)aid.disabled=true;} ,'sa-btn sa-mini'):null;
    const motion=(['moles','fruit','maze'].includes(type))?makeButton('Pausar movimiento',()=>{still=!still;root.dataset.still=String(lowered());motion.textContent=still?'Activar movimiento':'Pausar movimiento';onMotion();},'sa-btn sa-mini'):null;
    if(motion)motion.textContent=still?'Activar movimiento':'Pausar movimiento';
    if(mode)hud.append(mode);if(motion&&!reduced?.matches)hud.append(motion);
    root.dataset.still=String(lowered());
    reduced?.addEventListener?.('change',()=>{root.dataset.still=String(lowered());if(motion)motion.hidden=!!reduced.matches;onMotion();},opts);
    document.addEventListener('visibilitychange',()=>{
      if(!timed||locked||!timer)return;
      if(document.hidden)remaining=Math.max(0,endAt-Date.now());
      else endAt=Date.now()+remaining;
    },opts);

    function ring(right){
      if(quiet||document.hidden)return;
      const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
      try{
        ctx=ctx||new Audio();
        const play=()=>{
          if(stopped||ctx.state!=='running')return;
          const start=ctx.currentTime+.01;
          for(const [i,f] of (right?[659.25,879.99]:[293.66]).entries()){
            const o=ctx.createOscillator(),g=ctx.createGain(),t=start+i*.075;
            o.frequency.value=f;o.type='sine';g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.075,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.19);
            o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.2);
            o.addEventListener('ended',()=>{o.disconnect();g.disconnect();},{once:true});
          }
        };if(ctx.state==='suspended')ctx.resume().then(play).catch(()=>{});else play();
      }catch{}
    }
    function setClock(seconds){
      if(!timed){tempo.hidden=true;return;}
      tick.max=seconds;tick.value=seconds;tempo.hidden=false;
      remaining=seconds*1000;endAt=Date.now()+remaining;
      const refresh=()=>{
        if(stopped||locked||document.hidden)return;
        remaining=Math.max(0,endAt-Date.now());const secs=Math.ceil(remaining/1000);
        if(tick.value!==secs||!timing.textContent){timing.textContent=secs+' s';tick.value=secs;}
        if(!secs)respond(-1);
      };
      timing.textContent='';refresh();timer=setInterval(refresh,150);
    }
    function tile(label,value,extra=''){
      const b=makeButton(label,()=>respond(value),'sa-btn sa-tile '+extra);
      b.dataset.choice=String(value);return b;
    }
    let stake=0, extraPoints=0;
    function respond(choice){
      if(stopped||locked)return;
      const row=rows[index];if(!row)return;
      locked=true;halt();const right=choice===row.answer;
      if(right)correct++;
      if(type==='wager')score+=right?stake:-stake;
      else if(right)score+=100+extraPoints+(type==='quiz-show'&&timed?Math.floor(remaining/1000):0);
      points.textContent=score+' pts';
      stage.querySelectorAll('button').forEach(b=>b.disabled=true);
      stage.querySelectorAll('[data-choice]').forEach(b=>{
        const id=Number(b.dataset.choice);
        if(id===row.answer)b.dataset.result='right';
        else if(id===choice)b.dataset.result='wrong';
      });
      foot.dataset.result=right?'right':'wrong';
      message.textContent=right?'¡Encontraste la respuesta!':(choice===-1?'Se acabó el tiempo. ':'')+'Respuesta: '+row.options[row.answer]+'.';
      ring(right);
      next.textContent=index+1===rows.length?'Ver resultado':'Siguiente reto';next.hidden=false;next.focus({preventScroll:true});
    }
    function navBox(entries,handler){
      const controls=el('div','sa-controls');
      for(const [glyph,label,dir] of entries){
        const b=makeButton(glyph,()=>handler(dir),'sa-btn sa-arrow');
        b.setAttribute('aria-label',label);controls.append(b);
      }
      return controls;
    }
    const rowLabel=(i)=>String.fromCharCode(65+i);
    function plane(row){
      const lanes=el('div','sa-lanes');
      const runway=el('div','sa-runway');
      runway.tabIndex=0;runway.setAttribute('aria-label','Carriles del avión');
      let lane=0;
      const ship=el('span','sa-plane','✈');ship.setAttribute('aria-hidden','true');
      const tiles=row.options.map((s,i)=>{
        const option=makeButton(s,()=>mark(i),'sa-btn sa-lane');
        option.dataset.choice=String(i);return option;
      });
      function mark(n){
        lane=Math.max(0,Math.min(n,tiles.length-1));
        tiles.forEach((b,i)=>{b.setAttribute('aria-pressed',String(lane===i));});
        tiles[lane].prepend(ship);runway.dataset.lane=String(lane+1);
      }
      function fly(){runway.dataset.fly='true';respond(lane);}
      runway.addEventListener('keydown',e=>{
        if(locked||e.target!==runway)return;
        if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();mark(lane+(e.key==='ArrowUp'?-1:1));}
        if(e.key==='Enter'||e.key===' '){e.preventDefault();fly();}
      });
      runway.append(...tiles);mark(0);
      lanes.append(runway,navBox([['↑','Carril anterior',-1],['↓','Carril siguiente',1]],n=>mark(lane+n)),makeButton('Volar por este carril',fly,'sa-btn sa-primary'));
      stage.append(lanes);
    }
    function balloons(row){
      const drop=el('div','sa-drop');
      const balloon=makeButton('Reventar globo',()=>{
        balloon.disabled=true;drop.dataset.popped='true';box.hidden=false;
        payload.hidden=false;box.querySelector('button')?.focus({preventScroll:true});
      },'sa-btn sa-balloon');
      const payload=el('p','sa-payload',row.prompt);payload.hidden=true;
      const box=el('div','sa-boxes');box.hidden=true;
      row.options.forEach((label,i)=>box.append(tile(label,i,'sa-box')));
      drop.append(balloon,payload,box);stage.append(drop);
    }
    function moles(row){
      const board=el('div','sa-moles'), readout=el('p','sa-target');
      readout.setAttribute('aria-label','Topo en superficie');
      let up=(index+rows.length)%row.options.length,stepsOpen=0;
      const holes=row.options.map((option,i)=>{
        const b=makeButton(String(i+1),()=>hit(i),'sa-btn sa-hole');
        const mole=el('span','sa-mole','•ᴥ•');mole.setAttribute('aria-hidden','true');
        const label=el('span','sa-hole-label',option);b.append(mole,label);
        b.dataset.choice=String(i);return b;
      });
      function highlight(){
        const practice=lowered();
        holes.forEach((b,i)=>{
          b.dataset.up=String(practice||i===up);
          b.setAttribute('aria-label','Túnel '+(i+1)+': '+row.options[i]+(practice||i===up?' · topo visible':''));
        });
        readout.textContent=practice?'Todos los topos están visibles.':'Topo en el túnel '+(up+1)+'.';
      }
      function hit(i){
        if(locked)return;
        if(!lowered()&&i!==up){message.textContent='Ese topo se escondió. Espera el siguiente.';return;}
        respond(i);
      }
      function loop(){
        if(locked||stopped)return;
        if(!document.hidden&&!lowered()){
          up=(up+1)%holes.length;
          if(++stepsOpen>holes.length*4){
            up=(row.answer+1)%holes.length;stepsOpen=0;
          }
        }
        highlight();moveTimer=setTimeout(loop,1650);
      }
      board.append(...holes);
      board.addEventListener('keydown',e=>{
        if(!locked&&/^[1-6]$/.test(e.key)&&Number(e.key)<=holes.length){e.preventDefault();hit(Number(e.key)-1);}
      });
      stage.append(board,readout);onMotion=highlight;highlight();moveTimer=setTimeout(loop,1650);
    }
    function fruit(row){
      const orchard=el('div','sa-orchard');
      let shift=0;const fruits=[];
      const fruitMarks=['🍎','🍐','🍋','🍇','🍊','🍓'];
      row.options.forEach((label,i)=>{
        const b=tile(label,i,'sa-fruit');
        const decal=el('span','sa-fruit-mark',fruitMarks[i]);decal.setAttribute('aria-hidden','true');
        b.prepend(decal);b.style.setProperty('--sa-phase',String(i));orchard.append(b);fruits.push(b);
      });
      function drift(){
        if(stopped||locked)return;
        if(!lowered()&&!document.hidden&&!orchard.contains(document.activeElement)&&!orchard.matches(':hover')){
          shift=(shift+1)%fruits.length;
          fruits.forEach((b,i)=>b.style.order=String((i+shift)%fruits.length));
        }
        moveTimer=setTimeout(drift,3200);
      }
      onMotion=()=>{if(lowered())fruits.forEach(b=>b.style.removeProperty('order'));};
      stage.append(orchard);moveTimer=setTimeout(drift,3200);
    }
    function maze(row){
      const layout=el('div','sa-maze-layout');
      const grid=el('div','sa-maze');grid.tabIndex=0;
      grid.setAttribute('aria-label','Laberinto de 9 columnas por 7 filas. Usa flechas o botones para moverte.');
      const way=el('p','sa-way');way.setAttribute('role','status');
      const legend=el('ul','sa-maze-legend');
      const dots=[];
      let x=3,y=2,patrolStep=0;
      const patrol=[[6,3],[6,4],[5,4],[4,4],[5,4],[6,4],[6,3],[6,2],[5,2],[6,2]];
      mazeMap.forEach((line,ry)=>Array.from(line).forEach((c,cx)=>{
        const gate=Number(c),tile=el('span','sa-cell');
        tile.setAttribute('aria-hidden','true');
        if(c==='#')tile.classList.add('sa-wall');
        if(/[0-5]/.test(c)&&gate<row.options.length){tile.classList.add('sa-gate');tile.textContent=rowLabel(gate);tile.dataset.choice=String(gate);}
        if(cx===x&&ry===y)tile.classList.add('sa-runner');
        dots.push(tile);grid.append(tile);
      }));
      row.options.forEach((label,i)=>{
        const li=el('li','sa-gate-label');li.dataset.choice=String(i);
        li.append(el('b','',rowLabel(i)),el('span','',label));legend.append(li);
      });
      function restartIfTagged(){
        const [ex,ey]=patrol[patrolStep];
        if(lowered()||x!==ex||y!==ey)return false;
        dots[y*9+x].classList.remove('sa-runner');x=3;y=2;dots[y*9+x].classList.add('sa-runner');
        way.textContent='La sombra te encontró. Volviste al inicio.';return true;
      }
      function renderPatrol(){
        dots.forEach(cell=>cell.classList.remove('sa-enemy'));
        if(!lowered()){
          const [ex,ey]=patrol[patrolStep];
          dots[ey*9+ex].classList.add('sa-enemy');
        }
      }
      function patrolLoop(){
        if(stopped||locked)return;
        if(!lowered()&&!document.hidden){
          patrolStep=(patrolStep+1)%patrol.length;renderPatrol();restartIfTagged();
        }
        moveTimer=setTimeout(patrolLoop,1500);
      }
      function move(dir){
        if(locked||stopped)return;
        const n={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]}[dir];if(!n)return;
        const nx=x+n[0],ny=y+n[1],c=mazeMap[ny]?.[nx];
        if(!c||c==='#'){way.textContent='Hay una pared. Prueba otra dirección.';return;}
        dots[y*9+x].classList.remove('sa-runner');x=nx;y=ny;
        dots[y*9+x].classList.add('sa-runner');
        way.textContent='Fila '+(y+1)+', columna '+(x+1)+'.';
        if(!restartIfTagged()&&/[0-5]/.test(c)&&Number(c)<row.options.length)respond(Number(c));
      }
      grid.addEventListener('keydown',e=>{
        if(e.key.startsWith('Arrow')){e.preventDefault();move(e.key.slice(5).toLowerCase());}
      });
      layout.append(grid,navBox([['↑','Mover arriba','up'],['←','Mover a la izquierda','left'],['↓','Mover abajo','down'],['→','Mover a la derecha','right']],move),way,legend);
      stage.append(layout);way.textContent='Fila '+(y+1)+', columna '+(x+1)+'.';
      onMotion=renderPatrol;renderPatrol();moveTimer=setTimeout(patrolLoop,1500);
    }
    function quiz(row){
      const bar=el('div','sa-controls sa-aids');
      const cut=(row.options.length>2)?makeButton('Quitar 1 opción',()=>{
        if(locked||!aidRemove)return;aidRemove=false;cut.disabled=true;
        const wrong=row.options.findIndex((_,i)=>i!==row.answer);
        list.querySelector('[data-choice="'+wrong+'"]').hidden=true;
      },'sa-btn sa-mini'):null;
      const clock=makeButton('+10 segundos',()=>{
        if(locked||!aidTime||!timed)return;aidTime=false;
        if(document.hidden)remaining+=10000;else endAt+=10000;
        tick.max=Number(tick.max)+10;clock.disabled=true;
      },'sa-btn sa-mini sa-time-aid');
      if(cut){cut.disabled=!aidRemove;bar.append(cut);}clock.disabled=!aidTime||!timed;bar.append(clock);
      if(index===rows.length-1){bar.append(el('span','sa-bonus','Última ronda · +100 pts'));extraPoints=100;}
      const list=el('div','sa-options');row.options.forEach((label,i)=>list.append(tile(label,i)));
      stage.append(bar,list);
    }
    function wager(row){
      const bar=el('div','sa-controls sa-risks');
      const label=el('p','sa-way','¿Cuántos puntos quieres arriesgar?');
      const list=el('div','sa-options');list.hidden=true;
      row.options.forEach((option,i)=>list.append(tile(option,i)));
      const values=[...new Set([Math.min(1,score),Math.min(3,score),Math.min(5,score)])];
      values.forEach(n=>{
        const b=makeButton(n===0?'Jugar sin puntos':n+(n===1?' punto':' puntos'),()=>{
          if(locked)return;
          stake=n;label.textContent=n?'En juego: '+n+' pts':'Ronda sin apuesta';
          bar.querySelectorAll('button').forEach(k=>{k.disabled=true;k.setAttribute('aria-pressed',String(k===b));});
          list.hidden=false;list.querySelector('button')?.focus({preventScroll:true});
        });
        b.setAttribute('aria-pressed','false');bar.append(b);
      });
      stage.append(label,bar,list);
    }
    function boolean(row){
      const choices=el('div','sa-options sa-binary');
      row.options.forEach((label,i)=>{
        const b=tile(label,i,i===0?'sa-affirm':'sa-negate');
        const mark=el('span','sa-binary-mark',i===0?'✓':'×');mark.setAttribute('aria-hidden','true');b.prepend(mark);
        choices.append(b);
      });
      stage.append(choices);
    }
    function draw(focus=false){
      if(stopped||done)return;
      halt();index++;locked=false;stake=0;extraPoints=0;onMotion=()=>{};
      message.textContent='';next.hidden=true;delete foot.dataset.result;stage.replaceChildren();
      if(index>=rows.length){
        done=true;tempo.hidden=true;if(mode)mode.hidden=true;if(motion)motion.hidden=true;
        steps.textContent='Actividad completada';
        prompt.textContent=correct+' de '+rows.length+' retos correctos';
        instructions.textContent='Terminaste con '+score+' puntos.';
        if(focus)prompt.focus({preventScroll:true});
        if(typeof onComplete==='function')onComplete({correct,total:rows.length,score});
        return;
      }
      const row=rows[index];
      steps.textContent='Reto '+(index+1)+' / '+rows.length;points.textContent=score+' pts';
      prompt.textContent=row.prompt;
      const build={moles,plane,balloons,fruit,maze,'quiz-show':quiz,wager,'true-false':boolean}[type];
      build(row);setClock(row.seconds);
      if(focus)prompt.focus({preventScroll:true});
    }
    draw();return dispose;
  }
  const active=new WeakMap();
  window.ChisStudioAction=Object.freeze({mount,types:Object.freeze(Object.keys(configs))});
})();

