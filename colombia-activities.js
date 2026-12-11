/* Original Chispas content. Pedagogical references, not reproduced material. */
globalThis.ChispasExplora=({act,qc,qo,qr,duo,board})=>({
  groups:[
    {key:"comprension",label:"Escucha y cuenta",title:"Historias del barrio",caption:"Escucha, entiende y ordena relatos cortos",tokens:["libro","mochila","luna"],aliases:"cuento oral escucha comprensión secuencia narración lectura"},
    {key:"matematicas-vivas",label:"Matemáticas cotidianas",title:"La tienda de Chispas",caption:"Cuenta, compara, junta y quita con dibujos",tokens:["manzana","pera","taza"],aliases:"sumar restar cantidad mercado contar comparar igual colecciones"},
    {key:"naturaleza",label:"Naturaleza",title:"Pequeños exploradores",caption:"Observa plantas, animales y el cielo",tokens:["flor","pez","nube"],aliases:"ciencias plantas jardín animales clima agua medio ambiente"},
    {key:"convivencia",label:"Emociones y convivencia",title:"Jugar en equipo",caption:"Nombra lo que sientes y practica cómo ayudar",tokens:["corazón","mano","pelota"],aliases:"emociones alegría tristeza enfado miedo calma turnos compañerismo empatía"},
    {key:"ingles",label:"Inglés",title:"First English words",caption:"Descubre colores, animales, acciones y frases cortas",tokens:["gato","pelota","libro"],aliases:"ingles english colores colors animales animals acciones actions frases sentences vocabulario bilingüe palabras"}
  ],
  games:[
    act("ca-mochila","comprension",1,"La mochila de Sara","Escucha y encuentra detalles","mochila aula cuento transición","Coloca tres objetos sobre la mesa y cuenta una historia donde aparezca uno de ellos.",["mochila","libro","taza"],[
      qc("¿Qué guardó Sara en la mochila?",["Un libro","Una taza","Una pelota"],"Un libro",{hint:"Antes de salir, Sara puso un libro en su mochila."}),
      qc("¿A dónde llevó el libro?",["Al parque","A la escuela","A la tienda"],"A la escuela",{hint:"Al llegar a la escuela, Sara sacó el libro."}),
      qc("¿Con quién miró los dibujos?",["Con su hermano","Con su vecina","Con su amiga"],"Con su amiga",{hint:"En el salón, Sara se sentó con su amiga a mirar los dibujos."})]),
    act("ca-cometa","comprension",2,"La cometa de Leo","Pon los hechos en orden","cometa brisa parque qué pasó primero relato","Dibuja tres escenas: antes, durante y después de volar la cometa.",["nube","sol","libro"],[
      qo("Ordena la historia de la cometa.",["La cometa subió","Leo salió al parque","Leo soltó un poco de hilo"],["Leo salió al parque","Leo soltó un poco de hilo","La cometa subió"],{hint:"Leo llegó al parque con su cometa. Soltó un poco de hilo y la brisa levantó la cometa."}),
      qc("¿Qué levantó la cometa?",["La brisa","La lluvia","Una silla"],"La brisa",{hint:"Leo soltó el hilo y sintió la brisa en la cara."}),
      qc("¿Por qué enrolló el hilo al final?",["Para guardar la cometa","Para mojar la cometa","Para cambiarle el color"],"Para guardar la cometa",{hint:"Llegó la hora de volver. Leo bajó la cometa y enrolló el hilo."})]),
    act("ca-parque","comprension",3,"El parque después de la lluvia","Usa las pistas del cuento","lectura inferencia rutina paraguas charcos","Mira por la ventana. Cuenta una historia de tres frases sobre lo que ves.",["nube","sol","casa"],[
      qc("¿Por qué se puso botas?",["Para no mojarse los pies","Para dormir","Para dibujar"],"Para no mojarse los pies",{hint:"Había charcos en todo el parque. Vera se puso las botas antes de salir."}),
      qc("¿Qué hizo Vera antes de salir?",["Guardó un paraguas","Recogió una piedra","Saltó un charco"],"Guardó un paraguas",{hint:"Antes de abrir la puerta, Vera guardó un paraguas. Más tarde saltó un charco."}),
      qc("¿Qué título cuenta mejor lo que pasó?",["Un paseo con charcos","La escuela de peces","El libro escondido"],"Un paseo con charcos",{hint:"Vera caminó al parque con botas. Saltó un charco y luego miró el reflejo de una nube."})]),
    act("ca-frutas","matematicas-vivas",1,"Frutas para la merienda","Cuenta hasta seis con dibujos","frutas números cantidad uno a seis tienda","Reparte una fruta de juguete o ficha por cada plato y cuenta cuántas usaste.",["pera","manzana","uva"],[
      qc("Toca cada pera y cuenta. ¿Cuántas hay?",["2","3","4"],"3",{visual:duo("pera","pera","pera")}),
      qc("¿Cuántas manzanas ves?",["3","4","5"],"5",{visual:duo("manzana","manzana","manzana","manzana","manzana")}),
      qc("¿Cuántas frutas hay, de los dos tipos juntos?",["4","6","7"],"6",{visual:duo("pera","pera","pera","manzana","manzana","manzana")})]),
    act("ca-mismo","matematicas-vivas",2,"La misma cantidad","Compara grupos y busca un empate","más menos igual comparar conteo","Pon cuatro tapas en fila. Haz otra fila con la misma cantidad, aunque queden más separadas.",["manzana","pera","círculo"],[
      qc("¿Dónde hay más frutas?",["En la fila de arriba","En la fila de abajo","Hay la misma cantidad"],"En la fila de arriba",{visual:board(["manzana","manzana","manzana","manzana"],["pera","pera","",""])}),
      qc("¿Dónde hay menos frutas?",["En la fila de abajo","En la fila de arriba","Hay la misma cantidad"],"En la fila de arriba",{visual:board(["pera","pera","",""],["manzana","manzana","manzana",""])}),
      qc("¿Cómo son las cantidades?",["Hay más arriba","Hay la misma cantidad","Hay más abajo"],"Hay la misma cantidad",{visual:board(["pera","pera","pera",""],["manzana","","manzana","manzana"])})]),
    act("ca-compra","matematicas-vivas",3,"La compra de Lina","Agrega o quita en la tienda","sumas restas concretas tienda mercado","Haz una tienda con tapas. Cuenta cuántas quedan cuando alguien se lleva una.",["manzana","pera","taza"],[
      qc("Hay 4 manzanas. Lina se lleva 1. ¿Cuántas quedan?",["2","3","5"],"3",{visual:duo("manzana","manzana","manzana","manzana"),hint:"Puedes tapar una con el dedo."}),
      qc("Hay 2 peras y llegan 3 más. ¿Cuántas hay ahora?",["4","5","6"],"5",{visual:board(["pera","pera",""],["pera","pera","pera"]),hint:"Cuenta las dos filas juntas."}),
      qc("Hay 3 tazas. ¿Cuántas faltan para tener 5?",["1","2","3"],"2",{visual:duo("taza","taza","taza"),hint:"Cuenta hacia adelante: tres, cuatro, cinco."})]),
    act("ca-jardin","naturaleza",1,"Una semilla en el jardín","Reconoce lo que necesita una planta","semilla agua luz jardín ser vivo","Con una persona adulta, siembra un fríjol y dibuja lo que cambia cada día.",["flor","sol","nube"],[
      qc("La tierra está muy seca. ¿Qué le ponemos a la planta?",["Agua","Una piedra","Un juguete"],"Agua",{visual:duo("semilla","agua")}),
      qc("¿De dónde recibe luz la planta del jardín?",["De la mochila","Del sol","Del zapato"],"Del sol",{visual:duo("sol","flor")}),
      qo("Ordena lo que hace Ana para sembrar.",["Cubre la semilla con tierra","Riega un poco","Pone la semilla en un huequito"],["Pone la semilla en un huequito","Cubre la semilla con tierra","Riega un poco"])]),
    act("ca-cielo","naturaleza",2,"Mira por la ventana","Observa y describe el clima","cielo viento nube lluvia clima tiempo","Haz un dibujo del cielo hoy y otro mañana. Cuenta qué cambió.",["nube","sol","casa"],[
      qc("Caen gotas del cielo. ¿Qué pasa?",["Llueve","Amanece","Hay neblina"],"Llueve",{visual:duo("lluvia")}),
      qc("Las hojas se mueven y no las toca nadie. ¿Qué puede moverlas?",["El viento","Una sombra","Una piedra"],"El viento",{visual:duo("viento")}),
      qc("¿Qué ilumina el cielo durante el día?",["El sol","Una mesa","Una estrella de papel"],"El sol",{hint:"El Sol ilumina nuestro entorno. Nunca lo mires directamente."})]),
    act("ca-animales","naturaleza",3,"¿Cómo se mueve?","Agrupa animales del entorno","animales medio ambiente nado alas movimiento","Elige un animal y muestra con el cuerpo cómo se desplaza.",["pez","conejo","pato"],[
      qc("¿Qué parte usa el pez para impulsarse en el agua?",["La cola","Las orejas","Las patas"],"La cola",{visual:duo("pez")}),
      qc("¿Cuál de estos animales suele moverse a saltos en tierra?",["pez","conejo","gato"],"conejo",{pict:true}),
      qc("¿Qué tienen el pato y la mariposa para volar?",["Alas","Escamas","Aletas"],"Alas",{visual:duo("pato","mariposa")})]),
    act("ca-emociones","convivencia",1,"Ponle nombre a lo que sientes","Reconoce emociones en historias","sentimientos alegría tristeza miedo identificación","Dibuja cómo te sientes hoy. Todas las emociones se pueden nombrar y escuchar.",["corazón","sol","mano"],[
      qc("A Mila le gustó tanto el juego que dijo: «¡Qué feliz estoy!». ¿Qué siente?",["Alegría","Miedo","Tristeza"],"Alegría"),
      qc("Nico extraña a su amigo y dice que tiene ganas de llorar. ¿Qué podría sentir?",["Alegría","Tristeza","Orgullo"],"Tristeza"),
      qc("Eva oye un ruido de noche y dice: «Me asusté». ¿Qué podría sentir?",["Miedo","Alegría","Calma"],"Miedo")]),
    act("ca-turnos","convivencia",2,"Todos tenemos turno","Acuerda cómo compartir un juego","compartir convivencia turnos diálogo parque","Elijan una señal para cambiar de turno al jugar con una sola pelota.",["pelota","mano","corazón"],[
      qc("Solo hay una pelota y dos personas quieren jugar. ¿Qué acuerdo sirve?",["Jugar por turnos","Esconder la pelota","Quitársela a quien la tiene"],"Jugar por turnos",{visual:duo("pelota")}),
      qc("Quieres usar el columpio que alguien está usando. ¿Qué le puedes decir?",["¿Me avisas cuando termines?","¡Quítate de ahí!","Ya no puedes jugar"],"¿Me avisas cuando termines?"),
      qc("Una amiga nueva quiere entrar al juego. ¿Qué puedes hacer?",["Explicarle cómo jugamos","Ignorarla","Cambiar las reglas para que no entre"],"Explicarle cómo jugamos")]),
    act("ca-ayuda","convivencia",3,"Una mano a tiempo","Elige cómo acompañar o pedir ayuda","escuchar ayudar frustración apoyo confianza","Practica decir «¿Quieres ayuda?» y también «No, gracias» con alguien de confianza.",["mano","corazón","libro"],[
      qc("A Eli se le cae su dibujo y se rompe. Antes de tocarlo, ¿qué le dices?",["¿Quieres que te ayude?","Eso no importa","Dame el dibujo ya"],"¿Quieres que te ayude?"),
      qc("Te enojas porque una torre se cae. ¿Qué puedes probar?",["Hacer una pausa y respirar","Empujar a quien está cerca","Romper los bloques"],"Hacer una pausa y respirar"),
      qc("Estás triste y quieres que alguien te acompañe. ¿A quién puedes acudir?",["A un adulto de confianza","A una persona desconocida","A nadie nunca"],"A un adulto de confianza")])
  ]
});

