/* Voces de Chispas con ElevenLabs. Uso, desde la carpeta del proyecto:
     node herramientas/voces/generar.mjs cuenta                 créditos disponibles y costo de lo que falta
     node herramientas/voces/generar.mjs disponibles            voces incluidas en tu cuenta (las que admite el plan gratis)
     node herramientas/voces/generar.mjs buscar es colombian    voces de la biblioteca, solo con plan de pago
     node herramientas/voces/generar.mjs muestra ID [ID…]       cuatro frases de prueba por voz, en muestras-voz/
     node herramientas/voces/generar.mjs generar [--limite N]   graba lo que falta, hasta N créditos
   La clave ELEVENLABS_API_KEY se lee del entorno o de .env. Nunca se guarda en el proyecto ni se muestra. */
import fs from "node:fs";
import path from "node:path";
import {execFileSync,execFile} from "node:child_process";
import {promisify} from "node:util";
import {fileURLToPath} from "node:url";
import {clipId} from "./clave.mjs";

const aqui=path.dirname(fileURLToPath(import.meta.url)),raiz=path.join(aqui,"../..");
const leer=(f,d)=>fs.existsSync(f)?JSON.parse(fs.readFileSync(f,"utf8")):d;
const F={textos:path.join(aqui,"textos.json"),voces:path.join(aqui,"voces.json"),registro:path.join(aqui,"registro.json"),motor:path.join(raiz,"assets/chispas-voice-v4.js"),clips:path.join(raiz,"assets/voice/clips")};
const [orden="cuenta",...args]=process.argv.slice(2);
const prueba=process.env.CHISPAS_VOZ_PRUEBA; /* Puerto de un servidor simulado en este equipo, para pruebas sin gastar créditos. */
const API=prueba?`http://127.0.0.1:${Number(prueba)}`:"https://api.elevenlabs.io";
const ORDEN=["chispita","inicio","actividades","entorno","grabados","arcade"];
const salir=m=>{console.error(m);process.exit(1);};

function clave(){
  if(prueba)return "simulada";
  /* .env está fuera de Git. Lo crea «npx -y @elevenlabs/cli@latest onboard init». */
  if(!process.env.ELEVENLABS_API_KEY&&fs.existsSync(path.join(raiz,".env")))process.loadEnvFile(path.join(raiz,".env"));
  let k=process.env.ELEVENLABS_API_KEY;
  if(!k&&process.platform==="win32")try{k=execFileSync("powershell",["-NoProfile","-Command","[Environment]::GetEnvironmentVariable('ELEVENLABS_API_KEY','User')"],{encoding:"utf8"}).trim();}catch{}
  return k||salir("Falta la clave ELEVENLABS_API_KEY. Mira herramientas/voces/README.md.");
}
const KEY=clave();
async function api(ruta,opciones={}){
  for(let intento=0;;intento++){
    let r;
    try{r=await fetch(API+ruta,{...opciones,headers:{"xi-api-key":KEY,"Content-Type":"application/json"},signal:AbortSignal.timeout(60000)});}
    catch(e){if(intento<4){await new Promise(f=>setTimeout(f,1500*2**intento));continue;}throw e;}
    if(r.ok)return r;
    const cuerpo=(await r.text()).slice(0,300);
    if((r.status===429||r.status>=500)&&!/quota/i.test(cuerpo)&&intento<5){await new Promise(f=>setTimeout(f,1500*2**intento));continue;}
    const e=Error(`ElevenLabs respondió ${r.status}: ${cuerpo}`);e.fatal=[401,402,403,404,422].includes(r.status)||/quota/i.test(cuerpo);throw e;
  }
}
const voces=leer(F.voces,{}),textos=leer(F.textos,{}),registro=leer(F.registro,{});
/* Las sílabas y palabras sueltas necesitan punto final para no sonar cortadas. */
function guion(t){
  if(t.pronunciar)return t.pronunciar;
  let s=t.texto.replace(/_+/g,t.idioma==="es"?"…":"blank").replace(/→/g,",");
  return /[.!?…,:;»”"]$/.test(s)?s:s+".";
}
const perfil=(k,t)=>voces[t.voz==="chispita"?"chispita":"narradora"]?.[k.slice(0,2)];
const huella=(k,t)=>[voces.modelo,perfil(k,t),t.idioma,guion(t)].join("|");
/* Primero Chispita, luego lo que hoy lee la voz del navegador y al final lo que ya tiene alguna grabación. */
const prioridad=([k,t])=>ORDEN.indexOf(t.de)+(["chispita","inicio"].includes(t.de)||!fs.existsSync(path.join(F.clips,clipId(k)+".mp3"))?0:10);
/* Flash cobra medio crédito por carácter; los demás modelos, uno. */
const porLetra=/flash|turbo|conversational/.test(voces.modelo||"")?.5:1;
const faltan=()=>Object.entries(textos).filter(([k,t])=>registro[clipId(k)]!==huella(k,t)||!fs.existsSync(path.join(F.clips,clipId(k)+".mp3"))).sort((a,b)=>prioridad(a)-prioridad(b));
const creditos=l=>Math.ceil(l.reduce((n,[,t])=>n+guion(t).length,0)*porLetra);
const ajustes=()=>voces.ajustes||{stability:.5,similarity_boost:.75};
/* Mismo volumen en todos los clips y sin silencio al empezar. Sin ffmpeg instalado, el clip queda como llega. */
const correr=promisify(execFile);
async function nivelar(f){
  try{
    const {stderr}=await correr("ffmpeg",["-i",f,"-af","volumedetect","-f","null","-"]);
    const media=+/mean_volume: (-?[\d.]+)/.exec(stderr)?.[1],pico=+/max_volume: (-?[\d.]+)/.exec(stderr)?.[1];
    if(!Number.isFinite(media)||!Number.isFinite(pico))return;
    const gana=Math.min(-19-media,-1-pico).toFixed(1);
    await correr("ffmpeg",["-v","error","-y","-i",f,"-af",`silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.04,volume=${gana}dB`,"-ac","1","-ar","44100","-b:a","64k","-f","mp3",f+".n"]);
    if(fs.statSync(f+".n").size>400)fs.renameSync(f+".n",f);
  }catch(e){if(e.code!=="ENOENT")console.error("Sin nivelar:",path.basename(f));fs.rmSync(f+".n",{force:true});}
}
async function grabar(voz,texto,idioma){
  const body={text:texto,model_id:voces.modelo,voice_settings:ajustes()};
  if(["es","en"].includes(idioma)&&!/multilingual_v2/.test(voces.modelo))body.language_code=idioma;
  const r=await api(`/v1/text-to-speech/${encodeURIComponent(voz)}?output_format=mp3_44100_64`,{method:"POST",body:JSON.stringify(body)});
  const b=Buffer.from(await r.arrayBuffer());
  if(b.length<400||!(b.subarray(0,3).toString()==="ID3"||b[0]===0xff))throw Error("La respuesta no es un MP3");
  return b;
}
function indice(){ /* Actualiza la lista de clips que conoce el motor. */
  const ids=fs.readdirSync(F.clips).filter(f=>f.endsWith(".mp3")).map(f=>f.slice(0,-4)).sort();
  let s=fs.readFileSync(F.motor,"utf8");const patron=/\/\*clips\*\/"[^"]*"\/\*fin\*\//;
  if(!patron.test(s))salir("No encontré la lista de clips en el motor.");
  s=s.replace(patron,`/*clips*/"${ids.join(" ")}"/*fin*/`).replace(/\/\*version\*\/"[^"]*"/,`/*version*/"${Date.now().toString(36)}"`);
  fs.writeFileSync(F.motor,s);return ids.length;
}

