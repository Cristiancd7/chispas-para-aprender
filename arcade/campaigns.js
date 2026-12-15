(() => {
  "use strict";

  const chapter = (name, story, ending, tasks) => ({name, story, ending, tasks});
  const sentence = (clue, answer, extras, hint) => ({clue, answer:answer.split("|"), extras:extras.split("|"), hint});
  const caseFile = (clue, answer, options, hint) => ({clue, answer, options:options.split("|"), hint});
  const sequence = (clue, cards, hint, extras=[]) => ({clue, answer:cards, extras, hint});
  const puzzle = (clue, answer, extras, hint) => ({clue, answer:[...answer], extras:[...extras], hint});
  const transmission = (audio, answer, options, hint) => ({...caseFile("Escucha el mensaje y escoge qué harías.",answer,options,hint), audio});
  const memory = (mode, pairs) => ({mode,pairs});
  const rhythm = (length, speed, rule) => ({length,speed,rule});
  const verb = (name, story, ending, tasks) => chapter(name, story, ending, tasks.map(t=>sentence(...t)));
  const detective = (name, story, ending, tasks) => chapter(name, story, ending, tasks.map(t=>caseFile(...t)));
  const lexicon = {
    fox:["🦊","Zorro","Tiene cola larga y hocico puntiagudo"],
    owl:["🦉","Búho","Ave nocturna de ojos grandes"],
    bee:["🐝","Abeja","Visita flores y produce miel"],
    frog:["🐸","Rana","Salta y croa cerca del agua"],
    leaf:["🍃","Hoja","Crece en una rama y puede caer al suelo"],
    moon:["🌙","Luna","Satélite natural de la Tierra"],
    mushroom:["🍄","Hongo","Tiene sombrero y tallo y no es una planta"],
    web:["🕸️","Telaraña","Red de hilos hecha por una araña"],
    fish:["🐟","Pez","Nada y respira por branquias"],
    rock:["🪨","Piedra","Objeto sólido que podemos encontrar en el suelo"],
    feather:["🪶","Pluma","Cubre el cuerpo de muchas aves"],
    drop:["💧","Gota","Pequeña porción de agua"],
    snail:["🐌","Caracol","Avanza despacio con su concha"],
    acorn:["🌰","Castaña","Fruto de cáscara marrón de un castaño"],
    butterfly:["🦋","Mariposa","Insecto que antes fue oruga"],
    pine:["🌲","Pino","Árbol que tiene piñas y hojas como agujas"]
  };
  const campaign = (title, type, theme, intro, finale, chapters, english=false) =>
    ({title,type,theme,intro,finale,chapters,english});

  window.ChispasCampaigns = {lexicon, games:{
    "verb-express":campaign("Verb Express","order","train",
      "Mixy desordenó el idioma del ferrocarril. Pip debe llevar una caja de semillas a la Ciudad del Faro antes de que llegue la tormenta. Cada frase correcta pone el tren en marcha hacia otro tramo.",
      "La ciudad enciende el faro y recibe las semillas. Pip guarda el mapa de la línea costera. Mixy propone explorar el túnel marcado con una estrella en el próximo viaje.",[
      verb("El andén de las semillas","Pip encuentra la carga bajo un banco. El tren solo reconoce instrucciones completas.","La caja queda a bordo y el tren sale del andén.",[
        ["Nosotros llevamos semillas.","We|carry|seeds.","carries|water.","El sujeto va antes de la acción."],
        ["Yo abro la puerta.","I|open|the|door.","opens","Con I usa open."],
        ["Ellos esperan en la estación.","They|wait|at|the|station.","waits|under","At indica el lugar donde esperan."]]),
      verb("El puente de cuerda","Una grúa necesita instrucciones precisas para reparar el puente. Mira quién hace qué.","El puente resiste la prueba. Desde el otro lado alguien agita una bandera.",[
        ["Pip revisa las cuerdas.","Pip|checks|the|ropes.","check|pushes","Con un nombre singular, el verbo cambia."],
        ["Mixy empuja el carro.","Mixy|pushes|the|cart.","push|carries","Push añade -es en este caso."],
        ["El tren cruza el río.","The|train|crosses|the|river.","cross|under","Crosses es la acción; el río recibe esa acción."]]),
      verb("La señal roja","La bandera advierte que un tramo tiene agua. Pip y Mixy deben aclarar qué cosas no hacen.","Evitan el tramo inundado y llegan a una bifurcación.",[
        ["No usamos la vía vieja.","We|do|not|use|the|old|track.","does|uses","Con we usa do not y el verbo base."],
        ["Pip no toca la señal roja.","Pip|does|not|touch|the|red|signal.","do|touches","Después de does not, el verbo vuelve a su forma base."],
        ["Ellos no abren la compuerta.","They|do|not|open|the|gate.","does|opens","They se combina con do."]]),
      verb("El túnel de los ecos","Un guardavías responde únicamente a las preguntas del tren.","El guardavías señala la salida hacia la montaña.",[
        ["¿Ves la luz?","Do|you|see|the|light?","Does|sees","Do abre la pregunta."],
        ["¿Conoce Mixy el camino?","Does|Mixy|know|the|way?","Do|knows","Does va antes de Mixy."],
        ["¿Por dónde entramos?","Where|do|we|enter?","When|does","Where pregunta por un lugar."]]),
      verb("La cuesta de cobre","El motor se calienta. Pip calcula qué puede hacer el tren y qué queda fuera de su alcance.","Suben con ayuda de un cable y ven el mar.",[
        ["Podemos subir la colina.","We|can|climb|the|hill.","climbs|do","Después de can va la forma base."],
        ["El tren no puede parar aquí.","The|train|cannot|stop|here.","can|stops","Cannot niega la capacidad."],
        ["¿Puede Mixy sujetar la cuerda?","Can|Mixy|hold|the|rope?","Does|holds","En la pregunta, can va primero."]]),
      verb("El registro de la tormenta","Una ráfaga soltó el último vagón. Reconstruye los hechos para avisar a la estación.","La estación recupera el vagón y confirma que la caja sigue a bordo.",[
        ["Pip encontró el mapa ayer.","Pip|found|the|map|yesterday.","finds|find|today","Found es el pasado de find."],
        ["Mixy no perdió la caja.","Mixy|did|not|lose|the|box.","does|lost","Did ya marca el pasado; usa lose."],
        ["¿Arreglaron el vagón?","Did|they|fix|the|wagon?","Do|fixed","La pregunta en pasado comienza con did."]]),
      verb("El mensaje del faro","La operadora pide reportes en tiempo real. Un relevo mantiene abierta la ruta.", "El mensaje llega antes de que se corte la radio.",[
        ["Pip está llamando a la estación.","Pip|is|calling|the|station.","are|calls","Una acción en curso usa be + verbo en -ing."],
        ["Estamos llevando las semillas.","We|are|carrying|the|seeds.","is|carry","Con we usa are."],
        ["¿Está brillando el faro?","Is|the|lighthouse|shining?","Are|shines","En la pregunta, is va delante del sujeto."]]),
      verb("La entrega a medianoche","La vía final está abierta. Explica el plan para que el equipo de la ciudad sepa cuándo salir.","El equipo recibe la caja y el tren alcanza la Ciudad del Faro.",[
        ["Esperaremos porque la vía está mojada.","We|will|wait|because|the|track|is|wet.","so|waits","Because introduce la causa de la espera."],
        ["Cuando se encienda la luz, nos moveremos.","When|the|light|comes|on,|we|will|move.","does|moves","Completa la condición antes de we will move."],
        ["Mixy cerrará la puerta antes de que Pip arranque.","Mixy|will|close|the|door|before|Pip|starts.","after|closes","Before indica cuál acción pasa primero."]])
    ],true),
    "memoria-del-bosque":campaign("Memoria del bosque","memory","forest",
      "La crecida borró las marcas del bosque. Runa la zorra encuentra un atlas mojado y una nota del guardabosques. Necesita reconstruir las fichas para encontrar el refugio antes de la noche.",
      "Runa entra al refugio. El guardabosques pone el atlas a secar y guarda una copia para los animales que saldrán mañana.",[
      chapter("El atlas mojado","Las figuras se despegaron. Recupera las primeras páginas siguiendo los símbolos.","Una hoja de pino señala un refugio en el mapa.",[
        memory("same",["fox","owl","leaf","pine","bee"]),memory("same",["owl","mushroom","rock","frog","leaf","acorn"])]),
      chapter("La orilla","Algunas fichas solo conservan el nombre. Une cada dibujo con su etiqueta.","Las parejas revelan el paso de piedras que cruza la orilla.",[
        memory("word",["drop","fish","frog","rock","leaf","snail"]),memory("word",["fish","drop","feather","bee","pine","web","mushroom"])]),
      chapter("El claro de las huellas","El agua corre más rápido. Runa compara figuras parecidas antes de cruzar.","Las huellas se alejan del río y muestran una subida segura.",[
        memory("word",["leaf","pine","mushroom","acorn","rock","drop","feather","web"]),
        memory("word",["fox","owl","bee","frog","fish","snail","butterfly","leaf","moon"])]),
      chapter("Rumores entre los árboles","El viento arrancó las etiquetas. Une cada imagen con la descripción que la distingue.","El búho reconoce su ficha y le cuenta a Runa dónde buscar la llave.",[
        memory("clue",["owl","bee","frog","butterfly","fish","fox","snail"]),memory("clue",["leaf","pine","mushroom","acorn","rock","drop","feather","web"])]),
      chapter("La cueva de la llave","La llave está tras un tablero de diez pares. Separa las pistas de animales, plantas y objetos.","El atlas recupera la página que muestra la puerta del refugio.",[
        memory("clue",["owl","moon","feather","web","acorn","rock","frog","bee","drop","pine"]),
        memory("clue",["fox","leaf","butterfly","snail","mushroom","fish","web","drop","acorn","feather"])]),
      chapter("El archivo del refugio","Las últimas fichas deben quedar en su sitio para abrir el archivo. Busca primero las relaciones más claras.","Runa termina el atlas y comparte el camino seguro con el bosque.",[
        memory("clue",["fox","owl","mushroom","pine","bee","frog","fish","drop","rock","web","feather"]),
        memory("clue",["moon","butterfly","snail","acorn","leaf","pine","bee","owl","frog","fish","drop","web"])])
    ]),
    "ritmo-de-luciernagas":campaign("Ritmo de luciérnagas","rhythm","fireflies",
      "Luma y su patrulla deben encender seis balizas para que quienes cruzan el humedal encuentren el camino. Cada baliza entiende una señal diferente.",
      "Las balizas se encienden desde la primera orilla hasta el embarcadero. Luma vuelve con su patrulla a marcar una ruta para la noche siguiente.",[
      chapter("La primera baliza","Luma practica cómo repetir una señal sin separar los pulsos.","La luz guía al grupo hasta la siguiente orilla.",[rhythm(3,690,"same"),rhythm(4,650,"same"),rhythm(5,620,"same")]),
      chapter("Cruce de juncos","Los reflejos confunden a la patrulla. Atiende al símbolo y a su posición.","Las luciérnagas cruzan por el canal angosto.",[rhythm(5,540,"same"),rhythm(6,520,"same"),rhythm(7,490,"same")]),
      chapter("El espejo del agua","La baliza devuelve las señales desde el último destello hasta el primero.","Al devolver el eco, Luma distingue la entrada del túnel.",[rhythm(4,650,"reverse"),rhythm(5,610,"reverse"),rhythm(6,550,"reverse")]),
      chapter("El puente de piedra","El primer destello es una llamada. Repite solo lo que venga después.","La luz del puente avisa que el camino está libre.",[rhythm(5,580,"drop-first"),rhythm(6,530,"drop-first"),rhythm(7,500,"drop-first")]),
      chapter("Señales en la neblina","Cada mensaje cierra con un destello de despedida. Ignóralo y devuelve los demás al revés.","La patrulla logra enviar un mensaje por encima de la neblina.",[rhythm(5,620,"reverse-drop-last"),rhythm(6,570,"reverse-drop-last"),rhythm(8,520,"reverse-drop-last")]),
      chapter("El código del embarcadero","Tres operadores responden con reglas distintas. Lee la regla antes de mirar.","La última baliza enciende la ruta completa.",[rhythm(8,485,"same"),rhythm(8,500,"reverse"),rhythm(9,480,"reverse-drop-last")])
    ]),
    "detectives-de-palabras":campaign("Detectives de palabras","choice","detective",
      "El mapa original del barrio desapareció del museo. Inés encuentra entre las vitrinas palabras que se parecen y rastros que cualquiera puede confundir. Lee cada pista antes de acusar a nadie.",
      "La restauradora había puesto el mapa a salvo porque el techo goteaba. Inés y el museo crean una copia para que el barrio pueda seguir consultándolo.",[
      detective("La vitrina abierta","Inés apunta la primera prueba y revisa qué objetos realmente están en la escena.","La lupa revela una marca que coincide con la del archivo.",[
        ["Amplía letras pequeñas. Se sostiene del mango.","lupa","luna|lupa|línea|lata","Busca el instrumento que aumenta el tamaño de lo que ves."],
        ["Marca que deja un zapato en el barro.","huella","hielo|hueco|huella|hilo","Es una marca, no el calzado."],
        ["Dibujo que sirve para orientarse entre calles.","mapa","masa|manta|mapa|marca","Se consulta para saber por dónde ir."]]),
      detective("Una etiqueta borrosa","El papel está húmedo. Reconoce palabras que cambian de sentido con una sola letra.","La etiqueta entrega la dirección del patio de carga.",[
        ["La nota decía «Deja el paquete en el ___ de entrada». Está al aire libre.","patio","pasto|paso|patio|pato","Es un espacio, aunque a veces tenga pasto."],
        ["El guardia ___ la caja junto a la puerta. Usó ambas manos para alzarla.","levantó","lavó|levantó|llevó|lanzó","El movimiento empieza abajo y termina arriba."],
        ["Una marca de tinta indica que la nota es oficial. Es un ___.","sello","silla|sello|suelo|silbo","Se imprime sobre papel."]]),
      detective("La nota de la biblioteca","El archivista dejó instrucciones que solo se entienden al leer la frase completa.","La nota indica consultar primero la copia del catálogo.",[
        ["«La copia está debajo del estante». ¿Dónde se busca?","bajo el estante","sobre la caja|detrás de la puerta|bajo el estante|junto al mostrador","Debajo indica una posición inferior."],
        ["«Antes de abrir el cajón, revisa la etiqueta». ¿Qué se hace primero?","revisar la etiqueta","abrir el cajón|revisar la etiqueta|llamar al guardia|doblar el mapa","La acción que sigue a antes de ocurrirá después."],
        ["«Guarda el original en una funda para protegerlo». ¿Qué protege la funda?","el original","el cajón|la copia|el original|el estante","Lo retoma el nombre masculino singular de la frase."]]),
      detective("La bodega de lluvia","Las pistas parecen contradecirse. Elige la única lectura que coincide con todo el testimonio.","El vigilante confirma que se movieron dos cajas distintas.",[
        ["«La vitrina tenía agua por dentro y no había vidrio roto». ¿Qué prueba la frase?","había agua adentro","alguien rompió el vidrio|había agua adentro|se derramó una botella|nadie abrió la vitrina","Distingue lo que se observó de una suposición."],
        ["«No moví la caja azul. Llevé la verde al taller». ¿Cuál se movió?","la verde","las dos|la azul|la verde|ninguna","No moví niega la primera acción."],
        ["Llueve desde la tarde. El suelo se mojó ___ gotea el techo.","porque","aunque|después|porque|pero","Hace falta un conector que explique la causa."]]),
      detective("El recibo sin firma","Inés reconstruye una cadena de hechos que el personal anotó por separado.","Los horarios encajan. El mapa llegó al taller antes del cierre.",[
        ["Vitrina 15:00. Taller 15:20. Cierre 16:00. ¿Qué ocurrió entre las otras dos cosas?","llegó al taller","cerró el museo|llegó al taller|estuvo en la vitrina|abrió el museo","Compara las horas, no la posición de la frase."],
        ["«La copia quedó aquí; envié aquella al taller». ¿Qué dato falta para saber si aquella era el original?","qué objeto señala aquella","el precio del mapa|la hora del taller|qué objeto señala aquella|el color de la vitrina","Aquella puede referirse a un objeto mencionado antes."],
        ["«El mapa estaba húmedo, pero se conservaba entero». ¿Qué contrasta el texto?","humedad e integridad","papel y tinta|humedad e integridad|día y noche|original y copia","La segunda parte compensa una dificultad de la primera."]]),
      detective("El informe final","El museo espera una conclusión que pueda defenderse con pruebas. Comprueba cada palabra.","Inés explica la desaparición y el museo recupera el original.",[
        ["Una cámara muestra a la restauradora entrando con el mapa. El recibo confirma su hora. ¿Qué conclusión apoyan ambas pruebas?","ella lo llevó al taller","ella lo vendió|ella lo rompió|ella lo llevó al taller|el mapa salió del barrio","La imagen y el registro prueban un traslado."],
        ["«Lo guardó para que el agua no lo dañara». ¿Qué expresa para que?","la finalidad","el lugar|la finalidad|la cantidad|la hora","Responde a para qué lo guardó."],
        ["Elige el titular más preciso según el informe.","El mapa fue trasladado para protegerlo","El mapa fue robado de noche|El museo perdió todos sus mapas|El mapa fue trasladado para protegerlo|El taller cerró por inundación","Evita añadir hechos que el caso no demostró."]])
    ]),
    "story-steps":campaign("Story Steps","sequence","story",
      "Nia y su abuelo quieren reabrir el jardín comunitario. Ordena en inglés lo que sucede desde que encuentran la llave hasta que vuelven a abrir las puertas.",
      "El jardín abre y Nia cuelga el diario junto a la entrada. En su última página invita a otras personas a contar qué plantarán.",[
      chapter("A key in the rain","Nia encuentra una llave durante una tarde lluviosa y pregunta de dónde salió.","La llave pequeña pertenece al portón del jardín.",[
        sequence("Put Nia's discovery in order.",["Nia hears a clink under the bench.","She looks under the bench and finds a key.","She asks Grandpa what the key opens."],"Primero oye algo, luego investiga."),
        sequence("How do they get inside?",["Grandpa walks to the locked gate.","Nia turns the key in the lock.","They push the unlocked gate open."],"El portón debe desbloquearse antes de abrir.",["They lock the gate and go home."])]),
      chapter("The missing plan","Las herramientas están atrapadas en un cobertizo. Una señal ayuda a decidir por dónde empezar.","Una vez abierto el cobertizo, encuentran el plano del jardín.",[
        sequence("Follow the clue on the shed.",["Nia reads a note on the shed.","The note leads her to a blue pot.","She finds the spare key inside the pot.","She opens the shed with the spare key."],"La nota indica dónde buscar la llave.",["Nia paints the shed blue."]),
        sequence("Order the steps from plan to planting.",["Grandpa unfolds the plan from the drawer.","Nia checks where the sun reaches the garden.","They mark that spot on the plan.","They plant seeds in the marked spot."],"El lugar se marca después de observar el sol.",["They pick vegetables from the new seeds."])]),
      chapter("Water for the seeds","Deja de llover y el suelo se seca. Las semillas necesitan agua antes del amanecer.","Con la tubería reparada, el agua vuelve al jardín.",[
        sequence("Order the repair.",["Nia turns on the tap and sees a leak.","Grandpa turns off the tap.","Nia tightens the loose connection.","They turn the tap back on to test the repair."],"Para ajustar la tubería, primero cortan el agua.",["They water the plants before finding the leak."]),
        sequence("Follow the water to the seeds.",["Rain fills an empty barrel overnight.","In the morning, Nia fills her can from the barrel.","She waters the dry soil with the water from her can.","The soil stays damp until the next morning."],"Sigue el agua desde el barril hasta la tierra.",["Nia waits for a third night before filling the can."])]),
      chapter("The wind at night","El viento amenaza las plantas nuevas. Ordena cómo prepara Nia el jardín y qué ocurre después.","Las plantas resisten el viento y la valla queda firme.",[
        sequence("Protect the plants before the storm.",["A radio report warns of strong winds.","Nia sets short stakes beside the plants.","She ties the plants to the stakes.","The wind arrives after sunset.","At dawn, she checks that the plants are safe."],"La advertencia llega antes de que Nia prepare las plantas.",["Nia removes every stake before sunset."]),
        sequence("Rebuild the fence in order.",["They find a broken fence board after the storm.","Grandpa measures the gap between the posts.","Nia cuts a matching board with Grandpa's help.","They fix the new board in place.","Nia paints the repaired board."],"Antes de cortar, deben conocer el tamaño.",["They paint the old board before finding it."])]),
      chapter("An unexpected visitor","Un erizo queda atrapado cerca del cobertizo. La solución requiere distinguir preparación, acción y consecuencia.","El jardín abre un paso para los animales pequeños.",[
        sequence("How do they clear a safe path?",["Nia hears a noise behind the shed.","She spots a hedgehog caught behind a box.","Grandpa moves the box without touching the hedgehog.","The hedgehog walks through the open gap.","Nia leaves the gap clear for the next night."],"El erizo se mueve después de que despejan la salida.",["Nia hides a box in the gap."]),
        sequence("Put the garden work in order.",["Nia notices a second set of tracks by the gap.","She asks Grandpa to leave a doorway in the fence.","They mark the doorway's width on the wood.","Grandpa cuts the marked opening.","The next morning, tracks lead through the opening."],"Las huellas finales muestran el resultado.",["They block the doorway with stones."])]),
      chapter("Opening day","Los vecinos llegan al jardín y quieren saber qué cambió. Prepara la apertura y el cierre del diario.","El diario queda listo para nuevas historias.",[
        sequence("Prepare the opening event.",["Nia makes a list of jobs before the event.","The neighbours divide the jobs on the list.","Grandpa puts up the signs after the paths are cleaned.","Nia opens the gate when the garden is ready.","The visitors follow the signs to the seed beds."],"Los trabajos se reparten antes de completar el jardín.",["The visitors leave before the gate opens."]),
        sequence("Finish the story at sunset.",["Nia photographs the full garden during the event.","After the visitors leave, she chooses one photo.","She pastes it on the last page of her journal.","She writes a question under the photo for next season.","Grandpa closes the gate after Nia hangs the journal."],"Sigue qué sucede con la foto después de tomarla.",["Nia chooses a photo before taking any.","Grandpa closes the gate before the event starts."])])
    ],true),
    "word-puzzle-expedition":campaign("Word Puzzle Expedition","letters","forest",
      "Pip dejó un atlas inglés para sostener la expedición de Sam. El viento mezcló las letras de cada región. Reconstruye cada nombre y elige qué piezas sobran para completar la ruta.",
      "Sam completa el atlas y manda a Pip la última página. Su próximo viaje tendrá un mapa que otros exploradores puedan leer.",[
      chapter("The harbour","La lancha de Sam necesita suministros antes de partir.","Con la bolsa lista, Sam puede cruzar el puerto.",[
        puzzle("You carry it on your back.","BAG","T","La palabra empieza por B."),puzzle("A boat moves across it.","WATER","IP","Tiene dos vocales diferentes."),puzzle("It shows which way to go.","MAP","TR","Tiene una sola vocal."),puzzle("It ties the boat to the dock.","ROPE","AL","Termina en E.")]),
      chapter("The island","Las señales de la isla están rotas. Reconstruye nombres de cosas que la expedición encuentra al avanzar.","Sam llega al puente del bosque.",[
        puzzle("A bird can rest on this part of a tree.","BRANCH","EO","Empieza con BR."),puzzle("You cross a river on this.","BRIDGE","TN","La última letra es E."),puzzle("It has a shell and moves slowly.","SNAIL","RE","El grupo AI va antes de la L."),puzzle("It is land with water all around it.","ISLAND","OE","La S se escribe, aunque no suele sonar.")]),
      chapter("The weather station","Tormenta a la vista. Identifica qué está ocurriendo en el cielo.","El observatorio recibe el parte del tiempo.",[
        puzzle("It makes a loud sound during a storm.","THUNDER","OA","TH va al comienzo."),puzzle("It is a bright flash in a storm.","LIGHTNING","AO","Hay dos I y dos N."),puzzle("You open it over your head when it rains.","UMBRELLA","SI","Tiene dos L juntas."),puzzle("A moving mass of air.","WIND","PR","Empieza con WI.")]),
      chapter("The mountain camp","Sam consulta avisos en el campamento, donde faltan palabras completas.","Las instrucciones reparadas muestran un camino seguro.",[
        puzzle("Put water in the ___ before you leave.","BOTTLE","AR","Contiene dos T juntas."),puzzle("Take a ___ to see in the dark.","FLASHLIGHT","ER","Se puede dividir en FLASH y LIGHT."),puzzle("We need a warm ___ to sleep.","BLANKET","SI","Empieza por BL y termina en ET."),puzzle("Follow the ___ to reach the camp.","TRAIL","PS","Se escribe con AI.")]),
      chapter("The observatory","Busca palabras a partir del contexto de las notas de un astrónomo.","El cuaderno vuelve a tener sentido y Sam encuentra la ruta de salida.",[
        puzzle("We use this long instrument to look at distant stars.","TELESCOPE","AN","Empieza por TELE."),puzzle("An object that goes around a planet.","SATELLITE","OR","Hay dos L y dos T."),puzzle("A planet travels along this path.","ORBIT","AL","Empieza con OR."),puzzle("To look carefully at something and take notes.","OBSERVE","DI","Hay dos E.")]),
      chapter("The atlas page","La última página tiene palabras de orientación y tres piezas sobrantes en cada reto.","Sam completa y firma el atlas.",[
        puzzle("It helps you find north, south, east and west.","COMPASS","TIN","Termina con dos S."),puzzle("This tells you where to go or which way to face.","DIRECTION","PAS","Empieza por DI y termina en TION."),puzzle("The place you travel to.","DESTINATION","ERP","Tiene dos T y dos N."),puzzle("The long trip that Sam writes about in the atlas.","EXPEDITION","ARM","Comienza por EX y termina en TION.")])
    ],true),
    "radio-rescue":campaign("Radio Rescue","listen","train",
      "Maya recibe mensajes en una radio para llevar suministros a seis puestos. Escucha instrucciones en inglés y elige qué harías. Puedes repetir cada mensaje o leerlo si lo necesitas.",
      "Maya entrega todas las cajas y vuelve a la base. El equipo prepara una nueva frecuencia para la próxima expedición.",[
      chapter("Base camp","Escucha qué objetos necesita el equipo antes de salir.","La mochila y los suministros quedan listos.",[
        transmission("Bring the blue bag.","Llevar la bolsa azul.","Llevar la bolsa roja.|Llevar la bolsa azul.|Guardar la bolsa azul.","Bring significa traer o llevar hacia donde está quien habla."),
        transmission("Put the torch on the table.","Poner la linterna sobre la mesa.","Poner la taza sobre la mesa.|Poner la linterna debajo de la mesa.|Poner la linterna sobre la mesa.","Torch aquí es linterna y on indica encima."),
        transmission("Take two bottles of water.","Tomar dos botellas de agua.","Tomar tres botellas de agua.|Tomar dos botellas de agua.|Verter dos botellas de agua.","Escucha el número justo antes de bottles.")]),
      chapter("The crossroads","La radio indica el camino. Confirma qué giro corresponde a cada punto.","Maya llega a la caseta indicada.",[
        transmission("Turn left at the bridge.","Girar a la izquierda en el puente.","Girar a la derecha en el puente.|Girar a la izquierda en el puente.|Girar a la izquierda en la escuela.","Left y right indican lados opuestos."),
        transmission("Stop before the red gate.","Detenerse antes del portón rojo.","Detenerse después del portón rojo.|Abrir el portón rojo.|Detenerse antes del portón rojo.","Before indica antes."),
        transmission("The cabin is behind the tall tree.","Buscar la caseta detrás del árbol alto.","Buscar la caseta detrás del árbol alto.|Buscar la caseta delante del árbol alto.|Buscar la caseta junto al árbol pequeño.","Behind indica detrás.")]),
      chapter("The supply shelf","La responsable del puesto pide cantidades y posiciones precisas.","Las provisiones llegan a la repisa correcta.",[
        transmission("Put three cans under the bench.","Poner tres latas debajo del banco.","Poner tres latas debajo del banco.|Poner dos latas debajo del banco.|Poner tres latas sobre el banco.","Distingue three de two y under de on."),
        transmission("Leave the small box next to the door.","Dejar la caja pequeña junto a la puerta.","Dejar la caja grande junto a la puerta.|Dejar la caja pequeña junto a la puerta.|Dejar la caja pequeña detrás de la puerta.","Next to es junto a; small indica tamaño."),
        transmission("Pick up the green bag, not the grey one.","Recoger la bolsa verde.","Recoger la bolsa gris.|Recoger las dos bolsas.|Recoger la bolsa verde.","La orden principal llega antes de not.")]),
      chapter("After the storm","La humedad cambia el protocolo. Escucha negaciones y condiciones.","Maya protege los suministros sin mojar la radio.",[
        transmission("Do not open the box until you are inside.","Abrir la caja una vez dentro.","Abrir la caja afuera.|Abrir la caja una vez dentro.|Dejar la caja afuera.","Until marca hasta cuándo dura la espera."),
        transmission("If the path is wet, use the bridge.","Usar el puente si el sendero está mojado.","Usar el puente si el sendero está mojado.|Usar el sendero aunque esté mojado.|Usar el puente solo si el sendero está seco.","If presenta la condición; wet significa mojado."),
        transmission("Keep the radio dry and leave the wet bag here.","Proteger la radio y dejar la bolsa mojada aquí.","Secar la bolsa y dejar la radio aquí.|Proteger la radio y llevarse la bolsa mojada.|Proteger la radio y dejar la bolsa mojada aquí.","Hay dos instrucciones unidas por and.")]),
      chapter("Two voices","Dos puestos envían indicaciones diferentes. Escucha toda la instrucción antes de decidir.","Cada puesto recibe el paquete que pidió.",[
        transmission("Before you call Leo, give Ana the small bag.","Dar la bolsa pequeña a Ana y luego llamar a Leo.","Llamar a Leo y después dar la bolsa a Ana.|Dar la bolsa pequeña a Ana y luego llamar a Leo.|Dar la bolsa pequeña a Leo y luego llamar a Ana.","Empieza por la acción principal, no por la primera que oyes."),
        transmission("Take the box with the star to the first cabin.","Llevar la caja con estrella a la primera caseta.","Llevar la caja con estrella a la primera caseta.|Llevar la caja con estrella a la segunda caseta.|Llevar la caja sin estrella a la primera caseta.","With identifica la marca y first identifica el puesto."),
        transmission("Wait by the gate while I check the second cabin.","Esperar junto al portón mientras revisan la segunda caseta.","Revisar la segunda caseta y esperar en el portón.|Esperar dentro de la segunda caseta.|Esperar junto al portón mientras revisan la segunda caseta.","I se refiere a quien habla; Maya tiene que esperar.")]),
      chapter("The final delivery","Una última señal combina causa, dirección y orden de acciones.","Maya llega al punto de encuentro y completa la entrega.",[
        transmission("The west path is closed, so go east after you pick up the parcel.","Recoger el paquete y luego ir al este.","Ir al oeste y recoger el paquete.|Recoger el paquete y luego ir al este.|Ir al este y luego volver por el paquete.","So introduce qué hacer como consecuencia."),
        transmission("Leave the empty bag here and bring the full one back.","Dejar aquí la bolsa vacía y devolver la llena.","Devolver las dos bolsas.|Dejar aquí la bolsa vacía y devolver la llena.|Dejar aquí la bolsa llena y devolver la vacía.","Empty y full tienen significados opuestos."),
        transmission("When the light turns green, cross the bridge and meet me at the tower.","Esperar la luz verde, cruzar el puente y reunirse en la torre.","Cruzar con la luz roja y reunirse en la torre.|Esperar la luz verde, cruzar el puente y reunirse en la torre.|Esperar la luz verde y quedarse al inicio del puente.","Hay una condición y dos acciones. Escucha las tres partes.")])
    ],true)
  }};
})();
