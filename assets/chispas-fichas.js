/* Fichas y cuadernillos para imprimir.
   Usa las ilustraciones y los datos de index.html (drawActivityToken, artKey, timeline…) en el momento de dibujar.
   Medidas en puntos (72 por pulgada). Todo el contenido queda a más de 8 mm del borde para que ninguna impresora lo corte. */
globalThis.ChispasFichas=(()=>{
  const PAPERS={carta:[612,792],a4:[595,842]};
  const TIGHT=.8,INK="#221b3f",SOFT="#5c5376",LINE="#a79fbd",EDGE=24,M=42;
  const C={
    violeta:["#5a35b5","#efe9ff"],turquesa:["#0a6e66","#dcf6f1"],rosa:["#ae2a62","#ffe7ef"],
    ambar:["#8a4a0c","#fff1d2"],azul:["#17588c","#e1f1ff"],verde:["#456610","#ebf6d6"]
  };
  const THEME={lateralidad:"azul",secuencias:"turquesa",formas:"violeta",numeros:"ambar",atencion:"rosa",lectura:"violeta",silabas:"turquesa",memoria:"azul",frena:"rosa",logica:"ambar",trazos:"verde",creatividad:"rosa",fonetico:"azul",comprension:"violeta","matematicas-vivas":"ambar",naturaleza:"verde",convivencia:"turquesa",ingles:"azul"};
  const LEVEL=["","Empieza","Practica","Reto"];
  const FACE="'Baloo 2',Arial",BODY="Lexend,Arial";

  /* Estado de la hoja que se está dibujando. */
  let W=612,H=792,CW=W-M*2,scale=3,ink=false,ctx=null,accent=C.violeta[0],tint=C.violeta[1];

  function setup(o){
    [W,H]=PAPERS[o.paper]||PAPERS.carta;CW=W-M*2;ink=!!o.ink;scale=o.scale||3;
  }
  function theme(category){[accent,tint]=C[THEME[category]]||C.violeta;if(ink)accent=INK;}
  function sheet(){
    const canvas=document.createElement("canvas");
    canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);
    ctx=canvas.getContext("2d");ctx.scale(scale,scale);
    ctx.fillStyle="#fff";ctx.fillRect(0,0,W,H);
    return canvas;
  }
  function pack(canvas){
    const jpeg=canvas.toDataURL("image/jpeg",.9),width=canvas.width,height=canvas.height;
    canvas.width=canvas.height=1;
    return {width,height,pointWidth:W,pointHeight:H,toDataURL:()=>jpeg};
  }

  /* ---------- Piezas básicas ---------- */
  function font(size,weight,face){ctx.font=weight+" "+size+"px "+face;}
  function text(s,x,y,{size=15,weight=500,face=BODY,color=INK,align="left",max=0,min=8}={}){
    s=String(s);let n=size;font(n,weight,face);
    while(max&&n>min&&ctx.measureText(s).width>max){n-=.5;font(n,weight,face);}
    ctx.textAlign=align;ctx.textBaseline="alphabetic";ctx.fillStyle=color;ctx.fillText(s,x,y);ctx.textAlign="left";
    return ctx.measureText(s).width;
  }
  const title=(s,x,y,o={})=>text(s,x,y,{weight:800,face:FACE,...o});
  function wrap(s,width,size,weight=500,face=BODY){
    font(size,weight,face);
    return String(s).split("\n").flatMap(part=>{
      const out=[];let line="";
      for(const word of part.trim().split(/[ \t]+/)){
        const next=line?line+" "+word:word;
        if(line&&ctx.measureText(next).width>width){out.push(line);line=word;}else line=next;
      }
      out.push(line);return out;
    });
  }
  function box(x,y,w,h,{fill="#fff",stroke="",lw=1.3,dash=null,r=12}={}){
    ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(r,w/2,h/2));
    if(fill){ctx.fillStyle=ink&&fill!=="#fff"?"#fff":fill;ctx.fill();}
    if(ink&&!stroke&&fill&&fill!=="#fff"){stroke="#c9c4d6";lw=1;}
    if(stroke){ctx.setLineDash(dash||[]);ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}
    ctx.restore();
  }
  function rule(x,y,w,color=LINE,dash=null,lw=1){
    ctx.save();ctx.beginPath();ctx.setLineDash(dash||[]);ctx.lineCap="round";ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.stroke();ctx.restore();
  }
  /* Renglón de caligrafía: línea de altura, línea media punteada y línea base. */
  function writing(x,y,w,h=30){
    rule(x,y,w,"#cdc7dc");rule(x,y+h/2,w,"#aaa2c0",[3,4]);rule(x,y+h,w,"#554b75",null,1.3);
  }
  /* Con ahorro de tinta, cada ilustración pasa a contorno negro para colorear. */
  function drawn(x,y,w,h,paint,dark=62,light=118){
    if(!ink){ctx.save();paint(ctx,x,y);ctx.restore();return;}
    const k=scale,c=document.createElement("canvas");c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);
    const g=c.getContext("2d",{willReadFrequently:true});g.scale(k,k);paint(g,0,0);
    const data=g.getImageData(0,0,c.width,c.height),p=data.data;
    for(let i=0;i<p.length;i+=4){
      const l=p[i]*.3+p[i+1]*.59+p[i+2]*.11,v=l<dark?20:l>light?255:20+(l-dark)/(light-dark)*235;
      p[i]=p[i+1]=p[i+2]=v;
    }
    g.putImageData(data,0,0);ctx.drawImage(c,x,y,w,h);
  }
  function art(key,x,y,size){
    if(paintHex(key)){ /* Los colores se conservan siempre: son el contenido del ejercicio. */
      drawActivityToken(ctx,key,x,y,size);
      if(ink)text(key,x+size/2,y+size*.57,{size:Math.max(7,size*.17),weight:700,color:key==="amarillo"||key==="rosado"?INK:"#fff",align:"center",max:size*.7,min:6});
      return;
    }
    drawn(x,y,size,size,(g,l,t)=>drawActivityToken(g,key,l,t,size));
  }
  function item(v,x,y,w,h,size=22){
    const k=artKey(v);
    if(k){const s=Math.min(w,h)-8;art(k,x+(w-s)/2,y+(h-s)/2,s);return;}
    const label=plainText(v),lines=ctx&&wrap(label,w-12,Math.min(size,h*.5),600);
    if(lines.length===1||label.length<14)text(label,x+w/2,y+h/2+Math.min(size,h*.5)*.35,{size:Math.min(size,h*.5),weight:600,align:"center",max:w-10});
    else{
      let n=Math.min(size,16),rows=wrap(label,w-12,n,600);
      while(rows.length*n*1.25>h-6&&n>8){n-=.5;rows=wrap(label,w-12,n,600);}
      rows.forEach((r,i)=>text(r,x+w/2,y+h/2+n*.35+(i-(rows.length-1)/2)*n*1.25,{size:n,weight:600,align:"center",max:w-8}));
    }
  }
  function badge(n,cx,cy,r=13){
    ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fillStyle=ink?"#fff":accent;ctx.fill();
    if(ink){ctx.strokeStyle=INK;ctx.lineWidth=1.4;ctx.stroke();}
    title(n,cx,cy+r*.42,{size:r*1.22,color:ink?INK:"#fff",align:"center"});
  }
  function star(cx,cy,r,fill="#fff",stroke=SOFT,lw=1.3){
    ctx.save();ctx.beginPath();
    for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,d=i%2?r*.5:r;ctx[i?"lineTo":"moveTo"](cx+Math.cos(a)*d,cy+Math.sin(a)*d);}
    ctx.closePath();ctx.lineJoin="round";ctx.fillStyle=ink?"#fff":fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();ctx.restore();
  }
  function chispita(cx,cy,r){
    ctx.save();ctx.lineJoin="round";ctx.beginPath();
    for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,d=i%2?r*.58:r;ctx[i?"lineTo":"moveTo"](cx+Math.cos(a)*d,cy+Math.sin(a)*d);}
    ctx.closePath();
    ctx.strokeStyle=INK;ctx.lineWidth=r*.36;ctx.stroke();
    ctx.strokeStyle=ink?"#fff":"#ffc933";ctx.lineWidth=r*.27;ctx.stroke();ctx.fillStyle=ink?"#fff":"#ffc933";ctx.fill();
    ctx.fillStyle=INK;for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(cx+s*r*.27,cy-r*.02,r*.085,r*.13,0,0,7);ctx.fill();}
    if(!ink){ctx.fillStyle="#ff8b6b";for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(cx+s*r*.48,cy+r*.2,r*.11,r*.07,0,0,7);ctx.fill();}}
    ctx.beginPath();ctx.arc(cx,cy+r*.13,r*.19,.25,Math.PI-.25);ctx.strokeStyle=INK;ctx.lineWidth=r*.07;ctx.lineCap="round";ctx.stroke();
    ctx.restore();
  }
  function face(cx,cy,r,mood){
    ctx.save();ctx.strokeStyle=INK;ctx.lineWidth=1.3;ctx.lineCap="round";ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();
    ctx.fillStyle=INK;for(const s of [-1,1]){ctx.beginPath();ctx.arc(cx+s*r*.36,cy-r*.2,r*.11,0,7);ctx.fill();}
    ctx.beginPath();
    if(mood>0)ctx.arc(cx,cy+r*.08,r*.46,.35,Math.PI-.35);else if(mood<0)ctx.arc(cx,cy+r*.75,r*.42,Math.PI+.5,-.5);else{ctx.moveTo(cx-r*.38,cy+r*.36);ctx.lineTo(cx+r*.38,cy+r*.36);}
    ctx.stroke();ctx.restore();
  }

  /* ---------- Encabezado y pie ---------- */
  function band(left,right){
    const x=EDGE,y=22,w=W-EDGE*2,h=25,n=Math.round(w/19),d=w/n;
    ctx.save();ctx.beginPath();ctx.moveTo(x,y+12);ctx.quadraticCurveTo(x,y,x+12,y);ctx.lineTo(x+w-12,y);ctx.quadraticCurveTo(x+w,y,x+w,y+12);ctx.lineTo(x+w,y+h);
    for(let i=n;i>0;i--)ctx.arc(x+(i-.5)*d,y+h,d/2,0,Math.PI);
    ctx.closePath();ctx.fillStyle=ink?"#fff":accent;ctx.fill();if(ink){ctx.strokeStyle=INK;ctx.lineWidth=1.2;ctx.stroke();}ctx.restore();
    const color=ink?INK:"#fff";
    star(x+20,y+15,7,"#ffc933",ink?INK:"#ffc933",1);
    title(left,x+33,y+20,{size:13.5,color});
    text(right,x+w-14,y+19.5,{size:10.5,weight:600,color,align:"right",max:w*.5});
  }
  function nameLine(y,withDate=true){
    const end=withDate?W-M-150:W-M;
    title("Nombre",M,y,{size:14});rule(M+54,y+2,end-M-54,"#554b75");
    if(withDate){title("Fecha",end+14,y,{size:14});rule(end+55,y+2,W-M-end-55,"#554b75");}
  }
  function tagOf(a){return [activityTopics[a.category]?.label||"Lectura",LEVEL[a.level]].filter(Boolean).join("  ·  ");}
  function stampOf(a){return [...(a.tokens||[]),...(subjectIllustrations[a.category]||[])].find(t=>artKey(t))||"libro";}
  function header(a,heading,help,first=true){
    band("Chispas para aprender",tagOf(a));
    if(!first){
      const w=title(heading,M,88,{size:18,color:ink?INK:accent,max:250});
      title("Nombre",M+w+18,88,{size:13});rule(M+w+68,90,W-M-(M+w+68),"#554b75");
      return 106;
    }
    box(M,68,74,74,{fill:tint,r:20});art(stampOf(a),M+6,74,62);
    const x=M+90,w=CW-90,rows=wrap(help,w,13.5);
    const long=wrap(heading,w,19,800,FACE);
    if(long.length>1){ /* Títulos muy largos: dos renglones y una sola línea de ayuda. */
      [long[0],long.slice(1).join(" ")].forEach((l,i)=>title(l,x,88+i*21,{size:19,color:ink?INK:accent,max:w,min:9}));
      text(help,x,132,{size:13,max:w});nameLine(170);return 188;
    }
    title(heading,x,rows.length>1?93:99,{size:29,color:ink?INK:accent,max:w,min:19});
    rows.slice(0,2).forEach((r,i)=>text(r,x,(rows.length>1?114:122)+i*18,{size:13.5,color:INK,max:w}));
    nameLine(170);
    return 188;
  }
  function footer(page,total){
    const y=H-27;
    const w=title("Chispas para aprender",M,y,{size:10.5,color:ink?INK:accent});
    text("Creada por Steffanny Quintero Rivera",M+w+8,y,{size:8.5,color:SOFT});
    text("Página "+page+(total?" de "+total:""),W-M,y,{size:9.5,weight:600,color:INK,align:"right"});
  }
  /* Autoevaluación corta: la hoja sirve también como evidencia para la familia o docente. */
  function review(y){
    rule(M,y,CW,"#d6d0e2",[1.5,4],1.3);
    text("¿Cómo te fue? Colorea una carita.",M,y+23,{size:11,weight:600,max:188});
    [1,0,-1].forEach((m,i)=>face(M+208+i*28,y+19,11,m));
    [["Sin ayuda",W-M-168],["Con ayuda",W-M-76]].forEach(([s,x])=>{box(x,y+13,12,12,{stroke:INK,lw:1.1,r:3});text(s,x+17,y+23,{size:10});});
  }

  /* ---------- Textos: de la pantalla al papel ---------- */
  function onPaper(q){
    let s=String(q.prompt||"");
    if(q.kind==="wheel"){
      const dado=q.options.length===6?"Lanza un dado":"Elige un número";
      s=s.replace(/Gira la ruleta|Gira/g,dado).replace(/para lo que salga/,"para lo que te tocó");
    }
    if(q.kind==="pairs")s=s.replace(/^Encuentra/,"Une con una línea");
    return s.replace(/¿A qué/g,"¿A\u00a0qué").replace(/\b(Toca|Pulsa|Haz clic en|Señala|Selecciona|Marca)\b/g,"Rodea").replace(/\btoca (la luna|el sol)/g,"rodea $1")
      .replace(/Arrastra/g,"Une").replace(/Escucha/g,"Lee en voz alta").replace(/en la pantalla/g,"en la ficha").replace(/con tu dedo/g,"con tu lápiz");
  }
  const HELP={choice:"Lee cada reto y rodea la respuesta.",order:"Lee las piezas y ordénalas.",pairs:"Traza una línea entre los puntos.",match:"Traza una línea entre los puntos.",sort:"Mira cada elemento y llévalo a su grupo.",search:"Las palabras van en horizontal, vertical o diagonal.",spot:"Revisa fila por fila y rodea todo lo que encuentres.",cards:"Lee en voz alta, sin afán. Cada línea suma una palabra.",wheel:"Escribe o dibuja una idea en cada recuadro.",trace:"Empieza en el punto y repasa la línea con tu lápiz.",underline:"Lee la palabra completa y rodea la sílaba.",reread:"Colorea una estrella cada vez que leas.",draw:"Usa lápiz y colores.",paint:"Usa los colores que más te gusten.",maze:"Busca el camino con el dedo y luego trázalo con lápiz.",write:"Escribe la respuesta sobre el renglón."};
  function helpFor(a){
    const qs=a.questions,kinds=[...new Set(qs.map(q=>q.kind))];
    if(qs.every(q=>timeline(a,q)))return "Numera los dibujos: 1 al principio, 2 luego y 3 al final.";
    if(qs.every(q=>q.memorize))return "Mira los dibujos. Tápalos con otra hoja y responde de memoria.";
    if(a.lab==="letters"&&a.step<5)return "Rodea las letras que faltan y completa cada palabra.";
    if(a.lab&&a.lab!=="letters")return "Une los sonidos. Rodea la sílaba y luego escríbela.";
    if(kinds.length===1&&HELP[kinds[0]])return HELP[kinds[0]];
    return "Resuelve cada reto con tu lápiz.";
  }

  /* ---------- Retos. Cada función dibuja desde y, con un factor g que agranda las piezas, y devuelve la nueva y ---------- */
  function prompt(q,i,y){
    let s=onPaper(q);
    const lines=wrap(s,CW-36,15.5,600);
    badge(i+1,M+13,y+13);
    lines.forEach((l,n)=>text(l,M+36,y+18.5+n*21,{size:15.5,weight:600}));
    return y+Math.max(27,lines.length*21+5)+7;
  }
  function scene(v,x,y,w,h){
    box(x,y,w,h,{fill:tint,r:14});
    const rows=v.rows||[[...v.items,...(v.unknown?["?"]:[])]],cols=rows[0].length;
    const cell=Math.min((w-20)/cols,(h-12)/rows.length,96),l=x+(w-cell*cols)/2,t=y+(h-cell*rows.length)/2;
    rows.forEach((row,r)=>row.forEach((k,c)=>{
      const cx=l+c*cell,cy=t+r*cell;
      if(v.rows||k==="?")box(cx+2,cy+2,cell-4,cell-4,{stroke:k==="?"?accent:LINE,dash:k==="?"?[4,4]:null,r:9});
      if(k==="?")title("?",cx+cell/2,cy+cell*.67,{size:cell*.5,color:accent,align:"center"});
      else if(k)item(k,cx+2,cy+2,cell-4,cell-4);
    }));
  }
  function options(q,opts,x,y,w,g,pieces=false){
    const pict=q.pict&&opts.every(o=>artKey(o)),gap=10;if(!pict)opts=opts.map(asText);
    let cols=Math.min(pict?5:4,opts.length);
    font(15,600,BODY);
    if(!pict)while(cols>1&&opts.some(o=>ctx.measureText(plainText(o)).width>(w-gap*(cols-1))/cols-18))cols--;
    if(!pict&&opts.length===4&&cols===3)cols=2;
    const cw=(w-gap*(cols-1))/cols,h=pict?Math.min(cw,66*g):40*Math.min(g,1.3);
    for(let r=0;r<opts.length;r+=cols){
      const row=opts.slice(r,r+cols),tall=Math.max(h,...row.map(o=>pict?0:wrap(plainText(o),cw-14,16,600).length*20+12));
      row.forEach((o,c)=>{const bx=x+c*(cw+gap),wide=!pict&&cols===2&&row.length===1?w:cw;box(bx,y,wide,tall,{stroke:pieces?SOFT:"#7f749b",dash:pieces?[5,4]:null,r:pieces?6:tall/2>20?16:20});item(o,bx,y,wide,tall,plainText(o).length<5?23:17);});
      y+=tall+gap;
    }
    return y-gap;
  }
  function shuffled(q,i,a){
    let o=q.options.slice();
    if(q.kind==="order"&&split(q.answer).join("|")===o.join("|"))o=o.length>2?seededShuffle(o,q.prompt+"ficha"):o.reverse();
    if(q.kind==="order"&&split(q.answer).join("|")===o.join("|"))o.push(o.shift());
    if(q.kind==="choice"&&o.length>1){const n=(i+1)%o.length;o.push(...o.splice(0,n));}
    return o;
  }
  /* «__vión» se imprime con un recuadro para escribir lo que falta. */
  function mask(s,x,y,max){
    let size=27;const parts=()=>String(s).split(/(_{2,})/).filter(Boolean);
    const width=()=>{font(size,600,BODY);return parts().reduce((n,p)=>n+(p[0]==="_"?size*1.15:ctx.measureText(p).width),0);};
    while(width()>max&&size>14)size--;
    let at=x;
    for(const p of parts()){
      if(p[0]==="_"){box(at,y-size*.95,size*1.05,size*1.25,{stroke:accent,dash:[3,3],r:6});at+=size*1.15;}
      else at+=text(p,at,y,{size,weight:600});
    }
  }
  function maskRow(q,i,y,g){
    const h=62*Math.min(g,1.35),mid=y+h/2,k=q.sample&&artKey(q.sample);
    badge(i+1,M+13,mid);
    let x=M+38;
    if(k){const s=Math.min(h-2,72);art(k,x,mid-s/2,s);x+=s+8;}
    const say=q.sample&&!k,room=M+CW*.53-x;
    if(say)text("Di «"+q.sample+"»",x,mid-15,{size:12,color:SOFT,max:room});
    mask(q.mask,x,mid+(say?17:9),room);
    const rx=M+CW*.55,rw=CW*.45;
    if(q.kind==="choice"){
      const o=seededShuffle(q.options,q.mask+i),gap=8,cw=(rw-gap*(o.length-1))/o.length,ch=Math.min(h-14,54);
      o.forEach((v,n)=>{box(rx+n*(cw+gap),mid-ch/2,cw,ch,{stroke:"#7f749b",r:18});item(v,rx+n*(cw+gap),mid-ch/2,cw,ch,24);});
    }else writing(rx,mid-17,rw,34);
    return y+h;
  }
  function model(q,y){
    const d=q.teach?{word:q.teach.word,label:q.teach.text,teach:1}:q.model;
    if(!d)return y;
    const label=d.onlyWord?"":d.label||(d.teach||d.text?d.word:"");
    if(d.onlyWord){title(d.word,W/2,y+36,{size:30,align:"center"});return y+50;}
    box(M,y,CW,72,{fill:tint,r:14});
    const has=artKey(d.word);
    if(has)art(has,label?M+30:W/2-32,y+4,64);
    if(label)title(label+(d.teach?"   "+d.word:""),W/2+30,y+47,{size:30,align:"center",max:CW-150});
    return y+82;
  }
  function memorize(q,i,y,g){
    const m=q.memorize,it=m.items||[];
    badge(i+1,M+13,y+13);text(m.text&&!it.length?"Lee con atención.":"Mira con atención.",M+36,y+18.5,{size:15.5,weight:600});y+=34;
    if(m.text){const l=wrap(m.text,CW-28,16);box(M,y,CW,l.length*24+18,{fill:tint});l.forEach((s,n)=>text(s,M+14,y+26+n*24,{size:16}));y+=l.length*24+26;}
    if(m.visual){const h=(m.visual.rows?120:80)*Math.min(g,1.25);scene(m.visual,M,y,CW,h);y+=h+8;}
    if(it.length){const h=76*Math.min(g,1.3);scene({items:it},M,y,CW,h);y+=h+8;}
    rule(M,y+11,CW,SOFT,[6,5],1.2);
    const s="Tapa lo de arriba con otra hoja";font(10.5,600,BODY);const w=ctx.measureText(s).width+20;
    box(W/2-w/2,y+2,w,18,{r:9});text(s,W/2,y+14.5,{size:10.5,weight:600,color:SOFT,align:"center"});y+=28;
    lineText(onPaper(q),M,y+14);
    return y+wrap(onPaper(q),CW,15.5,600).length*21+6;
  }
  function lineText(s,x,y){wrap(s,CW,15.5,600).forEach((l,n)=>text(l,x,y+n*21,{size:15.5,weight:600}));}
  /* Las palabras se imprimen como palabras; solo se dibujan si el reto usa imágenes en todas sus opciones. */
  const asText=v=>"~"+plainText(v);
  const same=list=>list.every(v=>artKey(v))?list:list.map(asText);
  function dot(x,y,r=4.5,c=INK){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=c;ctx.fill();}

  const RICH={
    pairs(q,y,g){
      const ps=q.options.map(pairParts);let right=seededShuffle(ps.map(p=>p[1]),q.prompt);
      if(right.some((v,i)=>v===ps[i][1])){const base=ps.map(p=>p[1]);right=base.map((_,i)=>base[(i+Math.ceil(base.length/2))%base.length]);}
      const h=(ps.some(p=>artKey(p[0])||artKey(p[1]))?60:44)*Math.min(g,1.35);
      ps.forEach((p,i)=>{
        box(M+10,y,150,h,{stroke:"#7f749b",r:14});item(p[0],M+10,y,150,h,24);dot(M+176,y+h/2);
        dot(W-M-176,y+h/2);box(W-M-160,y,150,h,{stroke:"#7f749b",r:14});item(right[i],W-M-160,y,150,h,24);y+=h+10;
      });return y-10;
    },
    sort(q,y,g){
      const gs=parseGroups(q.options),its=same(seededShuffle(gs.flatMap(k=>k.items),q.prompt)),cols=its.length>6?Math.ceil(its.length/2):its.length,gap=8;
      const cw=(CW-(cols-1)*gap)/cols,ch=(its.some(artKey)?56:36);
      for(let r=0;r<its.length;r+=cols){its.slice(r,r+cols).forEach((v,c)=>{box(M+c*(cw+gap),y,cw,ch,{fill:tint,r:10});item(v,M+c*(cw+gap),y,cw,ch,16);});y+=ch+gap;}
      const words=!its.some(artKey);
      text(words?"Escribe cada uno en su grupo.":"Dibuja o escribe cada uno en su grupo.",M,y+14,{size:12.5,color:SOFT});y+=24;
      const n=Math.min(3,gs.length),gw=(CW-(n-1)*12)/n,gh=118*Math.min(g,1.6);
      for(let r=0;r<gs.length;r+=n){gs.slice(r,r+n).forEach((k,c)=>{
        const x=M+c*(gw+12);box(x,y,gw,gh,{stroke:accent,lw:1.6,r:14});title(k.name,x+gw/2,y+22,{size:17,color:ink?INK:accent,align:"center",max:gw-14});
        if(words)for(let yy=y+34;yy+24<gh+y-4;yy+=36)writing(x+12,yy,gw-24,24);
      });y+=gh+12;}
      return y-12;
    },
    search(q,y,g){
      const s=searchGrid(q.options),c=Math.min(30*g,(CW-150)/s.n,46),x=M,size=c*s.n;
      box(x,y,size,size,{stroke:accent,lw:1.8,r:12});
      s.cells.forEach((l,i)=>text(l,x+(i%s.n+.5)*c,y+(Math.floor(i/s.n)+.69)*c,{size:c*.56,weight:600,align:"center"}));
      const lx=x+size+22;text("Marca las que encuentres",lx,y+14,{size:11,color:SOFT,max:W-M-lx});
      const step=Math.min(38,(size-24)/s.placed.length);
      s.placed.forEach((p,i)=>{const yy=y+24+i*step,k=artKey(p.word.toLowerCase());box(lx,yy+step/2-6.5,13,13,{stroke:INK,r:3});if(k)art(k,lx+20,yy+1,step-3);text(p.word,lx+(k?20+step:22),yy+step/2+5,{size:15,weight:600,max:W-M-lx-20-step});});
      return y+size;
    },
    spot(q,y,g){
      const o=q.options,words=o.some(v=>!artKey(v)&&plainText(v).length>3),cols=words?5:(o.length>20?[8,7,9,6]:[6,5,7,8]).reduce((a,b)=>(b-o.length%b)%b<(a-o.length%a)%a?b:a),gap=7;
      const cw=(CW-(cols-1)*gap)/cols,ch=Math.min(cw,(words?38:o.some(artKey)?54:44)*Math.min(g,1.3));
      const size=words?18:Math.min(26,ch*.55);
      for(let r=0;r<o.length;r+=cols){o.slice(r,r+cols).forEach((v,c)=>{const x=M+c*(cw+gap);box(x,y,cw,ch,{stroke:"#c3bbd4",r:11});item(v,x,y,cw,ch,size);});y+=ch+gap;}
      text("Encontré",M,y+19,{size:13,weight:600});box(M+66,y+1,38,26,{stroke:accent,r:7});return y+28;
    },
    cards(q,y,g){
      const k=artKey(q.options[0]),n=q.options.length,h=34*Math.min(g,1.35),left=k?88:0;
      if(k){box(M,y,78,n*(h+6)-6,{fill:tint,r:14});art(k,M+5,y+(n*(h+6)-6-68)/2,68);}
      q.options.forEach((s,i)=>{const w=(CW-left)*(.42+.58*(i+1)/n);box(M+left,y,w,h,{stroke:"#c3bbd4",r:9});text(s,M+left+12,y+h/2+6,{size:18,weight:500,max:w-20});y+=h+6;});
      return y-6;
    },
    wheel(q,y,g){
      const n=q.options.length,cols=2,cw=(CW-12)/2,rows=Math.ceil(n/2),h=118*g;
      q.options.forEach((s,i)=>{
        const x=M+(i%cols)*(cw+12),yy=y+Math.floor(i/cols)*(h+12),wide=n%2&&i===n-1?CW:cw;
        box(x,yy,wide,h,{stroke:"#7f749b",r:14});die(x+10,yy+10,26,i+1);
        wrap(s,wide-56,13,600).slice(0,3).forEach((l,r)=>text(l,x+45,yy+22+r*17,{size:13,weight:600}));
      });
      return y+rows*(h+12)-12;
    },
    trace(q,y,g){
      const h=100*g;
      q.options.forEach(name=>{
        box(M,y,CW,h,{stroke:"#c3bbd4",r:14});
        const p=tracePoints(name,CW-64,h-38),ox=M+32,oy=y+19;
        ctx.save();ctx.beginPath();p.forEach((v,i)=>ctx[i?"lineTo":"moveTo"](ox+v[0],oy+v[1]));ctx.lineCap=ctx.lineJoin="round";
        ctx.strokeStyle=ink?"#ececf0":tint;ctx.lineWidth=15;ctx.stroke();ctx.setLineDash([1,7]);ctx.strokeStyle="#5b5175";ctx.lineWidth=2.8;ctx.stroke();ctx.restore();
        const e=p.at(-1);star(ox+e[0],oy+e[1],9,"#ffc933",INK,1.2);dot(ox+p[0][0],oy+p[0][1],7,ink?INK:accent);
        y+=h+10;
      });return y-10;
    },
    underline(q,y,g){
      const cw=(CW-12)/2,h=42*Math.min(g,1.35);
      q.options.forEach((s,i)=>{const x=M+(i%2)*(cw+12),yy=y+Math.floor(i/2)*(h+9);box(x,yy,cw,h,{stroke:"#c3bbd4"});text(s.replace(/\*/g,"").split("-").join("  ·  "),x+cw/2,yy+h/2+7,{size:20,weight:600,align:"center",max:cw-16});});
      return y+Math.ceil(q.options.length/2)*(h+9)-9;
    },
    reread(q,y,g){
      q.options.forEach((s,i)=>{
        const l=wrap(s,CW-122,16.5),h=Math.max(38*Math.min(g,1.3),l.length*22+14);
        box(M,y,CW,h,{stroke:"#c3bbd4"});title(i+1,M+18,y+h/2+6,{size:16,color:ink?INK:accent,align:"center"});
        l.forEach((t,n)=>text(t,M+36,y+h/2+6+(n-(l.length-1)/2)*22,{size:16.5}));
        for(let n=0;n<3;n++)star(W-M-70+n*26,y+h/2,10);
        y+=h+8;
      });return y-8;
    },
    draw(q,y,g){
      const h=190*g;box(M,y,CW,h,{stroke:"#7f749b",r:16});
      const guide=artKey(q.options[0]),copy=artKey(q.copy);
      if(guide){ctx.save();ctx.globalAlpha=.24;const s=Math.min(h-20,220);art(guide,W/2-s/2,y+(h-s)/2,s);ctx.restore();}
      if(copy){box(M+12,y+12,100,116,{fill:tint});art(copy,M+22,y+18,80);text("Modelo",M+62,y+117,{size:11,weight:600,align:"center"});}
      return y+h;
    },
    maze(q,y,g){
      const n=Math.max(4,Math.min(9,Number(q.options[0])||6)),m=mazeGen(n,q.prompt+"|"+n+"|"+(q.options[1]||"")),s=Math.min(CW-60,236*g),c=s/n,x=W/2-s/2;
      ctx.save();ctx.strokeStyle=INK;ctx.lineWidth=2.8;ctx.lineCap="round";ctx.beginPath();
      m.forEach((w,i)=>{const a=x+(i%n)*c,b=y+Math.floor(i/n)*c,l=(x1,y1,x2,y2)=>{ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);};
        if(w.t)l(a,b,a+c,b);if(w.r)l(a+c,b,a+c,b+c);if(w.b)l(a,b+c,a+c,b+c);if(w.l)l(a,b,a,b+c);});
      ctx.stroke();ctx.restore();
      chispita(x+c/2,y+c/2+1,c*.27);const k=artKey(q.options[1]||"casa")||"casa";art(k,x+(n-1)*c+c*.12,y+(n-1)*c+c*.12,c*.76);
      return y+s+2;
    },
    paint(q,y,g){
      const p=paintPictures()[normalize(q.options[0]||"")]||paintPictures().flor,s=Math.min(CW,250*g),x=W/2-s/2;
      ctx.save();ctx.translate(x,y);ctx.scale(s/100,s/100);ctx.lineJoin=ctx.lineCap="round";ctx.strokeStyle=INK;ctx.lineWidth=.9;
      p.regions.forEach(d=>{const r=new Path2D(d);ctx.fillStyle="#fff";ctx.fill(r);ctx.stroke(r);});
      (p.lines||[]).forEach(d=>ctx.stroke(new Path2D(d)));ctx.fillStyle=INK;(p.dots||[]).forEach(d=>ctx.fill(new Path2D(d)));ctx.restore();
      return y+s;
    }
  };
  RICH.match=RICH.pairs;
  function die(x,y,s,n){
    box(x,y,s,s,{stroke:INK,lw:1.4,r:6});
    const p={1:[[1,1]],2:[[0,0],[2,2]],3:[[0,0],[1,1],[2,2]],4:[[0,0],[2,0],[0,2],[2,2]],5:[[0,0],[2,0],[1,1],[0,2],[2,2]],6:[[0,0],[2,0],[0,1],[2,1],[0,2],[2,2]]}[n];
    if(p)p.forEach(([c,r])=>dot(x+s*(.26+c*.24),y+s*(.26+r*.24),s*.085));else title(n,x+s/2,y+s*.72,{size:s*.62,align:"center"});
  }
  function challenge(a,q,i,y,g,commonHint){
    if(q.mask&&!(q.hint&&!commonHint))return maskRow(q,i,y,g);
    const steps=timeline(a,q);
    if(q.memorize)y=memorize(q,i,y,g);
    else{
      y=prompt(q,i,y);
      if(q.hint&&!commonHint){const l=wrap(q.hint,CW-28,15);box(M,y,CW,l.length*22+16,{fill:tint});l.forEach((s,n)=>text(s,M+14,y+23+n*22,{size:15}));y+=l.length*22+24;}
    }
    if(q.mask){const sub=maskRow({...q,hint:""},i,y,g);return sub;}
    if(q.kind==="write"&&!q.free&&q.model?.word&&artKey(q.model.word)&&!q.model.text&&!q.visual){
      const s=66*Math.min(g,1.35);art(artKey(q.model.word),M+8,y-4,s);writing(M+s+24,y+s/2-20,CW-s-24,36);return y+s-2;
    }
    if(q.kind==="order"&&!q.visual&&!steps&&!q.memorize&&q.model?.word&&artKey(q.model.word)&&!q.model.onlyWord&&!q.model.text&&!q.model.label)q={...q,model:null,visual:{items:[q.model.word]}};
    if(!q.memorize)y=model(q,y);
    if(q.big){title(q.big.text,W/2,y+46,{size:54,color:paintHex(q.big.color)||INK,align:"center"});y+=62;}
    if(q.visual){
      const opts=q.options||[],side=q.visual.rows?.length===2&&q.kind==="choice"&&q.pict&&opts.length<=3&&q.visual.rows[0].length<=4;
      const h=(q.visual.rows?q.visual.rows.length*52+12:80)*Math.min(g,1.45);
      if(side){scene(q.visual,M,y,CW*.46,h);const s=options(q,shuffled(q,i,a),M+CW*.49,y+(h-Math.min(66*g,(CW*.51-20)/3))/2,CW*.51,g);return Math.max(y+h,s);}
      const one=!q.visual.rows&&q.visual.items.length===1&&!q.visual.unknown&&!q.pict&&["choice","order"].includes(q.kind)&&!steps;
      if(one){ /* Un solo dibujo va al lado de las piezas: ahorra media hoja. */
        const s=84*Math.min(g,1.35),x=M+s+16,w=CW-s-16;box(M,y,s,s,{fill:tint,r:16});item(q.visual.items[0],M+4,y+4,s-8,s-8,30);
        const o=shuffled(q,i,a),end=options(q,o,x,q.kind==="order"?y:y+Math.max(0,(s-40*g)/2),w,g,q.kind==="order");
        if(q.kind!=="order")return Math.max(end,y+s);
        writing(x,Math.max(end+10,y+s-30),w,30);return Math.max(end+42,y+s+2);
      }
      scene(q.visual,M,y,CW,h);y+=h+10;
    }
    if(RICH[q.kind])return RICH[q.kind](q,y,g);
    if(steps){
      const cw=(CW-24)/3,h=108*Math.min(g,1.2);
      q.options.forEach((v,j)=>{
        const x=M+j*(cw+12);box(x,y,cw,h,{stroke:"#7f749b",r:14});box(x+8,y+8,26,26,{stroke:accent,lw:1.6,r:13});
        stepArt(a,q,i,v,x+cw/2+12,y+6);
        const l=wrap(v,cw-14,12.5,600);l.forEach((s,n)=>text(s,x+cw/2,y+h-(l.length===1?17:26)+n*15,{size:12.5,weight:600,align:"center",max:cw-8}));
      });return y+h;
    }
    if(q.kind==="choice")return options(q,shuffled(q,i,a),M,y,CW,g);
    if(q.kind==="order"){
      const o=shuffled(q,i,a),pict=q.pict&&o.every(v=>artKey(v));
      y=options(q,o,M,y,CW,g,true)+12;
      if(pict){const n=o.length,s=Math.min(62*g,(CW-(n-1)*10)/n),x=W/2-(n*s+(n-1)*10)/2;o.forEach((_,j)=>{box(x+j*(s+10),y,s,s,{stroke:accent,lw:1.6});title(j+1,x+j*(s+10)+9,y+16,{size:13,color:SOFT});});return y+s;}
      writing(M,y,CW,30);return y+32;
    }
    for(let n=0;n<(q.free?3:1);n++){writing(M,y,CW,30);y+=46;}
    return y-14;
  }
  function stepArt(a,q,i,v,cx,top){drawn(cx-46,top,98,68,(g,l,t)=>routineDrawing(g,a,q,i,v,l+46,t),110,150);}

  /* ---------- Hojas de una actividad ---------- */
  function measure(fn){
    const keep=ctx,c=document.createElement("canvas");c.width=c.height=1;ctx=c.getContext("2d");
    const old=ink;ink=false;const v=fn();ink=old;ctx=keep;return v;
  }
  function worksheet(a){
    theme(a.category);
    const qs=a.questions||[];if(!qs.length)return [];
    const common=qs.length>1&&qs[0].hint&&qs.every(q=>q.hint===qs[0].hint)?qs[0].hint:"";
    const intro=[a.intro,common].filter(Boolean).join(" ").replace(/\b(Toca|Pulsa)\b/g,"Rodea").replace(/^Rodea las sílabas en el orden correcto/,"Ordena las sílabas");
    const story=intro?measure(()=>wrap(intro,CW-32,common?18:14.5)):[],lead=common?27:20;
    const introH=story.length?story.length*lead+(common?34:26):0;
    const heightOf=(i,g)=>measure(()=>challenge(a,qs[i],i,0,g,common));
    const heights=qs.map((_,i)=>heightOf(i,TIGHT)),GAP=16,bottom=H-88;
    const roomFor=first=>bottom-(first?188+introH:106);
    const fill=cap=>{const out=[];let list=[],h=0;heights.forEach((v,i)=>{const room=Math.min(cap,roomFor(!out.length));if(list.length&&h+v+GAP>room){out.push(list);list=[];h=0;}h+=v+(list.length?GAP:0);list.push(i);});if(list.length)out.push(list);return out;};
    let groups=fill(1e4);
    /* Reparte los retos de forma pareja entre las mismas páginas. */
    for(let cap=140;cap<700&&groups.length>1;cap+=12){const t=fill(cap);if(t.length===groups.length){groups=t;break;}}
    return groups.map((list,p)=>{
      const canvas=sheet(),first=!p,last=p===groups.length-1;
      let y=header(a,a.title,helpFor(a),first);
      if(first&&story.length){box(M,y-4,CW,introH-10,{fill:tint,r:14});story.forEach((s,i)=>text(s,M+16,y+(common?26:20)+i*lead,{size:common?18:14.5}));y+=introH;}
      const room=bottom-y,extra=last&&a.extra,total=g=>list.reduce((n,i)=>n+heightOf(i,g),0)+(list.length-1)*GAP;
      const tail=extra&&room-total(1)>104?104:0;
      let g=TIGHT;while(g<1.72&&total(g+.04)<=room-tail)g+=.04;
      const fit=Math.min(1,room/total(TIGHT)); /* Un solo reto más alto que la hoja se reduce para que quepa completo. */
      const spare=room-total(g),gap=list.length>1?GAP+Math.max(0,Math.min(tail?8:24,(spare-tail)/(list.length-1))):GAP;
      ctx.save();
      if(fit<1){ctx.translate(W/2*(1-fit),y*(1-fit));ctx.scale(fit,fit);}
      list.forEach((q,n)=>{const end=challenge(a,qs[q],q,y,g,common);if(n<list.length-1)rule(M,end+gap/2,CW,"#d6d0e2",[1.5,4],1.3);y=end+gap;});
      ctx.restore();
      const left=bottom-y;
      if(tail&&left>70){
        const h=left,l=wrap(a.extra.replace(/la pantalla/g,"la hoja"),CW-96,13.5);
        box(M,y,CW,h,{stroke:accent,lw:1.6,r:16});chispita(M+32,y+34,17);
        title("Ahora tú",M+64,y+25,{size:18,color:ink?INK:accent});l.forEach((s,i)=>text(s,M+64,y+44+i*18,{size:13.5}));
        const free=h-52-l.length*18;
        if(/escrib/i.test(a.extra)&&free>38)writing(M+16,y+h-42,CW-32,28);
      }
      if(last)review(H-82);
      return canvas;
    });
  }

  /* ---------- Recorta y pega: siempre con el contenido de la actividad ---------- */
  function cutLine(y,label){
    rule(EDGE,y,W-EDGE*2,INK,[7,5],1.3);
    ctx.save();ctx.translate(EDGE+16,y);ctx.fillStyle="#fff";ctx.fillRect(-9,-9,26,18);ctx.strokeStyle=INK;ctx.lineWidth=1.5;ctx.lineCap="round";
    for(const s of [-1,1]){ctx.beginPath();ctx.arc(-3,s*4.4,3,0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(-.4,s*3);ctx.lineTo(13,-s*4);ctx.stroke();}
    ctx.restore();
    text(label,M,y+21,{size:12,weight:600});
  }
  function piece(v,x,y,w,h,size=22){box(x,y,w,h,{stroke:INK,dash:[5,4],lw:1.1,r:4});if(v!=null)item(v,x,y,w,h,size);}
  function cutout(a){
    theme(a.category);
    const qs=a.questions||[],allPict=q=>q.options.every(o=>artKey(o));
    const seq=qs.filter(q=>q.kind==="order"&&!q.memorize&&split(q.answer).length>=2&&split(q.answer).length<=5&&split(q.answer).every(s=>plainText(s).length<=40));
    const pick=qs.filter(q=>q.kind==="choice"&&!q.memorize&&!q.teach&&(q.mask||!q.hint)&&!qs.some(z=>z.memorize?.text)&&!q.big&&(q.mask||q.pict&&allPict(q)||plainText(q.answer).length<=14));
    const pairs=qs.find(q=>(q.kind==="pairs"||q.kind==="match")&&q.options.length<=6),group=qs.find(q=>q.kind==="sort");
    const open=(help)=>{const c=sheet();return [c,header(a,"Recorta y pega",a.title+(/[.?!]$/.test(a.title)?" ":". ")+help)];};
    if(seq.length&&seq.length>=pick.length){
      const list=seq.slice(0,2),[canvas,top]=open("Ordena las piezas y pégalas en su lugar.");let y=top;
      list.forEach((q,n)=>{
        const l=wrap(onPaper(q),CW-36,15,600),parts=split(q.answer),pic=timeline(a,q)?"":artKey(q.visual?.items?.length===1?q.visual.items[0]:q.model?.word),left=pic?104:0,cw=Math.min(parts.some(v=>plainText(v).length>5)?999:120,(CW-left-(parts.length-1)*8)/parts.length);
        badge(n+1,M+13,y+13);l.forEach((s,i)=>text(s,M+36,y+18+i*20,{size:15,weight:600}));y+=Math.max(30,l.length*20+10);
        if(pic){box(M,y,92,92,{fill:tint,r:16});art(pic,M+8,y+8,76);}
        parts.forEach((_,i)=>{const x=M+left+i*(cw+8);box(x,y,cw,92,{stroke:accent,lw:1.6});text(timeline(a,q)?["Al principio","Luego","Al final"][i]:i+1,x+cw/2,y+16,{size:11.5,weight:600,color:SOFT,align:"center"});});y+=112;
      });
      const free=H-60-list.length*96-28-y;
      if(free>110){text(timeline(a,list[0])?"Ahora cuéntalo con tus palabras.":"Escribe lo que formaste.",M,y+16,{size:14,weight:600});for(let k=0;k<Math.min(5,Math.floor((free-50)/44));k++)writing(M,y+32+k*44,CW,30);}
      y=Math.max(y+4,H-60-list.length*96-28);
      cutLine(y,"Recorta las piezas. Cada fila lleva el número de su reto.");y+=32;
      list.forEach((q,n)=>{
        const parts=shuffled({...q,options:q.options.length?q.options:split(q.answer)},n,a),cw=Math.min(parts.some(v=>plainText(v).length>5)?999:112,(CW-24-(parts.length-1)*8)/parts.length);badge(n+1,M+7,y+43,8);
        parts.forEach((v,i)=>{const x=M+24+i*(cw+8);piece(null,x,y,cw,86);
          if(timeline(a,q)){stepArt(a,q,qs.indexOf(q),v,x+cw/2,y+2);wrap(v,cw-8,10.5,600).forEach((s,r,all)=>text(s,x+cw/2,y+(all.length>1?70:76)+r*12,{size:10.5,weight:600,align:"center",max:cw-6}));}
          else item(q.pict&&artKey(v)?v:asText(v),x,y,cw,86,24);});y+=96;
      });
      return canvas;
    }
    if(pick.length>=2){
      const list=pick.slice(0,pick.some(q=>q.visual)?4:5),[canvas,top]=open("Pega la respuesta de cada reto.");
      const cutY=H-150,row=Math.min(130,(cutY-top-6)/list.length),pw=88,ph=Math.min(60,row-10);
      list.forEach((q,i)=>{
        const y=top+i*row,mid=y+row/2-3,right=W-M-pw-6;badge(i+1,M+13,mid);
        if(q.mask){let x=M+38;const k=q.sample&&artKey(q.sample);if(k){const s=Math.min(row-12,64);art(k,x,mid-s/2,s);x+=s+10;}else if(q.sample&&!k)text("Di «"+q.sample+"»",x,mid-18,{size:12,color:SOFT});mask(q.mask,x,mid+(q.sample&&!k?14:9),right-x-10);}
        else{
          const vis=q.visual,m=q.model?.word&&artKey(q.model.word),vw=vis?Math.min(190,(vis.rows?vis.rows[0].length:vis.items.length+(vis.unknown?1:0))*(vis.items?.length===1?56:46)+16):m?58:0;
          const w=right-M-48-vw-(vw?10:0),l=wrap(onPaper(q).replace(/^Rodea/,"Busca"),w,13.5,600).slice(0,4);
          l.forEach((s,n)=>text(s,M+36,mid+5+(n-(l.length-1)/2)*18,{size:13.5,weight:600}));
          if(vis){const vh=Math.min(row-14,vis.rows?110:68);scene(vis,right-vw-10,mid-vh/2,vw,vh);}else if(m)art(m,right-vw-8,mid-29,58);
        }
        box(right,mid-ph/2-3,pw+6,ph+6,{stroke:accent,lw:1.6});
        if(i<list.length-1)rule(M,y+row-3,CW,"#e0dbe9",[1.5,4],1.2);
      });
      cutLine(cutY,"Recorta por las líneas de puntos.");
      let deck=seededShuffle(list.map(q=>q.answer),a.id||a.title);
      if(deck.length>1&&deck.every((v,i)=>v===list[i].answer))deck.push(deck.shift());
      const gap=8,cw=Math.min(pw,(CW-(deck.length-1)*gap)/deck.length),x=W/2-(deck.length*cw+(deck.length-1)*gap)/2;
      deck.forEach((v,i)=>piece(list.some(q=>q.pict&&q.answer===v)?v:asText(v),x+i*(cw+gap),cutY+34,cw,ph,plainText(v).length<5?26:16));
      return canvas;
    }
    if(group){
      const gs=parseGroups(group.options),its=same(seededShuffle(gs.flatMap(g=>g.items),group.prompt+"r")),[canvas,top]=open(onPaper(group));
      const cols=its.length%5&&its.length%6===0?6:its.length===4||its.length===8?4:Math.min(5,its.length),rows=Math.ceil(its.length/cols),cutY=H-72-rows*66-28,n=gs.length,gw=(CW-(n-1)*12)/n;
      gs.forEach((g,i)=>{const x=M+i*(gw+12);box(x,top,gw,cutY-top-18,{stroke:accent,lw:1.8,r:16});box(x+8,top+8,gw-16,32,{fill:tint,r:10});title(g.name,x+gw/2,top+31,{size:19,align:"center",max:gw-24});});
      cutLine(cutY,"Recorta y pega cada tarjeta en su grupo.");
      const cw=(CW-(cols-1)*8)/cols;its.forEach((v,i)=>piece(v,M+(i%cols)*(cw+8),cutY+32+Math.floor(i/cols)*66,cw,58,17));
      return canvas;
    }
    if(pairs){
      const [canvas,top]=open("Recorta las tarjetas, ponlas boca abajo y busca las parejas.");
      const cards=seededShuffle(pairs.options.flatMap(pairParts),pairs.prompt+"j"),cols=cards.length>8?4:cards.length%4===0?4:3,rows=Math.ceil(cards.length/cols),w=CW/cols,h=Math.min(w*1.15,(H-76-top)/rows);
      cards.forEach((v,i)=>{const x=M+(i%cols)*w,y=top+6+Math.floor(i/cols)*h;ctx.save();ctx.setLineDash([5,4]);ctx.strokeStyle=INK;ctx.lineWidth=1.1;ctx.strokeRect(x,y,w,h);ctx.restore();box(x+7,y+7,w-14,h-14,{fill:tint,r:14});box(x+13,y+13,w-26,h-26,{r:10});item(v,x+13,y+13,w-26,h-26,30);});
      const end=top+6+rows*h;if(H-60-end>60){title("Reglas del juego",M,end+34,{size:17,color:ink?INK:accent});text("Voltea dos tarjetas en tu turno. Si forman pareja, guárdalas y juega otra vez.",M,end+54,{size:12.5,max:CW});}
      return canvas;
    }
    return null;
  }

  /* ---------- Guía de respuestas ---------- */
  function answerOf(q){
    if(q.kind==="order")return split(q.answer).join(q.joined?"":"  →  ");
    if(q.kind==="choice")return plainText(q.answer);
    if(q.kind==="write"&&!q.free)return split(q.answer)[0]||"";
    if(q.kind==="spot")return split(q.answer).map(plainText).join(", ")+(q.options?" ("+q.options.filter(o=>split(q.answer).includes(o)).length+" en total)":"");
    if(q.kind==="match"||q.kind==="pairs")return q.options.map(pairParts).filter(p=>plainText(p[0])!==plainText(p[1])).map(p=>plainText(p[0])+" – "+plainText(p[1])).join(", ");
    if(q.kind==="sort")return parseGroups(q.options).map(g=>g.name+": "+g.items.map(plainText).join(", ")).join("  /  ");
    if(q.kind==="underline")return q.options.map(o=>(o.split("-").find(s=>s.includes("*"))||"").replace("*","")).filter(Boolean).join(", ");
    return "";
  }
  function answers(c,acts,each){
    theme(c.category);let canvas=null,y=0;
    const start=()=>{if(canvas)each(canvas);canvas=sheet();band("Chispas para aprender","Para la familia o docente");
      title("Guía de respuestas",M,94,{size:26,color:ink?INK:accent});text("Antes de corregir, pide que te cuente cómo encontró la respuesta.",M,114,{size:12.5});y=134;};
    start();
    acts.forEach((a,n)=>{
      const rows=a.questions.map((q,i)=>[i+1,answerOf(q)]).filter(r=>r[1]);
      const lines=rows.flatMap(([i,s])=>wrap(s,CW-40,11.5).map((l,k)=>[k?"":i,l]));
      const tip=a.questions.find(q=>q.why&&q.challenge)?.why||(rows.length?"":studyTip(a,a.questions[0]).replace(/Toca[^.]*\./g,"").replace(/ sin girar la pantalla/,"").trim());
      const short=rows.length>3&&rows.every(r=>r[1].length<=20),cols=short?3:1,per=Math.ceil(rows.length/cols);
      const tipLines=tip?wrap(tip,CW-24,11.5):[],h=26+(short?per*16:lines.length*16)+tipLines.length*16+14;
      if(y+h>H-46&&y>140)start();
      rule(M,y,CW,"#cfc8de");title((acts.length>1?(n+1)+". ":"")+a.title,M,y+19,{size:14.5,color:ink?INK:accent,max:CW});let yy=y+36;
      const put=(i,s,x,at,w)=>{text(i,x+12,at,{size:11,weight:700,align:"right"});text(s,x+18,at,{size:11.5,max:w});};
      if(short){rows.forEach(([i,s],k)=>put(i,s,M+Math.floor(k/per)*CW/3,yy+(k%per)*16,CW/3-22));yy+=per*16;}
      else lines.forEach(([i,s])=>{put(i,s,M,yy,CW-20);yy+=16;});
      tipLines.forEach(s=>{text(s,M+12,yy,{size:11.5,color:SOFT});yy+=16;});
      y=yy+4;
    });
    each(canvas);
  }

  /* ---------- Cuadernillos ---------- */
  function cover(c,acts,pagesOf,guide){
    const canvas=sheet(),x=EDGE,w=W-EDGE*2,h=292;theme(c.category);
    ctx.save();ctx.beginPath();ctx.roundRect(x,22,w,h,24);
    ctx.fillStyle=ink?"#fff":accent;ctx.fill();if(ink){ctx.strokeStyle=INK;ctx.lineWidth=1.5;ctx.stroke();}ctx.clip();
    if(!ink){
      ctx.globalAlpha=.12;ctx.fillStyle="#fff";for(const [a,b,r] of [[60,60,90],[W-70,90,130]]){ctx.beginPath();ctx.arc(a,b,r,0,7);ctx.fill();}ctx.globalAlpha=1;
    }
    ctx.beginPath();ctx.ellipse(W/2,22+h+58,w*.62,140,0,0,7);ctx.fillStyle=ink?"#fff":"#ffd45c";ctx.fill();if(ink){ctx.stroke();}
    for(const [a,b,r] of [[66,150,6],[W-68,160,8],[104,204,4],[W-116,212,5],[W/2+190,58,6],[70,66,8]])star(a,b,r,"#ffd45c",ink?INK:"#ffd45c",1);
    const color=ink?INK:"#fff";
    title("Chispas para aprender",W/2,62,{size:15,color,align:"center"});
    title(c.title,W/2,112,{size:44,color,align:"center",max:w-90});
    text(c.caption,W/2,138,{size:14.5,color,align:"center",max:w-90});
    const keys=(c.tokens||[]).filter(t=>artKey(t)).slice(0,3);while(keys.length<3)keys.push(["libro","sol","casa"][keys.length]);
    [[keys[0],W/2-178,196,96],[keys[2],W/2+82,196,96],[keys[1],W/2-54,176,108]].forEach(([k,a,b,s])=>{
      ctx.beginPath();ctx.arc(a+s/2,b+s/2,s*.58,0,7);ctx.fillStyle="#fff";ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=1.8;ctx.stroke();art(k,a+s*.08,b+s*.08,s*.84);});
    ctx.restore();
    text("Este cuadernillo es de",M,350,{size:14,weight:600});rule(M+164,353,CW-164,"#554b75",null,1.2);
    title("Mi recorrido",M,388,{size:23,color:ink?INK:accent});text("Colorea la estrella al terminar cada ficha.",W-M,386,{size:11.5,align:"right"});
    const top=402,cols=acts.length>9?2:1,per=Math.ceil(acts.length/cols),row=Math.min(38,(H-86-top)/per),cw=(CW-(cols-1)*14)/cols;
    acts.forEach((a,i)=>{
      const cx=M+Math.floor(i/per)*(cw+14),y=top+(i%per)*row,s=Math.min(30,row-5);
      art(stampOf(a),cx+2,y+(row-s)/2,s);title(a.title,cx+s+12,y+row/2+5,{size:cols>1?13:16,max:cw-s-(cols>1?76:104)});
      text("pág. "+pagesOf[i],cx+cw-30,y+row/2+4,{size:10,color:SOFT,align:"right"});star(cx+cw-13,y+row/2,Math.min(11,row*.34));
      if((i+1)%per&&i<acts.length-1)rule(cx,y+row,cw,"#e0dbe9");
    });
    text("Para la familia o docente: respuestas desde la página "+guide+".",M,H-52,{size:11,weight:600});
    return canvas;
  }
  function reference(c){
    theme(c.category);
    const canvas=sheet(),letters=c.lab==="letters",inverse=c.lab==="inverse",hold={category:c.category,tokens:c.tokens,level:0};
    let y=header(hold,labLabel[c.lab],letters?"Lee cada grupo y rodea las letras que ya conoces.":"Señala una casilla y lee la sílaba en voz alta. Pega esta hoja donde la veas.");
    const end=H-96;
    if(letters){
      const h=(end-y)/letterSteps.length;
      letterSteps.forEach(({title:name,pairs},i)=>{
        const k=["oso","mano","flor","queso","mochila","pato"][i],mid=y+h/2-3;badge(i+1,M+15,mid,15);
        title(name,M+44,y+17,{size:14.5,color:ink?INK:accent});title(pairs.map(p=>p[0]).join("   "),M+44,y+h*.6+4,{size:25,max:CW-130});
        text((i===4?["chocolate","carro","mochila"]:pairs.slice(0,5).map(p=>p[1])).join("  ·  "),M+44,y+h-13,{size:11.5,color:SOFT,max:CW-130});
        const s=Math.min(68,h-12);art(artKey(k)||"estrella",W-M-s,mid-s/2,s);if(i<5)rule(M,y+h-4,CW,"#d6d0e2",[1.5,4],1.3);y+=h;
      });
      text("Elige una palabra y escríbela.",M,H-72,{size:12.5,weight:600});writing(M+200,H-92,CW-200,28);
    }else{
      const fam=inverse?inverseFamiliesLab:familiesLab,h=Math.min(58,(end-y-34)/fam.length),lw=62,cw=(CW-lw)/5;
      vowelsLab.forEach((v,i)=>{box(M+lw+i*cw+3,y,cw-6,28,{fill:"#ffe49a",r:9});title(v,M+lw+i*cw+cw/2,y+22,{size:21,align:"center"});});y+=34;
      fam.forEach(l=>{badge(l,M+26,y+h/2,Math.min(21,h/2-4));vowelsLab.forEach((v,i)=>{box(M+lw+i*cw+3,y+3,cw-6,h-6,{stroke:"#b7aecb",r:10});title(inverse?v+l:l+v,M+lw+i*cw+cw/2,y+h/2+8,{size:25,align:"center"});});y+=h;});
      if(inverse&&end-y>120){
        text("Rodea la primera sílaba y cópiala.",M,y+30,{size:15,weight:600});y+=42;const w=(CW-14)/2,hh=Math.min(96,(end-y)/2-8);
        [["alto","arriba"],["estrella","estrella"],["insecto",artKey("insecto")||"mariposa"],["árbol","árbol"]].forEach(([word,k],i)=>{const x=M+i%2*(w+14),yy=y+Math.floor(i/2)*(hh+8);box(x,yy,w,hh,{stroke:"#7f749b",r:14});art(k,x+8,yy+(hh-60)/2,60);title(word,x+80,yy+28,{size:21});writing(x+80,yy+hh-44,w-94,28);});
      }
      text("Tapa la tabla y escribe una sílaba.",M,H-72,{size:12.5,weight:600});writing(M+226,H-92,CW-226,28);
    }
    return canvas;
  }
  function diploma(c){
    theme(c.category);const canvas=sheet();
    box(EDGE,24,W-EDGE*2,H-84,{stroke:ink?INK:accent,lw:5,r:26});box(EDGE+12,36,W-EDGE*2-24,H-108,{stroke:ink?INK:"#ffc933",lw:2,dash:[2,7],r:18});
    chispita(W/2,164,62);for(const [x,y,r] of [[130,120,12],[W-130,120,12],[104,200,7],[W-104,200,7],[168,212,5],[W-168,212,5]])star(x,y,r,"#ffd45c",INK,1.2);
    title("¡Lo lograste!",W/2,302,{size:52,color:ink?INK:accent,align:"center"});
    text("Este diploma es para",W/2,342,{size:16,align:"center"});rule(130,398,W-260,INK,null,1.4);
    text("por completar el cuadernillo",W/2,434,{size:16,align:"center"});title(c.title,W/2,474,{size:32,align:"center",max:W-150});
    text("Lo que más me gustó fue",W/2,520,{size:14,weight:600,align:"center"});box(110,534,W-220,H-534-172,{stroke:"#7f749b",r:16});
    const y=H-108;rule(96,y,180,INK);rule(W-276,y,180,INK);text("Fecha",186,y+16,{size:11.5,align:"center"});text("Firma de la familia o docente",W-186,y+16,{size:11.5,align:"center"});
    return canvas;
  }

  function activity(a,o={}){
    setup({scale:300/72,...o});
    const pages=worksheet(a);if(!pages.length)return [];
    const extra=cutout(a);if(extra)pages.push(extra);
    if(o.answers)answers(a,[a],c=>pages.push(c));
    theme(a.category);
    return pages.map((c,i)=>{ctx=c.getContext("2d");footer(i+1,pages.length);return pack(c);});
  }
  function book(c,acts,o={}){
    setup({scale:3,...o});
    const pages=[null],starts=[],push=canvas=>{ctx=canvas.getContext("2d");theme(c.category);footer(pages.length+1);pages.push(pack(canvas));};
    if(c.lab)push(reference(c));
    for(const a of acts){starts.push(pages.length+1);worksheet(a).forEach(push);}
    const cuts=[];for(const a of [acts[0],acts.at(-1),...acts.slice(1,-1)]){if(cuts.length<2&&a&&!cuts.includes(a)){const x=cutout(a);if(x){cuts.push(a);push(x);}}}
    push(diploma(c));
    const guide=pages.length+1;answers(c,acts,push);
    const front=cover(c,acts,starts,guide);theme(c.category);footer(1);pages[0]=pack(front);
    return pages;
  }
  /* Las letras se cargan antes de dibujar: el lienzo no espera a la fuente por sí solo. */
  function ready(){
    const sample="Aáéíóúñ¿¡0";
    return Promise.all(["800 20px 'Baloo 2'","500 16px Lexend","600 16px Lexend","700 16px Lexend"].map(f=>document.fonts.load(f,sample))).catch(()=>{});
  }
  return {activity,book,ready};
})();
