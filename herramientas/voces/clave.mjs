/* Identificador de un clip. Debe dar lo mismo que clipId() en assets/chispas-voice-v4.js. */
export const normalizar=t=>String(t??"").normalize("NFC").toLowerCase().replace(/[’]/g,"'").replace(/_+/g," blank ").replace(/\s+/g," ").trim();
export function clipId(key){
  let a=0xdeadbeef,b=0x41c6ce57;
  for(let i=0;i<key.length;i++){const c=key.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677);}
  a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);
  b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);
  return (4294967296*(2097151&b)+(a>>>0)).toString(36);
}
