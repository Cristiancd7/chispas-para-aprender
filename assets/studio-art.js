(() => {
"use strict";
const themes={
 ink:["#251949","#635ca8","#bdafe7","#f2edff","#7957c9"],
 mint:["#133f42","#239789","#a3ddc8","#effaf0","#0a8276"],
 warm:["#502c57","#cc7666","#f3c69e","#fff4dc","#b55468"],
 aqua:["#203b5d","#4b85c5","#b6d9f1","#eef7ff","#4178b4"],
 berry:["#432052","#bc5185","#f6c2d9","#fff1f7","#a13778"],
 night:["#232044","#6b66bb","#b9b0ef","#eeeaff","#6854a1"]
};
const xml=s=>String(s).replace(/[&<>"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch]));
const ellipse=(x,y,w,h,fill,o=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+fill+'" opacity="'+o+'"/>';
const r=(x,y,w,h,rad,fill,stroke="",sw=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rad+'" fill="'+fill+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+sw+'"':'')+'/>';
const circle=(x,y,rad,fill,stroke="",sw=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="'+fill+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+sw+'"':'')+'/>';
const path=(d,fill,stroke="",sw=2)=>'<path d="'+d+'" fill="'+fill+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+sw+'" stroke-linecap="round" stroke-linejoin="round"':'')+'/>';
const t=(x,y,s,fill="#222044",size=24,anchor="middle")=>'<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-family="system-ui,sans-serif" text-anchor="'+anchor+'" font-weight="800" font-size="'+size+'">'+xml(s)+'</text>';
const group=(s,tf="")=>'<g'+(tf?' transform="'+tf+'"':'')+'>'+s+'</g>';
const white="#fffdfa",yellow="#ffce58",teal="#54c8b3",purple="#a792da",pin="#f58bae";
const check=(x,y,col)=>path(`M${x-6} ${y}l4 4 8-9`,"none",col,3);
const cross=(x,y,col)=>path(`M${x-4} ${y-4}l8 8m0-8-8 8`,"none",col,3);
const sparkle=(x,y,s=9,col=yellow)=>path(`M${x} ${y-s}q${s*.22} ${s*.78} ${s} ${s}q-${s*.78} ${s*.22} -${s} ${s}q-${s*.22} -${s*.78} -${s} -${s}q${s*.78} -${s*.22} ${s} -${s}z`,col);
const cloud=(x,y,c=white)=>group(circle(15,18,12,c)+circle(27,12,13,c)+circle(41,19,11,c)+r(11,17,36,13,6,c),`translate(${x} ${y})`);
const moon=(x,y,col=yellow)=>group(path("M2-26c-8 19 5 42 29 40C17 29-7 32-22 15c-18-20-5-39 24-41Z",col),`translate(${x} ${y})`);
const droplet=(x,y,c="#58b6e7")=>group(path("M0-29c-11 14-21 28-21 37a21 21 0 0 0 42 0c0-9-10-23-21-37Z",c)+path("M-11 7c0 6 2 9 7 12","none","#e3fcff",3),`translate(${x} ${y})`);
const tile=(x,y,s,c=white,ink="#242044",w=44)=>r(x,y+4,w,38,9,"#2821471f")+r(x,y,w,37,9,c)+t(x+w/2,y+25,s,ink,w>53?15:20);
const frame=(x=126,y=35,w=168,h=120,c=white)=>r(x,y+6,w,h,16,"#20173822")+r(x,y,w,h,16,c);
const line=(x,y,w,col="#c6b6e8")=>r(x,y,w,4,2,col);
const tag=(x,y,ch,col=yellow)=>circle(x,y,16,col)+t(x,y+5,ch,"#2c234c",15);
const flower=(x,y)=>group(path("M0 25v47m0-10q-22-27-30-12 9 15 30 12m0-12q22-27 32-13-7 17-32 13","none","#43866c",5)+circle(0,-13,13,pin)+circle(14,0,13,pin)+circle(-14,0,13,pin)+circle(0,13,13,pin)+circle(0,0,13,yellow),`translate(${x} ${y})`);
function cards(kind,c){
 const [ink,mid,light,bg,deep]=c;
 const symbols=kind==="reorder"?["EL","SOL","SALE"]:kind==="magnets"?["YO","LEO","HOY"]:kind==="sequence"?["1","2","3"]:["N","L","A","U"];
 const shift=kind==="anagram"?[13,-7,7,-8]:[0,-6,4];
 return frame(112,39,196,107)+symbols.map((s,i)=>group(tile(0,0,s,[light,yellow,"#aee4d9","#ffd3e3"][i],ink,symbols.length===3?48:37),`translate(${126+i*(symbols.length===3?56:44)} ${64+shift[i]}) rotate(${i%2?-7:8} 19 16)`)).join("")+path("M167 118q43 22 88-1m-12-3 13 2-5 9","none",mid,3);
}
function quizScene(kind,c){
 const [ink,mid,light,bg,deep]=c;
 let a=frame(126,38,168,115)+r(145,53,130,25,7,light)+t(210,71,kind==="math"?"7 + 2 = ?":kind==="wager"?"¿10, 20 o 30?":"¿Cuál es?",ink,kind==="math"?17:15);
 a+= [0,1,2].map((i)=>r(146+i*45,91,38,31,7,i===1?"#bfeada":bg)+(kind==="math"?t(165+i*45,111,["8","9","10"][i],ink,15):i===1?check(210,104,"#0f6f63"):line(156+i*45,104,17,light))).join("");
 a+= kind==="quiz-show"?tag(292,53,"★")+sparkle(139,124,11):kind==="wager"?[tag(130,45,"+"),tag(293,141,"−",pin)].join(""):tag(285,143,"✓",teal);
 return a;
}
function grid(kind,c){
 const [ink,mid,light,bg,deep]=c;
 if(kind==="jigsaw"){
   return frame(139,44,137,109)+r(148,53,116,88,8,"#8ccbb5")+path("M148 122l35-40 35 40 21-24 25 25v18H148z","#2c7d73")+circle(240,74,10,yellow)+path("M185 53v87m39-87v88m-76-58h116m-116 29h116","none",white,2)+group(r(0,5,40,29,4,"#28214726")+r(0,0,40,29,4,"#acd8f6")+path("M1 27l18-15 16 15Z","#478975"),"translate(285 58) rotate(15)");
 }
 const letters=kind==="word-search"?["S","O","L","P","A","G","U","A","L","U","N","A"]:["S","O","L","","","","U","","","","N","","","","A",""];
 const dx=25;
 return frame(140,33,139,128)+letters.map((s,i)=>{
   const x=163+(i%4)*dx,y=47+Math.floor(i/4)*dx;
   return s?r(x,y,21,21,4,(kind==="word-search"&&i<3)||(kind==="crossword"&&i===2)?yellow:light)+t(x+10,y+16,s,ink,14):"";
 }).join("")+(kind==="crossword"?path("M151 113q1 32 37 36","none",mid,3):sparkle(258,124,12,teal))+tag(271,51,kind==="crossword"?"?":"✓");
}
function pairs(kind,c){
 const [ink,mid,light,bg,deep]=c;
 if(kind==="memory"||kind==="flip-cards"){
   const x=[140,193,246,140,193,246],y=[45,45,45,97,97,97];
   return x.map((xp,i)=>r(xp,y[i]+4,42,43,8,"#20173820")+r(xp,y[i],42,43,8,i===1||i===4?white:mid)+(i===1||i===4?moon(xp+20,y[i]+22,mid):sparkle(xp+21,y[i]+22,8,"#f2e7ff"))).join("")+tag(306,49,kind==="memory"?"2":"↻");
 }
 if(kind==="binary"){
   return group(r(129,50,64,62,13,white)+moon(159,80,mid)+r(219,50,64,62,13,white)+droplet(252,80)+r(146,124,47,25,7,teal)+check(170,136,ink)+r(220,124,47,25,7,pin)+cross(243,136,ink));
 }
 return frame(124,40,172,110)+path("M178 68C215 68 201 123 239 123m-61-27c30 0 36-28 61-28m-61 55c26 1 43-27 61-27","none",mid,3)+[0,1,2].map(i=>r(137,59+i*27,42,19,5,i===0?yellow:light)+r(238,59+i*27,43,19,5,i===2?yellow:light)).join("")+tag(287,45,kind==="clear-match"?"✓":"↔");
}
function aviation(kind,c){
 const [ink,mid,light,bg,deep]=c;
 if(kind==="pond"){
   return frame(111,35,198,116,"#b8e4f3")+path("M112 121q62-52 112 20h-112Zm194-65q-43 25 0 70Z","#69b791")+[0,1,2].map((i)=>ellipse(155+i*49,96-((i%2)*18),19,11,i===1?"#5bac76":"#78bf8c")).join("")+circle(205,66,18,"#55a966")+circle(196,53,7,"#55a966")+circle(213,53,7,"#55a966")+circle(196,54,3,ink)+circle(213,54,3,ink)+path("M199 69q5 4 11 0","none",ink,2);
 }
 if(kind==="maze"){
   return frame(134,35,152,121)+path("M151 53h116v85H151Zm0 23h40v20h22V53m22 0v47h32m-116 16h42v22m20 0v-24h37v24","none",mid,5)+circle(166,89,7,teal)+tag(251,87,"★");
 }
 if(kind==="moles"){
   return ellipse(210,118,92,24,"#9dc0ab")+[0,1,2].map(i=>ellipse(153+i*57,119,23,7,"#463447")).join("")+r(191,75,38,45,19,"#ad745c")+circle(197,78,8,"#ad745c")+circle(223,78,8,"#ad745c")+circle(203,88,2.7,ink)+circle(216,88,2.7,ink)+ellipse(210,99,8,6,yellow)+tag(254,68,"✓",teal);
 }
 if(kind==="balloons"||kind==="fruit"){
   return [0,1,2].map(i=>{const x=152+i*58,y=i===1?68:94,col=[pin,yellow,teal][i];return kind==="balloons"?ellipse(x,y,24,28,col)+path(`M${x} ${y+26}q-10 17 0 31t-6 19`,"none",ink,2)+t(x,y+5,["L","U","Z"][i],ink,18):circle(x,y,23,col)+path(`M${x} ${y-20}q8-15 18-8`,"none","#368963",4)+t(x,y+6,["1","2","3"][i],ink,16);}).join("")+sparkle(287,58,12);
 }
 return frame(104,44,212,103,"#c7e4fa")+path("M122 76h175m-175 36h175","none",white,3)+cloud(118,47)+cloud(247,111)+path("M171 103l60-31-15 28v18l-13-12-14 7-2-8Z",mid,ink,2)+tag(277,67,"✓",teal);
}
function classroom(kind,c){
 const [ink,mid,light,bg,deep]=c;
 if(kind==="wheel"||kind==="letter-wheel"){
   return circle(210,95,57,white,ink,3)+[0,1,2,3,4,5].map(i=>group(path("M210 95L210 44A51 51 0 0 1 254 69Z",[teal,yellow,light,pin,mid,"#f8b18d"][i]),`rotate(${i*60} 210 95)`)).join("")+circle(210,95,8,white)+path("M199 33h22l-11 19Z",ink)+(kind==="letter-wheel"?[t(227,64,"A",ink,14),t(236,110,"L",ink,14),t(190,127,"S",ink,14)].join(""):sparkle(284,65,10));
 }
 if(kind==="boxes")return [0,1,2].map(i=>r(132+i*55,79,46,51,9,[mid,yellow,teal][i])+t(155+i*55,111,String(i+1),ink,23)).join("")+group(r(0,0,46,12,4,yellow),"translate(187 72) rotate(-23)")+sparkle(210,62,12,yellow);
 if(kind==="slides"){
   return frame(115,42,190,111)+r(127,55,166,83,8,light)+r(136,63,76,65,6,bg)+circle(193,79,10,yellow)+path("M138 119l25-31 20 24 7-8 17 15z",mid)+line(225,77,55,mid)+line(225,89,43,mid)+line(225,101,49,mid);
 }
 if(kind==="dialogue"){
   return r(114,49,133,50,16,white)+path("M132 89l1 25 23-19Z",white)+line(132,67,90,mid)+line(132,78,61,light)+r(183,96,125,45,16,mid)+path("M272 135l21 13-2-22Z",mid)+line(199,113,90,white)+line(202,124,57,light);
 }
 return group(frame(164,46,106,95)+r(143,58,104,91,14,mid)+r(159,67,103,91,13,white)+r(170,78,81,56,7,light)+(kind==="flash"?moon(209,105,mid):sparkle(210,107,19,yellow))+line(180,142,60,mid));
}
function nature(kind,c){
 const [ink,mid,light,bg,deep]=c;
 if(kind==="diagram")return frame(132,33,156,128)+r(143,44,133,105,8,bg)+flower(208,67)+circle(208,68,6,white,mid)+circle(226,114,6,white,mid)+path("M214 68h37m-19 46h18","none",mid,2)+r(244,61,30,13,4,yellow)+r(244,108,30,13,4,teal);
 if(kind==="mosaic")return frame(132,39,156,109,"#8b82c3")+moon(210,99,yellow)+sparkle(250,64,9)+Array.from({length:15},(_,i)=>[1,5,6,10,11,12].includes(i)?"":r(142+(i%5)*28,48+Math.floor(i/5)*31,26,28,3,i%2?light:mid)).join("");
 if(kind==="observe")return frame(121,39,178,110)+r(136,56,147,65,8,light)+moon(163,90,mid)+droplet(229,92)+sparkle(259,86,11,yellow)+path("M179 135q31-16 62 0-31 15-62 0Z",white,mid,2)+circle(210,135,5,mid);
 if(kind==="video-quiz")return frame(118,39,185,111,ink)+r(131,50,159,76,7,bg)+cloud(146,57,light)+path("M131 116l42-35 42 34 35-23 39 26v8H131z",mid)+circle(210,89,19,white)+path("M205 78l15 11-15 11Z",ink)+line(141,137,138,light)+line(141,137,77,teal)+circle(218,139,6,teal);
 return "";
}
function writing(kind,c){
 const [ink,mid,light,bg,deep]=c;
 let a=frame(133,42,153,105)+line(152,62,115,light);
 if(kind==="dictation"){
   const wave=[12,22,30,19,36,22,13];a+=wave.map((w,i)=>r(166+i*13,94-w/2,6,w,3,i===3?deep:mid)).join("")+line(155,126,109,light)+tag(289,50,"♪",yellow);
 }else if(kind==="write"){
   a+=r(150,85,119,31,8,bg)+t(182,106,"Luna",ink,16)+path("M200 92v17m45 13 35-29 8 8-35 30-12 3Z",yellow,mid,2);
 }else{
   const letters=kind==="hangman"?["L","U","_","_"]:kind==="cloze"?["E","L","?",""]:["L","U","N","A"];
   a+=letters.filter(Boolean).map((s,i)=>tile(147+i*31,81,s,i===2?yellow:light,ink,27)).join("")+line(158,126,108,light);
 }
 return a;
}
const patterns={
 ink:["anagram","spell","reorder","magnets","sequence","cloze","write","dictation","letter-wheel"],
 mint:["sort","quick-sort","match","clear-match","memory","flip-cards","binary","pond","diagram","observe"],
 warm:["wheel","boxes","flash","draw-cards","slides","dialogue","math"],
 aqua:["plane","video-quiz","maze","jigsaw"],
 berry:["quiz","quiz-show","balloons","fruit","wager","true-false","moles","hangman"],
 night:["word-search","crossword","mosaic"]
};
function render(type){
 const name=typeof type==="string"?type:type?.id;
 const key=Object.keys(patterns).find(k=>patterns[k].includes(name));
 if(!key)return "";
 const c=themes[key], [ink,mid,light,bg]=c;
 let scene;
 if(["anagram","reorder","sequence","magnets"].includes(name))scene=cards(name,c);
 else if(["quiz","math","quiz-show","wager"].includes(name))scene=quizScene(name,c);
 else if(["word-search","crossword","jigsaw"].includes(name))scene=grid(name,c);
 else if(["match","clear-match","memory","flip-cards","binary"].includes(name))scene=pairs(name,c);
 else if(["plane","balloons","fruit","maze","moles","pond"].includes(name))scene=aviation(name,c);
 else if(["wheel","letter-wheel","boxes","flash","draw-cards","slides","dialogue"].includes(name))scene=classroom(name,c);
 else if(["diagram","mosaic","observe","video-quiz"].includes(name))scene=nature(name,c);
 else if(name==="sort"||name==="quick-sort")scene=frame(122,39,176,110)+r(142,87,57,46,10,light)+r(220,87,58,46,10,"#b2e4d9")+tile(186,51,"A",yellow,ink,46)+path("M189 82q-18 5-19 20m-5-7 5 7 7-3m54-17q18 5 19 20m5-7-5 7-7-3","none",mid,3)+(name==="quick-sort"?circle(284,48,16,yellow)+path("M285 38l-7 11h6l-1 8 8-12h-6Z",ink):t(170,117,"1",ink,18)+t(249,117,"2",ink,18));
 else if(name==="true-false")scene=frame(126,45,168,100)+r(140,66,57,53,12,teal)+check(169,93,ink)+r(222,66,57,53,12,pin)+cross(250,93,ink)+tag(287,133,"◷",yellow);
 else scene=writing(name,c);
 return '<svg class="st-illustration" viewBox="0 0 420 182" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">'+r(0,0,420,182,0,bg)+path("M0 134Q74 76 155 125T420 94V182H0Z",light)+ellipse(222,154,129,12,ink,.10)+circle(66,46,29,light)+circle(356,132,44,mid,"",0).replace('/>',' opacity=".12"/>')+sparkle(76,113,9,mid)+sparkle(338,52,10,mid)+sparkle(363,71,5,white)+scene+'</svg>';
}
window.ChisStudioArt=Object.freeze({render});
})();
