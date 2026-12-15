const assert=require("node:assert/strict");
const {test}=require("node:test");
require("../arcade/arcade-rewards.js");
const {create}=globalThis.ChisArcadeRewards;
function memory(){
  const data=new Map();
  return {get length(){return data.size},key:i=>[...data.keys()][i],getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
}
test("first clear pays once, even after reload or concurrent finishes",async()=>{
 const disk=memory(),a=create(disk),b=create(disk);
 const result=await Promise.all([a.winRound("picture-puzzle",1,1,true),b.winRound("picture-puzzle",1,1,true)]);
 assert.equal(result.reduce((sum,r)=>sum+r.amount,0),10);
 assert.equal((await create(disk).winRound("picture-puzzle",1,1,true)).amount,0);
 assert.equal(a.summary().total,10);
});
test("passport requires three distinct worlds and is paid once",async()=>{
 const a=create(memory());
 await a.winRound("picture-puzzle",1,1,true);
 await a.winRound("picture-puzzle",2,1,true);
 const b=await a.winRound("reef-routes",1,3,true);
 assert.equal(b.explored,2);
 const c=await a.winRound("story-steps",1,2,true);
 assert.equal(c.amount,22);assert.equal(c.passport,true);
 assert.equal((await a.winRound("sky-courier",1,3,true)).amount,10);
});
test("completion bonus, invalid game and invalid chapter handling",async()=>{
 const a=create(memory());
 assert.equal((await a.winRound("reef-routes",4,3,true,true)).amount,30);
 assert.equal((await a.winRound("not-a-game",1,1,true,true)).amount,0);
 assert.equal((await a.winRound("reef-routes",9,3,true,true)).amount,0);
});
