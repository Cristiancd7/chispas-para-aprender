(() => {
  "use strict";
  const {games}=window.ChispasCampaigns;
  const {stories}=window.ChispasCaptions;
  function register(id,title,type,theme,intro,ending,chapters) {
    games[id]={
      title,type,theme,english:true,intro:intro[1],finale:ending[1],
      chapters:chapters.map(([name,story,ending,tasks])=>({name,story:story[1],ending:ending[1],tasks}))
    };
    stories[id]={
      intro:intro[0],finale:ending[0],
      chapters:chapters.map(([title,story,ending])=>({title,story:story[0],ending:ending[0]}))
    };
  }
  function puzzle(scene,cols,rows,question,translation,answer,options) {
    return {scene,cols,rows,question,translation,answer,options,
      clue:"Put the picture together. Then answer the question.",
      es:"Arma la imagen y responde la pregunta. Arrastra una pieza o tócala y elige su lugar."};
  }
  register("picture-puzzle","Picture Puzzle","jigsaw","forest",
    ["A gust of wind scattered the pictures in Luna’s atlas. Put them back together and spot the clues in each scene.",
     "El viento desordenó las imágenes del atlas de Luna. Arma cada escena y descubre sus pistas."],
    ["The atlas is complete! Luna can finally show her friends the whole journey.",
     "¡El atlas está completo! Luna ya puede mostrarles a sus amigos todo el viaje."],[
    ["The harbour",["A little boat is waiting. Find the sails to begin the journey.","Un barco espera en el puerto. Encuentra las velas para iniciar el viaje."],
      ["The wind fills the sails. The island is just ahead.","El viento llena las velas. La isla está cerca."],
      [puzzle(4,3,2,"What colour is the boat’s hull?","¿De qué color es el casco del barco?","Red",["Red","Blue","Green"])]],
    ["The forest",["A new friend is hiding by the map. Look for a flash of orange.","Un nuevo amigo se esconde junto al mapa. Busca un destello naranja."],
      ["The fox shows Luna the path to a garden.","El zorro le muestra a Luna el camino al jardín."],
      [puzzle(0,4,3,"What is the fox wearing?","¿Qué lleva puesto el zorro?","A scarf",["A scarf","A hat","Glasses"])]],
    ["The garden",["A robin lands near the flowers. Look for the tool it has found.","Un petirrojo aterriza entre las flores. Busca la herramienta que encontró."],
      ["The robin sings until the first stars appear.","El petirrojo canta hasta que aparecen las primeras estrellas."],
      [puzzle(3,5,3,"What is the bird sitting on?","¿Sobre qué está posado el pájaro?","A watering can",["A watering can","A shovel","A fence"])]],
    ["Night lights",["Tiny lights flicker above the water and lead Luna deeper into the woods.","Unas lucecitas sobre el agua guían a Luna hacia el bosque."],
      ["The lights lead to a library hidden in the trees.","Las luces llevan a una biblioteca escondida entre los árboles."],
      [puzzle(1,5,4,"What makes the lights above the pond?","¿Qué produce las luces sobre el estanque?","Fireflies",["Fireflies","Candles","Lanterns"])]],
    ["The library",["The librarian can read even the smallest clues. What does he use?","El bibliotecario puede leer hasta las pistas más pequeñas. ¿Qué usa?"],
      ["The owl finds a campsite on the next page.","El búho encuentra un campamento en la siguiente página."],
      [puzzle(2,6,4,"What does the owl hold?","¿Qué sostiene el búho?","A magnifying glass",["A magnifying glass","A compass","A mirror"])]],
    ["The camp",["A ranger is waiting for a radio call. Find the camp before sunset.","Un guardabosques espera una llamada. Encuentra el campamento antes del anochecer."],
      ["The ranger calls the balloon team.","El guardabosques llama al equipo de los globos."],
      [puzzle(5,6,5,"Which animal is using the radio?","¿Qué animal usa la radio?","A raccoon",["A raccoon","A fox","An owl"])]],
    ["Up in the air",["The balloons lift off at sunrise. Follow the biggest one.","Los globos despegan al amanecer. Sigue al más grande."],
      ["From above, Luna spots the coral reef.","Desde arriba, Luna divisa el arrecife de coral."],
      [puzzle(6,7,5,"Which two colours are on the biggest balloon?","¿Qué dos colores tiene el globo más grande?","Blue and yellow",["Blue and yellow","Pink and red","Green and white"])]],
    ["The coral reef",["Dive under the waves. A sea turtle will guide you.","Sumérgete bajo las olas. Una tortuga marina te guiará."],
      ["The turtle swims towards the coast below the observatory.","La tortuga nada hacia la costa al pie del observatorio."],
      [puzzle(7,8,6,"What swims beside the turtle?","¿Qué nada junto a la tortuga?","Orange fish",["Orange fish","Blue whales","White seals"])]],
    ["Above the clouds",["The final page shows the night sky. Find the instrument that brings the stars closer.","La última página muestra el cielo nocturno. Busca el instrumento que acerca las estrellas."],
      ["Luna looks through the telescope and sees a new constellation.","Luna mira por el telescopio y ve una nueva constelación."],
      [puzzle(8,8,8,"Which instrument points at the sky?","¿Qué instrumento apunta al cielo?","A telescope",["A telescope","A microscope","A camera"])]]
  ]);
  function flight(clue,es,answer,other) {
    return {clue,es,answer,options:[answer,...other.split("|")]};
  }
  register("sky-courier","Sky Courier","balloons","story",
    ["Choose the right balloon to deliver each letter before the festival.","Elige el globo correcto para entregar cada carta antes del festival."],
    ["Every letter has arrived. The festival lights fill the valley.","Llegaron todas las cartas. Las luces del festival llenan el valle."],[
    ["Lift off",["Start with the colours on the envelopes.","Empieza con los colores de los sobres."],
      ["Three letters reach the village.","Tres cartas llegan a la aldea."],[
      flight("Find the colour of a clear daytime sky.","Busca el color del cielo despejado de día.","Blue","Green|Red"),
      flight("Pick the colour of a ripe banana.","Elige el color de una banana madura.","Yellow","Purple|Blue"),
      flight("Choose the colour you get when you mix blue and yellow paint.","Busca el color que resulta de mezclar pintura azul y amarilla.","Green","Red|Orange")]],
    ["The valley",["Match the actions with the messages from the valley.","Relaciona las acciones con los mensajes del valle."],
      ["The wind carries the balloons over the hills.","El viento lleva los globos sobre las colinas."],[
      flight("Which action do you use to move through water?","¿Qué acción te permite moverte por el agua?","Swim","Climb|Fly|Write"),
      flight("Choose the opposite of open.","Busca lo contrario de abrir.","Close","Start|Take|Push"),
      flight("Which word means to speak very quietly?","¿Qué palabra significa hablar muy bajito?","Whisper","Shout|Sing|Laugh")]],
    ["Storm clouds",["Read the message and find the word that fits.","Lee el mensaje y busca la palabra que encaja."],
      ["The last balloon flies safely through the clouds.","El último globo atraviesa las nubes a salvo."],[
      flight("Yesterday, the balloon flew high. Which word tells us when?","Ayer el globo voló alto. ¿Qué palabra indica cuándo?","Yesterday","Balloon|Flew|High"),
      flight("Choose a word that means the same as very big.","Elige una palabra que signifique muy grande.","Huge","Tiny|Quiet|Quick"),
      flight("What do you take when it rains to stay dry?","¿Qué usarías cuando llueve para mantenerte seco?","Umbrella","Soap|Pencil|Spoon")]],
    ["Night delivery",["Finish the final messages for the festival.","Completa los últimos mensajes del festival."],
      ["The town receives the last invitation.","El pueblo recibe la última invitación."],[
      flight("The letters arrived late because of the storm. What caused the delay?","Las cartas llegaron tarde por la tormenta. ¿Qué causó el retraso?","The storm","The letters|The festival|The town"),
      flight("The wind stopped, so the pilot waited. What happened first?","El viento paró y el piloto esperó. ¿Qué pasó primero?","The wind stopped","The pilot waited|It rained|The sun set"),
      flight("Which sentence says the delivery is already complete?","¿Qué frase indica que la entrega ya terminó?","We delivered it.","We will deliver it.|We can deliver it.|Please deliver it.")]]
  ]);
  function route(steps) {
    const names={U:["up","arriba"],D:["down","abajo"],L:["left","a la izquierda"],R:["right","a la derecha"]};
    const directions=[...steps].map(key=>names[key]);
    return {steps,clue:"Swim "+directions.map(pair=>pair[0]).join(", ")+".",
      es:"Nada un espacio por paso. "+directions.map(pair=>pair[1]).join(", ")+"."};
  }
  register("reef-routes","Reef Routes","reef","fireflies",
    ["Help Shelly the turtle follow the directions to the pearl reef.","Ayuda a la tortuga Shelly a seguir las indicaciones para llegar al arrecife de las perlas."],
    ["Shelly found the pearls and drew a safe route home.","Shelly encontró las perlas y dibujó una ruta segura de regreso."],[
    ["Shallow water",["Swim one square for each direction.","Avanza una casilla por cada indicación."],
      ["Shelly reaches the first reef.","Shelly llega al primer arrecife."],["RU","UL","DRU"].map(route)],
    ["Coral arches",["Listen to the whole route before you move.","Escucha la ruta completa antes de moverte."],
      ["A coral arch opens onto the lagoon.","Un arco de coral da paso a la laguna."],["LURR","RDDL","UULLD"].map(route)],
    ["The lagoon",["Follow the bends through the lagoon.","Sigue las curvas de la laguna."],
      ["Shelly sees the light of the pearls.","Shelly ve el brillo de las perlas."],["LLDRD","RRULLU","DRUURD"].map(route)],
    ["Pearl reef",["Remember every turn to reach the pearl.","Recuerda cada giro para llegar a la perla."],
      ["The final pearl shines in the sand.","La última perla brilla en la arena."],["ULDRRDU","RDLLDRR","LLUURRDR"].map(route)]
  ]);
})();
