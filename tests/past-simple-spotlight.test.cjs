const assert=require('node:assert/strict');
const {test}=require('node:test');
const {themes,deck,worked}=require('../assets/past-simple-spotlight.js');
const midpoint=()=>.32;
const questions=themes.flatMap(t=>t.sets.flat().map(q=>({...q,theme:t.id})));
test('three themes with their full question banks',()=>{
 assert.deepEqual(themes.map(t=>[t.id,t.sets.length,t.sets.flat().length]),[['past-simple-spotlight',10,20],['fall-food-drinks',14,14],['object-pronouns',18,18]]);
});
test('every question is bilingual, with four distinct options and a valid answer',()=>{
 for(const q of questions){
  const where=q.theme+': '+q.en;
  assert.equal(q.options.length,4,where);
  assert.equal(new Set(q.options).size,4,where);
  assert.ok(q.options[q.answer],where);
  assert.ok(q.en&&q.es&&q.explainEs,where);
 }
});
test('a round asks every set once and shuffles options without losing any',()=>{
 for(const t of themes){
  const round=deck(t,midpoint);
  assert.equal(round.length,t.sets.length);
  assert.equal(new Set(round.map(q=>q.en+' '+q.options[q.answer])).size,t.sets.length); // Comidas repite la frase y cambia el dibujo.
  for(const q of round){
   assert.deepEqual([...q.order].sort(),[0,1,2,3]);
   assert.ok(q.order.includes(q.answer));
  }
 }
});
test('past simple keeps its difficulty order between rounds',()=>{
 const [past]=themes;
 for(const random of [()=>0,midpoint,()=>.99])deck(past,random).forEach((q,i)=>assert.ok(past.sets[i].some(s=>s.en===q.en)));
});
test('the worked answer fills every blank',()=>{
 for(const q of questions){const text=worked(q);assert.ok(text&&!text.includes('_'),q.en+' -> '+text);}
 assert.equal(worked(themes[0].sets[0][0]),'Yesterday, I played football after school.');
});
