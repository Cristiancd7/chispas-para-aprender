/* Arcade-only Chispitas. No account, timers, streak penalties, or personal data. */
((root) => {
  "use strict";
  const prefix="chispas-arcade-quest-v1:";
  const chapters=Object.freeze({
    "picture-puzzle":9,"verb-express":8,"memoria-del-bosque":6,"reef-routes":4,
    "ritmo-de-luciernagas":6,"detectives-de-palabras":6,"sky-courier":4,
    "story-steps":6,"word-puzzle-expedition":6,"radio-rescue":6
  });
  const prizes=Object.freeze({round:3,chapter:7,adventure:20,passport:12});
  function value(key) {
    if(key==="passport")return prizes.passport;
    const [category,game,c,r,...rest]=key.split(":");
    if(!Object.hasOwn(chapters,game)||rest.length)return 0;
    if(category==="adventure")return c===undefined?prizes.adventure:0;
    if(!/^[1-9]$/.test(c??"")||Number(c)>chapters[game])return 0;
    if(category==="chapter")return r===undefined?prizes.chapter:0;
    if(category==="round")return /^[1-9]$/.test(r??"")?prizes.round:0;
    return 0;
  }
  function create(storage) {
    const found=new Set();
    function read() {
      try {
        for(let i=0;i<storage.length;i++){
          const raw=storage.key(i);
          if(raw?.startsWith(prefix)&&storage.getItem(raw)==="1") {
            const key=raw.slice(prefix.length);
            if(value(key)) found.add(key);
          }
        }
      } catch {}
    }
    function summary() {
      read();
      const explored=new Set([...found].filter(k=>k.startsWith("chapter:")).map(k=>k.split(":")[1]));
      return {total:[...found].reduce((sum,k)=>sum+value(k),0),explored:explored.size,passport:found.has("passport")};
    }
    async function winRound(game,c,r,chapterDone=false,adventureDone=false) {
      const keys=["round:"+game+":"+c+":"+r];
      if(chapterDone)keys.push("chapter:"+game+":"+c);
      if(chapterDone&&adventureDone)keys.push("adventure:"+game);
      const apply=()=>{
        read();
        const earned=[];
        function credit(key) {
          const amount=value(key);
          if(!amount||found.has(key))return;
          try{storage.setItem(prefix+key,"1");}catch{}
          found.add(key);
          earned.push({kind:key.split(":")[0],amount});
        }
        if(!value(keys[0]))return {earned,amount:0,...summary()};
        keys.forEach(credit);
        if(summary().explored>=3)credit("passport");
        return {earned,amount:earned.reduce((n,e)=>n+e.amount,0),...summary()};
      };
      const locks=root.navigator?.locks;
      if (locks?.request) {
        try{return await locks.request(prefix+"lock",apply);}catch{}
      }
      return apply();
    }
    return Object.freeze({summary,winRound});
  }
  let storage;
  try{storage=root.localStorage;}catch{}
  const ledger=create(storage);
  root.ChisArcadeRewards=Object.freeze({create,prizes,summary:ledger.summary,winRound:ledger.winRound});
})(globalThis);
