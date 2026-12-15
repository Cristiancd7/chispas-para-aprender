(() => {
  "use strict";
  const tr=text=>window.ChispasEnglish?.translate(text)??text;
  const show=(host,es)=>{
    host.textContent=tr(es);
    if(host.textContent!==es)window.ChispasEnglish?.addCaption(host,es);
  };
  // Walk each piece clockwise. Adjacent pieces share the same edge with opposite normals.
  function pieceOutline(col,row,cols,rows) {
    const sign=(x,y)=>((x*17+y*13+x*y*7)%5<2 ? 1 : -1);
    const path=new Path2D();
    path.moveTo(0,0);
    function edge(x,y,dx,dy,tab) {
      const point=(u,v)=>[x+dx*u+dy*v*tab,y+dy*u-dx*v*tab];
      if (tab) {
        path.lineTo(...point(.35,0));
        path.bezierCurveTo(...point(.52,0),...point(.32,.22),...point(.5,.22));
        path.bezierCurveTo(...point(.68,.22),...point(.48,0),...point(.65,0));
      }
      path.lineTo(...point(1,0));
    }
    edge(0,0,1,0,row ? -sign(col,row-1):0);
    edge(1,0,0,1,col<cols-1 ? sign(row+3,col):0);
    edge(1,1,-1,0,row<rows-1 ? sign(col,row):0);
    edge(0,1,0,-1,col ? -sign(row+3,col-1):0);
    path.closePath();
    return path;
  }
  function tileCanvas(image,task,index,ghost) {
    const {cols,rows,scene}=task;
    const col=index%cols,row=Math.floor(index/cols);
    const w=image.naturalWidth/3,h=image.naturalHeight/3;
    const canvas=document.createElement("canvas");
    canvas.width=270;
    canvas.height=Math.round(270*h*cols/(w*rows));
    const ctx=canvas.getContext("2d");
    ctx.scale(canvas.width/1.5,canvas.height/1.5);
    ctx.translate(.25,.25);
    const outline=pieceOutline(col,row,cols,rows);
    ctx.save();
    ctx.clip(outline);
    ctx.drawImage(image,scene%3*w+3,Math.floor(scene/3)*h+3,w-6,h-6,-col,-row,cols,rows);
    ctx.restore();
    ctx.lineJoin="round";
    ctx.strokeStyle=ghost?"#fffce5":"#34280c88";
    ctx.lineWidth=ghost ? .018 : .012;
    ctx.stroke(outline);
    if (!ghost) {
      ctx.translate(.006,.007);
      ctx.strokeStyle="#fff9d9a8";
      ctx.lineWidth=.007;
      ctx.stroke(outline);
    }
    return canvas;
  }

  function checkpoint({cols,rows,scene}) {
    const key="chispas-jigsaw-v1-"+scene+"-"+cols+"-"+rows;
    const saved=new Set();
    try {
      const history=JSON.parse(localStorage.getItem(key));
      if (Array.isArray(history)) for (const i of history) {
        if(Number.isInteger(i)&&i>=0&&i<cols*rows) saved.add(i);
      }
    } catch {}
    return {key,saved};
  }
  function play(api) {
    const {task,node,playButton,button,shuffle,finish,incorrect,announce,insert}=api;
    const {cols,rows}=task;
    const total=cols*rows;
    const {key,saved}=checkpoint(task);
    const frame=node("div",undefined,"puzzle");
    frame.style.setProperty("--columns",cols);
    frame.style.setProperty("--rows",rows);
    const tools=node("div",undefined,"puzzle-toolbar");
    const count=node("strong");
    const board=node("div",undefined,"puzzle-board");
    board.setAttribute("aria-label","Board with "+cols+" columns and "+rows+" rows");
    board.setAttribute("role","group");
    const rack=node("div",undefined,"puzzle-rack");
    const tiles=node("div",undefined,"puzzle-tiles");
    const trayTitle=node("h3","Piezas");
    const notice=node("span","Cargando imagen…");
    notice.setAttribute("role","status");
    const targetButtons=[],pieceButtons=[];
    let selected=-1;
    let drag=null;
    let hintIndex=-1;
    const update=()=>{count.textContent=saved.size+" / "+total+" pieces";};
    update();
    const pages=node("div",undefined,"puzzle-pages");
    const pageLabel=node("span");
    const perPage=8;
    let page=0;
    const prev=button("‹",()=>paginate(-1));
    const next=button("›",()=>paginate(1));
    prev.setAttribute("aria-label","Previous pieces");
    next.setAttribute("aria-label","More pieces");
    pages.append(prev,pageLabel,next);
    pages.hidden=true;
    function paginate(delta=0) {
      if(delta)choose(-1);
      const remaining=[...tiles.children].filter(piece=>!piece.disabled);
      const n=Math.ceil(remaining.length/perPage);
      page=Math.max(0,Math.min(page+delta,n-1));
      pages.hidden=n<2;
      pageLabel.textContent=(page+1)+" / "+n;
      prev.disabled=page===0;
      next.disabled=page>=n-1;
      remaining.forEach((piece,i)=>piece.hidden=Math.floor(i/perPage)!==page);
    }

    const reference=button("Ver imagen",()=>{
      const show=board.classList.toggle("reference");
      reference.setAttribute("aria-pressed",String(show));
      reference.textContent=tr(show?"Ocultar imagen":"Ver imagen");
      window.ChispasEnglish.addCaption(reference,show?"Ocultar imagen":"Ver imagen");
    });
    reference.setAttribute("aria-pressed","false");
    const help=button("Pista",()=>{
      if(selected<0) choose(pieceButtons.findIndex(b=>b&&!b.hidden));
      if (selected<0) return;
      targetButtons[selected].classList.add("hinted");
      hintIndex=selected;
      notice.textContent=locationOf(selected);
      window.ChispasEnglish.addCaption(notice,"Fila "+(Math.floor(selected/cols)+1)+", columna "+(selected%cols+1)+".");
    });
    const locationOf=i=>"Row "+(Math.floor(i/cols)+1)+", column "+(i%cols+1)+".";
    tools.append(count,reference,help);
    reference.disabled=help.disabled=true;
    rack.append(trayTitle,pages,tiles);
    frame.append(tools,board,rack,notice);
    insert(frame);

    function choose(index) {
      if(index>=0)window.ChisArcade?.effect("grab");
      if (hintIndex>=0) targetButtons[hintIndex].classList.remove("hinted");
      hintIndex=-1;
      if (selected>=0) pieceButtons[selected].setAttribute("aria-pressed","false");
      selected=index;
      if (selected>=0) {
        pieceButtons[index].setAttribute("aria-pressed","true");
        show(notice,"Busca su lugar en el tablero.".trim());
      }
    }
    function quiz() {
      rack.replaceChildren();
      rack.classList.add("quiz");
      reference.hidden=help.hidden=true;
      board.classList.add("complete");
      show(notice,"¡Imagen completa! Ahora responde.".trim());
      const title=node("h3",task.question);
      title.lang="en";
      title.tabIndex=-1;
      rack.append(title,node("p",task.translation,"campaign-subtitle"));
      rack.append(button("Escuchar pregunta",()=>announce(task.question,"en-US",true)));
      for(const option of shuffle(task.options)) {
        const answer=playButton(option,()=>{
          if (option===task.answer) {
            try { localStorage.removeItem(key); } catch {}
            finish("¡Lo lograste! "+option+".");
          } else incorrect("Mira la imagen con atención y vuelve a intentarlo.");
        });
        answer.lang="en";
        window.ChispasEnglish.addCaption(answer,window.ChispasEnglish.words[option]);
        rack.append(answer);
      }
      title.focus();
      announce(task.question,"en-US");
    }
    function drop(index) {
      if (selected<0) {window.ChisArcade?.effect("wrong");show(notice,"Elige primero una pieza.".trim());return;}
      if (saved.has(index)) return;
      if (selected!==index) {
        window.ChisArcade?.effect("wrong");
        show(notice,"Prueba otro lugar. Fíjate en la forma de los bordes.".trim());
        targetButtons[index].classList.add("shaking");
        setTimeout(()=>targetButtons[index].classList.remove("shaking"),270);
        window.ChisArcade?.effect("wrong");
        return;
      }
      choose(-1);
      saved.add(index);
      try {localStorage.setItem(key,JSON.stringify([...saved]));} catch {}
      lock(index);
      targetButtons[index].classList.add("snapped");
      window.ChisArcade?.effect("flip");
      update();
      window.ChisArcade?.effect("snap");
      show(notice,"¡Encajó!".trim());
      if(saved.size===total) quiz();
      else {
        paginate();
        tiles.querySelector("button:not([hidden])")?.focus({preventScroll:true});
      }
    }
    function lock(i) {
      pieceButtons[i].hidden=true;
      pieceButtons[i].disabled=true;
      const slot=targetButtons[i];
      slot.replaceChildren(tileCanvas(image,task,i,false));
      slot.classList.add("placed");
      slot.disabled=true;
    }
    function findSlot(e) {
      const bounds=board.getBoundingClientRect();
      const x=(e.clientX-bounds.left-board.clientLeft)/board.clientWidth;
      const y=(e.clientY-bounds.top-board.clientTop)/board.clientHeight;
      return x<0||y<0||x>=1||y>=1?-1:Math.floor(y*rows)*cols+Math.floor(x*cols);
    }
    function makeDraggable(piece,index) {
      let suppress=false;
      piece.addEventListener("click",e=>{
        if (suppress&&e.detail) {suppress=false;return;}
        choose(index);
        if(!e.detail) targetButtons.find(b=>!b.disabled)?.focus();
      });
      piece.addEventListener("pointerdown",e=>{
        if (e.button!==0 || drag || !e.isPrimary) return;
        suppress=false;
        piece.setPointerCapture(e.pointerId);
        drag={x:e.clientX,y:e.clientY,pointer:e.pointerId,slot:-1};
      });
      piece.addEventListener("pointermove",e=>{
        if (drag?.pointer!==e.pointerId) return;
        if (!drag.canvas) {
          if (Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5) return;
          choose(index);
          drag.canvas=tileCanvas(image,task,index,false);
          drag.canvas.className="puzzle-float";
          drag.canvas.style.width=board.getBoundingClientRect().width/cols*1.5+"px";
          frame.append(drag.canvas);
        }
        drag.canvas.style.left=e.clientX+"px";
        drag.canvas.style.top=e.clientY+"px";
        targetButtons[drag.slot]?.classList.remove("aim");
        drag.slot=findSlot(e);
        targetButtons[drag.slot]?.classList.add("aim");
      });
      const release=e=>{
        if (drag?.pointer!==e.pointerId) return;
        const moved=!!drag.canvas;
        targetButtons[drag.slot]?.classList.remove("aim");
        drag.canvas?.remove();
        drag=null;
        if (moved&&e.type==="pointerup") {
          suppress=true;
          const target=findSlot(e);
          if (target>=0) drop(target);
          else show(notice,"Toca el lugar donde quieres colocarla.".trim());
        }
      };
      for (const name of ["pointerup","pointercancel","lostpointercapture"]) piece.addEventListener(name,release);
    }

    const image=new Image();
    image.onload=()=>{
      if(!frame.isConnected)return;
      show(notice,"Elige una pieza para empezar.".trim());
      for(let i=0;i<total;i++) {
        const slot=playButton("",()=>drop(i),"puzzle-slot");
        slot.setAttribute("aria-label",locationOf(i));
        slot.append(tileCanvas(image,task,i,true));
        slot.addEventListener("keydown",event=>{
          const delta={ArrowLeft:-1,ArrowRight:1,ArrowDown:cols,ArrowUp:-cols}[event.key];
          if(!delta)return;
          event.preventDefault();
          let next=i+delta;
          while(targetButtons[next]?.disabled)next+=delta;
          targetButtons[next]?.focus();
        });
        targetButtons.push(slot);
        board.append(slot);
      }
      const order=shuffle(Array.from({length:total},(_,i)=>i));
      order.forEach((i,number)=>{
        const piece=node("button",undefined,"puzzle-piece");
        piece.type="button";
        piece.setAttribute("aria-label","Piece "+(number+1));
        piece.setAttribute("aria-pressed","false");
        piece.append(tileCanvas(image,task,i,false));
        makeDraggable(piece,i);
        pieceButtons[i]=piece;
        tiles.append(piece);
        if(saved.has(i))lock(i);
      });
      reference.disabled=help.disabled=false;
      paginate();
      if(saved.size===total)quiz();
    };
    image.onerror=()=>{
      if(!frame.isConnected)return;
      show(notice,"No se cargó la imagen. ".trim());
      notice.append(button("Reintentar",()=>{image.src="worlds.webp?retry="+Date.now();}));
    };
    image.src="worlds.webp";
  }
  window.ChispasJigsaw=play;
  window.ChispasJigsaw.count=task=>checkpoint(task).saved.size;
})();
