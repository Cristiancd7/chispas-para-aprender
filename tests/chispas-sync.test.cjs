const assert=require("node:assert/strict");
const {test}=require("node:test");
require("../chispas-sync.js");
const {project,create}=globalThis.ChispasSync;
const config={initialLook:{hair:"rizos"},price:id=>({"top:brillo":6,"pet:gato":6}[id]),room:id=>["v-a","v-e","v-i"].includes(id),
  cleanLook:x=>x,cleanEquipped:x=>x};
const event=(id,payload)=>({event_id:id,payload});
const prog=(id,fields)=>event(id,{kind:"progress",...fields});
const sample={title:"Taller",topic:"Animales",intro:"",questions:[{kind:"choice",prompt:"¿Cuál maúlla?",hint:"",options:["Gato","Perro"],answer:"Gato"}]};
const draft=(id,key,base,title)=>event(id,{kind:"draft",key,base,activity:{...sample,title}});
test("same task is rewarded once across devices; same item is never charged twice",()=>{
  const p=project([prog("a",{done:["v-a"],buy:["top:brillo"]}),prog("b",{done:["v-a","v-e"],buy:["top:brillo"]})],config);
  assert.deepEqual(p.done,["v-a","v-e"]);assert.equal(p.coins,14);assert.deepEqual(p.avatar.owned,["top:brillo"]);
});
test("different simultaneous purchases cannot create negative coins",()=>{
  const p=project([prog("a",{done:["v-a"],buy:["top:brillo"]}),prog("b",{buy:["pet:gato"]})],config);
  assert.equal(p.coins,4);assert.deepEqual(p.avatar.owned,["top:brillo"]);assert.equal(p.conflictedSpend,true);
});
test("parallel edits of one teacher draft retain both versions; unrelated draft kept",()=>{
  const p=project([draft("1","t",null,"Inicio"),draft("2","t","1","Cambio A"),draft("3","t","1","Cambio B"),draft("4","otro",null,"Otro")],config);
  assert.deepEqual(p.drafts.map(x=>[x._syncId,x.title]),[["t","Cambio A"],["3","Cambio B"],["otro","Otro"]]);
});
function storage(){
  const map=new Map();
  return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k),key:i=>[...map.keys()][i]??null,get length(){return map.size;}};
}
function server(){
  const rows=[];
  return {from(table){
    assert.equal(table,"chispas_sync_events");
    return {
      upsert: async incoming=>{ for(const r of incoming) if(!rows.some(t=>t.event_id===r.event_id&&t.user_id===r.user_id))rows.push({...r,seq:rows.length+1});return {}; },
      select: ()=>({eq:(_,uid)=>({order:()=>({range: async (a,b)=>({data:rows.filter(r=>r.user_id===uid).slice(a,b+1)})})})})
    };
  }};
}
let uuid=0;
const setup=(store=storage())=>{
  const data={};
  const sync=create({...config,storage:store,uuid:()=>"id-"+(++uuid),apply:s=>data.value=s,status:s=>data.status=s});
  return {sync,data};
};
test("refresh restores progress and drafts on a second device, while another account stays empty",async()=>{
  const a=setup(),b=setup(),remote=server();
  try{
    a.sync.start("alice",remote,[]);
    a.sync.saveProgress({...a.data.value,done:["v-a"]});
    a.sync.saveDraft(sample);
    await a.sync.refresh();
    b.sync.start("alice",remote,[]); await b.sync.refresh();
    assert.deepEqual(b.data.value.done,["v-a"]);assert.equal(b.data.value.coins,10);
    assert.equal(b.data.value.drafts[0].title,"Taller");
    b.sync.start("bob",remote,[]);await b.sync.refresh();
    assert.equal(b.data.value.coins,0);assert.deepEqual(b.data.value.drafts,[]);
  }finally{a.sync.stop();b.sync.stop();}
});
test("offline queued change persists on reload and is sent once when connection returns",async()=>{
  const local=storage(),a=setup(local), remote=server();
  try{
    a.sync.start("alice",{from:()=>{throw Error("offline");}},[]);
    a.sync.saveProgress({...a.data.value,done:["v-i"]});
    await a.sync.refresh();
    assert.match(a.data.status,/Sin conexión/);
    a.sync.stop();
    a.sync.start("alice",remote,[]);await a.sync.refresh();await a.sync.refresh();
    assert.equal(a.data.value.coins,10);assert.deepEqual(a.data.value.done,["v-i"]);
  }finally{a.sync.stop();}
});
test("Arcade rewards credit the same wallet once and valid avatar purchases deduct from it",()=>{
  const a=prog("a",{done:["v-a"],arcadeAwards:["round:picture-puzzle:1:1","chapter:picture-puzzle:1","made-up","round:fake:1:1"]});
  const b=prog("b",{arcadeAwards:["chapter:picture-puzzle:1","round:picture-puzzle:1:1"],buy:["top:brillo"]});
  const p=project([a,b],config);
  assert.equal(p.coins,14);
  assert.deepEqual(p.arcadeAwards,["round:picture-puzzle:1:1","chapter:picture-puzzle:1"]);
  assert.deepEqual(p.avatar.owned,["top:brillo"]);
});
test("Arcade credit reaches the account wallet on another device, not another account",async()=>{
  const a=setup(),b=setup(),remote=server();
  try{
    a.sync.start("alice",remote,[]);
    assert.equal(a.sync.creditArcade(["round:picture-puzzle:1:1","chapter:picture-puzzle:1"]).coins,10);
    await a.sync.refresh();
    b.sync.start("alice",remote,[]);await b.sync.refresh();
    assert.equal(b.sync.wallet().coins,10);
    assert.equal(b.sync.creditArcade(["round:picture-puzzle:1:1"]).coins,10);
    b.sync.start("bob",remote,[]);await b.sync.refresh();
    assert.equal(b.sync.wallet().coins,0);
  }finally{a.sync.stop();b.sync.stop();}
});
test("explicit guest import keeps old arcade rewards and a second import cannot duplicate them",async()=>{
  const a=setup(),remote=server();
  try{
    a.sync.start("alice",remote,[]);
    const data={done:["v-a"],arcadeAwards:["round:reef-routes:1:1"]};
    a.sync.importGuest(data);a.sync.importGuest(data);
    await a.sync.refresh();
    assert.equal(a.sync.wallet().coins,13);
    assert.deepEqual(a.sync.wallet().arcadeAwards,["round:reef-routes:1:1"]);
  }finally{a.sync.stop();}
});
