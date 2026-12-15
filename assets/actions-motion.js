/* Illustrated, replayable scenes for the existing Actions lesson only. */
(() => {
  "use strict";
  if (typeof visualMarkup !== "function" || typeof session === "undefined") return;
  const palette={correr:["run","#eef4e6","#b8d9bc","#11836e"],saltar:["jump","#fff2da","#ffd39b","#bf563b"],nadar:["swim","#e4f5fc","#a9e0ee","#16748a"],aplaudir:["clap","#f2eafd","#e0c5f5","#7d4daf"]};
  const paint=document.createElement("style");
  paint.textContent=`
    .chis-act-scene{max-width:32rem;margin:1rem auto;overflow:hidden;border:2px solid #251a43;border-radius:1.25rem;box-shadow:0 4px #251a43}
    .chis-act-scene svg{display:block;width:100%;height:auto}
    .chis-act-tools{display:flex;justify-content:center;align-items:center;gap:.55rem;margin:.55rem .8rem .7rem}
    .chis-act-tools button{padding:.48rem .8rem;min-height:44px;border-radius:999px;border:2px solid #4f3484;background:#fff;color:#2c184f;font-weight:800}
    .chis-act-tools button:focus-visible{outline:3px solid #bd6b18;outline-offset:3px}
    .chis-act-tools small{font-weight:600}
    .chis-act-scene .am-front{transform-origin:149px 86px}.chis-act-scene .am-back{transform-origin:146px 85px}
    .chis-act-scene .am-leg{transform-origin:154px 111px}.chis-act-scene .am-head{transform-origin:142px 69px}
    @keyframes am-bob{50%{transform:translate(13px,-9px)}}
    @keyframes am-swing{50%{transform:rotate(29deg)}}
    @keyframes am-swing-b{50%{transform:rotate(-31deg)}}
    @keyframes am-jump{0%,100%{transform:none}35%,55%{transform:translateY(-32px)}}
    @keyframes am-swim{50%{transform:translate(13px,-3px)}}
    @keyframes am-stroke{50%{transform:rotate(-38deg)}}
    @keyframes am-clap{48%,56%{transform:translate(-17px,0) rotate(9deg)}}
    @keyframes am-clap-b{48%,56%{transform:translate(16px,0) rotate(-9deg)}}
    @keyframes am-ripple{50%{transform:translateX(-14px);opacity:.55}}
    @keyframes am-flash{0%,39%,100%{opacity:.13}54%{opacity:1}}
    .am-active[data-act=run] .am-person{animation:am-bob .67s ease-in-out 4}
    .am-active[data-act=run] :is(.am-front,.am-leg:nth-child(2)){animation:am-swing .67s ease-in-out 4}
    .am-active[data-act=run] :is(.am-back,.am-leg:first-child){animation:am-swing-b .67s ease-in-out 4}
    .am-active[data-act=jump] .am-person{animation:am-jump 1.28s cubic-bezier(.3,.15,.33,.92) 2}
    .am-active[data-act=swim] .am-person{animation:am-swim 1s ease-in-out 3}
    .am-active[data-act=swim] .am-front{animation:am-stroke 1s ease-in-out 3}
    .am-active[data-act=swim] .am-water{animation:am-ripple 1s ease-in-out 3}
    .am-active[data-act=clap] .am-front{animation:am-clap .68s ease-in-out 4}
    .am-active[data-act=clap] .am-back{animation:am-clap-b .68s ease-in-out 4}
    .am-active .am-mark{animation:am-flash .7s ease-in-out 4}
    @media(prefers-reduced-motion:reduce){.chis-act-scene *{animation:none!important}.chis-act-tools{display:none}}
    html.calm .chis-act-scene *{animation:none!important}html.calm .chis-act-tools{display:none}
  `;
  document.head.append(paint);
  const p=(d,color,width)=>'<path d="'+d+'" fill="'+(width?'none':color)+'"'+(width?' stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"':'')+'/>';
  const limb=(d,color,w)=>p(d,"#251a43",w+4)+p(d,color,w);
  const eyes='<ellipse cx="144" cy="60" rx="1.6" ry="2.6" fill="#251a43"/><ellipse cx="156" cy="57" rx="1.6" ry="2.6" fill="#251a43"/>';
  const head='<g class="am-head"><path d="M118 58c-1-10 6-23 22-24 13-1 22 7 24 19l-32 12z" fill="#2b233a"/><path d="M127 56c4 1 7-1 10-6 7 4 15 3 23 0l4 11c2 14-5 23-15 24-11 2-20-3-23-13-8 2-11-7-6-11 2-2 4-1 7-1z" fill="#c78359" stroke="#251a43" stroke-width="2.6"/>'+eyes+p('M146 70q5 4 9-2','#34223c',1.8)+'<circle cx="139" cy="68" r="2.5" fill="#a9544b"/><path d="M119 56q10-1 15-14q14 11 32 5c-7-14-17-20-31-15-10 2-17 12-16 24z" fill="#32273f"/>'+p('M127 47q2-6 10-10','#684957',2)+'</g>';
  function scene(key){
    const [type,bg,pale,accent]=palette[key];
    const land='<path d="M0 143q58-28 118 1t202-3v67H0z" fill="'+pale+'"/><path d="M0 173q146-39 320-5v40H0z" fill="#fffbef"/>';
    const sea='<path d="M0 116q35-9 63 0t64 0 64 0 64 0 65 0v92H0z" fill="'+pale+'"/><path d="M0 145q38-9 73 0t68 0 67 0 73 0 39 0v63H0z" fill="#80cadd"/>';
    const stage='<path d="M0 153 H320V208H0z" fill="'+pale+'"/><ellipse cx="160" cy="156" rx="86" ry="22" fill="#fff6e8"/>';
    const decor='<circle cx="261" cy="42" r="24" fill="#fff6d2"/>'+p('M32 63q5-20 18-11 13-17 27 2 13-4 20 9z','#fffdf5')+p('M32 133v17m5-13 5 13m228-9-6 12m14-11v13','#75729a',2);
    const poses={
      run:["M149 86L133 102L119 87","M145 86L163 97L181 81","M153 111L183 122L169 147","M158 110L141 138L117 145"],
      jump:["M150 85L135 70L131 48","M151 85L172 68L184 46","M152 110L134 124L131 147","M158 110L184 121L179 139"],
      swim:["M149 84L161 64L185 66","M150 89L176 87L190 79","M153 110L132 121L106 118","M154 110L139 136L113 142"],
      clap:["M150 88L174 102L167 76","M145 87L122 100L136 76","M154 113L154 139L145 156","M160 113L166 139L175 156"]
    };
    const [a,b,l,r]=poses[type];
    const garment='<path d="M142 80q10-4 20 3l9 29q-15 9-32 4l-5-25z" fill="'+accent+'" stroke="#251a43" stroke-width="2.8"/>'+p('M142 106q10 4 23-3','#fff6de',3);
    const person='<g class="am-person"><g'+(type==="swim"?' transform="rotate(52 149 98)"':'')+'><g><g class="am-leg">'+limb(l,"#58558a",12)+'</g><g class="am-leg">'+limb(r,"#726ab0",12)+'</g></g><g class="am-back">'+limb(b,"#c78359",9)+'</g>'+garment+'<g class="am-front">'+limb(a,"#d99b67",9)+'</g>'+head+'</g></g>';
    const marks=type==="clap"?'M145 67l-6-9m23 9 6-9m-15 4v-11':'M66 108h28m-19 13h25m124-25-6-8m16 20 10-4';
    return '<figure class="chis-act-scene am-active" data-act="'+type+'"><svg viewBox="0 0 320 208" aria-hidden="true" focusable="false"><rect width="320" height="208" fill="'+bg+'"/>'+decor+(type==="swim"?sea:type==="clap"?stage:land)+'<ellipse cx="153" cy="167" rx="40" ry="7" fill="#5a4f78" opacity=".16"/>'+person+'<g class="am-mark">'+p(marks,accent,3)+'</g>'+(type==="swim"?'<g class="am-water">'+p('M0 129q16-7 32 0t32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0','#f4fdff',3)+p('M70 163h30m132-6h47m-67 16h16','#e8faff',2)+'</g>':'')+'</svg><figcaption class="chis-act-tools"><button type="button" data-act-replay lang="en">↻ Replay motion</button><small lang="es">Repetir movimiento</small></figcaption></figure>';
  }
  const original=visualMarkup;
  visualMarkup=function(v){
    const key=v?.items?.length===1?v.items[0]:null;
    return session?.activity?.id==="ca-english-actions"&&Object.hasOwn(palette,key)?scene(key):original(v);
  };
  // A shared direct link may already have rendered round one before this module loaded.
  if(session?.activity?.id==="ca-english-actions"){
    const key=session.activity.questions[session.index]?.visual?.items?.[0];
    const mounted=document.querySelector("#game .solo-visual");
    if(mounted&&Object.hasOwn(palette,key))mounted.outerHTML=scene(key);
  }
  document.addEventListener("click",event=>{
    const replay=event.target.closest?.("[data-act-replay]");
    if(!replay)return;
    const panel=replay.closest(".chis-act-scene");
    panel.classList.remove("am-active");
    void panel.offsetWidth;
    panel.classList.add("am-active");
  });
})();

