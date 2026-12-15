const assert=require('node:assert/strict');
const {test}=require('node:test');
const {setup,levels,bank}=require('../assets/past-simple-spotlight.js');
const midpoint=()=>.32;
test('twenty bilingual questions, four distinct options, valid correct option',()=>{
 assert.equal(bank.flat().length,20);
 for(const item of bank.flat()){
  assert.equal(new Set(item.options).size,4);
  assert.ok(item.options[item.answer]);
  assert.ok(item.en&&item.es&&item.hint&&item.hintEs&&item.explain&&item.explainEs);
 }
});
test('each lifeline can be used once and the correct option always remains',()=>{
 const session=setup(midpoint);
 assert.equal(session.use('fifty'),true);
 assert.equal(session.use('fifty'),false);
 assert.equal(session.view().hidden.length,2);
 assert.ok(!session.view().hidden.includes(session.view().q.answer));
 assert.equal(session.use('clue'),true);
 assert.equal(session.use('clue'),false);
 assert.equal(session.choose(session.view().hidden[0]),false);
 assert.equal(session.choose(session.view().q.answer),true);
 assert.equal(session.choose(session.view().q.answer),false);
 session.advance();assert.equal(session.view().showClue,false);
});
test('a miss keeps the last checkpoint, not the highest unlocked point',()=>{
 const session=setup(midpoint);
 for(let i=0;i<4;i++){session.choose(session.view().q.answer);session.advance();}
 session.choose((session.view().q.answer+1)%4);
 assert.equal(session.view().check,3);
 assert.equal(levels[session.view().check-1],350);
 session.advance();assert.equal(session.view().ended,true);
 assert.equal(session.choose(0),false);
});
test('winning requires ten different questions and earns the top rung',()=>{
 const session=setup(midpoint),seen=new Set();
 for(let i=0;i<10;i++){seen.add(session.view().q.en);session.choose(session.view().q.answer);session.advance();}
 assert.equal(seen.size,10);assert.equal(session.view().correct,10);assert.equal(session.view().ended,true);assert.equal(levels.at(-1),5000);
});
