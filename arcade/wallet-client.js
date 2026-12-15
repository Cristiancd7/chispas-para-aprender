(() => {
  "use strict";
  // This is Supabase's public session key name, not a credential or the session itself.
  const authKey="sb-bouatyeubhkwytexmlyq-auth-token";
  const profileKey="miss-steffi-casita-v1";
  const guestPrefix="chispas-arcade-quest-v1:";
  const homeURL=new URL("../?wallet-bridge=1",document.currentScript.src);
  let frame,last=null;
  function authenticatedBrowser(){
    try{return localStorage.getItem(authKey)!==null;}catch{return false;}
  }
  function guest(){
    let wallet={};
    try{wallet=JSON.parse(localStorage.getItem(profileKey))||{};}catch{}
    const rewards=window.ChisArcadeRewards;
    const prior=new Set((Array.isArray(wallet.arcadeAwards)?wallet.arcadeAwards:[]).filter(rewards?.rewardValue??(()=>false)));
    const live=rewards?.guestKeys()??[];
    const newCoins=live.filter(k=>!prior.has(k)).reduce((n,k)=>n+rewards.rewardValue(k),0);
    return {mode:"guest",coins:Math.max(0,Number(wallet.coins)||0)+newCoins,arcadeAwards:[...new Set([...prior,...live])]};
  }
  function ensureFrame() {
    if(frame?.isConnected)return frame;
    frame=document.createElement("iframe");
    frame.src=homeURL.href;
    frame.title="Chispas wallet sync";
    frame.hidden=true;
    frame.setAttribute("aria-hidden","true");
    frame.tabIndex=-1;
    document.body.append(frame);
    return frame;
  }
  function bridge(){
    if(!authenticatedBrowser())return null;
    try{return ensureFrame().contentWindow.ChispasWalletPage??null;}catch{return null;}
  }
  function immediate(){
    if(!authenticatedBrowser())return guest();
    const current=bridge()?.snapshot();
    if(current?.mode==="account"){
      last=current;
      return current;
    }
    return {mode:"pending"};
  }
  async function ready(timeout=5800){
    for(let elapsed=0;elapsed<=timeout;elapsed+=125){
      const value=immediate();
      if(value.mode!=="pending")return value;
      await new Promise(resolve=>setTimeout(resolve,125));
    }
    return {mode:"pending"};
  }
  async function credit(scope,keys){
    const now=await ready(1800);
    if(now.mode!=="account"||now.scope!==scope)return now;
    try{
      const update=bridge()?.credit(scope,keys);
      if(update?.mode==="account")last=update;
      return update??now;
    }catch{return now;}
  }
  window.ChisWalletClient=Object.freeze({immediate,ready,credit});
  function notify(){document.dispatchEvent(new Event("chis-wallet-update"));}
  function init(){
    void ready().then(notify);
    addEventListener("storage",e=>{if(e.key===null||e.key===profileKey||e.key===authKey||e.key?.startsWith(guestPrefix)||e.key?.startsWith("chispas-account-sync-v1:"))notify();});
    setInterval(()=>{if(document.hidden||!authenticatedBrowser())return;const before=last;const next=immediate();if(next.mode==="account"&&(before?.coins!==next.coins||before?.scope!==next.scope))notify();},1000);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
