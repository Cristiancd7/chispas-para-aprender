(() => {
  "use strict";
  if(!window.ChisArcadeRewards)return;
  function sync() {
    const s=window.ChisArcadeRewards.summary();
    document.querySelectorAll("[data-arcade-balance]").forEach(el=>el.textContent=String(s.total));
    const passport=document.querySelector("[data-arcade-passport]");
    if(passport)passport.textContent=Math.min(s.explored,3)+" / 3";
  }
  sync();
  window.addEventListener("pageshow",sync);
  window.addEventListener("storage",sync);
  document.addEventListener("chis-arcade-award",sync);
})();
