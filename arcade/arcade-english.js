(() => {
  "use strict";
  const en={
    "Memoria del bosque":"Forest Memory","Ritmo de luciérnagas":"Firefly Rhythm","Detectives de palabras":"Word Detectives",
    "Volver a jugar":"Play again","Continuar aventura":"Continue adventure","Empezar aventura":"Start adventure",
    "Modo rápido":"Quick play","Jugar con letras":"Play with letters","Mapa de capítulos":"Chapter map","Volver al mapa":"Back to map",
    "Jugar capítulo":"Play chapter","Cerrar capítulo":"Finish chapter","Siguiente reto":"Next challenge","Siguiente capítulo":"Next chapter",
    "Ver mapa":"View map","Aventura completada":"Adventure complete","Capítulo completado":"Chapter complete",
    "Completado":"Complete","Bloqueado":"Locked","En curso":"In progress",
    "Ver una pista":"Show a hint","Comprobar":"Check","Quitar todas":"Clear all","Subtítulos en español":"Spanish subtitles",
    "Escuchar":"Listen","Escuchar en inglés":"Listen in English","Escuchar mensaje":"Listen to the message","Escuchar pregunta":"Listen to the question",
    "Leer el mensaje en inglés":"Read the English message","Ver subtítulos en español":"Show Spanish subtitles",
    "Voz activada":"Narration on","Activar voz":"Turn narration on","Música":"Music","Efectos":"Sound effects",
    "Pantalla completa":"Full screen","Salir de pantalla completa":"Exit full screen",
    "Piezas":"Pieces","Cargando imagen…":"Loading image…","Ver imagen":"Show reference","Ocultar imagen":"Hide reference","Pista":"Hint",
    "Reintentar":"Try again","Mostrar señal":"Show the signal","Repetir señal":"Replay the signal",
    "Hoja":"Leaf","Flor":"Flower","Estrella":"Star","Gota":"Drop",
    "Encuentra los dibujos iguales.":"Find the matching pictures.","Une cada dibujo con su palabra.":"Match each picture to its word.",
    "Une cada dibujo con su descripción.":"Match each picture to its description.",
    "Abre dos cartas por turno y recuerda su posición.":"Flip two cards and remember where they are.",
    "Mira la señal y responde usando la regla de esta ronda.":"Watch the signal and follow the rule for this round.",
    "Repite los destellos en el mismo orden.":"Repeat the flashes in the same order.",
    "Repite los destellos del último al primero.":"Repeat the flashes from last to first.",
    "Salta el primer destello y repite el resto en orden.":"Skip the first flash and repeat the rest in order.",
    "Ignora el último destello. Repite los demás del último al primero.":"Ignore the last flash. Repeat the others in reverse order.",
    "Lee la pista antes de elegir una respuesta.":"Read the clue before you choose an answer.",
    "Escucha el mensaje. Si no oyes la voz, abre la transcripción.":"Listen to the message. If you cannot hear it, open the transcript.",
    "Elige o arrastra una pieza y encájala en el tablero.":"Tap or drag a piece and fit it into the board.",
    "Escucha la pista y toca el globo con la respuesta.":"Listen to the clue and tap the balloon with the answer.",
    "Sigue las instrucciones en orden y lleva a Shelly hasta la perla.":"Follow the directions in order and guide Shelly to the pearl.",
    "Completa la palabra en inglés. Algunas letras sobran.":"Spell the word in English. Some letters are extra.",
    "Ordena las escenas que pertenecen a la historia. Puede haber escenas extra.":"Put the scenes in story order. Some scenes may be extra.",
    "La historia ya sigue el orden correcto.":"The story is in the right order.",
    "Todavía no forma la palabra. Puedes quitar piezas o consultar la pista.":"That does not spell the word yet. Remove tiles or open the hint.",
    "Revisa qué escena depende de que ocurra otra primero.":"Look for a scene that needs something else to happen first.",
    "Esa opción cambia un detalle. Revisa el mensaje o prueba con la pista.":"That option changes a detail. Read the message again or try the hint.",
    "Encontraste todas las parejas.":"You found all the pairs.",
    "Son diferentes. Recuerda en qué lugar estaba cada carta.":"They are different. Remember where each card was.",
    "La señal no coincide. Escúchala de nuevo y aplica la regla.":"That signal does not match. Replay it and follow the rule.",
    "Señal recibida. Encendiste esta parte de la baliza.":"Signal received. You lit this part of the beacon.",
    "La voz no está disponible. Puedes leer el texto.":"Narration is unavailable. You can read the text.",
    "Pulsa Escuchar para oír la lectura.":"Tap Listen to hear the narration.",
    "El audio no está disponible. Puedes leer el mensaje.":"Audio is unavailable. You can read the message.",
    "Busca su lugar en el tablero.":"Find where it fits on the board.",
    "¡Imagen completa! Ahora responde.":"Picture complete! Now answer the question.",
    "Elige primero una pieza.":"Choose a piece first.",
    "Prueba otro lugar. Fíjate en la forma de los bordes.":"Try another spot. Look at the shape of the edges.",
    "¡Encajó!":"It fits!",
    "Toca el lugar donde quieres colocarla.":"Tap the spot where you want to place it.",
    "Elige una pieza para empezar.":"Choose a piece to begin.",
    "No se cargó la imagen.":"The picture did not load.",
    "Escucha otra vez y elige otro globo.":"Listen again and try another balloon."
  };
  Object.assign(en,{
    "¡Correcto!":"Correct!","Build the sentence in English.":"Build the sentence in English.",
    "Arma la frase en inglés. Algunas piezas sobran.":"Build the sentence in English. Some tiles are extra.",
    "Revisa el sujeto, el verbo y las palabras que cambian el sentido.":"Check the subject, verb and any words that change the meaning.",
    "Mira la imagen con atención y vuelve a intentarlo.":"Look closely at the picture and try again.",
    "¡Llegaste a la perla!":"You reached the pearl!",
    "Elige una aventura en el Arcade":"Choose an adventure in the Arcade",
    "Escucha el mensaje y escoge qué harías.":"Listen to the message and choose what you would do.",
    "La voz en inglés no está disponible en este navegador.":"English narration is unavailable in this browser."
  });
  const chapter=(title,story,ending)=>({title,story,ending});
  const stories = {
    "memoria-del-bosque":{
      intro:"The flood washed away the forest markers. Runa the fox finds a wet atlas and a note from the ranger. Rebuild the cards to find shelter before nightfall.",
      finale:"Runa reaches the shelter. The ranger leaves the atlas to dry and saves a copy for tomorrow's explorers.",
      chapters:[
        ["The Wet Atlas","The pictures fell out. Follow the symbols to recover the first pages.","A pine needle points to a shelter on the map."],
        ["The Riverbank","Some cards kept only their names. Match each picture to its label.","The pairs reveal stepping stones across the river."],
        ["Tracks in the Clearing","The water is moving faster. Runa compares look-alike pictures before crossing.","The tracks lead uphill to safety."],
        ["Whispers in the Trees","The wind tore off the labels. Match each picture to the clue that describes it.","The owl recognizes its card and tells Runa where to look for the key."],
        ["The Key in the Cave","The key lies behind a board of ten pairs. Sort clues about animals, plants and objects.","The atlas reveals the shelter door."],
        ["The Shelter Archive","Put the final cards back to open the archive. Start with the clearest matches.","Runa finishes the atlas and shares the safe path with the forest."]
      ].map(a=>chapter(...a))
    },
    "ritmo-de-luciernagas":{
      intro:"Luma and her patrol must light six beacons so travelers can cross the wetland. Each beacon responds to a different signal.",
      finale:"The beacons light the way to the dock. Luma and her patrol return to mark a route for the next night.",
      chapters:[
        ["The First Beacon","Luma practices repeating a signal without breaking its rhythm.","The light guides the group to the next bank."],
        ["Through the Reeds","Reflections confuse the patrol. Watch each symbol and remember its position.","The fireflies cross the narrow channel."],
        ["The Water Mirror","The beacon echoes each signal from the last flash to the first.","Luma sends the echo and spots the tunnel."],
        ["The Stone Bridge","The first flash is a call. Repeat only what follows.","The bridge light shows that the path is clear."],
        ["Signals in the Fog","Each message ends with a goodbye flash. Skip it and play the rest in reverse.","The patrol gets a message through the fog."],
        ["The Dock Code","Three operators use different rules. Read the rule before you watch.","The final beacon lights the whole route."]
      ].map(a=>chapter(...a))
    },
    "detectives-de-palabras":{
      intro:"The neighborhood's original map has vanished from the museum. Inés finds look-alike words and misleading traces among the displays. Read each clue before drawing a conclusion.",
      finale:"The conservator moved the map because the roof was leaking. Inés and the museum make a copy for everyone to use.",
      chapters:[
        ["The Open Display Case","Inés makes a note of the first piece of evidence and checks what is actually in the room.","The magnifying glass reveals a mark that matches a record in the archive."],
        ["A Blurry Label","The paper is wet. Look closely at words that can change meaning with just one letter.","The label gives the address of the loading yard."],
        ["The Library Note","The archivist's instructions only make sense when you read the whole sentence.","The note says to look at the catalog copy first."],
        ["The Rainy Storeroom","The clues seem to contradict one another. Choose the only reading that fits the entire statement.","The guard confirms that two different boxes were moved."],
        ["The Unsigned Receipt","Inés reconstructs events that staff recorded separately.","The times line up. The map reached the workshop before closing."],
        ["The Final Report","The museum is waiting for a conclusion supported by evidence. Check every word.","Inés explains what happened, and the museum gets the original map back."]
      ].map(a=>chapter(...a))
    }
  };
  const detective=[
    ["It makes small letters look bigger. You hold it by the handle.","moon|magnifying glass|line|tin","Look for the tool that makes things look larger."],
    ["What mark does a shoe leave in mud?","ice|hole|footprint|thread","It is a mark, not the shoe."],
    ["Which drawing helps you find your way through streets?","dough|blanket|map|mark","You look at it to decide where to go."],
    ["The note says, “Leave the package in the entrance ___.” It is outdoors.","grass|step|courtyard|duck","It is a place, even if it sometimes has grass."],
    ["The guard ___ the box beside the door. They used both hands to raise it.","washed|lifted|carried|threw","The movement starts low and ends higher."],
    ["An ink mark shows that the note is official. It is a ___.","chair|stamp|floor|whistle","It leaves an impression on paper."],
    ["“The copy is below the shelf.” Where should you look?","on the box|behind the door|under the shelf|by the counter","Below means lower than something else."],
    ["“Before you open the drawer, check the label.” What should you do first?","open the drawer|check the label|call the guard|fold the map","The action after “before” happens second."],
    ["“Put the original in a sleeve to protect it.” What does the sleeve protect?","the drawer|the copy|the original|the shelf","The word “it” refers to the original."],
    ["“There was water inside the display case, and the glass was not broken.” What does this prove?","someone broke the glass|there was water inside|a bottle spilled|nobody opened the case","Separate the observation from a guess."],
    ["“I didn't move the blue box. I took the green one to the workshop.” Which box moved?","both boxes|the blue one|the green one|neither box","“Didn't move” rules out the first box."],
    ["It has rained all afternoon. The floor got wet ___ the roof is leaking.","although|after|because|but","Choose the word that explains the cause."],
    ["Display case: 3:00. Workshop: 3:20. Closing: 4:00. What happened between the other two events?","the museum closed|it arrived at the workshop|it was in the display case|the museum opened","Compare the times, not the order of the words."],
    ["“The copy stayed here; I sent that one to the workshop.” What must you know to tell if “that one” was the original?","the price of the map|the workshop time|which object “that one” means|the color of the display case","“That one” may point to an object mentioned earlier."],
    ["“The map was damp, but it was still in one piece.” What does the sentence contrast?","paper and ink|being damp and staying whole|day and night|original and copy","The second part gives some good news after a problem."],
    ["A camera shows the conservator arriving with the map. A receipt confirms the time. What do both clues support?","she sold it|she tore it|she took it to the workshop|the map left the neighborhood","The image and the receipt show the map was moved."],
    ["“She stored it so the water wouldn't damage it.” What does “so” express?","the place|the purpose|the quantity|the time","It answers why she stored it."],
    ["Choose the most accurate headline for the report.","The map was stolen at night|The museum lost every map|The map was moved to protect it|The workshop closed because of a flood","Do not add details that the evidence did not prove."]
  ].map(([clue,options,hint])=>({clue,options:options.split("|"),hint}));
  const lexicon={
    fox:["Fox","Has a long tail and a pointed snout"],owl:["Owl","A night bird with big eyes"],
    bee:["Bee","Visits flowers and makes honey"],frog:["Frog","Jumps and croaks near water"],
    leaf:["Leaf","Grows on a branch and can fall to the ground"],moon:["Moon","Earth's natural satellite"],
    mushroom:["Mushroom","Has a cap and a stem, but is not a plant"],web:["Spiderweb","A net of threads made by a spider"],
    fish:["Fish","Swims and breathes through gills"],rock:["Rock","A solid object you can find on the ground"],
    feather:["Feather","Covers the bodies of many birds"],drop:["Drop","A tiny amount of water"],
    snail:["Snail","Moves slowly and carries a shell"],acorn:["Chestnut","The brown-shelled nut of a chestnut tree"],
    butterfly:["Butterfly","An insect that used to be a caterpillar"],pine:["Pine","A tree with cones and needle-like leaves"]
  };
  const patterns=[
    [/^(\d+) de (\d+) capítulos completados\.$/,"$1 of $2 chapters complete."],
    [/^(\d+) retos$/,"$1 challenges"],[/^(.*) piezas$/,"$1 pieces"],
    [/^Capítulo (\d+) de (\d+) · Reto (\d+) de (\d+)$/,"Chapter $1 of $2 · Challenge $3 of $4"],
    [/^Capítulo (\d+) de (\d+)$/,"Chapter $1 of $2"],[/^Retomar reto (\d+)$/,"Resume challenge $1"],
    [/^(\d+) de (\d+) parejas$/,"$1 of $2 pairs"],[/^(\d+) de (\d+) pulsos correctos\.$/,"$1 of $2 flashes correct."],
    [/^Tu turno\. Introduce (\d+) pulsos\.$/,"Your turn. Enter $1 flashes."],
    [/^Paso (\d+) de (\d+)\.$/,"Step $1 of $2."],
    [/^¡Entrega completada! (.*)$/,"Delivery complete! $1"],
    [/^Vuelve a escuchar el paso (\d+)\.$/,"Listen again to step $1."],
    [/^¡Lo lograste! (.*)$/,"You did it! $1"],[/^Correcto\. (.*)$/,"Correct. $1"]
  ];
  function translate(text) {
    if(typeof text!=="string")return text;
    if(Object.hasOwn(en,text))return en[text];
    for(const [re,to] of patterns)if(re.test(text))return text.replace(re,to);
    return text;
  }
  const hints={
    "verb-express":[
      ["Put the subject before the action.","Use open with I.","At tells you where they wait."],
      ["With a singular name, the verb changes.","Add -es to push here.","Crosses is the action. The river is what the train crosses."],
      ["Use do not and the base verb with we.","Use the base verb after does not.","Use do with they."],
      ["Start the question with do.","Put does before Mixy.","Where asks about a place."],
      ["Use the base form after can.","Cannot means that someone or something is unable to do it.","Put can first in the question."],
      ["Found is the past tense of find.","Did already marks the past. Use lose.","Start a past-tense question with did."],
      ["Use be and an -ing verb for an action happening now.","Use are with we.","Put is before the subject in a question."],
      ["Because introduces the reason for waiting.","Put the condition before we will move.","Before shows which action happens first."]
    ],
    "story-steps":[
      ["She hears something first, then goes to investigate.","Unlock the gate before pushing it open."],
      ["The note says where to find the key.","They mark the spot after watching where the sun reaches."],
      ["They turn off the water before fixing the pipe.","Follow the water from the barrel to the soil."],
      ["The warning comes before Nia prepares the plants.","They need the size before cutting the board."],
      ["The hedgehog moves once the way out is clear.","The final tracks show what their work achieved."],
      ["Think about what the guests see when they arrive.","Think about which events happen while the garden is still open."]
    ],
    "word-puzzle-expedition":[
      ["Think of something you carry on your back.","Boats travel across it.","It shows you where to go.","Use it to tie a boat to the dock."],
      ["Look for a crossing.","Think of what grows in a forest.","Look at the letters that fit the clue.","Say the word slowly and listen for each sound."],
      ["Think of the weather clue.","Look at what is happening in the sky.","Say the word before placing its letters.","Use the weather report to check your answer."],
      ["Read the whole notice aloud.","Think about what you would need at camp.","Check which letters are extra.","Reread the sign once the word is in place."],
      ["Think of something an astronomer might observe.","Read what comes before and after the blank.","Say the word slowly and listen for its sounds.","Check that the word fits the notebook entry."],
      ["Think about finding your way.","Use the direction or place named in the clue.","Look for the letters that make a real word.","Read the last line and leave out the extra pieces."]
    ],
    "radio-rescue":[
      ["Listen for the color of the bag.","Listen for where the flashlight goes.","Listen for the exact number."],
      ["Listen for the turn at the bridge.","Listen for the word that tells you when to stop.","Listen for the position of the cabin."],
      ["Listen for the number and the place.","Listen for the size of the box.","Notice which color the speaker rules out."],
      ["Listen for when it is safe to open the box.","Notice what changes if the path is wet.","Keep the radio apart from the wet bag."],
      ["Listen for who receives the bag first.","Notice the symbol on the box and which cabin comes first.","Listen for where Maya should wait."],
      ["Listen for the open route and the order of the steps.","Pay attention to the difference between empty and full.","Wait for the green light before crossing."]
    ]
  };
  const radio=[
    "Bring the red bag.|Bring the blue bag.|Put away the blue bag.",
    "Put the cup on the table.|Put the flashlight under the table.|Put the flashlight on the table.",
    "Take three bottles of water.|Take two bottles of water.|Pour two bottles of water.",
    "Turn right at the bridge.|Turn left at the bridge.|Turn left at the school.",
    "Stop after the red gate.|Open the red gate.|Stop before the red gate.",
    "Look behind the tall tree for the cabin.|Look in front of the tall tree for the cabin.|Look beside the small tree for the cabin.",
    "Put three cans under the bench.|Put two cans under the bench.|Put three cans on the bench.",
    "Leave the large box next to the door.|Leave the small box next to the door.|Leave the small box behind the door.",
    "Pick up the gray bag.|Pick up both bags.|Pick up the green bag.",
    "Open the box outside.|Open the box once inside.|Leave the box outside.",
    "Use the bridge if the path is wet.|Use the path even if it is wet.|Use the bridge only if the path is dry.",
    "Dry the bag and leave the radio here.|Keep the radio dry and take the wet bag.|Keep the radio dry and leave the wet bag here.",
    "Call Leo and then give Ana the bag.|Give Ana the small bag, then call Leo.|Give Leo the small bag, then call Ana.",
    "Take the box with a star to the first cabin.|Take the box with a star to the second cabin.|Take the box without a star to the first cabin.",
    "Check the second cabin, then wait at the gate.|Wait inside the second cabin.|Wait at the gate while the speaker checks the second cabin.",
    "Go west and pick up the parcel.|Pick up the parcel, then go east.|Go east, then come back for the parcel.",
    "Bring both bags back.|Leave the empty bag and bring the full one back.|Leave the full bag and bring the empty one back.",
    "Cross at the red light and meet at the tower.|Wait for green, cross and meet at the tower.|Wait for green and stay at the start of the bridge."
  ].map(row=>row.split("|"));
  const words=Object.fromEntries([
    ["Blue","Azul"],["Green","Verde"],["Red","Rojo"],["Yellow","Amarillo"],["Purple","Morado"],["Orange","Naranja"],
    ["Swim","Nadar"],["Climb","Trepar"],["Fly","Volar"],["Write","Escribir"],["Close","Cerrar"],["Start","Empezar"],["Take","Tomar"],["Push","Empujar"],
    ["Whisper","Susurrar"],["Shout","Gritar"],["Sing","Cantar"],["Laugh","Reír"],["Yesterday","Ayer"],["Balloon","Globo"],["Flew","Voló"],["High","Alto"],
    ["Huge","Enorme"],["Tiny","Diminuto"],["Quiet","Silencioso"],["Quick","Rápido"],["Umbrella","Paraguas"],["Soap","Jabón"],["Pencil","Lápiz"],["Spoon","Cuchara"],
    ["The storm","La tormenta"],["The letters","Las cartas"],["The festival","El festival"],["The town","El pueblo"],["The wind stopped","El viento paró"],["The pilot waited","El piloto esperó"],["It rained","Llovió"],["The sun set","El sol se puso"],
    ["We delivered it.","Ya lo entregamos."],["We will deliver it.","Lo entregaremos."],["We can deliver it.","Podemos entregarlo."],["Please deliver it.","Por favor, entrégalo."],
    ["A scarf","Una bufanda"],["A hat","Un sombrero"],["Glasses","Gafas"],["A watering can","Una regadera"],["A shovel","Una pala"],["A fence","Una cerca"],["Fireflies","Luciérnagas"],["Candles","Velas"],["Lanterns","Faroles"],
    ["A magnifying glass","Una lupa"],["A compass","Una brújula"],["A mirror","Un espejo"],["A raccoon","Un mapache"],["A fox","Un zorro"],["An owl","Un búho"],
    ["Blue and yellow","Azul y amarillo"],["Pink and red","Rosa y rojo"],["Green and white","Verde y blanco"],["A sea turtle","Una tortuga marina"],["A turtle","Una tortuga"],["A whale","Una ballena"],["A crab","Un cangrejo"],["A dolphin","Un delfín"],["A jellyfish","Una medusa"],["A telescope","Un telescopio"],["A microscope","Un microscopio"],["A camera","Una cámara"]
  ]);
  const addCaption=(el,es)=>{
    if(!es)return;
    const span=document.createElement("span");
    span.lang="es";span.className="arcade-es-note";span.textContent=es;el.append(span);
  };
  window.ChispasEnglish={translate,stories,detective,lexicon,hints,radio,words,addCaption};
})();
