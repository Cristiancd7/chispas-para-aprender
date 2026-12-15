/* Loaded only on Chispas home. Bridges the real profile wallet to the same-origin Arcade. */
(() => {
  "use strict";
  if(typeof account==="undefined"||typeof progress==="undefined"||!window.ChispasSync?.arcadeAwardValue)return;
  const awardValue=window.ChispasSync.arcadeAwardValue;
  const prizePrefix="chispas-arcade-quest-v1:";
  const authKey="sb-"+new URL(accountConfig.url).hostname.split(".")[0]+"-auth-token";
  const read=localObject;
  function browserAwards(prefix=prizePrefix){
    const keys=[];
    try{for(let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i);
      if(k?.startsWith(prefix)&&localStorage.getItem(k)==="1"&&awardValue(k.slice(prefix.length)))keys.push(k.slice(prefix.length));
    }}catch{}
    return keys;
  }
  function guestWallet(profile){
    const value=profile||{};
    const prior=[...new Set((Array.isArray(value.arcadeAwards)?value.arcadeAwards:[]).filter(awardValue))];
    const pending=browserAwards().filter(k=>!prior.includes(k));
    return {...value,coins:Math.max(0,Number(value.coins)||0)+pending.reduce((n,k)=>n+awardValue(k),0),arcadeAwards:[...prior,...pending]};
  }
  localObject=function(key){const value=read(key);return key===progressKey?guestWallet(value):value;};
  function refreshGuest(){
    if(account.user||account.checking)return;
    const wallet=guestWallet(read(progressKey));
    progress.coins=wallet.coins;progress.arcadeAwards=wallet.arcadeAwards;
    renderRooms();
    if(!document.getElementById("avatar")?.hidden)avRender();
    if(!document.getElementById("profile")?.hidden)renderProfile();
  }
  // A login is never allowed to silently move another user's guest coins.
  const save=saveLocal;
  saveLocal=function(key,data){
    if(key===progressKey&&account.user){
      const {arcadeAwards,...withoutGuestAwards}=data;
      return save(key,withoutGuestAwards);
    }
    if(key===progressKey&&!account.user){
      const value=guestWallet(data);
      Object.assign(data,value);
    }
    return save(key,data);
  };
  const previousHasGuest=hasGuestProgress;
  hasGuestProgress=function(){return previousHasGuest()||browserAwards().length>0;};
  const importButton=document.getElementById("account-import-guest");
  function revealArcadeImport(){
    if(!account.user||!importButton||!browserAwards().length)return;
    const pending=browserAwards().some(k=>!cloudSync?.wallet()?.arcadeAwards?.includes(k));
    if(pending)importButton.hidden=false;
  }
  const previousRender=renderProfile;
  renderProfile=function(...args){const result=previousRender(...args);revealArcadeImport();return result;};
  function snapshot(){
    if(account.checking)return {mode:"pending"};
    if(account.user&&cloudSync?.isActive()){
      const state=cloudSync.wallet();
      return state?{mode:"account",scope:account.user.id,coins:state.coins,arcadeAwards:state.arcadeAwards}: {mode:"pending"};
    }
    try{if(localStorage.getItem(authKey)&&account.mode!=="unconfigured")return {mode:"pending"};}catch{}
    const wallet=guestWallet(read(progressKey));
    return {mode:"guest",coins:wallet.coins,arcadeAwards:wallet.arcadeAwards};
  }
  function credit(scope,keys){
    if(!account.user||account.user.id!==scope||!cloudSync?.isActive())return snapshot();
    cloudSync.creditArcade(keys);
    return snapshot();
  }
  window.ChispasWalletPage=Object.freeze({snapshot,credit});
  const changeUser=updateAccountUser;
  updateAccountUser=function(...args){
    const result=changeUser(...args);
    refreshGuest();
    return result;
  };
  refreshGuest();
  if(account.checking){
    const timer=setInterval(()=>{if(!account.checking){clearInterval(timer);refreshGuest();}},140);
    setTimeout(()=>clearInterval(timer),10000);
  }
  addEventListener("storage",e=>{
    if(e.key===null||e.key===progressKey||e.key?.startsWith(prizePrefix))refreshGuest();
  });
  addEventListener("pageshow",refreshGuest);
  window.addEventListener("focus",refreshGuest);
  // Refresh an already-open avatar/catalog when returning from a second tab.
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshGuest();});
  if(account.user)revealArcadeImport();
})();
