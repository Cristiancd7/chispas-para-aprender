/* Private account progress and workshop, never the shared guest profile. */
((root) => {
  "use strict";
  const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);
  const copy = (value) => JSON.parse(JSON.stringify(value));
  const unique = (xs) => [...new Set(Array.isArray(xs) ? xs : [])];
  const obj = (x) => x && typeof x === "object" && !Array.isArray(x) ? x : {};
  const short = (x,n) => typeof x === "string" ? x.slice(0,n) : "";
  const cleanDraft = (x) => ({title:short(x.title,400),topic:short(x.topic,400),
    intro:short(x.intro,8000),questions:(Array.isArray(x.questions)?x.questions:[]).slice(0,30).map(q => ({
      kind:short(q?.kind,32),prompt:short(q?.prompt,2000),hint:short(q?.hint,2000),
      options:(Array.isArray(q?.options)?q.options:[]).slice(0,48).map(o=>short(o,1500)),answer:short(q?.answer,5000)
    }))});
  const legacyId = (draft) => {
    const s = JSON.stringify(draft); let h=2166136261;
    for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);
    return "legacy-"+(h>>>0).toString(36);
  };
  const arcadeChapters={"picture-puzzle":9,"present-rail":6,"verb-express":8,"memoria-del-bosque":6,"reef-routes":4,
    "ritmo-de-luciernagas":6,"detectives-de-palabras":6,"sky-courier":4,"story-steps":6,
    "word-puzzle-expedition":6,"radio-rescue":6};
  function arcadeAwardValue(key) {
    if(typeof key!=="string")return 0;
    if(key==="passport")return 12;
    const [kind,game,c,r,...extra]=key.split(":");
    if(extra.length||!Object.hasOwn(arcadeChapters,game))return 0;
    if(kind==="adventure")return c===undefined?20:0;
    if(!/^[1-9]$/.test(c??"")||Number(c)>arcadeChapters[game])return 0;
    if(kind==="chapter")return r===undefined?7:0;
    return kind==="round"&&/^[1-9]$/.test(r??"")?3:0;
  }
  function project(rows, config) {
    const state = {conflictedSpend:false,coins:0,opened:["v-a"],done:[],arcadeAwards:[],avatar:{owned:[],look:copy(config.initialLook),equipped:{},outfits:[]},drafts:[]};
    const arcadeAwards=new Set();
    const done = new Set(), opened = new Set(state.opened), owned = new Set(), drafts = new Map();
    for(const {event_id:id,payload:p} of rows) {
      if(!p) continue;
      if(p.kind==="draft") {
        if(typeof p.key!=="string" || p.key.length>90 || !p.activity || !Array.isArray(p.activity.questions)) continue;
        const before=drafts.get(p.key);
        if(before && !p.base && p.key.startsWith("legacy-") && equal(before.activity,p.activity)) continue;
        const conflict=before && before.id!==p.base;
        drafts.set(conflict?id:p.key,{id,activity:cleanDraft(p.activity)});
      } else if(p.kind==="progress") {
        for(const key of unique(p.arcadeAwards))if(arcadeAwardValue(key)&&!arcadeAwards.has(key)){
          arcadeAwards.add(key);state.coins+=arcadeAwardValue(key);
        }
        for(const item of unique(p.opened)) if(config.room(item)) opened.add(item);
        for(const item of unique(p.done)) if(!done.has(item)&&config.room(item)) {done.add(item);state.coins+=10;}
        const buy=unique(p.buy).filter(item=>!owned.has(item)&&Number.isSafeInteger(config.price(item))&&config.price(item)>0);
        const cost=buy.reduce((sum,item)=>sum+config.price(item),0);
        if(cost>state.coins){state.conflictedSpend=true;continue;}
        state.coins-=cost;
        for(const item of buy) owned.add(item);
        if(p.look) state.avatar.look=config.cleanLook({...state.avatar.look,...obj(p.look)},owned);
        if(p.equipped) state.avatar.equipped=config.cleanEquipped({...state.avatar.equipped,...obj(p.equipped)},owned);
        for(const i of [0,1,2]) if(p.outfits?.[i]) state.avatar.outfits[i]=config.cleanLook(p.outfits[i],owned);
      }
    }
    state.done=[...done];state.arcadeAwards=[...arcadeAwards];state.opened=[...opened];state.avatar.owned=[...owned];
    state.drafts=[...drafts].map(([id,{id:version,activity}])=>({...activity,_syncId:id,_syncVersion:version}));
    return state;
  }
  function difference(a,b) {
    const add=(x,y)=>unique(x).filter(v=>!unique(y).includes(v));
    const change=(x,y)=>Object.fromEntries(Object.entries(obj(x)).filter(([k,v])=>!equal(v,obj(y)[k])));
    return {kind:"progress",arcadeAwards:add(a.arcadeAwards,b.arcadeAwards).filter(arcadeAwardValue),opened:add(a.opened,b.opened),done:add(a.done,b.done),
      buy:add(a.avatar?.owned,b.avatar?.owned),look:change(a.avatar?.look,b.avatar?.look),
      equipped:change(a.avatar?.equipped,b.avatar?.equipped),outfits:change(a.avatar?.outfits?.slice(0,3)?.reduce((o,v,i)=>(o[i]=v,o),{}),b.avatar?.outfits?.slice(0,3)?.reduce((o,v,i)=>(o[i]=v,o),{}))};
  }
  function create(config) {
    const key=(uid)=>"chispas-account-sync-v1:"+uid;
    const read=(uid)=>{try{const c=JSON.parse(config.storage.getItem(key(uid)));return {remote:Array.isArray(c?.remote)?c.remote:[],pending:Array.isArray(c?.pending)?c.pending:[],seeded:!!c?.seeded};}
      catch{return {remote:[],pending:[],seeded:false};}};
    const eventKey=(uid,id)=>key(uid)+":pending:"+id;
    function pendingDisk(uid){
      const result=[], prefix=eventKey(uid,"");
      try{
        for(let i=0;i<config.storage.length;i++){
          const k=config.storage.key(i);
          if(!k?.startsWith(prefix))continue;
          const e=JSON.parse(config.storage.getItem(k));
          if(e?.event_id&&e.payload)result.push(e);
        }
      }catch{ /* A storage failure does not discard the in-memory queue. */ }
      return result;
    }
    function mergePending(s){
      const seen=new Set(s.data.remote.map(e=>e.event_id));
      const m=new Map();
      for(const e of [...s.data.pending,...pendingDisk(s.uid)]) if(!seen.has(e.event_id))m.set(e.event_id,e);
      s.data.pending=[...m.values()];
    }
    let active=null;
    function cache(s){try{config.storage.setItem(key(s.uid),JSON.stringify(s.data));return true;}catch{return false;}}
    function current(s){return active===s;}
    function view(s){
      const have=new Set(s.data.remote.map(x=>x.event_id));
      return project([...s.data.remote,...s.data.pending.filter(x=>!have.has(x.event_id))],config);
    }
    function apply(s){if(current(s)){s.last=view(s);config.apply(copy(s.last));}}
    function schedule(s,ms=250){
      if(!current(s))return;
      clearTimeout(s.timer);
      s.timer=setTimeout(()=>void refresh(),ms);
    }
    function add(s,p,id=config.uuid()){
      if(new TextEncoder().encode(JSON.stringify(p)).length>115000)return false;
      s.data.pending.push({event_id:id,payload:p});
      let local=false;
      try {config.storage.setItem(eventKey(s.uid,id),JSON.stringify({event_id:id,payload:p}));local=true;}catch{}
      if(cache(s))local=true;
      schedule(s);
      config.status(local?"Guardado aquí. Sincronizando con tu cuenta…":"Pendiente: este navegador no pudo guardar una copia local.");
      return true;
    }
    async function refresh(){
      const s=active;
      if(!s||s.busy)return;
      s.busy=true;
      try{
        mergePending(s);
        const pending=s.data.pending.slice(0,50);
        if(pending.length){
          const rows=pending.map(({event_id,payload})=>({user_id:s.uid,event_id,payload}));
          const {error}=await s.client.from("chispas_sync_events").upsert(rows,{onConflict:"user_id,event_id",ignoreDuplicates:true});
          if(error)throw error;
        }
        if(!current(s))return;
        let all=[];
        for(let start=0;;start+=400){
          const {data,error}=await s.client.from("chispas_sync_events").select("seq,event_id,payload").eq("user_id",s.uid).order("seq",{ascending:true}).range(start,start+399);
          if(error)throw error;
          if(!current(s))return;
          all.push(...data);
          if(data.length<400)break;
        }
        const seen=new Set(all.map(x=>x.event_id));
        s.data.remote=all;
        s.data.pending=s.data.pending.filter(x=>!seen.has(x.event_id));
        for(const e of pendingDisk(s.uid)) if(seen.has(e.event_id))try{config.storage.removeItem(eventKey(s.uid,e.event_id));}catch{}
        s.delay=1000;
        cache(s);
        apply(s);
        config.status(s.data.pending.length?"Sincronizando con tu cuenta…":s.last.conflictedSpend?"Sincronizado. No se aplicó un canje porque no alcanzaban las monedas.":"Sincronizado con tu cuenta.");
        if(!s.data.pending.length)schedule(s,45000);
        if(s.data.pending.length)schedule(s,400);
      }catch{
        if(current(s)){
          config.status(s.data.pending.length?"Sin conexión de sincronización. Tus cambios quedan en este equipo si hay espacio.":"No se pudo sincronizar. Puedes seguir usando este equipo.");
          s.delay=Math.min(60000,s.delay*2);
          schedule(s,s.delay);
        }
      }finally{s.busy=false;}
    }
    function start(uid,client,legacy) {
      stop(); if(!uid||!client)return;
      const s=active={uid,client,data:read(uid),timer:null,busy:false,delay:1000,last:null};
      if(!s.data.seeded){
        for(const a of legacy){
          const draft=cleanDraft(a);
          if(draft.questions.length)add(s,{kind:"draft",key:legacyId(draft),base:null,activity:draft});
        }
        s.data.seeded=true;
        cache(s);
      }
      mergePending(s);
      apply(s); config.status("Buscando tus cambios guardados…"); schedule(s,0);
    }
    function stop(){if(active)clearTimeout(active.timer);active=null;}
    function saveProgress(next){
      const s=active;if(!s)return false;
      const event=difference(next,s.last);
      if(Object.keys(event).some(k=>k!=="kind"&&Object.keys(event[k]).length))add(s,event);
      s.last=view(s);
      return true;
    }
    function wallet(){
      const s=active;
      if(!s)return null;
      mergePending(s);
      const data=view(s);
      return {coins:data.coins,arcadeAwards:data.arcadeAwards};
    }
    function creditArcade(keys){
      const s=active;if(!s)return null;
      const before=wallet();
      const fresh=unique(keys).filter(key=>arcadeAwardValue(key)&&!before.arcadeAwards.includes(key));
      if(fresh.length&&add(s,{kind:"progress",arcadeAwards:fresh}))apply(s);
      return wallet();
    }
    function saveDraft(activity,key,base){
      const s=active;if(!s)return null;
      const id=config.uuid(), useKey=key||id;
      const draft=cleanDraft(activity);
      if(!equal(activity,draft)) {
        // Do not silently publish truncated or altered user work.
        return {error:"El taller es demasiado grande para sincronizarlo. Descárgalo como TXT."};
      }
      if(!add(s,{kind:"draft",key:useKey,base:base||null,activity:draft},id))return {error:"El taller es demasiado grande para sincronizarlo. Descárgalo como TXT."};
      s.last=view(s);
      return {id,key:s.last.drafts.some(d=>d._syncId===id)?id:useKey,drafts:copy(s.last.drafts)};
    }
    function importGuest(guest){
      const s=active;if(!s)return false;
      const baseline=view(s), candidate=copy(baseline);
      candidate.opened=[...baseline.opened,...unique(guest.opened)];
      candidate.done=[...baseline.done,...unique(guest.done)];
      candidate.arcadeAwards=[...baseline.arcadeAwards,...unique(guest.arcadeAwards)].filter(arcadeAwardValue);
      candidate.avatar={...baseline.avatar,owned:[...baseline.avatar.owned,...unique(guest.avatar?.owned)]};
      if(guest.avatar?.look)candidate.avatar.look=guest.avatar.look;
      if(guest.avatar?.equipped)candidate.avatar.equipped=guest.avatar.equipped;
      for(const i of [0,1,2]) if(guest.avatar?.outfits?.[i]&&!candidate.avatar.outfits[i])candidate.avatar.outfits[i]=guest.avatar.outfits[i];
      saveProgress(candidate);
      apply(s);
      return true;
    }
    return {start,stop,refresh,saveProgress,saveDraft,importGuest,wallet,creditArcade,isActive:()=>!!active};
  }
  root.ChispasSync={create,project,difference,arcadeAwardValue};
})(globalThis);
