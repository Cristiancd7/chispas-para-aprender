(() => {
  const id = document.currentScript?.dataset.campaign;
  if (!id || new URLSearchParams(location.search).get("modo")==="rapido") return;
  location.replace("../campaign.html?juego="+encodeURIComponent(id));
})();
