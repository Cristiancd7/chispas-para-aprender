# Voces con ElevenLabs

Todo lo que la página lee en voz alta está en `textos.json`. Cada texto se graba una vez y se guarda como un MP3 en `assets/voice/clips/`. La página nunca llama a ElevenLabs ni contiene la clave: solo reproduce los archivos.

1. Ejecuta `npx -y @elevenlabs/cli@latest onboard init` en la carpeta del proyecto e inicia sesión en el navegador. La clave queda en `.env`, que Git ignora. Nunca la pongas en el código, en un chat ni en la página.
2. Comprueba el saldo: `node herramientas/voces/generar.mjs cuenta`.
3. Elige voces: `node herramientas/voces/generar.mjs disponibles` (o `buscar es colombian` con plan de pago), luego `muestra ID`. Escribe los ID en `voces.json`.
4. Graba: `node herramientas/voces/generar.mjs generar`. Con `--limite 10000` gasta como máximo esa cantidad de créditos.

Con el plan gratis se usa `eleven_flash_v2_5`, que cobra medio crédito por carácter. Con un plan de pago, cambia `modelo` a `eleven_v4` en `voces.json` para una voz más expresiva.

Al repetir la orden solo se graba lo que falta o lo que cambió de voz. Si una sílaba suena mal, agrega `"pronunciar": "maa."` a su texto y repite la orden.

Las actividades nuevas necesitan una entrada nueva en `textos.json`. Mientras no la tengan, se leen con la voz del navegador.

## Condiciones del plan gratis
Solo permite uso no comercial, exige acreditar a elevenlabs.io al publicar y no deja usar por API las voces de la biblioteca. No actives publicidad ni vendas material con estas voces sin pasar antes a un plan de pago. Fuente: https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform
