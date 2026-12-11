(() => {
 "use strict";
 const ink="#2e264d", blue="#47a9e8", light="#baeaff", pale="#e6f8ff", skin="#ffc89f", dark="#354572", coral="#e96864", moss="#4b9f77";
 const shapes=(...rows)=>rows;
 const personRun=shapes(["M12 83H34M7 70H24M15 54H26",null,"#a19bc2"],["M47 67 33 82 25 82M49 62 64 70 70 87",null,dark,6],["M53 41 47 66",null,coral,11],["M53 45 65 53 77 46M51 45 40 53 32 47",null,dark,5],["M52 20C65 18 68 34 59 39 46 42 42 28 52 20Z",skin]);
 const personJump=shapes(["M12 90H89M23 66V48M17 54 23 48 29 54M78 66V48M72 54 78 48 84 54",null,"#8781aa"],["M48 59 36 69 39 78M52 59 66 66 63 77",null,dark,6],["M44 55 49 41 57 42 58 57Z",coral],["M47 43 34 35 27 24M55 43 67 35 73 24",null,dark,5],["M50 22C62 19 67 32 57 38 45 43 38 27 50 22Z",skin]);
 const personSwim=shapes(["M8 62Q19 54 30 62T52 62T74 62T96 62V84H8Z",light],["M16 76Q28 69 40 76T64 76T88 76",null,blue],["M58 53Q46 51 37 59H14",null,coral,7],["M39 56 49 36 65 42",null,skin,5],["M60 48Q66 41 76 49Q84 59 73 65Q61 64 60 48Z",skin],["M60 49Q66 41 76 49L80 55H60Z",dark]);
 const hand=shapes(["M31 77 27 63 19 54Q16 49 20 47Q24 45 29 54V30Q29 24 33 24Q37 24 37 29V44L40 25Q41 21 45 23Q49 25 47 31L44 46 49 34Q51 30 54 32Q58 34 55 39L50 53 56 47Q60 45 62 48Q64 50 61 55L51 69Q48 78 41 81Z",skin]);
 const clap=shapes(...hand,["M46 81 49 69 53 56 61 38Q64 33 67 36Q70 37 68 43L62 56 71 45Q74 40 78 43Q80 46 77 50L66 64 73 59Q77 56 80 58Q83 61 80 64L66 75Q61 84 55 86Z","#f6ab87"],["M57 20 61 13M66 25 78 18M71 33 86 30",null,"#b28736",3]);
 const drop=shapes(["M49 12C44 25 25 48 25 64A25 25 0 0 0 75 64C75 49 57 26 49 12Z",blue],["M42 43Q31 57 34 67",null,pale,5],["M46 83Q64 81 69 69",null,"#2283bc",2]);
 const ice=shapes(["M18 35 48 18 79 31 82 64 53 84 20 69Z",light],["M18 35 51 50 79 31M51 50 53 84",null,"#3f91be"],["M26 49Q30 61 29 63M58 34 67 30",null,pale,3]);
 const puddle=shapes(["M13 65Q6 48 36 45Q53 43 60 51Q85 49 92 64Q91 80 64 79Q53 77 41 83Q21 85 15 74Z",blue],["M23 64Q40 58 53 64M36 73Q54 68 71 73",null,pale,3],["M72 12 72 19M59 25 66 27M82 24 87 19",null,"#ac7335",3],["M69 28A8 8 0 1 0 85 29A8 8 0 1 0 69 28Z","#ffd273"]);
 const faucet=shapes(["M18 24H45V46H62Q78 46 78 62V66H61V61H28V81H18Z","#b9c5d4"],["M29 25V16M21 16H40",null,"#687a92",6],["M70 76Q64 82 66 87Q70 91 74 86Q75 82 70 76Z",blue],["M50 54H64",null,"#edf5fc",2]);
 const ball=shapes(["M50 14A36 36 0 1 1 49.9 14Z","#f15a53"],["M50 32 64 43 59 59H41L36 43ZM50 32V14M64 43 83 37M59 59 70 77M41 59 30 77M36 43 17 37",null,"#9b3435",2],["M26 42Q29 27 45 25",null,"#ffb2a1",4]);
 const moon=shapes(["M53 13A38 38 0 1 0 84 71Q61 77 47 58Q33 38 53 13Z","#ffe39a"],["M56 27 61 22 63 28 70 30 64 35 64 42 59 38 53 40 55 34 51 28Z","#f8b951","#ad7836",1.2],["M23 55Q21 38 32 30",null,"#fff5cf",4],["M30 54a1.6 1.6 0 1 0 0 3.2a1.6 1.6 0 1 0 0-3.2M39 54a1.6 1.6 0 1 0 0 3.2a1.6 1.6 0 1 0 0-3.2",ink],["M29 62Q36 69 43 62",null,ink,2]);
 const seed=shapes(["M12 58Q37 47 56 56T91 57V86H12Z","#bc8e66"],["M49 64Q40 52 45 45Q53 39 59 46Q61 53 49 64Z","#f7cf86"],["M51 48V29M51 35Q37 36 32 25Q45 22 51 35M51 31Q54 19 68 19Q66 31 51 31",moss]);
 const rain=shapes(["M21 55Q7 55 11 43Q14 33 29 35Q35 20 51 25Q66 19 73 30Q91 31 91 45Q92 57 75 57Z",pale],["M27 64 22 77M43 66 38 81M61 64 56 77M79 66 74 80",null,blue,4]);
 const wind=shapes(["M8 35H57Q80 34 77 22Q75 14 66 19M12 49H73Q90 49 92 59Q92 69 79 66M6 65H48Q61 66 60 77",null,"#70aabb",4],["M28 74Q37 67 43 78Q34 88 24 82Z",moss],["M74 35Q83 29 92 36Q87 43 77 43Z","#b0ca71"]);
 const map=Object.freeze({"agua":drop,"hielo":ice,"charco":puddle,"llave de agua":faucet,"pelota roja":ball,"luna":moon,"correr":personRun,"saltar":personJump,"nadar":personSwim,"aplaudir":clap,"semilla":seed,"lluvia":rain,"viento":wind});
 const has=key=>Object.hasOwn(map,key);
 function draw(ctx,key,left,top,size){
   if(!has(key))return false;
   ctx.save();ctx.translate(left,top);ctx.scale(size/100,size/100);
   ctx.lineJoin="round";ctx.lineCap="round";
   for(const [d,fill,stroke=ink,width=2.4] of map[key]){
     const p=new Path2D(d);
     if(fill){ctx.fillStyle=fill;ctx.fill(p);}
     if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(p);}
   }
   ctx.restore();return true;
 }
 function svg(key){
   if(!has(key))return "";
   return '<svg aria-hidden="true" viewBox="0 0 100 100" width="1em" height="1em" style="vertical-align:middle">'+map[key].map(([d,fill,stroke=ink,width=2.4])=>'<path d="'+d+'" fill="'+(fill||"none")+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round"/>').join("")+'</svg>';
 }
 window.ChisContextArt=Object.freeze({has,draw,svg});
})();
