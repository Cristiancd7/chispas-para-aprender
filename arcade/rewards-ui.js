(() => {
  "use strict";
  if(!window.ChisArcadeRewards)return;
  function sync() {
    const s=window.ChisArcadeRewards.summary(document.body.dataset.rewardGame);
    document.querySelectorAll("[data-arcade-balance]").forEach(el=>el.textContent=s.total===null?"…":String(s.total));
    document.querySelectorAll("[data-arcade-game-earned]").forEach(el=>el.textContent=String(s.gameTotal));
    const current=window.ChisWalletClient?.immediate();
    const transfer=document.querySelector("[data-arcade-import]");
    if(transfer)transfer.hidden=current?.mode!=="account"||!window.ChisArcadeRewards.guestKeys().some(k=>!current.arcadeAwards.includes(k));
    const passport=Math.min(s.explored,3);
    document.querySelectorAll("[data-arcade-passport]").forEach(el=>el.textContent=passport+" / 3");
    document.querySelectorAll("[data-arcade-passport-track]").forEach(el=>el.value=passport);
  }
  sync();
  document.addEventListener("chis-wallet-update",sync);
  window.addEventListener("pageshow",sync);
  window.addEventListener("storage",sync);
  let timer;
  document.addEventListener("chis-arcade-award",event=>{
    sync();
    const recent=document.querySelector("[data-arcade-recent]");
    if(!recent||!event.detail?.amount||event.detail.game!==document.body.dataset.rewardGame)return;
    recent.textContent="+"+event.detail.amount+" now";
    recent.hidden=false;
    clearTimeout(timer);
    timer=setTimeout(()=>{recent.hidden=true;recent.textContent="";},6500);
  });
})();
