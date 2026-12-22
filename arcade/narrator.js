/* Compatibility entry point for English arcade narration. */
(() => {
  "use strict";
  window.ChispasNarrator=Object.freeze({
    speak:(text,opts={})=>window.ChisVoice?.speak(text,{lang:"en-US",...opts})||false,
    stop:()=>window.ChisVoice?.stop()
  });
})();
