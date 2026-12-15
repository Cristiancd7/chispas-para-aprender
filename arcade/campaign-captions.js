(() => {
  "use strict";

  const campaign = (intro, finale, chapters) => ({intro,finale,chapters});
  const chapter = ([title, story, ending]) => ({title,story,ending});
  const stories = {
    "verb-express":campaign(
      "Mixy scrambled the language of the railway. Pip needs to deliver a box of seeds to Lighthouse City before the storm arrives. Every correct sentence moves the train a little farther along the line.",
      "The city switches on the lighthouse and receives the seeds. Pip puts away the map of the coastal line. Mixy suggests exploring the tunnel marked with a star on their next trip.",[
        ["The Seed Platform","Pip finds the cargo under a bench. The train only understands complete instructions.","The box is on board and the train leaves the platform."],
        ["The Rope Bridge","A crane needs precise instructions to repair the bridge. Pay attention to who does what.","The bridge passes its test. On the other side, someone waves a flag."],
        ["The Red Signal","The flag warns them that part of the track is under water. Pip and Mixy need to be clear about what they won't do.","They avoid the flooded track and reach a fork in the line."],
        ["Echo Tunnel","The crossing keeper only responds to questions from the train.","The keeper points to the exit toward the mountain."],
        ["Copper Hill","The engine gets hot. Pip works out what the train can do and what is beyond its reach.","With help from a cable, they climb the hill and see the sea."],
        ["The Storm Log","A gust of wind unhooked the last wagon. Work out what happened and tell the station.","The station recovers the wagon and confirms that the box is still on board."],
        ["The Lighthouse Message","The operator asks for live updates. A relief crew keeps the route open.","The message gets through before the radio cuts out."],
        ["The Midnight Delivery","The final track is clear. Explain the plan so the city crew knows when to leave.","The crew gets the box and the train reaches Lighthouse City."]
      ].map(chapter)),
    "story-steps":campaign(
      "Nia and Grandpa want to reopen the community garden. Put the events in order, from the moment they find the key to the day they open the gates again.",
      "The garden opens, and Nia hangs the journal by the entrance. On the last page, she invites others to share what they plan to grow.",[
        ["A Key in the Rain","Nia finds a key on a rainy afternoon and asks where it came from.","The little key fits the garden gate."],
        ["The Missing Plan","The tools are locked inside a shed. A sign gives them a clue about where to start.","Once the shed is open, they find the garden plan."],
        ["Water for the Seeds","The rain stops and the soil dries out. The seeds need water before sunrise.","With the pipe repaired, water comes back to the garden."],
        ["The Wind at Night","Strong winds threaten the new plants. Put Nia's preparations and what happens next in order.","The plants survive the wind, and the fence is sturdy again."],
        ["An Unexpected Visitor","A hedgehog gets trapped near the shed. Figure out what Nia does to prepare, what she does next, and what happens as a result.","The garden now has a little passage for small animals."],
        ["Opening Day","Neighbours arrive and want to know what has changed. Help prepare the opening and finish the journal.","The journal is ready for new stories."]
      ].map(chapter)),
    "word-puzzle-expedition":campaign(
      "Pip left Sam an English atlas for the expedition. The wind scrambled the letters across every region. Rebuild each name and sort out the extra pieces to complete the route.",
      "Sam finishes the atlas and sends Pip the final page. The next expedition will have a map other explorers can read.",[
        ["The Harbour","Sam's boat needs supplies before it can set off.","With the bag packed, Sam can cross the harbour."],
        ["The Island","The signs on the island are broken. Rebuild the names of things Sam finds along the way.","Sam reaches the bridge in the forest."],
        ["The Weather Station","A storm is coming. Work out what is happening in the sky.","The observatory receives the weather report."],
        ["The Mountain Camp","Sam checks the notices at camp, where whole words are missing.","The repaired instructions show a safe path."],
        ["The Observatory","Use an astronomer's notes to work out the missing words.","The notebook makes sense again, and Sam finds the way out."],
        ["The Atlas Page","The last page uses words about finding your way. There are three extra pieces in each puzzle.","Sam completes and signs the atlas."]
      ].map(chapter)),
    "radio-rescue":campaign(
      "Maya gets radio messages about supplies for six stations. Listen to the English instructions and decide what to do. You can replay any message or read it for extra support.",
      "Maya delivers every box and returns to base. The team prepares a new radio frequency for the next expedition.",[
        ["Base Camp","Listen for the objects the team needs before setting off.","The backpack is ready, and so are the supplies."],
        ["The Crossroads","The radio gives directions. Listen carefully for where to turn and which way to go.","Maya reaches the right cabin."],
        ["The Supply Shelf","The person in charge asks for exact quantities and locations.","The supplies go to the right shelf."],
        ["After the Storm","Wet conditions change the plan. Listen for negative instructions and conditions.","Maya protects the supplies and keeps the radio dry."],
        ["Two Voices","Two stations send different instructions. Listen to the whole message before deciding what to do.","Each station gets the parcel it asked for."],
        ["The Final Delivery","One last message gives a reason, a direction, and a sequence of actions.","Maya reaches the meeting point and completes the delivery."]
      ].map(chapter))
  };

  const radio = [
    ["Trae la bolsa azul.","Pon la linterna sobre la mesa.","Toma dos botellas de agua."],
    ["Gira a la izquierda en el puente.","Detente antes del portón rojo.","La caseta está detrás del árbol alto."],
    ["Pon tres latas debajo del banco.","Deja la caja pequeña junto a la puerta.","Recoge la bolsa verde, no la gris."],
    ["No abras la caja hasta que estés dentro.","Si el sendero está mojado, usa el puente.","Mantén seca la radio y deja aquí la bolsa mojada."],
    ["Antes de llamar a Leo, dale la bolsa pequeña a Ana.","Lleva la caja con la estrella a la primera caseta.","Espera junto al portón mientras reviso la segunda caseta."],
    ["El sendero del oeste está cerrado, así que ve hacia el este después de recoger el paquete.","Deja aquí la bolsa vacía y trae de vuelta la que está llena.","Cuando la luz se ponga verde, cruza el puente y encuéntrame en la torre."]
  ];
  const wordClues = [
    ["Lo llevas en la espalda.","Un bote se mueve sobre ella.","Te muestra por dónde ir.","Sirve para amarrar el bote al muelle."],
    ["Un pájaro puede descansar en esta parte de un árbol.","Sirve para cruzar un río.","Tiene concha y se mueve despacio.","Es tierra rodeada de agua por todos lados."],
    ["Produce un ruido fuerte durante una tormenta.","Es un destello brillante durante una tormenta.","Lo abres sobre tu cabeza cuando llueve.","Es una masa de aire en movimiento."],
    ["Pon agua en la ___ antes de salir.","Lleva una ___ para ver en la oscuridad.","Necesitamos una ___ abrigada para dormir.","Sigue el ___ para llegar al campamento."],
    ["Usamos este instrumento largo para mirar estrellas lejanas.","Un objeto que gira alrededor de un planeta.","Un planeta recorre este camino.","Mirar algo con atención y tomar notas."],
    ["Te ayuda a encontrar el norte, el sur, el este y el oeste.","Te indica dónde ir o hacia dónde mirar.","El lugar al que viajas.","El viaje largo sobre el que Sam escribe en el atlas."]
  ];
  const steps = [
    [
      ["Nia oye un tintineo debajo del banco.","Mira debajo del banco y encuentra una llave.","Le pregunta al abuelo qué abre la llave."],
      ["El abuelo camina hasta el portón cerrado.","Nia gira la llave en la cerradura.","Empujan el portón ya desbloqueado.","Cierran el portón con llave y se van a casa."]
    ],[
      ["Nia lee una nota en el cobertizo.","La nota la lleva a una maceta azul.","Encuentra la llave de repuesto dentro de la maceta.","Abre el cobertizo con la llave de repuesto.","Nia pinta de azul el cobertizo."],
      ["El abuelo despliega el plano del cajón.","Nia revisa dónde entra el sol al jardín.","Marcan ese lugar en el plano.","Siembran semillas en el lugar marcado.","Recogen verduras de las semillas recién sembradas."]
    ],[
      ["Nia abre el grifo y ve una fuga.","El abuelo cierra el grifo.","Nia aprieta la conexión floja.","Vuelven a abrir el grifo para probar la reparación.","Riegan las plantas antes de encontrar la fuga."],
      ["Durante la noche, la lluvia llena un barril vacío.","Por la mañana, Nia llena la regadera con agua del barril.","Riega la tierra seca con el agua de la regadera.","La tierra sigue húmeda hasta la mañana siguiente.","Nia espera una tercera noche antes de llenar la regadera."]
    ],[
      ["La radio advierte que habrá vientos fuertes.","Nia coloca estacas cortas junto a las plantas.","Amarra las plantas a las estacas.","El viento llega después del atardecer.","Al amanecer, comprueba que las plantas están a salvo.","Nia quita todas las estacas antes del atardecer."],
      ["Encuentran una tabla rota de la cerca después de la tormenta.","El abuelo mide el espacio entre los postes.","Con ayuda del abuelo, Nia corta una tabla del mismo tamaño.","Colocan la tabla nueva en su lugar.","Nia pinta la tabla reparada.","Pintan la tabla vieja antes de encontrarla."]
    ],[
      ["Nia oye un ruido detrás del cobertizo.","Ve un erizo atrapado detrás de una caja.","El abuelo mueve la caja sin tocar al erizo.","El erizo sale por el paso abierto.","Nia deja libre el paso para la próxima noche.","Nia esconde una caja en el paso."],
      ["Nia nota un segundo rastro de huellas cerca del paso.","Le pide al abuelo que deje una entrada en la cerca.","Marcan en la madera el ancho de la entrada.","El abuelo corta la abertura que marcaron.","A la mañana siguiente, las huellas pasan por la abertura.","Bloquean la entrada con piedras."]
    ],[
      ["Nia hace una lista de tareas antes del evento.","Los vecinos se reparten las tareas de la lista.","El abuelo pone los letreros después de que limpian los caminos.","Nia abre el portón cuando el jardín está listo.","Los visitantes siguen los letreros hasta los semilleros.","Los visitantes se van antes de que abra el portón."],
      ["Nia fotografía el jardín durante el evento, cuando está lleno de gente.","Cuando los visitantes se van, escoge una foto.","La pega en la última página de su diario.","Escribe debajo de la foto una pregunta para la próxima temporada.","El abuelo cierra el portón después de que Nia cuelga el diario.","Nia elige una foto antes de tomar alguna.","El abuelo cierra el portón antes de que empiece el evento."]
    ]
  ];
  const scenePrompts = [
    ["Ordena el descubrimiento de Nia.","¿Cómo entran?"],
    ["Sigue la pista del cobertizo.","Ordena los pasos desde el plano hasta la siembra."],
    ["Ordena la reparación.","Sigue el recorrido del agua hasta las semillas."],
    ["Protege las plantas antes de la tormenta.","Ordena la reparación de la cerca."],
    ["¿Cómo despejan un paso seguro?","Ordena el trabajo en el jardín."],
    ["Prepara el evento de apertura.","Termina la historia al atardecer."]
  ];
  window.ChispasCaptions = {stories,radio,wordClues,steps,scenePrompts};
})();
