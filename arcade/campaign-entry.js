(() => {
  "use strict";
  const id=document.currentScript?.dataset.campaign;
  if(!id)return;
  const quick=new URLSearchParams(location.search).get("modo")==="rapido";
  if(quick&&id==="verb-express")return;
  // Bookmarks to the old Spanish-only editions now use the matching bilingual game.
  location.replace("../campaign.html?juego="+encodeURIComponent(id)+(quick?"&quick=1":""));
})();