const chispasCoreExplora=globalThis.ChispasExplora;
globalThis.ChispasExplora=(engine)=>{
  const pack=chispasCoreExplora(engine),{act,qc,qo,duo,board}=engine;
  pack.games.push(
    act("ca-biblioteca","comprension",2,"La visita a la biblioteca","Distingue lugares, personajes y acciones","leer cuento biblioteca libro","Cuenta algo que ocurrió en un lugar que visitaste.",["libro","mochila","casa"],[
      qc("¿Qué buscó Emma?",["Un cuento de animales","Un balón","Una taza"],"Un cuento de animales",{hint:"Emma fue a la biblioteca y preguntó por un cuento de animales."}),
      qc("¿Quién le mostró el estante?",["La bibliotecaria","Su abuelo","Un vecino"],"La bibliotecaria",{hint:"La bibliotecaria la acompañó hasta el estante."}),
      qo("Ordena la visita de Emma.",["Escogió un cuento","Entró a la biblioteca","Abrió el cuento en casa"],["Entró a la biblioteca","Escogió un cuento","Abrió el cuento en casa"],{hint:"Emma entró, eligió un cuento y empezó a leerlo al llegar a casa."})]),
    act("ca-imaginacion","comprension",3,"El dibujo de Mar","Relaciona lo que siente un personaje con lo que pasó","cuento dibujo atención inferencia imaginar","Dibuja otra forma de compartir algo que sabes hacer.",["flor","libro","corazón"],[
      qc("¿Por qué Mar pidió otro papel?",["Para volver a dibujar","Para tapar la mesa","Para hacer una fila"],"Para volver a dibujar",{hint:"Se derramó agua sobre su dibujo. Mar pidió otro papel y volvió a pintar."}),
      qc("¿Qué cambió en el segundo dibujo?",["Agregó una flor","Borró la casa","Hizo una pelota"],"Agregó una flor",{hint:"En el segundo papel, Mar dibujó la misma casa y pintó una flor junto a la puerta."}),
      qc("¿Qué hizo al terminar?",["Mostró su dibujo","Guardó la mesa","Salió a comprar papel"],"Mostró su dibujo",{hint:"Cuando acabó, Mar se acercó a Julia para mostrarle su dibujo."})]),
    act("ca-servir","matematicas-vivas",2,"Una taza para cada persona","Asocia uno a uno","correspondencia mesa repartir contar igual sobran faltan","Pon una cuchara junto a cada plato y explica qué sobra o falta.",["taza","pera","mano"],[
      qc("Llegaron 3 personas. ¿Cuántas tazas necesitas si das una a cada persona?",["2","3","4"],"3"),
      qc("Hay 4 personas y solo 3 tazas. ¿Cuántas tazas faltan?",["1","2","3"],"1",{visual:duo("taza","taza","taza")}),
      qc("Hay 2 personas y 4 tazas. ¿Cuántas tazas sobran?",["1","2","3"],"2",{visual:duo("taza","taza","taza","taza")})]),
    act("ca-dos-cestas","matematicas-vivas",3,"Dos cestas, la misma compra","Descubre dos formas de juntar la misma cantidad","componer números sumar descomponer cestas total","Separa seis tapas en dos grupos. Prueba dos formas de hacerlo.",["pera","manzana","uva"],[
      qc("Hay 4 manzanas arriba y 1 abajo. ¿Cuántas hay en total?",["4","5","6"],"5",{visual:board(["manzana","manzana","manzana","manzana"],["manzana","","",""])}),
      qc("Hay 3 peras arriba y 2 abajo. ¿Cuántas hay en total?",["3","4","5"],"5",{visual:board(["pera","pera","pera"],["pera","pera",""])}),
      qc("Para juntar 6 frutas tienes 2 en una cesta. ¿Cuántas van en la otra?",["3","4","5"],"4",{visual:duo("pera","pera")})]),
    act("ca-agua","naturaleza",2,"¿Dónde fue el agua?","Anticipa cambios del agua","clima naturaleza agua evaporación hielo cuidado","Con una persona adulta, deja un cubo de hielo en un plato y dibuja qué queda después.",["agua","hielo","charco"],[
      qc("Hay un cubo de hielo en el plato. Con el calor, ¿en qué se convierte?",["En agua líquida","En arena","En una piedra"],"En agua líquida",{visual:duo("hielo")}),
      qc("Un charco recibe sol varias horas. ¿Qué puede pasar?",["Se hace más pequeño","Se convierte en una flor","Se vuelve una piedra"],"Se hace más pequeño",{visual:duo("charco")}),
      qc("Mientras te enjabonas las manos, ¿cómo puedes cuidar el agua?",["Cerrar la llave","Abrir más la llave","Dejar correr el agua"],"Cerrar la llave",{visual:duo("llave de agua","jabón")}),
      qc("¿Cuál de estos dibujos muestra agua líquida?",["agua","hielo","llave de agua"],"agua",{pict:true})]),
    act("ca-pistas","naturaleza",3,"Pistas del parque","Usa pistas para explicar lo que observas","observar naturaleza hoja ave flor pistas","Con una persona adulta, mira un árbol del barrio y dibuja dos detalles sin arrancarlos.",["flor","pato","nube"],[
      qc("Ves flores y tallos creciendo junto al camino. ¿Qué estás mirando?",["Plantas","Sombras","Juguetes"],"Plantas"),
      qc("Ves plumas, pico y alas. ¿A qué animal corresponden estas pistas?",["A un ave","A un pez","A un conejo"],"A un ave"),
      qc("Quieres ver si una planta cambió desde ayer. ¿Qué te sirve más?",["Comparar dos dibujos de la misma planta","Cambiarla de lugar sin mirarla","Escoger otra planta cualquiera"],"Comparar dos dibujos de la misma planta")]),
    act("ca-pausa","convivencia",2,"Una pausa para volver a jugar","Practica qué hacer cuando te frustras","calma respirar pausa frustración emociones","Ensaya una pausa: apoya los pies, respira suave y luego di lo que necesitas.",["corazón","mano","nube"],[
      qc("No te sale el dibujo y te estás enojando. ¿Qué puedes hacer primero?",["Hacer una pausa","Romper el lápiz","Gritarle al compañero"],"Hacer una pausa"),
      qc("¿Qué frase te ayuda a pedir apoyo?",["¿Me muestras cómo empezaste?","¡Hazlo todo por mí ya!","No quiero que nadie juegue"],"¿Me muestras cómo empezaste?"),
      qc("Ya estás más tranquilo. ¿Cómo puedes intentarlo otra vez?",["Hacer un paso a la vez","Tirar la hoja de otra persona","Apurar a todos"],"Hacer un paso a la vez")]),
    act("ca-acuerdos","convivencia",3,"Un acuerdo para el recreo","Busca una solución que incluya a todos","resolución conflictos acuerdo hacer equipo recreo","En familia o en clase, inventen dos reglas para cuidar un juego compartido.",["pelota","corazón","mano"],[
      qc("Dos grupos quieren usar la cancha. ¿Qué solución les da tiempo a ambos?",["Usarla por turnos","Que nunca juegue el otro grupo","Esconder el balón"],"Usarla por turnos"),
      qc("Alguien no entiende la regla. ¿Qué puede hacer el grupo?",["Explicarla con un ejemplo","Dejarlo fuera","Jugar más rápido"],"Explicarla con un ejemplo"),
      qc("Al final quedan materiales en el piso. ¿Qué harían como equipo?",["Recogerlos entre todos","Dejarlos tirados","Pedir que recoja quien llegó último"],"Recogerlos entre todos")])
  );
  pack.games.push(
    act("ca-english-colors","ingles",1,"Colors: pinta con palabras","Reconoce colores por su nombre en inglés","colores colors red blue green yellow vocabulario inglés","Haz cuatro tarjetas con los colores del juego. Dibuja un objeto de cada color y escribe su palabra en inglés.",["sol","manzana","pelota"],[
      qc("Mira la muestra roja. ¿Cómo se dice «rojo» en inglés?",["red","blue","green"],"red",{visual:duo("rojo")}),
      qc("Mira la muestra azul. ¿Cómo se dice «azul» en inglés?",["green","blue","yellow"],"blue",{visual:duo("azul")}),
      qc("Mira la muestra verde. ¿Cómo se dice «verde» en inglés?",["blue","yellow","green"],"green",{visual:duo("verde")}),
      qc("Mira la muestra amarilla. ¿Cómo se dice «amarillo» en inglés?",["yellow","red","blue"],"yellow",{visual:duo("amarillo")})]),
    act("ca-english-animals","ingles",1,"Animals: ¿quién se asoma?","Asocia cuatro animales con su nombre en inglés","animales animals cat dog fish duck mascota vocabulario inglés","Dibuja un animal del juego. Escribe su nombre en inglés y prueba a encontrarlo entre cuatro tarjetas.",["gato","perro","pato"],[
      qc("¿Cómo se dice «gato» en inglés?",["dog","cat","fish"],"cat",{visual:duo("gato")}),
      qc("¿Cómo se dice «perro» en inglés?",["duck","fish","dog"],"dog",{visual:duo("perro")}),
      qc("¿Cómo se dice «pez» en inglés?",["fish","cat","duck"],"fish",{visual:duo("pez")}),
      qc("¿Cómo se dice «pato» en inglés?",["dog","duck","cat"],"duck",{visual:duo("pato")})]),
    act("ca-english-actions","ingles",2,"Actions: haz el movimiento","Relaciona lo que puedes hacer con palabras en inglés","acciones actions run jump swim clap movimiento vocabulario inglés","Haz los cuatro movimientos del juego sin hablar. Después, elige la tarjeta en inglés que va con cada uno.",["correr","saltar","nadar"],[
      qc("¿Cómo se dice «correr» en inglés?",["jump","clap","run"],"run",{visual:duo("correr")}),
      qc("¿Cómo se dice «saltar» en inglés?",["jump","swim","run"],"jump",{visual:duo("saltar")}),
      qc("¿Cómo se dice «nadar» en inglés?",["clap","swim","jump"],"swim",{visual:duo("nadar")}),
      qc("¿Cómo se dice «aplaudir» en inglés?",["run","swim","clap"],"clap",{visual:duo("aplaudir")})]),
    act("ca-english-sentences","ingles",3,"My first sentences","Combina palabras conocidas en frases cortas","frases sentences i see a red ball i can swim gato inglés","Escoge una frase del juego, copia sus palabras en tarjetas y ordénalas debajo de tu dibujo.",["libro","gato","pelota"],[
      qc("¿Qué frase dice «Veo un gato»?",["I see a dog.","I see a cat.","I see a fish."],"I see a cat.",{visual:duo("gato")}),
      qc("¿Qué frase dice «Puedo nadar»?",["I can swim.","I can run.","I can clap."],"I can swim.",{visual:duo("nadar")}),
      qc("¿Qué frase dice «Veo una pelota roja»?",["I see a blue ball.","I see a green ball.","I see a red ball."],"I see a red ball.",{visual:duo("pelota roja")}),
      qc("¿Qué frase dice «Puedo saltar»?",["I can clap.","I can jump.","I can run."],"I can jump.",{visual:duo("saltar")})])
  );
  // The scene is editorial content, not decoration selected from a category.
  for(const game of pack.games){
    game.questions=game.questions.map(q=>q.kind==="order"?{...q,slot:"Toca las acciones en el orden en que ocurrieron."}:q);
  }
  pack.games.sort((a,b)=>a.level-b.level);
  return pack;
};
