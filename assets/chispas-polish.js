/* Chispas · pulido visual: iconos en botones, lupa en buscadores y botón "volver arriba".
   Solo decora: no cambia textos, nombres accesibles ni comportamiento. */
(function(){
  "use strict";
  const ICONS={
    play:'<path d="M7 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
    repeat:'<path d="M20 11a8 8 0 0 0-14.5-4.5M4 13a8 8 0 0 0 14.5 4.5"/><path d="M20 4v7h-7M4 20v-7h7"/>',
    listen:'<path d="M4 10v4h4l5 4V6L8 10z" fill="currentColor" stroke="none"/><path d="M16 9.5a3.5 3.5 0 0 1 0 5M18.5 7a7 7 0 0 1 0 10"/>',
    pdf:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h4M10 17h4"/>',
    share:'<circle cx="7" cy="12" r="2.6"/><circle cx="17" cy="6.5" r="2.6"/><circle cx="17" cy="17.5" r="2.6"/><path d="M9.3 10.8l5.4-3.1M9.3 13.2l5.4 3.1"/>',
    search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    up:'<path d="M12 19V6M6 12l6-6 6 6"/>',
    list:'<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/>',
    back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
    door:'<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="15" cy="12" r="1" fill="currentColor"/>'
  };
  const svg=name=>{
    const el=document.createElementNS("http://www.w3.org/2000/svg","svg");
    el.setAttribute("viewBox","0 0 24 24");el.setAttribute("fill","none");el.setAttribute("stroke","currentColor");
    el.setAttribute("stroke-width","2.2");el.setAttribute("stroke-linecap","round");el.setAttribute("stroke-linejoin","round");
    el.setAttribute("aria-hidden","true");el.setAttribute("class","pl-ico");el.innerHTML=ICONS[name];return el;
  };
  const pick=text=>{
    const t=text.trim().toLowerCase();
    if(!t)return null;
    if(t.startsWith("▶")||/^(jugar|empezar con|entrar a|probar juego|probar perfil)/.test(t))return "play";
    if(/^(repetir|volver a jugar|otra vez)/.test(t))return "repeat";
    if(t.startsWith("escuchar")||t.startsWith("oír")||t.startsWith("probar la voz"))return "listen";
    if(/pdf|cuadern/.test(t)&&!/original/.test(t))return "pdf";
    if(t.startsWith("compartir"))return "share";
    if(t==="buscar")return "search";
    if(t.startsWith("ver juegos")||t.startsWith("ver la ruta")||t.startsWith("ver ruta"))return "list";
    if(/^(salir|volver|←)/.test(t))return "back";
    if(t.startsWith("ir a mi perfil")||t.startsWith("cambiar mi avatar"))return "door";
    return null;
  };
  function decorate(root){
    const scope=root&&root.querySelectorAll?root:document;
    scope.querySelectorAll(".btn").forEach(btn=>{
      if(btn.querySelector("svg,img"))return;
      if(btn.closest(".nav,.support-tabs,.activity-pagination,.close-round,.pl-top"))return;
      const name=pick(btn.textContent||"");
      if(!name)return;
      // "▶ Jugar" ya trae un triángulo de texto: lo cambiamos por el icono.
      for(const node of btn.childNodes){
        if(node.nodeType===3&&node.nodeValue.includes("▶")){node.nodeValue=node.nodeValue.replace("▶","").replace(/^\s+/,"");break;}
      }
      btn.prepend(svg(name));
    });
    scope.querySelectorAll(".search-field:not(.pl-has-icon)").forEach(f=>{
      if(!f.querySelector("input"))return;
      f.classList.add("pl-has-icon");
      const ico=svg("search");ico.classList.add("pl-search-ico");f.appendChild(ico);
    });
  }
  function topButton(){
    if(document.querySelector(".pl-top"))return;
    const b=document.createElement("button");
    b.type="button";b.className="btn pl-top";b.setAttribute("aria-label","Volver arriba");b.appendChild(svg("up"));
    b.addEventListener("click",()=>{
      window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});
      (document.getElementById("main-content")||document.body).focus?.({preventScroll:true});
    });
    document.body.appendChild(b);
    let ticking=false;
    const update=()=>{b.classList.toggle("show",window.scrollY>720);ticking=false;};
    addEventListener("scroll",()=>{if(!ticking){ticking=true;requestAnimationFrame(update);}},{passive:true});
    update();
  }
  function start(){
    decorate(document);
    topButton();
    const main=document.getElementById("main-content")||document.body;
    let queued=false;
    new MutationObserver(()=>{
      if(queued)return;queued=true;
      requestAnimationFrame(()=>{queued=false;decorate(main);});
    }).observe(main,{childList:true,subtree:true});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();

if (typeof account !== "undefined" && typeof progress !== "undefined") {
  const base=new URL(".",document.currentScript.src);
  for(const name of ["chispas-wallet-page.js","traffic-light-activity.js","past-simple-spotlight.js","actions-motion.js"]){
    const script=document.createElement("script");
    script.src=new URL(name+"?v=1",base).href;
    document.head.append(script);
  }
}

/* Entorno: acceso independiente del Arcade en la portada. */
(()=>{
 const arcade=document.querySelector('nav.nav #nav-arcade');
 if(!arcade||document.getElementById('nav-entorno'))return;
 const link=document.createElement('a');
 link.id='nav-entorno';link.href='entorno/';link.className='btn';
 link.innerHTML='<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="12" ry="3.4" transform="rotate(-32 12 12)"/></svg><span>Entorno</span>';
 arcade.after(link);
 const foot=document.querySelector('footer a[href="arcade/"]')?.closest('li');
 if(foot){const item=document.createElement('li');item.innerHTML='<a href="entorno/">Entorno 3D</a>';foot.after(item)}
 const style=document.createElement('style');
 style.textContent=`
 @media(min-width:921px) and (max-width:1460px){
 .head-row .nav:has(#nav-entorno){display:grid!important;grid-template-columns:repeat(7,auto)!important;gap:2px}
 .head-row .nav:has(#nav-entorno) .btn{flex-direction:column;font-size:clamp(.72rem,1vw,.92rem);padding:5px .42vw;min-height:60px;gap:4px}
 }
 @media(min-width:561px) and (max-width:920px){.head-row .nav:has(#nav-entorno){grid-template-columns:repeat(7,1fr)!important;gap:2px}.head-row .nav:has(#nav-entorno) .btn{font-size:clamp(.62rem,1.6vw,.8rem)!important}}
 @media(max-width:560px){.head-row .nav:has(#nav-entorno){grid-template-columns:repeat(12,1fr)!important;gap:4px}
 .head-row .nav:has(#nav-entorno) .btn{grid-column:span 3;flex-direction:column!important;gap:3px!important;min-height:52px;padding:4px 0!important;font-size:clamp(.63rem,2.85vw,.83rem)!important}
 .head-row .nav:has(#nav-entorno) .btn:nth-child(n+5){grid-column:span 4}}
 `;
 document.head.append(style);
})();
