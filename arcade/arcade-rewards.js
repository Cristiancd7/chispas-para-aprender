/* Arcade award keys are merged into the shared Chispas wallet. */
((root) => {
  "use strict";
  const prefix="chispas-arcade-quest-v1:";
  const chapters=Object.freeze({
    "picture-puzzle":9,"present-rail":6,"verb-express":8,"memoria-del-bosque":6,"reef-routes":4,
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
  function create(storage,namespace=prefix) {
    const found=new Set();
    function read() {
      try {
        for(let i=0;i<storage.length;i++){
          const raw=storage.key(i);
          if(raw?.startsWith(namespace)&&storage.getItem(raw)==="1") {
            const key=raw.slice(namespace.length);
            if(value(key)) found.add(key);
          }
        }
      } catch {}
    }
    function seed(keys) {
      for(const key of keys??[])if(value(key))found.add(key);
    }
    function allKeys(){read();return [...found];}
    function summary(game) {
      read();
      const explored=new Set([...found].filter(k=>k.startsWith("chapter:")).map(k=>k.split(":")[1]));
      const keys=[...found];
      const gameTotal=Object.hasOwn(chapters,game)?keys.filter(k=>k.split(":")[1]===game).reduce((sum,k)=>sum+value(k),0):0;
      return {total:keys.reduce((sum,k)=>sum+value(k),0),gameTotal,explored:explored.size,passport:found.has("passport")};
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
          try{storage.setItem(namespace+key,"1");}catch{}
          found.add(key);
          earned.push({kind:key.split(":")[0],amount,key});
        }
        if(!value(keys[0]))return {earned,amount:0,...summary()};
        keys.forEach(credit);
        if(summary().explored>=3)credit("passport");
        return {earned,amount:earned.reduce((n,e)=>n+e.amount,0),...summary()};
      };
      const locks=root.navigator?.locks;
      if (locks?.request) {
        try{return await locks.request(namespace+"lock",apply);}catch{}
      }
      return apply();
    }
    return Object.freeze({summary,winRound,seed,allKeys});
  }
  let storage;
  try{storage=root.localStorage;}catch{}
  const guest=create(storage);
  const ledgers=new Map();
  function accountLedger(scope){
    if(!ledgers.has(scope))ledgers.set(scope,create(storage, "chispas-arcade-account-v2:"+scope+":"));
    return ledgers.get(scope);
  }
  function ledgerFor(wallet){
    if(wallet?.mode!=="account"){guest.seed(wallet?.arcadeAwards);return guest;}
    const ledger=accountLedger(wallet.scope);
    ledger.seed(wallet.arcadeAwards);
    return ledger;
  }
  function summary(game) {
    const wallet=root.ChisWalletClient?.immediate();
    if(wallet?.mode==="pending")return {total:null,gameTotal:0,explored:0,passport:false};
    const data=ledgerFor(wallet).summary(game);
    return {...data,total:wallet?.coins??data.total,mode:wallet?.mode??"guest"};
  }
  async function award(game,c,r,chapterDone,adventureDone){
    const wallet=await root.ChisWalletClient?.ready()??{mode:"guest"};
    if(wallet.mode==="pending")return {pending:true,amount:0,earned:[]};
    const receipt=await ledgerFor(wallet).winRound(game,c,r,chapterDone,adventureDone);
    if(wallet.mode==="account"){
      const issued=ledgerFor(wallet).allKeys();
      const missing=issued.filter(k=>!wallet.arcadeAwards.includes(k));
      if(missing.length)await root.ChisWalletClient.credit(wallet.scope,missing);
    }
    return receipt;
  }
  function flush(){
    const wallet=root.ChisWalletClient?.immediate();
    if(wallet?.mode!=="account")return;
    const keys=ledgerFor(wallet).allKeys().filter(k=>!wallet.arcadeAwards.includes(k));
    if(keys.length)void root.ChisWalletClient.credit(wallet.scope,keys);
  }
  if(root.document){root.addEventListener("online",flush);root.document.addEventListener("chis-wallet-update",flush);}
  root.ChisArcadeRewards=Object.freeze({create,prizes,rewardValue:value,guestKeys:guest.allKeys,summary,winRound:award});
})(globalThis);
