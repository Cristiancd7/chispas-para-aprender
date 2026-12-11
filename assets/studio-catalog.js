(() => {
"use strict";
const item=(prompt,options=[],answer="",extra={})=>({prompt,options,answer,...extra});
const pairs=[item("Sol",[],"Estrella que ilumina la Tierra"),item("Luna",[],"Satélite de la Tierra"),item("Nube",[],"Conjunto de gotitas de agua"),item("Lluvia",[],"Agua que cae del cielo")];
const words=[item("Ilumina el día",[],"SOL"),item("La vemos de noche",[],"LUNA"),item("Lugar cubierto de árboles",[],"BOSQUE"),item("Vuela y tiene plumas",[],"AVE")];
const quiz=[item("¿Qué necesita una planta para crecer?",["Agua","Papel","Una linterna"],"Agua"),item("¿Qué parte absorbe el agua?",["La flor","La raíz","El fruto"],"La raíz"),item("¿Qué parte suele ser verde?",["La hoja","La semilla","La raíz"],"La hoja")];
const yesno=[item("La Tierra gira alrededor del Sol.",[],"Verdadero"),item("Las plantas crecen mejor sin agua.",[],"Falso"),item("La Luna es un satélite natural.",[],"Verdadero")];
const sort=[item("Pera",["Fruta","Animal"],"Fruta"),item("Conejo",["Fruta","Animal"],"Animal"),item("Uva",["Fruta","Animal"],"Fruta"),item("Gato",["Fruta","Animal"],"Animal")];
const order=[item("Forma una oración con estas piezas.",["La tortuga","camina","despacio"]),item("Ordena las palabras.",["El gato","duerme","en el sillón"])];
const features=[item("Cielo de día",[],"Sol"),item("Cielo de noche",[],"Luna"),item("Cuando llueve",[],"Agua"),item("Después de la lluvia",[],"Arcoíris")];
const choice=(prompt,options,answer)=>item(prompt,options,answer);
const topics={
 "quiz-show":[choice("¿Cuántas ruedas tienen dos bicicletas?",["Dos","Cuatro","Seis"],"Cuatro"),choice("¿Qué número sigue a siete?",["Ocho","Cinco","Nueve"],"Ocho"),choice("¿Cuántas patas tienen dos gatos?",["Cuatro","Ocho","Diez"],"Ocho")],
 maze:[choice("¿Por cuál salida cruzas un río sin mojarte?",["Puente","Pozo","Charco"],"Puente"),choice("¿Qué usas para ver en un túnel oscuro?",["Linterna","Bufanda","Cuchara"],"Linterna"),choice("¿Qué señal indica por dónde salir?",["Flecha","Círculo sin marca","Cuadrado vacío"],"Flecha")],
 moles:[choice("Atrapa la palabra que empieza por M.",["Mesa","Luna","Pato"],"Mesa"),choice("Atrapa la palabra que empieza por S.",["Oso","Sol","Casa"],"Sol"),choice("Atrapa la palabra que empieza por L.",["Flor","Mano","Luna"],"Luna")],
 plane:[choice("¿Qué flota en el cielo y puede traer lluvia?",["Nube","Piedra","Hoja de papel"],"Nube"),choice("¿Qué alumbra la Tierra durante el día?",["Luna","Sol","Linterna"],"Sol"),choice("¿Cuál es el satélite natural de la Tierra?",["Sol","Luna","Cometa"],"Luna")],
 balloons:[choice("Elige el globo con el nombre del color del cielo despejado.",["Azul","Verde","Rojo"],"Azul"),choice("¿Qué color tiene la piel de una fresa madura?",["Rojo","Azul","Amarillo"],"Rojo"),choice("Elige el color de una hoja fresca.",["Morado","Verde","Rojo"],"Verde")],
 wager:[choice("¿Cuántos días tiene una semana?",["Cinco","Siete","Diez"],"Siete"),choice("¿Cuántos lados tiene un cuadrado?",["Tres","Cuatro","Seis"],"Cuatro"),choice("¿Cuántos minutos tiene una hora?",["Treinta","Sesenta","Cien"],"Sesenta")],
 fruit:[choice("¿Qué fruta tiene una corona de hojas?",["Piña","Pera","Uva"],"Piña"),choice("¿Cuál crece en racimos de bolitas?",["Manzana","Uva","Mango"],"Uva"),choice("¿Qué fruta es curva y tiene una cáscara fácil de pelar?",["Pera","Banano","Manzana"],"Banano")],
 pond:[choice("¿Qué animal empieza su vida como renacuajo?",["Rana","Pato","Tortuga"],"Rana"),choice("¿Cuál de estos animales tiene plumas?",["Pez","Pato","Rana"],"Pato"),choice("¿Qué planta tiene hojas que flotan en el estanque?",["Nenúfar","Cactus","Palmera"],"Nenúfar")],
 "video-quiz":[choice("Mira la parte rosada. ¿Qué ves?",["Una flor","Una nube","Una pelota"],"Una flor"),choice("Mira las partes verdes que salen a los lados. ¿Qué son?",["Raíces","Hojas","Piedras"],"Hojas"),choice("Mira lo que está dentro de la tierra. ¿Qué parte es?",["Flor","Hoja","Raíz"],"Raíz")]
};
const image="assets/studio-planta.svg";
const defs=[
 ["anagram","Letras revueltas","Ordena letras para descubrir una palabra.",0,"language","Ab","word",words],
 ["wheel","Giro de ideas","Gira una ruleta y descubre una consigna al azar.",0,"class","◔","deck",features],
 ["boxes","Cajas sorpresa","Abre cajas para descubrir lo que esconden.",0,"class","◇","deck",features],
 ["reorder","Frases en orden","Arma oraciones colocando las piezas en secuencia.",0,"language","→","order",order],
 ["quiz","Pregunta y elige","Elige una respuesta entre varias opciones.",0,"class","?","choice",quiz],
 ["sort","Cada cosa en su lugar","Clasifica cada elemento en la categoría correcta.",0,"logic","▦","choice",sort],
 ["match","Conexiones","Une palabras con sus pistas o definiciones.",0,"language","↔","pair",pairs],
 ["flash","Tarjetas de estudio","Descubre el reverso de cada tarjeta.",0,"language","▤","pair",pairs],
 ["draw-cards","Mazo sorpresa","Saca al azar una carta de un mazo.",0,"class","▱","deck",features],
 ["cloze","La palabra que falta","Completa oraciones con una o más piezas.",0,"language","…","cloze",[item("La [___] brilla de noche.",["Luna","pan","mesa"],"Luna"),item("La [___] absorbe agua.",["flor","raíz","nube"],"raíz")]],
 ["quiz-show","Gran reto","Juega rondas contrarreloj con comodines y un reto extra.",0,"action","★","choice",topics["quiz-show"]],
 ["clear-match","Encuentra y retira","Retira cada pareja al unirla correctamente.",0,"logic","⊞","pair",pairs],
 ["hangman","Rescata la palabra","Revela letras antes de agotar los intentos.",1,"language","A?","word",words],
 ["memory","Parejas escondidas","Voltea dos fichas y encuentra las que van juntas.",1,"logic","▩","pair",[item("Sol",[],"Sale de día"),item("Luna",[],"Satélite natural de la Tierra"),item("Agua",[],"La bebemos cuando hay sed"),item("Nube",[],"Flota en el cielo")]],
 ["flip-cards","Mural de tarjetas","Explora un tablero de tarjetas con dos caras.",1,"class","▥","pair",pairs],
 ["word-search","Palabras escondidas","Encuentra palabras en una cuadrícula.",1,"language","▦","word",words],
 ["diagram","Pines sobre un dibujo","Pon etiquetas en lugares concretos de una imagen.",1,"logic","⊙","diagram",[item("Señala las partes de la planta",["Flor","Hoja","Raíz"],"Flor",{image,labels:[{text:"Flor",x:50,y:28},{text:"Hoja",x:59,y:55},{text:"Raíz",x:54,y:82}]})]],
 ["crossword","Palabras cruzadas","Completa un crucigrama con pistas.",1,"language","⊞","word",[item("Luz del día",[],"SOL"),item("Mueble para dormir",[],"CAMA"),item("Bebida del grifo",[],"AGUA"),item("Satélite de la Tierra",[],"LUNA")]],
 ["maze","Laberinto de respuestas","Camina por el tablero hasta la salida correcta.",1,"action","┘","choice",topics["maze"]],
 ["mosaic","Misterio por descubrir","Adivina antes de que la imagen se revele completa.",1,"logic","▧","image",[item("¿Qué aparece detrás del mosaico?",["Una planta","Una nube","Una casa"],"Una planta",{image})]],
 ["true-false","Verdad a toda velocidad","Decide si cada afirmación es verdadera o falsa en tiempo limitado.",1,"action","✓","tf",yesno],
 ["moles","Topos curiosos","Toca los topitos con la respuesta correcta al salir.",1,"action","✦","choice",topics["moles"]],
 ["plane","Piloto de respuestas","Vuela por el carril de la opción correcta.",1,"action","▲","choice",topics["plane"]],
 ["balloons","Globos con palabras","Revienta el globo que coincide con la pista.",1,"action","◉","choice",topics["balloons"]],
 ["sequence","Antes y después","Organiza pasos, escenas o acontecimientos.",1,"logic","↝","order",[item("Ordena el ciclo de una planta.",["Sembrar","Regar","Germinar","Crecer"]),item("Ordena tu rutina.",["Levantarse","Lavarse los dientes","Desayunar"])]],
 ["observe","Ojos atentos","Mira los elementos y recuerda cuáles viste.",1,"logic","◌","observe",[item("Flor",["Martillo","Taza"],"Flor"),item("Mariposa",["Zapato","Lápiz"],"Mariposa"),item("Abeja",["Plato","Puerta"],"Abeja")]],
 ["wager","Decide cuántos puntos","Elige cuántos puntos valdrá tu respuesta.",1,"action","±","choice",topics["wager"]],
 ["magnets","Imanes de palabras","Combina palabras como fichas magnéticas.",1,"language","∩","order",order],
 ["fruit","Frutas en vuelo","Atrapa la respuesta correcta mientras se mueve.",1,"action","●","choice",topics["fruit"]],
 ["math","Laboratorio de números","Genera ejercicios de suma, resta o multiplicación.",1,"logic","＋","math",[]],
 ["binary","¿Van juntos?","Decide si dos elementos forman una pareja válida.",1,"logic","≟","tf",[item("Perro y cachorro",[],"Verdadero"),item("Pájaro y aleta",[],"Falso"),item("Pez y aleta",[],"Verdadero")]],
 ["quick-sort","Clasifica al vuelo","Decide a qué grupo pertenece cada elemento, sin perder ritmo.",1,"action","↯","choice",sort],
 ["spell","Deletrea la palabra","Arma la palabra con letras, o escríbela.",1,"language","Aa","word",words],
 ["write","Escribe tu respuesta","Responde con tus propias palabras a una consigna.",1,"language","✎","word",words],
 ["jigsaw","Armemos el dibujo","Intercambia piezas para reconstruir una ilustración.",1,"logic","◇","puzzle",[item("Arma el dibujo de la planta",[],"",{image})]],
 ["pond","Salto de rana","Escoge el nenúfar correcto para cruzar el estanque.",1,"action","●","choice",topics["pond"]],
 ["letter-wheel","Ronda de letras","Resuelve una pista por letra y vuelve a las pendientes.",1,"language","AZ","wheel-letters",[item("Brilla en el cielo de día",[],"Sol",{letter:"S"}),item("Satélite de la Tierra",[],"Luna",{letter:"L"}),item("Cae de las nubes",[],"Agua",{letter:"A"})]],
 ["video-quiz","Video con pausas","Detén un video en el segundo exacto para preguntar.",1,"class","▶","video",topics["video-quiz"].map((x,i)=>({...x,time:(i+1)*2,video:"assets/studio-planta.mp4"}))],
 ["dictation","Escucha y escribe","Reproduce una palabra o frase para escribirla.",1,"language","♪","dictation",[item("Escucha la palabra.",[],"mariposa",{lang:"es-CO"}),item("Escucha la frase.",[],"La planta necesita agua.",{lang:"es-CO"})]],
 ["slides","Presentación ilustrada","Organiza el contenido en diapositivas breves.",0,"class","▣","slides",[item("Las flores",[],"Algunas plantas tienen flores.",{image}),item("Las raíces",[],"Absorben agua del suelo.")]],
 ["dialogue","Historias a dos voces","Organiza turnos de conversación para leer o escuchar.",0,"class","«»","dialogue",[item("¿Qué necesita nuestra planta para crecer?",[],"",{speaker:"Lina",lang:"es-CO"}),item("Luz, agua y tiempo para crecer.",[],"",{speaker:"Tomás",lang:"es-CO"})]]

];
const types=Object.fromEntries(defs.map(([id,title,description,tier,group,glyph,mode,examples])=>[id,{id,title,description,tier,group,glyph,mode,examples}]));
window.ChisStudioCatalog=Object.freeze({types,groups:{language:"Lectura y lenguaje",logic:"Lógica y memoria",class:"Para la clase",action:"Juegos de acción"},image});
})();
