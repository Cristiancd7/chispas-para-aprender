/* Illustrated A4 cut-and-paste worksheets using the Chispas art library. */
globalThis.ChispasPrint=(({newSheet,sheetBox,sheetText,sheetLines,sheetFooter,drawActivityToken,artKey,split,width:W,margin:X})=>{
  const w=W-X*2, ink='#262044', purple='#553498', muted='#55466d';
  const compact=t=>String(t??'').trim(), distinct=a=>[...new Set(a.filter(Boolean))];
  const represent=v=>typeof v==='string'&&artKey(v)||'';
  const modelArt=q=>represent(q.model?.word||q.teach?.word);
  function choose(a,fallback=[]){
    const qs=(a.questions||[]).filter(Boolean);
    const pict=qs.find(q=>q.kind==='choice'&&q.pict&&!q.visual?.unknown&&!q.visual?.rows&&q.options?.length>=2&&q.options.length<=4&&distinct(q.options.map(represent)).length===q.options.length&&q.options.includes(q.answer));
    if(pict)return {type:'choice',prompt:compact(pict.prompt),hint:compact(pict.hint),piece:pict.options.map(v=>({icon:represent(v)})),shown:pict.visual?.items?.length&&pict.visual.items.every(represent)?pict.visual.items.slice(0,6).map(represent):modelArt(pict)?[modelArt(pict)]:[],slots:['Mi respuesta']};
    const count=qs.find(q=>q.kind==='choice'&&q.visual?.items?.length&&q.visual.items.length<=10&&q.visual.items.every(represent)&&!q.visual.unknown&&q.options?.length>=2&&q.options.length<=4&&q.options.every(x=>/^\d{1,2}$/.test(x))&&q.options.includes(q.answer));
    if(count)return {type:'choice',prompt:compact(count.prompt),hint:compact(count.hint),shown:count.visual.items.slice(0,10).map(represent),piece:count.options.map(text=>({text,number:true})),slots:['Mi respuesta']};
    if(a.category==='ingles'){
      const q=qs.find(z=>z.kind==='choice'&&z.visual?.items?.length&&z.visual.items.every(represent)&&z.options?.length===3&&z.options.includes(z.answer));
      if(q)return {type:'choice',prompt:compact(q.prompt),hint:'',shown:q.visual.items.map(represent),piece:q.options.map(text=>({text})),slots:['En inglés']};
    }
    const order=qs.find(q=>q.kind==='order'&&q.options?.length>=2&&q.options.length<=4&&q.options.every(t=>compact(t).length>0&&compact(t).length<=52)&&split(q.answer).length===q.options.length&&split(q.answer).every(x=>q.options.includes(x)));
    if(order)return {type:'order',prompt:compact(order.prompt),hint:compact(order.hint),shown:modelArt(order)?[modelArt(order)]:[],piece:order.options.map(text=>({text})),slots:order.options.map((_,i)=>'Paso '+(i+1))};
    const images=distinct([...(a.tokens||[]),...fallback,...qs.flatMap(q=>[q.model?.word,q.teach?.word,...(q.visual?.items||[]),...(q.visual?.rows?.flat()||[])])].map(represent));
    const tiles=distinct([...images,'libro','casa','sol','flor']).slice(0,3);
    return {type:'match',prompt:'Pega cada dibujo junto a su palabra.',hint:'',shown:[],piece:[tiles[2],tiles[0],tiles[1]].map(icon=>({icon})),slots:tiles};
  }
  function block(ctx,v,x,y,m,px,lh,n=3,color=ink,weight='normal'){
    const rows=sheetLines(ctx,compact(v),m,px,weight).slice(0,n);
    rows.forEach((r,i)=>sheetText(ctx,r,x,y+i*lh,px,weight,color));
  }
  function dash(ctx,x,y,cw,h){ctx.save();ctx.setLineDash([5,4]);ctx.lineWidth=1.15;ctx.strokeStyle='#6d5b91';ctx.strokeRect(x,y,cw,h);ctx.restore();}
  function center(ctx,t,x,y,size,weight='bold',color=purple){ctx.save();ctx.textAlign='center';sheetText(ctx,t,x,y,size,weight,color);ctx.restore();}
  function make(a,{fallback=[],page=1,total=1,footer=true}={}){
    const {ctx,canvas}=newSheet(), p=choose(a,fallback), count=p.piece.length, g=10;
    const cw=Math.min(155,(w-(count-1)*g)/count),start=X+(w-(count*cw+(count-1)*g))/2;
    const icon=distinct([...(a.tokens||[]),...fallback,...p.shown].map(represent))[0]||'estrella';
    sheetBox(ctx,X,39,w,124,'#eee7ff');
    sheetText(ctx,'CHISPAS PARA APRENDER  /  TALLER DE PAPEL',X+14,63,11,'bold',purple);
    sheetText(ctx,'Recorta y pega',X+14,102,28,'bold',ink);
    block(ctx,a.title||'Juego de Chispas',X+14,128,w-122,15,17,2,muted,'bold');
    drawActivityToken(ctx,icon,W-X-86,67,69);
    block(ctx,'1. Mira.  2. Recorta por las líneas.  3. Pega en los espacios.',X,189,w,14,18,2,purple,'bold');
    sheetText(ctx,'Nombre: ___________________________________',X,224,13,'normal',muted);
    sheetBox(ctx,X,239,w,277,'#f8f5ff','#d8cae9');
    block(ctx,p.prompt,X+14,266,w-28,17,20,2,ink,'bold');
    if(p.hint)block(ctx,p.hint,X+14,310,w-28,12,14,2,muted);
    if(p.shown.length){const sz=Math.min(51,(w-40)/p.shown.length),off=W/2-(p.shown.length*sz)/2;p.shown.forEach((v,i)=>drawActivityToken(ctx,v,off+i*sz,338,sz-5));}
    const n=p.slots.length,sw=p.type==='choice'?Math.max(98,cw):cw,sx=(W-(sw*n+g*(n-1)))/2;
    p.slots.forEach((label,i)=>{const dx=sx+i*(sw+g);sheetBox(ctx,dx,394,sw,110,'#fff','#ae9acb');center(ctx,label,dx+sw/2,390,13);});
    sheetText(ctx,'TARJETAS PARA RECORTAR',X,546,13,'bold',purple);
    const cy=564,ch=110;
    p.piece.forEach((card,i)=>{const x=start+i*(cw+g);dash(ctx,x,cy,cw,ch);
      if(card.icon){const size=Math.min(82,cw-14);drawActivityToken(ctx,card.icon,x+(cw-size)/2,cy+(ch-size)/2,size);}
      if(card.number)center(ctx,card.text,x+cw/2,cy+71,48,'bold',ink);
      else if(card.text){const px=cw<120?14:16, rows=sheetLines(ctx,card.text,cw-14,px,'bold').slice(0,5);rows.forEach((row,j)=>center(ctx,row,x+cw/2,cy+ch/2-(rows.length-1)*8+j*17,px,'bold',ink));}
    });
    sheetBox(ctx,X,697,w,65,'#e9f8f4');
    const bonus=p.type==='order'?'Cuenta qué pasó primero y qué pasó al final.':p.type==='choice'?'Explica por qué elegiste esa tarjeta y dibuja tu respuesta en el cuaderno.':'Di en voz alta la palabra de cada dibujo. Elige uno y dibújalo en tu cuaderno.';
    sheetText(ctx,'PARA CONVERSAR',X+13,718,11,'bold','#146157');
    block(ctx,bonus,X+13,739,w-26,13,16,2,ink);
    if(footer)sheetFooter(ctx,page,total);
    return canvas;
  }
  return {make,choose};
});