if(orden==="cuenta"){
  const f=faltan();console.log(`Faltan ${f.length} de ${Object.keys(textos).length} textos: ${creditos(f)} créditos.`);
  const s=await (await api("/v1/user/subscription")).json();
  console.log(`Plan ${s.tier}. Disponibles: ${s.character_limit-s.character_count} créditos.`);
}else if(orden==="disponibles"){
  const r=await (await api("/v1/voices")).json();
  for(const v of (r.voices||[]).filter(v=>args.includes("--todas")||v.labels?.gender!=="male"))console.log([v.voice_id,v.name,v.category,v.labels?.accent,v.labels?.age,v.labels?.descriptive||v.labels?.description,v.labels?.use_case].filter(Boolean).join(" · "));
}else if(orden==="buscar"){
  const q=new URLSearchParams({page_size:"100",language:args[0]||"es",gender:"female"});if(args[1]&&!args[1].startsWith("--"))q.set("accent",args[1]);
  const r=await (await api("/v1/shared-voices?"+q)).json();
  for(const v of r.voices||[])console.log([v.voice_id,v.name,v.accent,v.age,v.use_case,v.free_users_allowed?"gratis":"de pago",v.preview_url].join(" · "));
}else if(orden==="muestra"){
  if(!args.length)salir("Escribe al menos un ID de voz.");
  const dir=path.join(raiz,"../muestras-voz");fs.mkdirSync(dir,{recursive:true});
  const frases=[["es","¡Hola! Soy Chispita. ¿Jugamos con las letras?"],["es","Ordena los pasos para lavarte las manos."],["es","ma. me. mi. mo. mu."],["en","I see a cat. Can you find it?"]];
  for(const id of args)for(const [i,[l,t]] of frases.entries()){fs.writeFileSync(path.join(dir,`${id}-${i+1}-${l}.mp3`),await grabar(id,t,l));console.log(id,l,t);}
}else if(orden==="generar"){
  for(const p of ["narradora","chispita"])for(const l of ["es","en"])if(!voces[p]?.[l])salir(`Falta elegir la voz ${p}.${l} en voces.json.`);
  const i=args.indexOf("--limite");let queda=i<0?Infinity:Number(args[i+1]);if(!(queda>0))salir("--limite necesita un número.");
  const cola=[];for(const x of faltan()){const n=creditos([x]);if(n>queda)break;queda-=n;cola.push(x);}
  fs.mkdirSync(F.clips,{recursive:true});console.log(`Voy a grabar ${cola.length} textos (${creditos(cola)} créditos).`);
  const guardar=()=>{fs.writeFileSync(F.registro+".tmp",JSON.stringify(registro,null,0));fs.renameSync(F.registro+".tmp",F.registro);};
  let hechos=0,parar=null;const fallos=[];
  await Promise.all(Array.from({length:2},async()=>{
    while(cola.length&&!parar){
      const [k,t]=cola.shift(),id=clipId(k);
      try{
        const mp3=await grabar(perfil(k,t),guion(t),t.idioma),f=path.join(F.clips,id+".mp3");
        fs.writeFileSync(f+".tmp",mp3);await nivelar(f+".tmp");fs.renameSync(f+".tmp",f);registro[id]=huella(k,t);
        if(++hechos%25===0){guardar();console.log(`${hechos} listos`);}
      }catch(e){fallos.push(k);if(e.fatal)parar=e;else console.error(k,e.message);}
    }
  }));
  guardar();console.log(`Grabados ${hechos}. Fallos: ${fallos.length}. Clips en la página: ${indice()}.`);
  if(parar)salir("Me detuve: "+parar.message+"\nLo grabado está guardado; al repetir la orden sigue desde ahí.");
}else if(orden==="indice")console.log(indice(),"clips");
else salir("No conozco esa orden.");
