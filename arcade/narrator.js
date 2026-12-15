/* Shared US English voice for campaigns and the original pixel train. */
(() => {
  "use strict";
  function utterance(message) {
    if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return null;
    const voice=new SpeechSynthesisUtterance(String(message).replace(/_+/g," blank "));
    voice.rate=.86;
    voice.lang="en-US";
    const voices=window.speechSynthesis.getVoices();
    const selected=voices.find(v=>/^en[-_]US$/i.test(v.lang))||voices.find(v=>/^en(?:[-_]|$)/i.test(v.lang));
    if(selected)voice.voice=selected;
    return voice;
  }
  window.ChispasNarrator=Object.freeze({utterance});
})();
