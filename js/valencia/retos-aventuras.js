// retos-aventuras.js
// Estructura centralizada de retos para todas las aventuras y todos los idiomas
// Cada aventura contiene un objeto por idioma, que a su vez contiene el array de retos correspondiente

export const RETOS_AVENTURAS = {
    Aventura1: {
        es: [
            // Array de retos Aventura1 ESPAÑOL
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av1-es",
                tipo: "opcion",
                pregunta: "¿Cuántas aventuras pueden hacerse con València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av1-es",
                tipo: "opcion",
                pregunta: "¿Es buen momento para comenzar su aventura?",
                opciones: ["Sí", "No"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av1-es",
                tipo: "opcion",
                pregunta: "Aquí va el primero de sus retos, este es facilito. ¿Sabría decirme cómo se llaman estas torres?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av1-es",
                tipo: "opcion",
                pregunta: "En la cumbre de las torres ondea la bandera de Valencia. Sus colores son el rojo, el amarillo y… ¿cuál más?",
                opciones: ["Violeta", "Verde", "Azul"],
                correctas: ["Azul"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av1-es",
                tipo: "texto",
                pregunta: "¿Sabría decirme el nombre de la calle?",
                correctas: ["Calle Muro de Santa Ana"]
            },
            {
                reto: 6,
                id: "R6-Av1-es",
                tipo: "opcion",
                pregunta: "¿Qué porta San Lorenzo en la mano?",
                opciones: ["Una paloma", "Una cuchara", "Una parrilla"],
                correctas: ["Una parrilla"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av1-es",
                tipo: "opcion",
                pregunta: "¿Con qué mano sujeta Neptuno la cornucopia de la abundancia?",
                opciones: ["Izquierda", "Derecha"],
                correctas: ["Derecha"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av1-es",
                tipo: "texto",
                pregunta: "¿Cuántas figuras rodean la fuente?",
                correctas: ["8"]
            },
            {
                reto: 9,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 10,
                id: "R10-Av1-es",
                tipo: "opcion",
                pregunta: "¿Qué figura esculpida puede verse en el marco del retablo?",
                opciones: ["Un dragón", "Un murciélago", "Una corona"],
                correctas: ["Una corona"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av1-es",
                tipo: "opcion-multiple",
                pregunta: "¿Qué puede verse dentro?",
                opciones: ["Un altar", "Una bandera", "Una espada"],
                correctas: ["Un altar", "Una bandera"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av1-es",
                tipo: "texto",
                pregunta: "Sobre esta puerta hay una placa conmemorativa. ¿En qué año fue expuesta dicha placa?",
                correctas: ["1952"]
            },
            {
                reto: 13,
                id: "R13-Av1-es",
                tipo: "texto",
                pregunta: "¿En qué año se edificó esta finca? ¡Pista! Mire en la parte superior de la fachada.",
                correctas: ["1906"]
            },
            {
                reto: 14,
                id: "R14-Av1-es",
                tipo: "opcion",
                pregunta: "¿Qué puede verse dentro?",
                opciones: ["Una plaza de toros", "Unos baños romanos", "Una estación de metro"],
                correctas: ["Unos baños romanos"],
                multiple: false
            },
            {
                reto: 15,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 16,
                id: "R16-Av1-es",
                tipo: "opcion",
                pregunta: "¿Sabría determinar qué geometría tiene?",
                opciones: ["Hexagonal", "Octogonal", "Cuadrangular"],
                correctas: ["Octogonal"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av1-es",
                tipo: "texto",
                pregunta: "¿Cuántos arcos componen la puerta?",
                correctas: ["6"]
            },
            {
                reto: 18,
                id: "R18-Av1-es",
                tipo: "opcion",
                pregunta: "¿Recuerda qué animal corona el escudo municipal?",
                opciones: ["Un dragón", "Un murciélago", "Un caballo"],
                correctas: ["Un murciélago"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av1-es",
                tipo: "opcion",
                pregunta: "¡Preste atención a la fachada de la primera torre! ¿Qué fruta cítrica natural de Valencia decora la fachada?",
                opciones: ["Limones", "Pomelos", "Naranjas"],
                correctas: ["Naranjas"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-03",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-03"
            },
            {
                reto: 21,
                id: "R21-Av1-es",
                tipo: "texto",
                pregunta: "¿Sabría decirme qué comercio alberga dicho edificio?",
                correctas: ["?"]
            },
            {
                reto: 22,
                id: "R22-Av1-es",
                tipo: "opcion-multiple",
                pregunta: "Sobre la entrada principal, en un arco de medio punto, figuras alegóricas representan a los cinco continentes. ¿Qué porta la figura central?",
                opciones: ["Una antorcha", "Una espada", "Una corona"],
                correctas: ["Una antorcha", "Una espada"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av1-es",
                tipo: "opcion",
                pregunta: "¿Qué porta la figura en la mano?",
                opciones: ["Una balanza", "Un libro", "Una pluma"],
                correctas: ["Una balanza"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av1-es",
                tipo: "texto",
                pregunta: "¿Cuántas plantas tiene el edificio, contando la planta baja?",
                correctas: ["10"]
            },
            {
                reto: 25,
                id: "R25-Av1-es",
                tipo: "opcion",
                pregunta: "Busque la vidriera con los colores de la Senyera valenciana en la fachada del edificio. ¿Sabría determinar qué forma tiene?",
                opciones: ["Cuadrangular", "Redonda", "Triangular"],
                correctas: ["Redonda"],
                multiple: false
            },
            {
                reto: 26,
                id: "R26-Av1-es",
                tipo: "opcion-multiple",
                pregunta: "¿Qué sostiene la Virgen en su mano?",
                opciones: ["Un rosario", "Un niño", "Una corona"],
                correctas: ["Un rosario", "Un niño"],
                multiple: true
            },
            {
                reto: 27,
                id: "R27-Av1-es",
                tipo: "opcion",
                pregunta: "¿Qué le entrega el ángel al niño?",
                opciones: ["Una paloma", "Un orbe", "Alimentos"],
                correctas: ["Un orbe"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 29,
                id: "R29-Av1-es",
                tipo: "opcion-multiple",
                pregunta: "El barquero que rema a contracorriente.",
                opciones: ["Un hombre con rostro triste manejando un pequeño bote de madera escapa a contracorriente de un monstruo."],
                correctas: ["Un hombre con rostro triste manejando un pequeño bote de madera escapa a contracorriente de un monstruo."],
                multiple: true
            },
            {
                reto: 30,
                id: "R30-Av1-es",
                tipo: "opcion-multiple",
                pregunta: "Un árbol muerto, símbolo del pecado, se ve entre las dos hojas de la puerta y cumple la función de parteluz.",
                opciones: ["Observe en la copa del árbol cómo 4 hombres desnudos se azotan entre sí."],
                correctas: ["Observe en la copa del árbol cómo 4 hombres desnudos se azotan entre sí."],
                multiple: true
            },
            {
                reto: 31,
                id: "R31-Av1-es",
                tipo: "opcion-multiple",
                pregunta: "A la derecha, un ángel que muestra su pene y...",
                opciones: ["se dispone a introducirlo en un jarrón que sostiene con la otra mano. Algo extraño e inusual, ¿no le parece?"],
                correctas: ["se dispone a introducirlo en un jarrón que sostiene con la otra mano. Algo extraño e inusual, ¿no le parece?"],
                multiple: true
            },
            {
                reto: 32,
                id: "R32-Av1-es",
                tipo: "opcion-multiple",
                pregunta: "En el centro, el barbudo y el león:",
                opciones: ["Original y contradictoria escena en la cual el manso es precisamente el león y no el anciano barbudo."],
                correctas: ["Original y contradictoria escena en la cual el manso es precisamente el león y no el anciano barbudo."],
                multiple: true
            },
            {
                reto: 33,
                id: "R33-Av1-es",
                tipo: "opcion-multiple",
                pregunta: "¡Aquí va un reto extra! ¡Busque al fornicador de la Lonja!",
                opciones: ["En una de sus ventanas hallará a un hombre tallado: no se le advierte la cabeza, pero sí los genitales, y muy claramente."],
                correctas: ["En una de sus ventanas hallará a un hombre tallado: no se le advierte la cabeza, pero sí los genitales, y muy claramente."],
                multiple: true
            },
            {
                reto: 34,
                id: "R34-Av1-es",
                tipo: "opcion",
                pregunta: "¿Qué sujeta la figura con sus manos?",
                opciones: ["Un escudo", "Una concha", "Una jarra", "Una espada"],
                correctas: ["Una concha"],
                multiple: false
            },
            {
                reto: 35,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            },
        ],
        en: [
            // Array de retos Aventura1 INGLÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av1-en",
                tipo: "opcion",
                pregunta: "How many adventures can be done with València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av1-en",
                tipo: "opcion",
                pregunta: "Is it a good time to start your adventure?",
                opciones: ["Yes", "No"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av1-en",
                tipo: "opcion",
                pregunta: "Here comes your first challenge — and this one is easy. Do you know what these towers are called?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av1-en",
                tipo: "opcion",
                pregunta: "At the top of the towers flies the flag of Valencia. Its colours are red, yellow and… what else?",
                opciones: ["Violet", "Green", "Blue"],
                correctas: ["Blue"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av1-en",
                tipo: "texto",
                pregunta: "Do you know the name of this street?",
                correctas: ["Calle Muro de Santa Ana"]
            },
            {
                reto: 6,
                id: "R6-Av1-en",
                tipo: "opcion",
                pregunta: "What does Saint Lawrence hold in his hand?",
                opciones: ["A dove", "A spoon", "A grill"],
                correctas: ["A grill"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av1-en",
                tipo: "opcion",
                pregunta: "In which hand does Neptune hold the cornucopia of abundance?",
                opciones: ["Left", "Right"],
                correctas: ["Right"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av1-en",
                tipo: "texto",
                pregunta: "How many figures surround the fountain?",
                correctas: ["8"]
            },
            {
                reto: 9,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 10,
                id: "R10-Av1-en",
                tipo: "opcion",
                pregunta: "What sculpted figure can be seen in the frame of the altarpiece?",
                opciones: ["A dragon", "A bat", "A crown"],
                correctas: ["A crown"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av1-en",
                tipo: "opcion-multiple",
                pregunta: "What can be seen inside?",
                opciones: ["An altar", "A flag", "A sword"],
                correctas: ["An altar", "A flag"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av1-en",
                tipo: "texto",
                pregunta: "Above this door is a commemorative plaque. In what year was this plaque displayed?",
                correctas: ["1952"]
            },
            {
                reto: 13,
                id: "R13-Av1-en",
                tipo: "texto",
                pregunta: "In what year was this building constructed? Hint! Look at the upper part of the façade.",
                correctas: ["1906"]
            },
            {
                reto: 14,
                id: "R14-Av1-en",
                tipo: "opcion",
                pregunta: "What can be seen inside?",
                opciones: ["A bullring", "Some Roman baths", "A metro station"],
                correctas: ["Some Roman baths"],
                multiple: false
            },
            {
                reto: 15,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 16,
                id: "R16-Av1-en",
                tipo: "opcion",
                pregunta: "Can you determine its shape?",
                opciones: ["Hexagonal", "Octagonal", "Quadrangular"],
                correctas: ["Octagonal"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av1-en",
                tipo: "texto",
                pregunta: "How many arches make up the doorway?",
                correctas: ["6"]
            },
            {
                reto: 18,
                id: "R18-Av1-en",
                tipo: "opcion",
                pregunta: "Do you remember what animal crowns the municipal coat of arms?",
                opciones: ["A dragon", "A bat", "A horse"],
                correctas: ["A bat"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av1-en",
                tipo: "opcion",
                pregunta: "Pay attention to the first tower's façade! What Valencian citrus fruit decorates the façade?",
                opciones: ["Lemons", "Grapefruits", "Oranges"],
                correctas: ["Oranges"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-03",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-03"
            },
            {
                reto: 21,
                id: "R21-Av1-en",
                tipo: "texto",
                pregunta: "Do you know what business is housed in that building?",
                correctas: ["?"]
            },
            {
                reto: 22,
                id: "R22-Av1-en",
                tipo: "opcion-multiple",
                pregunta: "Above the main entrance, within a semicircular arch, allegorical figures represent the five continents. What does the central figure hold?",
                opciones: ["A torch", "A sword", "A crown"],
                correctas: ["A torch", "A sword"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av1-en",
                tipo: "opcion",
                pregunta: "What does the figure hold in its hand?",
                opciones: ["A set of scales", "A book", "A quill"],
                correctas: ["A set of scales"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av1-en",
                tipo: "texto",
                pregunta: "How many storeys does the building have, counting the ground floor?",
                correctas: ["10"]
            },
            {
                reto: 25,
                id: "R25-Av1-en",
                tipo: "opcion",
                pregunta: "Find the stained-glass window with the colours of the Valencian Senyera on the building's façade. Can you tell what shape it is?",
                opciones: ["Quadrangular", "Round", "Triangular"],
                correctas: ["Round"],
                multiple: false
            },
            {
                reto: 26,
                id: "R26-Av1-en",
                tipo: "opcion-multiple",
                pregunta: "What does the Virgin hold in her hand?",
                opciones: ["A rosary", "A child", "A crown"],
                correctas: ["A rosary", "A child"],
                multiple: true
            },
            {
                reto: 27,
                id: "R27-Av1-en",
                tipo: "opcion",
                pregunta: "What does the angel give to the child?",
                opciones: ["A dove", "An orb", "Food"],
                correctas: ["An orb"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 29,
                id: "R29-Av1-en",
                tipo: "opcion-multiple",
                pregunta: "The boatman rowing against the current.",
                opciones: ["A man with a sad face steering a small wooden boat, escaping against the tide from a monster."],
                correctas: ["A man with a sad face steering a small wooden boat, escaping against the tide from a monster."],
                multiple: true
            },
            {
                reto: 30,
                id: "R30-Av1-en",
                tipo: "opcion-multiple",
                pregunta: "A dead tree, a symbol of sin, stands between the two leaves of the door and serves as a central column.",
                opciones: ["Look at the top of the tree — 4 naked men are flogging one another."],
                correctas: ["Look at the top of the tree — 4 naked men are flogging one another."],
                multiple: true
            },
            {
                reto: 31,
                id: "R31-Av1-en",
                tipo: "opcion-multiple",
                pregunta: "To the right, an angel displaying its penis and…",
                opciones: ["…about to insert it into a vase it holds in its other hand. Somewhat unusual and strange, wouldn't you say?"],
                correctas: ["…about to insert it into a vase it holds in its other hand. Somewhat unusual and strange, wouldn't you say?"],
                multiple: true
            },
            {
                reto: 32,
                id: "R32-Av1-en",
                tipo: "opcion-multiple",
                pregunta: "In the centre, the bearded man and the lion:",
                opciones: ["An original and contradictory scene in which the gentle one is, surprisingly, the lion and not the bearded old man."],
                correctas: ["An original and contradictory scene in which the gentle one is, surprisingly, the lion and not the bearded old man."],
                multiple: true
            },
            {
                reto: 33,
                id: "R33-Av1-en",
                tipo: "opcion-multiple",
                pregunta: "Here is a bonus challenge! Find the fornicator of the Lonja!",
                opciones: ["In one of its windows, you will find a carved man: his head cannot be seen, but his genitals can, and very clearly."],
                correctas: ["In one of its windows, you will find a carved man: his head cannot be seen, but his genitals can, and very clearly."],
                multiple: true
            },
            {
                reto: 34,
                id: "R34-Av1-en",
                tipo: "opcion",
                pregunta: "What does the figure hold in its hands?",
                opciones: ["A shield", "A shell", "A jug", "A sword"],
                correctas: ["A shell"],
                multiple: false
            },
            {
                reto: 35,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            },
        ],
        fr: [
            // Array de retos Aventura1 FRANCÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av1-fr",
                tipo: "opcion",
                pregunta: "Combien d'aventures peut-on faire avec València be Guides ?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av1-fr",
                tipo: "opcion",
                pregunta: "Est-ce le bon moment pour commencer votre aventure ?",
                opciones: ["Oui", "Non"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av1-fr",
                tipo: "opcion",
                pregunta: "Voici le premier de vos défis ; celui-ci est tout facile. Sauriez-vous me dire comment s'appellent ces tours ?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av1-fr",
                tipo: "opcion",
                pregunta: "Au sommet des tours flotte le drapeau de Valence. Ses couleurs sont le rouge, le jaune et… quelle autre ?",
                opciones: ["Violet", "Vert", "Bleu"],
                correctas: ["Bleu"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av1-fr",
                tipo: "texto",
                pregunta: "Sauriez-vous me dire le nom de la rue ?",
                correctas: ["Calle Muro de Santa Ana"]
            },
            {
                reto: 6,
                id: "R6-Av1-fr",
                tipo: "opcion",
                pregunta: "Que porte saint Laurent dans la main ?",
                opciones: ["Une colombe", "Une cuillère", "Un gril"],
                correctas: ["Un gril"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av1-fr",
                tipo: "opcion",
                pregunta: "Dans quelle main Neptune tient-il la corne d'abondance ?",
                opciones: ["Gauche", "Droite"],
                correctas: ["Droite"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av1-fr",
                tipo: "texto",
                pregunta: "Combien de figures entourent la fontaine ?",
                correctas: ["8"]
            },
            {
                reto: 9,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 10,
                id: "R10-Av1-fr",
                tipo: "opcion",
                pregunta: "Quelle figure sculptée peut-on voir dans le cadre du retable ?",
                opciones: ["Un dragon", "Une chauve-souris", "Une couronne"],
                correctas: ["Une couronne"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av1-fr",
                tipo: "opcion-multiple",
                pregunta: "Que peut-on voir à l'intérieur ?",
                opciones: ["Un autel", "Un drapeau", "Une épée"],
                correctas: ["Un autel", "Un drapeau"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av1-fr",
                tipo: "texto",
                pregunta: "Au-dessus de cette porte se trouve une plaque commémorative. En quelle année cette plaque a-t-elle été posée ?",
                correctas: ["1952"]
            },
            {
                reto: 13,
                id: "R13-Av1-fr",
                tipo: "texto",
                pregunta: "En quelle année cette demeure a-t-elle été construite ? Indice ! Regardez dans la partie supérieure de la façade.",
                correctas: ["1906"]
            },
            {
                reto: 14,
                id: "R14-Av1-fr",
                tipo: "opcion",
                pregunta: "Que peut-on voir à l'intérieur ?",
                opciones: ["Des arènes", "Des thermes romains", "Une station de métro"],
                correctas: ["Des thermes romains"],
                multiple: false
            },
            {
                reto: 15,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 16,
                id: "R16-Av1-fr",
                tipo: "opcion",
                pregunta: "Sauriez-vous déterminer quelle est sa géométrie ?",
                opciones: ["Hexagonale", "Octogonale", "Quadrangulaire"],
                correctas: ["Octogonale"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av1-fr",
                tipo: "texto",
                pregunta: "Combien d'arcs composent la porte ?",
                correctas: ["6"]
            },
            {
                reto: 18,
                id: "R18-Av1-fr",
                tipo: "opcion",
                pregunta: "Vous souvenez-vous de l'animal qui couronne le blason municipal ?",
                opciones: ["Un dragon", "Une chauve-souris", "Un cheval"],
                correctas: ["Une chauve-souris"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av1-fr",
                tipo: "opcion",
                pregunta: "Faites attention à la façade de la première tour ! Quel agrume naturel de Valence décore la façade ?",
                opciones: ["Citrons", "Pamplemousses", "Oranges"],
                correctas: ["Oranges"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-03",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-03"
            },
            {
                reto: 21,
                id: "R21-Av1-fr",
                tipo: "texto",
                pregunta: "Sauriez-vous me dire quel commerce abrite ce bâtiment ?",
                correctas: ["?"]
            },
            {
                reto: 22,
                id: "R22-Av1-fr",
                tipo: "opcion-multiple",
                pregunta: "Au-dessus de l'entrée principale, dans un arc en plein cintre, des figures allégoriques représentent les cinq continents. Que porte la figure centrale ?",
                opciones: ["Une torche", "Une épée", "Une couronne"],
                correctas: ["Une torche", "Une épée"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av1-fr",
                tipo: "opcion",
                pregunta: "Que porte la figure dans la main ?",
                opciones: ["Une balance", "Un livre", "Une plume"],
                correctas: ["Une balance"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av1-fr",
                tipo: "texto",
                pregunta: "Combien d'étages compte le bâtiment, rez-de-chaussée compris ?",
                correctas: ["10"]
            },
            {
                reto: 25,
                id: "R25-Av1-fr",
                tipo: "opcion",
                pregunta: "Cherchez le vitrail aux couleurs de la Senyera valencienne sur la façade du bâtiment. Sauriez-vous déterminer quelle forme il a ?",
                opciones: ["Quadrangulaire", "Ronde", "Triangulaire"],
                correctas: ["Ronde"],
                multiple: false
            },
            {
                reto: 26,
                id: "R26-Av1-fr",
                tipo: "opcion-multiple",
                pregunta: "Que tient la Vierge dans sa main ?",
                opciones: ["Un rosaire", "Un enfant", "Une couronne"],
                correctas: ["Un rosaire", "Un enfant"],
                multiple: true
            },
            {
                reto: 27,
                id: "R27-Av1-fr",
                tipo: "opcion",
                pregunta: "Que l'ange remet-il à l'enfant ?",
                opciones: ["Une colombe", "Un orbe", "Des aliments"],
                correctas: ["Un orbe"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 29,
                id: "R29-Av1-fr",
                tipo: "opcion-multiple",
                pregunta: "Le batelier qui rame à contre-courant.",
                opciones: ["Un homme au visage triste manœuvrant un petit bateau en bois s'échappe à contre-courant d'un monstre."],
                correctas: ["Un homme au visage triste manœuvrant un petit bateau en bois s'échappe à contre-courant d'un monstre."],
                multiple: true
            },
            {
                reto: 30,
                id: "R30-Av1-fr",
                tipo: "opcion-multiple",
                pregunta: "Un arbre mort, symbole du péché, est visible entre les deux vantaux de la porte et fait office de meneau.",
                opciones: ["Observez dans la cime de l'arbre comment 4 hommes nus se flagellent mutuellement."],
                correctas: ["Observez dans la cime de l'arbre comment 4 hommes nus se flagellent mutuellement."],
                multiple: true
            },
            {
                reto: 31,
                id: "R31-Av1-fr",
                tipo: "opcion-multiple",
                pregunta: "À droite, un ange qui montre son pénis et…",
                opciones: ["…s'apprête à l'introduire dans un vase qu'il tient de l'autre main. Quelque chose d'étrange et d'inhabituel, ne trouvez-vous pas ?"],
                correctas: ["…s'apprête à l'introduire dans un vase qu'il tient de l'autre main. Quelque chose d'étrange et d'inhabituel, ne trouvez-vous pas ?"],
                multiple: true
            },
            {
                reto: 32,
                id: "R32-Av1-fr",
                tipo: "opcion-multiple",
                pregunta: "Au centre, le barbu et le lion :",
                opciones: ["Une scène originale et contradictoire dans laquelle le docile est précisément le lion et non le vieillard barbu."],
                correctas: ["Une scène originale et contradictoire dans laquelle le docile est précisément le lion et non le vieillard barbu."],
                multiple: true
            },
            {
                reto: 33,
                id: "R33-Av1-fr",
                tipo: "opcion-multiple",
                pregunta: "Voici un défi supplémentaire ! Cherchez le fornicateur de la Lonja !",
                opciones: ["Dans l'une de ses fenêtres, vous trouverez un homme sculpté : on ne distingue pas sa tête, mais bien ses parties génitales, et très clairement."],
                correctas: ["Dans l'une de ses fenêtres, vous trouverez un homme sculpté : on ne distingue pas sa tête, mais bien ses parties génitales, et très clairement."],
                multiple: true
            },
            {
                reto: 34,
                id: "R34-Av1-fr",
                tipo: "opcion",
                pregunta: "Que tient la figure dans ses mains ?",
                opciones: ["Un bouclier", "Une coquille", "Une cruche", "Une épée"],
                correctas: ["Une coquille"],
                multiple: false
            },
            {
                reto: 35,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            },
        ],
        it: [
            // Array de retos Aventura1 ITALIANO
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av1-it",
                tipo: "opcion",
                pregunta: "Quante avventure si possono fare con València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av1-it",
                tipo: "opcion",
                pregunta: "È un buon momento per iniziare la sua avventura?",
                opciones: ["Sì", "No"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av1-it",
                tipo: "opcion",
                pregunta: "Ecco la prima delle sue sfide: questa è facilissima. Saprebbe dirmi come si chiamano queste torri?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av1-it",
                tipo: "opcion",
                pregunta: "In cima alle torri sventola la bandiera di Valencia. I suoi colori sono il rosso, il giallo e… quale altro?",
                opciones: ["Viola", "Verde", "Blu"],
                correctas: ["Blu"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av1-it",
                tipo: "texto",
                pregunta: "Saprebbe dirmi il nome della strada?",
                correctas: ["Calle Muro de Santa Ana"]
            },
            {
                reto: 6,
                id: "R6-Av1-it",
                tipo: "opcion",
                pregunta: "Cosa porta San Lorenzo in mano?",
                opciones: ["Una colomba", "Un cucchiaio", "Una graticola"],
                correctas: ["Una graticola"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av1-it",
                tipo: "opcion",
                pregunta: "Con quale mano regge Nettuno la cornucopia dell'abbondanza?",
                opciones: ["Sinistra", "Destra"],
                correctas: ["Destra"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av1-it",
                tipo: "texto",
                pregunta: "Quante figure circondano la fontana?",
                correctas: ["8"]
            },
            {
                reto: 9,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 10,
                id: "R10-Av1-it",
                tipo: "opcion",
                pregunta: "Quale figura scolpita si può vedere nella cornice del retablo?",
                opciones: ["Un drago", "Un pipistrello", "Una corona"],
                correctas: ["Una corona"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av1-it",
                tipo: "opcion-multiple",
                pregunta: "Cosa si può vedere dentro?",
                opciones: ["Un altare", "Una bandiera", "Una spada"],
                correctas: ["Un altare", "Una bandiera"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av1-it",
                tipo: "texto",
                pregunta: "Su questa porta c'è una targa commemorativa. In che anno fu esposta tale targa?",
                correctas: ["1952"]
            },
            {
                reto: 13,
                id: "R13-Av1-it",
                tipo: "texto",
                pregunta: "In che anno fu edificato questo palazzo? Un indizio! Guardi nella parte superiore della facciata.",
                correctas: ["1906"]
            },
            {
                reto: 14,
                id: "R14-Av1-it",
                tipo: "opcion",
                pregunta: "Cosa si può vedere dentro?",
                opciones: ["Un'arena per le corride", "Dei bagni romani", "Una stazione della metropolitana"],
                correctas: ["Dei bagni romani"],
                multiple: false
            },
            {
                reto: 15,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 16,
                id: "R16-Av1-it",
                tipo: "opcion",
                pregunta: "Saprebbe determinare che geometria ha?",
                opciones: ["Esagonale", "Ottagonale", "Quadrangolare"],
                correctas: ["Ottagonale"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av1-it",
                tipo: "texto",
                pregunta: "Quanti archi compongono la porta?",
                correctas: ["6"]
            },
            {
                reto: 18,
                id: "R18-Av1-it",
                tipo: "opcion",
                pregunta: "Ricorda quale animale corona lo stemma municipale?",
                opciones: ["Un drago", "Un pipistrello", "Un cavallo"],
                correctas: ["Un pipistrello"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av1-it",
                tipo: "opcion",
                pregunta: "Presti attenzione alla facciata della prima torre! Quale agrume naturale di Valencia decora la facciata?",
                opciones: ["Limoni", "Pompelmi", "Arance"],
                correctas: ["Arance"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-03",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-03"
            },
            {
                reto: 21,
                id: "R21-Av1-it",
                tipo: "texto",
                pregunta: "Saprebbe dirmi quale negozio ospita questo edificio?",
                correctas: ["?"]
            },
            {
                reto: 22,
                id: "R22-Av1-it",
                tipo: "opcion-multiple",
                pregunta: "Sull'ingresso principale, in un arco a tutto sesto, figure allegoriche rappresentano i cinque continenti. Cosa porta la figura centrale?",
                opciones: ["Una torcia", "Una spada", "Una corona"],
                correctas: ["Una torcia", "Una spada"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av1-it",
                tipo: "opcion",
                pregunta: "Cosa porta la figura in mano?",
                opciones: ["Una bilancia", "Un libro", "Una penna"],
                correctas: ["Una bilancia"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av1-it",
                tipo: "texto",
                pregunta: "Quanti piani ha l'edificio, piano terra compreso?",
                correctas: ["10"]
            },
            {
                reto: 25,
                id: "R25-Av1-it",
                tipo: "opcion",
                pregunta: "Cerchi la vetrata con i colori della Senyera valenciana sulla facciata dell'edificio. Saprebbe determinare che forma ha?",
                opciones: ["Quadrangolare", "Rotonda", "Triangolare"],
                correctas: ["Rotonda"],
                multiple: false
            },
            {
                reto: 26,
                id: "R26-Av1-it",
                tipo: "opcion-multiple",
                pregunta: "Cosa tiene la Vergine in mano?",
                opciones: ["Un rosario", "Un bambino", "Una corona"],
                correctas: ["Un rosario", "Un bambino"],
                multiple: true
            },
            {
                reto: 27,
                id: "R27-Av1-it",
                tipo: "opcion",
                pregunta: "Cosa consegna l'angelo al bambino?",
                opciones: ["Una colomba", "Un orbe", "Cibo"],
                correctas: ["Un orbe"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 29,
                id: "R29-Av1-it",
                tipo: "opcion-multiple",
                pregunta: "Il barcaiolo che rema controcorrente.",
                opciones: ["Un uomo con il viso triste che manovra una piccola barca di legno fugge controcorrente da un mostro."],
                correctas: ["Un uomo con il viso triste che manovra una piccola barca di legno fugge controcorrente da un mostro."],
                multiple: true
            },
            {
                reto: 30,
                id: "R30-Av1-it",
                tipo: "opcion-multiple",
                pregunta: "Un albero morto, simbolo del peccato, si vede tra le due ante della porta e svolge la funzione di pilastro divisorio.",
                opciones: ["Osservi in cima all'albero come 4 uomini nudi si frustano a vicenda."],
                correctas: ["Osservi in cima all'albero come 4 uomini nudi si frustano a vicenda."],
                multiple: true
            },
            {
                reto: 31,
                id: "R31-Av1-it",
                tipo: "opcion-multiple",
                pregunta: "A destra, un angelo che mostra il suo pene e...",
                opciones: ["si accinge a introdurlo in un vaso che regge con l'altra mano. Qualcosa di strano e insolito, non le pare?"],
                correctas: ["si accinge a introdurlo in un vaso che regge con l'altra mano. Qualcosa di strano e insolito, non le pare?"],
                multiple: true
            },
            {
                reto: 32,
                id: "R32-Av1-it",
                tipo: "opcion-multiple",
                pregunta: "Al centro, il barbuto e il leone:",
                opciones: ["Scena originale e contraddittoria nella quale il mansueto è precisamente il leone e non il vecchio barbuto."],
                correctas: ["Scena originale e contraddittoria nella quale il mansueto è precisamente il leone e non il vecchio barbuto."],
                multiple: true
            },
            {
                reto: 33,
                id: "R33-Av1-it",
                tipo: "opcion-multiple",
                pregunta: "Ecco una sfida extra! Cerchi il fornicatore della Lonja!",
                opciones: ["In una delle sue finestre troverà un uomo scolpito: non se ne vede la testa, ma i genitali sì, e molto chiaramente."],
                correctas: ["In una delle sue finestre troverà un uomo scolpito: non se ne vede la testa, ma i genitali sì, e molto chiaramente."],
                multiple: true
            },
            {
                reto: 34,
                id: "R34-Av1-it",
                tipo: "opcion",
                pregunta: "Cosa regge la figura con le mani?",
                opciones: ["Uno scudo", "Una conchiglia", "Una brocca", "Una spada"],
                correctas: ["Una conchiglia"],
                multiple: false
            },
            {
                reto: 35,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            },
        ],
        nl: [
            // Array de retos Aventura1 HOLANDÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av1-nl",
                tipo: "opcion",
                pregunta: "Hoeveel avonturen kunt u beleven met València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av1-nl",
                tipo: "opcion",
                pregunta: "Is het een goed moment om uw avontuur te beginnen?",
                opciones: ["Ja", "Nee"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av1-nl",
                tipo: "opcion",
                pregunta: "Hier komt de eerste van uw uitdagingen; deze is heel gemakkelijk. Kunt u mij zeggen hoe deze torens heten?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av1-nl",
                tipo: "opcion",
                pregunta: "Op de top van de torens wappert de vlag van Valencia. Haar kleuren zijn rood, geel en… welke nog meer?",
                opciones: ["Violet", "Groen", "Blauw"],
                correctas: ["Blauw"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av1-nl",
                tipo: "texto",
                pregunta: "Zou u mij de naam van de straat kunnen zeggen?",
                correctas: ["Calle Muro de Santa Ana"]
            },
            {
                reto: 6,
                id: "R6-Av1-nl",
                tipo: "opcion",
                pregunta: "Wat draagt de heilige Laurentius in zijn hand?",
                opciones: ["Een duif", "Een lepel", "Een braadrooster"],
                correctas: ["Een braadrooster"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av1-nl",
                tipo: "opcion",
                pregunta: "Met welke hand houdt Neptunus de hoorn des overvloeds vast?",
                opciones: ["Links", "Rechts"],
                correctas: ["Rechts"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av1-nl",
                tipo: "texto",
                pregunta: "Hoeveel figuren omringen de fontein?",
                correctas: ["8"]
            },
            {
                reto: 9,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 10,
                id: "R10-Av1-nl",
                tipo: "opcion",
                pregunta: "Welke gebeeldhouwde figuur is te zien in de lijst van het tableau?",
                opciones: ["Een draak", "Een vleermuis", "Een kroon"],
                correctas: ["Een kroon"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av1-nl",
                tipo: "opcion-multiple",
                pregunta: "Wat is er binnen te zien?",
                opciones: ["Een altaar", "Een vlag", "Een zwaard"],
                correctas: ["Een altaar", "Een vlag"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av1-nl",
                tipo: "texto",
                pregunta: "Boven deze deur hangt een gedenkplaat. In welk jaar werd die plaat aangebracht?",
                correctas: ["1952"]
            },
            {
                reto: 13,
                id: "R13-Av1-nl",
                tipo: "texto",
                pregunta: "In welk jaar werd dit pand gebouwd? Een aanwijzing! Kijk boven aan de gevel.",
                correctas: ["1906"]
            },
            {
                reto: 14,
                id: "R14-Av1-nl",
                tipo: "opcion",
                pregunta: "Wat is er binnen te zien?",
                opciones: ["Een arena voor stierengevechten", "Romeinse baden", "Een metrostation"],
                correctas: ["Romeinse baden"],
                multiple: false
            },
            {
                reto: 15,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 16,
                id: "R16-Av1-nl",
                tipo: "opcion",
                pregunta: "Kunt u bepalen welke vorm hij heeft?",
                opciones: ["Zeshoekig", "Achthoekig", "Vierhoekig"],
                correctas: ["Achthoekig"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av1-nl",
                tipo: "texto",
                pregunta: "Uit hoeveel bogen bestaat de poort?",
                correctas: ["6"]
            },
            {
                reto: 18,
                id: "R18-Av1-nl",
                tipo: "opcion",
                pregunta: "Weet u nog welk dier het stadswapen kroont?",
                opciones: ["Een draak", "Een vleermuis", "Een paard"],
                correctas: ["Een vleermuis"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av1-nl",
                tipo: "opcion",
                pregunta: "Let goed op de gevel van de eerste toren! Welk citrusfruit dat van nature in Valencia voorkomt, versiert de gevel?",
                opciones: ["Citroenen", "Grapefruits", "Sinaasappels"],
                correctas: ["Sinaasappels"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-03",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-03"
            },
            {
                reto: 21,
                id: "R21-Av1-nl",
                tipo: "texto",
                pregunta: "Zou u mij kunnen zeggen welke winkel in dit gebouw is gevestigd?",
                correctas: ["?"]
            },
            {
                reto: 22,
                id: "R22-Av1-nl",
                tipo: "opcion-multiple",
                pregunta: "Boven de hoofdingang, in een rondboog, stellen allegorische figuren de vijf continenten voor. Wat draagt de middelste figuur?",
                opciones: ["Een fakkel", "Een zwaard", "Een kroon"],
                correctas: ["Een fakkel", "Een zwaard"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av1-nl",
                tipo: "opcion",
                pregunta: "Wat draagt het beeld in zijn hand?",
                opciones: ["Een weegschaal", "Een boek", "Een pen"],
                correctas: ["Een weegschaal"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av1-nl",
                tipo: "texto",
                pregunta: "Hoeveel verdiepingen heeft het gebouw, de begane grond meegerekend?",
                correctas: ["10"]
            },
            {
                reto: 25,
                id: "R25-Av1-nl",
                tipo: "opcion",
                pregunta: "Zoek in de gevel van het gebouw het glas-in-loodraam met de kleuren van de Valenciaanse Senyera. Kunt u zeggen welke vorm het heeft?",
                opciones: ["Vierhoekig", "Rond", "Driehoekig"],
                correctas: ["Rond"],
                multiple: false
            },
            {
                reto: 26,
                id: "R26-Av1-nl",
                tipo: "opcion-multiple",
                pregunta: "Wat houdt de Maagd in haar hand?",
                opciones: ["Een rozenkrans", "Een kind", "Een kroon"],
                correctas: ["Een rozenkrans", "Een kind"],
                multiple: true
            },
            {
                reto: 27,
                id: "R27-Av1-nl",
                tipo: "opcion",
                pregunta: "Wat overhandigt de engel aan het kind?",
                opciones: ["Een duif", "Een wereldbol", "Voedsel"],
                correctas: ["Een wereldbol"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 29,
                id: "R29-Av1-nl",
                tipo: "opcion-multiple",
                pregunta: "De schipper die tegen de stroom in roeit.",
                opciones: ["Een man met een droevig gezicht die een klein houten bootje bestuurt, ontsnapt tegen de stroom in aan een monster."],
                correctas: ["Een man met een droevig gezicht die een klein houten bootje bestuurt, ontsnapt tegen de stroom in aan een monster."],
                multiple: true
            },
            {
                reto: 30,
                id: "R30-Av1-nl",
                tipo: "opcion-multiple",
                pregunta: "Een dode boom, symbool van de zonde, is te zien tussen de twee deurvleugels en doet dienst als middenstijl.",
                opciones: ["Kijk in de kruin van de boom hoe 4 naakte mannen elkaar geselen."],
                correctas: ["Kijk in de kruin van de boom hoe 4 naakte mannen elkaar geselen."],
                multiple: true
            },
            {
                reto: 31,
                id: "R31-Av1-nl",
                tipo: "opcion-multiple",
                pregunta: "Rechts een engel die zijn penis toont en…",
                opciones: ["…op het punt staat hem in een vaas te steken die hij met de andere hand vasthoudt. Wel wat vreemd en ongewoon, vindt u niet?"],
                correctas: ["…op het punt staat hem in een vaas te steken die hij met de andere hand vasthoudt. Wel wat vreemd en ongewoon, vindt u niet?"],
                multiple: true
            },
            {
                reto: 32,
                id: "R32-Av1-nl",
                tipo: "opcion-multiple",
                pregunta: "In het midden, de bebaarde man en de leeuw:",
                opciones: ["Een origineel en tegenstrijdig tafereel, waarin juist de leeuw tam is en niet de bebaarde grijsaard."],
                correctas: ["Een origineel en tegenstrijdig tafereel, waarin juist de leeuw tam is en niet de bebaarde grijsaard."],
                multiple: true
            },
            {
                reto: 33,
                id: "R33-Av1-nl",
                tipo: "opcion-multiple",
                pregunta: "Hier is een extra uitdaging! Zoek de ontuchtpleger van de Lonja!",
                opciones: ["In een van haar ramen vindt u een uitgehouwen man: zijn hoofd is niet te zien, maar zijn geslachtsdelen wel, en zeer duidelijk."],
                correctas: ["In een van haar ramen vindt u een uitgehouwen man: zijn hoofd is niet te zien, maar zijn geslachtsdelen wel, en zeer duidelijk."],
                multiple: true
            },
            {
                reto: 34,
                id: "R34-Av1-nl",
                tipo: "opcion",
                pregunta: "Wat houdt de figuur in zijn handen?",
                opciones: ["Een schild", "Een schelp", "Een kruik", "Een zwaard"],
                correctas: ["Een schelp"],
                multiple: false
            },
            {
                reto: 35,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            },
        ],
        ja: [
            // Array de retos Aventura1 JAPONÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av1-ja",
                tipo: "opcion",
                pregunta: "València be Guides ではいくつのアドベンチャーが体験できますか？",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av1-ja",
                tipo: "opcion",
                pregunta: "今は冒険を始めるのに良いタイミングですか？",
                opciones: ["はい", "いいえ"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av1-ja",
                tipo: "opcion",
                pregunta: "それでは、最初のチャレンジです。これは簡単ですよ。この塔の名前をお答えいただけますか？",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av1-ja",
                tipo: "opcion",
                pregunta: "塔の頂にはバレンシアの旗がひるがえっています。その色は、赤と黄色、そして……何色でしょう？",
                opciones: ["紫", "緑", "青"],
                correctas: ["青"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av1-ja",
                tipo: "texto",
                pregunta: "この通りの名前をお答えいただけますか？",
                correctas: ["Calle Muro de Santa Ana"]
            },
            {
                reto: 6,
                id: "R6-Av1-ja",
                tipo: "opcion",
                pregunta: "聖ラウレンティウスは手に何を持っていますか？",
                opciones: ["鳩", "スプーン", "焼き網"],
                correctas: ["焼き網"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av1-ja",
                tipo: "opcion",
                pregunta: "ネプトゥヌスは、どちらの手で豊穣の角を持っていますか？",
                opciones: ["左手", "右手"],
                correctas: ["右手"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av1-ja",
                tipo: "texto",
                pregunta: "噴水の周りにはいくつの像がありますか？",
                correctas: ["8"]
            },
            {
                reto: 9,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 10,
                id: "R10-Av1-ja",
                tipo: "opcion",
                pregunta: "祭壇画の縁には、どんな彫刻の像が見えますか？",
                opciones: ["ドラゴン", "コウモリ", "王冠"],
                correctas: ["王冠"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av1-ja",
                tipo: "opcion-multiple",
                pregunta: "中には何が見えますか？",
                opciones: ["祭壇", "旗", "剣"],
                correctas: ["祭壇", "旗"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av1-ja",
                tipo: "texto",
                pregunta: "この扉の上には記念の銘板があります。この銘板は何年に掲げられましたか？",
                correctas: ["1952"]
            },
            {
                reto: 13,
                id: "R13-Av1-ja",
                tipo: "texto",
                pregunta: "この建物は何年に建てられましたか？ヒント！正面の上のほうをご覧ください。",
                correctas: ["1906"]
            },
            {
                reto: 14,
                id: "R14-Av1-ja",
                tipo: "opcion",
                pregunta: "中には何が見えますか？",
                opciones: ["闘牛場", "ローマ時代の浴場", "地下鉄の駅"],
                correctas: ["ローマ時代の浴場"],
                multiple: false
            },
            {
                reto: 15,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 16,
                id: "R16-Av1-ja",
                tipo: "opcion",
                pregunta: "どんな形か、お分かりになりますか？",
                opciones: ["六角形", "八角形", "四角形"],
                correctas: ["八角形"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av1-ja",
                tipo: "texto",
                pregunta: "この扉口は、いくつのアーチからできていますか？",
                correctas: ["6"]
            },
            {
                reto: 18,
                id: "R18-Av1-ja",
                tipo: "opcion",
                pregunta: "市の紋章の頂を飾る動物を覚えていらっしゃいますか？",
                opciones: ["ドラゴン", "コウモリ", "馬"],
                correctas: ["コウモリ"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av1-ja",
                tipo: "opcion",
                pregunta: "一つ目の塔の正面にご注目ください！正面を飾っている、バレンシア特産の柑橘類は何でしょう？",
                opciones: ["レモン", "グレープフルーツ", "オレンジ"],
                correctas: ["オレンジ"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-03",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-03"
            },
            {
                reto: 21,
                id: "R21-Av1-ja",
                tipo: "texto",
                pregunta: "この建物にはどんなお店が入っているか、お答えいただけますか？",
                correctas: ["?"]
            },
            {
                reto: 22,
                id: "R22-Av1-ja",
                tipo: "opcion-multiple",
                pregunta: "正面入口の上、半円アーチの中で、寓意像が五つの大陸を表しています。中央の像は何を持っていますか？",
                opciones: ["松明", "剣", "王冠"],
                correctas: ["松明", "剣"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av1-ja",
                tipo: "opcion",
                pregunta: "この像は手に何を持っていますか？",
                opciones: ["天秤", "本", "羽根ペン"],
                correctas: ["天秤"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av1-ja",
                tipo: "texto",
                pregunta: "この建物は、1階も含めて何階建てですか？",
                correctas: ["10"]
            },
            {
                reto: 25,
                id: "R25-Av1-ja",
                tipo: "opcion",
                pregunta: "建物の正面に、バレンシアの旗Senyeraの色をしたステンドグラスをお探しください。どんな形か、お分かりになりますか？",
                opciones: ["四角形", "円形", "三角形"],
                correctas: ["円形"],
                multiple: false
            },
            {
                reto: 26,
                id: "R26-Av1-ja",
                tipo: "opcion-multiple",
                pregunta: "聖母は手に何を持っていますか？",
                opciones: ["ロザリオ", "幼子", "王冠"],
                correctas: ["ロザリオ", "幼子"],
                multiple: true
            },
            {
                reto: 27,
                id: "R27-Av1-ja",
                tipo: "opcion",
                pregunta: "天使は幼子に何を渡していますか？",
                opciones: ["鳩", "宝珠", "食べ物"],
                correctas: ["宝珠"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 29,
                id: "R29-Av1-ja",
                tipo: "opcion-multiple",
                pregunta: "流れに逆らって漕ぐ舟人。",
                opciones: ["悲しげな顔の男が、小さな木の舟を操り、流れに逆らって怪物から逃げています。"],
                correctas: ["悲しげな顔の男が、小さな木の舟を操り、流れに逆らって怪物から逃げています。"],
                multiple: true
            },
            {
                reto: 30,
                id: "R30-Av1-ja",
                tipo: "opcion-multiple",
                pregunta: "罪の象徴である枯れ木が、扉の二枚の間に見え、中央の柱の役割を果たしています。",
                opciones: ["木のてっぺんで、4人の裸の男が互いに鞭で打ち合っている様子をご覧ください。"],
                correctas: ["木のてっぺんで、4人の裸の男が互いに鞭で打ち合っている様子をご覧ください。"],
                multiple: true
            },
            {
                reto: 31,
                id: "R31-Av1-ja",
                tipo: "opcion-multiple",
                pregunta: "右には、自分のペニスを見せながら……",
                opciones: ["……もう一方の手に持った壺に差し入れようとしている天使がいます。奇妙で珍しいと思いませんか？"],
                correctas: ["……もう一方の手に持った壺に差し入れようとしている天使がいます。奇妙で珍しいと思いませんか？"],
                multiple: true
            },
            {
                reto: 32,
                id: "R32-Av1-ja",
                tipo: "opcion-multiple",
                pregunta: "中央には、ひげの男とライオン：",
                opciones: ["独創的で矛盾した場面です。おとなしいのは、ひげの老人ではなく、ライオンのほうなのです。"],
                correctas: ["独創的で矛盾した場面です。おとなしいのは、ひげの老人ではなく、ライオンのほうなのです。"],
                multiple: true
            },
            {
                reto: 33,
                id: "R33-Av1-ja",
                tipo: "opcion-multiple",
                pregunta: "ここで、もう一つおまけのチャレンジです！Lonjaの「姦淫する男」を探してください！",
                opciones: ["窓の一つに、彫られた男が見つかります。頭は見えませんが、性器は見えます。しかも、とてもはっきりと。"],
                correctas: ["窓の一つに、彫られた男が見つかります。頭は見えませんが、性器は見えます。しかも、とてもはっきりと。"],
                multiple: true
            },
            {
                reto: 34,
                id: "R34-Av1-ja",
                tipo: "opcion",
                pregunta: "この像は両手に何を持っていますか？",
                opciones: ["盾", "貝殻", "水差し", "剣"],
                correctas: ["貝殻"],
                multiple: false
            },
            {
                reto: 35,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        de: [
            // Array de retos Aventura1 ALEMÁN
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av1-de",
                tipo: "opcion",
                pregunta: "Wie viele Abenteuer können mit València be Guides unternommen werden?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av1-de",
                tipo: "opcion",
                pregunta: "Ist es ein guter Zeitpunkt, Ihr Abenteuer zu beginnen?",
                opciones: ["Ja", "Nein"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av1-de",
                tipo: "opcion",
                pregunta: "Hier kommt die erste Ihrer Aufgaben; diese ist ganz einfach. Könnten Sie mir sagen, wie diese Torres heißen?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av1-de",
                tipo: "opcion",
                pregunta: "Auf der Spitze der Türme weht die Fahne Valencias. Ihre Farben sind Rot, Gelb und… welche noch?",
                opciones: ["Violett", "Grün", "Blau"],
                correctas: ["Blau"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av1-de",
                tipo: "texto",
                pregunta: "Könnten Sie mir den Namen der Straße nennen?",
                correctas: ["Calle Muro de Santa Ana"]
            },
            {
                reto: 6,
                id: "R6-Av1-de",
                tipo: "opcion",
                pregunta: "Was trägt der heilige Laurentius in der Hand?",
                opciones: ["Eine Taube", "Einen Löffel", "Einen Rost"],
                correctas: ["Einen Rost"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av1-de",
                tipo: "opcion",
                pregunta: "In welcher Hand hält Neptun das Füllhorn des Überflusses?",
                opciones: ["Links", "Rechts"],
                correctas: ["Rechts"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av1-de",
                tipo: "texto",
                pregunta: "Wie viele Figuren umgeben den Brunnen?",
                correctas: ["8"]
            },
            {
                reto: 9,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 10,
                id: "R10-Av1-de",
                tipo: "opcion",
                pregunta: "Welche gemeißelte Figur ist im Rahmen des Retabels zu sehen?",
                opciones: ["Ein Drache", "Eine Fledermaus", "Eine Krone"],
                correctas: ["Eine Krone"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av1-de",
                tipo: "opcion-multiple",
                pregunta: "Was ist darin zu sehen?",
                opciones: ["Ein Altar", "Eine Fahne", "Ein Schwert"],
                correctas: ["Ein Altar", "Eine Fahne"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av1-de",
                tipo: "texto",
                pregunta: "Über dieser Tür befindet sich eine Gedenktafel. In welchem Jahr wurde diese Tafel angebracht?",
                correctas: ["1952"]
            },
            {
                reto: 13,
                id: "R13-Av1-de",
                tipo: "texto",
                pregunta: "In welchem Jahr wurde dieses Haus errichtet? Ein Hinweis! Schauen Sie auf den oberen Teil der Fassade.",
                correctas: ["1906"]
            },
            {
                reto: 14,
                id: "R14-Av1-de",
                tipo: "opcion",
                pregunta: "Was ist darin zu sehen?",
                opciones: ["Eine Stierkampfarena", "Römische Bäder", "Eine U-Bahn-Station"],
                correctas: ["Römische Bäder"],
                multiple: false
            },
            {
                reto: 15,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 16,
                id: "R16-Av1-de",
                tipo: "opcion",
                pregunta: "Könnten Sie sagen, welche geometrische Form er hat?",
                opciones: ["Sechseckig", "Achteckig", "Viereckig"],
                correctas: ["Achteckig"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av1-de",
                tipo: "texto",
                pregunta: "Aus wie vielen Bögen besteht die Tür?",
                correctas: ["6"]
            },
            {
                reto: 18,
                id: "R18-Av1-de",
                tipo: "opcion",
                pregunta: "Erinnern Sie sich, welches Tier das Stadtwappen krönt?",
                opciones: ["Ein Drache", "Eine Fledermaus", "Ein Pferd"],
                correctas: ["Eine Fledermaus"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av1-de",
                tipo: "opcion",
                pregunta: "Achten Sie auf die Fassade des ersten Turms! Welche in Valencia heimische Zitrusfrucht schmückt die Fassade?",
                opciones: ["Zitronen", "Grapefruits", "Orangen"],
                correctas: ["Orangen"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-03",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-03"
            },
            {
                reto: 21,
                id: "R21-Av1-de",
                tipo: "texto",
                pregunta: "Könnten Sie mir sagen, welches Geschäft sich in diesem Gebäude befindet?",
                correctas: ["?"]
            },
            {
                reto: 22,
                id: "R22-Av1-de",
                tipo: "opcion-multiple",
                pregunta: "Über dem Haupteingang, in einem Rundbogen, repräsentieren allegorische Figuren die fünf Kontinente. Was trägt die mittlere Figur?",
                opciones: ["Eine Fackel", "Ein Schwert", "Eine Krone"],
                correctas: ["Eine Fackel", "Ein Schwert"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av1-de",
                tipo: "opcion",
                pregunta: "Was trägt die Figur in der Hand?",
                opciones: ["Eine Waage", "Ein Buch", "Eine Feder"],
                correctas: ["Eine Waage"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av1-de",
                tipo: "texto",
                pregunta: "Wie viele Stockwerke hat das Gebäude, das Erdgeschoss mitgezählt?",
                correctas: ["10"]
            },
            {
                reto: 25,
                id: "R25-Av1-de",
                tipo: "opcion",
                pregunta: "Suchen Sie das Glasfenster mit den Farben der valencianischen Senyera in der Fassade des Gebäudes. Können Sie bestimmen, welche Form es hat?",
                opciones: ["Viereckig", "Rund", "Dreieckig"],
                correctas: ["Rund"],
                multiple: false
            },
            {
                reto: 26,
                id: "R26-Av1-de",
                tipo: "opcion-multiple",
                pregunta: "Was hält die Jungfrau in ihrer Hand?",
                opciones: ["Einen Rosenkranz", "Ein Kind", "Eine Krone"],
                correctas: ["Einen Rosenkranz", "Ein Kind"],
                multiple: true
            },
            {
                reto: 27,
                id: "R27-Av1-de",
                tipo: "opcion",
                pregunta: "Was übergibt der Engel dem Kind?",
                opciones: ["Eine Taube", "Eine Weltkugel", "Nahrungsmittel"],
                correctas: ["Eine Weltkugel"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 29,
                id: "R29-Av1-de",
                tipo: "opcion-multiple",
                pregunta: "Der Fährmann, der gegen die Strömung rudert.",
                opciones: ["Ein Mann mit traurigem Gesicht, der ein kleines Holzboot steuert, flieht gegen die Strömung vor einem Monster."],
                correctas: ["Ein Mann mit traurigem Gesicht, der ein kleines Holzboot steuert, flieht gegen die Strömung vor einem Monster."],
                multiple: true
            },
            {
                reto: 30,
                id: "R30-Av1-de",
                tipo: "opcion-multiple",
                pregunta: "Ein toter Baum, Symbol der Sünde, ist zwischen den beiden Türflügeln zu sehen und erfüllt die Funktion eines Mittelpfostens.",
                opciones: ["Achten Sie in der Baumkrone darauf, wie sich 4 nackte Männer gegenseitig geißeln."],
                correctas: ["Achten Sie in der Baumkrone darauf, wie sich 4 nackte Männer gegenseitig geißeln."],
                multiple: true
            },
            {
                reto: 31,
                id: "R31-Av1-de",
                tipo: "opcion-multiple",
                pregunta: "Rechts ein Engel, der seinen Penis zeigt und…",
                opciones: ["…im Begriff ist, ihn in eine Vase einzuführen, die er mit der anderen Hand hält. Etwas seltsam und ungewöhnlich, finden Sie nicht?"],
                correctas: ["…im Begriff ist, ihn in eine Vase einzuführen, die er mit der anderen Hand hält. Etwas seltsam und ungewöhnlich, finden Sie nicht?"],
                multiple: true
            },
            {
                reto: 32,
                id: "R32-Av1-de",
                tipo: "opcion-multiple",
                pregunta: "In der Mitte der Bärtige und der Löwe:",
                opciones: ["Eine originelle und widersprüchliche Szene, in der ausgerechnet der Löwe der Zahme ist und nicht der bärtige Alte."],
                correctas: ["Eine originelle und widersprüchliche Szene, in der ausgerechnet der Löwe der Zahme ist und nicht der bärtige Alte."],
                multiple: true
            },
            {
                reto: 33,
                id: "R33-Av1-de",
                tipo: "opcion-multiple",
                pregunta: "Hier kommt eine Extraaufgabe! Suchen Sie den Lüstling der Lonja!",
                opciones: ["In einem ihrer Fenster finden Sie einen gemeißelten Mann: Sein Kopf ist nicht zu sehen, wohl aber seine Genitalien, und das sehr deutlich."],
                correctas: ["In einem ihrer Fenster finden Sie einen gemeißelten Mann: Sein Kopf ist nicht zu sehen, wohl aber seine Genitalien, und das sehr deutlich."],
                multiple: true
            },
            {
                reto: 34,
                id: "R34-Av1-de",
                tipo: "opcion",
                pregunta: "Was hält die Figur in ihren Händen?",
                opciones: ["Einen Schild", "Eine Muschel", "Einen Krug", "Ein Schwert"],
                correctas: ["Eine Muschel"],
                multiple: false
            },
            {
                reto: 35,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            },
        ],
        zh: [
            // Array de retos Aventura1 CHINO
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av1-zh",
                tipo: "opcion",
                pregunta: "使用València be Guides可以进行多少次冒险？",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av1-zh",
                tipo: "opcion",
                pregunta: "现在是开始冒险的好时机吗？",
                opciones: ["是", "否"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av1-zh",
                tipo: "opcion",
                pregunta: "这是您的第一个挑战，很简单。您能告诉我这座城楼叫什么名字吗？",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av1-zh",
                tipo: "opcion",
                pregunta: "城楼顶端飘扬着巴伦西亚的旗帜。它的颜色有红色、黄色，还有……什么颜色？",
                opciones: ["紫色", "绿色", "蓝色"],
                correctas: ["蓝色"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av1-zh",
                tipo: "texto",
                pregunta: "您能告诉我这条街的名字吗？",
                correctas: ["Calle Muro de Santa Ana"]
            },
            {
                reto: 6,
                id: "R6-Av1-zh",
                tipo: "opcion",
                pregunta: "圣劳伦斯手里拿着什么？",
                opciones: ["一只鸽子", "一把勺子", "一个烤架"],
                correctas: ["一个烤架"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av1-zh",
                tipo: "opcion",
                pregunta: "海神尼普顿用哪只手拿着丰饶角？",
                opciones: ["左手", "右手"],
                correctas: ["右手"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av1-zh",
                tipo: "texto",
                pregunta: "喷泉周围有几尊人像？",
                correctas: ["8"]
            },
            {
                reto: 9,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 10,
                id: "R10-Av1-zh",
                tipo: "opcion",
                pregunta: "祭坛画的边框上可以看到什么雕刻形象？",
                opciones: ["一条龙", "一只蝙蝠", "一顶王冠"],
                correctas: ["一顶王冠"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av1-zh",
                tipo: "opcion-multiple",
                pregunta: "里面能看到什么？",
                opciones: ["一座祭坛", "一面旗帜", "一把剑"],
                correctas: ["一座祭坛", "一面旗帜"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av1-zh",
                tipo: "texto",
                pregunta: "这扇门的上方有一块纪念牌。这块牌子是哪一年设立的？",
                correctas: ["1952"]
            },
            {
                reto: 13,
                id: "R13-Av1-zh",
                tipo: "texto",
                pregunta: "这座建筑建于哪一年？线索！请看立面的上方。",
                correctas: ["1906"]
            },
            {
                reto: 14,
                id: "R14-Av1-zh",
                tipo: "opcion",
                pregunta: "里面能看到什么？",
                opciones: ["一座斗牛场", "一处古罗马浴场", "一座地铁站"],
                correctas: ["一处古罗马浴场"],
                multiple: false
            },
            {
                reto: 15,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 16,
                id: "R16-Av1-zh",
                tipo: "opcion",
                pregunta: "您能判断它是什么几何形状吗？",
                opciones: ["六边形", "八边形", "四边形"],
                correctas: ["八边形"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av1-zh",
                tipo: "texto",
                pregunta: "这座大门由几道拱券组成？",
                correctas: ["6"]
            },
            {
                reto: 18,
                id: "R18-Av1-zh",
                tipo: "opcion",
                pregunta: "您还记得市徽顶上是什么动物吗？",
                opciones: ["一条龙", "一只蝙蝠", "一匹马"],
                correctas: ["一只蝙蝠"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av1-zh",
                tipo: "opcion",
                pregunta: "请留意第一座塔楼的立面！装饰立面的是哪种巴伦西亚本地的柑橘类水果？",
                opciones: ["柠檬", "葡萄柚", "橙子"],
                correctas: ["橙子"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-03",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-03"
            },
            {
                reto: 21,
                id: "R21-Av1-zh",
                tipo: "texto",
                pregunta: "您能告诉我这座建筑里是一家什么店铺吗？",
                correctas: ["?"]
            },
            {
                reto: 22,
                id: "R22-Av1-zh",
                tipo: "opcion-multiple",
                pregunta: "主入口上方的半圆拱内，寓意人物代表着五大洲。中央的人物拿着什么？",
                opciones: ["一支火炬", "一把剑", "一顶王冠"],
                correctas: ["一支火炬", "一把剑"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av1-zh",
                tipo: "opcion",
                pregunta: "这尊雕像手里拿着什么？",
                opciones: ["一架天平", "一本书", "一支羽毛笔"],
                correctas: ["一架天平"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av1-zh",
                tipo: "texto",
                pregunta: "算上一楼，这座建筑一共有几层？",
                correctas: ["10"]
            },
            {
                reto: 25,
                id: "R25-Av1-zh",
                tipo: "opcion",
                pregunta: "请在建筑的立面上寻找带有巴伦西亚Senyera旗帜颜色的彩色玻璃窗。您能看出它是什么形状吗？",
                opciones: ["四边形", "圆形", "三角形"],
                correctas: ["圆形"],
                multiple: false
            },
            {
                reto: 26,
                id: "R26-Av1-zh",
                tipo: "opcion-multiple",
                pregunta: "圣母手中拿着什么？",
                opciones: ["一串念珠", "一个孩子", "一顶王冠"],
                correctas: ["一串念珠", "一个孩子"],
                multiple: true
            },
            {
                reto: 27,
                id: "R27-Av1-zh",
                tipo: "opcion",
                pregunta: "天使把什么交给孩子？",
                opciones: ["一只鸽子", "一个宝球", "食物"],
                correctas: ["一个宝球"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 29,
                id: "R29-Av1-zh",
                tipo: "opcion-multiple",
                pregunta: "逆流划桨的船夫。",
                opciones: ["一个面带愁容的男子驾着小木船，逆流而上，逃离一只怪物。"],
                correctas: ["一个面带愁容的男子驾着小木船，逆流而上，逃离一只怪物。"],
                multiple: true
            },
            {
                reto: 30,
                id: "R30-Av1-zh",
                tipo: "opcion-multiple",
                pregunta: "两扇门扉之间有一棵枯树，象征罪孽，起着中柱的作用。",
                opciones: ["请看树冠处，4个裸体男子正在互相鞭打。"],
                correctas: ["请看树冠处，4个裸体男子正在互相鞭打。"],
                multiple: true
            },
            {
                reto: 31,
                id: "R31-Av1-zh",
                tipo: "opcion-multiple",
                pregunta: "右边，一位天使露出阳具，并……",
                opciones: ["……准备把它放进另一只手拿着的花瓶里。真是奇怪又少见，您不觉得吗？"],
                correctas: ["……准备把它放进另一只手拿着的花瓶里。真是奇怪又少见，您不觉得吗？"],
                multiple: true
            },
            {
                reto: 32,
                id: "R32-Av1-zh",
                tipo: "opcion-multiple",
                pregunta: "中间，是大胡子和狮子：",
                opciones: ["这是一个别致而矛盾的场景，温顺的恰恰是狮子，而不是那位大胡子老人。"],
                correctas: ["这是一个别致而矛盾的场景，温顺的恰恰是狮子，而不是那位大胡子老人。"],
                multiple: true
            },
            {
                reto: 33,
                id: "R33-Av1-zh",
                tipo: "opcion-multiple",
                pregunta: "这里有一个额外的挑战！请寻找Lonja交易所的行淫者！",
                opciones: ["在它的一扇窗户上，您会发现一个雕刻的男子：看不到他的头，却能看到他的生殖器，而且非常清楚。"],
                correctas: ["在它的一扇窗户上，您会发现一个雕刻的男子：看不到他的头，却能看到他的生殖器，而且非常清楚。"],
                multiple: true
            },
            {
                reto: 34,
                id: "R34-Av1-zh",
                tipo: "opcion",
                pregunta: "雕像手里拿着什么？",
                opciones: ["一面盾牌", "一枚贝壳", "一只水罐", "一把剑"],
                correctas: ["一枚贝壳"],
                multiple: false
            },
            {
                reto: 35,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            },
        ],
        pl: [
            // Array de retos Aventura1 POLACO
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av1-pl",
                tipo: "opcion",
                pregunta: "Ile przygód można przeżyć z València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av1-pl",
                tipo: "opcion",
                pregunta: "Czy to dobry moment, aby rozpocząć przygodę?",
                opciones: ["Tak", "Nie"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av1-pl",
                tipo: "opcion",
                pregunta: "Oto pierwsze z wyzwań; to jest łatwiutkie. Czy potrafią Państwo powiedzieć, jak nazywają się te wieże?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av1-pl",
                tipo: "opcion",
                pregunta: "Na szczycie wież powiewa flaga Walencji. Jej kolory to czerwony, żółty i… jaki jeszcze?",
                opciones: ["Fioletowy", "Zielony", "Niebieski"],
                correctas: ["Niebieski"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av1-pl",
                tipo: "texto",
                pregunta: "Czy potrafią Państwo podać nazwę tej ulicy?",
                correctas: ["Calle Muro de Santa Ana"]
            },
            {
                reto: 6,
                id: "R6-Av1-pl",
                tipo: "opcion",
                pregunta: "Co trzyma w ręce święty Wawrzyniec?",
                opciones: ["Gołąb", "Łyżka", "Ruszt"],
                correctas: ["Ruszt"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av1-pl",
                tipo: "opcion",
                pregunta: "W której ręce Neptun trzyma róg obfitości?",
                opciones: ["W lewej", "W prawej"],
                correctas: ["W prawej"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av1-pl",
                tipo: "texto",
                pregunta: "Ile postaci otacza fontannę?",
                correctas: ["8"]
            },
            {
                reto: 9,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 10,
                id: "R10-Av1-pl",
                tipo: "opcion",
                pregunta: "Jaką rzeźbioną figurę widać na ramie retabulum?",
                opciones: ["Smok", "Nietoperz", "Korona"],
                correctas: ["Korona"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av1-pl",
                tipo: "opcion-multiple",
                pregunta: "Co widać w środku?",
                opciones: ["Ołtarz", "Chorągiew", "Miecz"],
                correctas: ["Ołtarz", "Chorągiew"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av1-pl",
                tipo: "texto",
                pregunta: "Nad tymi drzwiami znajduje się tablica pamiątkowa. W którym roku ją umieszczono?",
                correctas: ["1952"]
            },
            {
                reto: 13,
                id: "R13-Av1-pl",
                tipo: "texto",
                pregunta: "W którym roku zbudowano tę kamienicę? Wskazówka! Proszę spojrzeć na górną część fasady.",
                correctas: ["1906"]
            },
            {
                reto: 14,
                id: "R14-Av1-pl",
                tipo: "opcion",
                pregunta: "Co widać w środku?",
                opciones: ["Arena do walk byków", "Rzymskie łaźnie", "Stacja metra"],
                correctas: ["Rzymskie łaźnie"],
                multiple: false
            },
            {
                reto: 15,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 16,
                id: "R16-Av1-pl",
                tipo: "opcion",
                pregunta: "Czy potrafią Państwo określić, jaki ma kształt?",
                opciones: ["Sześciokątny", "Ośmiokątny", "Czworokątny"],
                correctas: ["Ośmiokątny"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av1-pl",
                tipo: "texto",
                pregunta: "Z ilu łuków składa się portal?",
                correctas: ["6"]
            },
            {
                reto: 18,
                id: "R18-Av1-pl",
                tipo: "opcion",
                pregunta: "Czy pamiętają Państwo, jakie zwierzę wieńczy herb miasta?",
                opciones: ["Smok", "Nietoperz", "Koń"],
                correctas: ["Nietoperz"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av1-pl",
                tipo: "opcion",
                pregunta: "Proszę zwrócić uwagę na fasadę pierwszej wieży! Jakie cytrusy pochodzące z Walencji zdobią fasadę?",
                opciones: ["Cytryny", "Grejpfruty", "Pomarańcze"],
                correctas: ["Pomarańcze"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-03",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-03"
            },
            {
                reto: 21,
                id: "R21-Av1-pl",
                tipo: "texto",
                pregunta: "Czy potrafią Państwo powiedzieć, jaki sklep mieści się w tym budynku?",
                correctas: ["?"]
            },
            {
                reto: 22,
                id: "R22-Av1-pl",
                tipo: "opcion-multiple",
                pregunta: "Nad głównym wejściem, w łuku półkolistym, alegoryczne postacie przedstawiają pięć kontynentów. Co trzyma środkowa postać?",
                opciones: ["Pochodnia", "Miecz", "Korona"],
                correctas: ["Pochodnia", "Miecz"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av1-pl",
                tipo: "opcion",
                pregunta: "Co trzyma postać w ręce?",
                opciones: ["Waga", "Książka", "Pióro"],
                correctas: ["Waga"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av1-pl",
                tipo: "texto",
                pregunta: "Ile pięter ma budynek, wliczając parter?",
                correctas: ["10"]
            },
            {
                reto: 25,
                id: "R25-Av1-pl",
                tipo: "opcion",
                pregunta: "Proszę odszukać na fasadzie budynku witraż w barwach walenckiej flagi, zwanej Senyera. Czy potrafią Państwo określić, jaki ma kształt?",
                opciones: ["Czworokątny", "Okrągły", "Trójkątny"],
                correctas: ["Okrągły"],
                multiple: false
            },
            {
                reto: 26,
                id: "R26-Av1-pl",
                tipo: "opcion-multiple",
                pregunta: "Co trzyma w ręce Matka Boska?",
                opciones: ["Różaniec", "Dziecko", "Korona"],
                correctas: ["Różaniec", "Dziecko"],
                multiple: true
            },
            {
                reto: 27,
                id: "R27-Av1-pl",
                tipo: "opcion",
                pregunta: "Co anioł daje dziecku?",
                opciones: ["Gołąb", "Kula", "Jedzenie"],
                correctas: ["Kula"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 29,
                id: "R29-Av1-pl",
                tipo: "opcion-multiple",
                pregunta: "Przewoźnik, który wiosłuje pod prąd.",
                opciones: ["Mężczyzna o smutnej twarzy, płynący małą drewnianą łódką, ucieka pod prąd przed potworem."],
                correctas: ["Mężczyzna o smutnej twarzy, płynący małą drewnianą łódką, ucieka pod prąd przed potworem."],
                multiple: true
            },
            {
                reto: 30,
                id: "R30-Av1-pl",
                tipo: "opcion-multiple",
                pregunta: "Między dwoma skrzydłami drzwi widać martwe drzewo, symbol grzechu, które pełni rolę środkowego filaru.",
                opciones: ["Proszę zobaczyć, jak w koronie drzewa 4 nagich mężczyzn chłoszcze się nawzajem."],
                correctas: ["Proszę zobaczyć, jak w koronie drzewa 4 nagich mężczyzn chłoszcze się nawzajem."],
                multiple: true
            },
            {
                reto: 31,
                id: "R31-Av1-pl",
                tipo: "opcion-multiple",
                pregunta: "Po prawej stronie anioł, który pokazuje penis i…",
                opciones: ["…zamierza włożyć go do dzbana trzymanego w drugiej ręce. Dziwne i niecodzienne, prawda?"],
                correctas: ["…zamierza włożyć go do dzbana trzymanego w drugiej ręce. Dziwne i niecodzienne, prawda?"],
                multiple: true
            },
            {
                reto: 32,
                id: "R32-Av1-pl",
                tipo: "opcion-multiple",
                pregunta: "Pośrodku brodacz i lew:",
                opciones: ["Oryginalna i przewrotna scena, w której łagodny jest właśnie lew, a nie brodaty starzec."],
                correctas: ["Oryginalna i przewrotna scena, w której łagodny jest właśnie lew, a nie brodaty starzec."],
                multiple: true
            },
            {
                reto: 33,
                id: "R33-Av1-pl",
                tipo: "opcion-multiple",
                pregunta: "A oto dodatkowe wyzwanie! Proszę odnaleźć rozpustnika z budynku Lonja!",
                opciones: ["W jednym z okien znajdą Państwo wyrzeźbionego mężczyznę: nie widać jego głowy, za to genitalia, i to bardzo wyraźnie."],
                correctas: ["W jednym z okien znajdą Państwo wyrzeźbionego mężczyznę: nie widać jego głowy, za to genitalia, i to bardzo wyraźnie."],
                multiple: true
            },
            {
                reto: 34,
                id: "R34-Av1-pl",
                tipo: "opcion",
                pregunta: "Co trzyma w rękach ta postać?",
                opciones: ["Tarcza", "Muszla", "Dzban", "Miecz"],
                correctas: ["Muszla"],
                multiple: false
            },
            {
                reto: 35,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            },
        ],
        pt: [
            // Array de retos Aventura1 PORTUGUÊS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av1-pt",
                tipo: "opcion",
                pregunta: "Quantas aventuras podem ser feitas com València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av1-pt",
                tipo: "opcion",
                pregunta: "É um bom momento para começar a sua aventura?",
                opciones: ["Sim", "Não"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av1-pt",
                tipo: "opcion",
                pregunta: "Aqui vai o primeiro dos seus desafios; este é muito fácil. Saberia dizer-me como se chamam estas torres?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av1-pt",
                tipo: "opcion",
                pregunta: "No cimo das torres ondeia a bandeira de Valência. As suas cores são o vermelho, o amarelo e… qual mais?",
                opciones: ["Violeta", "Verde", "Azul"],
                correctas: ["Azul"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av1-pt",
                tipo: "texto",
                pregunta: "Saberia dizer-me o nome da rua?",
                correctas: ["Calle Muro de Santa Ana"]
            },
            {
                reto: 6,
                id: "R6-Av1-pt",
                tipo: "opcion",
                pregunta: "O que tem São Lourenço na mão?",
                opciones: ["Uma pomba", "Uma colher", "Uma grelha"],
                correctas: ["Uma grelha"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av1-pt",
                tipo: "opcion",
                pregunta: "Com que mão segura Neptuno a cornucópia da abundância?",
                opciones: ["Esquerda", "Direita"],
                correctas: ["Direita"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av1-pt",
                tipo: "texto",
                pregunta: "Quantas figuras rodeiam a fonte?",
                correctas: ["8"]
            },
            {
                reto: 9,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 10,
                id: "R10-Av1-pt",
                tipo: "opcion",
                pregunta: "Que figura esculpida se pode ver na moldura do retábulo?",
                opciones: ["Um dragão", "Um morcego", "Uma coroa"],
                correctas: ["Uma coroa"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av1-pt",
                tipo: "opcion-multiple",
                pregunta: "O que se pode ver dentro?",
                opciones: ["Um altar", "Uma bandeira", "Uma espada"],
                correctas: ["Um altar", "Uma bandeira"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av1-pt",
                tipo: "texto",
                pregunta: "Sobre esta porta há uma placa comemorativa. Em que ano foi exposta essa placa?",
                correctas: ["1952"]
            },
            {
                reto: 13,
                id: "R13-Av1-pt",
                tipo: "texto",
                pregunta: "Em que ano foi construído este edifício? Uma pista! Olhe para a parte superior da fachada.",
                correctas: ["1906"]
            },
            {
                reto: 14,
                id: "R14-Av1-pt",
                tipo: "opcion",
                pregunta: "O que se pode ver dentro?",
                opciones: ["Uma praça de touros", "Uns banhos romanos", "Uma estação de metro"],
                correctas: ["Uns banhos romanos"],
                multiple: false
            },
            {
                reto: 15,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 16,
                id: "R16-Av1-pt",
                tipo: "opcion",
                pregunta: "Saberia determinar que geometria tem?",
                opciones: ["Hexagonal", "Octogonal", "Quadrangular"],
                correctas: ["Octogonal"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av1-pt",
                tipo: "texto",
                pregunta: "Quantos arcos compõem a porta?",
                correctas: ["6"]
            },
            {
                reto: 18,
                id: "R18-Av1-pt",
                tipo: "opcion",
                pregunta: "Lembra-se de qual é o animal que coroa o escudo municipal?",
                opciones: ["Um dragão", "Um morcego", "Um cavalo"],
                correctas: ["Um morcego"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av1-pt",
                tipo: "opcion",
                pregunta: "Preste atenção à fachada da primeira torre! Que fruto cítrico natural de Valência decora a fachada?",
                opciones: ["Limões", "Toranjas", "Laranjas"],
                correctas: ["Laranjas"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-03",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-03"
            },
            {
                reto: 21,
                id: "R21-Av1-pt",
                tipo: "texto",
                pregunta: "Saberia dizer-me que estabelecimento comercial alberga esse edifício?",
                correctas: ["?"]
            },
            {
                reto: 22,
                id: "R22-Av1-pt",
                tipo: "opcion-multiple",
                pregunta: "Sobre a entrada principal, num arco de volta inteira, figuras alegóricas representam os cinco continentes. O que segura a figura central?",
                opciones: ["Uma tocha", "Uma espada", "Uma coroa"],
                correctas: ["Uma tocha", "Uma espada"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av1-pt",
                tipo: "opcion",
                pregunta: "O que tem a figura na mão?",
                opciones: ["Uma balança", "Um livro", "Uma pena"],
                correctas: ["Uma balança"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av1-pt",
                tipo: "texto",
                pregunta: "Quantos andares tem o edifício, contando com o rés-do-chão?",
                correctas: ["10"]
            },
            {
                reto: 25,
                id: "R25-Av1-pt",
                tipo: "opcion",
                pregunta: "Procure o vitral com as cores da Senyera valenciana na fachada do edifício. Saberia determinar que forma tem?",
                opciones: ["Quadrangular", "Redonda", "Triangular"],
                correctas: ["Redonda"],
                multiple: false
            },
            {
                reto: 26,
                id: "R26-Av1-pt",
                tipo: "opcion-multiple",
                pregunta: "O que segura a Virgem na mão?",
                opciones: ["Um rosário", "Um menino", "Uma coroa"],
                correctas: ["Um rosário", "Um menino"],
                multiple: true
            },
            {
                reto: 27,
                id: "R27-Av1-pt",
                tipo: "opcion",
                pregunta: "O que entrega o anjo ao menino?",
                opciones: ["Uma pomba", "Um orbe", "Alimentos"],
                correctas: ["Um orbe"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 29,
                id: "R29-Av1-pt",
                tipo: "opcion-multiple",
                pregunta: "O barqueiro que rema contra a corrente.",
                opciones: ["Um homem de rosto triste que maneja um pequeno bote de madeira escapa, contra a corrente, de um monstro."],
                correctas: ["Um homem de rosto triste que maneja um pequeno bote de madeira escapa, contra a corrente, de um monstro."],
                multiple: true
            },
            {
                reto: 30,
                id: "R30-Av1-pt",
                tipo: "opcion-multiple",
                pregunta: "Uma árvore morta, símbolo do pecado, vê-se entre as duas folhas da porta e cumpre a função de mainel.",
                opciones: ["Observe na copa da árvore como 4 homens nus se açoitam entre si."],
                correctas: ["Observe na copa da árvore como 4 homens nus se açoitam entre si."],
                multiple: true
            },
            {
                reto: 31,
                id: "R31-Av1-pt",
                tipo: "opcion-multiple",
                pregunta: "À direita, um anjo que mostra o seu pénis e…",
                opciones: ["…se dispõe a introduzi-lo num jarro que segura com a outra mão. Algo estranho e invulgar, não lhe parece?"],
                correctas: ["…se dispõe a introduzi-lo num jarro que segura com a outra mão. Algo estranho e invulgar, não lhe parece?"],
                multiple: true
            },
            {
                reto: 32,
                id: "R32-Av1-pt",
                tipo: "opcion-multiple",
                pregunta: "No centro, o barbudo e o leão:",
                opciones: ["Cena original e contraditória na qual o manso é precisamente o leão e não o ancião barbudo."],
                correctas: ["Cena original e contraditória na qual o manso é precisamente o leão e não o ancião barbudo."],
                multiple: true
            },
            {
                reto: 33,
                id: "R33-Av1-pt",
                tipo: "opcion-multiple",
                pregunta: "Aqui vai um desafio extra! Procure o fornicador da Lonja!",
                opciones: ["Numa das suas janelas encontrará um homem talhado: não se distingue a sua cabeça, mas sim os seus genitais, e muito claramente."],
                correctas: ["Numa das suas janelas encontrará um homem talhado: não se distingue a sua cabeça, mas sim os seus genitais, e muito claramente."],
                multiple: true
            },
            {
                reto: 34,
                id: "R34-Av1-pt",
                tipo: "opcion",
                pregunta: "O que segura a figura com as mãos?",
                opciones: ["Um escudo", "Uma concha", "Um jarro", "Uma espada"],
                correctas: ["Uma concha"],
                multiple: false
            },
            {
                reto: 35,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            },
        ],
        ru: [
            // Array de retos Aventura1 RUSO
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av1-ru",
                tipo: "opcion",
                pregunta: "Сколько приключений можно совершить с València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av1-ru",
                tipo: "opcion",
                pregunta: "Сейчас хорошее время для начала приключения?",
                opciones: ["Да", "Нет"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av1-ru",
                tipo: "opcion",
                pregunta: "Вот и первое задание; оно совсем простое. Сможете сказать, как называются эти башни?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av1-ru",
                tipo: "opcion",
                pregunta: "На вершине башен развевается флаг Валенсии. Его цвета — красный, жёлтый и… какой ещё?",
                opciones: ["Фиолетовый", "Зелёный", "Синий"],
                correctas: ["Синий"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av1-ru",
                tipo: "texto",
                pregunta: "Сможете сказать, как называется эта улица?",
                correctas: ["Calle Muro de Santa Ana"]
            },
            {
                reto: 6,
                id: "R6-Av1-ru",
                tipo: "opcion",
                pregunta: "Что держит в руке святой Лаврентий?",
                opciones: ["Голубь", "Ложка", "Решётка для жарки"],
                correctas: ["Решётка для жарки"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av1-ru",
                tipo: "opcion",
                pregunta: "В какой руке Нептун держит рог изобилия?",
                opciones: ["В левой", "В правой"],
                correctas: ["В правой"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av1-ru",
                tipo: "texto",
                pregunta: "Сколько фигур окружает фонтан?",
                correctas: ["8"]
            },
            {
                reto: 9,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 10,
                id: "R10-Av1-ru",
                tipo: "opcion",
                pregunta: "Какую фигуру, вырезанную на раме панно, можно увидеть?",
                opciones: ["Дракон", "Летучая мышь", "Корона"],
                correctas: ["Корона"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av1-ru",
                tipo: "opcion-multiple",
                pregunta: "Что можно увидеть внутри?",
                opciones: ["Алтарь", "Флаг", "Меч"],
                correctas: ["Алтарь", "Флаг"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av1-ru",
                tipo: "texto",
                pregunta: "Над этой дверью находится памятная табличка. В каком году её установили?",
                correctas: ["1952"]
            },
            {
                reto: 13,
                id: "R13-Av1-ru",
                tipo: "texto",
                pregunta: "В каком году построили этот дом? Подсказка! Посмотрите на верхнюю часть фасада.",
                correctas: ["1906"]
            },
            {
                reto: 14,
                id: "R14-Av1-ru",
                tipo: "opcion",
                pregunta: "Что можно увидеть внутри?",
                opciones: ["Арена для корриды", "Римские бани", "Станция метро"],
                correctas: ["Римские бани"],
                multiple: false
            },
            {
                reto: 15,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 16,
                id: "R16-Av1-ru",
                tipo: "opcion",
                pregunta: "Сможете определить, какой она формы?",
                opciones: ["Шестиугольная", "Восьмиугольная", "Четырёхугольная"],
                correctas: ["Восьмиугольная"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av1-ru",
                tipo: "texto",
                pregunta: "Из скольких арок состоит портал?",
                correctas: ["6"]
            },
            {
                reto: 18,
                id: "R18-Av1-ru",
                tipo: "opcion",
                pregunta: "Помните, какое животное венчает городской герб?",
                opciones: ["Дракон", "Летучая мышь", "Лошадь"],
                correctas: ["Летучая мышь"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av1-ru",
                tipo: "opcion",
                pregunta: "Обратите внимание на фасад первой башни! Какие цитрусовые, родные для Валенсии, украшают фасад?",
                opciones: ["Лимоны", "Грейпфруты", "Апельсины"],
                correctas: ["Апельсины"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-03",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-03"
            },
            {
                reto: 21,
                id: "R21-Av1-ru",
                tipo: "texto",
                pregunta: "Сможете сказать, какой магазин находится в этом здании?",
                correctas: ["?"]
            },
            {
                reto: 22,
                id: "R22-Av1-ru",
                tipo: "opcion-multiple",
                pregunta: "Над главным входом, в полуциркульной арке, аллегорические фигуры изображают пять континентов. Что держит центральная фигура?",
                opciones: ["Факел", "Меч", "Корона"],
                correctas: ["Факел", "Меч"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av1-ru",
                tipo: "opcion",
                pregunta: "Что держит в руке эта фигура?",
                opciones: ["Весы", "Книга", "Перо"],
                correctas: ["Весы"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av1-ru",
                tipo: "texto",
                pregunta: "Сколько этажей в этом здании, включая первый?",
                correctas: ["10"]
            },
            {
                reto: 25,
                id: "R25-Av1-ru",
                tipo: "opcion",
                pregunta: "Найдите на фасаде здания витраж в цветах валенсийской Senyera. Сможете определить, какой он формы?",
                opciones: ["Четырёхугольная", "Круглая", "Треугольная"],
                correctas: ["Круглая"],
                multiple: false
            },
            {
                reto: 26,
                id: "R26-Av1-ru",
                tipo: "opcion-multiple",
                pregunta: "Что Богоматерь держит в руке?",
                opciones: ["Чётки", "Младенец", "Корона"],
                correctas: ["Чётки", "Младенец"],
                multiple: true
            },
            {
                reto: 27,
                id: "R27-Av1-ru",
                tipo: "opcion",
                pregunta: "Что ангел передаёт младенцу?",
                opciones: ["Голубь", "Держава", "Еда"],
                correctas: ["Держава"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 29,
                id: "R29-Av1-ru",
                tipo: "opcion-multiple",
                pregunta: "Лодочник, гребущий против течения.",
                opciones: ["Мужчина с печальным лицом, управляя маленькой деревянной лодкой, уходит против течения от чудовища."],
                correctas: ["Мужчина с печальным лицом, управляя маленькой деревянной лодкой, уходит против течения от чудовища."],
                multiple: true
            },
            {
                reto: 30,
                id: "R30-Av1-ru",
                tipo: "opcion-multiple",
                pregunta: "Мёртвое дерево, символ греха, видно между двумя створками двери: оно служит столбом, который разделяет проём.",
                opciones: ["Посмотрите на крону дерева: там 4 обнажённых мужчины хлещут друг друга."],
                correctas: ["Посмотрите на крону дерева: там 4 обнажённых мужчины хлещут друг друга."],
                multiple: true
            },
            {
                reto: 31,
                id: "R31-Av1-ru",
                tipo: "opcion-multiple",
                pregunta: "Справа — ангел, который показывает свой половой член и…",
                opciones: ["…собирается ввести его в кувшин, который держит другой рукой. Несколько странно и необычно, не правда ли?"],
                correctas: ["…собирается ввести его в кувшин, который держит другой рукой. Несколько странно и необычно, не правда ли?"],
                multiple: true
            },
            {
                reto: 32,
                id: "R32-Av1-ru",
                tipo: "opcion-multiple",
                pregunta: "В центре — бородач и лев:",
                opciones: ["Оригинальная и противоречивая сцена, в которой смирен именно лев, а не бородатый старик."],
                correctas: ["Оригинальная и противоречивая сцена, в которой смирен именно лев, а не бородатый старик."],
                multiple: true
            },
            {
                reto: 33,
                id: "R33-Av1-ru",
                tipo: "opcion-multiple",
                pregunta: "А вот и дополнительное задание! Найдите блудника биржи Lonja!",
                opciones: ["В одном из её окон вы найдёте высеченного мужчину: его головы не видно, зато гениталии — очень отчётливо."],
                correctas: ["В одном из её окон вы найдёте высеченного мужчину: его головы не видно, зато гениталии — очень отчётливо."],
                multiple: true
            },
            {
                reto: 34,
                id: "R34-Av1-ru",
                tipo: "opcion",
                pregunta: "Что держит фигура в руках?",
                opciones: ["Щит", "Раковина", "Кувшин", "Меч"],
                correctas: ["Раковина"],
                multiple: false
            },
            {
                reto: 35,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            },
        ],
        uk: [
            // Array de retos Aventura1 UCRANIANO
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av1-uk",
                tipo: "opcion",
                pregunta: "Скільки пригод можна здійснити з València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av1-uk",
                tipo: "opcion",
                pregunta: "Чи зараз гарний момент для початку пригоди?",
                opciones: ["Так", "Ні"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av1-uk",
                tipo: "opcion",
                pregunta: "Ось і перше завдання; воно зовсім просте. Зможете сказати, як називаються ці вежі?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av1-uk",
                tipo: "opcion",
                pregunta: "На вершині веж майорить прапор Валенсії. Його кольори — червоний, жовтий і… який ще?",
                opciones: ["Фіолетовий", "Зелений", "Синій"],
                correctas: ["Синій"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av1-uk",
                tipo: "texto",
                pregunta: "Зможете сказати, як називається ця вулиця?",
                correctas: ["Calle Muro de Santa Ana"]
            },
            {
                reto: 6,
                id: "R6-Av1-uk",
                tipo: "opcion",
                pregunta: "Що тримає в руці святий Лаврентій?",
                opciones: ["Голуб", "Ложка", "Решітка для смаження"],
                correctas: ["Решітка для смаження"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av1-uk",
                tipo: "opcion",
                pregunta: "У якій руці Нептун тримає ріг достатку?",
                opciones: ["У лівій", "У правій"],
                correctas: ["У правій"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av1-uk",
                tipo: "texto",
                pregunta: "Скільки постатей оточує фонтан?",
                correctas: ["8"]
            },
            {
                reto: 9,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 10,
                id: "R10-Av1-uk",
                tipo: "opcion",
                pregunta: "Яку фігуру, вирізьблену на рамі панно, можна побачити?",
                opciones: ["Дракон", "Кажан", "Корона"],
                correctas: ["Корона"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av1-uk",
                tipo: "opcion-multiple",
                pregunta: "Що можна побачити всередині?",
                opciones: ["Вівтар", "Прапор", "Меч"],
                correctas: ["Вівтар", "Прапор"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av1-uk",
                tipo: "texto",
                pregunta: "Над цими дверима розташована пам'ятна табличка. Якого року її встановили?",
                correctas: ["1952"]
            },
            {
                reto: 13,
                id: "R13-Av1-uk",
                tipo: "texto",
                pregunta: "Якого року збудували цей будинок? Підказка! Погляньте на верхню частину фасаду.",
                correctas: ["1906"]
            },
            {
                reto: 14,
                id: "R14-Av1-uk",
                tipo: "opcion",
                pregunta: "Що можна побачити всередині?",
                opciones: ["Арена для кориди", "Римські лазні", "Станція метро"],
                correctas: ["Римські лазні"],
                multiple: false
            },
            {
                reto: 15,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 16,
                id: "R16-Av1-uk",
                tipo: "opcion",
                pregunta: "Зможете визначити, якої вона форми?",
                opciones: ["Шестикутна", "Восьмикутна", "Чотирикутна"],
                correctas: ["Восьмикутна"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av1-uk",
                tipo: "texto",
                pregunta: "Зі скількох арок складається портал?",
                correctas: ["6"]
            },
            {
                reto: 18,
                id: "R18-Av1-uk",
                tipo: "opcion",
                pregunta: "Пам'ятаєте, яка тварина вінчає міський герб?",
                opciones: ["Дракон", "Кажан", "Кінь"],
                correctas: ["Кажан"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av1-uk",
                tipo: "opcion",
                pregunta: "Зверніть увагу на фасад першої вежі! Які цитрусові, рідні для Валенсії, прикрашають фасад?",
                opciones: ["Лимони", "Грейпфрути", "Апельсини"],
                correctas: ["Апельсини"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-03",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-03"
            },
            {
                reto: 21,
                id: "R21-Av1-uk",
                tipo: "texto",
                pregunta: "Зможете сказати, яка крамниця розташована в цій будівлі?",
                correctas: ["?"]
            },
            {
                reto: 22,
                id: "R22-Av1-uk",
                tipo: "opcion-multiple",
                pregunta: "Над головним входом, у напівциркульній арці, алегоричні постаті зображають п'ять континентів. Що тримає центральна постать?",
                opciones: ["Смолоскип", "Меч", "Корона"],
                correctas: ["Смолоскип", "Меч"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av1-uk",
                tipo: "opcion",
                pregunta: "Що тримає в руці ця постать?",
                opciones: ["Терези", "Книга", "Перо"],
                correctas: ["Терези"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av1-uk",
                tipo: "texto",
                pregunta: "Скільки поверхів у цій будівлі, включно з першим?",
                correctas: ["10"]
            },
            {
                reto: 25,
                id: "R25-Av1-uk",
                tipo: "opcion",
                pregunta: "Знайдіть на фасаді будівлі вітраж у кольорах валенсійської Senyera. Зможете визначити, якої він форми?",
                opciones: ["Чотирикутна", "Кругла", "Трикутна"],
                correctas: ["Кругла"],
                multiple: false
            },
            {
                reto: 26,
                id: "R26-Av1-uk",
                tipo: "opcion-multiple",
                pregunta: "Що Богородиця тримає в руці?",
                opciones: ["Вервиця", "Немовля", "Корона"],
                correctas: ["Вервиця", "Немовля"],
                multiple: true
            },
            {
                reto: 27,
                id: "R27-Av1-uk",
                tipo: "opcion",
                pregunta: "Що ангел передає немовляті?",
                opciones: ["Голуб", "Куля-держава", "Їжа"],
                correctas: ["Куля-держава"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 29,
                id: "R29-Av1-uk",
                tipo: "opcion-multiple",
                pregunta: "Човняр, який веслує проти течії.",
                opciones: ["Чоловік із сумним обличчям, керуючи маленьким дерев'яним човном, утікає проти течії від чудовиська."],
                correctas: ["Чоловік із сумним обличчям, керуючи маленьким дерев'яним човном, утікає проти течії від чудовиська."],
                multiple: true
            },
            {
                reto: 30,
                id: "R30-Av1-uk",
                tipo: "opcion-multiple",
                pregunta: "Мертве дерево, символ гріха, видно між двома стулками дверей: воно слугує стовпом, що розділяє проріз.",
                opciones: ["Погляньте на крону дерева: там 4 оголені чоловіки шмагають один одного."],
                correctas: ["Погляньте на крону дерева: там 4 оголені чоловіки шмагають один одного."],
                multiple: true
            },
            {
                reto: 31,
                id: "R31-Av1-uk",
                tipo: "opcion-multiple",
                pregunta: "Праворуч — ангел, який показує свій статевий член і…",
                opciones: ["…збирається ввести його в глечик, що тримає другою рукою. Дещо дивно й незвично, чи не так?"],
                correctas: ["…збирається ввести його в глечик, що тримає другою рукою. Дещо дивно й незвично, чи не так?"],
                multiple: true
            },
            {
                reto: 32,
                id: "R32-Av1-uk",
                tipo: "opcion-multiple",
                pregunta: "У центрі — бородань і лев:",
                opciones: ["Оригінальна й суперечлива сцена, у якій сумирний саме лев, а не бородатий старий."],
                correctas: ["Оригінальна й суперечлива сцена, у якій сумирний саме лев, а не бородатий старий."],
                multiple: true
            },
            {
                reto: 33,
                id: "R33-Av1-uk",
                tipo: "opcion-multiple",
                pregunta: "А ось і додаткове завдання! Знайдіть розпусника біржі Lonja!",
                opciones: ["В одному з її вікон ви знайдете висіченого чоловіка: його голови не видно, зате геніталії — дуже виразно."],
                correctas: ["В одному з її вікон ви знайдете висіченого чоловіка: його голови не видно, зате геніталії — дуже виразно."],
                multiple: true
            },
            {
                reto: 34,
                id: "R34-Av1-uk",
                tipo: "opcion",
                pregunta: "Що тримає постать у руках?",
                opciones: ["Щит", "Мушля", "Глечик", "Меч"],
                correctas: ["Мушля"],
                multiple: false
            },
            {
                reto: 35,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            },
        ]
    },
    Aventura2: {
        es: [
            // Array de retos Aventura2 ESPAÑOL
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av2-es",
                tipo: "opcion",
                pregunta: "¿Cuántas aventuras pueden hacerse con València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av2-es",
                tipo: "opcion",
                pregunta: "¿Es buen momento para comenzar su aventura?",
                opciones: ["Sí", "No"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av2-es",
                tipo: "opcion",
                pregunta: "Aquí va el primero de sus retos, este es facilito. ¿Sabría decirme cómo se llaman estas torres?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av2-es",
                tipo: "opcion",
                pregunta: "En la cumbre de las torres ondea la bandera de Valencia. Sus colores son el rojo, el amarillo y… ¿cuál más?",
                opciones: ["Violeta", "Verde", "Azul"],
                correctas: ["Azul"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av2-es",
                tipo: "opcion",
                pregunta: "¿Cuál de las dos torres cree que es la más nueva: la de la plaza o esta que tiene delante ahora?",
                opciones: ["La más cercana", "La más alejada"],
                correctas: ["La más cercana"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
            {
                reto: 7,
                id: "R7-Av2-es",
                tipo: "opcion-multiple",
                pregunta: "¿Qué puede verse en este panel cerámico? ¿Son calaveras? ¿Es una cruz? ¿Hay también una paloma?",
                opciones: ["Calaveras", "Palomas", "Cruz"],
                correctas: ["Calaveras", "Cruz"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av2-es",
                tipo: "opcion",
                pregunta: "¿Cuántas campanas alberga esta torre?",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av2-es",
                tipo: "opcion",
                pregunta: "¿Por qué se pusieron tan altos estos picaportes?",
                opciones: ["Para personas altas", "Para llamar estando encima del caballo", "Para evitar molestias a la hora de la siesta"],
                correctas: ["Para llamar estando encima del caballo"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av2-es",
                tipo: "opcion",
                pregunta: "¿Qué sujeta la figura con sus manos?",
                opciones: ["Un escudo", "Una concha", "Una jarra", "Una espada"],
                correctas: ["Una concha"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av2-es",
                tipo: "opcion",
                pregunta: "¿Qué dirección toma la senda establecida?",
                opciones: ["Norte", "Sur", "Este", "Oeste"],
                correctas: ["Norte"],
                multiple: false
            },
            {
                reto: 12,
                id: "R12-Av2-es",
                tipo: "opcion",
                pregunta: "¿Cuántas puertas tenía la antigua muralla árabe de Balansiya?",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 13,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 14,
                id: "R14-Av2-es",
                tipo: "opcion",
                pregunta: "¿Con qué mano sujeta Neptuno la cornucopia de la abundancia?",
                opciones: ["Izquierda", "Derecha"],
                correctas: ["Derecha"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av2-es",
                tipo: "texto",
                pregunta: "¿Cuántas figuras rodean la fuente?",
                correctas: ["8"]
            },
            {
                reto: 16,
                id: "R16-Av2-es",
                tipo: "opcion",
                pregunta: "¿Sabría determinar qué geometría tiene el Cimborrio de la Catedral de Valencia?",
                opciones: ["Hexagonal", "Octogonal", "Cuadrangular"],
                correctas: ["Octogonal"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av2-es",
                tipo: "opcion",
                pregunta: "¿Sabría determinar qué geometría tiene la Torre del Miguelete de Valencia?",
                opciones: ["Hexagonal", "Octogonal", "Cuadrangular"],
                correctas: ["Octogonal"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av2-es",
                tipo: "texto",
                pregunta: "¿Cuántas ventanas puede ver?",
                correctas: ["?"]
            },
            {
                reto: 19,
                id: "R19-Av2-es",
                tipo: "opcion-multiple",
                pregunta: "¿Qué se puede ver a más de 35 metros de altura en lo alto de la portada barroca?",
                opciones: ["Una esfera", "Un murciélago", "Una cruz", "Un caballo"],
                correctas: ["Una esfera", "Una cruz"],
                multiple: true
            },
            {
                reto: 20,
                id: "R20-Av2-es",
                tipo: "opcion",
                pregunta: "¿Qué hay en lo más alto de la torre barroca de Santa Catalina?",
                opciones: ["Una cruz", "El sol", "Una paloma"],
                correctas: ["Una cruz"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av2-es",
                tipo: "texto",
                pregunta: "¿De qué color son las tejas de la cúpula de la torre barroca de Santa Catalina?",
                correctas: ["Marrones"]
            },
            {
                reto: 22,
                id: "R22-Av2-es",
                tipo: "opcion-multiple",
                pregunta: "Tres arcos ciegos: dos de ellos son lisos y el tercero se dejó sin enlucir. ¿Qué puede verse en ese arco sin enlucir?",
                opciones: ["Un rostro", "Un torso", "Una gárgola"],
                correctas: ["Un rostro", "Un torso"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av2-es",
                tipo: "texto",
                pregunta: "¿Cuánto mide la entrada del edificio estrecho?",
                correctas: ["1,07 metros"]
            },
            {
                reto: 24,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
            {
                reto: 25,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        en: [
            // Array de retos Aventura2 INGLÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av2-en",
                tipo: "opcion",
                pregunta: "How many adventures can be done with València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av2-en",
                tipo: "opcion",
                pregunta: "Is it a good time to start your adventure?",
                opciones: ["Yes", "No"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av2-en",
                tipo: "opcion",
                pregunta: "Here comes your first challenge — and this one is easy. Do you know what these towers are called?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av2-en",
                tipo: "opcion",
                pregunta: "At the top of the towers flies the flag of Valencia. Its colours are red, yellow and… what else?",
                opciones: ["Violet", "Green", "Blue"],
                correctas: ["Blue"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av2-en",
                tipo: "opcion",
                pregunta: "Which of the two towers do you think is the newer one — the one facing the square, or the one directly in front of you now?",
                opciones: ["The nearer one", "The farther one"],
                correctas: ["The nearer one"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
            {
                reto: 7,
                id: "R7-Av2-en",
                tipo: "opcion-multiple",
                pregunta: "What can be seen on this ceramic panel? Are there skulls? Is there a cross? Is there also a dove?",
                opciones: ["Skulls", "Doves", "Cross"],
                correctas: ["Skulls", "Cross"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av2-en",
                tipo: "opcion",
                pregunta: "How many bells does this tower house?",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av2-en",
                tipo: "opcion",
                pregunta: "Why were these knockers placed so high?",
                opciones: ["For tall people", "To knock while on horseback", "So as not to be disturbed during the siesta"],
                correctas: ["To knock while on horseback"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av2-en",
                tipo: "opcion",
                pregunta: "What does the figure hold in its hands?",
                opciones: ["A shield", "A shell", "A jug", "A sword"],
                correctas: ["A shell"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av2-en",
                tipo: "opcion",
                pregunta: "Which direction does the established path take?",
                opciones: ["North", "South", "East", "West"],
                correctas: ["North"],
                multiple: false
            },
            {
                reto: 12,
                id: "R12-Av2-en",
                tipo: "opcion",
                pregunta: "How many gates did the ancient Arab wall of Balansiya have?",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 13,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 14,
                id: "R14-Av2-en",
                tipo: "opcion",
                pregunta: "In which hand does Neptune hold the cornucopia of abundance?",
                opciones: ["Left", "Right"],
                correctas: ["Right"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av2-en",
                tipo: "texto",
                pregunta: "How many figures surround the fountain?",
                correctas: ["8"]
            },
            {
                reto: 16,
                id: "R16-Av2-en",
                tipo: "opcion",
                pregunta: "Can you determine the shape of the Cimborrio of Valencia Cathedral?",
                opciones: ["Hexagonal", "Octagonal", "Quadrangular"],
                correctas: ["Octagonal"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av2-en",
                tipo: "opcion",
                pregunta: "Can you determine the shape of the Torre del Miguelete in Valencia?",
                opciones: ["Hexagonal", "Octagonal", "Quadrangular"],
                correctas: ["Octagonal"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av2-en",
                tipo: "texto",
                pregunta: "How many windows can you see?",
                correctas: ["?"]
            },
            {
                reto: 19,
                id: "R19-Av2-en",
                tipo: "opcion-multiple",
                pregunta: "What can be seen at a height of over 35 metres at the top of the Baroque doorway?",
                opciones: ["A sphere", "A bat", "A cross", "A horse"],
                correctas: ["A sphere", "A cross"],
                multiple: true
            },
            {
                reto: 20,
                id: "R20-Av2-en",
                tipo: "opcion",
                pregunta: "What is at the very top of the Baroque tower of Santa Catalina?",
                opciones: ["A cross", "The sun", "A dove"],
                correctas: ["A cross"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av2-en",
                tipo: "texto",
                pregunta: "What colour are the tiles of the dome of the Baroque tower of Santa Catalina?",
                correctas: ["Brown"]
            },
            {
                reto: 22,
                id: "R22-Av2-en",
                tipo: "opcion-multiple",
                pregunta: "Three blind arches: two of them are smooth and the third was left unplastered. What can be seen in that unplastered arch?",
                opciones: ["A face", "A torso", "A gargoyle"],
                correctas: ["A face", "A torso"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av2-en",
                tipo: "texto",
                pregunta: "How wide is the entrance of the narrow building?",
                correctas: ["1.07 metres"]
            },
            {
                reto: 24,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
            {
                reto: 25,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        fr: [
            // Array de retos Aventura2 FRANCÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av2-fr",
                tipo: "opcion",
                pregunta: "Combien d'aventures peut-on faire avec València be Guides ?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av2-fr",
                tipo: "opcion",
                pregunta: "Est-ce le bon moment pour commencer votre aventure ?",
                opciones: ["Oui", "Non"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av2-fr",
                tipo: "opcion",
                pregunta: "Voici le premier de vos défis ; celui-ci est tout facile. Sauriez-vous me dire comment s'appellent ces tours ?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av2-fr",
                tipo: "opcion",
                pregunta: "Au sommet des tours flotte le drapeau de Valence. Ses couleurs sont le rouge, le jaune et… quelle autre ?",
                opciones: ["Violet", "Vert", "Bleu"],
                correctas: ["Bleu"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av2-fr",
                tipo: "opcion",
                pregunta: "Selon vous, laquelle des deux tours est la plus récente : celle de la place ou celle qui se trouve devant vous en ce moment ?",
                opciones: ["La plus proche", "La plus éloignée"],
                correctas: ["La plus proche"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
            {
                reto: 7,
                id: "R7-Av2-fr",
                tipo: "opcion-multiple",
                pregunta: "Que peut-on voir dans ce panneau de céramique ? Sont-ce des crânes ? Est-ce une croix ? Y a-t-il aussi une colombe ?",
                opciones: ["Crânes", "Colombes", "Croix"],
                correctas: ["Crânes", "Croix"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av2-fr",
                tipo: "opcion",
                pregunta: "Combien de cloches abrite cette tour ?",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av2-fr",
                tipo: "opcion",
                pregunta: "Pourquoi ces heurtoirs ont-ils été placés si haut ?",
                opciones: ["Pour les personnes de grande taille", "Pour les actionner depuis le dos d'un cheval", "Pour ne pas être dérangés à l'heure de la sieste"],
                correctas: ["Pour les actionner depuis le dos d'un cheval"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av2-fr",
                tipo: "opcion",
                pregunta: "Que tient la figure dans ses mains ?",
                opciones: ["Un bouclier", "Une coquille", "Une cruche", "Une épée"],
                correctas: ["Une coquille"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av2-fr",
                tipo: "opcion",
                pregunta: "Dans quelle direction va le chemin établi ?",
                opciones: ["Nord", "Sud", "Est", "Ouest"],
                correctas: ["Nord"],
                multiple: false
            },
            {
                reto: 12,
                id: "R12-Av2-fr",
                tipo: "opcion",
                pregunta: "Combien de portes possédait l'ancienne muraille arabe de Balansiya ?",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 13,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 14,
                id: "R14-Av2-fr",
                tipo: "opcion",
                pregunta: "Dans quelle main Neptune tient-il la corne d'abondance ?",
                opciones: ["Gauche", "Droite"],
                correctas: ["Droite"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av2-fr",
                tipo: "texto",
                pregunta: "Combien de figures entourent la fontaine ?",
                correctas: ["8"]
            },
            {
                reto: 16,
                id: "R16-Av2-fr",
                tipo: "opcion",
                pregunta: "Sauriez-vous déterminer quelle est la géométrie du Cimborrio de la Cathédrale de Valence ?",
                opciones: ["Hexagonale", "Octogonale", "Quadrangulaire"],
                correctas: ["Octogonale"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av2-fr",
                tipo: "opcion",
                pregunta: "Sauriez-vous déterminer quelle est la géométrie de la Torre del Miguelete de Valence ?",
                opciones: ["Hexagonale", "Octogonale", "Quadrangulaire"],
                correctas: ["Octogonale"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av2-fr",
                tipo: "texto",
                pregunta: "Combien de fenêtres pouvez-vous voir ?",
                correctas: ["?"]
            },
            {
                reto: 19,
                id: "R19-Av2-fr",
                tipo: "opcion-multiple",
                pregunta: "Que peut-on voir à plus de 35 mètres de hauteur au sommet du portail baroque ?",
                opciones: ["Une sphère", "Une chauve-souris", "Une croix", "Un cheval"],
                correctas: ["Une sphère", "Une croix"],
                multiple: true
            },
            {
                reto: 20,
                id: "R20-Av2-fr",
                tipo: "opcion",
                pregunta: "Qu'y a-t-il au sommet de la tour baroque de Santa Catalina ?",
                opciones: ["Une croix", "Le soleil", "Une colombe"],
                correctas: ["Une croix"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av2-fr",
                tipo: "texto",
                pregunta: "De quelle couleur sont les tuiles de la coupole de la tour baroque de Santa Catalina ?",
                correctas: ["Marron"]
            },
            {
                reto: 22,
                id: "R22-Av2-fr",
                tipo: "opcion-multiple",
                pregunta: "Trois arcs aveugles : deux d'entre eux sont lisses et le troisième a été laissé sans enduit. Que peut-on voir dans cet arc sans enduit ?",
                opciones: ["Un visage", "Un torse", "Une gargouille"],
                correctas: ["Un visage", "Un torse"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av2-fr",
                tipo: "texto",
                pregunta: "Quelle est la largeur de l'entrée du bâtiment étroit ?",
                correctas: ["1,07 mètre"]
            },
            {
                reto: 24,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
            {
                reto: 25,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        it: [
            // Array de retos Aventura2 ITALIANO
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av2-it",
                tipo: "opcion",
                pregunta: "Quante avventure si possono fare con València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av2-it",
                tipo: "opcion",
                pregunta: "È un buon momento per iniziare la sua avventura?",
                opciones: ["Sì", "No"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av2-it",
                tipo: "opcion",
                pregunta: "Ecco la prima delle sue sfide: questa è facilissima. Saprebbe dirmi come si chiamano queste torri?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av2-it",
                tipo: "opcion",
                pregunta: "In cima alle torri sventola la bandiera di Valencia. I suoi colori sono il rosso, il giallo e… quale altro?",
                opciones: ["Viola", "Verde", "Blu"],
                correctas: ["Blu"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av2-it",
                tipo: "opcion",
                pregunta: "Quale delle due torri crede che sia la più recente: quella della piazza o quella che ha davanti adesso?",
                opciones: ["La più vicina", "La più lontana"],
                correctas: ["La più vicina"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
            {
                reto: 7,
                id: "R7-Av2-it",
                tipo: "opcion-multiple",
                pregunta: "Cosa si può vedere in questo pannello in ceramica? Sono teschi? È una croce? C'è anche una colomba?",
                opciones: ["Teschi", "Colombe", "Croce"],
                correctas: ["Teschi", "Croce"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av2-it",
                tipo: "opcion",
                pregunta: "Quante campane ospita questa torre?",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av2-it",
                tipo: "opcion",
                pregunta: "Perché furono messi così in alto questi picchiotti?",
                opciones: ["Per le persone alte", "Per suonare stando a cavallo", "Per evitare disturbi all'ora della siesta"],
                correctas: ["Per suonare stando a cavallo"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av2-it",
                tipo: "opcion",
                pregunta: "Cosa regge la figura con le mani?",
                opciones: ["Uno scudo", "Una conchiglia", "Una brocca", "Una spada"],
                correctas: ["Una conchiglia"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av2-it",
                tipo: "opcion",
                pregunta: "Che direzione prende il sentiero stabilito?",
                opciones: ["Nord", "Sud", "Est", "Ovest"],
                correctas: ["Nord"],
                multiple: false
            },
            {
                reto: 12,
                id: "R12-Av2-it",
                tipo: "opcion",
                pregunta: "Quante porte aveva l'antica cinta muraria araba di Balansiya?",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 13,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 14,
                id: "R14-Av2-it",
                tipo: "opcion",
                pregunta: "Con quale mano regge Nettuno la cornucopia dell'abbondanza?",
                opciones: ["Sinistra", "Destra"],
                correctas: ["Destra"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av2-it",
                tipo: "texto",
                pregunta: "Quante figure circondano la fontana?",
                correctas: ["8"]
            },
            {
                reto: 16,
                id: "R16-Av2-it",
                tipo: "opcion",
                pregunta: "Saprebbe determinare che geometria ha il Cimborrio della Cattedrale di Valencia?",
                opciones: ["Esagonale", "Ottagonale", "Quadrangolare"],
                correctas: ["Ottagonale"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av2-it",
                tipo: "opcion",
                pregunta: "Saprebbe determinare che geometria ha la Torre del Miguelete di Valencia?",
                opciones: ["Esagonale", "Ottagonale", "Quadrangolare"],
                correctas: ["Ottagonale"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av2-it",
                tipo: "texto",
                pregunta: "Quante finestre riesce a vedere?",
                correctas: ["?"]
            },
            {
                reto: 19,
                id: "R19-Av2-it",
                tipo: "opcion-multiple",
                pregunta: "Cosa si può vedere a più di 35 metri di altezza in cima al portale barocco?",
                opciones: ["Una sfera", "Un pipistrello", "Una croce", "Un cavallo"],
                correctas: ["Una sfera", "Una croce"],
                multiple: true
            },
            {
                reto: 20,
                id: "R20-Av2-it",
                tipo: "opcion",
                pregunta: "Cosa si trova in cima alla torre barocca di Santa Catalina?",
                opciones: ["Una croce", "Il sole", "Una colomba"],
                correctas: ["Una croce"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av2-it",
                tipo: "texto",
                pregunta: "Di che colore sono le tegole della cupola della torre barocca di Santa Catalina?",
                correctas: ["Marroni"]
            },
            {
                reto: 22,
                id: "R22-Av2-it",
                tipo: "opcion-multiple",
                pregunta: "Tre archi ciechi: due di essi sono lisci e il terzo è stato lasciato grezzo. Cosa si può vedere in quell'arco grezzo?",
                opciones: ["Un volto", "Un torso", "Una gargolla"],
                correctas: ["Un volto", "Un torso"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av2-it",
                tipo: "texto",
                pregunta: "Quanto misura l'ingresso dell'edificio stretto?",
                correctas: ["1,07 metri"]
            },
            {
                reto: 24,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
            {
                reto: 25,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        nl: [
            // Array de retos Aventura2 HOLANDÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av2-nl",
                tipo: "opcion",
                pregunta: "Hoeveel avonturen kunt u beleven met València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av2-nl",
                tipo: "opcion",
                pregunta: "Is het een goed moment om uw avontuur te beginnen?",
                opciones: ["Ja", "Nee"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av2-nl",
                tipo: "opcion",
                pregunta: "Hier komt de eerste van uw uitdagingen; deze is heel gemakkelijk. Kunt u mij zeggen hoe deze torens heten?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av2-nl",
                tipo: "opcion",
                pregunta: "Op de top van de torens wappert de vlag van Valencia. Haar kleuren zijn rood, geel en… welke nog meer?",
                opciones: ["Violet", "Groen", "Blauw"],
                correctas: ["Blauw"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av2-nl",
                tipo: "opcion",
                pregunta: "Welke van de twee torens is volgens u de nieuwste: die aan het plein of deze, die u nu voor u heeft?",
                opciones: ["De dichtstbijzijnde", "De verste"],
                correctas: ["De dichtstbijzijnde"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
            {
                reto: 7,
                id: "R7-Av2-nl",
                tipo: "opcion-multiple",
                pregunta: "Wat is er te zien op dit keramische paneel? Zijn het doodshoofden? Is het een kruis? Is er ook een duif?",
                opciones: ["Doodshoofden", "Duiven", "Kruis"],
                correctas: ["Doodshoofden", "Kruis"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av2-nl",
                tipo: "opcion",
                pregunta: "Hoeveel klokken herbergt deze toren?",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av2-nl",
                tipo: "opcion",
                pregunta: "Waarom werden deze deurkloppers zo hoog aangebracht?",
                opciones: ["Voor lange mensen", "Om te kunnen aankloppen terwijl men te paard zit", "Om niet gestoord te worden tijdens de siësta"],
                correctas: ["Om te kunnen aankloppen terwijl men te paard zit"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av2-nl",
                tipo: "opcion",
                pregunta: "Wat houdt de figuur in zijn handen?",
                opciones: ["Een schild", "Een schelp", "Een kruik", "Een zwaard"],
                correctas: ["Een schelp"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av2-nl",
                tipo: "opcion",
                pregunta: "In welke richting gaat de uitgezette route?",
                opciones: ["Noord", "Zuid", "Oost", "West"],
                correctas: ["Noord"],
                multiple: false
            },
            {
                reto: 12,
                id: "R12-Av2-nl",
                tipo: "opcion",
                pregunta: "Hoeveel poorten had de oude Arabische stadsmuur van Balansiya?",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 13,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 14,
                id: "R14-Av2-nl",
                tipo: "opcion",
                pregunta: "Met welke hand houdt Neptunus de hoorn des overvloeds vast?",
                opciones: ["Links", "Rechts"],
                correctas: ["Rechts"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av2-nl",
                tipo: "texto",
                pregunta: "Hoeveel figuren omringen de fontein?",
                correctas: ["8"]
            },
            {
                reto: 16,
                id: "R16-Av2-nl",
                tipo: "opcion",
                pregunta: "Kunt u bepalen welke vorm de Cimborrio van de kathedraal van Valencia heeft?",
                opciones: ["Zeshoekig", "Achthoekig", "Vierhoekig"],
                correctas: ["Achthoekig"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av2-nl",
                tipo: "opcion",
                pregunta: "Kunt u bepalen welke vorm de Torre del Miguelete van Valencia heeft?",
                opciones: ["Zeshoekig", "Achthoekig", "Vierhoekig"],
                correctas: ["Achthoekig"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av2-nl",
                tipo: "texto",
                pregunta: "Hoeveel ramen kunt u zien?",
                correctas: ["?"]
            },
            {
                reto: 19,
                id: "R19-Av2-nl",
                tipo: "opcion-multiple",
                pregunta: "Wat is er te zien op meer dan 35 meter hoogte boven op het barokke portaal?",
                opciones: ["Een bol", "Een vleermuis", "Een kruis", "Een paard"],
                correctas: ["Een bol", "Een kruis"],
                multiple: true
            },
            {
                reto: 20,
                id: "R20-Av2-nl",
                tipo: "opcion",
                pregunta: "Wat bevindt zich helemaal boven op de barokke toren van Santa Catalina?",
                opciones: ["Een kruis", "De zon", "Een duif"],
                correctas: ["Een kruis"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av2-nl",
                tipo: "texto",
                pregunta: "Welke kleur hebben de dakpannen van de koepel van de barokke toren van Santa Catalina?",
                correctas: ["Bruin"]
            },
            {
                reto: 22,
                id: "R22-Av2-nl",
                tipo: "opcion-multiple",
                pregunta: "Drie blinde bogen: twee ervan zijn glad en de derde bleef ongepleisterd. Wat is er in die ongepleisterde boog te zien?",
                opciones: ["Een gezicht", "Een torso", "Een waterspuwer"],
                correctas: ["Een gezicht", "Een torso"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av2-nl",
                tipo: "texto",
                pregunta: "Hoe breed is de ingang van het smalle gebouw?",
                correctas: ["1,07 meter"]
            },
            {
                reto: 24,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
            {
                reto: 25,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        ja: [
            // Array de retos Aventura2 JAPONÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av2-ja",
                tipo: "opcion",
                pregunta: "València be Guides ではいくつのアドベンチャーが体験できますか？",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av2-ja",
                tipo: "opcion",
                pregunta: "今は冒険を始めるのに良いタイミングですか？",
                opciones: ["はい", "いいえ"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av2-ja",
                tipo: "opcion",
                pregunta: "それでは、最初のチャレンジです。これは簡単ですよ。この塔の名前をお答えいただけますか？",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av2-ja",
                tipo: "opcion",
                pregunta: "塔の頂にはバレンシアの旗がひるがえっています。その色は、赤と黄色、そして……何色でしょう？",
                opciones: ["紫", "緑", "青"],
                correctas: ["青"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av2-ja",
                tipo: "opcion",
                pregunta: "二つの塔のうち、どちらが新しいと思いますか？広場の塔でしょうか、それともいま目の前にあるこの塔でしょうか？",
                opciones: ["近いほうの塔", "遠いほうの塔"],
                correctas: ["近いほうの塔"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
            {
                reto: 7,
                id: "R7-Av2-ja",
                tipo: "opcion-multiple",
                pregunta: "この陶板には何が見えますか？頭蓋骨でしょうか？十字架でしょうか？鳩もいますか？",
                opciones: ["頭蓋骨", "鳩", "十字架"],
                correctas: ["頭蓋骨", "十字架"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av2-ja",
                tipo: "opcion",
                pregunta: "この塔には、鐘がいくつありますか？",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av2-ja",
                tipo: "opcion",
                pregunta: "このドアノッカーは、なぜこれほど高いところに付けられたのでしょうか？",
                opciones: ["背の高い人のため", "馬に乗ったまま呼ぶため", "昼寝の時間に邪魔されないため"],
                correctas: ["馬に乗ったまま呼ぶため"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av2-ja",
                tipo: "opcion",
                pregunta: "この像は両手に何を持っていますか？",
                opciones: ["盾", "貝殻", "水差し", "剣"],
                correctas: ["貝殻"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av2-ja",
                tipo: "opcion",
                pregunta: "定められた道は、どの方向へ向かっていますか？",
                opciones: ["北", "南", "東", "西"],
                correctas: ["北"],
                multiple: false
            },
            {
                reto: 12,
                id: "R12-Av2-ja",
                tipo: "opcion",
                pregunta: "Balansiyaの古いアラブの城壁には、門がいくつありましたか？",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 13,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 14,
                id: "R14-Av2-ja",
                tipo: "opcion",
                pregunta: "ネプトゥヌスは、どちらの手で豊穣の角を持っていますか？",
                opciones: ["左手", "右手"],
                correctas: ["右手"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av2-ja",
                tipo: "texto",
                pregunta: "噴水の周りにはいくつの像がありますか？",
                correctas: ["8"]
            },
            {
                reto: 16,
                id: "R16-Av2-ja",
                tipo: "opcion",
                pregunta: "バレンシア大聖堂のCimborrio（採光塔）がどんな形か、お分かりになりますか？",
                opciones: ["六角形", "八角形", "四角形"],
                correctas: ["八角形"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av2-ja",
                tipo: "opcion",
                pregunta: "バレンシアのTorre del Migueleteがどんな形か、お分かりになりますか？",
                opciones: ["六角形", "八角形", "四角形"],
                correctas: ["八角形"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av2-ja",
                tipo: "texto",
                pregunta: "窓はいくつ見えますか？",
                correctas: ["?"]
            },
            {
                reto: 19,
                id: "R19-Av2-ja",
                tipo: "opcion-multiple",
                pregunta: "高さ35メートルを超える、バロック様式の扉口のいちばん上には、何が見えますか？",
                opciones: ["球体", "コウモリ", "十字架", "馬"],
                correctas: ["球体", "十字架"],
                multiple: true
            },
            {
                reto: 20,
                id: "R20-Av2-ja",
                tipo: "opcion",
                pregunta: "バロック様式のSanta Catalinaの塔のいちばん上には、何がありますか？",
                opciones: ["十字架", "太陽", "鳩"],
                correctas: ["十字架"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av2-ja",
                tipo: "texto",
                pregunta: "バロック様式のSanta Catalinaの塔のドームの瓦は何色ですか？",
                correctas: ["茶色"]
            },
            {
                reto: 22,
                id: "R22-Av2-ja",
                tipo: "opcion-multiple",
                pregunta: "三つの盲アーチ。二つは滑らかですが、三つ目は仕上げ塗りのないまま残されています。その仕上げ塗りのないアーチには何が見えますか？",
                opciones: ["顔", "胴体", "ガーゴイル"],
                correctas: ["顔", "胴体"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av2-ja",
                tipo: "texto",
                pregunta: "狭い建物の入口の幅はどのくらいですか？",
                correctas: ["1.07メートル"]
            },
            {
                reto: 24,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
            {
                reto: 25,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        de: [
            // Array de retos Aventura2 ALEMÁN
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av2-de",
                tipo: "opcion",
                pregunta: "Wie viele Abenteuer können mit València be Guides unternommen werden?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av2-de",
                tipo: "opcion",
                pregunta: "Ist es ein guter Zeitpunkt, Ihr Abenteuer zu beginnen?",
                opciones: ["Ja", "Nein"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av2-de",
                tipo: "opcion",
                pregunta: "Hier kommt die erste Ihrer Aufgaben; diese ist ganz einfach. Könnten Sie mir sagen, wie diese Torres heißen?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av2-de",
                tipo: "opcion",
                pregunta: "Auf der Spitze der Türme weht die Fahne Valencias. Ihre Farben sind Rot, Gelb und… welche noch?",
                opciones: ["Violett", "Grün", "Blau"],
                correctas: ["Blau"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av2-de",
                tipo: "opcion",
                pregunta: "Welcher der beiden Türme, glauben Sie, ist der neuere: der auf dem Platz oder dieser hier vor Ihnen?",
                opciones: ["Der nächste", "Der entfernteste"],
                correctas: ["Der nächste"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
            {
                reto: 7,
                id: "R7-Av2-de",
                tipo: "opcion-multiple",
                pregunta: "Was ist auf diesem Keramikbild zu sehen? Sind es Totenköpfe? Ist es ein Kreuz? Gibt es auch eine Taube?",
                opciones: ["Totenköpfe", "Tauben", "Kreuz"],
                correctas: ["Totenköpfe", "Kreuz"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av2-de",
                tipo: "opcion",
                pregunta: "Wie viele Glocken beherbergt dieser Turm?",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av2-de",
                tipo: "opcion",
                pregunta: "Warum wurden diese Türklopfer so hoch angebracht?",
                opciones: ["Für große Menschen", "Um vom Pferd aus anzuklopfen", "Um während der Siesta nicht gestört zu werden"],
                correctas: ["Um vom Pferd aus anzuklopfen"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av2-de",
                tipo: "opcion",
                pregunta: "Was hält die Figur in ihren Händen?",
                opciones: ["Einen Schild", "Eine Muschel", "Einen Krug", "Ein Schwert"],
                correctas: ["Eine Muschel"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av2-de",
                tipo: "opcion",
                pregunta: "Welche Richtung nimmt der festgelegte Weg?",
                opciones: ["Norden", "Süden", "Osten", "Westen"],
                correctas: ["Norden"],
                multiple: false
            },
            {
                reto: 12,
                id: "R12-Av2-de",
                tipo: "opcion",
                pregunta: "Wie viele Tore hatte die alte arabische Mauer von Balansiya?",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 13,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 14,
                id: "R14-Av2-de",
                tipo: "opcion",
                pregunta: "In welcher Hand hält Neptun das Füllhorn des Überflusses?",
                opciones: ["Links", "Rechts"],
                correctas: ["Rechts"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av2-de",
                tipo: "texto",
                pregunta: "Wie viele Figuren umgeben den Brunnen?",
                correctas: ["8"]
            },
            {
                reto: 16,
                id: "R16-Av2-de",
                tipo: "opcion",
                pregunta: "Könnten Sie sagen, welche geometrische Form der Cimborrio der Kathedrale von Valencia hat?",
                opciones: ["Sechseckig", "Achteckig", "Viereckig"],
                correctas: ["Achteckig"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av2-de",
                tipo: "opcion",
                pregunta: "Könnten Sie sagen, welche geometrische Form der Torre del Miguelete von Valencia hat?",
                opciones: ["Sechseckig", "Achteckig", "Viereckig"],
                correctas: ["Achteckig"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av2-de",
                tipo: "texto",
                pregunta: "Wie viele Fenster können Sie sehen?",
                correctas: ["?"]
            },
            {
                reto: 19,
                id: "R19-Av2-de",
                tipo: "opcion-multiple",
                pregunta: "Was ist in mehr als 35 Metern Höhe oben auf dem Barockportal zu sehen?",
                opciones: ["Eine Kugel", "Eine Fledermaus", "Ein Kreuz", "Ein Pferd"],
                correctas: ["Eine Kugel", "Ein Kreuz"],
                multiple: true
            },
            {
                reto: 20,
                id: "R20-Av2-de",
                tipo: "opcion",
                pregunta: "Was befindet sich ganz oben auf dem Barockturm von Santa Catalina?",
                opciones: ["Ein Kreuz", "Die Sonne", "Eine Taube"],
                correctas: ["Ein Kreuz"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av2-de",
                tipo: "texto",
                pregunta: "Welche Farbe haben die Ziegel der Kuppel des Barockturms von Santa Catalina?",
                correctas: ["Braun"]
            },
            {
                reto: 22,
                id: "R22-Av2-de",
                tipo: "opcion-multiple",
                pregunta: "Drei Blendbögen: Zwei davon sind glatt und der dritte blieb unverputzt. Was ist in diesem unverputzten Bogen zu sehen?",
                opciones: ["Ein Gesicht", "Ein Torso", "Ein Wasserspeier"],
                correctas: ["Ein Gesicht", "Ein Torso"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av2-de",
                tipo: "texto",
                pregunta: "Wie breit ist der Eingang des schmalen Gebäudes?",
                correctas: ["1,07 Meter"]
            },
            {
                reto: 24,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
            {
                reto: 25,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        zh: [
            // Array de retos Aventura2 CHINO
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av2-zh",
                tipo: "opcion",
                pregunta: "使用València be Guides可以进行多少次冒险？",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av2-zh",
                tipo: "opcion",
                pregunta: "现在是开始冒险的好时机吗？",
                opciones: ["是", "否"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av2-zh",
                tipo: "opcion",
                pregunta: "这是您的第一个挑战，很简单。您能告诉我这座城楼叫什么名字吗？",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av2-zh",
                tipo: "opcion",
                pregunta: "城楼顶端飘扬着巴伦西亚的旗帜。它的颜色有红色、黄色，还有……什么颜色？",
                opciones: ["紫色", "绿色", "蓝色"],
                correctas: ["蓝色"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av2-zh",
                tipo: "opcion",
                pregunta: "您觉得两座塔楼中哪一座更新：广场那边的那座，还是您眼前的这座？",
                opciones: ["较近的", "较远的"],
                correctas: ["较近的"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
            {
                reto: 7,
                id: "R7-Av2-zh",
                tipo: "opcion-multiple",
                pregunta: "在这幅瓷砖画上能看到什么？是骷髅头吗？是十字架吗？还有一只鸽子吗？",
                opciones: ["骷髅头", "鸽子", "十字架"],
                correctas: ["骷髅头", "十字架"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av2-zh",
                tipo: "opcion",
                pregunta: "这座塔楼里有几口钟？",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av2-zh",
                tipo: "opcion",
                pregunta: "这些叩门器为什么装得这么高？",
                opciones: ["为了高个子的人", "为了骑在马上也能叩门", "为了午睡时不被打扰"],
                correctas: ["为了骑在马上也能叩门"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av2-zh",
                tipo: "opcion",
                pregunta: "雕像手里拿着什么？",
                opciones: ["一面盾牌", "一枚贝壳", "一只水罐", "一把剑"],
                correctas: ["一枚贝壳"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av2-zh",
                tipo: "opcion",
                pregunta: "这条既定的路线朝哪个方向走？",
                opciones: ["北", "南", "东", "西"],
                correctas: ["北"],
                multiple: false
            },
            {
                reto: 12,
                id: "R12-Av2-zh",
                tipo: "opcion",
                pregunta: "Balansiya古老的阿拉伯城墙有几座城门？",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 13,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 14,
                id: "R14-Av2-zh",
                tipo: "opcion",
                pregunta: "海神尼普顿用哪只手拿着丰饶角？",
                opciones: ["左手", "右手"],
                correctas: ["右手"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av2-zh",
                tipo: "texto",
                pregunta: "喷泉周围有几尊人像？",
                correctas: ["8"]
            },
            {
                reto: 16,
                id: "R16-Av2-zh",
                tipo: "opcion",
                pregunta: "您能判断巴伦西亚大教堂的Cimborrio采光塔是什么几何形状吗？",
                opciones: ["六边形", "八边形", "四边形"],
                correctas: ["八边形"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av2-zh",
                tipo: "opcion",
                pregunta: "您能判断巴伦西亚的Torre del Miguelete钟楼是什么几何形状吗？",
                opciones: ["六边形", "八边形", "四边形"],
                correctas: ["八边形"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av2-zh",
                tipo: "texto",
                pregunta: "您能看到几扇窗户？",
                correctas: ["?"]
            },
            {
                reto: 19,
                id: "R19-Av2-zh",
                tipo: "opcion-multiple",
                pregunta: "在巴洛克式大门35米多高的顶端，能看到什么？",
                opciones: ["一个圆球", "一只蝙蝠", "一个十字架", "一匹马"],
                correctas: ["一个圆球", "一个十字架"],
                multiple: true
            },
            {
                reto: 20,
                id: "R20-Av2-zh",
                tipo: "opcion",
                pregunta: "巴洛克式Santa Catalina钟楼的最高处有什么？",
                opciones: ["一个十字架", "太阳", "一只鸽子"],
                correctas: ["一个十字架"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av2-zh",
                tipo: "texto",
                pregunta: "巴洛克式Santa Catalina钟楼穹顶的瓦片是什么颜色的？",
                correctas: ["棕色"]
            },
            {
                reto: 22,
                id: "R22-Av2-zh",
                tipo: "opcion-multiple",
                pregunta: "三道盲拱：其中两道表面光滑，第三道则没有抹灰。在那道没有抹灰的拱里能看到什么？",
                opciones: ["一张脸", "一尊躯干像", "一尊滴水兽"],
                correctas: ["一张脸", "一尊躯干像"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av2-zh",
                tipo: "texto",
                pregunta: "这座狭窄建筑的入口有多宽？",
                correctas: ["1.07米"]
            },
            {
                reto: 24,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
            {
                reto: 25,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        pl: [
            // Array de retos Aventura2 POLACO
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av2-pl",
                tipo: "opcion",
                pregunta: "Ile przygód można przeżyć z València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av2-pl",
                tipo: "opcion",
                pregunta: "Czy to dobry moment, aby rozpocząć przygodę?",
                opciones: ["Tak", "Nie"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av2-pl",
                tipo: "opcion",
                pregunta: "Oto pierwsze z wyzwań; to jest łatwiutkie. Czy potrafią Państwo powiedzieć, jak nazywają się te wieże?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av2-pl",
                tipo: "opcion",
                pregunta: "Na szczycie wież powiewa flaga Walencji. Jej kolory to czerwony, żółty i… jaki jeszcze?",
                opciones: ["Fioletowy", "Zielony", "Niebieski"],
                correctas: ["Niebieski"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av2-pl",
                tipo: "opcion",
                pregunta: "Która z dwóch wież jest Państwa zdaniem nowsza: ta od strony placu czy ta, którą mają Państwo teraz przed sobą?",
                opciones: ["Bliższa", "Dalsza"],
                correctas: ["Bliższa"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
            {
                reto: 7,
                id: "R7-Av2-pl",
                tipo: "opcion-multiple",
                pregunta: "Co można zobaczyć na tym ceramicznym panelu? Czy to czaszki? Czy jest krzyż? Czy jest też gołąb?",
                opciones: ["Czaszki", "Gołębie", "Krzyż"],
                correctas: ["Czaszki", "Krzyż"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av2-pl",
                tipo: "opcion",
                pregunta: "Ile dzwonów mieści ta wieża?",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av2-pl",
                tipo: "opcion",
                pregunta: "Dlaczego te kołatki zostały umieszczone tak wysoko?",
                opciones: ["Dla wysokich osób", "Aby pukać, siedząc na koniu", "Aby nikt nie przeszkadzał w czasie sjesty"],
                correctas: ["Aby pukać, siedząc na koniu"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av2-pl",
                tipo: "opcion",
                pregunta: "Co trzyma w rękach ta postać?",
                opciones: ["Tarcza", "Muszla", "Dzban", "Miecz"],
                correctas: ["Muszla"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av2-pl",
                tipo: "opcion",
                pregunta: "W jakim kierunku przebiega wyznaczona ścieżka?",
                opciones: ["Północ", "Południe", "Wschód", "Zachód"],
                correctas: ["Północ"],
                multiple: false
            },
            {
                reto: 12,
                id: "R12-Av2-pl",
                tipo: "opcion",
                pregunta: "Ile bram miał dawny arabski mur Balansiyi?",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 13,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 14,
                id: "R14-Av2-pl",
                tipo: "opcion",
                pregunta: "W której ręce Neptun trzyma róg obfitości?",
                opciones: ["W lewej", "W prawej"],
                correctas: ["W prawej"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av2-pl",
                tipo: "texto",
                pregunta: "Ile postaci otacza fontannę?",
                correctas: ["8"]
            },
            {
                reto: 16,
                id: "R16-Av2-pl",
                tipo: "opcion",
                pregunta: "Czy potrafią Państwo określić, jaki kształt ma Cimborrio katedry w Walencji?",
                opciones: ["Sześciokątny", "Ośmiokątny", "Czworokątny"],
                correctas: ["Ośmiokątny"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av2-pl",
                tipo: "opcion",
                pregunta: "Czy potrafią Państwo określić, jaki kształt ma Torre del Miguelete w Walencji?",
                opciones: ["Sześciokątny", "Ośmiokątny", "Czworokątny"],
                correctas: ["Ośmiokątny"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av2-pl",
                tipo: "texto",
                pregunta: "Ile okien widać?",
                correctas: ["?"]
            },
            {
                reto: 19,
                id: "R19-Av2-pl",
                tipo: "opcion-multiple",
                pregunta: "Co widać na wysokości ponad 35 metrów, na szczycie barokowego portalu?",
                opciones: ["Kula", "Nietoperz", "Krzyż", "Koń"],
                correctas: ["Kula", "Krzyż"],
                multiple: true
            },
            {
                reto: 20,
                id: "R20-Av2-pl",
                tipo: "opcion",
                pregunta: "Co znajduje się na samym szczycie barokowej wieży Santa Catalina?",
                opciones: ["Krzyż", "Słońce", "Gołąb"],
                correctas: ["Krzyż"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av2-pl",
                tipo: "texto",
                pregunta: "Jakiego koloru są dachówki kopuły barokowej wieży Santa Catalina?",
                correctas: ["Brązowe"]
            },
            {
                reto: 22,
                id: "R22-Av2-pl",
                tipo: "opcion-multiple",
                pregunta: "Trzy ślepe łuki: dwa z nich są gładkie, a trzeci pozostawiono bez tynku. Co widać w tym nieotynkowanym łuku?",
                opciones: ["Twarz", "Tors", "Gargulec"],
                correctas: ["Twarz", "Tors"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av2-pl",
                tipo: "texto",
                pregunta: "Jak szerokie jest wejście do wąskiego budynku?",
                correctas: ["1,07 metra"]
            },
            {
                reto: 24,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
            {
                reto: 25,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        pt: [
            // Array de retos Aventura2 PORTUGUÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av2-pt",
                tipo: "opcion",
                pregunta: "Quantas aventuras podem ser feitas com València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av2-pt",
                tipo: "opcion",
                pregunta: "É um bom momento para começar a sua aventura?",
                opciones: ["Sim", "Não"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av2-pt",
                tipo: "opcion",
                pregunta: "Aqui vai o primeiro dos seus desafios; este é muito fácil. Saberia dizer-me como se chamam estas torres?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av2-pt",
                tipo: "opcion",
                pregunta: "No cimo das torres ondeia a bandeira de Valência. As suas cores são o vermelho, o amarelo e… qual mais?",
                opciones: ["Violeta", "Verde", "Azul"],
                correctas: ["Azul"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av2-pt",
                tipo: "opcion",
                pregunta: "Qual das duas torres acha que é a mais nova, a da praça ou esta que tem agora à sua frente?",
                opciones: ["A mais próxima", "A mais afastada"],
                correctas: ["A mais próxima"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
            {
                reto: 7,
                id: "R7-Av2-pt",
                tipo: "opcion-multiple",
                pregunta: "O que se pode ver neste painel cerâmico? São caveiras? É uma cruz? Há também uma pomba?",
                opciones: ["Caveiras", "Pombas", "Cruz"],
                correctas: ["Caveiras", "Cruz"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av2-pt",
                tipo: "opcion",
                pregunta: "Quantos sinos alberga esta torre?",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av2-pt",
                tipo: "opcion",
                pregunta: "Porque foram colocados tão alto estes batentes?",
                opciones: ["Para pessoas altas", "Para bater à porta estando em cima do cavalo", "Para não serem incomodados à hora da sesta"],
                correctas: ["Para bater à porta estando em cima do cavalo"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av2-pt",
                tipo: "opcion",
                pregunta: "O que segura a figura com as mãos?",
                opciones: ["Um escudo", "Uma concha", "Um jarro", "Uma espada"],
                correctas: ["Uma concha"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av2-pt",
                tipo: "opcion",
                pregunta: "Que direção toma o caminho estabelecido?",
                opciones: ["Norte", "Sul", "Este", "Oeste"],
                correctas: ["Norte"],
                multiple: false
            },
            {
                reto: 12,
                id: "R12-Av2-pt",
                tipo: "opcion",
                pregunta: "Quantas portas tinha a antiga muralha árabe de Balansiya?",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 13,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 14,
                id: "R14-Av2-pt",
                tipo: "opcion",
                pregunta: "Com que mão segura Neptuno a cornucópia da abundância?",
                opciones: ["Esquerda", "Direita"],
                correctas: ["Direita"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av2-pt",
                tipo: "texto",
                pregunta: "Quantas figuras rodeiam a fonte?",
                correctas: ["8"]
            },
            {
                reto: 16,
                id: "R16-Av2-pt",
                tipo: "opcion",
                pregunta: "Saberia determinar que geometria tem o Cimborrio da Catedral de Valência?",
                opciones: ["Hexagonal", "Octogonal", "Quadrangular"],
                correctas: ["Octogonal"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av2-pt",
                tipo: "opcion",
                pregunta: "Saberia determinar que geometria tem a Torre del Miguelete de Valência?",
                opciones: ["Hexagonal", "Octogonal", "Quadrangular"],
                correctas: ["Octogonal"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av2-pt",
                tipo: "texto",
                pregunta: "Quantas janelas pode ver?",
                correctas: ["?"]
            },
            {
                reto: 19,
                id: "R19-Av2-pt",
                tipo: "opcion-multiple",
                pregunta: "O que se pode ver a mais de 35 metros de altura no alto do portal barroco?",
                opciones: ["Uma esfera", "Um morcego", "Uma cruz", "Um cavalo"],
                correctas: ["Uma esfera", "Uma cruz"],
                multiple: true
            },
            {
                reto: 20,
                id: "R20-Av2-pt",
                tipo: "opcion",
                pregunta: "O que há no ponto mais alto da torre barroca de Santa Catalina?",
                opciones: ["Uma cruz", "O sol", "Uma pomba"],
                correctas: ["Uma cruz"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av2-pt",
                tipo: "texto",
                pregunta: "De que cor são as telhas da cúpula da torre barroca de Santa Catalina?",
                correctas: ["Castanhas"]
            },
            {
                reto: 22,
                id: "R22-Av2-pt",
                tipo: "opcion-multiple",
                pregunta: "Três arcos cegos: dois deles são lisos e o terceiro foi deixado sem reboco. O que se pode ver nesse arco sem reboco?",
                opciones: ["Um rosto", "Um torso", "Uma gárgula"],
                correctas: ["Um rosto", "Um torso"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av2-pt",
                tipo: "texto",
                pregunta: "Quanto mede a entrada do edifício estreito?",
                correctas: ["1,07 metros"]
            },
            {
                reto: 24,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
            {
                reto: 25,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        ru: [
            // Array de retos Aventura2 RUSO
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av2-ru",
                tipo: "opcion",
                pregunta: "Сколько приключений можно совершить с València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av2-ru",
                tipo: "opcion",
                pregunta: "Сейчас хорошее время для начала приключения?",
                opciones: ["Да", "Нет"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av2-ru",
                tipo: "opcion",
                pregunta: "Вот и первое задание; оно совсем простое. Сможете сказать, как называются эти башни?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av2-ru",
                tipo: "opcion",
                pregunta: "На вершине башен развевается флаг Валенсии. Его цвета — красный, жёлтый и… какой ещё?",
                opciones: ["Фиолетовый", "Зелёный", "Синий"],
                correctas: ["Синий"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av2-ru",
                tipo: "opcion",
                pregunta: "Какая из двух башен, по-вашему, новее: та, что на площади, или эта, которая сейчас перед вами?",
                opciones: ["Ближняя", "Дальняя"],
                correctas: ["Ближняя"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
            {
                reto: 7,
                id: "R7-Av2-ru",
                tipo: "opcion-multiple",
                pregunta: "Что можно увидеть на этом керамическом панно? Черепа? Крест? А есть ли там голубь?",
                opciones: ["Черепа", "Голуби", "Крест"],
                correctas: ["Черепа", "Крест"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av2-ru",
                tipo: "opcion",
                pregunta: "Сколько колоколов в этой башне?",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av2-ru",
                tipo: "opcion",
                pregunta: "Почему эти дверные молотки повесили так высоко?",
                opciones: ["Для высоких людей", "Чтобы стучать, сидя верхом на лошади", "Чтобы никто не беспокоил во время сиесты"],
                correctas: ["Чтобы стучать, сидя верхом на лошади"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av2-ru",
                tipo: "opcion",
                pregunta: "Что держит фигура в руках?",
                opciones: ["Щит", "Раковина", "Кувшин", "Меч"],
                correctas: ["Раковина"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av2-ru",
                tipo: "opcion",
                pregunta: "В каком направлении идёт намеченный путь?",
                opciones: ["Север", "Юг", "Восток", "Запад"],
                correctas: ["Север"],
                multiple: false
            },
            {
                reto: 12,
                id: "R12-Av2-ru",
                tipo: "opcion",
                pregunta: "Сколько ворот было у древней арабской стены Balansiya?",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 13,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 14,
                id: "R14-Av2-ru",
                tipo: "opcion",
                pregunta: "В какой руке Нептун держит рог изобилия?",
                opciones: ["В левой", "В правой"],
                correctas: ["В правой"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av2-ru",
                tipo: "texto",
                pregunta: "Сколько фигур окружает фонтан?",
                correctas: ["8"]
            },
            {
                reto: 16,
                id: "R16-Av2-ru",
                tipo: "opcion",
                pregunta: "Сможете определить, какой формы Cimborrio собора Валенсии?",
                opciones: ["Шестиугольная", "Восьмиугольная", "Четырёхугольная"],
                correctas: ["Восьмиугольная"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av2-ru",
                tipo: "opcion",
                pregunta: "Сможете определить, какой формы башня Torre del Miguelete в Валенсии?",
                opciones: ["Шестиугольная", "Восьмиугольная", "Четырёхугольная"],
                correctas: ["Восьмиугольная"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av2-ru",
                tipo: "texto",
                pregunta: "Сколько окон вы видите?",
                correctas: ["?"]
            },
            {
                reto: 19,
                id: "R19-Av2-ru",
                tipo: "opcion-multiple",
                pregunta: "Что можно увидеть на высоте более 35 метров, на самом верху барочного портала?",
                opciones: ["Сфера", "Летучая мышь", "Крест", "Лошадь"],
                correctas: ["Сфера", "Крест"],
                multiple: true
            },
            {
                reto: 20,
                id: "R20-Av2-ru",
                tipo: "opcion",
                pregunta: "Что находится на самом верху барочной башни Santa Catalina?",
                opciones: ["Крест", "Солнце", "Голубь"],
                correctas: ["Крест"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av2-ru",
                tipo: "texto",
                pregunta: "Какого цвета черепица купола барочной башни Santa Catalina?",
                correctas: ["Коричневая"]
            },
            {
                reto: 22,
                id: "R22-Av2-ru",
                tipo: "opcion-multiple",
                pregunta: "Три глухие арки: две из них гладкие, а третью оставили неоштукатуренной. Что можно увидеть в этой неоштукатуренной арке?",
                opciones: ["Лицо", "Торс", "Горгулья"],
                correctas: ["Лицо", "Торс"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av2-ru",
                tipo: "texto",
                pregunta: "Какова ширина входа в узкое здание?",
                correctas: ["1,07 метра"]
            },
            {
                reto: 24,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
            {
                reto: 25,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        uk: [
            // Array de retos Aventura2 UCRANIANO
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av2-uk",
                tipo: "opcion",
                pregunta: "Скільки пригод можна здійснити з València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av2-uk",
                tipo: "opcion",
                pregunta: "Чи зараз гарний момент для початку пригоди?",
                opciones: ["Так", "Ні"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av2-uk",
                tipo: "opcion",
                pregunta: "Ось і перше завдання; воно зовсім просте. Зможете сказати, як називаються ці вежі?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av2-uk",
                tipo: "opcion",
                pregunta: "На вершині веж майорить прапор Валенсії. Його кольори — червоний, жовтий і… який ще?",
                opciones: ["Фіолетовий", "Зелений", "Синій"],
                correctas: ["Синій"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av2-uk",
                tipo: "opcion",
                pregunta: "Яка з двох веж, на вашу думку, новіша: та, що на площі, чи ця, яка зараз перед вами?",
                opciones: ["Ближча", "Дальша"],
                correctas: ["Ближча"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
            {
                reto: 7,
                id: "R7-Av2-uk",
                tipo: "opcion-multiple",
                pregunta: "Що можна побачити на цьому керамічному панно? Черепи? Хрест? А чи є там голуб?",
                opciones: ["Черепи", "Голуби", "Хрест"],
                correctas: ["Черепи", "Хрест"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av2-uk",
                tipo: "opcion",
                pregunta: "Скільки дзвонів у цій вежі?",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av2-uk",
                tipo: "opcion",
                pregunta: "Чому ці дверні молотки повісили так високо?",
                opciones: ["Для високих людей", "Щоб стукати, сидячи верхи на коні", "Щоб ніхто не турбував під час сієсти"],
                correctas: ["Щоб стукати, сидячи верхи на коні"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av2-uk",
                tipo: "opcion",
                pregunta: "Що тримає постать у руках?",
                opciones: ["Щит", "Мушля", "Глечик", "Меч"],
                correctas: ["Мушля"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av2-uk",
                tipo: "opcion",
                pregunta: "У якому напрямку йде накреслений шлях?",
                opciones: ["Північ", "Південь", "Схід", "Захід"],
                correctas: ["Північ"],
                multiple: false
            },
            {
                reto: 12,
                id: "R12-Av2-uk",
                tipo: "opcion",
                pregunta: "Скільки брам мав давній арабський мур Balansiya?",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 13,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 14,
                id: "R14-Av2-uk",
                tipo: "opcion",
                pregunta: "У якій руці Нептун тримає ріг достатку?",
                opciones: ["У лівій", "У правій"],
                correctas: ["У правій"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av2-uk",
                tipo: "texto",
                pregunta: "Скільки постатей оточує фонтан?",
                correctas: ["8"]
            },
            {
                reto: 16,
                id: "R16-Av2-uk",
                tipo: "opcion",
                pregunta: "Зможете визначити, якої форми Cimborrio собору Валенсії?",
                opciones: ["Шестикутна", "Восьмикутна", "Чотирикутна"],
                correctas: ["Восьмикутна"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av2-uk",
                tipo: "opcion",
                pregunta: "Зможете визначити, якої форми вежа Torre del Miguelete у Валенсії?",
                opciones: ["Шестикутна", "Восьмикутна", "Чотирикутна"],
                correctas: ["Восьмикутна"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av2-uk",
                tipo: "texto",
                pregunta: "Скільки вікон ви бачите?",
                correctas: ["?"]
            },
            {
                reto: 19,
                id: "R19-Av2-uk",
                tipo: "opcion-multiple",
                pregunta: "Що можна побачити на висоті понад 35 метрів, на самому верху барокового порталу?",
                opciones: ["Сфера", "Кажан", "Хрест", "Кінь"],
                correctas: ["Сфера", "Хрест"],
                multiple: true
            },
            {
                reto: 20,
                id: "R20-Av2-uk",
                tipo: "opcion",
                pregunta: "Що розташоване на самому верху барокової вежі Santa Catalina?",
                opciones: ["Хрест", "Сонце", "Голуб"],
                correctas: ["Хрест"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av2-uk",
                tipo: "texto",
                pregunta: "Якого кольору черепиця купола барокової вежі Santa Catalina?",
                correctas: ["Коричнева"]
            },
            {
                reto: 22,
                id: "R22-Av2-uk",
                tipo: "opcion-multiple",
                pregunta: "Три глухі арки: дві з них гладкі, а третю залишили нетинькованою. Що можна побачити в цій нетинькованій арці?",
                opciones: ["Обличчя", "Торс", "Гаргулья"],
                correctas: ["Обличчя", "Торс"],
                multiple: true
            },
            {
                reto: 23,
                id: "R23-Av2-uk",
                tipo: "texto",
                pregunta: "Яка ширина входу до вузької будівлі?",
                correctas: ["1,07 метра"]
            },
            {
                reto: 24,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
            {
                reto: 25,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ]
    },
    Aventura3: {
        es: [
            // Array de retos Aventura3 ESPAÑOL
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av3-es",
                tipo: "opcion",
                pregunta: "¿Cuántas aventuras pueden hacerse con València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av3-es",
                tipo: "opcion",
                pregunta: "¿Es buen momento para comenzar su aventura?",
                opciones: ["Sí", "No"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av3-es",
                tipo: "opcion",
                pregunta: "Aquí va el primero de sus retos, este es facilito. ¿Sabría decirme cómo se llaman estas torres?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av3-es",
                tipo: "opcion",
                pregunta: "En la cumbre de las torres ondea la bandera de Valencia. Sus colores son el rojo, el amarillo y… ¿cuál más?",
                opciones: ["Violeta", "Verde", "Azul"],
                correctas: ["Azul"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av3-es",
                tipo: "texto",
                pregunta: "¿Sabría decirme el nombre de este antiguo río?",
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av3-es",
                tipo: "opcion",
                pregunta: "¿Sabría decirme cómo se llaman estas fiestas populares de Valencia?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av3-es",
                tipo: "opcion",
                pregunta: "La naturaleza ha esculpido el escudo de Valencia. ¿Qué puede verse arriba?",
                opciones: ["Un escudo", "Un murciélago", "Un dragón"],
                correctas: ["Un murciélago"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av3-es",
                tipo: "texto",
                pregunta: "¿Sabría adivinar cuántos peldaños tiene?",
                correctas: ["16"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av3-es",
                tipo: "opcion",
                pregunta: "¿Qué tipo de árboles puede tocar ahora mismo?",
                opciones: ["Olivos","Naranjos", "Palmeras"],
                correctas: ["Palmeras"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av3-es",
                tipo: "texto",
                pregunta: "¿Sabría decirme el precio para acceder a esta atracción?",
                correctas: ["Gratis"],
                multiple: false
            },
            {
                reto: 12,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
            {
                reto: 13,
                id: "R13-Av3-es",
                tipo: "opcion",
                pregunta: "¿De cuántos monumentos se compone la Ciudad de las Artes y de las Ciencias?",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av3-es",
                tipo: "opcion",
                pregunta: "¿De qué está hecha la horchata?",
                opciones: ["Chufa", "Cebada", "Arroz"],
                correctas: ["Chufa"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av3-es",
                tipo: "opcion",
                pregunta: "¿Qué rodea la base del puente?",
                opciones: ["Agua", "Hierba", "Patos"],
                correctas: ["Agua"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av3-es",
                tipo: "opcion",
                pregunta: "¿Recuerda qué animal corona el escudo de Valencia?",
                opciones: ["Murciélago", "Dragón", "León"],
                correctas: ["Murciélago"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av3-es",
                tipo: "texto",
                pregunta: "En esta fachada hay un reloj. ¿Qué hora marca?",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av3-es",
                tipo: "opcion",
                pregunta: "¿Qué sujeta la figura con su mano?",
                opciones: ["Arpa", "Escudo","Jarra","Espada"],
                correctas: ["Escudo"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av3-es",
                tipo: "texto",
                pregunta: "¿Cuántos arcos componen la puerta?",
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av3-es",
                tipo: "opcion",
                pregunta: "¿Qué figura esculpida puede verse en el marco del retablo?",
                opciones: ["Murciélago", "Dragón","Corona"],
                correctas: ["Corona"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av3-es",
                tipo: "opcion-multiple",
                pregunta: "¿Qué puede verse dentro?",
                opciones: ["Altar", "Bandera", "Espada"],
                correctas: ["Altar", "Bandera"],
                multiple: true
            },
            {
                reto: 22,
                id: "R22-Av3-es",
                tipo: "texto",
                pregunta: "Sobre esta puerta hay una placa conmemorativa. ¿En qué año fue expuesta dicha placa?",
                correctas: ["1952"],
                multiple: false
            },
             {
                reto: 23,
                id: "R23-Av3-es",
                tipo: "texto",
                pregunta: "¿En qué año se edificó esta finca? ¡Pista! Mire en la parte superior de la fachada.",
                correctas: ["1906"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av3-es",
                tipo: "opcion",
                pregunta: "¡En las inmediaciones se ha abierto un portal del tiempo! ¿Qué se puede ver a través?",
                opciones: ["Plaza de toros", "Baños romanos", "Estación de metro"],
                correctas: ["Baños romanos"],
                multiple: false
            },
            {
                reto: 25,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 26,
                id: "R26-Av3-es",
                tipo: "opcion",
                pregunta: "¿Con qué mano sujeta Neptuno la cornucopia de la abundancia?",
                opciones: ["Izquierda", "Derecha"],
                correctas: ["Derecha"],
                multiple: false
            },
            {
                reto: 27,
                id: "R27-Av3-es",
                tipo: "texto",
                pregunta: "¿Cuántas figuras rodean la fuente?",
                correctas: ["8"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        en: [
            // Array de retos Aventura3 INGLÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av3-en",
                tipo: "opcion",
                pregunta: "How many adventures can be done with València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av3-en",
                tipo: "opcion",
                pregunta: "Is it a good time to start your adventure?",
                opciones: ["Yes", "No"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av3-en",
                tipo: "opcion",
                pregunta: "Here comes your first challenge — and this one is easy. Do you know what these towers are called?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av3-en",
                tipo: "opcion",
                pregunta: "At the top of the towers flies the flag of Valencia. Its colours are red, yellow and… what else?",
                opciones: ["Violet", "Green", "Blue"],
                correctas: ["Blue"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av3-en",
                tipo: "texto",
                pregunta: "Can you tell me the name of this former river?",
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av3-en",
                tipo: "opcion",
                pregunta: "Do you know what these popular festivities of Valencia are called?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av3-en",
                tipo: "opcion",
                pregunta: "Nature has sculpted the coat of arms of Valencia. What can be seen at the top?",
                opciones: ["A shield", "A bat", "A dragon"],
                correctas: ["A bat"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av3-en",
                tipo: "texto",
                pregunta: "Can you guess how many steps it has?",
                correctas: ["16"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av3-en",
                tipo: "opcion",
                pregunta: "What type of trees can you touch right now?",
                opciones: ["Olive trees", "Orange trees", "Palm trees"],
                correctas: ["Palm trees"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av3-en",
                tipo: "texto",
                pregunta: "Do you know the price to access this attraction?",
                correctas: ["Free"],
                multiple: false
            },
            {
                reto: 12,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
            {
                reto: 13,
                id: "R13-Av3-en",
                tipo: "opcion",
                pregunta: "How many monuments make up the Ciudad de las Artes y de las Ciencias?",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av3-en",
                tipo: "opcion",
                pregunta: "What is horchata made from?",
                opciones: ["Tiger nuts", "Barley", "Rice"],
                correctas: ["Tiger nuts"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av3-en",
                tipo: "opcion",
                pregunta: "What surrounds the base of the bridge?",
                opciones: ["Water", "Grass", "Ducks"],
                correctas: ["Water"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av3-en",
                tipo: "opcion",
                pregunta: "Do you remember what animal crowns the coat of arms of Valencia?",
                opciones: ["Bat", "Dragon", "Lion"],
                correctas: ["Bat"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av3-en",
                tipo: "texto",
                pregunta: "On this façade there is a clock. What time does it show?",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av3-en",
                tipo: "opcion",
                pregunta: "What does the figure hold in its hand?",
                opciones: ["Harp", "Shield", "Jug", "Sword"],
                correctas: ["Shield"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av3-en",
                tipo: "texto",
                pregunta: "How many arches make up the doorway?",
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av3-en",
                tipo: "opcion",
                pregunta: "What sculpted figure can be seen in the frame of the altarpiece?",
                opciones: ["Bat", "Dragon", "Crown"],
                correctas: ["Crown"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av3-en",
                tipo: "opcion-multiple",
                pregunta: "What can be seen inside?",
                opciones: ["Altar", "Flag", "Sword"],
                correctas: ["Altar", "Flag"],
                multiple: true
            },
            {
                reto: 22,
                id: "R22-Av3-en",
                tipo: "texto",
                pregunta: "Above this door is a commemorative plaque. In what year was this plaque displayed?",
                correctas: ["1952"],
                multiple: false
            },
            {
                reto: 23,
                id: "R23-Av3-en",
                tipo: "texto",
                pregunta: "In what year was this building constructed? Hint! Look at the upper part of the façade.",
                correctas: ["1906"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av3-en",
                tipo: "opcion",
                pregunta: "Nearby, a time portal has opened! What can be seen through it?",
                opciones: ["Bullring", "Roman baths", "Metro station"],
                correctas: ["Roman baths"],
                multiple: false
            },
            {
                reto: 25,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 26,
                id: "R26-Av3-en",
                tipo: "opcion",
                pregunta: "In which hand does Neptune hold the cornucopia of abundance?",
                opciones: ["Left", "Right"],
                correctas: ["Right"],
                multiple: false
            },
            {
                reto: 27,
                id: "R27-Av3-en",
                tipo: "texto",
                pregunta: "How many figures surround the fountain?",
                correctas: ["8"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        fr: [
            // Array de retos Aventura3 FRANCÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av3-fr",
                tipo: "opcion",
                pregunta: "Combien d'aventures peut-on faire avec València be Guides ?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av3-fr",
                tipo: "opcion",
                pregunta: "Est-ce le bon moment pour commencer votre aventure ?",
                opciones: ["Oui", "Non"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av3-fr",
                tipo: "opcion",
                pregunta: "Voici le premier de vos défis ; celui-ci est tout facile. Sauriez-vous me dire comment s'appellent ces tours ?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av3-fr",
                tipo: "opcion",
                pregunta: "Au sommet des tours flotte le drapeau de Valence. Ses couleurs sont le rouge, le jaune et… quelle autre ?",
                opciones: ["Violet", "Vert", "Bleu"],
                correctas: ["Bleu"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av3-fr",
                tipo: "texto",
                pregunta: "Sauriez-vous me dire le nom de cet ancien fleuve ?",
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av3-fr",
                tipo: "opcion",
                pregunta: "Sauriez-vous me dire comment s'appellent ces fêtes populaires de Valence ?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av3-fr",
                tipo: "opcion",
                pregunta: "La nature a sculpté le blason de Valence. Que peut-on voir en haut ?",
                opciones: ["Un bouclier", "Une chauve-souris", "Un dragon"],
                correctas: ["Une chauve-souris"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av3-fr",
                tipo: "texto",
                pregunta: "Sauriez-vous deviner combien de marches il compte ?",
                correctas: ["16"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av3-fr",
                tipo: "opcion",
                pregunta: "Quel type d'arbres pouvez-vous toucher en ce moment ?",
                opciones: ["Oliviers", "Orangers", "Palmiers"],
                correctas: ["Palmiers"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av3-fr",
                tipo: "texto",
                pregunta: "Sauriez-vous me dire le prix pour accéder à cette attraction ?",
                correctas: ["Gratuit"],
                multiple: false
            },
            {
                reto: 12,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
            {
                reto: 13,
                id: "R13-Av3-fr",
                tipo: "opcion",
                pregunta: "De combien de monuments se compose la Ciudad de las Artes y de las Ciencias ?",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av3-fr",
                tipo: "opcion",
                pregunta: "De quoi est faite l'horchata ?",
                opciones: ["Souchet", "Orge", "Riz"],
                correctas: ["Souchet"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av3-fr",
                tipo: "opcion",
                pregunta: "Qu'est-ce qui entoure la base du pont ?",
                opciones: ["Eau", "Herbe", "Canards"],
                correctas: ["Eau"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av3-fr",
                tipo: "opcion",
                pregunta: "Vous souvenez-vous de l'animal qui couronne le blason de Valence ?",
                opciones: ["Chauve-souris", "Dragon", "Lion"],
                correctas: ["Chauve-souris"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av3-fr",
                tipo: "texto",
                pregunta: "Il y a une horloge sur cette façade. Quelle heure marque-t-elle ?",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av3-fr",
                tipo: "opcion",
                pregunta: "Que tient la figure dans sa main ?",
                opciones: ["Harpe", "Bouclier", "Cruche", "Épée"],
                correctas: ["Bouclier"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av3-fr",
                tipo: "texto",
                pregunta: "Combien d'arcs composent la porte ?",
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av3-fr",
                tipo: "opcion",
                pregunta: "Quelle figure sculptée peut-on voir dans le cadre du retable ?",
                opciones: ["Chauve-souris", "Dragon", "Couronne"],
                correctas: ["Couronne"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av3-fr",
                tipo: "opcion-multiple",
                pregunta: "Que peut-on voir à l'intérieur ?",
                opciones: ["Autel", "Drapeau", "Épée"],
                correctas: ["Autel", "Drapeau"],
                multiple: true
            },
            {
                reto: 22,
                id: "R22-Av3-fr",
                tipo: "texto",
                pregunta: "Au-dessus de cette porte se trouve une plaque commémorative. En quelle année cette plaque a-t-elle été posée ?",
                correctas: ["1952"],
                multiple: false
            },
            {
                reto: 23,
                id: "R23-Av3-fr",
                tipo: "texto",
                pregunta: "En quelle année cette demeure a-t-elle été construite ? Indice ! Regardez dans la partie supérieure de la façade.",
                correctas: ["1906"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av3-fr",
                tipo: "opcion",
                pregunta: "Aux alentours, un portail temporel s'est ouvert ! Que peut-on voir au travers ?",
                opciones: ["Arènes", "Thermes romains", "Station de métro"],
                correctas: ["Thermes romains"],
                multiple: false
            },
            {
                reto: 25,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 26,
                id: "R26-Av3-fr",
                tipo: "opcion",
                pregunta: "Dans quelle main Neptune tient-il la corne d'abondance ?",
                opciones: ["Gauche", "Droite"],
                correctas: ["Droite"],
                multiple: false
            },
            {
                reto: 27,
                id: "R27-Av3-fr",
                tipo: "texto",
                pregunta: "Combien de figures entourent la fontaine ?",
                correctas: ["8"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        it: [
            // Array de retos Aventura3 ITALIANO
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av3-it",
                tipo: "opcion",
                pregunta: "Quante avventure si possono fare con València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av3-it",
                tipo: "opcion",
                pregunta: "È un buon momento per iniziare la sua avventura?",
                opciones: ["Sì", "No"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av3-it",
                tipo: "opcion",
                pregunta: "Ecco la prima delle sue sfide: questa è facilissima. Saprebbe dirmi come si chiamano queste torri?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av3-it",
                tipo: "opcion",
                pregunta: "In cima alle torri sventola la bandiera di Valencia. I suoi colori sono il rosso, il giallo e… quale altro?",
                opciones: ["Viola", "Verde", "Blu"],
                correctas: ["Blu"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av3-it",
                tipo: "texto",
                pregunta: "Saprebbe dirmi il nome di questo antico fiume?",
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av3-it",
                tipo: "opcion",
                pregunta: "Saprebbe dirmi come si chiamano queste feste popolari di Valencia?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av3-it",
                tipo: "opcion",
                pregunta: "La natura ha scolpito lo stemma di Valencia. Cosa si può vedere in alto?",
                opciones: ["Uno scudo", "Un pipistrello", "Un drago"],
                correctas: ["Un pipistrello"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av3-it",
                tipo: "texto",
                pregunta: "Saprebbe indovinare quanti gradini ha?",
                correctas: ["16"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av3-it",
                tipo: "opcion",
                pregunta: "Che tipo di alberi può toccare adesso?",
                opciones: ["Olivi", "Aranci", "Palme"],
                correctas: ["Palme"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av3-it",
                tipo: "texto",
                pregunta: "Saprebbe dirmi il prezzo per accedere a questa attrazione?",
                correctas: ["Gratis"],
                multiple: false
            },
            {
                reto: 12,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
            {
                reto: 13,
                id: "R13-Av3-it",
                tipo: "opcion",
                pregunta: "Di quanti monumenti è composta la Ciudad de las Artes y de las Ciencias?",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av3-it",
                tipo: "opcion",
                pregunta: "Di cosa è fatta l'horchata?",
                opciones: ["Chufa", "Orzo", "Riso"],
                correctas: ["Chufa"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av3-it",
                tipo: "opcion",
                pregunta: "Cosa circonda la base del ponte?",
                opciones: ["Acqua", "Erba", "Anatre"],
                correctas: ["Acqua"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av3-it",
                tipo: "opcion",
                pregunta: "Ricorda quale animale corona lo stemma di Valencia?",
                opciones: ["Pipistrello", "Drago", "Leone"],
                correctas: ["Pipistrello"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av3-it",
                tipo: "texto",
                pregunta: "Su questa facciata c'è un orologio. Che ora segna?",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av3-it",
                tipo: "opcion",
                pregunta: "Cosa regge la figura con la mano?",
                opciones: ["Arpa", "Scudo", "Brocca", "Spada"],
                correctas: ["Scudo"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av3-it",
                tipo: "texto",
                pregunta: "Quanti archi compongono la porta?",
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av3-it",
                tipo: "opcion",
                pregunta: "Quale figura scolpita si può vedere nella cornice del retablo?",
                opciones: ["Pipistrello", "Drago", "Corona"],
                correctas: ["Corona"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av3-it",
                tipo: "opcion-multiple",
                pregunta: "Cosa si può vedere dentro?",
                opciones: ["Altare", "Bandiera", "Spada"],
                correctas: ["Altare", "Bandiera"],
                multiple: true
            },
            {
                reto: 22,
                id: "R22-Av3-it",
                tipo: "texto",
                pregunta: "Su questa porta c'è una targa commemorativa. In che anno fu esposta tale targa?",
                correctas: ["1952"],
                multiple: false
            },
            {
                reto: 23,
                id: "R23-Av3-it",
                tipo: "texto",
                pregunta: "In che anno fu edificato questo palazzo? Un indizio! Guardi nella parte superiore della facciata.",
                correctas: ["1906"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av3-it",
                tipo: "opcion",
                pregunta: "Nelle vicinanze si è aperto un portale del tempo! Cosa si può vedere attraverso?",
                opciones: ["Arena per le corride", "Bagni romani", "Stazione della metropolitana"],
                correctas: ["Bagni romani"],
                multiple: false
            },
            {
                reto: 25,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 26,
                id: "R26-Av3-it",
                tipo: "opcion",
                pregunta: "Con quale mano regge Nettuno la cornucopia dell'abbondanza?",
                opciones: ["Sinistra", "Destra"],
                correctas: ["Destra"],
                multiple: false
            },
            {
                reto: 27,
                id: "R27-Av3-it",
                tipo: "texto",
                pregunta: "Quante figure circondano la fontana?",
                correctas: ["8"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        nl: [
            // Array de retos Aventura3 HOLANDÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av3-nl",
                tipo: "opcion",
                pregunta: "Hoeveel avonturen kunt u beleven met València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av3-nl",
                tipo: "opcion",
                pregunta: "Is het een goed moment om uw avontuur te beginnen?",
                opciones: ["Ja", "Nee"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av3-nl",
                tipo: "opcion",
                pregunta: "Hier komt de eerste van uw uitdagingen; deze is heel gemakkelijk. Kunt u mij zeggen hoe deze torens heten?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av3-nl",
                tipo: "opcion",
                pregunta: "Op de top van de torens wappert de vlag van Valencia. Haar kleuren zijn rood, geel en… welke nog meer?",
                opciones: ["Violet", "Groen", "Blauw"],
                correctas: ["Blauw"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av3-nl",
                tipo: "texto",
                pregunta: "Kunt u mij de naam van deze oude rivier vertellen?",
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av3-nl",
                tipo: "opcion",
                pregunta: "Kunt u mij zeggen hoe deze volksfeesten van Valencia heten?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av3-nl",
                tipo: "opcion",
                pregunta: "De natuur heeft het wapenschild van Valencia gebeeldhouwd. Wat is er bovenaan te zien?",
                opciones: ["Een schild", "Een vleermuis", "Een draak"],
                correctas: ["Een vleermuis"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av3-nl",
                tipo: "texto",
                pregunta: "Kunt u raden hoeveel treden de brug heeft?",
                correctas: ["16"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av3-nl",
                tipo: "opcion",
                pregunta: "Wat voor bomen kunt u op dit moment aanraken?",
                opciones: ["Olijfbomen", "Sinaasappelbomen", "Palmbomen"],
                correctas: ["Palmbomen"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av3-nl",
                tipo: "texto",
                pregunta: "Kunt u mij zeggen wat de toegang tot deze attractie kost?",
                correctas: ["Gratis"],
                multiple: false
            },
            {
                reto: 12,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
            {
                reto: 13,
                id: "R13-Av3-nl",
                tipo: "opcion",
                pregunta: "Uit hoeveel monumenten bestaat de Ciudad de las Artes y de las Ciencias?",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av3-nl",
                tipo: "opcion",
                pregunta: "Waarvan wordt horchata gemaakt?",
                opciones: ["Chufa", "Gerst", "Rijst"],
                correctas: ["Chufa"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av3-nl",
                tipo: "opcion",
                pregunta: "Wat omgeeft de voet van de brug?",
                opciones: ["Water", "Gras", "Eenden"],
                correctas: ["Water"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av3-nl",
                tipo: "opcion",
                pregunta: "Weet u nog welk dier het wapenschild van Valencia kroont?",
                opciones: ["Vleermuis", "Draak", "Leeuw"],
                correctas: ["Vleermuis"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av3-nl",
                tipo: "texto",
                pregunta: "Op deze gevel hangt een klok. Welke tijd geeft die aan?",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av3-nl",
                tipo: "opcion",
                pregunta: "Wat houdt het beeld in zijn hand?",
                opciones: ["Harp", "Schild", "Kruik", "Zwaard"],
                correctas: ["Schild"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av3-nl",
                tipo: "texto",
                pregunta: "Uit hoeveel bogen bestaat de poort?",
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av3-nl",
                tipo: "opcion",
                pregunta: "Welke gebeeldhouwde figuur is te zien in de lijst van het tableau?",
                opciones: ["Vleermuis", "Draak", "Kroon"],
                correctas: ["Kroon"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av3-nl",
                tipo: "opcion-multiple",
                pregunta: "Wat is er binnen te zien?",
                opciones: ["Altaar", "Vlag", "Zwaard"],
                correctas: ["Altaar", "Vlag"],
                multiple: true
            },
            {
                reto: 22,
                id: "R22-Av3-nl",
                tipo: "texto",
                pregunta: "Boven deze deur hangt een gedenkplaat. In welk jaar werd die plaat aangebracht?",
                correctas: ["1952"],
                multiple: false
            },
            {
                reto: 23,
                id: "R23-Av3-nl",
                tipo: "texto",
                pregunta: "In welk jaar werd dit pand gebouwd? Een aanwijzing! Kijk boven aan de gevel.",
                correctas: ["1906"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av3-nl",
                tipo: "opcion",
                pregunta: "Hier vlakbij is een tijdpoort opengegaan! Wat is erdoorheen te zien?",
                opciones: ["Arena voor stierengevechten", "Romeinse baden", "Metrostation"],
                correctas: ["Romeinse baden"],
                multiple: false
            },
            {
                reto: 25,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 26,
                id: "R26-Av3-nl",
                tipo: "opcion",
                pregunta: "Met welke hand houdt Neptunus de hoorn des overvloeds vast?",
                opciones: ["Links", "Rechts"],
                correctas: ["Rechts"],
                multiple: false
            },
            {
                reto: 27,
                id: "R27-Av3-nl",
                tipo: "texto",
                pregunta: "Hoeveel figuren omringen de fontein?",
                correctas: ["8"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        ja: [
            // Array de retos Aventura3 JAPONÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av3-ja",
                tipo: "opcion",
                pregunta: "València be Guides ではいくつのアドベンチャーが体験できますか？",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av3-ja",
                tipo: "opcion",
                pregunta: "今は冒険を始めるのに良いタイミングですか？",
                opciones: ["はい", "いいえ"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av3-ja",
                tipo: "opcion",
                pregunta: "それでは、最初のチャレンジです。これは簡単ですよ。この塔の名前をお答えいただけますか？",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av3-ja",
                tipo: "opcion",
                pregunta: "塔の頂にはバレンシアの旗がひるがえっています。その色は、赤と黄色、そして……何色でしょう？",
                opciones: ["紫", "緑", "青"],
                correctas: ["青"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av3-ja",
                tipo: "texto",
                pregunta: "この昔の川の名前をお答えいただけますか？",
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av3-ja",
                tipo: "opcion",
                pregunta: "バレンシアのこの民衆のお祭りの名前をお答えいただけますか？",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av3-ja",
                tipo: "opcion",
                pregunta: "自然が彫り上げた、バレンシアの紋章です。上には何が見えますか？",
                opciones: ["盾", "コウモリ", "ドラゴン"],
                correctas: ["コウモリ"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av3-ja",
                tipo: "texto",
                pregunta: "階段は何段あるか、お分かりになりますか？",
                correctas: ["16"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av3-ja",
                tipo: "opcion",
                pregunta: "いま手で触れられるのは、どんな木でしょう？",
                opciones: ["オリーブの木", "オレンジの木", "ヤシの木"],
                correctas: ["ヤシの木"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av3-ja",
                tipo: "texto",
                pregunta: "このアトラクションの入場料をお答えいただけますか？",
                correctas: ["無料"],
                multiple: false
            },
            {
                reto: 12,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
            {
                reto: 13,
                id: "R13-Av3-ja",
                tipo: "opcion",
                pregunta: "Ciudad de las Artes y de las Cienciasは、いくつの建造物からなっていますか？",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av3-ja",
                tipo: "opcion",
                pregunta: "オルチャータは何から作られていますか？",
                opciones: ["チュファ", "大麦", "米"],
                correctas: ["チュファ"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av3-ja",
                tipo: "opcion",
                pregunta: "橋の足元を囲んでいるのは何でしょう？",
                opciones: ["水", "草", "カモ"],
                correctas: ["水"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av3-ja",
                tipo: "opcion",
                pregunta: "バレンシアの紋章の頂を飾る動物を覚えていらっしゃいますか？",
                opciones: ["コウモリ", "ドラゴン", "ライオン"],
                correctas: ["コウモリ"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av3-ja",
                tipo: "texto",
                pregunta: "この正面には時計があります。何時を指していますか？",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av3-ja",
                tipo: "opcion",
                pregunta: "像は手に何を持っていますか？",
                opciones: ["竪琴", "盾", "水差し", "剣"],
                correctas: ["盾"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av3-ja",
                tipo: "texto",
                pregunta: "この扉口は、いくつのアーチからできていますか？",
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av3-ja",
                tipo: "opcion",
                pregunta: "祭壇画の縁には、どんな彫刻の像が見えますか？",
                opciones: ["コウモリ", "ドラゴン", "王冠"],
                correctas: ["王冠"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av3-ja",
                tipo: "opcion-multiple",
                pregunta: "中には何が見えますか？",
                opciones: ["祭壇", "旗", "剣"],
                correctas: ["祭壇", "旗"],
                multiple: true
            },
            {
                reto: 22,
                id: "R22-Av3-ja",
                tipo: "texto",
                pregunta: "この扉の上には記念の銘板があります。この銘板は何年に掲げられましたか？",
                correctas: ["1952"],
                multiple: false
            },
            {
                reto: 23,
                id: "R23-Av3-ja",
                tipo: "texto",
                pregunta: "この建物は何年に建てられましたか？ヒント！正面の上のほうをご覧ください。",
                correctas: ["1906"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av3-ja",
                tipo: "opcion",
                pregunta: "この近くで、時の扉が開きました！その向こうに何が見えますか？",
                opciones: ["闘牛場", "ローマ時代の浴場", "地下鉄の駅"],
                correctas: ["ローマ時代の浴場"],
                multiple: false
            },
            {
                reto: 25,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 26,
                id: "R26-Av3-ja",
                tipo: "opcion",
                pregunta: "ネプトゥヌスは、どちらの手で豊穣の角を持っていますか？",
                opciones: ["左手", "右手"],
                correctas: ["右手"],
                multiple: false
            },
            {
                reto: 27,
                id: "R27-Av3-ja",
                tipo: "texto",
                pregunta: "噴水の周りにはいくつの像がありますか？",
                correctas: ["8"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        de: [
            // Array de retos Aventura3 ALEMÁN
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av3-de",
                tipo: "opcion",
                pregunta: "Wie viele Abenteuer können mit València be Guides unternommen werden?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av3-de",
                tipo: "opcion",
                pregunta: "Ist es ein guter Zeitpunkt, Ihr Abenteuer zu beginnen?",
                opciones: ["Ja", "Nein"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av3-de",
                tipo: "opcion",
                pregunta: "Hier kommt die erste Ihrer Aufgaben; diese ist ganz einfach. Könnten Sie mir sagen, wie diese Torres heißen?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av3-de",
                tipo: "opcion",
                pregunta: "Auf der Spitze der Türme weht die Fahne Valencias. Ihre Farben sind Rot, Gelb und… welche noch?",
                opciones: ["Violett", "Grün", "Blau"],
                correctas: ["Blau"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av3-de",
                tipo: "texto",
                pregunta: "Könnten Sie mir den Namen dieses alten Flusses nennen?",
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av3-de",
                tipo: "opcion",
                pregunta: "Könnten Sie mir sagen, wie diese Volksfeste von Valencia heißen?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av3-de",
                tipo: "opcion",
                pregunta: "Die Natur hat das Wappen Valencias gemeißelt. Was ist oben zu sehen?",
                opciones: ["Ein Schild", "Eine Fledermaus", "Ein Drache"],
                correctas: ["Eine Fledermaus"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av3-de",
                tipo: "texto",
                pregunta: "Könnten Sie erraten, wie viele Stufen sie hat?",
                correctas: ["16"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av3-de",
                tipo: "opcion",
                pregunta: "Welche Art von Bäumen können Sie gerade berühren?",
                opciones: ["Olivenbäume", "Orangenbäume", "Palmen"],
                correctas: ["Palmen"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av3-de",
                tipo: "texto",
                pregunta: "Könnten Sie mir sagen, wie viel der Eintritt zu dieser Attraktion kostet?",
                correctas: ["Gratis"],
                multiple: false
            },
            {
                reto: 12,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
            {
                reto: 13,
                id: "R13-Av3-de",
                tipo: "opcion",
                pregunta: "Aus wie vielen Monumenten besteht die Ciudad de las Artes y de las Ciencias?",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av3-de",
                tipo: "opcion",
                pregunta: "Woraus wird die Horchata gemacht?",
                opciones: ["Erdmandeln", "Gerste", "Reis"],
                correctas: ["Erdmandeln"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av3-de",
                tipo: "opcion",
                pregunta: "Was umgibt die Basis der Brücke?",
                opciones: ["Wasser", "Gras", "Enten"],
                correctas: ["Wasser"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av3-de",
                tipo: "opcion",
                pregunta: "Erinnern Sie sich, welches Tier das Wappen von Valencia krönt?",
                opciones: ["Fledermaus", "Drache", "Löwe"],
                correctas: ["Fledermaus"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av3-de",
                tipo: "texto",
                pregunta: "An dieser Fassade befindet sich eine Uhr. Welche Uhrzeit zeigt sie an?",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av3-de",
                tipo: "opcion",
                pregunta: "Was hält die Figur in ihrer Hand?",
                opciones: ["Harfe", "Schild", "Krug", "Schwert"],
                correctas: ["Schild"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av3-de",
                tipo: "texto",
                pregunta: "Aus wie vielen Bögen besteht die Tür?",
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av3-de",
                tipo: "opcion",
                pregunta: "Welche gemeißelte Figur ist im Rahmen des Retabels zu sehen?",
                opciones: ["Fledermaus", "Drache", "Krone"],
                correctas: ["Krone"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av3-de",
                tipo: "opcion-multiple",
                pregunta: "Was ist darin zu sehen?",
                opciones: ["Altar", "Fahne", "Schwert"],
                correctas: ["Altar", "Fahne"],
                multiple: true
            },
            {
                reto: 22,
                id: "R22-Av3-de",
                tipo: "texto",
                pregunta: "Über dieser Tür befindet sich eine Gedenktafel. In welchem Jahr wurde diese Tafel angebracht?",
                correctas: ["1952"],
                multiple: false
            },
            {
                reto: 23,
                id: "R23-Av3-de",
                tipo: "texto",
                pregunta: "In welchem Jahr wurde dieses Haus errichtet? Ein Hinweis! Schauen Sie auf den oberen Teil der Fassade.",
                correctas: ["1906"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av3-de",
                tipo: "opcion",
                pregunta: "Ganz in der Nähe hat sich ein Zeitportal geöffnet! Was ist dahinter zu sehen?",
                opciones: ["Stierkampfarena", "Römische Bäder", "U-Bahn-Station"],
                correctas: ["Römische Bäder"],
                multiple: false
            },
            {
                reto: 25,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 26,
                id: "R26-Av3-de",
                tipo: "opcion",
                pregunta: "In welcher Hand hält Neptun das Füllhorn des Überflusses?",
                opciones: ["Links", "Rechts"],
                correctas: ["Rechts"],
                multiple: false
            },
            {
                reto: 27,
                id: "R27-Av3-de",
                tipo: "texto",
                pregunta: "Wie viele Figuren umgeben den Brunnen?",
                correctas: ["8"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        zh: [
            // Array de retos Aventura3 CHINO
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av3-zh",
                tipo: "opcion",
                pregunta: "使用València be Guides可以进行多少次冒险？",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av3-zh",
                tipo: "opcion",
                pregunta: "现在是开始冒险的好时机吗？",
                opciones: ["是", "否"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av3-zh",
                tipo: "opcion",
                pregunta: "这是您的第一个挑战，很简单。您能告诉我这座城楼叫什么名字吗？",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av3-zh",
                tipo: "opcion",
                pregunta: "城楼顶端飘扬着巴伦西亚的旗帜。它的颜色有红色、黄色，还有……什么颜色？",
                opciones: ["紫色", "绿色", "蓝色"],
                correctas: ["蓝色"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av3-zh",
                tipo: "texto",
                pregunta: "您能说出这条古老河流的名字吗？",
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av3-zh",
                tipo: "opcion",
                pregunta: "您能告诉我巴伦西亚的这个民间节日叫什么名字吗？",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av3-zh",
                tipo: "opcion",
                pregunta: "大自然雕刻出了巴伦西亚的市徽。上方可以看到什么？",
                opciones: ["一面盾牌", "一只蝙蝠", "一条龙"],
                correctas: ["一只蝙蝠"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av3-zh",
                tipo: "texto",
                pregunta: "您能猜出它有多少级台阶吗？",
                correctas: ["16"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av3-zh",
                tipo: "opcion",
                pregunta: "此刻您伸手能摸到的是什么树？",
                opciones: ["橄榄树", "橙树", "棕榈树"],
                correctas: ["棕榈树"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av3-zh",
                tipo: "texto",
                pregunta: "您能告诉我进入这处游乐设施的票价吗？",
                correctas: ["免费"],
                multiple: false
            },
            {
                reto: 12,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
            {
                reto: 13,
                id: "R13-Av3-zh",
                tipo: "opcion",
                pregunta: "Ciudad de las Artes y de las Ciencias建筑群由多少座建筑组成？",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av3-zh",
                tipo: "opcion",
                pregunta: "horchata是用什么做的？",
                opciones: ["油莎豆", "大麦", "大米"],
                correctas: ["油莎豆"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av3-zh",
                tipo: "opcion",
                pregunta: "桥的底部被什么环绕？",
                opciones: ["水", "草", "鸭子"],
                correctas: ["水"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av3-zh",
                tipo: "opcion",
                pregunta: "您还记得巴伦西亚市徽顶上是什么动物吗？",
                opciones: ["蝙蝠", "龙", "狮子"],
                correctas: ["蝙蝠"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av3-zh",
                tipo: "texto",
                pregunta: "这面立面上有一座钟。它指的是几点？",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av3-zh",
                tipo: "opcion",
                pregunta: "雕像手里拿着什么？",
                opciones: ["竖琴", "盾牌", "水罐", "剑"],
                correctas: ["盾牌"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av3-zh",
                tipo: "texto",
                pregunta: "这座大门由几道拱券组成？",
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av3-zh",
                tipo: "opcion",
                pregunta: "祭坛画的边框上可以看到什么雕刻形象？",
                opciones: ["蝙蝠", "龙", "王冠"],
                correctas: ["王冠"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av3-zh",
                tipo: "opcion-multiple",
                pregunta: "里面能看到什么？",
                opciones: ["祭坛", "旗帜", "剑"],
                correctas: ["祭坛", "旗帜"],
                multiple: true
            },
            {
                reto: 22,
                id: "R22-Av3-zh",
                tipo: "texto",
                pregunta: "这扇门的上方有一块纪念牌。这块牌子是哪一年设立的？",
                correctas: ["1952"],
                multiple: false
            },
            {
                reto: 23,
                id: "R23-Av3-zh",
                tipo: "texto",
                pregunta: "这座建筑建于哪一年？线索！请看立面的上方。",
                correctas: ["1906"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av3-zh",
                tipo: "opcion",
                pregunta: "附近打开了一扇时光之门！透过它能看到什么？",
                opciones: ["斗牛场", "古罗马浴场", "地铁站"],
                correctas: ["古罗马浴场"],
                multiple: false
            },
            {
                reto: 25,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 26,
                id: "R26-Av3-zh",
                tipo: "opcion",
                pregunta: "海神尼普顿用哪只手拿着丰饶角？",
                opciones: ["左手", "右手"],
                correctas: ["右手"],
                multiple: false
            },
            {
                reto: 27,
                id: "R27-Av3-zh",
                tipo: "texto",
                pregunta: "喷泉周围有几尊人像？",
                correctas: ["8"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        pl: [
            // Array de retos Aventura3 POLACO
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av3-pl",
                tipo: "opcion",
                pregunta: "Ile przygód można przeżyć z València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av3-pl",
                tipo: "opcion",
                pregunta: "Czy to dobry moment, aby rozpocząć przygodę?",
                opciones: ["Tak", "Nie"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av3-pl",
                tipo: "opcion",
                pregunta: "Oto pierwsze z wyzwań; to jest łatwiutkie. Czy potrafią Państwo powiedzieć, jak nazywają się te wieże?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av3-pl",
                tipo: "opcion",
                pregunta: "Na szczycie wież powiewa flaga Walencji. Jej kolory to czerwony, żółty i… jaki jeszcze?",
                opciones: ["Fioletowy", "Zielony", "Niebieski"],
                correctas: ["Niebieski"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av3-pl",
                tipo: "texto",
                pregunta: "Jak nazywa się ta dawna rzeka?",
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av3-pl",
                tipo: "opcion",
                pregunta: "Czy potrafią Państwo powiedzieć, jak nazywa się to ludowe święto Walencji?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av3-pl",
                tipo: "opcion",
                pregunta: "Natura wyrzeźbiła herb Walencji. Co widać na górze?",
                opciones: ["Tarcza", "Nietoperz", "Smok"],
                correctas: ["Nietoperz"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av3-pl",
                tipo: "texto",
                pregunta: "Czy potrafią Państwo zgadnąć, ile stopni mają te schody?",
                correctas: ["16"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av3-pl",
                tipo: "opcion",
                pregunta: "Jakich drzew można tu teraz dotknąć?",
                opciones: ["Drzewa oliwne", "Drzewa pomarańczowe", "Palmy"],
                correctas: ["Palmy"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av3-pl",
                tipo: "texto",
                pregunta: "Czy potrafią Państwo podać cenę wstępu na tę atrakcję?",
                correctas: ["Bezpłatnie"],
                multiple: false
            },
            {
                reto: 12,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
            {
                reto: 13,
                id: "R13-Av3-pl",
                tipo: "opcion",
                pregunta: "Z ilu budowli składa się Ciudad de las Artes y de las Ciencias?",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av3-pl",
                tipo: "opcion",
                pregunta: "Z czego robi się horchatę?",
                opciones: ["Chufa", "Jęczmień", "Ryż"],
                correctas: ["Chufa"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av3-pl",
                tipo: "opcion",
                pregunta: "Co otacza podstawę mostu?",
                opciones: ["Woda", "Trawa", "Kaczki"],
                correctas: ["Woda"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av3-pl",
                tipo: "opcion",
                pregunta: "Czy pamiętają Państwo, jakie zwierzę wieńczy herb Walencji?",
                opciones: ["Nietoperz", "Smok", "Lew"],
                correctas: ["Nietoperz"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av3-pl",
                tipo: "texto",
                pregunta: "Na tej fasadzie jest zegar. Którą godzinę pokazuje?",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av3-pl",
                tipo: "opcion",
                pregunta: "Co trzyma figura w dłoni?",
                opciones: ["Harfa", "Tarcza", "Dzban", "Miecz"],
                correctas: ["Tarcza"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av3-pl",
                tipo: "texto",
                pregunta: "Z ilu łuków składa się portal?",
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av3-pl",
                tipo: "opcion",
                pregunta: "Jaką rzeźbioną figurę widać na ramie retabulum?",
                opciones: ["Nietoperz", "Smok", "Korona"],
                correctas: ["Korona"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av3-pl",
                tipo: "opcion-multiple",
                pregunta: "Co widać w środku?",
                opciones: ["Ołtarz", "Chorągiew", "Miecz"],
                correctas: ["Ołtarz", "Chorągiew"],
                multiple: true
            },
            {
                reto: 22,
                id: "R22-Av3-pl",
                tipo: "texto",
                pregunta: "Nad tymi drzwiami znajduje się tablica pamiątkowa. W którym roku ją umieszczono?",
                correctas: ["1952"],
                multiple: false
            },
            {
                reto: 23,
                id: "R23-Av3-pl",
                tipo: "texto",
                pregunta: "W którym roku zbudowano tę kamienicę? Wskazówka! Proszę spojrzeć na górną część fasady.",
                correctas: ["1906"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av3-pl",
                tipo: "opcion",
                pregunta: "W pobliżu otworzył się portal czasu! Co przez niego widać?",
                opciones: ["Arena do walk byków", "Rzymskie łaźnie", "Stacja metra"],
                correctas: ["Rzymskie łaźnie"],
                multiple: false
            },
            {
                reto: 25,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 26,
                id: "R26-Av3-pl",
                tipo: "opcion",
                pregunta: "W której ręce Neptun trzyma róg obfitości?",
                opciones: ["W lewej", "W prawej"],
                correctas: ["W prawej"],
                multiple: false
            },
            {
                reto: 27,
                id: "R27-Av3-pl",
                tipo: "texto",
                pregunta: "Ile postaci otacza fontannę?",
                correctas: ["8"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        pt: [
            // Array de retos Aventura3 PORTUGUÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av3-pt",
                tipo: "opcion",
                pregunta: "Quantas aventuras podem ser feitas com València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av3-pt",
                tipo: "opcion",
                pregunta: "É um bom momento para começar a sua aventura?",
                opciones: ["Sim", "Não"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av3-pt",
                tipo: "opcion",
                pregunta: "Aqui vai o primeiro dos seus desafios; este é muito fácil. Saberia dizer-me como se chamam estas torres?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av3-pt",
                tipo: "opcion",
                pregunta: "No cimo das torres ondeia a bandeira de Valência. As suas cores são o vermelho, o amarelo e… qual mais?",
                opciones: ["Violeta", "Verde", "Azul"],
                correctas: ["Azul"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av3-pt",
                tipo: "texto",
                pregunta: "Saberia dizer-me o nome deste antigo rio?",
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av3-pt",
                tipo: "opcion",
                pregunta: "Saberia dizer-me como se chamam estas festas populares de Valência?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av3-pt",
                tipo: "opcion",
                pregunta: "A natureza esculpiu o escudo de Valência. O que se pode ver em cima?",
                opciones: ["Um escudo", "Um morcego", "Um dragão"],
                correctas: ["Um morcego"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av3-pt",
                tipo: "texto",
                pregunta: "Saberia adivinhar quantos degraus tem?",
                correctas: ["16"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av3-pt",
                tipo: "opcion",
                pregunta: "Que tipo de árvores pode tocar agora mesmo?",
                opciones: ["Oliveiras", "Laranjeiras", "Palmeiras"],
                correctas: ["Palmeiras"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av3-pt",
                tipo: "texto",
                pregunta: "Saberia dizer-me o preço para aceder a esta atração?",
                correctas: ["Grátis"],
                multiple: false
            },
            {
                reto: 12,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
            {
                reto: 13,
                id: "R13-Av3-pt",
                tipo: "opcion",
                pregunta: "De quantos monumentos se compõe a Ciudad de las Artes y de las Ciencias?",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av3-pt",
                tipo: "opcion",
                pregunta: "De que é feita a horchata?",
                opciones: ["Chufa", "Cevada", "Arroz"],
                correctas: ["Chufa"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av3-pt",
                tipo: "opcion",
                pregunta: "O que rodeia a base da ponte?",
                opciones: ["Água", "Erva", "Patos"],
                correctas: ["Água"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av3-pt",
                tipo: "opcion",
                pregunta: "Lembra-se de qual é o animal que coroa o escudo de Valência?",
                opciones: ["Morcego", "Dragão", "Leão"],
                correctas: ["Morcego"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av3-pt",
                tipo: "texto",
                pregunta: "Nesta fachada há um relógio. Que horas marca?",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av3-pt",
                tipo: "opcion",
                pregunta: "O que segura a figura com a mão?",
                opciones: ["Harpa", "Escudo", "Jarro", "Espada"],
                correctas: ["Escudo"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av3-pt",
                tipo: "texto",
                pregunta: "Quantos arcos compõem a porta?",
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av3-pt",
                tipo: "opcion",
                pregunta: "Que figura esculpida se pode ver na moldura do retábulo?",
                opciones: ["Morcego", "Dragão", "Coroa"],
                correctas: ["Coroa"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av3-pt",
                tipo: "opcion-multiple",
                pregunta: "O que se pode ver dentro?",
                opciones: ["Altar", "Bandeira", "Espada"],
                correctas: ["Altar", "Bandeira"],
                multiple: true
            },
            {
                reto: 22,
                id: "R22-Av3-pt",
                tipo: "texto",
                pregunta: "Sobre esta porta há uma placa comemorativa. Em que ano foi exposta essa placa?",
                correctas: ["1952"],
                multiple: false
            },
            {
                reto: 23,
                id: "R23-Av3-pt",
                tipo: "texto",
                pregunta: "Em que ano foi construído este edifício? Uma pista! Olhe para a parte superior da fachada.",
                correctas: ["1906"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av3-pt",
                tipo: "opcion",
                pregunta: "Nas imediações abriu-se um portal do tempo! O que se pode ver através dele?",
                opciones: ["Praça de touros", "Banhos romanos", "Estação de metro"],
                correctas: ["Banhos romanos"],
                multiple: false
            },
            {
                reto: 25,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 26,
                id: "R26-Av3-pt",
                tipo: "opcion",
                pregunta: "Com que mão segura Neptuno a cornucópia da abundância?",
                opciones: ["Esquerda", "Direita"],
                correctas: ["Direita"],
                multiple: false
            },
            {
                reto: 27,
                id: "R27-Av3-pt",
                tipo: "texto",
                pregunta: "Quantas figuras rodeiam a fonte?",
                correctas: ["8"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        ru: [
            // Array de retos Aventura3 RUSO
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av3-ru",
                tipo: "opcion",
                pregunta: "Сколько приключений можно совершить с València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av3-ru",
                tipo: "opcion",
                pregunta: "Сейчас хорошее время для начала приключения?",
                opciones: ["Да", "Нет"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av3-ru",
                tipo: "opcion",
                pregunta: "Вот и первое задание; оно совсем простое. Сможете сказать, как называются эти башни?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av3-ru",
                tipo: "opcion",
                pregunta: "На вершине башен развевается флаг Валенсии. Его цвета — красный, жёлтый и… какой ещё?",
                opciones: ["Фиолетовый", "Зелёный", "Синий"],
                correctas: ["Синий"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av3-ru",
                tipo: "texto",
                pregunta: "Сможете сказать, как называется эта старая река?",
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av3-ru",
                tipo: "opcion",
                pregunta: "Сможете сказать, как называется этот народный праздник Валенсии?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av3-ru",
                tipo: "opcion",
                pregunta: "Природа изваяла герб Валенсии. Что можно увидеть наверху?",
                opciones: ["Щит", "Летучая мышь", "Дракон"],
                correctas: ["Летучая мышь"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av3-ru",
                tipo: "texto",
                pregunta: "Сможете угадать, сколько здесь ступеней?",
                correctas: ["16"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av3-ru",
                tipo: "opcion",
                pregunta: "До каких деревьев вы можете дотронуться прямо сейчас?",
                opciones: ["Оливковые деревья", "Апельсиновые деревья", "Пальмы"],
                correctas: ["Пальмы"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av3-ru",
                tipo: "texto",
                pregunta: "Сможете сказать, сколько стоит вход на этот аттракцион?",
                correctas: ["Бесплатно"],
                multiple: false
            },
            {
                reto: 12,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
            {
                reto: 13,
                id: "R13-Av3-ru",
                tipo: "opcion",
                pregunta: "Из скольких сооружений состоит комплекс Ciudad de las Artes y de las Ciencias?",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av3-ru",
                tipo: "opcion",
                pregunta: "Из чего делают орчату?",
                opciones: ["Чуфа", "Ячмень", "Рис"],
                correctas: ["Чуфа"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av3-ru",
                tipo: "opcion",
                pregunta: "Что окружает основание моста?",
                opciones: ["Вода", "Трава", "Утки"],
                correctas: ["Вода"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av3-ru",
                tipo: "opcion",
                pregunta: "Помните, какое животное венчает герб Валенсии?",
                opciones: ["Летучая мышь", "Дракон", "Лев"],
                correctas: ["Летучая мышь"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av3-ru",
                tipo: "texto",
                pregunta: "На этом фасаде есть часы. Какое время они показывают?",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av3-ru",
                tipo: "opcion",
                pregunta: "Что держит в руке эта фигура?",
                opciones: ["Арфа", "Щит", "Кувшин", "Меч"],
                correctas: ["Щит"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av3-ru",
                tipo: "texto",
                pregunta: "Из скольких арок состоит портал?",
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av3-ru",
                tipo: "opcion",
                pregunta: "Какую фигуру, вырезанную на раме панно, можно увидеть?",
                opciones: ["Летучая мышь", "Дракон", "Корона"],
                correctas: ["Корона"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av3-ru",
                tipo: "opcion-multiple",
                pregunta: "Что можно увидеть внутри?",
                opciones: ["Алтарь", "Флаг", "Меч"],
                correctas: ["Алтарь", "Флаг"],
                multiple: true
            },
            {
                reto: 22,
                id: "R22-Av3-ru",
                tipo: "texto",
                pregunta: "Над этой дверью находится памятная табличка. В каком году её установили?",
                correctas: ["1952"],
                multiple: false
            },
            {
                reto: 23,
                id: "R23-Av3-ru",
                tipo: "texto",
                pregunta: "В каком году построили этот дом? Подсказка! Посмотрите на верхнюю часть фасада.",
                correctas: ["1906"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av3-ru",
                tipo: "opcion",
                pregunta: "Совсем рядом открылся портал времени! Что сквозь него видно?",
                opciones: ["Арена для корриды", "Римские бани", "Станция метро"],
                correctas: ["Римские бани"],
                multiple: false
            },
            {
                reto: 25,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 26,
                id: "R26-Av3-ru",
                tipo: "opcion",
                pregunta: "В какой руке Нептун держит рог изобилия?",
                opciones: ["В левой", "В правой"],
                correctas: ["В правой"],
                multiple: false
            },
            {
                reto: 27,
                id: "R27-Av3-ru",
                tipo: "texto",
                pregunta: "Сколько фигур окружает фонтан?",
                correctas: ["8"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        uk: [
            // Array de retos Aventura3 UCRANIANO
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av3-uk",
                tipo: "opcion",
                pregunta: "Скільки пригод можна здійснити з València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av3-uk",
                tipo: "opcion",
                pregunta: "Чи зараз гарний момент для початку пригоди?",
                opciones: ["Так", "Ні"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av3-uk",
                tipo: "opcion",
                pregunta: "Ось і перше завдання; воно зовсім просте. Зможете сказати, як називаються ці вежі?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av3-uk",
                tipo: "opcion",
                pregunta: "На вершині веж майорить прапор Валенсії. Його кольори — червоний, жовтий і… який ще?",
                opciones: ["Фіолетовий", "Зелений", "Синій"],
                correctas: ["Синій"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av3-uk",
                tipo: "texto",
                pregunta: "Зможете сказати, як називається ця стара річка?",
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av3-uk",
                tipo: "opcion",
                pregunta: "Зможете сказати, як називається це народне свято Валенсії?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av3-uk",
                tipo: "opcion",
                pregunta: "Природа вирізьбила герб Валенсії. Що можна побачити вгорі?",
                opciones: ["Щит", "Кажан", "Дракон"],
                correctas: ["Кажан"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av3-uk",
                tipo: "texto",
                pregunta: "Зможете вгадати, скільки тут сходинок?",
                correctas: ["16"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av3-uk",
                tipo: "opcion",
                pregunta: "До яких дерев ви можете доторкнутися просто зараз?",
                opciones: ["Оливкові дерева", "Апельсинові дерева", "Пальми"],
                correctas: ["Пальми"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av3-uk",
                tipo: "texto",
                pregunta: "Зможете сказати, скільки коштує вхід на цей атракціон?",
                correctas: ["Безкоштовно"],
                multiple: false
            },
            {
                reto: 12,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
            {
                reto: 13,
                id: "R13-Av3-uk",
                tipo: "opcion",
                pregunta: "Зі скількох споруд складається комплекс Ciudad de las Artes y de las Ciencias?",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av3-uk",
                tipo: "opcion",
                pregunta: "З чого роблять орчату?",
                opciones: ["Чуфа", "Ячмінь", "Рис"],
                correctas: ["Чуфа"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av3-uk",
                tipo: "opcion",
                pregunta: "Що оточує основу мосту?",
                opciones: ["Вода", "Трава", "Качки"],
                correctas: ["Вода"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av3-uk",
                tipo: "opcion",
                pregunta: "Пам'ятаєте, яка тварина вінчає герб Валенсії?",
                opciones: ["Кажан", "Дракон", "Лев"],
                correctas: ["Кажан"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av3-uk",
                tipo: "texto",
                pregunta: "На цьому фасаді є годинник. Котру годину він показує?",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av3-uk",
                tipo: "opcion",
                pregunta: "Що тримає в руці ця постать?",
                opciones: ["Арфа", "Щит", "Глечик", "Меч"],
                correctas: ["Щит"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av3-uk",
                tipo: "texto",
                pregunta: "Зі скількох арок складається портал?",
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av3-uk",
                tipo: "opcion",
                pregunta: "Яку фігуру, вирізьблену на рамі панно, можна побачити?",
                opciones: ["Кажан", "Дракон", "Корона"],
                correctas: ["Корона"],
                multiple: false
            },
            {
                reto: 21,
                id: "R21-Av3-uk",
                tipo: "opcion-multiple",
                pregunta: "Що можна побачити всередині?",
                opciones: ["Вівтар", "Прапор", "Меч"],
                correctas: ["Вівтар", "Прапор"],
                multiple: true
            },
            {
                reto: 22,
                id: "R22-Av3-uk",
                tipo: "texto",
                pregunta: "Над цими дверима розташована пам'ятна табличка. Якого року її встановили?",
                correctas: ["1952"],
                multiple: false
            },
            {
                reto: 23,
                id: "R23-Av3-uk",
                tipo: "texto",
                pregunta: "Якого року збудували цей будинок? Підказка! Погляньте на верхню частину фасаду.",
                correctas: ["1906"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av3-uk",
                tipo: "opcion",
                pregunta: "Зовсім поруч відкрився портал часу! Що крізь нього видно?",
                opciones: ["Арена для кориди", "Римські лазні", "Станція метро"],
                correctas: ["Римські лазні"],
                multiple: false
            },
            {
                reto: 25,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 26,
                id: "R26-Av3-uk",
                tipo: "opcion",
                pregunta: "У якій руці Нептун тримає ріг достатку?",
                opciones: ["У лівій", "У правій"],
                correctas: ["У правій"],
                multiple: false
            },
            {
                reto: 27,
                id: "R27-Av3-uk",
                tipo: "texto",
                pregunta: "Скільки постатей оточує фонтан?",
                correctas: ["8"],
                multiple: false
            },
            {
                reto: 28,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ]
    },
    Aventura4: {
        es: [
            // Array de retos Aventura4 ESPANOL
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av4-es",
                tipo: "opcion",
                pregunta: "¿Cuántas aventuras pueden hacerse con València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av4-es",
                tipo: "opcion",
                pregunta: "¿Es buen momento para comenzar su aventura?",
                opciones: ["Sí", "No"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av4-es",
                tipo: "opcion",
                pregunta: "Aquí va el primero de sus retos, este es facilito. ¿Sabría decirme cómo se llaman estas torres?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
            {
                reto: 5,
                id: "R5-Av4-es",
                tipo: "opcion",
                pregunta: "Encima del dintel de la puerta resalta el escudo de la Orden del Carmen. ¿Qué corona el escudo?",
                opciones: ["Una corona", "Una cruz", "Una estrella"],
                correctas: ["Una corona"],
                multiple: false
            },
            {
                reto: 6,
                id: "R6-Av4-es",
                tipo: "opcion",
                pregunta: "¿Qué porta la Virgen en brazos?",
                opciones: ["Un corazón", "Una paloma", "El Niño Jesús"],
                correctas: ["El Niño Jesús"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av4-es",
                tipo: "opcion-multiple",
                pregunta: "¿Qué porta Santa Teresa en sus manos?",
                opciones: ["Una pluma", "Una espada", "Un libro", "Una jarra"],
                correctas: ["Una pluma", "Un libro"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av4-es",
                tipo: "texto",
                pregunta: "¿Cuánto cuesta la entrada a este museo?",
                correctas: ["Gratis"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av4-es",
                tipo: "opcion",
                pregunta: "¿Cuántos gatos pueden verse representados en el panel?",
                opciones: ["3", "4", "5"],
                correctas: ["4"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av4-es",
                tipo: "texto",
                pregunta: "¿Qué altura marca este panel?",
                correctas: ["1,90 metros"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av4-es",
                tipo: "texto",
                pregunta: "¿Qué año indica el panel superior?",
                correctas: ["2100"],
                multiple: false
            },
            {
                reto: 12,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
            {
                reto: 13,
                id: "R13-Av4-es",
                tipo: "opcion",
                pregunta: "¿Sabría decirme el nombre de este antiguo río?",
                opciones: ["Turia", "Júcar", "Segura", "Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 14,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
            {
                reto: 15,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
            {
                reto: 16,
                id: "R16-Av4-es",
                tipo: "opcion-multiple",
                pregunta: "¿Qué usos pueden tener esos badenes?",
                opciones: ["Parar el agua", "Detener las ruedas de los carros", "Recoger las suciedades del río"],
                correctas: ["Detener las ruedas de los carros", "Recoger las suciedades del río"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-Av4-es",
                tipo: "opcion",
                pregunta: "En la cumbre de las torres ondea la bandera de Valencia. Sus colores son el rojo, el amarillo y… ¿cuál más?",
                opciones: ["Violeta", "Verde", "Azul"],
                correctas: ["Azul"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
            {
                reto: 19,
                id: "R19-Av4-es",
                tipo: "opcion",
                pregunta: "¿A qué está dedicado el museo?",
                opciones: ["Arquitectura", "Historia", "Ciencias Naturales"],
                correctas: ["Ciencias Naturales"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av4-es",
                tipo: "opcion",
                pregunta: "¿Qué figura decora la fuente?",
                opciones: ["Un pato", "Una cigüeña", "Un pez"],
                correctas: ["Una cigüeña"],
                multiple: false
            },
            {
                reto: 21,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        en: [
            // Array de retos Aventura4 INGLES
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av4-en",
                tipo: "opcion",
                pregunta: "How many adventures can be done with València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av4-en",
                tipo: "opcion",
                pregunta: "Is it a good time to start your adventure?",
                opciones: ["Yes", "No"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av4-en",
                tipo: "opcion",
                pregunta: "Here comes your first challenge — and this one is easy. Do you know what these towers are called?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
            {
                reto: 5,
                id: "R5-Av4-en",
                tipo: "opcion",
                pregunta: "Above the lintel of the door, the coat of arms of the Carmelite Order stands out. What crowns the coat of arms?",
                opciones: ["A crown", "A cross", "A star"],
                correctas: ["A crown"],
                multiple: false
            },
            {
                reto: 6,
                id: "R6-Av4-en",
                tipo: "opcion",
                pregunta: "What does the Virgin hold in her arms?",
                opciones: ["A heart", "A dove", "The infant Jesus"],
                correctas: ["The infant Jesus"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av4-en",
                tipo: "opcion-multiple",
                pregunta: "What does Saint Teresa hold in her hands?",
                opciones: ["A quill", "A sword", "A book", "A jug"],
                correctas: ["A quill", "A book"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av4-en",
                tipo: "texto",
                pregunta: "How much does admission to this museum cost?",
                correctas: ["Free"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av4-en",
                tipo: "opcion",
                pregunta: "How many cats can be seen represented on the panel?",
                opciones: ["3", "4", "5"],
                correctas: ["4"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av4-en",
                tipo: "texto",
                pregunta: "What height does this panel show?",
                correctas: ["1.90 metres"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av4-en",
                tipo: "texto",
                pregunta: "What year does the upper panel indicate?",
                correctas: ["2100"],
                multiple: false
            },
            {
                reto: 12,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
            {
                reto: 13,
                id: "R13-Av4-en",
                tipo: "opcion",
                pregunta: "Can you tell me the name of this former river?",
                opciones: ["Turia", "Júcar", "Segura", "Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 14,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
            {
                reto: 15,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
            {
                reto: 16,
                id: "R16-Av4-en",
                tipo: "opcion-multiple",
                pregunta: "What uses might those ridges have had?",
                opciones: ["To stop the water", "To halt the wheels of carts", "To collect the river debris"],
                correctas: ["To halt the wheels of carts", "To collect the river debris"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-Av4-en",
                tipo: "opcion",
                pregunta: "At the top of the towers flies the flag of Valencia. Its colours are red, yellow and… what else?",
                opciones: ["Violet", "Green", "Blue"],
                correctas: ["Blue"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
            {
                reto: 19,
                id: "R19-Av4-en",
                tipo: "opcion",
                pregunta: "What is the museum dedicated to?",
                opciones: ["Architecture", "History", "Natural Sciences"],
                correctas: ["Natural Sciences"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av4-en",
                tipo: "opcion",
                pregunta: "What figure decorates the fountain?",
                opciones: ["A duck", "A stork", "A fish"],
                correctas: ["A stork"],
                multiple: false
            },
            {
                reto: 21,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        fr: [
            // Array de retos Aventura4 FRANCES
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av4-fr",
                tipo: "opcion",
                pregunta: "Combien d'aventures peut-on faire avec València be Guides ?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av4-fr",
                tipo: "opcion",
                pregunta: "Est-ce le bon moment pour commencer votre aventure ?",
                opciones: ["Oui", "Non"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av4-fr",
                tipo: "opcion",
                pregunta: "Voici le premier de vos défis ; celui-ci est tout facile. Sauriez-vous me dire comment s'appellent ces tours ?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
            {
                reto: 5,
                id: "R5-Av4-fr",
                tipo: "opcion",
                pregunta: "Au-dessus du linteau de la porte ressort l'écusson de l'Ordre du Carmel. Qu'est-ce qui couronne l'écusson ?",
                opciones: ["Une couronne", "Une croix", "Une étoile"],
                correctas: ["Une couronne"],
                multiple: false
            },
            {
                reto: 6,
                id: "R6-Av4-fr",
                tipo: "opcion",
                pregunta: "Que porte la Vierge dans ses bras ?",
                opciones: ["Un cœur", "Une colombe", "L'Enfant Jésus"],
                correctas: ["L'Enfant Jésus"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av4-fr",
                tipo: "opcion-multiple",
                pregunta: "Que porte sainte Thérèse dans ses mains ?",
                opciones: ["Une plume", "Une épée", "Un livre", "Une cruche"],
                correctas: ["Une plume", "Un livre"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av4-fr",
                tipo: "texto",
                pregunta: "Combien coûte l'entrée à ce musée ?",
                correctas: ["Gratuit"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av4-fr",
                tipo: "opcion",
                pregunta: "Combien de chats peut-on voir représentés sur le panneau ?",
                opciones: ["3", "4", "5"],
                correctas: ["4"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av4-fr",
                tipo: "texto",
                pregunta: "Quelle hauteur indique ce panneau ?",
                correctas: ["1,90 mètre"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av4-fr",
                tipo: "texto",
                pregunta: "Quelle année indique le panneau supérieur ?",
                correctas: ["2100"],
                multiple: false
            },
            {
                reto: 12,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
            {
                reto: 13,
                id: "R13-Av4-fr",
                tipo: "opcion",
                pregunta: "Sauriez-vous me dire le nom de cet ancien fleuve ?",
                opciones: ["Turia", "Júcar", "Segura", "Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 14,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
            {
                reto: 15,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
            {
                reto: 16,
                id: "R16-Av4-fr",
                tipo: "opcion-multiple",
                pregunta: "À quoi peuvent servir ces ralentisseurs ?",
                opciones: ["Retenir l'eau", "Bloquer les roues des chariots", "Recueillir les saletés du fleuve"],
                correctas: ["Bloquer les roues des chariots", "Recueillir les saletés du fleuve"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-Av4-fr",
                tipo: "opcion",
                pregunta: "Au sommet des tours flotte le drapeau de Valence. Ses couleurs sont le rouge, le jaune et… quelle autre ?",
                opciones: ["Violet", "Vert", "Bleu"],
                correctas: ["Bleu"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
            {
                reto: 19,
                id: "R19-Av4-fr",
                tipo: "opcion",
                pregunta: "À quoi est dédié le musée ?",
                opciones: ["Architecture", "Histoire", "Sciences naturelles"],
                correctas: ["Sciences naturelles"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av4-fr",
                tipo: "opcion",
                pregunta: "Quelle figure décore la fontaine ?",
                opciones: ["Un canard", "Une cigogne", "Un poisson"],
                correctas: ["Une cigogne"],
                multiple: false
            },
            {
                reto: 21,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        it: [
            // Array de retos Aventura4 ITALIANO
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av4-it",
                tipo: "opcion",
                pregunta: "Quante avventure si possono fare con València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av4-it",
                tipo: "opcion",
                pregunta: "È un buon momento per iniziare la sua avventura?",
                opciones: ["Sì", "No"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av4-it",
                tipo: "opcion",
                pregunta: "Ecco la prima delle sue sfide: questa è facilissima. Saprebbe dirmi come si chiamano queste torri?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
            {
                reto: 5,
                id: "R5-Av4-it",
                tipo: "opcion",
                pregunta: "Sopra l'architrave della porta spicca lo stemma dell'Ordine del Carmelo. Cosa corona lo stemma?",
                opciones: ["Una corona", "Una croce", "Una stella"],
                correctas: ["Una corona"],
                multiple: false
            },
            {
                reto: 6,
                id: "R6-Av4-it",
                tipo: "opcion",
                pregunta: "Cosa porta la Vergine in braccio?",
                opciones: ["Un cuore", "Una colomba", "Il Bambino Gesù"],
                correctas: ["Il Bambino Gesù"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av4-it",
                tipo: "opcion-multiple",
                pregunta: "Cosa porta Santa Teresa nelle mani?",
                opciones: ["Una penna", "Una spada", "Un libro", "Una brocca"],
                correctas: ["Una penna", "Un libro"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av4-it",
                tipo: "texto",
                pregunta: "Quanto costa il biglietto di questo museo?",
                correctas: ["Gratis"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av4-it",
                tipo: "opcion",
                pregunta: "Quanti gatti si possono vedere rappresentati nel pannello?",
                opciones: ["3", "4", "5"],
                correctas: ["4"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av4-it",
                tipo: "texto",
                pregunta: "Quale altezza indica questo pannello?",
                correctas: ["1,90 metri"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av4-it",
                tipo: "texto",
                pregunta: "Quale anno indica il pannello superiore?",
                correctas: ["2100"],
                multiple: false
            },
            {
                reto: 12,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
            {
                reto: 13,
                id: "R13-Av4-it",
                tipo: "opcion",
                pregunta: "Saprebbe dirmi il nome di questo antico fiume?",
                opciones: ["Turia", "Júcar", "Segura", "Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 14,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
            {
                reto: 15,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
            {
                reto: 16,
                id: "R16-Av4-it",
                tipo: "opcion-multiple",
                pregunta: "Quali usi possono avere quei dossi?",
                opciones: ["Fermare l'acqua", "Bloccare le ruote dei carri", "Raccogliere i detriti del fiume"],
                correctas: ["Bloccare le ruote dei carri", "Raccogliere i detriti del fiume"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-Av4-it",
                tipo: "opcion",
                pregunta: "In cima alle torri sventola la bandiera di Valencia. I suoi colori sono il rosso, il giallo e… quale altro?",
                opciones: ["Viola", "Verde", "Blu"],
                correctas: ["Blu"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
            {
                reto: 19,
                id: "R19-Av4-it",
                tipo: "opcion",
                pregunta: "A cosa è dedicato il museo?",
                opciones: ["Architettura", "Storia", "Scienze Naturali"],
                correctas: ["Scienze Naturali"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av4-it",
                tipo: "opcion",
                pregunta: "Quale figura decora la fontana?",
                opciones: ["Un'anatra", "Una cicogna", "Un pesce"],
                correctas: ["Una cicogna"],
                multiple: false
            },
            {
                reto: 21,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        nl: [
            // Array de retos Aventura4 HOLANDES
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av4-nl",
                tipo: "opcion",
                pregunta: "Hoeveel avonturen kunt u beleven met València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av4-nl",
                tipo: "opcion",
                pregunta: "Is het een goed moment om uw avontuur te beginnen?",
                opciones: ["Ja", "Nee"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av4-nl",
                tipo: "opcion",
                pregunta: "Hier komt de eerste van uw uitdagingen; deze is heel gemakkelijk. Kunt u mij zeggen hoe deze torens heten?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
            {
                reto: 5,
                id: "R5-Av4-nl",
                tipo: "opcion",
                pregunta: "Boven de bovendorpel van de deur springt het wapenschild van de karmelietenorde in het oog. Wat bekroont het wapenschild?",
                opciones: ["Een kroon", "Een kruis", "Een ster"],
                correctas: ["Een kroon"],
                multiple: false
            },
            {
                reto: 6,
                id: "R6-Av4-nl",
                tipo: "opcion",
                pregunta: "Wat draagt de Maagd in haar armen?",
                opciones: ["Een hart", "Een duif", "Het kindje Jezus"],
                correctas: ["Het kindje Jezus"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av4-nl",
                tipo: "opcion-multiple",
                pregunta: "Wat houdt de heilige Teresa in haar handen?",
                opciones: ["Een veer", "Een zwaard", "Een boek", "Een kruik"],
                correctas: ["Een veer", "Een boek"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av4-nl",
                tipo: "texto",
                pregunta: "Hoeveel kost de toegang tot dit museum?",
                correctas: ["Gratis"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av4-nl",
                tipo: "opcion",
                pregunta: "Hoeveel katten zijn er afgebeeld op het paneel?",
                opciones: ["3", "4", "5"],
                correctas: ["4"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av4-nl",
                tipo: "texto",
                pregunta: "Welke hoogte geeft dit paneel aan?",
                correctas: ["1,90 meter"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av4-nl",
                tipo: "texto",
                pregunta: "Welk jaar geeft het bovenste paneel aan?",
                correctas: ["2100"],
                multiple: false
            },
            {
                reto: 12,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
            {
                reto: 13,
                id: "R13-Av4-nl",
                tipo: "opcion",
                pregunta: "Kunt u mij de naam van deze oude rivier vertellen?",
                opciones: ["Turia", "Júcar", "Segura", "Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 14,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
            {
                reto: 15,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
            {
                reto: 16,
                id: "R16-Av4-nl",
                tipo: "opcion-multiple",
                pregunta: "Waarvoor zouden die drempels kunnen dienen?",
                opciones: ["Het water tegenhouden", "De wielen van de karren tegenhouden", "Het vuil van de rivier opvangen"],
                correctas: ["De wielen van de karren tegenhouden", "Het vuil van de rivier opvangen"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-Av4-nl",
                tipo: "opcion",
                pregunta: "Op de top van de torens wappert de vlag van Valencia. Haar kleuren zijn rood, geel en… welke nog meer?",
                opciones: ["Violet", "Groen", "Blauw"],
                correctas: ["Blauw"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
            {
                reto: 19,
                id: "R19-Av4-nl",
                tipo: "opcion",
                pregunta: "Waaraan is het museum gewijd?",
                opciones: ["Architectuur", "Geschiedenis", "Natuurwetenschappen"],
                correctas: ["Natuurwetenschappen"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av4-nl",
                tipo: "opcion",
                pregunta: "Welke figuur siert de fontein?",
                opciones: ["Een eend", "Een ooievaar", "Een vis"],
                correctas: ["Een ooievaar"],
                multiple: false
            },
            {
                reto: 21,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        ja: [
            // Array de retos Aventura4 JAPONES
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av4-ja",
                tipo: "opcion",
                pregunta: "València be Guides ではいくつのアドベンチャーが体験できますか？",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av4-ja",
                tipo: "opcion",
                pregunta: "今は冒険を始めるのに良いタイミングですか？",
                opciones: ["はい", "いいえ"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av4-ja",
                tipo: "opcion",
                pregunta: "それでは、最初のチャレンジです。これは簡単ですよ。この塔の名前をお答えいただけますか？",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
            {
                reto: 5,
                id: "R5-Av4-ja",
                tipo: "opcion",
                pregunta: "扉の楣の上で、カルメル会の紋章が目を引きます。紋章の頂には何がありますか？",
                opciones: ["王冠", "十字架", "星"],
                correctas: ["王冠"],
                multiple: false
            },
            {
                reto: 6,
                id: "R6-Av4-ja",
                tipo: "opcion",
                pregunta: "聖母は腕に何を抱いていますか？",
                opciones: ["心臓", "鳩", "幼子イエス"],
                correctas: ["幼子イエス"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av4-ja",
                tipo: "opcion-multiple",
                pregunta: "聖テレサは両手に何を持っていますか？",
                opciones: ["羽根ペン", "剣", "本", "水差し"],
                correctas: ["羽根ペン", "本"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av4-ja",
                tipo: "texto",
                pregunta: "この美術館の入場料はいくらですか？",
                correctas: ["無料"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av4-ja",
                tipo: "opcion",
                pregunta: "陶板には、猫が何匹描かれていますか？",
                opciones: ["3", "4", "5"],
                correctas: ["4"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av4-ja",
                tipo: "texto",
                pregunta: "この陶板が示す高さはどれくらいですか？",
                correctas: ["1.90メートル"],
                multiple: false
            },
            {
                reto: 11,
                id: "R11-Av4-ja",
                tipo: "texto",
                pregunta: "上の陶板は何年を示していますか？",
                correctas: ["2100"],
                multiple: false
            },
            {
                reto: 12,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
            {
                reto: 13,
                id: "R13-Av4-ja",
                tipo: "opcion",
                pregunta: "この昔の川の名前をお答えいただけますか？",
                opciones: ["Turia", "Júcar", "Segura", "Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 14,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
            {
                reto: 15,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
            {
                reto: 16,
                id: "R16-Av4-ja",
                tipo: "opcion-multiple",
                pregunta: "この段差は、何に使われていたのでしょうか？",
                opciones: ["水を止める", "荷車の車輪を止める", "川のごみを集める"],
                correctas: ["荷車の車輪を止める", "川のごみを集める"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-Av4-ja",
                tipo: "opcion",
                pregunta: "塔の頂にはバレンシアの旗がひるがえっています。その色は、赤と黄色、そして……何色でしょう？",
                opciones: ["紫", "緑", "青"],
                correctas: ["青"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
            {
                reto: 19,
                id: "R19-Av4-ja",
                tipo: "opcion",
                pregunta: "この博物館は、何をテーマにしていますか？",
                opciones: ["建築", "歴史", "自然科学"],
                correctas: ["自然科学"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av4-ja",
                tipo: "opcion",
                pregunta: "噴水を飾るのは、何の像ですか？",
                opciones: ["カモ", "コウノトリ", "魚"],
                correctas: ["コウノトリ"],
                multiple: false
            },
            {
                reto: 21,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        de: [
            // Array de retos Aventura4 DE
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av4-de",
                tipo: "opcion",
                pregunta: "Wie viele Abenteuer können mit València be Guides unternommen werden?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av4-de",
                tipo: "opcion",
                pregunta: "Ist es ein guter Zeitpunkt, Ihr Abenteuer zu beginnen?",
                opciones: ["Ja", "Nein"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av4-de",
                tipo: "opcion",
                pregunta: "Hier kommt die erste Ihrer Aufgaben; diese ist ganz einfach. Könnten Sie mir sagen, wie diese Torres heißen?",
                opciones: ["Torres de Quart","Torres de Serranos","Torre del Miguelete","Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
            {
                reto: 5,
                id: "R5-Av4-de",
                tipo: "opcion",
                pregunta: "Über dem Türsturz sticht das Wappen des Karmeliterordens hervor. Was krönt das Wappen?",
                opciones: ["Eine Krone","Ein Kreuz","Ein Stern"],
                correctas: ["Eine Krone"],
                multiple: false
            },
            {
                reto: 6,
                id: "R6-Av4-de",
                tipo: "opcion",
                pregunta: "Was trägt die Jungfrau auf dem Arm?",
                opciones: ["Ein Herz","Eine Taube","Das Jesuskind"],
                correctas: ["Das Jesuskind"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av4-de",
                tipo: "opcion-multiple",
                pregunta: "Was trägt die heilige Teresa in ihren Händen?",
                opciones: ["Eine Feder","Ein Schwert","Ein Buch","Ein Krug"],
                correctas: ["Eine Feder","Ein Buch"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av4-de",
                tipo: "texto",
                pregunta: "Wie viel kostet der Eintritt in dieses Museum?",
                correctas: ["Gratis"]
            },
            {
                reto: 9,
                id: "R9-Av4-de",
                tipo: "opcion",
                pregunta: "Wie viele Katzen sind auf der Tafel dargestellt?",
                opciones: ["3","4","5"],
                correctas: ["4"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av4-de",
                tipo: "texto",
                pregunta: "Welche Höhe zeigt diese Tafel an?",
                correctas: ["1,90 Meter"]
            },
            {
                reto: 11,
                id: "R11-Av4-de",
                tipo: "texto",
                pregunta: "Welches Jahr zeigt die obere Tafel an?",
                correctas: ["2100"]
            },
            {
                reto: 12,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
            {
                reto: 13,
                id: "R13-Av4-de",
                tipo: "opcion",
                pregunta: "Könnten Sie mir den Namen dieses alten Flusses nennen?",
                opciones: ["Turia","Júcar","Segura","Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 14,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
            {
                reto: 15,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
            {
                reto: 16,
                id: "R16-Av4-de",
                tipo: "opcion-multiple",
                pregunta: "Welche Funktionen können diese Schwellen haben?",
                opciones: ["Das Wasser aufhalten","Die Räder der Karren stoppen","Den Schmutz des Flusses auffangen"],
                correctas: ["Die Räder der Karren stoppen","Den Schmutz des Flusses auffangen"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-Av4-de",
                tipo: "opcion",
                pregunta: "Auf der Spitze der Türme weht die Fahne Valencias. Ihre Farben sind Rot, Gelb und… welche noch?",
                opciones: ["Violett","Grün","Blau"],
                correctas: ["Blau"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
            {
                reto: 19,
                id: "R19-Av4-de",
                tipo: "opcion",
                pregunta: "Welchem Thema ist das Museum gewidmet?",
                opciones: ["Architektur","Geschichte","Naturwissenschaften"],
                correctas: ["Naturwissenschaften"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av4-de",
                tipo: "opcion",
                pregunta: "Welche Figur schmückt den Brunnen?",
                opciones: ["Eine Ente","Ein Storch","Ein Fisch"],
                correctas: ["Ein Storch"],
                multiple: false
            },
            {
                reto: 21,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        zh: [
            // Array de retos Aventura4 ZH
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av4-zh",
                tipo: "opcion",
                pregunta: "使用València be Guides可以进行多少次冒险？",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av4-zh",
                tipo: "opcion",
                pregunta: "现在是开始冒险的好时机吗？",
                opciones: ["是", "否"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av4-zh",
                tipo: "opcion",
                pregunta: "这是您的第一个挑战，很简单。您能告诉我这座城楼叫什么名字吗？",
                opciones: ["Torres de Quart","Torres de Serranos","Torre del Miguelete","Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
            {
                reto: 5,
                id: "R5-Av4-zh",
                tipo: "opcion",
                pregunta: "大门门楣上方，加尔默罗会的会徽十分醒目。会徽顶上是什么？",
                opciones: ["一顶王冠", "一个十字架", "一颗星"],
                correctas: ["一顶王冠"],
                multiple: false
            },
            {
                reto: 6,
                id: "R6-Av4-zh",
                tipo: "opcion",
                pregunta: "圣母怀中抱着什么？",
                opciones: ["一颗心", "一只鸽子", "圣婴耶稣"],
                correctas: ["圣婴耶稣"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av4-zh",
                tipo: "opcion-multiple",
                pregunta: "圣特蕾莎手中拿着什么？",
                opciones: ["一支羽毛笔", "一把剑", "一本书", "一只水罐"],
                correctas: ["一支羽毛笔","一本书"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av4-zh",
                tipo: "texto",
                pregunta: "这座博物馆的门票多少钱？",
                correctas: ["免费"]
            },
            {
                reto: 9,
                id: "R9-Av4-zh",
                tipo: "opcion",
                pregunta: "牌子上画着几只猫？",
                opciones: ["3","4","5"],
                correctas: ["4"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av4-zh",
                tipo: "texto",
                pregunta: "这块牌子标示的高度是多少？",
                correctas: ["1.90米"]
            },
            {
                reto: 11,
                id: "R11-Av4-zh",
                tipo: "texto",
                pregunta: "上面这块牌子标的是哪一年？",
                correctas: ["2100"]
            },
            {
                reto: 12,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
            {
                reto: 13,
                id: "R13-Av4-zh",
                tipo: "opcion",
                pregunta: "您能说出这条古老河流的名字吗？",
                opciones: ["Turia","Júcar","Segura","Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 14,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
            {
                reto: 15,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
            {
                reto: 16,
                id: "R16-Av4-zh",
                tipo: "opcion-multiple",
                pregunta: "这些横棱有什么用处？",
                opciones: ["挡水", "卡住车轮", "收集河里的污物"],
                correctas: ["卡住车轮", "收集河里的污物"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-Av4-zh",
                tipo: "opcion",
                pregunta: "城楼顶端飘扬着巴伦西亚的旗帜。它的颜色有红色、黄色，还有……什么颜色？",
                opciones: ["紫色","绿色","蓝色"],
                correctas: ["蓝色"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
            {
                reto: 19,
                id: "R19-Av4-zh",
                tipo: "opcion",
                pregunta: "这座博物馆以什么为主题？",
                opciones: ["建筑","历史","自然科学"],
                correctas: ["自然科学"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av4-zh",
                tipo: "opcion",
                pregunta: "装饰喷泉的是什么形象？",
                opciones: ["一只鸭子", "一只鹳", "一条鱼"],
                correctas: ["一只鹳"],
                multiple: false
            },
            {
                reto: 21,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        pl: [
            // Array de retos Aventura4 PL
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av4-pl",
                tipo: "opcion",
                pregunta: "Ile przygód można przeżyć z València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av4-pl",
                tipo: "opcion",
                pregunta: "Czy to dobry moment, aby rozpocząć przygodę?",
                opciones: ["Tak", "Nie"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av4-pl",
                tipo: "opcion",
                pregunta: "Oto pierwsze z wyzwań; to jest łatwiutkie. Czy potrafią Państwo powiedzieć, jak nazywają się te wieże?",
                opciones: ["Torres de Quart","Torres de Serranos","Torre del Miguelete","Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
            {
                reto: 5,
                id: "R5-Av4-pl",
                tipo: "opcion",
                pregunta: "Nad nadprożem drzwi wyróżnia się herb zakonu karmelitów. Co wieńczy herb?",
                opciones: ["Korona","Krzyż","Gwiazda"],
                correctas: ["Korona"],
                multiple: false
            },
            {
                reto: 6,
                id: "R6-Av4-pl",
                tipo: "opcion",
                pregunta: "Co trzyma Matka Boska w ramionach?",
                opciones: ["Serce","Gołąb","Dzieciątko Jezus"],
                correctas: ["Dzieciątko Jezus"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av4-pl",
                tipo: "opcion-multiple",
                pregunta: "Co trzyma święta Teresa w rękach?",
                opciones: ["Pióro", "Miecz", "Książka", "Dzban"],
                correctas: ["Pióro","Książka"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av4-pl",
                tipo: "texto",
                pregunta: "Ile kosztuje wstęp do tego muzeum?",
                correctas: ["Bezpłatnie"]
            },
            {
                reto: 9,
                id: "R9-Av4-pl",
                tipo: "opcion",
                pregunta: "Ile kotów widać na panelu?",
                opciones: ["3","4","5"],
                correctas: ["4"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av4-pl",
                tipo: "texto",
                pregunta: "Jaką wysokość wskazuje ten panel?",
                correctas: ["1,90 metra"]
            },
            {
                reto: 11,
                id: "R11-Av4-pl",
                tipo: "texto",
                pregunta: "Jaki rok wskazuje górny panel?",
                correctas: ["2100"]
            },
            {
                reto: 12,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
            {
                reto: 13,
                id: "R13-Av4-pl",
                tipo: "opcion",
                pregunta: "Jak nazywa się ta dawna rzeka?",
                opciones: ["Turia","Júcar","Segura","Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 14,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
            {
                reto: 15,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
            {
                reto: 16,
                id: "R16-Av4-pl",
                tipo: "opcion-multiple",
                pregunta: "Jakie funkcje mogą pełnić te progi?",
                opciones: ["Zatrzymywanie wody","Zatrzymywanie kół wozów","Zbieranie nieczystości z rzeki"],
                correctas: ["Zatrzymywanie kół wozów","Zbieranie nieczystości z rzeki"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-Av4-pl",
                tipo: "opcion",
                pregunta: "Na szczycie wież powiewa flaga Walencji. Jej kolory to czerwony, żółty i… jaki jeszcze?",
                opciones: ["Fioletowy","Zielony","Niebieski"],
                correctas: ["Niebieski"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
            {
                reto: 19,
                id: "R19-Av4-pl",
                tipo: "opcion",
                pregunta: "Czemu poświęcone jest muzeum?",
                opciones: ["Architektura","Historia","Nauki przyrodnicze"],
                correctas: ["Nauki przyrodnicze"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av4-pl",
                tipo: "opcion",
                pregunta: "Jaka figura zdobi fontannę?",
                opciones: ["Kaczka","Bocian","Ryba"],
                correctas: ["Bocian"],
                multiple: false
            },
            {
                reto: 21,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        pt: [
            // Array de retos Aventura4 PT
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av4-pt",
                tipo: "opcion",
                pregunta: "Quantas aventuras podem ser feitas com València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av4-pt",
                tipo: "opcion",
                pregunta: "É um bom momento para começar a sua aventura?",
                opciones: ["Sim", "Não"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av4-pt",
                tipo: "opcion",
                pregunta: "Aqui vai o primeiro dos seus desafios; este é muito fácil. Saberia dizer-me como se chamam estas torres?",
                opciones: ["Torres de Quart","Torres de Serranos","Torre del Miguelete","Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
            {
                reto: 5,
                id: "R5-Av4-pt",
                tipo: "opcion",
                pregunta: "Por cima do lintel da porta sobressai o escudo da Ordem do Carmo. O que coroa o escudo?",
                opciones: ["Uma coroa", "Uma cruz", "Uma estrela"],
                correctas: ["Uma coroa"],
                multiple: false
            },
            {
                reto: 6,
                id: "R6-Av4-pt",
                tipo: "opcion",
                pregunta: "O que tem a Virgem nos braços?",
                opciones: ["Um coração", "Uma pomba", "O Menino Jesus"],
                correctas: ["O Menino Jesus"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av4-pt",
                tipo: "opcion-multiple",
                pregunta: "O que tem Santa Teresa nas mãos?",
                opciones: ["Uma pena", "Uma espada", "Um livro", "Um jarro"],
                correctas: ["Uma pena","Um livro"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av4-pt",
                tipo: "texto",
                pregunta: "Quanto custa a entrada neste museu?",
                correctas: ["Grátis"]
            },
            {
                reto: 9,
                id: "R9-Av4-pt",
                tipo: "opcion",
                pregunta: "Quantos gatos podem ver-se representados no painel?",
                opciones: ["3","4","5"],
                correctas: ["4"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av4-pt",
                tipo: "texto",
                pregunta: "Que altura marca este painel?",
                correctas: ["1,90 metros"]
            },
            {
                reto: 11,
                id: "R11-Av4-pt",
                tipo: "texto",
                pregunta: "Que ano indica o painel superior?",
                correctas: ["2100"]
            },
            {
                reto: 12,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
            {
                reto: 13,
                id: "R13-Av4-pt",
                tipo: "opcion",
                pregunta: "Saberia dizer-me o nome deste antigo rio?",
                opciones: ["Turia","Júcar","Segura","Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 14,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
            {
                reto: 15,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
            {
                reto: 16,
                id: "R16-Av4-pt",
                tipo: "opcion-multiple",
                pregunta: "Que usos podem ter essas lombas?",
                opciones: ["Parar a água", "Travar as rodas dos carros", "Recolher as sujidades do rio"],
                correctas: ["Travar as rodas dos carros", "Recolher as sujidades do rio"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-Av4-pt",
                tipo: "opcion",
                pregunta: "No cimo das torres ondeia a bandeira de Valência. As suas cores são o vermelho, o amarelo e… qual mais?",
                opciones: ["Violeta","Verde","Azul"],
                correctas: ["Azul"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
            {
                reto: 19,
                id: "R19-Av4-pt",
                tipo: "opcion",
                pregunta: "A que está dedicado o museu?",
                opciones: ["Arquitetura","História","Ciências Naturais"],
                correctas: ["Ciências Naturais"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av4-pt",
                tipo: "opcion",
                pregunta: "Que figura decora a fonte?",
                opciones: ["Um pato","Uma cegonha","Um peixe"],
                correctas: ["Uma cegonha"],
                multiple: false
            },
            {
                reto: 21,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        ru: [
            // Array de retos Aventura4 RU
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av4-ru",
                tipo: "opcion",
                pregunta: "Сколько приключений можно совершить с València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av4-ru",
                tipo: "opcion",
                pregunta: "Сейчас хорошее время для начала приключения?",
                opciones: ["Да", "Нет"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av4-ru",
                tipo: "opcion",
                pregunta: "Вот и первое задание; оно совсем простое. Сможете сказать, как называются эти башни?",
                opciones: ["Torres de Quart","Torres de Serranos","Torre del Miguelete","Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
            {
                reto: 5,
                id: "R5-Av4-ru",
                tipo: "opcion",
                pregunta: "Над перемычкой двери выделяется герб ордена кармелитов. Что венчает герб?",
                opciones: ["Корона","Крест","Звезда"],
                correctas: ["Корона"],
                multiple: false
            },
            {
                reto: 6,
                id: "R6-Av4-ru",
                tipo: "opcion",
                pregunta: "Что держит Богоматерь в руках?",
                opciones: ["Сердце","Голубь","Младенец Иисус"],
                correctas: ["Младенец Иисус"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av4-ru",
                tipo: "opcion-multiple",
                pregunta: "Что держит в руках святая Тереза?",
                opciones: ["Перо","Меч","Книга","Кувшин"],
                correctas: ["Перо","Книга"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av4-ru",
                tipo: "texto",
                pregunta: "Сколько стоит вход в этот музей?",
                correctas: ["Бесплатно"]
            },
            {
                reto: 9,
                id: "R9-Av4-ru",
                tipo: "opcion",
                pregunta: "Сколько кошек изображено на этой табличке?",
                opciones: ["3","4","5"],
                correctas: ["4"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av4-ru",
                tipo: "texto",
                pregunta: "Какую высоту отмечает это панно?",
                correctas: ["1,90 метра"]
            },
            {
                reto: 11,
                id: "R11-Av4-ru",
                tipo: "texto",
                pregunta: "Какой год указан на верхнем панно?",
                correctas: ["2100"]
            },
            {
                reto: 12,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
            {
                reto: 13,
                id: "R13-Av4-ru",
                tipo: "opcion",
                pregunta: "Сможете сказать, как называется эта старая река?",
                opciones: ["Turia","Júcar","Segura","Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 14,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
            {
                reto: 15,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
            {
                reto: 16,
                id: "R16-Av4-ru",
                tipo: "opcion-multiple",
                pregunta: "Для чего могли служить эти бортики?",
                opciones: ["Останавливать воду", "Удерживать колёса повозок", "Собирать грязь из реки"],
                correctas: ["Удерживать колёса повозок", "Собирать грязь из реки"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-Av4-ru",
                tipo: "opcion",
                pregunta: "На вершине башен развевается флаг Валенсии. Его цвета — красный, жёлтый и… какой ещё?",
                opciones: ["Фиолетовый", "Зелёный", "Синий"],
                correctas: ["Синий"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
            {
                reto: 19,
                id: "R19-Av4-ru",
                tipo: "opcion",
                pregunta: "Чему посвящён музей?",
                opciones: ["Архитектура","История","Естественные науки"],
                correctas: ["Естественные науки"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av4-ru",
                tipo: "opcion",
                pregunta: "Какая фигура украшает фонтан?",
                opciones: ["Утка","Аист","Рыба"],
                correctas: ["Аист"],
                multiple: false
            },
            {
                reto: 21,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        uk: [
            // Array de retos Aventura4 UK
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av4-uk",
                tipo: "opcion",
                pregunta: "Скільки пригод можна здійснити з València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av4-uk",
                tipo: "opcion",
                pregunta: "Чи зараз гарний момент для початку пригоди?",
                opciones: ["Так", "Ні"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av4-uk",
                tipo: "opcion",
                pregunta: "Ось і перше завдання; воно зовсім просте. Зможете сказати, як називаються ці вежі?",
                opciones: ["Torres de Quart","Torres de Serranos","Torre del Miguelete","Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
            {
                reto: 5,
                id: "R5-Av4-uk",
                tipo: "opcion",
                pregunta: "Над перемичкою дверей вирізняється герб ордену кармелітів. Що вінчає герб?",
                opciones: ["Корона","Хрест","Зірка"],
                correctas: ["Корона"],
                multiple: false
            },
            {
                reto: 6,
                id: "R6-Av4-uk",
                tipo: "opcion",
                pregunta: "Що тримає Богородиця на руках?",
                opciones: ["Серце","Голуб","Немовля Ісус"],
                correctas: ["Немовля Ісус"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av4-uk",
                tipo: "opcion-multiple",
                pregunta: "Що тримає в руках свята Тереза?",
                opciones: ["Перо","Меч","Книга","Глечик"],
                correctas: ["Перо","Книга"],
                multiple: true
            },
            {
                reto: 8,
                id: "R8-Av4-uk",
                tipo: "texto",
                pregunta: "Скільки коштує вхід до цього музею?",
                correctas: ["Безкоштовно"]
            },
            {
                reto: 9,
                id: "R9-Av4-uk",
                tipo: "opcion",
                pregunta: "Скільки котів зображено на цій табличці?",
                opciones: ["3","4","5"],
                correctas: ["4"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av4-uk",
                tipo: "texto",
                pregunta: "Яку висоту позначає це панно?",
                correctas: ["1,90 метра"]
            },
            {
                reto: 11,
                id: "R11-Av4-uk",
                tipo: "texto",
                pregunta: "Який рік зазначено на верхньому панно?",
                correctas: ["2100"]
            },
            {
                reto: 12,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
            {
                reto: 13,
                id: "R13-Av4-uk",
                tipo: "opcion",
                pregunta: "Зможете сказати, як називається ця стара річка?",
                opciones: ["Turia","Júcar","Segura","Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 14,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
            {
                reto: 15,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
            {
                reto: 16,
                id: "R16-Av4-uk",
                tipo: "opcion-multiple",
                pregunta: "Для чого могли слугувати ці бортики?",
                opciones: ["Зупиняти воду", "Утримувати колеса возів", "Збирати бруд із річки"],
                correctas: ["Утримувати колеса возів", "Збирати бруд із річки"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-Av4-uk",
                tipo: "opcion",
                pregunta: "На вершині веж майорить прапор Валенсії. Його кольори — червоний, жовтий і… який ще?",
                opciones: ["Фіолетовий", "Зелений", "Синій"],
                correctas: ["Синій"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
            {
                reto: 19,
                id: "R19-Av4-uk",
                tipo: "opcion",
                pregunta: "Чому присвячено музей?",
                opciones: ["Архітектура","Історія","Природничі науки"],
                correctas: ["Природничі науки"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av4-uk",
                tipo: "opcion",
                pregunta: "Яка фігура прикрашає фонтан?",
                opciones: ["Качка","Лелека","Риба"],
                correctas: ["Лелека"],
                multiple: false
            },
            {
                reto: 21,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ]
    },
    Aventura5: {
        es: [
            // Array de retos Aventura5 ESPAÑOL
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av5-es",
                tipo: "opcion",
                pregunta: "¿Cuántas aventuras pueden hacerse con València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av5-es",
                tipo: "opcion",
                pregunta: "¿Es buen momento para comenzar su aventura?",
                opciones: ["Sí", "No"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av5-es",
                tipo: "opcion",
                pregunta: "Aquí va el primero de sus retos, este es facilito. ¿Sabría decirme cómo se llaman estas torres?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av5-es",
                tipo: "opcion",
                pregunta: "En la cumbre de las torres ondea la bandera de Valencia. Sus colores son el rojo, el amarillo y… ¿cuál más?",
                opciones: ["Violeta", "Verde", "Azul"],
                correctas: ["Azul"]
            },
            {
                reto: 5,
                id: "R5-Av5-es",
                tipo: "texto",
                pregunta: "¿Sabría decirme el nombre de este antiguo río?",
                correctas: ["Turia"]
            },
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av5-es",
                tipo: "opcion",
                pregunta: "¿Sabría decirme cómo se llaman estas fiestas populares de Valencia?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av5-es",
                tipo: "texto",
                pregunta: "¿Qué puede verse en el vano del arco central?",
                correctas: ["Una cruz"]
            },
            {
                reto: 9,
                id: "R9-Av5-es",
                tipo: "opcion",
                pregunta: "¿Qué puede verse en la locomotora?",
                opciones: ["Un dragón", "Una estrella", "Una fecha"],
                correctas: ["Una estrella"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av5-es",
                tipo: "opcion-multiple",
                pregunta: "¿Qué elementos pueden verse en esta escena?",
                opciones: ["Un fallero y una fallera", "Naranjas", "Uva"],
                correctas: ["Un fallero y una fallera", "Naranjas", "Uva"],
                multiple: true
            },
            {
                reto: 11,
                id: "R11-Av5-es",
                tipo: "opcion-multiple",
                pregunta: "¿Qué puede ser?",
                opciones: ["Pan de hogaza", "Cangrejos", "Manzanas"],
                correctas: ["Pan de hogaza", "Cangrejos"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av5-es",
                tipo: "texto",
                pregunta: "¿Cuántos animales puede contar? Fíjese: entre ellos hay vacas, cerdos…",
                correctas: ["?"]
            },
            {
                reto: 13,
                id: "R13-Av5-es",
                tipo: "opcion",
                pregunta: "¿Qué animal corona el escudo de Valencia?",
                opciones: ["Un dragón", "Un murciélago", "Un caballo"],
                correctas: ["Un murciélago"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av5-es",
                tipo: "texto",
                pregunta: "¿Cuántos pisos tiene este monumento, contando la planta baja?",
                correctas: ["4"]
            },
            {
                reto: 15,
                id: "R15-Av5-es",
                tipo: "opcion",
                pregunta: "¡Preste atención a la fachada de la primera torre! ¿Qué fruta cítrica natural de Valencia decora la fachada?",
                opciones: ["Limones", "Pomelos", "Naranjas"],
                correctas: ["Naranjas"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av5-es",
                tipo: "texto",
                pregunta: "¿Puede encontrar su idioma?",
                correctas: ["¿Sí? ¿No?"]
            },
            {
                reto: 17,
                id: "R17-Av5-es",
                tipo: "opcion",
                pregunta: "¿Qué forma tiene la fuente?",
                opciones: ["Concha", "Pez", "Persona"],
                correctas: ["Persona"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av5-es",
                tipo: "texto",
                pregunta: "¿En qué año comenzaron las obras? ¡Mire en la fachada!",
                correctas: ["1400"]
            },
            {
                reto: 19,
                id: "R19-Av5-es",
                tipo: "texto",
                pregunta: "¿Sabría decirme el año de su última rehabilitación? ¡Seguro que ya lo ha visto!",
                correctas: ["2012"]
            },
            {
                reto: 20,
                id: "R20-Av5-es",
                tipo: "texto",
                pregunta: "¿En qué año se realizaron esas obras? ¿Necesita una pista? Mire en la fachada del edificio.",
                correctas: ["1756"],
                multiple: false
            },
            {
                reto: 21,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
            {
                reto: 22,
                id: "R22-Av5-es",
                tipo: "opcion",
                pregunta: "Busque la vidriera con los colores de la Senyera valenciana en la fachada del edificio. ¿Sabría determinar qué forma tiene?",
                opciones: ["Cuadrangular", "Redonda", "Triangular"],
                correctas: ["Redonda"],
                multiple: false
            },
            {
                reto: 23,
                id: "PZ-16",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-16"
            },
            {
                reto: 24,
                id: "R24-Av5-es",
                tipo: "opcion-multiple",
                pregunta: "El barquero que rema a contracorriente.",
                opciones: ["Un hombre con rostro triste manejando un pequeño bote de madera escapa a contracorriente de un monstruo."],
                correctas: ["Un hombre con rostro triste manejando un pequeño bote de madera escapa a contracorriente de un monstruo."],
                multiple: true
            },
            {
                reto: 25,
                id: "R25-Av5-es",
                tipo: "opcion-multiple",
                pregunta: "Un árbol muerto, símbolo del pecado, se ve entre las dos hojas de la puerta y cumple la función de parteluz.",
                opciones: ["Observe en la copa del árbol cómo 4 hombres desnudos se azotan entre sí."],
                correctas: ["Observe en la copa del árbol cómo 4 hombres desnudos se azotan entre sí."],
                multiple: true
            },
            {
                reto: 26,
                id: "R26-Av5-es",
                tipo: "texto",
                pregunta: "¿Cuántas perforaciones de proyectiles puede contabilizar?",
                correctas: ["?"]
            },
            {
                reto: 27,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
            {
                reto: 28,
                id: "R28-Av5-es",
                tipo: "opcion",
                pregunta: "¿Qué corona el escudo?",
                opciones: ["Una corona", "Un murciélago", "Un dragón"],
                correctas: ["Una corona"],
                multiple: false
            },
            {
                reto: 29,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        en: [
            // Array de retos Aventura5 INGLÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av5-en",
                tipo: "opcion",
                pregunta: "How many adventures can be done with València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av5-en",
                tipo: "opcion",
                pregunta: "Is it a good time to start your adventure?",
                opciones: ["Yes", "No"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av5-en",
                tipo: "opcion",
                pregunta: "Here comes your first challenge — and this one is easy. Do you know what these towers are called?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av5-en",
                tipo: "opcion",
                pregunta: "At the top of the towers flies the flag of Valencia. Its colours are red, yellow and… what else?",
                opciones: ["Violet", "Green", "Blue"],
                correctas: ["Blue"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av5-en",
                tipo: "texto",
                pregunta: "Can you tell me the name of this former river?",
                correctas: ["Turia"],
                multiple: false
            },
            // Reto 6 (puzzle inferido desde comentarios)
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av5-en",
                tipo: "opcion",
                pregunta: "Do you know what these popular festivities of Valencia are called?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av5-en",
                tipo: "texto",
                pregunta: "What can be seen in the opening of the central arch?",
                correctas: ["A cross"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av5-en",
                tipo: "opcion",
                pregunta: "What can be seen on the locomotive?",
                opciones: ["A dragon", "A star", "A date"],
                correctas: ["A star"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av5-en",
                tipo: "opcion-multiple",
                pregunta: "What elements can be seen in this scene?",
                opciones: ["A fallero and a fallera", "Oranges", "Grapes"],
                correctas: ["A fallero and a fallera", "Oranges", "Grapes"],
                multiple: true
            },
            {
                reto: 11,
                id: "R11-Av5-en",
                tipo: "opcion-multiple",
                pregunta: "What could it be?",
                opciones: ["Loaves of bread", "Crabs", "Apples"],
                correctas: ["Loaves of bread", "Crabs"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av5-en",
                tipo: "texto",
                pregunta: "How many animals can you count? Among them, notice that there are cows, pigs…",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 13,
                id: "R13-Av5-en",
                tipo: "opcion",
                pregunta: "What animal crowns the coat of arms of Valencia?",
                opciones: ["A dragon", "A bat", "A horse"],
                correctas: ["A bat"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av5-en",
                tipo: "texto",
                pregunta: "How many floors does this monument have, counting the ground floor?",
                correctas: ["4"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av5-en",
                tipo: "opcion",
                pregunta: "Pay attention to the first tower's façade! What Valencian citrus fruit decorates the façade?",
                opciones: ["Lemons", "Grapefruits", "Oranges"],
                correctas: ["Oranges"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av5-en",
                tipo: "texto",
                pregunta: "Can you find your language?",
                correctas: ["Yes? No?"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av5-en",
                tipo: "opcion",
                pregunta: "What shape is the fountain?",
                opciones: ["Shell", "Fish", "Person"],
                correctas: ["Person"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av5-en",
                tipo: "texto",
                pregunta: "In what year did construction begin? Look at the façade!",
                correctas: ["1400"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av5-en",
                tipo: "texto",
                pregunta: "Can you tell me the year of its last restoration? We are sure you have already spotted it!",
                correctas: ["2012"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av5-en",
                tipo: "texto",
                pregunta: "In what year were those works carried out? Do you need a hint? Look at the building's façade.",
                correctas: ["1756"],
                multiple: false
            },
            // Reto 21 (puzzle inferido desde comentarios)
            {
                reto: 21,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
            {
                reto: 22,
                id: "R22-Av5-en",
                tipo: "opcion",
                pregunta: "Find the stained-glass window with the colours of the Valencian Senyera on the building's façade. Can you tell what shape it is?",
                opciones: ["Quadrangular", "Round", "Triangular"],
                correctas: ["Round"],
                multiple: false
            },
            // Reto 23 (puzzle inferido desde comentarios)
            {
                reto: 23,
                id: "PZ-16",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-16"
            },
            {
                reto: 24,
                id: "R24-Av5-en",
                tipo: "opcion-multiple",
                pregunta: "The boatman rowing against the current.",
                opciones: ["A man with a sad face steering a small wooden boat, escaping against the tide from a monster."],
                correctas: ["A man with a sad face steering a small wooden boat, escaping against the tide from a monster."],
                multiple: true
            },
            {
                reto: 25,
                id: "R25-Av5-en",
                tipo: "opcion-multiple",
                pregunta: "A dead tree, a symbol of sin, stands between the two leaves of the door and serves as a central column.",
                opciones: ["Look at the top of the tree — 4 naked men are flogging one another."],
                correctas: ["Look at the top of the tree — 4 naked men are flogging one another."],
                multiple: true
            },
            {
                reto: 26,
                id: "R26-Av5-en",
                tipo: "texto",
                pregunta: "How many bullet perforations can you count?",
                correctas: ["?"],
                multiple: false
            },
            // Reto 27 (puzzle inferido desde comentarios)
            {
                reto: 27,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
            {
                reto: 28,
                id: "R28-Av5-en",
                tipo: "opcion",
                pregunta: "What crowns the coat of arms?",
                opciones: ["A crown", "A bat", "A dragon"],
                correctas: ["A crown"],
                multiple: false
            },
            // Reto 35 (puzzle inferido desde comentarios)
            {
                reto: 29,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        fr: [
            // Array de retos Aventura5 FRANCÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av5-fr",
                tipo: "opcion",
                pregunta: "Combien d'aventures peut-on faire avec València be Guides ?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av5-fr",
                tipo: "opcion",
                pregunta: "Est-ce le bon moment pour commencer votre aventure ?",
                opciones: ["Oui", "Non"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av5-fr",
                tipo: "opcion",
                pregunta: "Voici le premier de vos défis ; celui-ci est tout facile. Sauriez-vous me dire comment s'appellent ces tours ?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av5-fr",
                tipo: "opcion",
                pregunta: "Au sommet des tours flotte le drapeau de Valence. Ses couleurs sont le rouge, le jaune et… quelle autre ?",
                opciones: ["Violet", "Vert", "Bleu"],
                correctas: ["Bleu"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av5-fr",
                tipo: "texto",
                pregunta: "Sauriez-vous me dire le nom de cet ancien fleuve ?",
                correctas: ["Turia"],
                multiple: false
            },
            // Reto 6 (puzzle inferido desde comentarios)
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av5-fr",
                tipo: "opcion",
                pregunta: "Sauriez-vous me dire comment s'appellent ces fêtes populaires de Valence ?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av5-fr",
                tipo: "texto",
                pregunta: "Que peut-on voir dans l'arc central ?",
                correctas: ["Une croix"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av5-fr",
                tipo: "opcion",
                pregunta: "Que peut-on voir sur la locomotive ?",
                opciones: ["Un dragon", "Une étoile", "Une date"],
                correctas: ["Une étoile"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av5-fr",
                tipo: "opcion-multiple",
                pregunta: "Quels éléments peut-on voir dans cette scène ?",
                opciones: ["Un fallero et une fallera", "Oranges", "Du raisin"],
                correctas: ["Un fallero et une fallera", "Oranges", "Du raisin"],
                multiple: true
            },
            {
                reto: 11,
                id: "R11-Av5-fr",
                tipo: "opcion-multiple",
                pregunta: "Qu'est-ce que cela peut être ?",
                opciones: ["Des pains", "Des crabes", "Des pommes"],
                correctas: ["Des pains", "Des crabes"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av5-fr",
                tipo: "texto",
                pregunta: "Combien d'animaux pouvez-vous dénombrer ? Parmi eux, notez qu'il y a des vaches, des cochons…",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 13,
                id: "R13-Av5-fr",
                tipo: "opcion",
                pregunta: "Quel animal couronne le blason de Valence ?",
                opciones: ["Un dragon", "Une chauve-souris", "Un cheval"],
                correctas: ["Une chauve-souris"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av5-fr",
                tipo: "texto",
                pregunta: "Combien d'étages compte ce monument, rez-de-chaussée compris ?",
                correctas: ["4"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av5-fr",
                tipo: "opcion",
                pregunta: "Faites attention à la façade de la première tour ! Quel agrume naturel de Valence décore la façade ?",
                opciones: ["Citrons", "Pamplemousses", "Oranges"],
                correctas: ["Oranges"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av5-fr",
                tipo: "texto",
                pregunta: "Pouvez-vous trouver votre langue ?",
                correctas: ["Oui ? Non ?"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av5-fr",
                tipo: "opcion",
                pregunta: "Quelle forme a la fontaine ?",
                opciones: ["Coquille", "Poisson", "Personne"],
                correctas: ["Personne"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av5-fr",
                tipo: "texto",
                pregunta: "En quelle année ont commencé les travaux ? Regardez la façade !",
                correctas: ["1400"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av5-fr",
                tipo: "texto",
                pregunta: "Sauriez-vous me dire l'année de sa dernière réhabilitation ? Vous l'avez sûrement déjà vue !",
                correctas: ["2012"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av5-fr",
                tipo: "texto",
                pregunta: "En quelle année ces travaux ont-ils été réalisés ? Besoin d'un indice ? Regardez la façade du bâtiment.",
                correctas: ["1756"],
                multiple: false
            },
            // Reto 21 (puzzle inferido desde comentarios)
            {
                reto: 21,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
            {
                reto: 22,
                id: "R22-Av5-fr",
                tipo: "opcion",
                pregunta: "Cherchez le vitrail aux couleurs de la Senyera valencienne sur la façade du bâtiment. Sauriez-vous déterminer quelle forme il a ?",
                opciones: ["Quadrangulaire", "Ronde", "Triangulaire"],
                correctas: ["Ronde"],
                multiple: false
            },
            // Reto 23 (puzzle inferido desde comentarios)
            {
                reto: 23,
                id: "PZ-16",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-16"
            },
            {
                reto: 24,
                id: "R24-Av5-fr",
                tipo: "opcion-multiple",
                pregunta: "Le batelier qui rame à contre-courant.",
                opciones: ["Un homme au visage triste manœuvrant un petit bateau en bois s'échappe à contre-courant d'un monstre."],
                correctas: ["Un homme au visage triste manœuvrant un petit bateau en bois s'échappe à contre-courant d'un monstre."],
                multiple: true
            },
            {
                reto: 25,
                id: "R25-Av5-fr",
                tipo: "opcion-multiple",
                pregunta: "Un arbre mort, symbole du péché, est visible entre les deux vantaux de la porte et fait office de meneau.",
                opciones: ["Observez dans la cime de l'arbre comment 4 hommes nus se flagellent mutuellement."],
                correctas: ["Observez dans la cime de l'arbre comment 4 hommes nus se flagellent mutuellement."],
                multiple: true
            },
            {
                reto: 26,
                id: "R26-Av5-fr",
                tipo: "texto",
                pregunta: "Combien de perforations de projectiles pouvez-vous comptabiliser ?",
                correctas: ["?"],
                multiple: false
            },
            // Reto 27 (puzzle inferido desde comentarios)
            {
                reto: 27,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
            {
                reto: 28,
                id: "R28-Av5-fr",
                tipo: "opcion",
                pregunta: "Qu'est-ce qui couronne l'écusson ?",
                opciones: ["Une couronne", "Une chauve-souris", "Un dragon"],
                correctas: ["Une couronne"],
                multiple: false
            },
            // Reto 35 (puzzle inferido desde comentarios)
            {
                reto: 29,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        it: [
            // Array de retos Aventura5 ITALIANO
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av5-it",
                tipo: "opcion",
                pregunta: "Quante avventure si possono fare con València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av5-it",
                tipo: "opcion",
                pregunta: "È un buon momento per iniziare la sua avventura?",
                opciones: ["Sì", "No"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av5-it",
                tipo: "opcion",
                pregunta: "Ecco la prima delle sue sfide: questa è facilissima. Saprebbe dirmi come si chiamano queste torri?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av5-it",
                tipo: "opcion",
                pregunta: "In cima alle torri sventola la bandiera di Valencia. I suoi colori sono il rosso, il giallo e… quale altro?",
                opciones: ["Viola", "Verde", "Blu"],
                correctas: ["Blu"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av5-it",
                tipo: "texto",
                pregunta: "Saprebbe dirmi il nome di questo antico fiume?",
                correctas: ["Turia"],
                multiple: false
            },
            // Reto 6 (puzzle inferido desde comentarios)
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av5-it",
                tipo: "opcion",
                pregunta: "Saprebbe dirmi come si chiamano queste feste popolari di Valencia?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av5-it",
                tipo: "texto",
                pregunta: "Cosa si può vedere nel fornice dell'arco centrale?",
                correctas: ["Una croce"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av5-it",
                tipo: "opcion",
                pregunta: "Cosa si può vedere sulla locomotiva?",
                opciones: ["Un drago", "Una stella", "Una data"],
                correctas: ["Una stella"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av5-it",
                tipo: "opcion-multiple",
                pregunta: "Quali elementi si possono vedere in questa scena?",
                opciones: ["Un fallero e una fallera", "Arance", "Uva"],
                correctas: ["Un fallero e una fallera", "Arance", "Uva"],
                multiple: true
            },
            {
                reto: 11,
                id: "R11-Av5-it",
                tipo: "opcion-multiple",
                pregunta: "Che cosa può essere?",
                opciones: ["Pagnotte", "Granchi", "Mele"],
                correctas: ["Pagnotte", "Granchi"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av5-it",
                tipo: "texto",
                pregunta: "Quanti animali riesce a contare? Noti: tra questi ci sono mucche, maiali…",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 13,
                id: "R13-Av5-it",
                tipo: "opcion",
                pregunta: "Quale animale corona lo stemma di Valencia?",
                opciones: ["Un drago", "Un pipistrello", "Un cavallo"],
                correctas: ["Un pipistrello"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av5-it",
                tipo: "texto",
                pregunta: "Quanti piani ha questo monumento, piano terra compreso?",
                correctas: ["4"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av5-it",
                tipo: "opcion",
                pregunta: "Presti attenzione alla facciata della prima torre! Quale agrume naturale di Valencia decora la facciata?",
                opciones: ["Limoni", "Pompelmi", "Arance"],
                correctas: ["Arance"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av5-it",
                tipo: "texto",
                pregunta: "Riesce a trovare la sua lingua?",
                correctas: ["Sì? No?"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av5-it",
                tipo: "opcion",
                pregunta: "Che forma ha la fontana?",
                opciones: ["Conchiglia", "Pesce", "Persona"],
                correctas: ["Persona"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av5-it",
                tipo: "texto",
                pregunta: "In quale anno iniziarono i lavori? Guardi sulla facciata!",
                correctas: ["1400"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av5-it",
                tipo: "texto",
                pregunta: "Saprebbe dirmi l'anno del suo ultimo restauro? Sicuramente lo ha già visto!",
                correctas: ["2012"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av5-it",
                tipo: "texto",
                pregunta: "In quale anno furono effettuati quei lavori? Ha bisogno di un suggerimento? Guardi la facciata dell'edificio.",
                correctas: ["1756"],
                multiple: false
            },
            // Reto 21 (puzzle inferido desde comentarios)
            {
                reto: 21,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
            {
                reto: 22,
                id: "R22-Av5-it",
                tipo: "opcion",
                pregunta: "Cerchi la vetrata con i colori della Senyera valenciana sulla facciata dell'edificio. Saprebbe determinare che forma ha?",
                opciones: ["Quadrangolare", "Rotonda", "Triangolare"],
                correctas: ["Rotonda"],
                multiple: false
            },
            // Reto 23 (puzzle inferido desde comentarios)
            {
                reto: 23,
                id: "PZ-16",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-16"
            },
            {
                reto: 24,
                id: "R24-Av5-it",
                tipo: "opcion-multiple",
                pregunta: "Il barcaiolo che rema controcorrente.",
                opciones: ["Un uomo con il viso triste che manovra una piccola barca di legno fugge controcorrente da un mostro."],
                correctas: ["Un uomo con il viso triste che manovra una piccola barca di legno fugge controcorrente da un mostro."],
                multiple: true
            },
            {
                reto: 25,
                id: "R25-Av5-it",
                tipo: "opcion-multiple",
                pregunta: "Un albero morto, simbolo del peccato, si vede tra le due ante della porta e svolge la funzione di pilastro divisorio.",
                opciones: ["Osservi in cima all'albero come 4 uomini nudi si frustano a vicenda."],
                correctas: ["Osservi in cima all'albero come 4 uomini nudi si frustano a vicenda."],
                multiple: true
            },
            {
                reto: 26,
                id: "R26-Av5-it",
                tipo: "texto",
                pregunta: "Quante perforazioni di proiettili riesce a contare?",
                correctas: ["?"],
                multiple: false
            },
            // Reto 27 (puzzle inferido desde comentarios)
            {
                reto: 27,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
            {
                reto: 28,
                id: "R28-Av5-it",
                tipo: "opcion",
                pregunta: "Cosa corona lo stemma?",
                opciones: ["Una corona", "Un pipistrello", "Un drago"],
                correctas: ["Una corona"],
                multiple: false
            },
            // Reto 35 (puzzle inferido desde comentarios)
            {
                reto: 29,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        nl: [
            // Array de retos Aventura5 HOLANDÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av5-nl",
                tipo: "opcion",
                pregunta: "Hoeveel avonturen kunt u beleven met València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av5-nl",
                tipo: "opcion",
                pregunta: "Is het een goed moment om uw avontuur te beginnen?",
                opciones: ["Ja", "Nee"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av5-nl",
                tipo: "opcion",
                pregunta: "Hier komt de eerste van uw uitdagingen; deze is heel gemakkelijk. Kunt u mij zeggen hoe deze torens heten?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av5-nl",
                tipo: "opcion",
                pregunta: "Op de top van de torens wappert de vlag van Valencia. Haar kleuren zijn rood, geel en… welke nog meer?",
                opciones: ["Violet", "Groen", "Blauw"],
                correctas: ["Blauw"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av5-nl",
                tipo: "texto",
                pregunta: "Kunt u mij de naam van deze oude rivier vertellen?",
                correctas: ["Turia"],
                multiple: false
            },
            // Reto 6 (puzzle inferido desde comentarios)
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av5-nl",
                tipo: "opcion",
                pregunta: "Kunt u mij zeggen hoe deze volksfeesten van Valencia heten?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av5-nl",
                tipo: "texto",
                pregunta: "Wat is er te zien in de opening van de centrale boog?",
                correctas: ["Een kruis"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av5-nl",
                tipo: "opcion",
                pregunta: "Wat is er te zien op de locomotief?",
                opciones: ["Een draak", "Een ster", "Een datum"],
                correctas: ["Een ster"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av5-nl",
                tipo: "opcion-multiple",
                pregunta: "Welke elementen zijn te zien in deze scène?",
                opciones: ["Een fallero en een fallera", "Sinaasappels", "Druiven"],
                correctas: ["Een fallero en een fallera", "Sinaasappels", "Druiven"],
                multiple: true
            },
            {
                reto: 11,
                id: "R11-Av5-nl",
                tipo: "opcion-multiple",
                pregunta: "Wat kan het zijn?",
                opciones: ["Broden", "Krabben", "Appels"],
                correctas: ["Broden", "Krabben"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av5-nl",
                tipo: "texto",
                pregunta: "Hoeveel dieren kunt u tellen? Let op: er zijn onder meer koeien, varkens…",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 13,
                id: "R13-Av5-nl",
                tipo: "opcion",
                pregunta: "Welk dier kroont het wapenschild van Valencia?",
                opciones: ["Een draak", "Een vleermuis", "Een paard"],
                correctas: ["Een vleermuis"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av5-nl",
                tipo: "texto",
                pregunta: "Hoeveel verdiepingen heeft dit monument, de begane grond meegerekend?",
                correctas: ["4"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av5-nl",
                tipo: "opcion",
                pregunta: "Let goed op de gevel van de eerste toren! Welk citrusfruit dat van nature in Valencia voorkomt, versiert de gevel?",
                opciones: ["Citroenen", "Grapefruits", "Sinaasappels"],
                correctas: ["Sinaasappels"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av5-nl",
                tipo: "texto",
                pregunta: "Kunt u uw taal vinden?",
                correctas: ["Ja? Nee?"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av5-nl",
                tipo: "opcion",
                pregunta: "Welke vorm heeft de fontein?",
                opciones: ["Schelp", "Vis", "Persoon"],
                correctas: ["Persoon"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av5-nl",
                tipo: "texto",
                pregunta: "In welk jaar begonnen de werkzaamheden? Kijk op de gevel!",
                correctas: ["1400"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av5-nl",
                tipo: "texto",
                pregunta: "Kunt u mij het jaar van de laatste restauratie vertellen? U heeft het vast al gezien!",
                correctas: ["2012"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av5-nl",
                tipo: "texto",
                pregunta: "In welk jaar werden die werkzaamheden uitgevoerd? Heeft u een aanwijzing nodig? Kijk op de gevel van het gebouw.",
                correctas: ["1756"],
                multiple: false
            },
            // Reto 21 (puzzle inferido desde comentarios)
            {
                reto: 21,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
            {
                reto: 22,
                id: "R22-Av5-nl",
                tipo: "opcion",
                pregunta: "Zoek in de gevel van het gebouw het glas-in-loodraam met de kleuren van de Valenciaanse Senyera. Kunt u zeggen welke vorm het heeft?",
                opciones: ["Vierhoekig", "Rond", "Driehoekig"],
                correctas: ["Rond"],
                multiple: false
            },
            // Reto 23 (puzzle inferido desde comentarios)
            {
                reto: 23,
                id: "PZ-16",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-16"
            },
            {
                reto: 24,
                id: "R24-Av5-nl",
                tipo: "opcion-multiple",
                pregunta: "De schipper die tegen de stroom in roeit.",
                opciones: ["Een man met een droevig gezicht die een klein houten bootje bestuurt, ontsnapt tegen de stroom in aan een monster."],
                correctas: ["Een man met een droevig gezicht die een klein houten bootje bestuurt, ontsnapt tegen de stroom in aan een monster."],
                multiple: true
            },
            {
                reto: 25,
                id: "R25-Av5-nl",
                tipo: "opcion-multiple",
                pregunta: "Een dode boom, symbool van de zonde, is te zien tussen de twee deurvleugels en doet dienst als middenstijl.",
                opciones: ["Kijk in de kruin van de boom hoe 4 naakte mannen elkaar geselen."],
                correctas: ["Kijk in de kruin van de boom hoe 4 naakte mannen elkaar geselen."],
                multiple: true
            },
            {
                reto: 26,
                id: "R26-Av5-nl",
                tipo: "texto",
                pregunta: "Hoeveel kogelgaten kunt u tellen?",
                correctas: ["?"],
                multiple: false
            },
            // Reto 27 (puzzle inferido desde comentarios)
            {
                reto: 27,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
            {
                reto: 28,
                id: "R28-Av5-nl",
                tipo: "opcion",
                pregunta: "Wat bekroont het wapenschild?",
                opciones: ["Een kroon", "Een vleermuis", "Een draak"],
                correctas: ["Een kroon"],
                multiple: false
            },
            // Reto 35 (puzzle inferido desde comentarios)
            {
                reto: 29,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        ja: [
            // Array de retos Aventura5 JAPONÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av5-ja",
                tipo: "opcion",
                pregunta: "València be Guides ではいくつのアドベンチャーが体験できますか？",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av5-ja",
                tipo: "opcion",
                pregunta: "今は冒険を始めるのに良いタイミングですか？",
                opciones: ["はい", "いいえ"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av5-ja",
                tipo: "opcion",
                pregunta: "それでは、最初のチャレンジです。これは簡単ですよ。この塔の名前をお答えいただけますか？",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av5-ja",
                tipo: "opcion",
                pregunta: "塔の頂にはバレンシアの旗がひるがえっています。その色は、赤と黄色、そして……何色でしょう？",
                opciones: ["紫", "緑", "青"],
                correctas: ["青"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-Av5-ja",
                tipo: "texto",
                pregunta: "この昔の川の名前をお答えいただけますか？",
                correctas: ["Turia"],
                multiple: false
            },
            // Reto 6 (puzzle inferido desde comentarios)
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av5-ja",
                tipo: "opcion",
                pregunta: "バレンシアのこの民衆のお祭りの名前をお答えいただけますか？",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av5-ja",
                tipo: "texto",
                pregunta: "中央のアーチの開口部には、何が見えますか？",
                correctas: ["十字架"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av5-ja",
                tipo: "opcion",
                pregunta: "機関車には何が見えますか？",
                opciones: ["ドラゴン", "星", "日付"],
                correctas: ["星"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av5-ja",
                tipo: "opcion-multiple",
                pregunta: "この場面には何が見えますか？",
                opciones: ["ファリェーロとファリェーラ", "オレンジ", "ブドウ"],
                correctas: ["ファリェーロとファリェーラ", "オレンジ", "ブドウ"],
                multiple: true
            },
            {
                reto: 11,
                id: "R11-Av5-ja",
                tipo: "opcion-multiple",
                pregunta: "これは何でしょうか？",
                opciones: ["パン", "カニ", "リンゴ"],
                correctas: ["パン", "カニ"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av5-ja",
                tipo: "texto",
                pregunta: "動物をいくつ数えられますか？その中には、牛や豚もいますよ……",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 13,
                id: "R13-Av5-ja",
                tipo: "opcion",
                pregunta: "バレンシアの紋章の頂を飾る動物は何ですか？",
                opciones: ["ドラゴン", "コウモリ", "馬"],
                correctas: ["コウモリ"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av5-ja",
                tipo: "texto",
                pregunta: "この建造物は、1階も含めて何階建てですか？",
                correctas: ["4"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av5-ja",
                tipo: "opcion",
                pregunta: "一つ目の塔の正面にご注目ください！正面を飾っている、バレンシア特産の柑橘類は何でしょう？",
                opciones: ["レモン", "グレープフルーツ", "オレンジ"],
                correctas: ["オレンジ"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av5-ja",
                tipo: "texto",
                pregunta: "ご自分の言語を見つけられますか？",
                correctas: ["はい？いいえ？"],
                multiple: false
            },
            {
                reto: 17,
                id: "R17-Av5-ja",
                tipo: "opcion",
                pregunta: "噴水はどんな形をしていますか？",
                opciones: ["貝殻", "魚", "人"],
                correctas: ["人"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av5-ja",
                tipo: "texto",
                pregunta: "工事は何年に始まりましたか？正面をご覧ください！",
                correctas: ["1400"],
                multiple: false
            },
            {
                reto: 19,
                id: "R19-Av5-ja",
                tipo: "texto",
                pregunta: "いちばん新しい修復が何年だったか、お答えいただけますか？きっと、もうご覧になったことでしょう！",
                correctas: ["2012"],
                multiple: false
            },
            {
                reto: 20,
                id: "R20-Av5-ja",
                tipo: "texto",
                pregunta: "その工事は何年に行われましたか？ヒントが必要ですか？建物の正面をご覧ください。",
                correctas: ["1756"],
                multiple: false
            },
            // Reto 21 (puzzle inferido desde comentarios)
            {
                reto: 21,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
            {
                reto: 22,
                id: "R22-Av5-ja",
                tipo: "opcion",
                pregunta: "建物の正面に、バレンシアの旗Senyeraの色をしたステンドグラスをお探しください。どんな形か、お分かりになりますか？",
                opciones: ["四角形", "円形", "三角形"],
                correctas: ["円形"],
                multiple: false
            },
            // Reto 23 (puzzle inferido desde comentarios)
            {
                reto: 23,
                id: "PZ-16",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-16"
            },
            {
                reto: 24,
                id: "R24-Av5-ja",
                tipo: "opcion-multiple",
                pregunta: "流れに逆らって漕ぐ舟人。",
                opciones: ["悲しげな顔の男が、小さな木の舟を操り、流れに逆らって怪物から逃げています。"],
                correctas: ["悲しげな顔の男が、小さな木の舟を操り、流れに逆らって怪物から逃げています。"],
                multiple: true
            },
            {
                reto: 25,
                id: "R25-Av5-ja",
                tipo: "opcion-multiple",
                pregunta: "罪の象徴である枯れ木が、扉の二枚の間に見え、中央の柱の役割を果たしています。",
                opciones: ["木のてっぺんで、4人の裸の男が互いに鞭で打ち合っている様子をご覧ください。"],
                correctas: ["木のてっぺんで、4人の裸の男が互いに鞭で打ち合っている様子をご覧ください。"],
                multiple: true
            },
            {
                reto: 26,
                id: "R26-Av5-ja",
                tipo: "texto",
                pregunta: "銃弾の穴はいくつ数えられますか？",
                correctas: ["?"],
                multiple: false
            },
            // Reto 27 (puzzle inferido desde comentarios)
            {
                reto: 27,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
            {
                reto: 28,
                id: "R28-Av5-ja",
                tipo: "opcion",
                pregunta: "紋章の頂には何がありますか？",
                opciones: ["王冠", "コウモリ", "ドラゴン"],
                correctas: ["王冠"],
                multiple: false
            },
            // Reto 35 (puzzle inferido desde comentarios)
            {
                reto: 29,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        de: [
            // Array de retos Aventura5 DE
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av5-de",
                tipo: "opcion",
                pregunta: "Wie viele Abenteuer können mit València be Guides unternommen werden?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av5-de",
                tipo: "opcion",
                pregunta: "Ist es ein guter Zeitpunkt, Ihr Abenteuer zu beginnen?",
                opciones: ["Ja", "Nein"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av5-de",
                tipo: "opcion",
                pregunta: "Hier kommt die erste Ihrer Aufgaben; diese ist ganz einfach. Könnten Sie mir sagen, wie diese Torres heißen?",
                opciones: ["Torres de Quart","Torres de Serranos","Torre del Miguelete","Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av5-de",
                tipo: "opcion",
                pregunta: "Auf der Spitze der Türme weht die Fahne Valencias. Ihre Farben sind Rot, Gelb und… welche noch?",
                opciones: ["Violett","Grün","Blau"],
                correctas: ["Blau"],
                multiple: null
            },
            {
                reto: 5,
                id: "R5-Av5-de",
                tipo: "texto",
                pregunta: "Könnten Sie mir den Namen dieses alten Flusses nennen?",
                correctas: ["Turia"]
            },
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av5-de",
                tipo: "opcion",
                pregunta: "Könnten Sie mir sagen, wie diese Volksfeste von Valencia heißen?",
                opciones: ["Las Fallas","La Tomatina","Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av5-de",
                tipo: "texto",
                pregunta: "Was ist in der Öffnung des zentralen Bogens zu sehen?",
                correctas: ["Ein Kreuz"]
            },
            {
                reto: 9,
                id: "R9-Av5-de",
                tipo: "opcion",
                pregunta: "Was ist auf der Lokomotive zu sehen?",
                opciones: ["Ein Drache","Ein Stern","Ein Datum"],
                correctas: ["Ein Stern"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av5-de",
                tipo: "opcion-multiple",
                pregunta: "Welche Elemente sind in dieser Szene zu sehen?",
                opciones: ["Ein Fallero und eine Fallera","Orangen","Weintrauben"],
                correctas: ["Ein Fallero und eine Fallera","Orangen","Weintrauben"],
                multiple: true
            },
            {
                reto: 11,
                id: "R11-Av5-de",
                tipo: "opcion-multiple",
                pregunta: "Was könnte es sein?",
                opciones: ["Brote", "Krabben", "Äpfel"],
                correctas: ["Brote", "Krabben"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av5-de",
                tipo: "texto",
                pregunta: "Wie viele Tiere können Sie zählen? Sehen Sie genau hin: Darunter sind Kühe, Schweine…",
                correctas: ["?"]
            },
            {
                reto: 13,
                id: "R13-Av5-de",
                tipo: "opcion",
                pregunta: "Welches Tier krönt das Wappen von Valencia?",
                opciones: ["Ein Drache","Eine Fledermaus","Ein Pferd"],
                correctas: ["Eine Fledermaus"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av5-de",
                tipo: "texto",
                pregunta: "Wie viele Stockwerke hat dieses Denkmal, das Erdgeschoss mitgezählt?",
                correctas: ["4"]
            },
            {
                reto: 15,
                id: "R15-Av5-de",
                tipo: "opcion",
                pregunta: "Achten Sie auf die Fassade des ersten Turms! Welche in Valencia heimische Zitrusfrucht schmückt die Fassade?",
                opciones: ["Zitronen","Grapefruits","Orangen"],
                correctas: ["Orangen"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av5-de",
                tipo: "texto",
                pregunta: "Können Sie Ihre Sprache finden?",
                correctas: ["Ja? Nein?"]
            },
            {
                reto: 17,
                id: "R17-Av5-de",
                tipo: "opcion",
                pregunta: "Welche Form hat der Brunnen?",
                opciones: ["Muschel","Fisch","Person"],
                correctas: ["Person"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av5-de",
                tipo: "texto",
                pregunta: "In welchem Jahr begannen die Bauarbeiten? Schauen Sie an der Fassade nach!",
                correctas: ["1400"]
            },
            {
                reto: 19,
                id: "R19-Av5-de",
                tipo: "texto",
                pregunta: "Könnten Sie mir das Jahr ihrer letzten Renovierung nennen? Sie haben es sicher schon gesehen!",
                correctas: ["2012"]
            },
            {
                reto: 20,
                id: "R20-Av5-de",
                tipo: "texto",
                pregunta: "In welchem Jahr wurden diese Arbeiten durchgeführt? Brauchen Sie einen Hinweis? Schauen Sie an der Fassade des Gebäudes nach.",
                correctas: ["1756"]
            },
            {
                reto: 21,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
            {
                reto: 22,
                id: "R22-Av5-de",
                tipo: "opcion",
                pregunta: "Suchen Sie das Glasfenster mit den Farben der valencianischen Senyera in der Fassade des Gebäudes. Können Sie bestimmen, welche Form es hat?",
                opciones: ["Viereckig","Rund","Dreieckig"],
                correctas: ["Rund"],
                multiple: false
            },
            {
                reto: 23,
                id: "PZ-16",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-16"
            },
            {
                reto: 24,
                id: "R24-Av5-de",
                tipo: "opcion-multiple",
                pregunta: "Der Fährmann, der gegen die Strömung rudert.",
                opciones: ["Ein Mann mit traurigem Gesicht, der ein kleines Holzboot steuert, flieht gegen die Strömung vor einem Monster."],
                correctas: ["Ein Mann mit traurigem Gesicht, der ein kleines Holzboot steuert, flieht gegen die Strömung vor einem Monster."],
                multiple: true
            },
            {
                reto: 25,
                id: "R25-Av5-de",
                tipo: "opcion-multiple",
                pregunta: "Ein toter Baum, Symbol der Sünde, ist zwischen den beiden Türflügeln zu sehen und erfüllt die Funktion eines Mittelpfostens.",
                opciones: ["Achten Sie in der Baumkrone darauf, wie sich 4 nackte Männer gegenseitig geißeln."],
                correctas: ["Achten Sie in der Baumkrone darauf, wie sich 4 nackte Männer gegenseitig geißeln."],
                multiple: true
            },
            {
                reto: 26,
                id: "R26-Av5-de",
                tipo: "texto",
                pregunta: "Wie viele Einschusslöcher können Sie zählen?",
                correctas: ["?"]
            },
            {
                reto: 27,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
            {
                reto: 28,
                id: "R28-Av5-de",
                tipo: "opcion",
                pregunta: "Was krönt das Wappen?",
                opciones: ["Eine Krone","Eine Fledermaus","Ein Drache"],
                correctas: ["Eine Krone"],
                multiple: false
            },
            {
                reto: 29,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        zh: [
            // Array de retos Aventura5 ZH
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av5-zh",
                tipo: "opcion",
                pregunta: "使用València be Guides可以进行多少次冒险？",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av5-zh",
                tipo: "opcion",
                pregunta: "现在是开始冒险的好时机吗？",
                opciones: ["是", "否"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av5-zh",
                tipo: "opcion",
                pregunta: "这是您的第一个挑战，很简单。您能告诉我这座城楼叫什么名字吗？",
                opciones: ["Torres de Quart","Torres de Serranos","Torre del Miguelete","Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av5-zh",
                tipo: "opcion",
                pregunta: "城楼顶端飘扬着巴伦西亚的旗帜。它的颜色有红色、黄色，还有……什么颜色？",
                opciones: ["紫色","绿色","蓝色"],
                correctas: ["蓝色"],
                multiple: null
            },
            {
                reto: 5,
                id: "R5-Av5-zh",
                tipo: "texto",
                pregunta: "您能说出这条古老河流的名字吗？",
                correctas: ["Turia"]
            },
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av5-zh",
                tipo: "opcion",
                pregunta: "您能告诉我巴伦西亚的这个民间节日叫什么名字吗？",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av5-zh",
                tipo: "texto",
                pregunta: "中央拱洞里可以看到什么？",
                correctas: ["一个十字架"]
            },
            {
                reto: 9,
                id: "R9-Av5-zh",
                tipo: "opcion",
                pregunta: "火车头上可以看到什么？",
                opciones: ["一条龙", "一颗星", "一个日期"],
                correctas: ["一颗星"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av5-zh",
                tipo: "opcion-multiple",
                pregunta: "在这个场景中可以看到哪些元素？",
                opciones: ["法雅男子和法雅女子", "橙子", "葡萄"],
                correctas: ["法雅男子和法雅女子", "橙子", "葡萄"],
                multiple: true
            },
            {
                reto: 11,
                id: "R11-Av5-zh",
                tipo: "opcion-multiple",
                pregunta: "会是什么呢？",
                opciones: ["面包", "螃蟹", "苹果"],
                correctas: ["面包", "螃蟹"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av5-zh",
                tipo: "texto",
                pregunta: "您能数出多少种动物？请看，其中有牛、有猪……",
                correctas: ["?"]
            },
            {
                reto: 13,
                id: "R13-Av5-zh",
                tipo: "opcion",
                pregunta: "巴伦西亚市徽顶上是什么动物？",
                opciones: ["一条龙","一只蝙蝠","一匹马"],
                correctas: ["一只蝙蝠"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av5-zh",
                tipo: "texto",
                pregunta: "算上一楼，这座古迹一共有几层？",
                correctas: ["4"]
            },
            {
                reto: 15,
                id: "R15-Av5-zh",
                tipo: "opcion",
                pregunta: "请留意第一座塔楼的立面！装饰立面的是哪种巴伦西亚本地的柑橘类水果？",
                opciones: ["柠檬","葡萄柚","橙子"],
                correctas: ["橙子"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av5-zh",
                tipo: "texto",
                pregunta: "您能找到自己的语言吗？",
                correctas: ["能？不能？"]
            },
            {
                reto: 17,
                id: "R17-Av5-zh",
                tipo: "opcion",
                pregunta: "喷泉是什么形状的？",
                opciones: ["贝壳","鱼","人"],
                correctas: ["人"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av5-zh",
                tipo: "texto",
                pregunta: "工程是哪一年开始的？请看立面！",
                correctas: ["1400"]
            },
            {
                reto: 19,
                id: "R19-Av5-zh",
                tipo: "texto",
                pregunta: "您能说出它最近一次修复是哪一年吗？想必您已经看到了！",
                correctas: ["2012"]
            },
            {
                reto: 20,
                id: "R20-Av5-zh",
                tipo: "texto",
                pregunta: "那次工程是哪一年进行的？需要线索吗？请看建筑的立面。",
                correctas: ["1756"]
            },
            {
                reto: 21,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
            {
                reto: 22,
                id: "R22-Av5-zh",
                tipo: "opcion",
                pregunta: "请在建筑的立面上寻找带有巴伦西亚Senyera旗帜颜色的彩色玻璃窗。您能看出它是什么形状吗？",
                opciones: ["四边形","圆形","三角形"],
                correctas: ["圆形"],
                multiple: false
            },
            {
                reto: 23,
                id: "PZ-16",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-16"
            },
            {
                reto: 24,
                id: "R24-Av5-zh",
                tipo: "opcion-multiple",
                pregunta: "逆流划桨的船夫。",
                opciones: ["一个面带愁容的男子驾着小木船，逆流而上，逃离一只怪物。"],
                correctas: ["一个面带愁容的男子驾着小木船，逆流而上，逃离一只怪物。"],
                multiple: true
            },
            {
                reto: 25,
                id: "R25-Av5-zh",
                tipo: "opcion-multiple",
                pregunta: "两扇门扉之间有一棵枯树，象征罪孽，起着中柱的作用。",
                opciones: ["请看树冠处，4个裸体男子正在互相鞭打。"],
                correctas: ["请看树冠处，4个裸体男子正在互相鞭打。"],
                multiple: true
            },
            {
                reto: 26,
                id: "R26-Av5-zh",
                tipo: "texto",
                pregunta: "您能数出多少个弹孔？",
                correctas: ["?"]
            },
            {
                reto: 27,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
            {
                reto: 28,
                id: "R28-Av5-zh",
                tipo: "opcion",
                pregunta: "盾徽顶上是什么？",
                opciones: ["一顶王冠","一只蝙蝠","一条龙"],
                correctas: ["一顶王冠"],
                multiple: false
            },
            {
                reto: 29,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        pl: [
            // Array de retos Aventura5 PL
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av5-pl",
                tipo: "opcion",
                pregunta: "Ile przygód można przeżyć z València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av5-pl",
                tipo: "opcion",
                pregunta: "Czy to dobry moment, aby rozpocząć przygodę?",
                opciones: ["Tak", "Nie"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av5-pl",
                tipo: "opcion",
                pregunta: "Oto pierwsze z wyzwań; to jest łatwiutkie. Czy potrafią Państwo powiedzieć, jak nazywają się te wieże?",
                opciones: ["Torres de Quart","Torres de Serranos","Torre del Miguelete","Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av5-pl",
                tipo: "opcion",
                pregunta: "Na szczycie wież powiewa flaga Walencji. Jej kolory to czerwony, żółty i… jaki jeszcze?",
                opciones: ["Fioletowy","Zielony","Niebieski"],
                correctas: ["Niebieski"],
                multiple: null
            },
            {
                reto: 5,
                id: "R5-Av5-pl",
                tipo: "texto",
                pregunta: "Jak nazywa się ta dawna rzeka?",
                correctas: ["Turia"]
            },
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av5-pl",
                tipo: "opcion",
                pregunta: "Czy potrafią Państwo powiedzieć, jak nazywa się to ludowe święto Walencji?",
                opciones: ["Las Fallas","La Tomatina","Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av5-pl",
                tipo: "texto",
                pregunta: "Co widać w prześwicie środkowego łuku?",
                correctas: ["Krzyż"]
            },
            {
                reto: 9,
                id: "R9-Av5-pl",
                tipo: "opcion",
                pregunta: "Co widać na lokomotywie?",
                opciones: ["Smok","Gwiazda","Data"],
                correctas: ["Gwiazda"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av5-pl",
                tipo: "opcion-multiple",
                pregunta: "Co widać w tej scenie?",
                opciones: ["Fallero i fallera", "Pomarańcze", "Winogrona"],
                correctas: ["Fallero i fallera", "Pomarańcze", "Winogrona"],
                multiple: true
            },
            {
                reto: 11,
                id: "R11-Av5-pl",
                tipo: "opcion-multiple",
                pregunta: "Co to może być?",
                opciones: ["Chleby", "Kraby", "Jabłka"],
                correctas: ["Chleby", "Kraby"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av5-pl",
                tipo: "texto",
                pregunta: "Ile zwierząt można tu naliczyć? Proszę się przyjrzeć: są wśród nich krowy, świnie…",
                correctas: ["?"]
            },
            {
                reto: 13,
                id: "R13-Av5-pl",
                tipo: "opcion",
                pregunta: "Jakie zwierzę wieńczy herb Walencji?",
                opciones: ["Smok","Nietoperz","Koń"],
                correctas: ["Nietoperz"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av5-pl",
                tipo: "texto",
                pregunta: "Ile pięter ma ten zabytek, wliczając parter?",
                correctas: ["4"]
            },
            {
                reto: 15,
                id: "R15-Av5-pl",
                tipo: "opcion",
                pregunta: "Proszę zwrócić uwagę na fasadę pierwszej wieży! Jakie cytrusy pochodzące z Walencji zdobią fasadę?",
                opciones: ["Cytryny","Grejpfruty","Pomarańcze"],
                correctas: ["Pomarańcze"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av5-pl",
                tipo: "texto",
                pregunta: "Czy potrafią Państwo odnaleźć swój język?",
                correctas: ["Tak? Nie?"]
            },
            {
                reto: 17,
                id: "R17-Av5-pl",
                tipo: "opcion",
                pregunta: "Jaki kształt ma fontanna?",
                opciones: ["Muszla","Ryba","Człowiek"],
                correctas: ["Człowiek"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av5-pl",
                tipo: "texto",
                pregunta: "W którym roku rozpoczęto prace? Proszę spojrzeć na fasadę!",
                correctas: ["1400"]
            },
            {
                reto: 19,
                id: "R19-Av5-pl",
                tipo: "texto",
                pregunta: "W którym roku przeprowadzono ostatnią renowację? Ta data na pewno już rzuciła się w oczy!",
                correctas: ["2012"]
            },
            {
                reto: 20,
                id: "R20-Av5-pl",
                tipo: "texto",
                pregunta: "W którym roku przeprowadzono te prace? Przyda się wskazówka? Proszę spojrzeć na fasadę budynku.",
                correctas: ["1756"]
            },
            {
                reto: 21,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
            {
                reto: 22,
                id: "R22-Av5-pl",
                tipo: "opcion",
                pregunta: "Proszę odszukać na fasadzie budynku witraż w barwach walenckiej flagi, zwanej Senyera. Czy potrafią Państwo określić, jaki ma kształt?",
                opciones: ["Czworokątny","Okrągły","Trójkątny"],
                correctas: ["Okrągły"],
                multiple: false
            },
            {
                reto: 23,
                id: "PZ-16",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-16"
            },
            {
                reto: 24,
                id: "R24-Av5-pl",
                tipo: "opcion-multiple",
                pregunta: "Przewoźnik, który wiosłuje pod prąd.",
                opciones: ["Mężczyzna o smutnej twarzy, płynący małą drewnianą łódką, ucieka pod prąd przed potworem."],
                correctas: ["Mężczyzna o smutnej twarzy, płynący małą drewnianą łódką, ucieka pod prąd przed potworem."],
                multiple: true
            },
            {
                reto: 25,
                id: "R25-Av5-pl",
                tipo: "opcion-multiple",
                pregunta: "Między dwoma skrzydłami drzwi widać martwe drzewo, symbol grzechu, które pełni rolę środkowego filaru.",
                opciones: ["Proszę zobaczyć, jak w koronie drzewa 4 nagich mężczyzn chłoszcze się nawzajem."],
                correctas: ["Proszę zobaczyć, jak w koronie drzewa 4 nagich mężczyzn chłoszcze się nawzajem."],
                multiple: true
            },
            {
                reto: 26,
                id: "R26-Av5-pl",
                tipo: "texto",
                pregunta: "Ile otworów po pociskach można zliczyć?",
                correctas: ["?"]
            },
            {
                reto: 27,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
            {
                reto: 28,
                id: "R28-Av5-pl",
                tipo: "opcion",
                pregunta: "Co wieńczy herb?",
                opciones: ["Korona","Nietoperz","Smok"],
                correctas: ["Korona"],
                multiple: false
            },
            {
                reto: 29,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        pt: [
            // Array de retos Aventura5 PT
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av5-pt",
                tipo: "opcion",
                pregunta: "Quantas aventuras podem ser feitas com València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av5-pt",
                tipo: "opcion",
                pregunta: "É um bom momento para começar a sua aventura?",
                opciones: ["Sim", "Não"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av5-pt",
                tipo: "opcion",
                pregunta: "Aqui vai o primeiro dos seus desafios; este é muito fácil. Saberia dizer-me como se chamam estas torres?",
                opciones: ["Torres de Quart","Torres de Serranos","Torre del Miguelete","Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av5-pt",
                tipo: "opcion",
                pregunta: "No cimo das torres ondeia a bandeira de Valência. As suas cores são o vermelho, o amarelo e… qual mais?",
                opciones: ["Violeta","Verde","Azul"],
                correctas: ["Azul"],
                multiple: null
            },
            {
                reto: 5,
                id: "R5-Av5-pt",
                tipo: "texto",
                pregunta: "Saberia dizer-me o nome deste antigo rio?",
                correctas: ["Turia"]
            },
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av5-pt",
                tipo: "opcion",
                pregunta: "Saberia dizer-me como se chamam estas festas populares de Valência?",
                opciones: ["Las Fallas","La Tomatina","Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av5-pt",
                tipo: "texto",
                pregunta: "O que se pode ver no vão do arco central?",
                correctas: ["Uma cruz"]
            },
            {
                reto: 9,
                id: "R9-Av5-pt",
                tipo: "opcion",
                pregunta: "O que se pode ver na locomotiva?",
                opciones: ["Um dragão","Uma estrela","Uma data"],
                correctas: ["Uma estrela"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av5-pt",
                tipo: "opcion-multiple",
                pregunta: "Que elementos se podem ver nesta cena?",
                opciones: ["Um fallero e uma fallera", "Laranjas", "Uvas"],
                correctas: ["Um fallero e uma fallera", "Laranjas", "Uvas"],
                multiple: true
            },
            {
                reto: 11,
                id: "R11-Av5-pt",
                tipo: "opcion-multiple",
                pregunta: "O que pode ser?",
                opciones: ["Pães", "Caranguejos", "Maçãs"],
                correctas: ["Pães", "Caranguejos"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av5-pt",
                tipo: "texto",
                pregunta: "Quantos animais consegue contar? Repare: entre eles há vacas, porcos…",
                correctas: ["?"]
            },
            {
                reto: 13,
                id: "R13-Av5-pt",
                tipo: "opcion",
                pregunta: "Que animal coroa o escudo de Valência?",
                opciones: ["Um dragão","Um morcego","Um cavalo"],
                correctas: ["Um morcego"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av5-pt",
                tipo: "texto",
                pregunta: "Quantos andares tem este monumento, contando com o rés-do-chão?",
                correctas: ["4"]
            },
            {
                reto: 15,
                id: "R15-Av5-pt",
                tipo: "opcion",
                pregunta: "Preste atenção à fachada da primeira torre! Que fruto cítrico natural de Valência decora a fachada?",
                opciones: ["Limões","Toranjas","Laranjas"],
                correctas: ["Laranjas"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av5-pt",
                tipo: "texto",
                pregunta: "Consegue encontrar o seu idioma?",
                correctas: ["Sim? Não?"]
            },
            {
                reto: 17,
                id: "R17-Av5-pt",
                tipo: "opcion",
                pregunta: "Que forma tem a fonte?",
                opciones: ["Concha","Peixe","Pessoa"],
                correctas: ["Pessoa"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av5-pt",
                tipo: "texto",
                pregunta: "Em que ano começaram as obras? Olhe para a fachada!",
                correctas: ["1400"]
            },
            {
                reto: 19,
                id: "R19-Av5-pt",
                tipo: "texto",
                pregunta: "Saberia dizer-me o ano da sua última reabilitação? De certeza que já o viu!",
                correctas: ["2012"]
            },
            {
                reto: 20,
                id: "R20-Av5-pt",
                tipo: "texto",
                pregunta: "Em que ano se realizaram essas obras? Precisa de uma pista? Olhe para a fachada do edifício.",
                correctas: ["1756"]
            },
            {
                reto: 21,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
            {
                reto: 22,
                id: "R22-Av5-pt",
                tipo: "opcion",
                pregunta: "Procure o vitral com as cores da Senyera valenciana na fachada do edifício. Saberia determinar que forma tem?",
                opciones: ["Quadrangular","Redonda","Triangular"],
                correctas: ["Redonda"],
                multiple: false
            },
            {
                reto: 23,
                id: "PZ-16",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-16"
            },
            {
                reto: 24,
                id: "R24-Av5-pt",
                tipo: "opcion-multiple",
                pregunta: "O barqueiro que rema contra a corrente.",
                opciones: ["Um homem de rosto triste que maneja um pequeno bote de madeira escapa, contra a corrente, de um monstro."],
                correctas: ["Um homem de rosto triste que maneja um pequeno bote de madeira escapa, contra a corrente, de um monstro."],
                multiple: true
            },
            {
                reto: 25,
                id: "R25-Av5-pt",
                tipo: "opcion-multiple",
                pregunta: "Uma árvore morta, símbolo do pecado, vê-se entre as duas folhas da porta e cumpre a função de mainel.",
                opciones: ["Observe na copa da árvore como 4 homens nus se açoitam entre si."],
                correctas: ["Observe na copa da árvore como 4 homens nus se açoitam entre si."],
                multiple: true
            },
            {
                reto: 26,
                id: "R26-Av5-pt",
                tipo: "texto",
                pregunta: "Quantas perfurações de projéteis consegue contabilizar?",
                correctas: ["?"]
            },
            {
                reto: 27,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
            {
                reto: 28,
                id: "R28-Av5-pt",
                tipo: "opcion",
                pregunta: "O que coroa o escudo?",
                opciones: ["Uma coroa","Um morcego","Um dragão"],
                correctas: ["Uma coroa"],
                multiple: false
            },
            {
                reto: 29,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        ru: [
            // Array de retos Aventura5 RU
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av5-ru",
                tipo: "opcion",
                pregunta: "Сколько приключений можно совершить с València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av5-ru",
                tipo: "opcion",
                pregunta: "Сейчас хорошее время для начала приключения?",
                opciones: ["Да", "Нет"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av5-ru",
                tipo: "opcion",
                pregunta: "Вот и первое задание; оно совсем простое. Сможете сказать, как называются эти башни?",
                opciones: ["Torres de Quart","Torres de Serranos","Torre del Miguelete","Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av5-ru",
                tipo: "opcion",
                pregunta: "На вершине башен развевается флаг Валенсии. Его цвета — красный, жёлтый и… какой ещё?",
                opciones: ["Фиолетовый", "Зелёный", "Синий"],
                correctas: ["Синий"],
                multiple: null
            },
            {
                reto: 5,
                id: "R5-Av5-ru",
                tipo: "texto",
                pregunta: "Сможете сказать, как называется эта старая река?",
                correctas: ["Turia"]
            },
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av5-ru",
                tipo: "opcion",
                pregunta: "Сможете сказать, как называется этот народный праздник Валенсии?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av5-ru",
                tipo: "texto",
                pregunta: "Что можно увидеть в проёме центральной арки?",
                correctas: ["Крест"]
            },
            {
                reto: 9,
                id: "R9-Av5-ru",
                tipo: "opcion",
                pregunta: "Что можно увидеть на паровозе?",
                opciones: ["Дракон","Звезда","Дата"],
                correctas: ["Звезда"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av5-ru",
                tipo: "opcion-multiple",
                pregunta: "Что можно увидеть в этой сцене?",
                opciones: ["Фальеро и фальера", "Апельсины", "Виноград"],
                correctas: ["Фальеро и фальера", "Апельсины", "Виноград"],
                multiple: true
            },
            {
                reto: 11,
                id: "R11-Av5-ru",
                tipo: "opcion-multiple",
                pregunta: "Что это может быть?",
                opciones: ["Хлеб", "Крабы", "Яблоки"],
                correctas: ["Хлеб", "Крабы"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av5-ru",
                tipo: "texto",
                pregunta: "Сколько животных вы можете насчитать? Обратите внимание: среди них коровы, свиньи…",
                correctas: ["?"]
            },
            {
                reto: 13,
                id: "R13-Av5-ru",
                tipo: "opcion",
                pregunta: "Какое животное венчает герб Валенсии?",
                opciones: ["Дракон","Летучая мышь","Лошадь"],
                correctas: ["Летучая мышь"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av5-ru",
                tipo: "texto",
                pregunta: "Сколько этажей у этого памятника, включая первый?",
                correctas: ["4"]
            },
            {
                reto: 15,
                id: "R15-Av5-ru",
                tipo: "opcion",
                pregunta: "Обратите внимание на фасад первой башни! Какие цитрусовые, родные для Валенсии, украшают фасад?",
                opciones: ["Лимоны","Грейпфруты","Апельсины"],
                correctas: ["Апельсины"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av5-ru",
                tipo: "texto",
                pregunta: "Сможете найти свой язык?",
                correctas: ["Да? Нет?"]
            },
            {
                reto: 17,
                id: "R17-Av5-ru",
                tipo: "opcion",
                pregunta: "Какой формы фонтан?",
                opciones: ["Раковина", "Рыба", "Человек"],
                correctas: ["Человек"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av5-ru",
                tipo: "texto",
                pregunta: "В каком году начались работы? Посмотрите на фасад!",
                correctas: ["1400"]
            },
            {
                reto: 19,
                id: "R19-Av5-ru",
                tipo: "texto",
                pregunta: "Сможете сказать, в каком году её реставрировали в последний раз? Наверняка вы уже увидели ответ!",
                correctas: ["2012"]
            },
            {
                reto: 20,
                id: "R20-Av5-ru",
                tipo: "texto",
                pregunta: "В каком году провели эти работы? Нужна подсказка? Посмотрите на фасад здания.",
                correctas: ["1756"]
            },
            {
                reto: 21,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
            {
                reto: 22,
                id: "R22-Av5-ru",
                tipo: "opcion",
                pregunta: "Найдите на фасаде здания витраж в цветах валенсийской Senyera. Сможете определить, какой он формы?",
                opciones: ["Четырёхугольная","Круглая","Треугольная"],
                correctas: ["Круглая"],
                multiple: false
            },
            {
                reto: 23,
                id: "PZ-16",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-16"
            },
            {
                reto: 24,
                id: "R24-Av5-ru",
                tipo: "opcion-multiple",
                pregunta: "Лодочник, гребущий против течения.",
                opciones: ["Мужчина с печальным лицом, управляя маленькой деревянной лодкой, уходит против течения от чудовища."],
                correctas: ["Мужчина с печальным лицом, управляя маленькой деревянной лодкой, уходит против течения от чудовища."],
                multiple: true
            },
            {
                reto: 25,
                id: "R25-Av5-ru",
                tipo: "opcion-multiple",
                pregunta: "Мёртвое дерево, символ греха, видно между двумя створками двери: оно служит столбом, который разделяет проём.",
                opciones: ["Посмотрите на крону дерева: там 4 обнажённых мужчины хлещут друг друга."],
                correctas: ["Посмотрите на крону дерева: там 4 обнажённых мужчины хлещут друг друга."],
                multiple: true
            },
            {
                reto: 26,
                id: "R26-Av5-ru",
                tipo: "texto",
                pregunta: "Сколько отверстий от пуль вы можете насчитать?",
                correctas: ["?"]
            },
            {
                reto: 27,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
            {
                reto: 28,
                id: "R28-Av5-ru",
                tipo: "opcion",
                pregunta: "Что венчает герб?",
                opciones: ["Корона","Летучая мышь","Дракон"],
                correctas: ["Корона"],
                multiple: false
            },
            {
                reto: 29,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        uk: [
            // Array de retos Aventura5 UK
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av5-uk",
                tipo: "opcion",
                pregunta: "Скільки пригод можна здійснити з València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av5-uk",
                tipo: "opcion",
                pregunta: "Чи зараз гарний момент для початку пригоди?",
                opciones: ["Так", "Ні"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av5-uk",
                tipo: "opcion",
                pregunta: "Ось і перше завдання; воно зовсім просте. Зможете сказати, як називаються ці вежі?",
                opciones: ["Torres de Quart","Torres de Serranos","Torre del Miguelete","Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-Av5-uk",
                tipo: "opcion",
                pregunta: "На вершині веж майорить прапор Валенсії. Його кольори — червоний, жовтий і… який ще?",
                opciones: ["Фіолетовий", "Зелений", "Синій"],
                correctas: ["Синій"],
                multiple: null
            },
            {
                reto: 5,
                id: "R5-Av5-uk",
                tipo: "texto",
                pregunta: "Зможете сказати, як називається ця стара річка?",
                correctas: ["Turia"]
            },
            {
                reto: 6,
                id: "PZ-08",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-08"
            },
            {
                reto: 7,
                id: "R7-Av5-uk",
                tipo: "opcion",
                pregunta: "Зможете сказати, як називається це народне свято Валенсії?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av5-uk",
                tipo: "texto",
                pregunta: "Що можна побачити в прорізі центральної арки?",
                correctas: ["Хрест"]
            },
            {
                reto: 9,
                id: "R9-Av5-uk",
                tipo: "opcion",
                pregunta: "Що можна побачити на паровозі?",
                opciones: ["Дракон","Зірка","Дата"],
                correctas: ["Зірка"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-Av5-uk",
                tipo: "opcion-multiple",
                pregunta: "Що можна побачити в цій сцені?",
                opciones: ["Фальєро й фальєра", "Апельсини", "Виноград"],
                correctas: ["Фальєро й фальєра", "Апельсини", "Виноград"],
                multiple: true
            },
            {
                reto: 11,
                id: "R11-Av5-uk",
                tipo: "opcion-multiple",
                pregunta: "Що це може бути?",
                opciones: ["Хліб", "Краби", "Яблука"],
                correctas: ["Хліб", "Краби"],
                multiple: true
            },
            {
                reto: 12,
                id: "R12-Av5-uk",
                tipo: "texto",
                pregunta: "Скільки тварин ви можете нарахувати? Зверніть увагу: серед них корови, свині…",
                correctas: ["?"]
            },
            {
                reto: 13,
                id: "R13-Av5-uk",
                tipo: "opcion",
                pregunta: "Яка тварина вінчає герб Валенсії?",
                opciones: ["Дракон","Кажан","Кінь"],
                correctas: ["Кажан"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av5-uk",
                tipo: "texto",
                pregunta: "Скільки поверхів має ця пам'ятка, включно з першим?",
                correctas: ["4"]
            },
            {
                reto: 15,
                id: "R15-Av5-uk",
                tipo: "opcion",
                pregunta: "Зверніть увагу на фасад першої вежі! Які цитрусові, рідні для Валенсії, прикрашають фасад?",
                opciones: ["Лимони","Грейпфрути","Апельсини"],
                correctas: ["Апельсини"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av5-uk",
                tipo: "texto",
                pregunta: "Зможете знайти свою мову?",
                correctas: ["Так? Ні?"]
            },
            {
                reto: 17,
                id: "R17-Av5-uk",
                tipo: "opcion",
                pregunta: "Якої форми фонтан?",
                opciones: ["Мушля","Риба","Людина"],
                correctas: ["Людина"],
                multiple: false
            },
            {
                reto: 18,
                id: "R18-Av5-uk",
                tipo: "texto",
                pregunta: "Якого року почалися роботи? Подивіться на фасад!",
                correctas: ["1400"]
            },
            {
                reto: 19,
                id: "R19-Av5-uk",
                tipo: "texto",
                pregunta: "Зможете сказати, якого року її реставрували востаннє? Напевно, ви вже побачили відповідь!",
                correctas: ["2012"]
            },
            {
                reto: 20,
                id: "R20-Av5-uk",
                tipo: "texto",
                pregunta: "Якого року провели ці роботи? Потрібна підказка? Подивіться на фасад будівлі.",
                correctas: ["1756"]
            },
            {
                reto: 21,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
            {
                reto: 22,
                id: "R22-Av5-uk",
                tipo: "opcion",
                pregunta: "Знайдіть на фасаді будівлі вітраж у кольорах валенсійської Senyera. Зможете визначити, якої він форми?",
                opciones: ["Чотирикутна","Кругла","Трикутна"],
                correctas: ["Кругла"],
                multiple: false
            },
            {
                reto: 23,
                id: "PZ-16",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-16"
            },
            {
                reto: 24,
                id: "R24-Av5-uk",
                tipo: "opcion-multiple",
                pregunta: "Човняр, який веслує проти течії.",
                opciones: ["Чоловік із сумним обличчям, керуючи маленьким дерев'яним човном, утікає проти течії від чудовиська."],
                correctas: ["Чоловік із сумним обличчям, керуючи маленьким дерев'яним човном, утікає проти течії від чудовиська."],
                multiple: true
            },
            {
                reto: 25,
                id: "R25-Av5-uk",
                tipo: "opcion-multiple",
                pregunta: "Мертве дерево, символ гріха, видно між двома стулками дверей: воно слугує стовпом, що розділяє проріз.",
                opciones: ["Погляньте на крону дерева: там 4 оголені чоловіки шмагають один одного."],
                correctas: ["Погляньте на крону дерева: там 4 оголені чоловіки шмагають один одного."],
                multiple: true
            },
            {
                reto: 26,
                id: "R26-Av5-uk",
                tipo: "texto",
                pregunta: "Скільки отворів від куль ви можете нарахувати?",
                correctas: ["?"]
            },
            {
                reto: 27,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
            {
                reto: 28,
                id: "R28-Av5-uk",
                tipo: "opcion",
                pregunta: "Що вінчає герб?",
                opciones: ["Корона","Кажан","Дракон"],
                correctas: ["Корона"],
                multiple: false
            },
            {
                reto: 29,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ]
    },
    AventuraFallas: {
        es: [
            // Array de retos AventuraFallas ESPAÑOL
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-AvFallas-es",
                tipo: "opcion",
                pregunta: "¿Cuántas aventuras pueden hacerse con València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-AvFallas-es",
                tipo: "opcion",
                pregunta: "¿Es buen momento para comenzar su aventura?",
                opciones: ["Sí", "No"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-AvFallas-es",
                tipo: "opcion",
                pregunta: "Aquí va el primero de sus retos, este es facilito. ¿Sabría decirme cómo se llaman estas torres?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-AvFallas-es",
                tipo: "opcion",
                pregunta: "En la cumbre de las torres ondea la bandera de Valencia. Sus colores son el rojo, el amarillo y… ¿cuál más?",
                opciones: ["Violeta", "Verde", "Azul"],
                correctas: ["Azul"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-AvFallas-es",
                tipo: "texto",
                pregunta: "¿Sabría decirme el nombre de la calle?",
                correctas: ["Calle Muro de Santa Ana"]
            },
            {
                reto: 6,
                id: "R6-AvFallas-es",
                tipo: "opcion",
                pregunta: "¿Qué porta San Lorenzo en la mano?",
                opciones: ["Una paloma", "Una cuchara", "Una parrilla"],
                correctas: ["Una parrilla"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-AvFallas-es",
                tipo: "opcion",
                pregunta: "¿Con qué mano sujeta Neptuno la cornucopia de la abundancia?",
                opciones: ["Izquierda", "Derecha"],
                correctas: ["Derecha"],
                multiple: false
            },
            {
                reto: 8,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 9,
                id: "R9-AvFallas-es",
                tipo: "opcion",
                pregunta: "¿Sabría determinar qué geometría tiene la Torre del Miguelete de Valencia?",
                opciones: ["Hexagonal", "Octogonal", "Cuadrangular"],
                correctas: ["Octogonal"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-AvFallas-es",
                tipo: "texto",
                pregunta: "¿Cuántas ventanas puede ver?",
                correctas: ["?"],
            },
            {
                reto: 11,
                id: "PZ-17",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-17"
            },
            {
                reto: 12,
                id: "R12-AvFallas-es",
                tipo: "opcion",
                pregunta: "¿Recuerda qué animal corona el escudo de Valencia?",
                opciones: ["Murciélago", "Dragón", "León"],
                correctas: ["Murciélago"],
                multiple: false
            },
            {
                reto: 13,
                id: "R13-AvFallas-es",
                tipo: "opcion-multiple",
                pregunta: "Sobre la entrada principal, en un arco de medio punto, figuras alegóricas representan a los cinco continentes. ¿Qué porta la figura central?",
                opciones: ["Una antorcha", "Una espada", "Una corona"],
                correctas: ["Una antorcha", "Una espada"],
                multiple: true
            },
            {
                reto: 14,
                id: "R14-AvFallas-es",
                tipo: "opcion",
                pregunta: "¿Qué porta la figura en la mano?",
                opciones: ["Una balanza", "Un libro", "Una pluma"],
                correctas: ["Una balanza"],
                multiple: false
            },
             {
                reto: 15,
                id: "R15-AvFallas-es",
                tipo: "opcion",
                pregunta: "Busque la vidriera con los colores de la Senyera valenciana en la fachada del edificio. ¿Sabría determinar qué forma tiene?",
                opciones: ["Cuadrangular", "Redonda", "Triangular"],
                correctas: ["Redonda"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-AvFallas-es",
                tipo: "opcion-multiple",
                pregunta: "¿Qué sostiene la Virgen en su mano?",
                opciones: ["Un rosario", "Un niño", "Una corona"],
                correctas: ["Un rosario", "Un niño"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-AvFallas-es",
                tipo: "opcion",
                pregunta: "¿Qué le entrega el ángel al niño?",
                opciones: ["Una paloma", "Un orbe", "Alimentos"],
                correctas: ["Un orbe"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 19,
                id: "R19-AvFallas-es",
                tipo: "opcion",
                pregunta: "¿Qué sujeta la figura con sus manos?",
                opciones: ["Un escudo", "Una concha", "Una jarra", "Una espada"],
                correctas: ["Una concha"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            },
        ],
        en: [
            // Array de retos AventuraFallas INGLÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-AvFallas-en",
                tipo: "opcion",
                pregunta: "How many adventures can be done with València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-AvFallas-en",
                tipo: "opcion",
                pregunta: "Is it a good time to start your adventure?",
                opciones: ["Yes", "No"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-AvFallas-en",
                tipo: "opcion",
                pregunta: "Here comes your first challenge — and this one is easy. Do you know what these towers are called?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-AvFallas-en",
                tipo: "opcion",
                pregunta: "At the top of the towers flies the flag of Valencia. Its colours are red, yellow and… what else?",
                opciones: ["Violet", "Green", "Blue"],
                correctas: ["Blue"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-AvFallas-en",
                tipo: "texto",
                pregunta: "Do you know the name of this street?",
                correctas: ["Calle Muro de Santa Ana"],
                multiple: false
            },
            {
                reto: 6,
                id: "R6-AvFallas-en",
                tipo: "opcion",
                pregunta: "What does Saint Lawrence hold in his hand?",
                opciones: ["A dove", "A spoon", "A grill"],
                correctas: ["A grill"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-AvFallas-en",
                tipo: "opcion",
                pregunta: "In which hand does Neptune hold the cornucopia of abundance?",
                opciones: ["Left", "Right"],
                correctas: ["Right"],
                multiple: false
            },
            {
                reto: 8,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 9,
                id: "R9-AvFallas-en",
                tipo: "opcion",
                pregunta: "Can you determine the shape of the Torre del Miguelete in Valencia?",
                opciones: ["Hexagonal", "Octagonal", "Quadrangular"],
                correctas: ["Octagonal"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-AvFallas-en",
                tipo: "texto",
                pregunta: "How many windows can you see?",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 11,
                id: "PZ-17",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-17"
            },
            {
                reto: 12,
                id: "R12-AvFallas-en",
                tipo: "opcion",
                pregunta: "Do you remember what animal crowns the coat of arms of Valencia?",
                opciones: ["Bat", "Dragon", "Lion"],
                correctas: ["Bat"],
                multiple: false
            },
            {
                reto: 13,
                id: "R13-AvFallas-en",
                tipo: "opcion-multiple",
                pregunta: "Above the main entrance, within a semicircular arch, allegorical figures represent the five continents. What does the central figure hold?",
                opciones: ["A torch", "A sword", "A crown"],
                correctas: ["A torch", "A sword"],
                multiple: true
            },
            {
                reto: 14,
                id: "R14-AvFallas-en",
                tipo: "opcion",
                pregunta: "What does the figure hold in its hand?",
                opciones: ["A set of scales", "A book", "A quill"],
                correctas: ["A set of scales"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-AvFallas-en",
                tipo: "opcion",
                pregunta: "Find the stained-glass window with the colours of the Valencian Senyera on the building's façade. Can you tell what shape it is?",
                opciones: ["Quadrangular", "Round", "Triangular"],
                correctas: ["Round"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-AvFallas-en",
                tipo: "opcion-multiple",
                pregunta: "What does the Virgin hold in her hand?",
                opciones: ["A rosary", "A child", "A crown"],
                correctas: ["A rosary", "A child"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-AvFallas-en",
                tipo: "opcion",
                pregunta: "What does the angel give to the child?",
                opciones: ["A dove", "An orb", "Food"],
                correctas: ["An orb"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 19,
                id: "R19-AvFallas-en",
                tipo: "opcion",
                pregunta: "What does the figure hold in its hands?",
                opciones: ["A shield", "A shell", "A jug", "A sword"],
                correctas: ["A shell"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            },
        ],
        fr: [
            // Array de retos AventuraFallas FRANCÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-AvFallas-fr",
                tipo: "opcion",
                pregunta: "Combien d'aventures peut-on faire avec València be Guides ?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-AvFallas-fr",
                tipo: "opcion",
                pregunta: "Est-ce le bon moment pour commencer votre aventure ?",
                opciones: ["Oui", "Non"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-AvFallas-fr",
                tipo: "opcion",
                pregunta: "Voici le premier de vos défis ; celui-ci est tout facile. Sauriez-vous me dire comment s'appellent ces tours ?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-AvFallas-fr",
                tipo: "opcion",
                pregunta: "Au sommet des tours flotte le drapeau de Valence. Ses couleurs sont le rouge, le jaune et… quelle autre ?",
                opciones: ["Violet", "Vert", "Bleu"],
                correctas: ["Bleu"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-AvFallas-fr",
                tipo: "texto",
                pregunta: "Sauriez-vous me dire le nom de la rue ?",
                correctas: ["Calle Muro de Santa Ana"],
                multiple: false
            },
            {
                reto: 6,
                id: "R6-AvFallas-fr",
                tipo: "opcion",
                pregunta: "Que porte saint Laurent dans la main ?",
                opciones: ["Une colombe", "Une cuillère", "Un gril"],
                correctas: ["Un gril"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-AvFallas-fr",
                tipo: "opcion",
                pregunta: "Dans quelle main Neptune tient-il la corne d'abondance ?",
                opciones: ["Gauche", "Droite"],
                correctas: ["Droite"],
                multiple: false
            },
            {
                reto: 8,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 9,
                id: "R9-AvFallas-fr",
                tipo: "opcion",
                pregunta: "Sauriez-vous déterminer quelle est la géométrie de la Torre del Miguelete de Valence ?",
                opciones: ["Hexagonale", "Octogonale", "Quadrangulaire"],
                correctas: ["Octogonale"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-AvFallas-fr",
                tipo: "texto",
                pregunta: "Combien de fenêtres pouvez-vous voir ?",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 11,
                id: "PZ-17",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-17"
            },
            {
                reto: 12,
                id: "R12-AvFallas-fr",
                tipo: "opcion",
                pregunta: "Vous souvenez-vous de l'animal qui couronne le blason de Valence ?",
                opciones: ["Chauve-souris", "Dragon", "Lion"],
                correctas: ["Chauve-souris"],
                multiple: false
            },
            {
                reto: 13,
                id: "R13-AvFallas-fr",
                tipo: "opcion-multiple",
                pregunta: "Au-dessus de l'entrée principale, dans un arc en plein cintre, des figures allégoriques représentent les cinq continents. Que porte la figure centrale ?",
                opciones: ["Une torche", "Une épée", "Une couronne"],
                correctas: ["Une torche", "Une épée"],
                multiple: true
            },
            {
                reto: 14,
                id: "R14-AvFallas-fr",
                tipo: "opcion",
                pregunta: "Que porte la figure dans la main ?",
                opciones: ["Une balance", "Un livre", "Une plume"],
                correctas: ["Une balance"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-AvFallas-fr",
                tipo: "opcion",
                pregunta: "Cherchez le vitrail aux couleurs de la Senyera valencienne sur la façade du bâtiment. Sauriez-vous déterminer quelle forme il a ?",
                opciones: ["Quadrangulaire", "Ronde", "Triangulaire"],
                correctas: ["Ronde"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-AvFallas-fr",
                tipo: "opcion-multiple",
                pregunta: "Que tient la Vierge dans sa main ?",
                opciones: ["Un rosaire", "Un enfant", "Une couronne"],
                correctas: ["Un rosaire", "Un enfant"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-AvFallas-fr",
                tipo: "opcion",
                pregunta: "Que l'ange remet-il à l'enfant ?",
                opciones: ["Une colombe", "Un orbe", "Des aliments"],
                correctas: ["Un orbe"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 19,
                id: "R19-AvFallas-fr",
                tipo: "opcion",
                pregunta: "Que tient la figure dans ses mains ?",
                opciones: ["Un bouclier", "Une coquille", "Une cruche", "Une épée"],
                correctas: ["Une coquille"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            },
        ],
        it: [
            // Array de retos AventuraFallas ITALIANO
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-AvFallas-it",
                tipo: "opcion",
                pregunta: "Quante avventure si possono fare con València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-AvFallas-it",
                tipo: "opcion",
                pregunta: "È un buon momento per iniziare la sua avventura?",
                opciones: ["Sì", "No"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-AvFallas-it",
                tipo: "opcion",
                pregunta: "Ecco la prima delle sue sfide: questa è facilissima. Saprebbe dirmi come si chiamano queste torri?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-AvFallas-it",
                tipo: "opcion",
                pregunta: "In cima alle torri sventola la bandiera di Valencia. I suoi colori sono il rosso, il giallo e… quale altro?",
                opciones: ["Viola", "Verde", "Blu"],
                correctas: ["Blu"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-AvFallas-it",
                tipo: "texto",
                pregunta: "Saprebbe dirmi il nome della strada?",
                correctas: ["Calle Muro de Santa Ana"],
                multiple: false
            },
            {
                reto: 6,
                id: "R6-AvFallas-it",
                tipo: "opcion",
                pregunta: "Cosa porta San Lorenzo in mano?",
                opciones: ["Una colomba", "Un cucchiaio", "Una graticola"],
                correctas: ["Una graticola"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-AvFallas-it",
                tipo: "opcion",
                pregunta: "Con quale mano regge Nettuno la cornucopia dell'abbondanza?",
                opciones: ["Sinistra", "Destra"],
                correctas: ["Destra"],
                multiple: false
            },
            {
                reto: 8,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 9,
                id: "R9-AvFallas-it",
                tipo: "opcion",
                pregunta: "Saprebbe determinare che geometria ha la Torre del Miguelete di Valencia?",
                opciones: ["Esagonale", "Ottagonale", "Quadrangolare"],
                correctas: ["Ottagonale"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-AvFallas-it",
                tipo: "texto",
                pregunta: "Quante finestre riesce a vedere?",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 11,
                id: "PZ-17",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-17"
            },
            {
                reto: 12,
                id: "R12-AvFallas-it",
                tipo: "opcion",
                pregunta: "Ricorda quale animale corona lo stemma di Valencia?",
                opciones: ["Pipistrello", "Drago", "Leone"],
                correctas: ["Pipistrello"],
                multiple: false
            },
            {
                reto: 13,
                id: "R13-AvFallas-it",
                tipo: "opcion-multiple",
                pregunta: "Sull'ingresso principale, in un arco a tutto sesto, figure allegoriche rappresentano i cinque continenti. Cosa porta la figura centrale?",
                opciones: ["Una torcia", "Una spada", "Una corona"],
                correctas: ["Una torcia", "Una spada"],
                multiple: true
            },
            {
                reto: 14,
                id: "R14-AvFallas-it",
                tipo: "opcion",
                pregunta: "Cosa porta la figura in mano?",
                opciones: ["Una bilancia", "Un libro", "Una penna"],
                correctas: ["Una bilancia"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-AvFallas-it",
                tipo: "opcion",
                pregunta: "Cerchi la vetrata con i colori della Senyera valenciana sulla facciata dell'edificio. Saprebbe determinare che forma ha?",
                opciones: ["Quadrangolare", "Rotonda", "Triangolare"],
                correctas: ["Rotonda"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-AvFallas-it",
                tipo: "opcion-multiple",
                pregunta: "Cosa tiene la Vergine in mano?",
                opciones: ["Un rosario", "Un bambino", "Una corona"],
                correctas: ["Un rosario", "Un bambino"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-AvFallas-it",
                tipo: "opcion",
                pregunta: "Cosa consegna l'angelo al bambino?",
                opciones: ["Una colomba", "Un orbe", "Cibo"],
                correctas: ["Un orbe"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 19,
                id: "R19-AvFallas-it",
                tipo: "opcion",
                pregunta: "Cosa regge la figura con le mani?",
                opciones: ["Uno scudo", "Una conchiglia", "Una brocca", "Una spada"],
                correctas: ["Una conchiglia"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            },
        ],
        nl: [
            // Array de retos AventuraFallas HOLANDÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-AvFallas-nl",
                tipo: "opcion",
                pregunta: "Hoeveel avonturen kunt u beleven met València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-AvFallas-nl",
                tipo: "opcion",
                pregunta: "Is het een goed moment om uw avontuur te beginnen?",
                opciones: ["Ja", "Nee"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-AvFallas-nl",
                tipo: "opcion",
                pregunta: "Hier komt de eerste van uw uitdagingen; deze is heel gemakkelijk. Kunt u mij zeggen hoe deze torens heten?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-AvFallas-nl",
                tipo: "opcion",
                pregunta: "Op de top van de torens wappert de vlag van Valencia. Haar kleuren zijn rood, geel en… welke nog meer?",
                opciones: ["Violet", "Groen", "Blauw"],
                correctas: ["Blauw"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-AvFallas-nl",
                tipo: "texto",
                pregunta: "Zou u mij de naam van de straat kunnen zeggen?",
                correctas: ["Calle Muro de Santa Ana"],
                multiple: false
            },
            {
                reto: 6,
                id: "R6-AvFallas-nl",
                tipo: "opcion",
                pregunta: "Wat draagt de heilige Laurentius in zijn hand?",
                opciones: ["Een duif", "Een lepel", "Een braadrooster"],
                correctas: ["Een braadrooster"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-AvFallas-nl",
                tipo: "opcion",
                pregunta: "Met welke hand houdt Neptunus de hoorn des overvloeds vast?",
                opciones: ["Links", "Rechts"],
                correctas: ["Rechts"],
                multiple: false
            },
            {
                reto: 8,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 9,
                id: "R9-AvFallas-nl",
                tipo: "opcion",
                pregunta: "Kunt u bepalen welke vorm de Torre del Miguelete van Valencia heeft?",
                opciones: ["Zeshoekig", "Achthoekig", "Vierhoekig"],
                correctas: ["Achthoekig"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-AvFallas-nl",
                tipo: "texto",
                pregunta: "Hoeveel ramen kunt u zien?",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 11,
                id: "PZ-17",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-17"
            },
            {
                reto: 12,
                id: "R12-AvFallas-nl",
                tipo: "opcion",
                pregunta: "Weet u nog welk dier het wapenschild van Valencia kroont?",
                opciones: ["Vleermuis", "Draak", "Leeuw"],
                correctas: ["Vleermuis"],
                multiple: false
            },
            {
                reto: 13,
                id: "R13-AvFallas-nl",
                tipo: "opcion-multiple",
                pregunta: "Boven de hoofdingang, in een rondboog, stellen allegorische figuren de vijf continenten voor. Wat draagt de middelste figuur?",
                opciones: ["Een fakkel", "Een zwaard", "Een kroon"],
                correctas: ["Een fakkel", "Een zwaard"],
                multiple: true
            },
            {
                reto: 14,
                id: "R14-AvFallas-nl",
                tipo: "opcion",
                pregunta: "Wat draagt het beeld in zijn hand?",
                opciones: ["Een weegschaal", "Een boek", "Een pen"],
                correctas: ["Een weegschaal"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-AvFallas-nl",
                tipo: "opcion",
                pregunta: "Zoek in de gevel van het gebouw het glas-in-loodraam met de kleuren van de Valenciaanse Senyera. Kunt u zeggen welke vorm het heeft?",
                opciones: ["Vierhoekig", "Rond", "Driehoekig"],
                correctas: ["Rond"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-AvFallas-nl",
                tipo: "opcion-multiple",
                pregunta: "Wat houdt de Maagd in haar hand?",
                opciones: ["Een rozenkrans", "Een kind", "Een kroon"],
                correctas: ["Een rozenkrans", "Een kind"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-AvFallas-nl",
                tipo: "opcion",
                pregunta: "Wat overhandigt de engel aan het kind?",
                opciones: ["Een duif", "Een wereldbol", "Voedsel"],
                correctas: ["Een wereldbol"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 19,
                id: "R19-AvFallas-nl",
                tipo: "opcion",
                pregunta: "Wat houdt de figuur in zijn handen?",
                opciones: ["Een schild", "Een schelp", "Een kruik", "Een zwaard"],
                correctas: ["Een schelp"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            },
        ],
        ja: [
            // Array de retos AventuraFallas JAPONÉS
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-AvFallas-ja",
                tipo: "opcion",
                pregunta: "València be Guides ではいくつのアドベンチャーが体験できますか？",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-AvFallas-ja",
                tipo: "opcion",
                pregunta: "今は冒険を始めるのに良いタイミングですか？",
                opciones: ["はい", "いいえ"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-AvFallas-ja",
                tipo: "opcion",
                pregunta: "それでは、最初のチャレンジです。これは簡単ですよ。この塔の名前をお答えいただけますか？",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-AvFallas-ja",
                tipo: "opcion",
                pregunta: "塔の頂にはバレンシアの旗がひるがえっています。その色は、赤と黄色、そして……何色でしょう？",
                opciones: ["紫", "緑", "青"],
                correctas: ["青"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-AvFallas-ja",
                tipo: "texto",
                pregunta: "この通りの名前をお答えいただけますか？",
                correctas: ["Calle Muro de Santa Ana"],
                multiple: false
            },
            {
                reto: 6,
                id: "R6-AvFallas-ja",
                tipo: "opcion",
                pregunta: "聖ラウレンティウスは手に何を持っていますか？",
                opciones: ["鳩", "スプーン", "焼き網"],
                correctas: ["焼き網"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-AvFallas-ja",
                tipo: "opcion",
                pregunta: "ネプトゥヌスは、どちらの手で豊穣の角を持っていますか？",
                opciones: ["左手", "右手"],
                correctas: ["右手"],
                multiple: false
            },
            {
                reto: 8,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 9,
                id: "R9-AvFallas-ja",
                tipo: "opcion",
                pregunta: "バレンシアのTorre del Migueleteがどんな形か、お分かりになりますか？",
                opciones: ["六角形", "八角形", "四角形"],
                correctas: ["八角形"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-AvFallas-ja",
                tipo: "texto",
                pregunta: "窓はいくつ見えますか？",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 11,
                id: "PZ-17",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-17"
            },
            {
                reto: 12,
                id: "R12-AvFallas-ja",
                tipo: "opcion",
                pregunta: "バレンシアの紋章の頂を飾る動物を覚えていらっしゃいますか？",
                opciones: ["コウモリ", "ドラゴン", "ライオン"],
                correctas: ["コウモリ"],
                multiple: false
            },
            {
                reto: 13,
                id: "R13-AvFallas-ja",
                tipo: "opcion-multiple",
                pregunta: "正面入口の上、半円アーチの中で、寓意像が五つの大陸を表しています。中央の像は何を持っていますか？",
                opciones: ["松明", "剣", "王冠"],
                correctas: ["松明", "剣"],
                multiple: true
            },
            {
                reto: 14,
                id: "R14-AvFallas-ja",
                tipo: "opcion",
                pregunta: "この像は手に何を持っていますか？",
                opciones: ["天秤", "本", "羽根ペン"],
                correctas: ["天秤"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-AvFallas-ja",
                tipo: "opcion",
                pregunta: "建物の正面に、バレンシアの旗Senyeraの色をしたステンドグラスをお探しください。どんな形か、お分かりになりますか？",
                opciones: ["四角形", "円形", "三角形"],
                correctas: ["円形"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-AvFallas-ja",
                tipo: "opcion-multiple",
                pregunta: "聖母は手に何を持っていますか？",
                opciones: ["ロザリオ", "幼子", "王冠"],
                correctas: ["ロザリオ", "幼子"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-AvFallas-ja",
                tipo: "opcion",
                pregunta: "天使は幼子に何を渡していますか？",
                opciones: ["鳩", "宝珠", "食べ物"],
                correctas: ["宝珠"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 19,
                id: "R19-AvFallas-ja",
                tipo: "opcion",
                pregunta: "この像は両手に何を持っていますか？",
                opciones: ["盾", "貝殻", "水差し", "剣"],
                correctas: ["貝殻"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            },
        ],
        de: [
            // Array de retos AventuraFallas DE
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-AvFallas-de",
                tipo: "opcion",
                pregunta: "Wie viele Abenteuer können mit València be Guides unternommen werden?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-AvFallas-de",
                tipo: "opcion",
                pregunta: "Ist es ein guter Zeitpunkt, Ihr Abenteuer zu beginnen?",
                opciones: ["Ja", "Nein"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-AvFallas-de",
                tipo: "opcion",
                pregunta: "Hier kommt die erste Ihrer Aufgaben; diese ist ganz einfach. Könnten Sie mir sagen, wie diese Torres heißen?",
                opciones: ["Torres de Quart","Torres de Serranos","Torre del Miguelete","Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-AvFallas-de",
                tipo: "opcion",
                pregunta: "Auf der Spitze der Türme weht die Fahne Valencias. Ihre Farben sind Rot, Gelb und… welche noch?",
                opciones: ["Violett","Grün","Blau"],
                correctas: ["Blau"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-AvFallas-de",
                tipo: "texto",
                pregunta: "Könnten Sie mir den Namen der Straße nennen?",
                correctas: ["Calle Muro de Santa Ana"]
            },
            {
                reto: 6,
                id: "R6-AvFallas-de",
                tipo: "opcion",
                pregunta: "Was trägt der heilige Laurentius in der Hand?",
                opciones: ["Eine Taube", "Einen Löffel", "Einen Rost"],
                correctas: ["Einen Rost"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-AvFallas-de",
                tipo: "opcion",
                pregunta: "In welcher Hand hält Neptun das Füllhorn des Überflusses?",
                opciones: ["Links","Rechts"],
                correctas: ["Rechts"],
                multiple: false
            },
            {
                reto: 8,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 9,
                id: "R9-AvFallas-de",
                tipo: "opcion",
                pregunta: "Könnten Sie sagen, welche geometrische Form der Torre del Miguelete von Valencia hat?",
                opciones: ["Sechseckig","Achteckig","Viereckig"],
                correctas: ["Achteckig"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-AvFallas-de",
                tipo: "texto",
                pregunta: "Wie viele Fenster können Sie sehen?",
                correctas: ["?"]
            },
            {
                reto: 11,
                id: "PZ-17",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-17"
            },
            {
                reto: 12,
                id: "R12-AvFallas-de",
                tipo: "opcion",
                pregunta: "Erinnern Sie sich, welches Tier das Wappen von Valencia krönt?",
                opciones: ["Fledermaus","Drache","Löwe"],
                correctas: ["Fledermaus"],
                multiple: false
            },
            {
                reto: 13,
                id: "R13-AvFallas-de",
                tipo: "opcion-multiple",
                pregunta: "Über dem Haupteingang, in einem Rundbogen, repräsentieren allegorische Figuren die fünf Kontinente. Was trägt die mittlere Figur?",
                opciones: ["Eine Fackel","Ein Schwert","Eine Krone"],
                correctas: ["Eine Fackel","Ein Schwert"],
                multiple: true
            },
            {
                reto: 14,
                id: "R14-AvFallas-de",
                tipo: "opcion",
                pregunta: "Was trägt die Figur in der Hand?",
                opciones: ["Eine Waage","Ein Buch","Eine Feder"],
                correctas: ["Eine Waage"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-AvFallas-de",
                tipo: "opcion",
                pregunta: "Suchen Sie das Glasfenster mit den Farben der valencianischen Senyera in der Fassade des Gebäudes. Können Sie bestimmen, welche Form es hat?",
                opciones: ["Viereckig","Rund","Dreieckig"],
                correctas: ["Rund"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-AvFallas-de",
                tipo: "opcion-multiple",
                pregunta: "Was hält die Jungfrau in ihrer Hand?",
                opciones: ["Einen Rosenkranz","Ein Kind","Eine Krone"],
                correctas: ["Einen Rosenkranz","Ein Kind"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-AvFallas-de",
                tipo: "opcion",
                pregunta: "Was übergibt der Engel dem Kind?",
                opciones: ["Eine Taube", "Eine Weltkugel", "Nahrungsmittel"],
                correctas: ["Eine Weltkugel"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 19,
                id: "R19-AvFallas-de",
                tipo: "opcion",
                pregunta: "Was hält die Figur in ihren Händen?",
                opciones: ["Einen Schild", "Eine Muschel", "Einen Krug", "Ein Schwert"],
                correctas: ["Eine Muschel"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        zh: [
            // Array de retos AventuraFallas ZH
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-AvFallas-zh",
                tipo: "opcion",
                pregunta: "使用València be Guides可以进行多少次冒险？",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-AvFallas-zh",
                tipo: "opcion",
                pregunta: "现在是开始冒险的好时机吗？",
                opciones: ["是", "否"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-AvFallas-zh",
                tipo: "opcion",
                pregunta: "这是您的第一个挑战，很简单。您能告诉我这座城楼叫什么名字吗？",
                opciones: ["Torres de Quart","Torres de Serranos","Torre del Miguelete","Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-AvFallas-zh",
                tipo: "opcion",
                pregunta: "城楼顶端飘扬着巴伦西亚的旗帜。它的颜色有红色、黄色，还有……什么颜色？",
                opciones: ["紫色","绿色","蓝色"],
                correctas: ["蓝色"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-AvFallas-zh",
                tipo: "texto",
                pregunta: "您能告诉我这条街的名字吗？",
                correctas: ["Calle Muro de Santa Ana"]
            },
            {
                reto: 6,
                id: "R6-AvFallas-zh",
                tipo: "opcion",
                pregunta: "圣劳伦斯手里拿着什么？",
                opciones: ["一只鸽子","一把勺子","一个烤架"],
                correctas: ["一个烤架"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-AvFallas-zh",
                tipo: "opcion",
                pregunta: "海神尼普顿用哪只手拿着丰饶角？",
                opciones: ["左手","右手"],
                correctas: ["右手"],
                multiple: false
            },
            {
                reto: 8,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 9,
                id: "R9-AvFallas-zh",
                tipo: "opcion",
                pregunta: "您能判断巴伦西亚的Torre del Miguelete钟楼是什么几何形状吗？",
                opciones: ["六边形","八边形","四边形"],
                correctas: ["八边形"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-AvFallas-zh",
                tipo: "texto",
                pregunta: "您能看到几扇窗户？",
                correctas: ["?"]
            },
            {
                reto: 11,
                id: "PZ-17",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-17"
            },
            {
                reto: 12,
                id: "R12-AvFallas-zh",
                tipo: "opcion",
                pregunta: "您还记得巴伦西亚市徽顶上是什么动物吗？",
                opciones: ["蝙蝠","龙","狮子"],
                correctas: ["蝙蝠"],
                multiple: false
            },
            {
                reto: 13,
                id: "R13-AvFallas-zh",
                tipo: "opcion-multiple",
                pregunta: "主入口上方的半圆拱内，寓意人物代表着五大洲。中央的人物拿着什么？",
                opciones: ["一支火炬","一把剑","一顶王冠"],
                correctas: ["一支火炬","一把剑"],
                multiple: true
            },
            {
                reto: 14,
                id: "R14-AvFallas-zh",
                tipo: "opcion",
                pregunta: "这尊雕像手里拿着什么？",
                opciones: ["一架天平", "一本书", "一支羽毛笔"],
                correctas: ["一架天平"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-AvFallas-zh",
                tipo: "opcion",
                pregunta: "请在建筑的立面上寻找带有巴伦西亚Senyera旗帜颜色的彩色玻璃窗。您能看出它是什么形状吗？",
                opciones: ["四边形","圆形","三角形"],
                correctas: ["圆形"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-AvFallas-zh",
                tipo: "opcion-multiple",
                pregunta: "圣母手中拿着什么？",
                opciones: ["一串念珠", "一个孩子", "一顶王冠"],
                correctas: ["一串念珠", "一个孩子"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-AvFallas-zh",
                tipo: "opcion",
                pregunta: "天使把什么交给孩子？",
                opciones: ["一只鸽子","一个宝球","食物"],
                correctas: ["一个宝球"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 19,
                id: "R19-AvFallas-zh",
                tipo: "opcion",
                pregunta: "雕像手里拿着什么？",
                opciones: ["一面盾牌", "一枚贝壳", "一只水罐", "一把剑"],
                correctas: ["一枚贝壳"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        pl: [
            // Array de retos AventuraFallas PL
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-AvFallas-pl",
                tipo: "opcion",
                pregunta: "Ile przygód można przeżyć z València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-AvFallas-pl",
                tipo: "opcion",
                pregunta: "Czy to dobry moment, aby rozpocząć przygodę?",
                opciones: ["Tak", "Nie"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-AvFallas-pl",
                tipo: "opcion",
                pregunta: "Oto pierwsze z wyzwań; to jest łatwiutkie. Czy potrafią Państwo powiedzieć, jak nazywają się te wieże?",
                opciones: ["Torres de Quart","Torres de Serranos","Torre del Miguelete","Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-AvFallas-pl",
                tipo: "opcion",
                pregunta: "Na szczycie wież powiewa flaga Walencji. Jej kolory to czerwony, żółty i… jaki jeszcze?",
                opciones: ["Fioletowy","Zielony","Niebieski"],
                correctas: ["Niebieski"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-AvFallas-pl",
                tipo: "texto",
                pregunta: "Czy potrafią Państwo podać nazwę tej ulicy?",
                correctas: ["Calle Muro de Santa Ana"]
            },
            {
                reto: 6,
                id: "R6-AvFallas-pl",
                tipo: "opcion",
                pregunta: "Co trzyma w ręce święty Wawrzyniec?",
                opciones: ["Gołąb","Łyżka","Ruszt"],
                correctas: ["Ruszt"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-AvFallas-pl",
                tipo: "opcion",
                pregunta: "W której ręce Neptun trzyma róg obfitości?",
                opciones: ["W lewej", "W prawej"],
                correctas: ["W prawej"],
                multiple: false
            },
            {
                reto: 8,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 9,
                id: "R9-AvFallas-pl",
                tipo: "opcion",
                pregunta: "Czy potrafią Państwo określić, jaki kształt ma Torre del Miguelete w Walencji?",
                opciones: ["Sześciokątny", "Ośmiokątny", "Czworokątny"],
                correctas: ["Ośmiokątny"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-AvFallas-pl",
                tipo: "texto",
                pregunta: "Ile okien widać?",
                correctas: ["?"]
            },
            {
                reto: 11,
                id: "PZ-17",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-17"
            },
            {
                reto: 12,
                id: "R12-AvFallas-pl",
                tipo: "opcion",
                pregunta: "Czy pamiętają Państwo, jakie zwierzę wieńczy herb Walencji?",
                opciones: ["Nietoperz","Smok","Lew"],
                correctas: ["Nietoperz"],
                multiple: false
            },
            {
                reto: 13,
                id: "R13-AvFallas-pl",
                tipo: "opcion-multiple",
                pregunta: "Nad głównym wejściem, w łuku półkolistym, alegoryczne postacie przedstawiają pięć kontynentów. Co trzyma środkowa postać?",
                opciones: ["Pochodnia","Miecz","Korona"],
                correctas: ["Pochodnia","Miecz"],
                multiple: true
            },
            {
                reto: 14,
                id: "R14-AvFallas-pl",
                tipo: "opcion",
                pregunta: "Co trzyma postać w ręce?",
                opciones: ["Waga","Książka","Pióro"],
                correctas: ["Waga"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-AvFallas-pl",
                tipo: "opcion",
                pregunta: "Proszę odszukać na fasadzie budynku witraż w barwach walenckiej flagi, zwanej Senyera. Czy potrafią Państwo określić, jaki ma kształt?",
                opciones: ["Czworokątny","Okrągły","Trójkątny"],
                correctas: ["Okrągły"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-AvFallas-pl",
                tipo: "opcion-multiple",
                pregunta: "Co trzyma w ręce Matka Boska?",
                opciones: ["Różaniec","Dziecko","Korona"],
                correctas: ["Różaniec","Dziecko"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-AvFallas-pl",
                tipo: "opcion",
                pregunta: "Co anioł daje dziecku?",
                opciones: ["Gołąb","Kula","Jedzenie"],
                correctas: ["Kula"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 19,
                id: "R19-AvFallas-pl",
                tipo: "opcion",
                pregunta: "Co trzyma w rękach ta postać?",
                opciones: ["Tarcza", "Muszla", "Dzban", "Miecz"],
                correctas: ["Muszla"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        pt: [
            // Array de retos AventuraFallas PT
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-AvFallas-pt",
                tipo: "opcion",
                pregunta: "Quantas aventuras podem ser feitas com València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-AvFallas-pt",
                tipo: "opcion",
                pregunta: "É um bom momento para começar a sua aventura?",
                opciones: ["Sim", "Não"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-AvFallas-pt",
                tipo: "opcion",
                pregunta: "Aqui vai o primeiro dos seus desafios; este é muito fácil. Saberia dizer-me como se chamam estas torres?",
                opciones: ["Torres de Quart","Torres de Serranos","Torre del Miguelete","Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-AvFallas-pt",
                tipo: "opcion",
                pregunta: "No cimo das torres ondeia a bandeira de Valência. As suas cores são o vermelho, o amarelo e… qual mais?",
                opciones: ["Violeta","Verde","Azul"],
                correctas: ["Azul"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-AvFallas-pt",
                tipo: "texto",
                pregunta: "Saberia dizer-me o nome da rua?",
                correctas: ["Calle Muro de Santa Ana"]
            },
            {
                reto: 6,
                id: "R6-AvFallas-pt",
                tipo: "opcion",
                pregunta: "O que tem São Lourenço na mão?",
                opciones: ["Uma pomba", "Uma colher", "Uma grelha"],
                correctas: ["Uma grelha"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-AvFallas-pt",
                tipo: "opcion",
                pregunta: "Com que mão segura Neptuno a cornucópia da abundância?",
                opciones: ["Esquerda","Direita"],
                correctas: ["Direita"],
                multiple: false
            },
            {
                reto: 8,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 9,
                id: "R9-AvFallas-pt",
                tipo: "opcion",
                pregunta: "Saberia determinar que geometria tem a Torre del Miguelete de Valência?",
                opciones: ["Hexagonal","Octogonal","Quadrangular"],
                correctas: ["Octogonal"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-AvFallas-pt",
                tipo: "texto",
                pregunta: "Quantas janelas pode ver?",
                correctas: ["?"]
            },
            {
                reto: 11,
                id: "PZ-17",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-17"
            },
            {
                reto: 12,
                id: "R12-AvFallas-pt",
                tipo: "opcion",
                pregunta: "Lembra-se de qual é o animal que coroa o escudo de Valência?",
                opciones: ["Morcego","Dragão","Leão"],
                correctas: ["Morcego"],
                multiple: false
            },
            {
                reto: 13,
                id: "R13-AvFallas-pt",
                tipo: "opcion-multiple",
                pregunta: "Sobre a entrada principal, num arco de volta inteira, figuras alegóricas representam os cinco continentes. O que segura a figura central?",
                opciones: ["Uma tocha", "Uma espada", "Uma coroa"],
                correctas: ["Uma tocha", "Uma espada"],
                multiple: true
            },
            {
                reto: 14,
                id: "R14-AvFallas-pt",
                tipo: "opcion",
                pregunta: "O que tem a figura na mão?",
                opciones: ["Uma balança","Um livro","Uma pena"],
                correctas: ["Uma balança"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-AvFallas-pt",
                tipo: "opcion",
                pregunta: "Procure o vitral com as cores da Senyera valenciana na fachada do edifício. Saberia determinar que forma tem?",
                opciones: ["Quadrangular","Redonda","Triangular"],
                correctas: ["Redonda"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-AvFallas-pt",
                tipo: "opcion-multiple",
                pregunta: "O que segura a Virgem na mão?",
                opciones: ["Um rosário", "Um menino", "Uma coroa"],
                correctas: ["Um rosário", "Um menino"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-AvFallas-pt",
                tipo: "opcion",
                pregunta: "O que entrega o anjo ao menino?",
                opciones: ["Uma pomba","Um orbe","Alimentos"],
                correctas: ["Um orbe"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 19,
                id: "R19-AvFallas-pt",
                tipo: "opcion",
                pregunta: "O que segura a figura com as mãos?",
                opciones: ["Um escudo", "Uma concha", "Um jarro", "Uma espada"],
                correctas: ["Uma concha"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        ru: [
            // Array de retos AventuraFallas RU
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-AvFallas-ru",
                tipo: "opcion",
                pregunta: "Сколько приключений можно совершить с València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-AvFallas-ru",
                tipo: "opcion",
                pregunta: "Сейчас хорошее время для начала приключения?",
                opciones: ["Да", "Нет"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-AvFallas-ru",
                tipo: "opcion",
                pregunta: "Вот и первое задание; оно совсем простое. Сможете сказать, как называются эти башни?",
                opciones: ["Torres de Quart","Torres de Serranos","Torre del Miguelete","Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-AvFallas-ru",
                tipo: "opcion",
                pregunta: "На вершине башен развевается флаг Валенсии. Его цвета — красный, жёлтый и… какой ещё?",
                opciones: ["Фиолетовый", "Зелёный", "Синий"],
                correctas: ["Синий"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-AvFallas-ru",
                tipo: "texto",
                pregunta: "Сможете сказать, как называется эта улица?",
                correctas: ["Calle Muro de Santa Ana"]
            },
            {
                reto: 6,
                id: "R6-AvFallas-ru",
                tipo: "opcion",
                pregunta: "Что держит в руке святой Лаврентий?",
                opciones: ["Голубь", "Ложка", "Решётка для жарки"],
                correctas: ["Решётка для жарки"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-AvFallas-ru",
                tipo: "opcion",
                pregunta: "В какой руке Нептун держит рог изобилия?",
                opciones: ["В левой", "В правой"],
                correctas: ["В правой"],
                multiple: false
            },
            {
                reto: 8,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 9,
                id: "R9-AvFallas-ru",
                tipo: "opcion",
                pregunta: "Сможете определить, какой формы башня Torre del Miguelete в Валенсии?",
                opciones: ["Шестиугольная","Восьмиугольная","Четырёхугольная"],
                correctas: ["Восьмиугольная"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-AvFallas-ru",
                tipo: "texto",
                pregunta: "Сколько окон вы видите?",
                correctas: ["?"]
            },
            {
                reto: 11,
                id: "PZ-17",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-17"
            },
            {
                reto: 12,
                id: "R12-AvFallas-ru",
                tipo: "opcion",
                pregunta: "Помните, какое животное венчает герб Валенсии?",
                opciones: ["Летучая мышь","Дракон","Лев"],
                correctas: ["Летучая мышь"],
                multiple: false
            },
            {
                reto: 13,
                id: "R13-AvFallas-ru",
                tipo: "opcion-multiple",
                pregunta: "Над главным входом, в полуциркульной арке, аллегорические фигуры изображают пять континентов. Что держит центральная фигура?",
                opciones: ["Факел","Меч","Корона"],
                correctas: ["Факел","Меч"],
                multiple: true
            },
            {
                reto: 14,
                id: "R14-AvFallas-ru",
                tipo: "opcion",
                pregunta: "Что держит в руке эта фигура?",
                opciones: ["Весы","Книга","Перо"],
                correctas: ["Весы"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-AvFallas-ru",
                tipo: "opcion",
                pregunta: "Найдите на фасаде здания витраж в цветах валенсийской Senyera. Сможете определить, какой он формы?",
                opciones: ["Четырёхугольная","Круглая","Треугольная"],
                correctas: ["Круглая"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-AvFallas-ru",
                tipo: "opcion-multiple",
                pregunta: "Что Богоматерь держит в руке?",
                opciones: ["Чётки", "Младенец", "Корона"],
                correctas: ["Чётки", "Младенец"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-AvFallas-ru",
                tipo: "opcion",
                pregunta: "Что ангел передаёт младенцу?",
                opciones: ["Голубь","Держава","Еда"],
                correctas: ["Держава"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 19,
                id: "R19-AvFallas-ru",
                tipo: "opcion",
                pregunta: "Что держит фигура в руках?",
                opciones: ["Щит", "Раковина", "Кувшин", "Меч"],
                correctas: ["Раковина"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        uk: [
            // Array de retos AventuraFallas UK
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-AvFallas-uk",
                tipo: "opcion",
                pregunta: "Скільки пригод можна здійснити з València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-AvFallas-uk",
                tipo: "opcion",
                pregunta: "Чи зараз гарний момент для початку пригоди?",
                opciones: ["Так", "Ні"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-AvFallas-uk",
                tipo: "opcion",
                pregunta: "Ось і перше завдання; воно зовсім просте. Зможете сказати, як називаються ці вежі?",
                opciones: ["Torres de Quart","Torres de Serranos","Torre del Miguelete","Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "R4-AvFallas-uk",
                tipo: "opcion",
                pregunta: "На вершині веж майорить прапор Валенсії. Його кольори — червоний, жовтий і… який ще?",
                opciones: ["Фіолетовий", "Зелений", "Синій"],
                correctas: ["Синій"],
                multiple: false
            },
            {
                reto: 5,
                id: "R5-AvFallas-uk",
                tipo: "texto",
                pregunta: "Зможете сказати, як називається ця вулиця?",
                correctas: ["Calle Muro de Santa Ana"]
            },
            {
                reto: 6,
                id: "R6-AvFallas-uk",
                tipo: "opcion",
                pregunta: "Що тримає в руці святий Лаврентій?",
                opciones: ["Голуб", "Ложка", "Решітка для смаження"],
                correctas: ["Решітка для смаження"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-AvFallas-uk",
                tipo: "opcion",
                pregunta: "У якій руці Нептун тримає ріг достатку?",
                opciones: ["У лівій", "У правій"],
                correctas: ["У правій"],
                multiple: false
            },
            {
                reto: 8,
                id: "PZ-01",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-01"
            },
            {
                reto: 9,
                id: "R9-AvFallas-uk",
                tipo: "opcion",
                pregunta: "Зможете визначити, якої форми вежа Torre del Miguelete у Валенсії?",
                opciones: ["Шестикутна","Восьмикутна","Чотирикутна"],
                correctas: ["Восьмикутна"],
                multiple: false
            },
            {
                reto: 10,
                id: "R10-AvFallas-uk",
                tipo: "texto",
                pregunta: "Скільки вікон ви бачите?",
                correctas: ["?"]
            },
            {
                reto: 11,
                id: "PZ-17",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-17"
            },
            {
                reto: 12,
                id: "R12-AvFallas-uk",
                tipo: "opcion",
                pregunta: "Пам'ятаєте, яка тварина вінчає герб Валенсії?",
                opciones: ["Кажан","Дракон","Лев"],
                correctas: ["Кажан"],
                multiple: false
            },
            {
                reto: 13,
                id: "R13-AvFallas-uk",
                tipo: "opcion-multiple",
                pregunta: "Над головним входом, у напівциркульній арці, алегоричні постаті зображають п'ять континентів. Що тримає центральна постать?",
                opciones: ["Смолоскип", "Меч", "Корона"],
                correctas: ["Смолоскип", "Меч"],
                multiple: true
            },
            {
                reto: 14,
                id: "R14-AvFallas-uk",
                tipo: "opcion",
                pregunta: "Що тримає в руці ця постать?",
                opciones: ["Терези","Книга","Перо"],
                correctas: ["Терези"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-AvFallas-uk",
                tipo: "opcion",
                pregunta: "Знайдіть на фасаді будівлі вітраж у кольорах валенсійської Senyera. Зможете визначити, якої він форми?",
                opciones: ["Чотирикутна","Кругла","Трикутна"],
                correctas: ["Кругла"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-AvFallas-uk",
                tipo: "opcion-multiple",
                pregunta: "Що Богородиця тримає в руці?",
                opciones: ["Вервиця", "Немовля", "Корона"],
                correctas: ["Вервиця", "Немовля"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-AvFallas-uk",
                tipo: "opcion",
                pregunta: "Що ангел передає немовляті?",
                opciones: ["Голуб", "Куля-держава", "Їжа"],
                correctas: ["Куля-держава"],
                multiple: false
            },
            {
                reto: 18,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 19,
                id: "R19-AvFallas-uk",
                tipo: "opcion",
                pregunta: "Що тримає постать у руках?",
                opciones: ["Щит", "Мушля", "Глечик", "Меч"],
                correctas: ["Мушля"],
                multiple: false
            },
            {
                reto: 20,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ]
    },
    Aventura34km: {
        es: [
            // Array de retos Aventura34km ESPAÑOL
            {
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
            {
                reto: 1,
                id: "R1-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Cuántas aventuras pueden hacerse con València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 2,
                id: "R2-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Es buen momento para comenzar su aventura?",
                opciones: ["Sí", "No"],
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 3,
                id: "R3-Av34km-es",
                tipo: "opcion",
                pregunta: "Aquí va el primero de sus retos, este es facilito. ¿Sabría decirme cómo se llaman estas torres?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
            {
                reto: 4,
                id: "PZ-19",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-19"
            },
            {
                reto: 5,
                id: "R5-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Sabría decirme cómo se llaman estas fiestas populares de Valencia?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
            {
                reto: 6,
                id: "R6-Av34km-es",
                tipo: "opcion",
                pregunta: "La naturaleza ha esculpido el escudo de Valencia. ¿Qué puede verse arriba?",
                opciones: ["Un escudo", "Un murciélago", "Un dragón"],
                correctas: ["Un murciélago"],
                multiple: false
            },
            {
                reto: 7,
                id: "R7-Av34km-es",
                tipo: "texto",
                pregunta: "¿Sabría adivinar cuántos peldaños tiene?",
                correctas: ["16"],
                multiple: false
            },
            {
                reto: 8,
                id: "R8-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Qué tipo de árboles puede tocar ahora mismo?",
                opciones: ["Olivos","Naranjos", "Palmeras"],
                correctas: ["Palmeras"],
                multiple: false
            },
            {
                reto: 9,
                id: "R9-Av34km-es",
                tipo: "texto",
                pregunta: "¿Sabría decirme el precio para acceder a esta atracción?",
                correctas: ["Gratis"],
                multiple: false
            },
            {
                reto: 10,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
            {
                reto: 11,
                id: "R11-Av34km-es",
                tipo: "opcion",
                pregunta: "¿De cuántos monumentos se compone la Ciudad de las Artes y de las Ciencias?",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 12,
                id: "R12-Av34km-es",
                tipo: "opcion",
                pregunta: "¿De qué está hecha la horchata?",
                opciones: ["Chufa", "Cebada", "Arroz"],
                correctas: ["Chufa"],
                multiple: false
            },
            {
                reto: 13,
                id: "R13-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Qué rodea la base del puente?",
                opciones: ["Agua", "Hierba", "Patos"],
                correctas: ["Agua"],
                multiple: false
            },
            {
                reto: 14,
                id: "R14-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Recuerda qué animal corona el escudo de Valencia?",
                opciones: ["Murciélago", "Dragón", "León"],
                correctas: ["Murciélago"],
                multiple: false
            },
            {
                reto: 15,
                id: "R15-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Qué puede verse en la locomotora?",
                opciones: ["Un dragón", "Una estrella", "Una fecha"],
                correctas: ["Una estrella"],
                multiple: false
            },
            {
                reto: 16,
                id: "R16-Av34km-es",
                tipo: "opcion-multiple",
                pregunta: "¿Qué elementos pueden verse en esta escena?",
                opciones: ["Un fallero y una fallera", "Naranjas", "Uva"],
                correctas: ["Un fallero y una fallera", "Naranjas", "Uva"],
                multiple: true
            },
            {
                reto: 17,
                id: "R17-Av34km-es",
                tipo: "opcion-multiple",
                pregunta: "¿Qué puede ser?",
                opciones: ["Pan de hogaza", "Cangrejos", "Manzanas"],
                correctas: ["Pan de hogaza", "Cangrejos"],
                multiple: true
            },
            {
                reto: 18,
                id: "R18-Av34km-es",
                tipo: "texto",
                pregunta: "¿Cuántos animales puede contar? Fíjese: entre ellos hay vacas, cerdos…",
                correctas: ["?"]
            },
            {
                reto: 19,
                id: "PZ-20",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-20"
            },
            {
                reto: 20,
                id: "R20-Av34km-es",
                tipo: "texto",
                pregunta: "¿Cuántos pisos tiene este monumento, contando la planta baja?",
                correctas: ["4"]
            },
            {
                reto: 21,
                id: "R21-Av34km-es",
                tipo: "opcion",
                pregunta: "¡Preste atención a la fachada de la primera torre! ¿Qué fruta cítrica natural de Valencia decora la fachada?",
                opciones: ["Limones", "Pomelos", "Naranjas"],
                correctas: ["Naranjas"],
                multiple: false
            },
            {
                reto: 22,
                id: "R22-Av34km-es",
                tipo: "texto",
                pregunta: "¿Puede encontrar su idioma?",
                correctas: ["¿Sí? ¿No?"]
            },
            {
                reto: 23,
                id: "R23-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Recuerda qué animal corona el escudo municipal?",
                opciones: ["Un dragón", "Un murciélago", "Un caballo"],
                correctas: ["Un murciélago"],
                multiple: false
            },
            {
                reto: 24,
                id: "R24-Av34km-es",
                tipo: "opcion-multiple",
                pregunta: "Sobre la entrada principal, en un arco de medio punto, figuras alegóricas representan a los cinco continentes. ¿Qué porta la figura central?",
                opciones: ["Una antorcha", "Una espada", "Una corona"],
                correctas: ["Una antorcha", "Una espada"],
                multiple: true
            },
            {
                reto: 25,
                id: "R25-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Qué porta la figura en la mano?",
                opciones: ["Una balanza", "Un libro", "Una pluma"],
                correctas: ["Una balanza"],
                multiple: false
            },
            {
                reto: 26,
                id: "R26-Av34km-es",
                tipo: "texto",
                pregunta: "¿Cuántas plantas tiene el edificio, contando la planta baja?",
                correctas: ["10"]
            },
            {
                reto: 27,
                id: "R27-Av34km-es",
                tipo: "opcion",
                pregunta: "Busque la vidriera con los colores de la Senyera valenciana en la fachada del edificio. ¿Sabría determinar qué forma tiene?",
                opciones: ["Cuadrangular", "Redonda", "Triangular"],
                correctas: ["Redonda"],
                multiple: false
            },
            {
                reto: 28,
                id: "R28-Av34km-es",
                tipo: "opcion-multiple",
                pregunta: "¿Qué sostiene la Virgen en su mano?",
                opciones: ["Un rosario", "Un niño", "Una corona"],
                correctas: ["Un rosario", "Un niño"],
                multiple: true
            },
            {
                reto: 29,
                id: "R29-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Qué le entrega el ángel al niño?",
                opciones: ["Una paloma", "Un orbe", "Alimentos"],
                correctas: ["Un orbe"],
                multiple: false
            },
            {
                reto: 30,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
            {
                reto: 31,
                id: "R31-Av34km-es",
                tipo: "opcion-multiple",
                pregunta: "El barquero que rema a contracorriente.",
                opciones: ["Un hombre con rostro triste manejando un pequeño bote de madera escapa a contracorriente de un monstruo."],
                correctas: ["Un hombre con rostro triste manejando un pequeño bote de madera escapa a contracorriente de un monstruo."],
                multiple: true
            },
            {
                reto: 32,
                id: "R32-Av34km-es",
                tipo: "opcion-multiple",
                pregunta: "Un árbol muerto, símbolo del pecado, se ve entre las dos hojas de la puerta y cumple la función de parteluz.",
                opciones: ["Observe en la copa del árbol cómo 4 hombres desnudos se azotan entre sí."],
                correctas: ["Observe en la copa del árbol cómo 4 hombres desnudos se azotan entre sí."],
                multiple: true
            },
            {
                reto: 33,
                id: "R33-Av34km-es",
                tipo: "opcion-multiple",
                pregunta: "A la derecha, un ángel que muestra su pene y...",
                opciones: ["se dispone a introducirlo en un jarrón que sostiene con la otra mano. Algo extraño e inusual, ¿no le parece?"],
                correctas: ["se dispone a introducirlo en un jarrón que sostiene con la otra mano. Algo extraño e inusual, ¿no le parece?"],
                multiple: true
            },
            {
                reto: 34,
                id: "R34-Av34km-es",
                tipo: "opcion-multiple",
                pregunta: "En el centro, el barbudo y el león:",
                opciones: ["Original y contradictoria escena en la cual el manso es precisamente el león y no el anciano barbudo."],
                correctas: ["Original y contradictoria escena en la cual el manso es precisamente el león y no el anciano barbudo."],
                multiple: true
            },
            {
                reto: 35,
                id: "R35-Av34km-es",
                tipo: "opcion-multiple",
                pregunta: "¡Aquí va un reto extra! ¡Busque al fornicador de la Lonja!",
                opciones: ["En una de sus ventanas hallará a un hombre tallado: no se le advierte la cabeza, pero sí los genitales, y muy claramente."],
                correctas: ["En una de sus ventanas hallará a un hombre tallado: no se le advierte la cabeza, pero sí los genitales, y muy claramente."],
                multiple: true
            },
            {
                reto: 36,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
            {
                reto: 37,
                id: "R37-Av34km-es",
                tipo: "texto",
                pregunta: "¿Cuánto mide la entrada del edificio estrecho?",
                correctas: ["1,07 metros"]
            },
            {
                reto: 38,
                id: "R38-Av34km-es",
                tipo: "opcion-multiple",
                pregunta: "Tres arcos ciegos: dos de ellos son lisos y el tercero se dejó sin enlucir. ¿Qué puede verse en ese arco sin enlucir?",
                opciones: ["Un rostro", "Un torso", "Una gárgola"],
                correctas: ["Un rostro", "Un torso"],
                multiple: true
            },
            {
                reto: 39,
                id: "R39-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Qué hay en lo más alto de la torre barroca de Santa Catalina?",
                opciones: ["Una cruz", "El sol", "Una paloma"],
                correctas: ["Una cruz"],
                multiple: false
            },
            {
                reto: 40,
                id: "R40-Av34km-es",
                tipo: "texto",
                pregunta: "¿De qué color son las tejas de la cúpula de la torre barroca de Santa Catalina?",
                correctas: ["Marrones"]
            },
            {
                reto: 41,
                id: "R41-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Sabría determinar qué geometría tiene la Torre del Miguelete de Valencia?",
                opciones: ["Hexagonal", "Octogonal", "Cuadrangular"],
                correctas: ["Octogonal"],
                multiple: false
            },
            {
                reto: 42,
                id: "R42-Av34km-es",
                tipo: "texto",
                pregunta: "¿Cuántas ventanas puede ver?",
                correctas: ["?"]
            },
            {
                reto: 43,
                id: "R43-Av34km-es",
                tipo: "opcion-multiple",
                pregunta: "¿Qué se puede ver a más de 35 metros de altura en lo alto de la portada barroca?",
                opciones: ["Una esfera", "Un murciélago", "Una cruz", "Un caballo"],
                correctas: ["Una esfera", "Una cruz"],
                multiple: true
            },
            {
                reto: 44,
                id: "R44-Av34km-es",
                tipo: "texto",
                pregunta: "¿Cuántos arcos componen la puerta?",
                correctas: ["6"],
                multiple: false
            },
            {
                reto: 45,
                id: "R45-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Qué figura esculpida puede verse en el marco del retablo?",
                opciones: ["Un dragón", "Un murciélago", "Una corona"],
                correctas: ["Una corona"],
                multiple: false
            },
            {
                reto: 46,
                id: "R46-Av34km-es",
                tipo: "opcion-multiple",
                pregunta: "¿Qué puede verse dentro?",
                opciones: ["Un altar", "Una bandera", "Una espada"],
                correctas: ["Un altar", "Una bandera"],
                multiple: true
            },
            {
                reto: 47,
                id: "R47-Av34km-es",
                tipo: "texto",
                pregunta: "Sobre esta puerta hay una placa conmemorativa. ¿En qué año fue expuesta dicha placa?",
                correctas: ["1952"]
            },
            {
                reto: 48,
                id: "R48-Av34km-es",
                tipo: "texto",
                pregunta: "¿En qué año se edificó esta finca? ¡Pista! Mire en la parte superior de la fachada.",
                correctas: ["1906"]
            },
            {
                reto: 49,
                id: "R49-Av34km-es",
                tipo: "opcion",
                pregunta: "Mirando la imagen de San Valero, ¿qué artefacto podría decirnos que estuvo preso?",
                opciones: ["Las cadenas", "El libro", "Su cara triste"],
                correctas: ["Las cadenas"],
                multiple: false
            },
            {
                reto: 50,
                id: "R50-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Qué puede verse dentro?",
                opciones: ["Una plaza de toros", "Unos baños romanos", "Una estación de metro"],
                correctas: ["Unos baños romanos"],
                multiple: false
            },
            {
                reto: 51,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
            {
                reto: 52,
                id: "R52-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Sabría determinar qué geometría tiene?",
                opciones: ["Hexagonal", "Octogonal", "Cuadrangular"],
                correctas: ["Octogonal"],
                multiple: false
            },
            {
                reto: 53,
                id: "R53-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Con qué mano sujeta Neptuno la cornucopia de la abundancia?",
                opciones: ["Izquierda", "Derecha"],
                correctas: ["Derecha"],
                multiple: false
            },
            {
                reto: 54,
                id: "R54-Av34km-es",
                tipo: "texto",
                pregunta: "¿Cuántas figuras rodean la fuente?",
                correctas: ["8"]
            },
            {
                reto: 55,
                id: "R55-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Cuál de las dos torres del Palacio de la Generalitat cree que es la más nueva: la de la plaza o esta que tiene delante ahora?",
                opciones: ["La de la plaza", "Esta que tiene delante"],
                correctas: ["Esta que tiene delante"],
                multiple: false
            },
            {
                reto: 56,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
            {
                reto: 57,
                id: "R57-Av34km-es",
                tipo: "opcion-multiple",
                pregunta: "¿Qué puede verse en este panel cerámico? ¿Son calaveras? ¿Es una cruz? ¿Hay también una paloma?",
                opciones: ["Calaveras", "Palomas", "Cruz"],
                correctas: ["Calaveras", "Cruz"],
                multiple: true
            },
            {
                reto: 58,
                id: "R58-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Cuántas campanas alberga esta torre?",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
            {
                reto: 59,
                id: "R59-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Qué sujeta la figura con sus manos?",
                opciones: ["Un escudo", "Una concha", "Una jarra", "Una espada"],
                correctas: ["Una concha"],
                multiple: false
            },
            {
                reto: 60,
                id: "R60-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Qué dirección toma la senda establecida?",
                opciones: ["Norte", "Sur", "Este", "Oeste"],
                correctas: ["Norte"],
                multiple: false
            },
            {
                reto: 61,
                id: "R61-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Cuántas puertas tenía la antigua muralla árabe de Balansiya?",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
            {
                reto: 62,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
            {
                reto: 63,
                id: "R63-Av34km-es",
                tipo: "opcion",
                pregunta: "Encima del dintel de la puerta resalta el escudo de la Orden del Carmen. ¿Qué corona el escudo?",
                opciones: ["Una corona", "Una cruz", "Una estrella"],
                correctas: ["Una corona"],
                multiple: false
            },
            {
                reto: 64,
                id: "R64-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Qué porta la Virgen en brazos?",
                opciones: ["Un corazón", "Una paloma", "El Niño Jesús"],
                correctas: ["El Niño Jesús"],
                multiple: false
            },
            {
                reto: 65,
                id: "R65-Av34km-es",
                tipo: "opcion-multiple",
                pregunta: "¿Qué porta Santa Teresa en sus manos?",
                opciones: ["Una pluma", "Una espada", "Un libro", "Una jarra"],
                correctas: ["Una pluma", "Un libro"],
                multiple: true
            },
            {
                reto: 66,
                id: "R66-Av34km-es",
                tipo: "texto",
                pregunta: "¿Cuánto cuesta la entrada a este museo?",
                correctas: ["Gratis"],
                multiple: false
            },
            {
                reto: 67,
                id: "R67-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Cuántos gatos pueden verse representados en el panel?",
                opciones: ["3", "4", "5"],
                correctas: ["4"],
                multiple: false
            },
            {
                reto: 68,
                id: "R68-Av34km-es",
                tipo: "texto",
                pregunta: "¿Qué altura marca este panel?",
                correctas: ["1,90 metros"],
                multiple: false
            },
            {
                reto: 69,
                id: "R69-Av34km-es",
                tipo: "texto",
                pregunta: "¿Qué año indica el panel superior?",
                correctas: ["2100"],
                multiple: false
            },
            {
                reto: 70,
                id: "R70-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Qué corona el escudo?",
                opciones: ["Una corona", "Un murciélago", "Un dragón"],
                correctas: ["Una corona"],
                multiple: false
            },
            {
                reto: 71,
                id: "R71-Av34km-es",
                tipo: "texto",
                pregunta: "¿Cuántas perforaciones de proyectiles puede contabilizar?",
                correctas: ["?"]
            },
            {
                reto: 72,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
            {
                reto: 73,
                id: "R73-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Qué forma tiene la fuente?",
                opciones: ["Concha", "Pez", "Persona"],
                correctas: ["Persona"],
                multiple: false
            },
            {
                reto: 74,
                id: "R74-Av34km-es",
                tipo: "texto",
                pregunta: "¿En qué año comenzaron las obras? ¡Mire en la fachada!",
                correctas: ["1400"]
            },
            {
                reto: 75,
                id: "R75-Av34km-es",
                tipo: "texto",
                pregunta: "¿Sabría decirme el año de su última rehabilitación? ¡Seguro que ya lo ha visto!",
                correctas: ["2012"]
            },
            {
                reto: 76,
                id: "R76-Av34km-es",
                tipo: "texto",
                pregunta: "¿En qué año se realizaron esas obras? ¿Necesita una pista? Mire en la fachada del edificio.",
                correctas: ["1756"],
                multiple: false
            },
            {
                reto: 77,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
            {
                reto: 78,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
            {
                reto: 79,
                id: "R79-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Sabría decirme el nombre de este antiguo río?",
                opciones: ["Turia", "Júcar", "Segura", "Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
            {
                reto: 80,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
            {
                reto: 81,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
            {
                reto: 82,
                id: "R82-Av34km-es",
                tipo: "opcion-multiple",
                pregunta: "¿Qué usos pueden tener esos badenes?",
                opciones: ["Parar el agua", "Detener las ruedas de los carros", "Recoger las suciedades del río"],
                correctas: ["Detener las ruedas de los carros", "Recoger las suciedades del río"],
                multiple: true
            },
            {
                reto: 83,
                id: "R83-Av34km-es",
                tipo: "opcion",
                pregunta: "En la cumbre de las torres ondea la bandera de Valencia. Sus colores son el rojo, el amarillo y… ¿cuál más?",
                opciones: ["Violeta", "Verde", "Azul"],
                correctas: ["Azul"]
            },
            {
                reto: 84,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
            {
                reto: 85,
                id: "R85-Av34km-es",
                tipo: "opcion",
                pregunta: "¿A qué está dedicado el museo?",
                opciones: ["Arquitectura", "Historia", "Ciencias Naturales"],
                correctas: ["Ciencias Naturales"],
                multiple: false
            },
            {
                reto: 86,
                id: "R86-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Qué figura decora la fuente?",
                opciones: ["Un pato", "Una cigüeña", "Un pez"],
                correctas: ["Una cigüeña"],
                multiple: false
            },
            {
                reto: 87,
                id: "R87-Av34km-es",
                tipo: "texto",
                pregunta: "En esta fachada hay un reloj. ¿Qué hora marca?",
                correctas: ["?"],
                multiple: false
            },
            {
                reto: 88,
                id: "R88-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Qué sujeta la figura con su mano?",
                opciones: ["Arpa", "Escudo","Jarra","Espada"],
                correctas: ["Escudo"],
                multiple: false
            },
            {
                reto: 89,
                id: "R89-Av34km-es",
                tipo: "opcion",
                pregunta: "¿Qué porta San Lorenzo en la mano?",
                opciones: ["Una paloma", "Una cuchara", "Una parrilla"],
                correctas: ["Una parrilla"],
                multiple: false
            },
            {
                reto: 90,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        en: [
            // Array de retos Aventura34km (EN)
{
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
{
                reto: 1,
                id: "R1-Av34km-en",
                tipo: "opcion",
                pregunta: "How many adventures can be done with València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 2,
                id: "R2-Av34km-en",
                tipo: "opcion",
                pregunta: "Is it a good time to start your adventure?",
                opciones: ["Yes", "No"],
                correctas: ["?"],
                multiple: false
            },
{
                reto: 3,
                id: "R3-Av34km-en",
                tipo: "opcion",
                pregunta: "Here comes your first challenge — and this one is easy. Do you know what these towers are called?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
{
                reto: 4,
                id: "PZ-19",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-19"
            },
{
                reto: 5,
                id: "R5-Av34km-en",
                tipo: "opcion",
                pregunta: "Do you know what these popular festivities of Valencia are called?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
{
                reto: 6,
                id: "R6-Av34km-en",
                tipo: "opcion",
                pregunta: "Nature has sculpted the coat of arms of Valencia. What can be seen at the top?",
                opciones: ["A shield", "A bat", "A dragon"],
                correctas: ["A bat"],
                multiple: false
            },
{
                reto: 7,
                id: "R7-Av34km-en",
                tipo: "texto",
                pregunta: "Can you guess how many steps it has?",
                correctas: ["16"],
                multiple: false
            },
{
                reto: 8,
                id: "R8-Av34km-en",
                tipo: "opcion",
                pregunta: "What type of trees can you touch right now?",
                opciones: ["Olive trees", "Orange trees", "Palm trees"],
                correctas: ["Palm trees"],
                multiple: false
            },
{
                reto: 9,
                id: "R9-Av34km-en",
                tipo: "texto",
                pregunta: "Do you know the price to access this attraction?",
                correctas: ["Free"],
                multiple: false
            },
{
                reto: 10,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
{
                reto: 11,
                id: "R11-Av34km-en",
                tipo: "opcion",
                pregunta: "How many monuments make up the Ciudad de las Artes y de las Ciencias?",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
{
                reto: 12,
                id: "R12-Av34km-en",
                tipo: "opcion",
                pregunta: "What is horchata made from?",
                opciones: ["Tiger nuts", "Barley", "Rice"],
                correctas: ["Tiger nuts"],
                multiple: false
            },
{
                reto: 13,
                id: "R13-Av34km-en",
                tipo: "opcion",
                pregunta: "What surrounds the base of the bridge?",
                opciones: ["Water", "Grass", "Ducks"],
                correctas: ["Water"],
                multiple: false
            },
{
                reto: 14,
                id: "R14-Av34km-en",
                tipo: "opcion",
                pregunta: "Do you remember what animal crowns the coat of arms of Valencia?",
                opciones: ["Bat", "Dragon", "Lion"],
                correctas: ["Bat"],
                multiple: false
            },
{
                reto: 15,
                id: "R15-Av34km-en",
                tipo: "opcion",
                pregunta: "What can be seen on the locomotive?",
                opciones: ["A dragon", "A star", "A date"],
                correctas: ["A star"],
                multiple: false
            },
{
                reto: 16,
                id: "R16-Av34km-en",
                tipo: "opcion-multiple",
                pregunta: "What elements can be seen in this scene?",
                opciones: ["A fallero and a fallera", "Oranges", "Grapes"],
                correctas: ["A fallero and a fallera", "Oranges", "Grapes"],
                multiple: true
            },
{
                reto: 17,
                id: "R17-Av34km-en",
                tipo: "opcion-multiple",
                pregunta: "What could it be?",
                opciones: ["Loaves of bread", "Crabs", "Apples"],
                correctas: ["Loaves of bread", "Crabs"],
                multiple: true
            },
{
                reto: 18,
                id: "R18-Av34km-en",
                tipo: "texto",
                pregunta: "How many animals can you count? Among them, notice that there are cows, pigs…",
                correctas: ["?"],
                multiple: false
            },
{
                reto: 19,
                id: "PZ-20",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-20"
            },
{
                reto: 20,
                id: "R20-Av34km-en",
                tipo: "texto",
                pregunta: "How many floors does this monument have, counting the ground floor?",
                correctas: ["4"],
                multiple: false
            },
{
                reto: 21,
                id: "R21-Av34km-en",
                tipo: "opcion",
                pregunta: "Pay attention to the first tower's façade! What Valencian citrus fruit decorates the façade?",
                opciones: ["Lemons", "Grapefruits", "Oranges"],
                correctas: ["Oranges"],
                multiple: false
            },
{
                reto: 22,
                id: "R22-Av34km-en",
                tipo: "texto",
                pregunta: "Can you find your language?",
                correctas: ["Yes? No?"],
                multiple: false
            },
{
                reto: 23,
                id: "R23-Av34km-en",
                tipo: "opcion",
                pregunta: "Do you remember what animal crowns the municipal coat of arms?",
                opciones: ["A dragon", "A bat", "A horse"],
                correctas: ["A bat"],
                multiple: false
            },
{
                reto: 24,
                id: "R24-Av34km-en",
                tipo: "opcion-multiple",
                pregunta: "Above the main entrance, within a semicircular arch, allegorical figures represent the five continents. What does the central figure hold?",
                opciones: ["A torch", "A sword", "A crown"],
                correctas: ["A torch", "A sword"],
                multiple: true
            },
{
                reto: 25,
                id: "R25-Av34km-en",
                tipo: "opcion",
                pregunta: "What does the figure hold in its hand?",
                opciones: ["A set of scales", "A book", "A quill"],
                correctas: ["A set of scales"],
                multiple: false
            },
{
                reto: 26,
                id: "R26-Av34km-en",
                tipo: "texto",
                pregunta: "How many storeys does the building have, counting the ground floor?",
                correctas: ["10"]
            },
{
                reto: 27,
                id: "R27-Av34km-en",
                tipo: "opcion",
                pregunta: "Find the stained-glass window with the colours of the Valencian Senyera on the building's façade. Can you tell what shape it is?",
                opciones: ["Quadrangular", "Round", "Triangular"],
                correctas: ["Round"],
                multiple: false
            },
{
                reto: 28,
                id: "R28-Av34km-en",
                tipo: "opcion-multiple",
                pregunta: "What does the Virgin hold in her hand?",
                opciones: ["A rosary", "A child", "A crown"],
                correctas: ["A rosary", "A child"],
                multiple: true
            },
{
                reto: 29,
                id: "R29-Av34km-en",
                tipo: "opcion",
                pregunta: "What does the angel give to the child?",
                opciones: ["A dove", "An orb", "Food"],
                correctas: ["An orb"],
                multiple: false
            },
{
                reto: 30,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
{
                reto: 31,
                id: "R31-Av34km-en",
                tipo: "opcion-multiple",
                pregunta: "The boatman rowing against the current.",
                opciones: ["A man with a sad face steering a small wooden boat, escaping against the tide from a monster."],
                correctas: ["A man with a sad face steering a small wooden boat, escaping against the tide from a monster."],
                multiple: true
            },
{
                reto: 32,
                id: "R32-Av34km-en",
                tipo: "opcion-multiple",
                pregunta: "A dead tree, a symbol of sin, stands between the two leaves of the door and serves as a central column.",
                opciones: ["Look at the top of the tree — 4 naked men are flogging one another."],
                correctas: ["Look at the top of the tree — 4 naked men are flogging one another."],
                multiple: true
            },
{
                reto: 33,
                id: "R33-Av34km-en",
                tipo: "opcion-multiple",
                pregunta: "To the right, an angel displaying its penis and…",
                opciones: ["…about to insert it into a vase it holds in its other hand. Somewhat unusual and strange, wouldn't you say?"],
                correctas: ["…about to insert it into a vase it holds in its other hand. Somewhat unusual and strange, wouldn't you say?"],
                multiple: true
            },
{
                reto: 34,
                id: "R34-Av34km-en",
                tipo: "opcion-multiple",
                pregunta: "In the centre, the bearded man and the lion:",
                opciones: ["An original and contradictory scene in which the gentle one is, surprisingly, the lion and not the bearded old man."],
                correctas: ["An original and contradictory scene in which the gentle one is, surprisingly, the lion and not the bearded old man."],
                multiple: true
            },
{
                reto: 35,
                id: "R35-Av34km-en",
                tipo: "opcion-multiple",
                pregunta: "Here is a bonus challenge! Find the fornicator of the Lonja!",
                opciones: ["In one of its windows, you will find a carved man: his head cannot be seen, but his genitals can, and very clearly."],
                correctas: ["In one of its windows, you will find a carved man: his head cannot be seen, but his genitals can, and very clearly."],
                multiple: true
            },
{
                reto: 36,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
{
                reto: 37,
                id: "R37-Av34km-en",
                tipo: "texto",
                pregunta: "How wide is the entrance of the narrow building?",
                correctas: ["1.07 metres"]
            },
{
                reto: 38,
                id: "R38-Av34km-en",
                tipo: "opcion-multiple",
                pregunta: "Three blind arches: two of them are smooth and the third was left unplastered. What can be seen in that unplastered arch?",
                opciones: ["A face", "A torso", "A gargoyle"],
                correctas: ["A face", "A torso"],
                multiple: true
            },
{
                reto: 39,
                id: "R39-Av34km-en",
                tipo: "opcion",
                pregunta: "What is at the very top of the Baroque tower of Santa Catalina?",
                opciones: ["A cross", "The sun", "A dove"],
                correctas: ["A cross"],
                multiple: false
            },
{
                reto: 40,
                id: "R40-Av34km-en",
                tipo: "texto",
                pregunta: "What colour are the tiles of the dome of the Baroque tower of Santa Catalina?",
                correctas: ["Brown"]
            },
{
                reto: 41,
                id: "R41-Av34km-en",
                tipo: "opcion",
                pregunta: "Can you determine the shape of the Torre del Miguelete in Valencia?",
                opciones: ["Hexagonal", "Octagonal", "Quadrangular"],
                correctas: ["Octagonal"],
                multiple: false
            },
{
                reto: 42,
                id: "R42-Av34km-en",
                tipo: "texto",
                pregunta: "How many windows can you see?",
                correctas: ["?"]
            },
{
                reto: 43,
                id: "R43-Av34km-en",
                tipo: "opcion-multiple",
                pregunta: "What can be seen at a height of over 35 metres at the top of the Baroque doorway?",
                opciones: ["A sphere", "A bat", "A cross", "A horse"],
                correctas: ["A sphere", "A cross"],
                multiple: true
            },
{
                reto: 44,
                id: "R44-Av34km-en",
                tipo: "texto",
                pregunta: "How many arches make up the doorway?",
                correctas: ["6"],
                multiple: false
            },
{
                reto: 45,
                id: "R45-Av34km-en",
                tipo: "opcion",
                pregunta: "What sculpted figure can be seen in the frame of the altarpiece?",
                opciones: ["A dragon", "A bat", "A crown"],
                correctas: ["A crown"],
                multiple: false
            },
{
                reto: 46,
                id: "R46-Av34km-en",
                tipo: "opcion-multiple",
                pregunta: "What can be seen inside?",
                opciones: ["An altar", "A flag", "A sword"],
                correctas: ["An altar", "A flag"],
                multiple: true
            },
{
                reto: 47,
                id: "R47-Av34km-en",
                tipo: "texto",
                pregunta: "Above this door is a commemorative plaque. In what year was this plaque displayed?",
                correctas: ["1952"]
            },
{
                reto: 48,
                id: "R48-Av34km-en",
                tipo: "texto",
                pregunta: "In what year was this building constructed? Hint! Look at the upper part of the façade.",
                correctas: ["1906"]
            },
{
                reto: 49,
                id: "R49-Av34km-en",
                tipo: "opcion",
                pregunta: "Looking at the image of Saint Valerius, what artefact might tell you he was imprisoned?",
                opciones: ["The chains", "The book", "His sad expression"],
                correctas: ["The chains"],
                multiple: false
            },
{
                reto: 50,
                id: "R50-Av34km-en",
                tipo: "opcion",
                pregunta: "What can be seen inside?",
                opciones: ["A bullring", "Some Roman baths", "A metro station"],
                correctas: ["Some Roman baths"],
                multiple: false
            },
{
                reto: 51,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
{
                reto: 52,
                id: "R52-Av34km-en",
                tipo: "opcion",
                pregunta: "Can you determine its shape?",
                opciones: ["Hexagonal", "Octagonal", "Quadrangular"],
                correctas: ["Octagonal"],
                multiple: false
            },
{
                reto: 53,
                id: "R53-Av34km-en",
                tipo: "opcion",
                pregunta: "In which hand does Neptune hold the cornucopia of abundance?",
                opciones: ["Left", "Right"],
                correctas: ["Right"],
                multiple: false
            },
{
                reto: 54,
                id: "R54-Av34km-en",
                tipo: "texto",
                pregunta: "How many figures surround the fountain?",
                correctas: ["8"]
            },
{
                reto: 55,
                id: "R55-Av34km-en",
                tipo: "opcion",
                pregunta: "Which of the two towers of the Palacio de la Generalitat do you think is the newer one — the one facing the square, or the one directly in front of you now?",
                opciones: ["The one facing the square", "The one directly in front of you"],
                correctas: ["The one directly in front of you"],
                multiple: false
            },
{
                reto: 56,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
{
                reto: 57,
                id: "R57-Av34km-en",
                tipo: "opcion-multiple",
                pregunta: "What can be seen on this ceramic panel? Are there skulls? Is there a cross? Is there also a dove?",
                opciones: ["Skulls", "Doves", "Cross"],
                correctas: ["Skulls", "Cross"],
                multiple: true
            },
{
                reto: 58,
                id: "R58-Av34km-en",
                tipo: "opcion",
                pregunta: "How many bells does this tower house?",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
{
                reto: 59,
                id: "R59-Av34km-en",
                tipo: "opcion",
                pregunta: "What does the figure hold in its hands?",
                opciones: ["A shield", "A shell", "A jug", "A sword"],
                correctas: ["A shell"],
                multiple: false
            },
{
                reto: 60,
                id: "R60-Av34km-en",
                tipo: "opcion",
                pregunta: "Which direction does the established path take?",
                opciones: ["North", "South", "East", "West"],
                correctas: ["North"],
                multiple: false
            },
{
                reto: 61,
                id: "R61-Av34km-en",
                tipo: "opcion",
                pregunta: "How many gates did the ancient Arab wall of Balansiya have?",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 62,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
{
                reto: 63,
                id: "R63-Av34km-en",
                tipo: "opcion",
                pregunta: "Above the lintel of the door, the coat of arms of the Carmelite Order stands out. What crowns the coat of arms?",
                opciones: ["A crown", "A cross", "A star"],
                correctas: ["A crown"],
                multiple: false
            },
{
                reto: 64,
                id: "R64-Av34km-en",
                tipo: "opcion",
                pregunta: "What does the Virgin hold in her arms?",
                opciones: ["A heart", "A dove", "The infant Jesus"],
                correctas: ["The infant Jesus"],
                multiple: false
            },
{
                reto: 65,
                id: "R65-Av34km-en",
                tipo: "opcion-multiple",
                pregunta: "What does Saint Teresa hold in her hands?",
                opciones: ["A quill", "A sword", "A book", "A jug"],
                correctas: ["A quill", "A book"],
                multiple: true
            },
{
                reto: 66,
                id: "R66-Av34km-en",
                tipo: "texto",
                pregunta: "How much does admission to this museum cost?",
                correctas: ["Free"],
                multiple: false
            },
{
                reto: 67,
                id: "R67-Av34km-en",
                tipo: "opcion",
                pregunta: "How many cats can be seen represented on the panel?",
                opciones: ["3", "4", "5"],
                correctas: ["4"],
                multiple: false
            },
{
                reto: 68,
                id: "R68-Av34km-en",
                tipo: "texto",
                pregunta: "What height does this panel show?",
                correctas: ["1.90 metres"],
                multiple: false
            },
{
                reto: 69,
                id: "R69-Av34km-en",
                tipo: "texto",
                pregunta: "What year does the upper panel indicate?",
                correctas: ["2100"],
                multiple: false
            },
{
                reto: 70,
                id: "R70-Av34km-en",
                tipo: "opcion",
                pregunta: "What crowns the coat of arms?",
                opciones: ["A crown", "A bat", "A dragon"],
                correctas: ["A crown"],
                multiple: false
            },
{
                reto: 71,
                id: "R71-Av34km-en",
                tipo: "texto",
                pregunta: "How many bullet perforations can you count?",
                correctas: ["?"],
                multiple: false
            },
{
                reto: 72,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
{
                reto: 73,
                id: "R73-Av34km-en",
                tipo: "opcion",
                pregunta: "What shape is the fountain?",
                opciones: ["Shell", "Fish", "Person"],
                correctas: ["Person"],
                multiple: false
            },
{
                reto: 74,
                id: "R74-Av34km-en",
                tipo: "texto",
                pregunta: "In what year did construction begin? Look at the façade!",
                correctas: ["1400"],
                multiple: false
            },
{
                reto: 75,
                id: "R75-Av34km-en",
                tipo: "texto",
                pregunta: "Can you tell me the year of its last restoration? We are sure you have already spotted it!",
                correctas: ["2012"],
                multiple: false
            },
{
                reto: 76,
                id: "R76-Av34km-en",
                tipo: "texto",
                pregunta: "In what year were those works carried out? Do you need a hint? Look at the building's façade.",
                correctas: ["1756"],
                multiple: false
            },
{
                reto: 77,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
{
                reto: 78,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
{
                reto: 79,
                id: "R79-Av34km-en",
                tipo: "opcion",
                pregunta: "Can you tell me the name of this former river?",
                opciones: ["Turia", "Júcar", "Segura", "Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
{
                reto: 80,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
{
                reto: 81,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
{
                reto: 82,
                id: "R82-Av34km-en",
                tipo: "opcion-multiple",
                pregunta: "What uses might those ridges have had?",
                opciones: ["To stop the water", "To halt the wheels of carts", "To collect the river debris"],
                correctas: ["To halt the wheels of carts", "To collect the river debris"],
                multiple: true
            },
{
                reto: 83,
                id: "R83-Av34km-en",
                tipo: "opcion",
                pregunta: "At the top of the towers flies the flag of Valencia. Its colours are red, yellow and… what else?",
                opciones: ["Violet", "Green", "Blue"],
                correctas: ["Blue"],
                multiple: false
            },
{
                reto: 84,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
{
                reto: 85,
                id: "R85-Av34km-en",
                tipo: "opcion",
                pregunta: "What is the museum dedicated to?",
                opciones: ["Architecture", "History", "Natural Sciences"],
                correctas: ["Natural Sciences"],
                multiple: false
            },
{
                reto: 86,
                id: "R86-Av34km-en",
                tipo: "opcion",
                pregunta: "What figure decorates the fountain?",
                opciones: ["A duck", "A stork", "A fish"],
                correctas: ["A stork"],
                multiple: false
            },
{
                reto: 87,
                id: "R87-Av34km-en",
                tipo: "texto",
                pregunta: "On this façade there is a clock. What time does it show?",
                correctas: ["?"],
                multiple: false
            },
{
                reto: 88,
                id: "R88-Av34km-en",
                tipo: "opcion",
                pregunta: "What does the figure hold in its hand?",
                opciones: ["Harp", "Shield", "Jug", "Sword"],
                correctas: ["Shield"],
                multiple: false
            },
{
                reto: 89,
                id: "R89-Av34km-en",
                tipo: "opcion",
                pregunta: "What does Saint Lawrence hold in his hand?",
                opciones: ["A dove", "A spoon", "A grill"],
                correctas: ["A grill"],
                multiple: false
            },
{
                reto: 90,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        fr: [
            // Array de retos Aventura34km (FR)
{
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
{
                reto: 1,
                id: "R1-Av34km-fr",
                tipo: "opcion",
                pregunta: "Combien d'aventures peut-on faire avec València be Guides ?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 2,
                id: "R2-Av34km-fr",
                tipo: "opcion",
                pregunta: "Est-ce le bon moment pour commencer votre aventure ?",
                opciones: ["Oui", "Non"],
                correctas: ["?"],
                multiple: false
            },
{
                reto: 3,
                id: "R3-Av34km-fr",
                tipo: "opcion",
                pregunta: "Voici le premier de vos défis ; celui-ci est tout facile. Sauriez-vous me dire comment s'appellent ces tours ?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
{
                reto: 4,
                id: "PZ-19",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-19"
            },
{
                reto: 5,
                id: "R5-Av34km-fr",
                tipo: "opcion",
                pregunta: "Sauriez-vous me dire comment s'appellent ces fêtes populaires de Valence ?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
{
                reto: 6,
                id: "R6-Av34km-fr",
                tipo: "opcion",
                pregunta: "La nature a sculpté le blason de Valence. Que peut-on voir en haut ?",
                opciones: ["Un bouclier", "Une chauve-souris", "Un dragon"],
                correctas: ["Une chauve-souris"],
                multiple: false
            },
{
                reto: 7,
                id: "R7-Av34km-fr",
                tipo: "texto",
                pregunta: "Sauriez-vous deviner combien de marches il compte ?",
                correctas: ["16"],
                multiple: false
            },
{
                reto: 8,
                id: "R8-Av34km-fr",
                tipo: "opcion",
                pregunta: "Quel type d'arbres pouvez-vous toucher en ce moment ?",
                opciones: ["Oliviers", "Orangers", "Palmiers"],
                correctas: ["Palmiers"],
                multiple: false
            },
{
                reto: 9,
                id: "R9-Av34km-fr",
                tipo: "texto",
                pregunta: "Sauriez-vous me dire le prix pour accéder à cette attraction ?",
                correctas: ["Gratuit"],
                multiple: false
            },
{
                reto: 10,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
{
                reto: 11,
                id: "R11-Av34km-fr",
                tipo: "opcion",
                pregunta: "De combien de monuments se compose la Ciudad de las Artes y de las Ciencias ?",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
{
                reto: 12,
                id: "R12-Av34km-fr",
                tipo: "opcion",
                pregunta: "De quoi est faite l'horchata ?",
                opciones: ["Souchet", "Orge", "Riz"],
                correctas: ["Souchet"],
                multiple: false
            },
{
                reto: 13,
                id: "R13-Av34km-fr",
                tipo: "opcion",
                pregunta: "Qu'est-ce qui entoure la base du pont ?",
                opciones: ["Eau", "Herbe", "Canards"],
                correctas: ["Eau"],
                multiple: false
            },
{
                reto: 14,
                id: "R14-Av34km-fr",
                tipo: "opcion",
                pregunta: "Vous souvenez-vous de l'animal qui couronne le blason de Valence ?",
                opciones: ["Chauve-souris", "Dragon", "Lion"],
                correctas: ["Chauve-souris"],
                multiple: false
            },
{
                reto: 15,
                id: "R15-Av34km-fr",
                tipo: "opcion",
                pregunta: "Que peut-on voir sur la locomotive ?",
                opciones: ["Un dragon", "Une étoile", "Une date"],
                correctas: ["Une étoile"],
                multiple: false
            },
{
                reto: 16,
                id: "R16-Av34km-fr",
                tipo: "opcion-multiple",
                pregunta: "Quels éléments peut-on voir dans cette scène ?",
                opciones: ["Un fallero et une fallera", "Oranges", "Du raisin"],
                correctas: ["Un fallero et une fallera", "Oranges", "Du raisin"],
                multiple: true
            },
{
                reto: 17,
                id: "R17-Av34km-fr",
                tipo: "opcion-multiple",
                pregunta: "Qu'est-ce que cela peut être ?",
                opciones: ["Des pains", "Des crabes", "Des pommes"],
                correctas: ["Des pains", "Des crabes"],
                multiple: true
            },
{
                reto: 18,
                id: "R18-Av34km-fr",
                tipo: "texto",
                pregunta: "Combien d'animaux pouvez-vous dénombrer ? Parmi eux, notez qu'il y a des vaches, des cochons…",
                correctas: ["?"],
                multiple: false
            },
{
                reto: 19,
                id: "PZ-20",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-20"
            },
{
                reto: 20,
                id: "R20-Av34km-fr",
                tipo: "texto",
                pregunta: "Combien d'étages compte ce monument, rez-de-chaussée compris ?",
                correctas: ["4"],
                multiple: false
            },
{
                reto: 21,
                id: "R21-Av34km-fr",
                tipo: "opcion",
                pregunta: "Faites attention à la façade de la première tour ! Quel agrume naturel de Valence décore la façade ?",
                opciones: ["Citrons", "Pamplemousses", "Oranges"],
                correctas: ["Oranges"],
                multiple: false
            },
{
                reto: 22,
                id: "R22-Av34km-fr",
                tipo: "texto",
                pregunta: "Pouvez-vous trouver votre langue ?",
                correctas: ["Oui ? Non ?"],
                multiple: false
            },
{
                reto: 23,
                id: "R23-Av34km-fr",
                tipo: "opcion",
                pregunta: "Vous souvenez-vous de l'animal qui couronne le blason municipal ?",
                opciones: ["Un dragon", "Une chauve-souris", "Un cheval"],
                correctas: ["Une chauve-souris"],
                multiple: false
            },
{
                reto: 24,
                id: "R24-Av34km-fr",
                tipo: "opcion-multiple",
                pregunta: "Au-dessus de l'entrée principale, dans un arc en plein cintre, des figures allégoriques représentent les cinq continents. Que porte la figure centrale ?",
                opciones: ["Une torche", "Une épée", "Une couronne"],
                correctas: ["Une torche", "Une épée"],
                multiple: true
            },
{
                reto: 25,
                id: "R25-Av34km-fr",
                tipo: "opcion",
                pregunta: "Que porte la figure dans la main ?",
                opciones: ["Une balance", "Un livre", "Une plume"],
                correctas: ["Une balance"],
                multiple: false
            },
{
                reto: 26,
                id: "R26-Av34km-fr",
                tipo: "texto",
                pregunta: "Combien d'étages compte le bâtiment, rez-de-chaussée compris ?",
                correctas: ["10"]
            },
{
                reto: 27,
                id: "R27-Av34km-fr",
                tipo: "opcion",
                pregunta: "Cherchez le vitrail aux couleurs de la Senyera valencienne sur la façade du bâtiment. Sauriez-vous déterminer quelle forme il a ?",
                opciones: ["Quadrangulaire", "Ronde", "Triangulaire"],
                correctas: ["Ronde"],
                multiple: false
            },
{
                reto: 28,
                id: "R28-Av34km-fr",
                tipo: "opcion-multiple",
                pregunta: "Que tient la Vierge dans sa main ?",
                opciones: ["Un rosaire", "Un enfant", "Une couronne"],
                correctas: ["Un rosaire", "Un enfant"],
                multiple: true
            },
{
                reto: 29,
                id: "R29-Av34km-fr",
                tipo: "opcion",
                pregunta: "Que l'ange remet-il à l'enfant ?",
                opciones: ["Une colombe", "Un orbe", "Des aliments"],
                correctas: ["Un orbe"],
                multiple: false
            },
{
                reto: 30,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
{
                reto: 31,
                id: "R31-Av34km-fr",
                tipo: "opcion-multiple",
                pregunta: "Le batelier qui rame à contre-courant.",
                opciones: ["Un homme au visage triste manœuvrant un petit bateau en bois s'échappe à contre-courant d'un monstre."],
                correctas: ["Un homme au visage triste manœuvrant un petit bateau en bois s'échappe à contre-courant d'un monstre."],
                multiple: true
            },
{
                reto: 32,
                id: "R32-Av34km-fr",
                tipo: "opcion-multiple",
                pregunta: "Un arbre mort, symbole du péché, est visible entre les deux vantaux de la porte et fait office de meneau.",
                opciones: ["Observez dans la cime de l'arbre comment 4 hommes nus se flagellent mutuellement."],
                correctas: ["Observez dans la cime de l'arbre comment 4 hommes nus se flagellent mutuellement."],
                multiple: true
            },
{
                reto: 33,
                id: "R33-Av34km-fr",
                tipo: "opcion-multiple",
                pregunta: "À droite, un ange qui montre son pénis et…",
                opciones: ["…s'apprête à l'introduire dans un vase qu'il tient de l'autre main. Quelque chose d'étrange et d'inhabituel, ne trouvez-vous pas ?"],
                correctas: ["…s'apprête à l'introduire dans un vase qu'il tient de l'autre main. Quelque chose d'étrange et d'inhabituel, ne trouvez-vous pas ?"],
                multiple: true
            },
{
                reto: 34,
                id: "R34-Av34km-fr",
                tipo: "opcion-multiple",
                pregunta: "Au centre, le barbu et le lion :",
                opciones: ["Une scène originale et contradictoire dans laquelle le docile est précisément le lion et non le vieillard barbu."],
                correctas: ["Une scène originale et contradictoire dans laquelle le docile est précisément le lion et non le vieillard barbu."],
                multiple: true
            },
{
                reto: 35,
                id: "R35-Av34km-fr",
                tipo: "opcion-multiple",
                pregunta: "Voici un défi supplémentaire ! Cherchez le fornicateur de la Lonja !",
                opciones: ["Dans l'une de ses fenêtres, vous trouverez un homme sculpté : on ne distingue pas sa tête, mais bien ses parties génitales, et très clairement."],
                correctas: ["Dans l'une de ses fenêtres, vous trouverez un homme sculpté : on ne distingue pas sa tête, mais bien ses parties génitales, et très clairement."],
                multiple: true
            },
{
                reto: 36,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
{
                reto: 37,
                id: "R37-Av34km-fr",
                tipo: "texto",
                pregunta: "Quelle est la largeur de l'entrée du bâtiment étroit ?",
                correctas: ["1,07 mètre"]
            },
{
                reto: 38,
                id: "R38-Av34km-fr",
                tipo: "opcion-multiple",
                pregunta: "Trois arcs aveugles : deux d'entre eux sont lisses et le troisième a été laissé sans enduit. Que peut-on voir dans cet arc sans enduit ?",
                opciones: ["Un visage", "Un torse", "Une gargouille"],
                correctas: ["Un visage", "Un torse"],
                multiple: true
            },
{
                reto: 39,
                id: "R39-Av34km-fr",
                tipo: "opcion",
                pregunta: "Qu'y a-t-il au sommet de la tour baroque de Santa Catalina ?",
                opciones: ["Une croix", "Le soleil", "Une colombe"],
                correctas: ["Une croix"],
                multiple: false
            },
{
                reto: 40,
                id: "R40-Av34km-fr",
                tipo: "texto",
                pregunta: "De quelle couleur sont les tuiles de la coupole de la tour baroque de Santa Catalina ?",
                correctas: ["Marron"]
            },
{
                reto: 41,
                id: "R41-Av34km-fr",
                tipo: "opcion",
                pregunta: "Sauriez-vous déterminer quelle est la géométrie de la Torre del Miguelete de Valence ?",
                opciones: ["Hexagonale", "Octogonale", "Quadrangulaire"],
                correctas: ["Octogonale"],
                multiple: false
            },
{
                reto: 42,
                id: "R42-Av34km-fr",
                tipo: "texto",
                pregunta: "Combien de fenêtres pouvez-vous voir ?",
                correctas: ["?"]
            },
{
                reto: 43,
                id: "R43-Av34km-fr",
                tipo: "opcion-multiple",
                pregunta: "Que peut-on voir à plus de 35 mètres de hauteur au sommet du portail baroque ?",
                opciones: ["Une sphère", "Une chauve-souris", "Une croix", "Un cheval"],
                correctas: ["Une sphère", "Une croix"],
                multiple: true
            },
{
                reto: 44,
                id: "R44-Av34km-fr",
                tipo: "texto",
                pregunta: "Combien d'arcs composent la porte ?",
                correctas: ["6"],
                multiple: false
            },
{
                reto: 45,
                id: "R45-Av34km-fr",
                tipo: "opcion",
                pregunta: "Quelle figure sculptée peut-on voir dans le cadre du retable ?",
                opciones: ["Un dragon", "Une chauve-souris", "Une couronne"],
                correctas: ["Une couronne"],
                multiple: false
            },
{
                reto: 46,
                id: "R46-Av34km-fr",
                tipo: "opcion-multiple",
                pregunta: "Que peut-on voir à l'intérieur ?",
                opciones: ["Un autel", "Un drapeau", "Une épée"],
                correctas: ["Un autel", "Un drapeau"],
                multiple: true
            },
{
                reto: 47,
                id: "R47-Av34km-fr",
                tipo: "texto",
                pregunta: "Au-dessus de cette porte se trouve une plaque commémorative. En quelle année cette plaque a-t-elle été posée ?",
                correctas: ["1952"]
            },
{
                reto: 48,
                id: "R48-Av34km-fr",
                tipo: "texto",
                pregunta: "En quelle année cette demeure a-t-elle été construite ? Indice ! Regardez dans la partie supérieure de la façade.",
                correctas: ["1906"]
            },
{
                reto: 49,
                id: "R49-Av34km-fr",
                tipo: "opcion",
                pregunta: "En regardant l'image de saint Valère, quel objet pourrait nous indiquer qu'il fut emprisonné ?",
                opciones: ["Les chaînes", "Le livre", "Son visage triste"],
                correctas: ["Les chaînes"],
                multiple: false
            },
{
                reto: 50,
                id: "R50-Av34km-fr",
                tipo: "opcion",
                pregunta: "Que peut-on voir à l'intérieur ?",
                opciones: ["Des arènes", "Des thermes romains", "Une station de métro"],
                correctas: ["Des thermes romains"],
                multiple: false
            },
{
                reto: 51,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
{
                reto: 52,
                id: "R52-Av34km-fr",
                tipo: "opcion",
                pregunta: "Sauriez-vous déterminer quelle est sa géométrie ?",
                opciones: ["Hexagonale", "Octogonale", "Quadrangulaire"],
                correctas: ["Octogonale"],
                multiple: false
            },
{
                reto: 53,
                id: "R53-Av34km-fr",
                tipo: "opcion",
                pregunta: "Dans quelle main Neptune tient-il la corne d'abondance ?",
                opciones: ["Gauche", "Droite"],
                correctas: ["Droite"],
                multiple: false
            },
{
                reto: 54,
                id: "R54-Av34km-fr",
                tipo: "texto",
                pregunta: "Combien de figures entourent la fontaine ?",
                correctas: ["8"]
            },
{
                reto: 55,
                id: "R55-Av34km-fr",
                tipo: "opcion",
                pregunta: "Selon vous, laquelle des deux tours du Palacio de la Generalitat est la plus récente : celle de la place ou celle qui se trouve devant vous en ce moment ?",
                opciones: ["Celle de la place", "Celle qui se trouve devant vous"],
                correctas: ["Celle qui se trouve devant vous"],
                multiple: false
            },
{
                reto: 56,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
{
                reto: 57,
                id: "R57-Av34km-fr",
                tipo: "opcion-multiple",
                pregunta: "Que peut-on voir dans ce panneau de céramique ? Sont-ce des crânes ? Est-ce une croix ? Y a-t-il aussi une colombe ?",
                opciones: ["Crânes", "Colombes", "Croix"],
                correctas: ["Crânes", "Croix"],
                multiple: true
            },
{
                reto: 58,
                id: "R58-Av34km-fr",
                tipo: "opcion",
                pregunta: "Combien de cloches abrite cette tour ?",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
{
                reto: 59,
                id: "R59-Av34km-fr",
                tipo: "opcion",
                pregunta: "Que tient la figure dans ses mains ?",
                opciones: ["Un bouclier", "Une coquille", "Une cruche", "Une épée"],
                correctas: ["Une coquille"],
                multiple: false
            },
{
                reto: 60,
                id: "R60-Av34km-fr",
                tipo: "opcion",
                pregunta: "Dans quelle direction va le chemin établi ?",
                opciones: ["Nord", "Sud", "Est", "Ouest"],
                correctas: ["Nord"],
                multiple: false
            },
{
                reto: 61,
                id: "R61-Av34km-fr",
                tipo: "opcion",
                pregunta: "Combien de portes possédait l'ancienne muraille arabe de Balansiya ?",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 62,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
{
                reto: 63,
                id: "R63-Av34km-fr",
                tipo: "opcion",
                pregunta: "Au-dessus du linteau de la porte ressort l'écusson de l'Ordre du Carmel. Qu'est-ce qui couronne l'écusson ?",
                opciones: ["Une couronne", "Une croix", "Une étoile"],
                correctas: ["Une couronne"],
                multiple: false
            },
{
                reto: 64,
                id: "R64-Av34km-fr",
                tipo: "opcion",
                pregunta: "Que porte la Vierge dans ses bras ?",
                opciones: ["Un cœur", "Une colombe", "L'Enfant Jésus"],
                correctas: ["L'Enfant Jésus"],
                multiple: false
            },
{
                reto: 65,
                id: "R65-Av34km-fr",
                tipo: "opcion-multiple",
                pregunta: "Que porte sainte Thérèse dans ses mains ?",
                opciones: ["Une plume", "Une épée", "Un livre", "Une cruche"],
                correctas: ["Une plume", "Un livre"],
                multiple: true
            },
{
                reto: 66,
                id: "R66-Av34km-fr",
                tipo: "texto",
                pregunta: "Combien coûte l'entrée à ce musée ?",
                correctas: ["Gratuit"],
                multiple: false
            },
{
                reto: 67,
                id: "R67-Av34km-fr",
                tipo: "opcion",
                pregunta: "Combien de chats peut-on voir représentés sur le panneau ?",
                opciones: ["3", "4", "5"],
                correctas: ["4"],
                multiple: false
            },
{
                reto: 68,
                id: "R68-Av34km-fr",
                tipo: "texto",
                pregunta: "Quelle hauteur indique ce panneau ?",
                correctas: ["1,90 mètre"],
                multiple: false
            },
{
                reto: 69,
                id: "R69-Av34km-fr",
                tipo: "texto",
                pregunta: "Quelle année indique le panneau supérieur ?",
                correctas: ["2100"],
                multiple: false
            },
{
                reto: 70,
                id: "R70-Av34km-fr",
                tipo: "opcion",
                pregunta: "Qu'est-ce qui couronne l'écusson ?",
                opciones: ["Une couronne", "Une chauve-souris", "Un dragon"],
                correctas: ["Une couronne"],
                multiple: false
            },
{
                reto: 71,
                id: "R71-Av34km-fr",
                tipo: "texto",
                pregunta: "Combien de perforations de projectiles pouvez-vous comptabiliser ?",
                correctas: ["?"],
                multiple: false
            },
{
                reto: 72,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
{
                reto: 73,
                id: "R73-Av34km-fr",
                tipo: "opcion",
                pregunta: "Quelle forme a la fontaine ?",
                opciones: ["Coquille", "Poisson", "Personne"],
                correctas: ["Personne"],
                multiple: false
            },
{
                reto: 74,
                id: "R74-Av34km-fr",
                tipo: "texto",
                pregunta: "En quelle année ont commencé les travaux ? Regardez la façade !",
                correctas: ["1400"],
                multiple: false
            },
{
                reto: 75,
                id: "R75-Av34km-fr",
                tipo: "texto",
                pregunta: "Sauriez-vous me dire l'année de sa dernière réhabilitation ? Vous l'avez sûrement déjà vue !",
                correctas: ["2012"],
                multiple: false
            },
{
                reto: 76,
                id: "R76-Av34km-fr",
                tipo: "texto",
                pregunta: "En quelle année ces travaux ont-ils été réalisés ? Besoin d'un indice ? Regardez la façade du bâtiment.",
                correctas: ["1756"],
                multiple: false
            },
{
                reto: 77,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
{
                reto: 78,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
{
                reto: 79,
                id: "R79-Av34km-fr",
                tipo: "opcion",
                pregunta: "Sauriez-vous me dire le nom de cet ancien fleuve ?",
                opciones: ["Turia", "Júcar", "Segura", "Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
{
                reto: 80,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
{
                reto: 81,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
{
                reto: 82,
                id: "R82-Av34km-fr",
                tipo: "opcion-multiple",
                pregunta: "À quoi peuvent servir ces ralentisseurs ?",
                opciones: ["Retenir l'eau", "Bloquer les roues des chariots", "Recueillir les saletés du fleuve"],
                correctas: ["Bloquer les roues des chariots", "Recueillir les saletés du fleuve"],
                multiple: true
            },
{
                reto: 83,
                id: "R83-Av34km-fr",
                tipo: "opcion",
                pregunta: "Au sommet des tours flotte le drapeau de Valence. Ses couleurs sont le rouge, le jaune et… quelle autre ?",
                opciones: ["Violet", "Vert", "Bleu"],
                correctas: ["Bleu"],
                multiple: false
            },
{
                reto: 84,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
{
                reto: 85,
                id: "R85-Av34km-fr",
                tipo: "opcion",
                pregunta: "À quoi est dédié le musée ?",
                opciones: ["Architecture", "Histoire", "Sciences naturelles"],
                correctas: ["Sciences naturelles"],
                multiple: false
            },
{
                reto: 86,
                id: "R86-Av34km-fr",
                tipo: "opcion",
                pregunta: "Quelle figure décore la fontaine ?",
                opciones: ["Un canard", "Une cigogne", "Un poisson"],
                correctas: ["Une cigogne"],
                multiple: false
            },
{
                reto: 87,
                id: "R87-Av34km-fr",
                tipo: "texto",
                pregunta: "Il y a une horloge sur cette façade. Quelle heure marque-t-elle ?",
                correctas: ["?"],
                multiple: false
            },
{
                reto: 88,
                id: "R88-Av34km-fr",
                tipo: "opcion",
                pregunta: "Que tient la figure dans sa main ?",
                opciones: ["Harpe", "Bouclier", "Cruche", "Épée"],
                correctas: ["Bouclier"],
                multiple: false
            },
{
                reto: 89,
                id: "R89-Av34km-fr",
                tipo: "opcion",
                pregunta: "Que porte saint Laurent dans la main ?",
                opciones: ["Une colombe", "Une cuillère", "Un gril"],
                correctas: ["Un gril"],
                multiple: false
            },
{
                reto: 90,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        it: [
            // Array de retos Aventura34km (IT)
{
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
{
                reto: 1,
                id: "R1-Av34km-it",
                tipo: "opcion",
                pregunta: "Quante avventure si possono fare con València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 2,
                id: "R2-Av34km-it",
                tipo: "opcion",
                pregunta: "È un buon momento per iniziare la sua avventura?",
                opciones: ["Sì", "No"],
                correctas: ["?"],
                multiple: false
            },
{
                reto: 3,
                id: "R3-Av34km-it",
                tipo: "opcion",
                pregunta: "Ecco la prima delle sue sfide: questa è facilissima. Saprebbe dirmi come si chiamano queste torri?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
{
                reto: 4,
                id: "PZ-19",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-19"
            },
{
                reto: 5,
                id: "R5-Av34km-it",
                tipo: "opcion",
                pregunta: "Saprebbe dirmi come si chiamano queste feste popolari di Valencia?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
{
                reto: 6,
                id: "R6-Av34km-it",
                tipo: "opcion",
                pregunta: "La natura ha scolpito lo stemma di Valencia. Cosa si può vedere in alto?",
                opciones: ["Uno scudo", "Un pipistrello", "Un drago"],
                correctas: ["Un pipistrello"],
                multiple: false
            },
{
                reto: 7,
                id: "R7-Av34km-it",
                tipo: "texto",
                pregunta: "Saprebbe indovinare quanti gradini ha?",
                correctas: ["16"],
                multiple: false
            },
{
                reto: 8,
                id: "R8-Av34km-it",
                tipo: "opcion",
                pregunta: "Che tipo di alberi può toccare adesso?",
                opciones: ["Olivi", "Aranci", "Palme"],
                correctas: ["Palme"],
                multiple: false
            },
{
                reto: 9,
                id: "R9-Av34km-it",
                tipo: "texto",
                pregunta: "Saprebbe dirmi il prezzo per accedere a questa attrazione?",
                correctas: ["Gratis"],
                multiple: false
            },
{
                reto: 10,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
{
                reto: 11,
                id: "R11-Av34km-it",
                tipo: "opcion",
                pregunta: "Di quanti monumenti è composta la Ciudad de las Artes y de las Ciencias?",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
{
                reto: 12,
                id: "R12-Av34km-it",
                tipo: "opcion",
                pregunta: "Di cosa è fatta l'horchata?",
                opciones: ["Chufa", "Orzo", "Riso"],
                correctas: ["Chufa"],
                multiple: false
            },
{
                reto: 13,
                id: "R13-Av34km-it",
                tipo: "opcion",
                pregunta: "Cosa circonda la base del ponte?",
                opciones: ["Acqua", "Erba", "Anatre"],
                correctas: ["Acqua"],
                multiple: false
            },
{
                reto: 14,
                id: "R14-Av34km-it",
                tipo: "opcion",
                pregunta: "Ricorda quale animale corona lo stemma di Valencia?",
                opciones: ["Pipistrello", "Drago", "Leone"],
                correctas: ["Pipistrello"],
                multiple: false
            },
{
                reto: 15,
                id: "R15-Av34km-it",
                tipo: "opcion",
                pregunta: "Cosa si può vedere sulla locomotiva?",
                opciones: ["Un drago", "Una stella", "Una data"],
                correctas: ["Una stella"],
                multiple: false
            },
{
                reto: 16,
                id: "R16-Av34km-it",
                tipo: "opcion-multiple",
                pregunta: "Quali elementi si possono vedere in questa scena?",
                opciones: ["Un fallero e una fallera", "Arance", "Uva"],
                correctas: ["Un fallero e una fallera", "Arance", "Uva"],
                multiple: true
            },
{
                reto: 17,
                id: "R17-Av34km-it",
                tipo: "opcion-multiple",
                pregunta: "Che cosa può essere?",
                opciones: ["Pagnotte", "Granchi", "Mele"],
                correctas: ["Pagnotte", "Granchi"],
                multiple: true
            },
{
                reto: 18,
                id: "R18-Av34km-it",
                tipo: "texto",
                pregunta: "Quanti animali riesce a contare? Noti: tra questi ci sono mucche, maiali…",
                correctas: ["?"],
                multiple: false
            },
{
                reto: 19,
                id: "PZ-20",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-20"
            },
{
                reto: 20,
                id: "R20-Av34km-it",
                tipo: "texto",
                pregunta: "Quanti piani ha questo monumento, piano terra compreso?",
                correctas: ["4"],
                multiple: false
            },
{
                reto: 21,
                id: "R21-Av34km-it",
                tipo: "opcion",
                pregunta: "Presti attenzione alla facciata della prima torre! Quale agrume naturale di Valencia decora la facciata?",
                opciones: ["Limoni", "Pompelmi", "Arance"],
                correctas: ["Arance"],
                multiple: false
            },
{
                reto: 22,
                id: "R22-Av34km-it",
                tipo: "texto",
                pregunta: "Riesce a trovare la sua lingua?",
                correctas: ["Sì? No?"],
                multiple: false
            },
{
                reto: 23,
                id: "R23-Av34km-it",
                tipo: "opcion",
                pregunta: "Ricorda quale animale corona lo stemma municipale?",
                opciones: ["Un drago", "Un pipistrello", "Un cavallo"],
                correctas: ["Un pipistrello"],
                multiple: false
            },
{
                reto: 24,
                id: "R24-Av34km-it",
                tipo: "opcion-multiple",
                pregunta: "Sull'ingresso principale, in un arco a tutto sesto, figure allegoriche rappresentano i cinque continenti. Cosa porta la figura centrale?",
                opciones: ["Una torcia", "Una spada", "Una corona"],
                correctas: ["Una torcia", "Una spada"],
                multiple: true
            },
{
                reto: 25,
                id: "R25-Av34km-it",
                tipo: "opcion",
                pregunta: "Cosa porta la figura in mano?",
                opciones: ["Una bilancia", "Un libro", "Una penna"],
                correctas: ["Una bilancia"],
                multiple: false
            },
{
                reto: 26,
                id: "R26-Av34km-it",
                tipo: "texto",
                pregunta: "Quanti piani ha l'edificio, piano terra compreso?",
                correctas: ["10"]
            },
{
                reto: 27,
                id: "R27-Av34km-it",
                tipo: "opcion",
                pregunta: "Cerchi la vetrata con i colori della Senyera valenciana sulla facciata dell'edificio. Saprebbe determinare che forma ha?",
                opciones: ["Quadrangolare", "Rotonda", "Triangolare"],
                correctas: ["Rotonda"],
                multiple: false
            },
{
                reto: 28,
                id: "R28-Av34km-it",
                tipo: "opcion-multiple",
                pregunta: "Cosa tiene la Vergine in mano?",
                opciones: ["Un rosario", "Un bambino", "Una corona"],
                correctas: ["Un rosario", "Un bambino"],
                multiple: true
            },
{
                reto: 29,
                id: "R29-Av34km-it",
                tipo: "opcion",
                pregunta: "Cosa consegna l'angelo al bambino?",
                opciones: ["Una colomba", "Un orbe", "Cibo"],
                correctas: ["Un orbe"],
                multiple: false
            },
{
                reto: 30,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
{
                reto: 31,
                id: "R31-Av34km-it",
                tipo: "opcion-multiple",
                pregunta: "Il barcaiolo che rema controcorrente.",
                opciones: ["Un uomo con il viso triste che manovra una piccola barca di legno fugge controcorrente da un mostro."],
                correctas: ["Un uomo con il viso triste che manovra una piccola barca di legno fugge controcorrente da un mostro."],
                multiple: true
            },
{
                reto: 32,
                id: "R32-Av34km-it",
                tipo: "opcion-multiple",
                pregunta: "Un albero morto, simbolo del peccato, si vede tra le due ante della porta e svolge la funzione di pilastro divisorio.",
                opciones: ["Osservi in cima all'albero come 4 uomini nudi si frustano a vicenda."],
                correctas: ["Osservi in cima all'albero come 4 uomini nudi si frustano a vicenda."],
                multiple: true
            },
{
                reto: 33,
                id: "R33-Av34km-it",
                tipo: "opcion-multiple",
                pregunta: "A destra, un angelo che mostra il suo pene e...",
                opciones: ["si accinge a introdurlo in un vaso che regge con l'altra mano. Qualcosa di strano e insolito, non le pare?"],
                correctas: ["si accinge a introdurlo in un vaso che regge con l'altra mano. Qualcosa di strano e insolito, non le pare?"],
                multiple: true
            },
{
                reto: 34,
                id: "R34-Av34km-it",
                tipo: "opcion-multiple",
                pregunta: "Al centro, il barbuto e il leone:",
                opciones: ["Scena originale e contraddittoria nella quale il mansueto è precisamente il leone e non il vecchio barbuto."],
                correctas: ["Scena originale e contraddittoria nella quale il mansueto è precisamente il leone e non il vecchio barbuto."],
                multiple: true
            },
{
                reto: 35,
                id: "R35-Av34km-it",
                tipo: "opcion-multiple",
                pregunta: "Ecco una sfida extra! Cerchi il fornicatore della Lonja!",
                opciones: ["In una delle sue finestre troverà un uomo scolpito: non se ne vede la testa, ma i genitali sì, e molto chiaramente."],
                correctas: ["In una delle sue finestre troverà un uomo scolpito: non se ne vede la testa, ma i genitali sì, e molto chiaramente."],
                multiple: true
            },
{
                reto: 36,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
{
                reto: 37,
                id: "R37-Av34km-it",
                tipo: "texto",
                pregunta: "Quanto misura l'ingresso dell'edificio stretto?",
                correctas: ["1,07 metri"]
            },
{
                reto: 38,
                id: "R38-Av34km-it",
                tipo: "opcion-multiple",
                pregunta: "Tre archi ciechi: due di essi sono lisci e il terzo è stato lasciato grezzo. Cosa si può vedere in quell'arco grezzo?",
                opciones: ["Un volto", "Un torso", "Una gargolla"],
                correctas: ["Un volto", "Un torso"],
                multiple: true
            },
{
                reto: 39,
                id: "R39-Av34km-it",
                tipo: "opcion",
                pregunta: "Cosa si trova in cima alla torre barocca di Santa Catalina?",
                opciones: ["Una croce", "Il sole", "Una colomba"],
                correctas: ["Una croce"],
                multiple: false
            },
{
                reto: 40,
                id: "R40-Av34km-it",
                tipo: "texto",
                pregunta: "Di che colore sono le tegole della cupola della torre barocca di Santa Catalina?",
                correctas: ["Marroni"]
            },
{
                reto: 41,
                id: "R41-Av34km-it",
                tipo: "opcion",
                pregunta: "Saprebbe determinare che geometria ha la Torre del Miguelete di Valencia?",
                opciones: ["Esagonale", "Ottagonale", "Quadrangolare"],
                correctas: ["Ottagonale"],
                multiple: false
            },
{
                reto: 42,
                id: "R42-Av34km-it",
                tipo: "texto",
                pregunta: "Quante finestre riesce a vedere?",
                correctas: ["?"]
            },
{
                reto: 43,
                id: "R43-Av34km-it",
                tipo: "opcion-multiple",
                pregunta: "Cosa si può vedere a più di 35 metri di altezza in cima al portale barocco?",
                opciones: ["Una sfera", "Un pipistrello", "Una croce", "Un cavallo"],
                correctas: ["Una sfera", "Una croce"],
                multiple: true
            },
{
                reto: 44,
                id: "R44-Av34km-it",
                tipo: "texto",
                pregunta: "Quanti archi compongono la porta?",
                correctas: ["6"],
                multiple: false
            },
{
                reto: 45,
                id: "R45-Av34km-it",
                tipo: "opcion",
                pregunta: "Quale figura scolpita si può vedere nella cornice del retablo?",
                opciones: ["Un drago", "Un pipistrello", "Una corona"],
                correctas: ["Una corona"],
                multiple: false
            },
{
                reto: 46,
                id: "R46-Av34km-it",
                tipo: "opcion-multiple",
                pregunta: "Cosa si può vedere dentro?",
                opciones: ["Un altare", "Una bandiera", "Una spada"],
                correctas: ["Un altare", "Una bandiera"],
                multiple: true
            },
{
                reto: 47,
                id: "R47-Av34km-it",
                tipo: "texto",
                pregunta: "Su questa porta c'è una targa commemorativa. In che anno fu esposta tale targa?",
                correctas: ["1952"]
            },
{
                reto: 48,
                id: "R48-Av34km-it",
                tipo: "texto",
                pregunta: "In che anno fu edificato questo palazzo? Un indizio! Guardi nella parte superiore della facciata.",
                correctas: ["1906"]
            },
{
                reto: 49,
                id: "R49-Av34km-it",
                tipo: "opcion",
                pregunta: "Guardando l'immagine di San Valero, quale oggetto potrebbe indicarci che fu prigioniero?",
                opciones: ["Le catene", "Il libro", "La sua espressione triste"],
                correctas: ["Le catene"],
                multiple: false
            },
{
                reto: 50,
                id: "R50-Av34km-it",
                tipo: "opcion",
                pregunta: "Cosa si può vedere dentro?",
                opciones: ["Un'arena per le corride", "Dei bagni romani", "Una stazione della metropolitana"],
                correctas: ["Dei bagni romani"],
                multiple: false
            },
{
                reto: 51,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
{
                reto: 52,
                id: "R52-Av34km-it",
                tipo: "opcion",
                pregunta: "Saprebbe determinare che geometria ha?",
                opciones: ["Esagonale", "Ottagonale", "Quadrangolare"],
                correctas: ["Ottagonale"],
                multiple: false
            },
{
                reto: 53,
                id: "R53-Av34km-it",
                tipo: "opcion",
                pregunta: "Con quale mano regge Nettuno la cornucopia dell'abbondanza?",
                opciones: ["Sinistra", "Destra"],
                correctas: ["Destra"],
                multiple: false
            },
{
                reto: 54,
                id: "R54-Av34km-it",
                tipo: "texto",
                pregunta: "Quante figure circondano la fontana?",
                correctas: ["8"]
            },
{
                reto: 55,
                id: "R55-Av34km-it",
                tipo: "opcion",
                pregunta: "Quale delle due torri del Palacio de la Generalitat crede che sia la più recente: quella della piazza o quella che ha davanti adesso?",
                opciones: ["Quella della piazza", "Quella che ha davanti"],
                correctas: ["Quella che ha davanti"],
                multiple: false
            },
{
                reto: 56,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
{
                reto: 57,
                id: "R57-Av34km-it",
                tipo: "opcion-multiple",
                pregunta: "Cosa si può vedere in questo pannello in ceramica? Sono teschi? È una croce? C'è anche una colomba?",
                opciones: ["Teschi", "Colombe", "Croce"],
                correctas: ["Teschi", "Croce"],
                multiple: true
            },
{
                reto: 58,
                id: "R58-Av34km-it",
                tipo: "opcion",
                pregunta: "Quante campane ospita questa torre?",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
{
                reto: 59,
                id: "R59-Av34km-it",
                tipo: "opcion",
                pregunta: "Cosa regge la figura con le mani?",
                opciones: ["Uno scudo", "Una conchiglia", "Una brocca", "Una spada"],
                correctas: ["Una conchiglia"],
                multiple: false
            },
{
                reto: 60,
                id: "R60-Av34km-it",
                tipo: "opcion",
                pregunta: "Che direzione prende il sentiero stabilito?",
                opciones: ["Nord", "Sud", "Est", "Ovest"],
                correctas: ["Nord"],
                multiple: false
            },
{
                reto: 61,
                id: "R61-Av34km-it",
                tipo: "opcion",
                pregunta: "Quante porte aveva l'antica cinta muraria araba di Balansiya?",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 62,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
{
                reto: 63,
                id: "R63-Av34km-it",
                tipo: "opcion",
                pregunta: "Sopra l'architrave della porta spicca lo stemma dell'Ordine del Carmelo. Cosa corona lo stemma?",
                opciones: ["Una corona", "Una croce", "Una stella"],
                correctas: ["Una corona"],
                multiple: false
            },
{
                reto: 64,
                id: "R64-Av34km-it",
                tipo: "opcion",
                pregunta: "Cosa porta la Vergine in braccio?",
                opciones: ["Un cuore", "Una colomba", "Il Bambino Gesù"],
                correctas: ["Il Bambino Gesù"],
                multiple: false
            },
{
                reto: 65,
                id: "R65-Av34km-it",
                tipo: "opcion-multiple",
                pregunta: "Cosa porta Santa Teresa nelle mani?",
                opciones: ["Una penna", "Una spada", "Un libro", "Una brocca"],
                correctas: ["Una penna", "Un libro"],
                multiple: true
            },
{
                reto: 66,
                id: "R66-Av34km-it",
                tipo: "texto",
                pregunta: "Quanto costa il biglietto di questo museo?",
                correctas: ["Gratis"],
                multiple: false
            },
{
                reto: 67,
                id: "R67-Av34km-it",
                tipo: "opcion",
                pregunta: "Quanti gatti si possono vedere rappresentati nel pannello?",
                opciones: ["3", "4", "5"],
                correctas: ["4"],
                multiple: false
            },
{
                reto: 68,
                id: "R68-Av34km-it",
                tipo: "texto",
                pregunta: "Quale altezza indica questo pannello?",
                correctas: ["1,90 metri"],
                multiple: false
            },
{
                reto: 69,
                id: "R69-Av34km-it",
                tipo: "texto",
                pregunta: "Quale anno indica il pannello superiore?",
                correctas: ["2100"],
                multiple: false
            },
{
                reto: 70,
                id: "R70-Av34km-it",
                tipo: "opcion",
                pregunta: "Cosa corona lo stemma?",
                opciones: ["Una corona", "Un pipistrello", "Un drago"],
                correctas: ["Una corona"],
                multiple: false
            },
{
                reto: 71,
                id: "R71-Av34km-it",
                tipo: "texto",
                pregunta: "Quante perforazioni di proiettili riesce a contare?",
                correctas: ["?"],
                multiple: false
            },
{
                reto: 72,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
{
                reto: 73,
                id: "R73-Av34km-it",
                tipo: "opcion",
                pregunta: "Che forma ha la fontana?",
                opciones: ["Conchiglia", "Pesce", "Persona"],
                correctas: ["Persona"],
                multiple: false
            },
{
                reto: 74,
                id: "R74-Av34km-it",
                tipo: "texto",
                pregunta: "In quale anno iniziarono i lavori? Guardi sulla facciata!",
                correctas: ["1400"],
                multiple: false
            },
{
                reto: 75,
                id: "R75-Av34km-it",
                tipo: "texto",
                pregunta: "Saprebbe dirmi l'anno del suo ultimo restauro? Sicuramente lo ha già visto!",
                correctas: ["2012"],
                multiple: false
            },
{
                reto: 76,
                id: "R76-Av34km-it",
                tipo: "texto",
                pregunta: "In quale anno furono effettuati quei lavori? Ha bisogno di un suggerimento? Guardi la facciata dell'edificio.",
                correctas: ["1756"],
                multiple: false
            },
{
                reto: 77,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
{
                reto: 78,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
{
                reto: 79,
                id: "R79-Av34km-it",
                tipo: "opcion",
                pregunta: "Saprebbe dirmi il nome di questo antico fiume?",
                opciones: ["Turia", "Júcar", "Segura", "Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
{
                reto: 80,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
{
                reto: 81,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
{
                reto: 82,
                id: "R82-Av34km-it",
                tipo: "opcion-multiple",
                pregunta: "Quali usi possono avere quei dossi?",
                opciones: ["Fermare l'acqua", "Bloccare le ruote dei carri", "Raccogliere i detriti del fiume"],
                correctas: ["Bloccare le ruote dei carri", "Raccogliere i detriti del fiume"],
                multiple: true
            },
{
                reto: 83,
                id: "R83-Av34km-it",
                tipo: "opcion",
                pregunta: "In cima alle torri sventola la bandiera di Valencia. I suoi colori sono il rosso, il giallo e… quale altro?",
                opciones: ["Viola", "Verde", "Blu"],
                correctas: ["Blu"],
                multiple: false
            },
{
                reto: 84,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
{
                reto: 85,
                id: "R85-Av34km-it",
                tipo: "opcion",
                pregunta: "A cosa è dedicato il museo?",
                opciones: ["Architettura", "Storia", "Scienze Naturali"],
                correctas: ["Scienze Naturali"],
                multiple: false
            },
{
                reto: 86,
                id: "R86-Av34km-it",
                tipo: "opcion",
                pregunta: "Quale figura decora la fontana?",
                opciones: ["Un'anatra", "Una cicogna", "Un pesce"],
                correctas: ["Una cicogna"],
                multiple: false
            },
{
                reto: 87,
                id: "R87-Av34km-it",
                tipo: "texto",
                pregunta: "Su questa facciata c'è un orologio. Che ora segna?",
                correctas: ["?"],
                multiple: false
            },
{
                reto: 88,
                id: "R88-Av34km-it",
                tipo: "opcion",
                pregunta: "Cosa regge la figura con la mano?",
                opciones: ["Arpa", "Scudo", "Brocca", "Spada"],
                correctas: ["Scudo"],
                multiple: false
            },
{
                reto: 89,
                id: "R89-Av34km-it",
                tipo: "opcion",
                pregunta: "Cosa porta San Lorenzo in mano?",
                opciones: ["Una colomba", "Un cucchiaio", "Una graticola"],
                correctas: ["Una graticola"],
                multiple: false
            },
{
                reto: 90,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        nl: [
            // Array de retos Aventura34km (NL)
{
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
{
                reto: 1,
                id: "R1-Av34km-nl",
                tipo: "opcion",
                pregunta: "Hoeveel avonturen kunt u beleven met València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 2,
                id: "R2-Av34km-nl",
                tipo: "opcion",
                pregunta: "Is het een goed moment om uw avontuur te beginnen?",
                opciones: ["Ja", "Nee"],
                correctas: ["?"],
                multiple: false
            },
{
                reto: 3,
                id: "R3-Av34km-nl",
                tipo: "opcion",
                pregunta: "Hier komt de eerste van uw uitdagingen; deze is heel gemakkelijk. Kunt u mij zeggen hoe deze torens heten?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
{
                reto: 4,
                id: "PZ-19",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-19"
            },
{
                reto: 5,
                id: "R5-Av34km-nl",
                tipo: "opcion",
                pregunta: "Kunt u mij zeggen hoe deze volksfeesten van Valencia heten?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
{
                reto: 6,
                id: "R6-Av34km-nl",
                tipo: "opcion",
                pregunta: "De natuur heeft het wapenschild van Valencia gebeeldhouwd. Wat is er bovenaan te zien?",
                opciones: ["Een schild", "Een vleermuis", "Een draak"],
                correctas: ["Een vleermuis"],
                multiple: false
            },
{
                reto: 7,
                id: "R7-Av34km-nl",
                tipo: "texto",
                pregunta: "Kunt u raden hoeveel treden de brug heeft?",
                correctas: ["16"],
                multiple: false
            },
{
                reto: 8,
                id: "R8-Av34km-nl",
                tipo: "opcion",
                pregunta: "Wat voor bomen kunt u op dit moment aanraken?",
                opciones: ["Olijfbomen", "Sinaasappelbomen", "Palmbomen"],
                correctas: ["Palmbomen"],
                multiple: false
            },
{
                reto: 9,
                id: "R9-Av34km-nl",
                tipo: "texto",
                pregunta: "Kunt u mij zeggen wat de toegang tot deze attractie kost?",
                correctas: ["Gratis"],
                multiple: false
            },
{
                reto: 10,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
{
                reto: 11,
                id: "R11-Av34km-nl",
                tipo: "opcion",
                pregunta: "Uit hoeveel monumenten bestaat de Ciudad de las Artes y de las Ciencias?",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
{
                reto: 12,
                id: "R12-Av34km-nl",
                tipo: "opcion",
                pregunta: "Waarvan wordt horchata gemaakt?",
                opciones: ["Chufa", "Gerst", "Rijst"],
                correctas: ["Chufa"],
                multiple: false
            },
{
                reto: 13,
                id: "R13-Av34km-nl",
                tipo: "opcion",
                pregunta: "Wat omgeeft de voet van de brug?",
                opciones: ["Water", "Gras", "Eenden"],
                correctas: ["Water"],
                multiple: false
            },
{
                reto: 14,
                id: "R14-Av34km-nl",
                tipo: "opcion",
                pregunta: "Weet u nog welk dier het wapenschild van Valencia kroont?",
                opciones: ["Vleermuis", "Draak", "Leeuw"],
                correctas: ["Vleermuis"],
                multiple: false
            },
{
                reto: 15,
                id: "R15-Av34km-nl",
                tipo: "opcion",
                pregunta: "Wat is er te zien op de locomotief?",
                opciones: ["Een draak", "Een ster", "Een datum"],
                correctas: ["Een ster"],
                multiple: false
            },
{
                reto: 16,
                id: "R16-Av34km-nl",
                tipo: "opcion-multiple",
                pregunta: "Welke elementen zijn te zien in deze scène?",
                opciones: ["Een fallero en een fallera", "Sinaasappels", "Druiven"],
                correctas: ["Een fallero en een fallera", "Sinaasappels", "Druiven"],
                multiple: true
            },
{
                reto: 17,
                id: "R17-Av34km-nl",
                tipo: "opcion-multiple",
                pregunta: "Wat kan het zijn?",
                opciones: ["Broden", "Krabben", "Appels"],
                correctas: ["Broden", "Krabben"],
                multiple: true
            },
{
                reto: 18,
                id: "R18-Av34km-nl",
                tipo: "texto",
                pregunta: "Hoeveel dieren kunt u tellen? Let op: er zijn onder meer koeien, varkens…",
                correctas: ["?"],
                multiple: false
            },
{
                reto: 19,
                id: "PZ-20",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-20"
            },
{
                reto: 20,
                id: "R20-Av34km-nl",
                tipo: "texto",
                pregunta: "Hoeveel verdiepingen heeft dit monument, de begane grond meegerekend?",
                correctas: ["4"],
                multiple: false
            },
{
                reto: 21,
                id: "R21-Av34km-nl",
                tipo: "opcion",
                pregunta: "Let goed op de gevel van de eerste toren! Welk citrusfruit dat van nature in Valencia voorkomt, versiert de gevel?",
                opciones: ["Citroenen", "Grapefruits", "Sinaasappels"],
                correctas: ["Sinaasappels"],
                multiple: false
            },
{
                reto: 22,
                id: "R22-Av34km-nl",
                tipo: "texto",
                pregunta: "Kunt u uw taal vinden?",
                correctas: ["Ja? Nee?"],
                multiple: false
            },
{
                reto: 23,
                id: "R23-Av34km-nl",
                tipo: "opcion",
                pregunta: "Weet u nog welk dier het stadswapen kroont?",
                opciones: ["Een draak", "Een vleermuis", "Een paard"],
                correctas: ["Een vleermuis"],
                multiple: false
            },
{
                reto: 24,
                id: "R24-Av34km-nl",
                tipo: "opcion-multiple",
                pregunta: "Boven de hoofdingang, in een rondboog, stellen allegorische figuren de vijf continenten voor. Wat draagt de middelste figuur?",
                opciones: ["Een fakkel", "Een zwaard", "Een kroon"],
                correctas: ["Een fakkel", "Een zwaard"],
                multiple: true
            },
{
                reto: 25,
                id: "R25-Av34km-nl",
                tipo: "opcion",
                pregunta: "Wat draagt het beeld in zijn hand?",
                opciones: ["Een weegschaal", "Een boek", "Een pen"],
                correctas: ["Een weegschaal"],
                multiple: false
            },
{
                reto: 26,
                id: "R26-Av34km-nl",
                tipo: "texto",
                pregunta: "Hoeveel verdiepingen heeft het gebouw, de begane grond meegerekend?",
                correctas: ["10"]
            },
{
                reto: 27,
                id: "R27-Av34km-nl",
                tipo: "opcion",
                pregunta: "Zoek in de gevel van het gebouw het glas-in-loodraam met de kleuren van de Valenciaanse Senyera. Kunt u zeggen welke vorm het heeft?",
                opciones: ["Vierhoekig", "Rond", "Driehoekig"],
                correctas: ["Rond"],
                multiple: false
            },
{
                reto: 28,
                id: "R28-Av34km-nl",
                tipo: "opcion-multiple",
                pregunta: "Wat houdt de Maagd in haar hand?",
                opciones: ["Een rozenkrans", "Een kind", "Een kroon"],
                correctas: ["Een rozenkrans", "Een kind"],
                multiple: true
            },
{
                reto: 29,
                id: "R29-Av34km-nl",
                tipo: "opcion",
                pregunta: "Wat overhandigt de engel aan het kind?",
                opciones: ["Een duif", "Een wereldbol", "Voedsel"],
                correctas: ["Een wereldbol"],
                multiple: false
            },
{
                reto: 30,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
{
                reto: 31,
                id: "R31-Av34km-nl",
                tipo: "opcion-multiple",
                pregunta: "De schipper die tegen de stroom in roeit.",
                opciones: ["Een man met een droevig gezicht die een klein houten bootje bestuurt, ontsnapt tegen de stroom in aan een monster."],
                correctas: ["Een man met een droevig gezicht die een klein houten bootje bestuurt, ontsnapt tegen de stroom in aan een monster."],
                multiple: true
            },
{
                reto: 32,
                id: "R32-Av34km-nl",
                tipo: "opcion-multiple",
                pregunta: "Een dode boom, symbool van de zonde, is te zien tussen de twee deurvleugels en doet dienst als middenstijl.",
                opciones: ["Kijk in de kruin van de boom hoe 4 naakte mannen elkaar geselen."],
                correctas: ["Kijk in de kruin van de boom hoe 4 naakte mannen elkaar geselen."],
                multiple: true
            },
{
                reto: 33,
                id: "R33-Av34km-nl",
                tipo: "opcion-multiple",
                pregunta: "Rechts een engel die zijn penis toont en…",
                opciones: ["…op het punt staat hem in een vaas te steken die hij met de andere hand vasthoudt. Wel wat vreemd en ongewoon, vindt u niet?"],
                correctas: ["…op het punt staat hem in een vaas te steken die hij met de andere hand vasthoudt. Wel wat vreemd en ongewoon, vindt u niet?"],
                multiple: true
            },
{
                reto: 34,
                id: "R34-Av34km-nl",
                tipo: "opcion-multiple",
                pregunta: "In het midden, de bebaarde man en de leeuw:",
                opciones: ["Een origineel en tegenstrijdig tafereel, waarin juist de leeuw tam is en niet de bebaarde grijsaard."],
                correctas: ["Een origineel en tegenstrijdig tafereel, waarin juist de leeuw tam is en niet de bebaarde grijsaard."],
                multiple: true
            },
{
                reto: 35,
                id: "R35-Av34km-nl",
                tipo: "opcion-multiple",
                pregunta: "Hier is een extra uitdaging! Zoek de ontuchtpleger van de Lonja!",
                opciones: ["In een van haar ramen vindt u een uitgehouwen man: zijn hoofd is niet te zien, maar zijn geslachtsdelen wel, en zeer duidelijk."],
                correctas: ["In een van haar ramen vindt u een uitgehouwen man: zijn hoofd is niet te zien, maar zijn geslachtsdelen wel, en zeer duidelijk."],
                multiple: true
            },
{
                reto: 36,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
{
                reto: 37,
                id: "R37-Av34km-nl",
                tipo: "texto",
                pregunta: "Hoe breed is de ingang van het smalle gebouw?",
                correctas: ["1,07 meter"]
            },
{
                reto: 38,
                id: "R38-Av34km-nl",
                tipo: "opcion-multiple",
                pregunta: "Drie blinde bogen: twee ervan zijn glad en de derde bleef ongepleisterd. Wat is er in die ongepleisterde boog te zien?",
                opciones: ["Een gezicht", "Een torso", "Een waterspuwer"],
                correctas: ["Een gezicht", "Een torso"],
                multiple: true
            },
{
                reto: 39,
                id: "R39-Av34km-nl",
                tipo: "opcion",
                pregunta: "Wat bevindt zich helemaal boven op de barokke toren van Santa Catalina?",
                opciones: ["Een kruis", "De zon", "Een duif"],
                correctas: ["Een kruis"],
                multiple: false
            },
{
                reto: 40,
                id: "R40-Av34km-nl",
                tipo: "texto",
                pregunta: "Welke kleur hebben de dakpannen van de koepel van de barokke toren van Santa Catalina?",
                correctas: ["Bruin"]
            },
{
                reto: 41,
                id: "R41-Av34km-nl",
                tipo: "opcion",
                pregunta: "Kunt u bepalen welke vorm de Torre del Miguelete van Valencia heeft?",
                opciones: ["Zeshoekig", "Achthoekig", "Vierhoekig"],
                correctas: ["Achthoekig"],
                multiple: false
            },
{
                reto: 42,
                id: "R42-Av34km-nl",
                tipo: "texto",
                pregunta: "Hoeveel ramen kunt u zien?",
                correctas: ["?"]
            },
{
                reto: 43,
                id: "R43-Av34km-nl",
                tipo: "opcion-multiple",
                pregunta: "Wat is er te zien op meer dan 35 meter hoogte boven op het barokke portaal?",
                opciones: ["Een bol", "Een vleermuis", "Een kruis", "Een paard"],
                correctas: ["Een bol", "Een kruis"],
                multiple: true
            },
{
                reto: 44,
                id: "R44-Av34km-nl",
                tipo: "texto",
                pregunta: "Uit hoeveel bogen bestaat de poort?",
                correctas: ["6"],
                multiple: false
            },
{
                reto: 45,
                id: "R45-Av34km-nl",
                tipo: "opcion",
                pregunta: "Welke gebeeldhouwde figuur is te zien in de lijst van het tableau?",
                opciones: ["Een draak", "Een vleermuis", "Een kroon"],
                correctas: ["Een kroon"],
                multiple: false
            },
{
                reto: 46,
                id: "R46-Av34km-nl",
                tipo: "opcion-multiple",
                pregunta: "Wat is er binnen te zien?",
                opciones: ["Een altaar", "Een vlag", "Een zwaard"],
                correctas: ["Een altaar", "Een vlag"],
                multiple: true
            },
{
                reto: 47,
                id: "R47-Av34km-nl",
                tipo: "texto",
                pregunta: "Boven deze deur hangt een gedenkplaat. In welk jaar werd die plaat aangebracht?",
                correctas: ["1952"]
            },
{
                reto: 48,
                id: "R48-Av34km-nl",
                tipo: "texto",
                pregunta: "In welk jaar werd dit pand gebouwd? Een aanwijzing! Kijk boven aan de gevel.",
                correctas: ["1906"]
            },
{
                reto: 49,
                id: "R49-Av34km-nl",
                tipo: "opcion",
                pregunta: "Kijk naar het beeld van San Valero: welk voorwerp zou ons kunnen vertellen dat hij gevangen zat?",
                opciones: ["De ketens", "Het boek", "Zijn verdrietige gezicht"],
                correctas: ["De ketens"],
                multiple: false
            },
{
                reto: 50,
                id: "R50-Av34km-nl",
                tipo: "opcion",
                pregunta: "Wat is er binnen te zien?",
                opciones: ["Een arena voor stierengevechten", "Romeinse baden", "Een metrostation"],
                correctas: ["Romeinse baden"],
                multiple: false
            },
{
                reto: 51,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
{
                reto: 52,
                id: "R52-Av34km-nl",
                tipo: "opcion",
                pregunta: "Kunt u bepalen welke vorm hij heeft?",
                opciones: ["Zeshoekig", "Achthoekig", "Vierhoekig"],
                correctas: ["Achthoekig"],
                multiple: false
            },
{
                reto: 53,
                id: "R53-Av34km-nl",
                tipo: "opcion",
                pregunta: "Met welke hand houdt Neptunus de hoorn des overvloeds vast?",
                opciones: ["Links", "Rechts"],
                correctas: ["Rechts"],
                multiple: false
            },
{
                reto: 54,
                id: "R54-Av34km-nl",
                tipo: "texto",
                pregunta: "Hoeveel figuren omringen de fontein?",
                correctas: ["8"]
            },
{
                reto: 55,
                id: "R55-Av34km-nl",
                tipo: "opcion",
                pregunta: "Welke van de twee torens van het Palacio de la Generalitat is volgens u de nieuwste: die aan het plein of deze, die u nu voor u heeft?",
                opciones: ["Die aan het plein", "Deze, die u voor u heeft"],
                correctas: ["Deze, die u voor u heeft"],
                multiple: false
            },
{
                reto: 56,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
{
                reto: 57,
                id: "R57-Av34km-nl",
                tipo: "opcion-multiple",
                pregunta: "Wat is er te zien op dit keramische paneel? Zijn het doodshoofden? Is het een kruis? Is er ook een duif?",
                opciones: ["Doodshoofden", "Duiven", "Kruis"],
                correctas: ["Doodshoofden", "Kruis"],
                multiple: true
            },
{
                reto: 58,
                id: "R58-Av34km-nl",
                tipo: "opcion",
                pregunta: "Hoeveel klokken herbergt deze toren?",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
{
                reto: 59,
                id: "R59-Av34km-nl",
                tipo: "opcion",
                pregunta: "Wat houdt de figuur in zijn handen?",
                opciones: ["Een schild", "Een schelp", "Een kruik", "Een zwaard"],
                correctas: ["Een schelp"],
                multiple: false
            },
{
                reto: 60,
                id: "R60-Av34km-nl",
                tipo: "opcion",
                pregunta: "In welke richting gaat de uitgezette route?",
                opciones: ["Noord", "Zuid", "Oost", "West"],
                correctas: ["Noord"],
                multiple: false
            },
{
                reto: 61,
                id: "R61-Av34km-nl",
                tipo: "opcion",
                pregunta: "Hoeveel poorten had de oude Arabische stadsmuur van Balansiya?",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 62,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
{
                reto: 63,
                id: "R63-Av34km-nl",
                tipo: "opcion",
                pregunta: "Boven de bovendorpel van de deur springt het wapenschild van de karmelietenorde in het oog. Wat bekroont het wapenschild?",
                opciones: ["Een kroon", "Een kruis", "Een ster"],
                correctas: ["Een kroon"],
                multiple: false
            },
{
                reto: 64,
                id: "R64-Av34km-nl",
                tipo: "opcion",
                pregunta: "Wat draagt de Maagd in haar armen?",
                opciones: ["Een hart", "Een duif", "Het kindje Jezus"],
                correctas: ["Het kindje Jezus"],
                multiple: false
            },
{
                reto: 65,
                id: "R65-Av34km-nl",
                tipo: "opcion-multiple",
                pregunta: "Wat houdt de heilige Teresa in haar handen?",
                opciones: ["Een veer", "Een zwaard", "Een boek", "Een kruik"],
                correctas: ["Een veer", "Een boek"],
                multiple: true
            },
{
                reto: 66,
                id: "R66-Av34km-nl",
                tipo: "texto",
                pregunta: "Hoeveel kost de toegang tot dit museum?",
                correctas: ["Gratis"],
                multiple: false
            },
{
                reto: 67,
                id: "R67-Av34km-nl",
                tipo: "opcion",
                pregunta: "Hoeveel katten zijn er afgebeeld op het paneel?",
                opciones: ["3", "4", "5"],
                correctas: ["4"],
                multiple: false
            },
{
                reto: 68,
                id: "R68-Av34km-nl",
                tipo: "texto",
                pregunta: "Welke hoogte geeft dit paneel aan?",
                correctas: ["1,90 meter"],
                multiple: false
            },
{
                reto: 69,
                id: "R69-Av34km-nl",
                tipo: "texto",
                pregunta: "Welk jaar geeft het bovenste paneel aan?",
                correctas: ["2100"],
                multiple: false
            },
{
                reto: 70,
                id: "R70-Av34km-nl",
                tipo: "opcion",
                pregunta: "Wat bekroont het wapenschild?",
                opciones: ["Een kroon", "Een vleermuis", "Een draak"],
                correctas: ["Een kroon"],
                multiple: false
            },
{
                reto: 71,
                id: "R71-Av34km-nl",
                tipo: "texto",
                pregunta: "Hoeveel kogelgaten kunt u tellen?",
                correctas: ["?"],
                multiple: false
            },
{
                reto: 72,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
{
                reto: 73,
                id: "R73-Av34km-nl",
                tipo: "opcion",
                pregunta: "Welke vorm heeft de fontein?",
                opciones: ["Schelp", "Vis", "Persoon"],
                correctas: ["Persoon"],
                multiple: false
            },
{
                reto: 74,
                id: "R74-Av34km-nl",
                tipo: "texto",
                pregunta: "In welk jaar begonnen de werkzaamheden? Kijk op de gevel!",
                correctas: ["1400"],
                multiple: false
            },
{
                reto: 75,
                id: "R75-Av34km-nl",
                tipo: "texto",
                pregunta: "Kunt u mij het jaar van de laatste restauratie vertellen? U heeft het vast al gezien!",
                correctas: ["2012"],
                multiple: false
            },
{
                reto: 76,
                id: "R76-Av34km-nl",
                tipo: "texto",
                pregunta: "In welk jaar werden die werkzaamheden uitgevoerd? Heeft u een aanwijzing nodig? Kijk op de gevel van het gebouw.",
                correctas: ["1756"],
                multiple: false
            },
{
                reto: 77,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
{
                reto: 78,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
{
                reto: 79,
                id: "R79-Av34km-nl",
                tipo: "opcion",
                pregunta: "Kunt u mij de naam van deze oude rivier vertellen?",
                opciones: ["Turia", "Júcar", "Segura", "Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
{
                reto: 80,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
{
                reto: 81,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
{
                reto: 82,
                id: "R82-Av34km-nl",
                tipo: "opcion-multiple",
                pregunta: "Waarvoor zouden die drempels kunnen dienen?",
                opciones: ["Het water tegenhouden", "De wielen van de karren tegenhouden", "Het vuil van de rivier opvangen"],
                correctas: ["De wielen van de karren tegenhouden", "Het vuil van de rivier opvangen"],
                multiple: true
            },
{
                reto: 83,
                id: "R83-Av34km-nl",
                tipo: "opcion",
                pregunta: "Op de top van de torens wappert de vlag van Valencia. Haar kleuren zijn rood, geel en… welke nog meer?",
                opciones: ["Violet", "Groen", "Blauw"],
                correctas: ["Blauw"],
                multiple: false
            },
{
                reto: 84,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
{
                reto: 85,
                id: "R85-Av34km-nl",
                tipo: "opcion",
                pregunta: "Waaraan is het museum gewijd?",
                opciones: ["Architectuur", "Geschiedenis", "Natuurwetenschappen"],
                correctas: ["Natuurwetenschappen"],
                multiple: false
            },
{
                reto: 86,
                id: "R86-Av34km-nl",
                tipo: "opcion",
                pregunta: "Welke figuur siert de fontein?",
                opciones: ["Een eend", "Een ooievaar", "Een vis"],
                correctas: ["Een ooievaar"],
                multiple: false
            },
{
                reto: 87,
                id: "R87-Av34km-nl",
                tipo: "texto",
                pregunta: "Op deze gevel hangt een klok. Welke tijd geeft die aan?",
                correctas: ["?"],
                multiple: false
            },
{
                reto: 88,
                id: "R88-Av34km-nl",
                tipo: "opcion",
                pregunta: "Wat houdt het beeld in zijn hand?",
                opciones: ["Harp", "Schild", "Kruik", "Zwaard"],
                correctas: ["Schild"],
                multiple: false
            },
{
                reto: 89,
                id: "R89-Av34km-nl",
                tipo: "opcion",
                pregunta: "Wat draagt de heilige Laurentius in zijn hand?",
                opciones: ["Een duif", "Een lepel", "Een braadrooster"],
                correctas: ["Een braadrooster"],
                multiple: false
            },
{
                reto: 90,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        ja: [
            // Array de retos Aventura34km (JA)
{
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
{
                reto: 1,
                id: "R1-Av34km-ja",
                tipo: "opcion",
                pregunta: "València be Guides ではいくつのアドベンチャーが体験できますか？",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 2,
                id: "R2-Av34km-ja",
                tipo: "opcion",
                pregunta: "今は冒険を始めるのに良いタイミングですか？",
                opciones: ["はい", "いいえ"],
                correctas: ["?"],
                multiple: false
            },
{
                reto: 3,
                id: "R3-Av34km-ja",
                tipo: "opcion",
                pregunta: "それでは、最初のチャレンジです。これは簡単ですよ。この塔の名前をお答えいただけますか？",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
{
                reto: 4,
                id: "PZ-19",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-19"
            },
{
                reto: 5,
                id: "R5-Av34km-ja",
                tipo: "opcion",
                pregunta: "バレンシアのこの民衆のお祭りの名前をお答えいただけますか？",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
{
                reto: 6,
                id: "R6-Av34km-ja",
                tipo: "opcion",
                pregunta: "自然が彫り上げた、バレンシアの紋章です。上には何が見えますか？",
                opciones: ["盾", "コウモリ", "ドラゴン"],
                correctas: ["コウモリ"],
                multiple: false
            },
{
                reto: 7,
                id: "R7-Av34km-ja",
                tipo: "texto",
                pregunta: "階段は何段あるか、お分かりになりますか？",
                correctas: ["16"],
                multiple: false
            },
{
                reto: 8,
                id: "R8-Av34km-ja",
                tipo: "opcion",
                pregunta: "いま手で触れられるのは、どんな木でしょう？",
                opciones: ["オリーブの木", "オレンジの木", "ヤシの木"],
                correctas: ["ヤシの木"],
                multiple: false
            },
{
                reto: 9,
                id: "R9-Av34km-ja",
                tipo: "texto",
                pregunta: "このアトラクションの入場料をお答えいただけますか？",
                correctas: ["無料"],
                multiple: false
            },
{
                reto: 10,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
{
                reto: 11,
                id: "R11-Av34km-ja",
                tipo: "opcion",
                pregunta: "Ciudad de las Artes y de las Cienciasは、いくつの建造物からなっていますか？",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
{
                reto: 12,
                id: "R12-Av34km-ja",
                tipo: "opcion",
                pregunta: "オルチャータは何から作られていますか？",
                opciones: ["チュファ", "大麦", "米"],
                correctas: ["チュファ"],
                multiple: false
            },
{
                reto: 13,
                id: "R13-Av34km-ja",
                tipo: "opcion",
                pregunta: "橋の足元を囲んでいるのは何でしょう？",
                opciones: ["水", "草", "カモ"],
                correctas: ["水"],
                multiple: false
            },
{
                reto: 14,
                id: "R14-Av34km-ja",
                tipo: "opcion",
                pregunta: "バレンシアの紋章の頂を飾る動物を覚えていらっしゃいますか？",
                opciones: ["コウモリ", "ドラゴン", "ライオン"],
                correctas: ["コウモリ"],
                multiple: false
            },
{
                reto: 15,
                id: "R15-Av34km-ja",
                tipo: "opcion",
                pregunta: "機関車には何が見えますか？",
                opciones: ["ドラゴン", "星", "日付"],
                correctas: ["星"],
                multiple: false
            },
{
                reto: 16,
                id: "R16-Av34km-ja",
                tipo: "opcion-multiple",
                pregunta: "この場面には何が見えますか？",
                opciones: ["ファリェーロとファリェーラ", "オレンジ", "ブドウ"],
                correctas: ["ファリェーロとファリェーラ", "オレンジ", "ブドウ"],
                multiple: true
            },
{
                reto: 17,
                id: "R17-Av34km-ja",
                tipo: "opcion-multiple",
                pregunta: "これは何でしょうか？",
                opciones: ["パン", "カニ", "リンゴ"],
                correctas: ["パン", "カニ"],
                multiple: true
            },
{
                reto: 18,
                id: "R18-Av34km-ja",
                tipo: "texto",
                pregunta: "動物をいくつ数えられますか？その中には、牛や豚もいますよ……",
                correctas: ["?"],
                multiple: false
            },
{
                reto: 19,
                id: "PZ-20",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-20"
            },
{
                reto: 20,
                id: "R20-Av34km-ja",
                tipo: "texto",
                pregunta: "この建造物は、1階も含めて何階建てですか？",
                correctas: ["4"],
                multiple: false
            },
{
                reto: 21,
                id: "R21-Av34km-ja",
                tipo: "opcion",
                pregunta: "一つ目の塔の正面にご注目ください！正面を飾っている、バレンシア特産の柑橘類は何でしょう？",
                opciones: ["レモン", "グレープフルーツ", "オレンジ"],
                correctas: ["オレンジ"],
                multiple: false
            },
{
                reto: 22,
                id: "R22-Av34km-ja",
                tipo: "texto",
                pregunta: "ご自分の言語を見つけられますか？",
                correctas: ["はい？いいえ？"],
                multiple: false
            },
{
                reto: 23,
                id: "R23-Av34km-ja",
                tipo: "opcion",
                pregunta: "市の紋章の頂を飾る動物を覚えていらっしゃいますか？",
                opciones: ["ドラゴン", "コウモリ", "馬"],
                correctas: ["コウモリ"],
                multiple: false
            },
{
                reto: 24,
                id: "R24-Av34km-ja",
                tipo: "opcion-multiple",
                pregunta: "正面入口の上、半円アーチの中で、寓意像が五つの大陸を表しています。中央の像は何を持っていますか？",
                opciones: ["松明", "剣", "王冠"],
                correctas: ["松明", "剣"],
                multiple: true
            },
{
                reto: 25,
                id: "R25-Av34km-ja",
                tipo: "opcion",
                pregunta: "この像は手に何を持っていますか？",
                opciones: ["天秤", "本", "羽根ペン"],
                correctas: ["天秤"],
                multiple: false
            },
{
                reto: 26,
                id: "R26-Av34km-ja",
                tipo: "texto",
                pregunta: "この建物は、1階も含めて何階建てですか？",
                correctas: ["10"]
            },
{
                reto: 27,
                id: "R27-Av34km-ja",
                tipo: "opcion",
                pregunta: "建物の正面に、バレンシアの旗Senyeraの色をしたステンドグラスをお探しください。どんな形か、お分かりになりますか？",
                opciones: ["四角形", "円形", "三角形"],
                correctas: ["円形"],
                multiple: false
            },
{
                reto: 28,
                id: "R28-Av34km-ja",
                tipo: "opcion-multiple",
                pregunta: "聖母は手に何を持っていますか？",
                opciones: ["ロザリオ", "幼子", "王冠"],
                correctas: ["ロザリオ", "幼子"],
                multiple: true
            },
{
                reto: 29,
                id: "R29-Av34km-ja",
                tipo: "opcion",
                pregunta: "天使は幼子に何を渡していますか？",
                opciones: ["鳩", "宝珠", "食べ物"],
                correctas: ["宝珠"],
                multiple: false
            },
{
                reto: 30,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
{
                reto: 31,
                id: "R31-Av34km-ja",
                tipo: "opcion-multiple",
                pregunta: "流れに逆らって漕ぐ舟人。",
                opciones: ["悲しげな顔の男が、小さな木の舟を操り、流れに逆らって怪物から逃げています。"],
                correctas: ["悲しげな顔の男が、小さな木の舟を操り、流れに逆らって怪物から逃げています。"],
                multiple: true
            },
{
                reto: 32,
                id: "R32-Av34km-ja",
                tipo: "opcion-multiple",
                pregunta: "罪の象徴である枯れ木が、扉の二枚の間に見え、中央の柱の役割を果たしています。",
                opciones: ["木のてっぺんで、4人の裸の男が互いに鞭で打ち合っている様子をご覧ください。"],
                correctas: ["木のてっぺんで、4人の裸の男が互いに鞭で打ち合っている様子をご覧ください。"],
                multiple: true
            },
{
                reto: 33,
                id: "R33-Av34km-ja",
                tipo: "opcion-multiple",
                pregunta: "右には、自分のペニスを見せながら……",
                opciones: ["……もう一方の手に持った壺に差し入れようとしている天使がいます。奇妙で珍しいと思いませんか？"],
                correctas: ["……もう一方の手に持った壺に差し入れようとしている天使がいます。奇妙で珍しいと思いませんか？"],
                multiple: true
            },
{
                reto: 34,
                id: "R34-Av34km-ja",
                tipo: "opcion-multiple",
                pregunta: "中央には、ひげの男とライオン：",
                opciones: ["独創的で矛盾した場面です。おとなしいのは、ひげの老人ではなく、ライオンのほうなのです。"],
                correctas: ["独創的で矛盾した場面です。おとなしいのは、ひげの老人ではなく、ライオンのほうなのです。"],
                multiple: true
            },
{
                reto: 35,
                id: "R35-Av34km-ja",
                tipo: "opcion-multiple",
                pregunta: "ここで、もう一つおまけのチャレンジです！Lonjaの「姦淫する男」を探してください！",
                opciones: ["窓の一つに、彫られた男が見つかります。頭は見えませんが、性器は見えます。しかも、とてもはっきりと。"],
                correctas: ["窓の一つに、彫られた男が見つかります。頭は見えませんが、性器は見えます。しかも、とてもはっきりと。"],
                multiple: true
            },
{
                reto: 36,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
{
                reto: 37,
                id: "R37-Av34km-ja",
                tipo: "texto",
                pregunta: "狭い建物の入口の幅はどのくらいですか？",
                correctas: ["1.07メートル"]
            },
{
                reto: 38,
                id: "R38-Av34km-ja",
                tipo: "opcion-multiple",
                pregunta: "三つの盲アーチ。二つは滑らかですが、三つ目は仕上げ塗りのないまま残されています。その仕上げ塗りのないアーチには何が見えますか？",
                opciones: ["顔", "胴体", "ガーゴイル"],
                correctas: ["顔", "胴体"],
                multiple: true
            },
{
                reto: 39,
                id: "R39-Av34km-ja",
                tipo: "opcion",
                pregunta: "バロック様式のSanta Catalinaの塔のいちばん上には、何がありますか？",
                opciones: ["十字架", "太陽", "鳩"],
                correctas: ["十字架"],
                multiple: false
            },
{
                reto: 40,
                id: "R40-Av34km-ja",
                tipo: "texto",
                pregunta: "バロック様式のSanta Catalinaの塔のドームの瓦は何色ですか？",
                correctas: ["茶色"]
            },
{
                reto: 41,
                id: "R41-Av34km-ja",
                tipo: "opcion",
                pregunta: "バレンシアのTorre del Migueleteがどんな形か、お分かりになりますか？",
                opciones: ["六角形", "八角形", "四角形"],
                correctas: ["八角形"],
                multiple: false
            },
{
                reto: 42,
                id: "R42-Av34km-ja",
                tipo: "texto",
                pregunta: "窓はいくつ見えますか？",
                correctas: ["?"]
            },
{
                reto: 43,
                id: "R43-Av34km-ja",
                tipo: "opcion-multiple",
                pregunta: "高さ35メートルを超える、バロック様式の扉口のいちばん上には、何が見えますか？",
                opciones: ["球体", "コウモリ", "十字架", "馬"],
                correctas: ["球体", "十字架"],
                multiple: true
            },
{
                reto: 44,
                id: "R44-Av34km-ja",
                tipo: "texto",
                pregunta: "この扉口は、いくつのアーチからできていますか？",
                correctas: ["6"],
                multiple: false
            },
{
                reto: 45,
                id: "R45-Av34km-ja",
                tipo: "opcion",
                pregunta: "祭壇画の縁には、どんな彫刻の像が見えますか？",
                opciones: ["ドラゴン", "コウモリ", "王冠"],
                correctas: ["王冠"],
                multiple: false
            },
{
                reto: 46,
                id: "R46-Av34km-ja",
                tipo: "opcion-multiple",
                pregunta: "中には何が見えますか？",
                opciones: ["祭壇", "旗", "剣"],
                correctas: ["祭壇", "旗"],
                multiple: true
            },
{
                reto: 47,
                id: "R47-Av34km-ja",
                tipo: "texto",
                pregunta: "この扉の上には記念の銘板があります。この銘板は何年に掲げられましたか？",
                correctas: ["1952"]
            },
{
                reto: 48,
                id: "R48-Av34km-ja",
                tipo: "texto",
                pregunta: "この建物は何年に建てられましたか？ヒント！正面の上のほうをご覧ください。",
                correctas: ["1906"]
            },
{
                reto: 49,
                id: "R49-Av34km-ja",
                tipo: "opcion",
                pregunta: "聖バレロの像をご覧ください。囚われていたことを教えてくれる品は、どれでしょうか？",
                opciones: ["鎖", "本", "悲しげな顔"],
                correctas: ["鎖"],
                multiple: false
            },
{
                reto: 50,
                id: "R50-Av34km-ja",
                tipo: "opcion",
                pregunta: "中には何が見えますか？",
                opciones: ["闘牛場", "ローマ時代の浴場", "地下鉄の駅"],
                correctas: ["ローマ時代の浴場"],
                multiple: false
            },
{
                reto: 51,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
{
                reto: 52,
                id: "R52-Av34km-ja",
                tipo: "opcion",
                pregunta: "どんな形か、お分かりになりますか？",
                opciones: ["六角形", "八角形", "四角形"],
                correctas: ["八角形"],
                multiple: false
            },
{
                reto: 53,
                id: "R53-Av34km-ja",
                tipo: "opcion",
                pregunta: "ネプトゥヌスは、どちらの手で豊穣の角を持っていますか？",
                opciones: ["左手", "右手"],
                correctas: ["右手"],
                multiple: false
            },
{
                reto: 54,
                id: "R54-Av34km-ja",
                tipo: "texto",
                pregunta: "噴水の周りにはいくつの像がありますか？",
                correctas: ["8"]
            },
{
                reto: 55,
                id: "R55-Av34km-ja",
                tipo: "opcion",
                pregunta: "Palacio de la Generalitatの二つの塔のうち、どちらが新しいと思いますか？広場の塔でしょうか、それともいま目の前にあるこの塔でしょうか？",
                opciones: ["広場の塔", "いま目の前にあるこの塔"],
                correctas: ["いま目の前にあるこの塔"],
                multiple: false
            },
{
                reto: 56,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
{
                reto: 57,
                id: "R57-Av34km-ja",
                tipo: "opcion-multiple",
                pregunta: "この陶板には何が見えますか？頭蓋骨でしょうか？十字架でしょうか？鳩もいますか？",
                opciones: ["頭蓋骨", "鳩", "十字架"],
                correctas: ["頭蓋骨", "十字架"],
                multiple: true
            },
{
                reto: 58,
                id: "R58-Av34km-ja",
                tipo: "opcion",
                pregunta: "この塔には、鐘がいくつありますか？",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
{
                reto: 59,
                id: "R59-Av34km-ja",
                tipo: "opcion",
                pregunta: "この像は両手に何を持っていますか？",
                opciones: ["盾", "貝殻", "水差し", "剣"],
                correctas: ["貝殻"],
                multiple: false
            },
{
                reto: 60,
                id: "R60-Av34km-ja",
                tipo: "opcion",
                pregunta: "定められた道は、どの方向へ向かっていますか？",
                opciones: ["北", "南", "東", "西"],
                correctas: ["北"],
                multiple: false
            },
{
                reto: 61,
                id: "R61-Av34km-ja",
                tipo: "opcion",
                pregunta: "Balansiyaの古いアラブの城壁には、門がいくつありましたか？",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 62,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
{
                reto: 63,
                id: "R63-Av34km-ja",
                tipo: "opcion",
                pregunta: "扉の楣の上で、カルメル会の紋章が目を引きます。紋章の頂には何がありますか？",
                opciones: ["王冠", "十字架", "星"],
                correctas: ["王冠"],
                multiple: false
            },
{
                reto: 64,
                id: "R64-Av34km-ja",
                tipo: "opcion",
                pregunta: "聖母は腕に何を抱いていますか？",
                opciones: ["心臓", "鳩", "幼子イエス"],
                correctas: ["幼子イエス"],
                multiple: false
            },
{
                reto: 65,
                id: "R65-Av34km-ja",
                tipo: "opcion-multiple",
                pregunta: "聖テレサは両手に何を持っていますか？",
                opciones: ["羽根ペン", "剣", "本", "水差し"],
                correctas: ["羽根ペン", "本"],
                multiple: true
            },
{
                reto: 66,
                id: "R66-Av34km-ja",
                tipo: "texto",
                pregunta: "この美術館の入場料はいくらですか？",
                correctas: ["無料"],
                multiple: false
            },
{
                reto: 67,
                id: "R67-Av34km-ja",
                tipo: "opcion",
                pregunta: "陶板には、猫が何匹描かれていますか？",
                opciones: ["3", "4", "5"],
                correctas: ["4"],
                multiple: false
            },
{
                reto: 68,
                id: "R68-Av34km-ja",
                tipo: "texto",
                pregunta: "この陶板が示す高さはどれくらいですか？",
                correctas: ["1.90メートル"],
                multiple: false
            },
{
                reto: 69,
                id: "R69-Av34km-ja",
                tipo: "texto",
                pregunta: "上の陶板は何年を示していますか？",
                correctas: ["2100"],
                multiple: false
            },
{
                reto: 70,
                id: "R70-Av34km-ja",
                tipo: "opcion",
                pregunta: "紋章の頂には何がありますか？",
                opciones: ["王冠", "コウモリ", "ドラゴン"],
                correctas: ["王冠"],
                multiple: false
            },
{
                reto: 71,
                id: "R71-Av34km-ja",
                tipo: "texto",
                pregunta: "銃弾の穴はいくつ数えられますか？",
                correctas: ["?"],
                multiple: false
            },
{
                reto: 72,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
{
                reto: 73,
                id: "R73-Av34km-ja",
                tipo: "opcion",
                pregunta: "噴水はどんな形をしていますか？",
                opciones: ["貝殻", "魚", "人"],
                correctas: ["人"],
                multiple: false
            },
{
                reto: 74,
                id: "R74-Av34km-ja",
                tipo: "texto",
                pregunta: "工事は何年に始まりましたか？正面をご覧ください！",
                correctas: ["1400"],
                multiple: false
            },
{
                reto: 75,
                id: "R75-Av34km-ja",
                tipo: "texto",
                pregunta: "いちばん新しい修復が何年だったか、お答えいただけますか？きっと、もうご覧になったことでしょう！",
                correctas: ["2012"],
                multiple: false
            },
{
                reto: 76,
                id: "R76-Av34km-ja",
                tipo: "texto",
                pregunta: "その工事は何年に行われましたか？ヒントが必要ですか？建物の正面をご覧ください。",
                correctas: ["1756"],
                multiple: false
            },
{
                reto: 77,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
{
                reto: 78,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
{
                reto: 79,
                id: "R79-Av34km-ja",
                tipo: "opcion",
                pregunta: "この昔の川の名前をお答えいただけますか？",
                opciones: ["Turia", "Júcar", "Segura", "Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
{
                reto: 80,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
{
                reto: 81,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
{
                reto: 82,
                id: "R82-Av34km-ja",
                tipo: "opcion-multiple",
                pregunta: "この段差は、何に使われていたのでしょうか？",
                opciones: ["水を止める", "荷車の車輪を止める", "川のごみを集める"],
                correctas: ["荷車の車輪を止める", "川のごみを集める"],
                multiple: true
            },
{
                reto: 83,
                id: "R83-Av34km-ja",
                tipo: "opcion",
                pregunta: "塔の頂にはバレンシアの旗がひるがえっています。その色は、赤と黄色、そして……何色でしょう？",
                opciones: ["紫", "緑", "青"],
                correctas: ["青"],
                multiple: false
            },
{
                reto: 84,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
{
                reto: 85,
                id: "R85-Av34km-ja",
                tipo: "opcion",
                pregunta: "この博物館は、何をテーマにしていますか？",
                opciones: ["建築", "歴史", "自然科学"],
                correctas: ["自然科学"],
                multiple: false
            },
{
                reto: 86,
                id: "R86-Av34km-ja",
                tipo: "opcion",
                pregunta: "噴水を飾るのは、何の像ですか？",
                opciones: ["カモ", "コウノトリ", "魚"],
                correctas: ["コウノトリ"],
                multiple: false
            },
{
                reto: 87,
                id: "R87-Av34km-ja",
                tipo: "texto",
                pregunta: "この正面には時計があります。何時を指していますか？",
                correctas: ["?"],
                multiple: false
            },
{
                reto: 88,
                id: "R88-Av34km-ja",
                tipo: "opcion",
                pregunta: "像は手に何を持っていますか？",
                opciones: ["竪琴", "盾", "水差し", "剣"],
                correctas: ["盾"],
                multiple: false
            },
{
                reto: 89,
                id: "R89-Av34km-ja",
                tipo: "opcion",
                pregunta: "聖ラウレンティウスは手に何を持っていますか？",
                opciones: ["鳩", "スプーン", "焼き網"],
                correctas: ["焼き網"],
                multiple: false
            },
{
                reto: 90,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        de: [
            // Array de retos Aventura34km (DE)
{
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
{
                reto: 1,
                id: "R1-Av34km-de",
                tipo: "opcion",
                pregunta: "Wie viele Abenteuer können mit València be Guides unternommen werden?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 2,
                id: "R2-Av34km-de",
                tipo: "opcion",
                pregunta: "Ist es ein guter Zeitpunkt, Ihr Abenteuer zu beginnen?",
                opciones: ["Ja", "Nein"],
                correctas: ["?"],
                multiple: false
            },
{
                reto: 3,
                id: "R3-Av34km-de",
                tipo: "opcion",
                pregunta: "Hier kommt die erste Ihrer Aufgaben; diese ist ganz einfach. Könnten Sie mir sagen, wie diese Torres heißen?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
{
                reto: 4,
                id: "PZ-19",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-19"
            },
{
                reto: 5,
                id: "R5-Av34km-de",
                tipo: "opcion",
                pregunta: "Könnten Sie mir sagen, wie diese Volksfeste von Valencia heißen?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
{
                reto: 6,
                id: "R6-Av34km-de",
                tipo: "opcion",
                pregunta: "Die Natur hat das Wappen Valencias gemeißelt. Was ist oben zu sehen?",
                opciones: ["Ein Schild", "Eine Fledermaus", "Ein Drache"],
                correctas: ["Eine Fledermaus"],
                multiple: false
            },
{
                reto: 7,
                id: "R7-Av34km-de",
                tipo: "texto",
                pregunta: "Könnten Sie erraten, wie viele Stufen sie hat?",
                correctas: ["16"],
                multiple: false
            },
{
                reto: 8,
                id: "R8-Av34km-de",
                tipo: "opcion",
                pregunta: "Welche Art von Bäumen können Sie gerade berühren?",
                opciones: ["Olivenbäume", "Orangenbäume", "Palmen"],
                correctas: ["Palmen"],
                multiple: false
            },
{
                reto: 9,
                id: "R9-Av34km-de",
                tipo: "texto",
                pregunta: "Könnten Sie mir sagen, wie viel der Eintritt zu dieser Attraktion kostet?",
                correctas: ["Gratis"],
                multiple: false
            },
{
                reto: 10,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
{
                reto: 11,
                id: "R11-Av34km-de",
                tipo: "opcion",
                pregunta: "Aus wie vielen Monumenten besteht die Ciudad de las Artes y de las Ciencias?",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
{
                reto: 12,
                id: "R12-Av34km-de",
                tipo: "opcion",
                pregunta: "Woraus wird die Horchata gemacht?",
                opciones: ["Erdmandeln", "Gerste", "Reis"],
                correctas: ["Erdmandeln"],
                multiple: false
            },
{
                reto: 13,
                id: "R13-Av34km-de",
                tipo: "opcion",
                pregunta: "Was umgibt die Basis der Brücke?",
                opciones: ["Wasser", "Gras", "Enten"],
                correctas: ["Wasser"],
                multiple: false
            },
{
                reto: 14,
                id: "R14-Av34km-de",
                tipo: "opcion",
                pregunta: "Erinnern Sie sich, welches Tier das Wappen von Valencia krönt?",
                opciones: ["Fledermaus", "Drache", "Löwe"],
                correctas: ["Fledermaus"],
                multiple: false
            },
{
                reto: 15,
                id: "R15-Av34km-de",
                tipo: "opcion",
                pregunta: "Was ist auf der Lokomotive zu sehen?",
                opciones: ["Ein Drache","Ein Stern","Ein Datum"],
                correctas: ["Ein Stern"],
                multiple: false
            },
{
                reto: 16,
                id: "R16-Av34km-de",
                tipo: "opcion-multiple",
                pregunta: "Welche Elemente sind in dieser Szene zu sehen?",
                opciones: ["Ein Fallero und eine Fallera","Orangen","Weintrauben"],
                correctas: ["Ein Fallero und eine Fallera","Orangen","Weintrauben"],
                multiple: true
            },
{
                reto: 17,
                id: "R17-Av34km-de",
                tipo: "opcion-multiple",
                pregunta: "Was könnte es sein?",
                opciones: ["Brote", "Krabben", "Äpfel"],
                correctas: ["Brote", "Krabben"],
                multiple: true
            },
{
                reto: 18,
                id: "R18-Av34km-de",
                tipo: "texto",
                pregunta: "Wie viele Tiere können Sie zählen? Sehen Sie genau hin: Darunter sind Kühe, Schweine…",
                correctas: ["?"]
            },
{
                reto: 19,
                id: "PZ-20",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-20"
            },
{
                reto: 20,
                id: "R20-Av34km-de",
                tipo: "texto",
                pregunta: "Wie viele Stockwerke hat dieses Denkmal, das Erdgeschoss mitgezählt?",
                correctas: ["4"]
            },
{
                reto: 21,
                id: "R21-Av34km-de",
                tipo: "opcion",
                pregunta: "Achten Sie auf die Fassade des ersten Turms! Welche in Valencia heimische Zitrusfrucht schmückt die Fassade?",
                opciones: ["Zitronen","Grapefruits","Orangen"],
                correctas: ["Orangen"],
                multiple: false
            },
{
                reto: 22,
                id: "R22-Av34km-de",
                tipo: "texto",
                pregunta: "Können Sie Ihre Sprache finden?",
                correctas: ["Ja? Nein?"]
            },
{
                reto: 23,
                id: "R23-Av34km-de",
                tipo: "opcion",
                pregunta: "Erinnern Sie sich, welches Tier das Stadtwappen krönt?",
                opciones: ["Ein Drache", "Eine Fledermaus", "Ein Pferd"],
                correctas: ["Eine Fledermaus"],
                multiple: false
            },
{
                reto: 24,
                id: "R24-Av34km-de",
                tipo: "opcion-multiple",
                pregunta: "Über dem Haupteingang, in einem Rundbogen, repräsentieren allegorische Figuren die fünf Kontinente. Was trägt die mittlere Figur?",
                opciones: ["Eine Fackel", "Ein Schwert", "Eine Krone"],
                correctas: ["Eine Fackel", "Ein Schwert"],
                multiple: true
            },
{
                reto: 25,
                id: "R25-Av34km-de",
                tipo: "opcion",
                pregunta: "Was trägt die Figur in der Hand?",
                opciones: ["Eine Waage", "Ein Buch", "Eine Feder"],
                correctas: ["Eine Waage"],
                multiple: false
            },
{
                reto: 26,
                id: "R26-Av34km-de",
                tipo: "texto",
                pregunta: "Wie viele Stockwerke hat das Gebäude, das Erdgeschoss mitgezählt?",
                correctas: ["10"]
            },
{
                reto: 27,
                id: "R27-Av34km-de",
                tipo: "opcion",
                pregunta: "Suchen Sie das Glasfenster mit den Farben der valencianischen Senyera in der Fassade des Gebäudes. Können Sie bestimmen, welche Form es hat?",
                opciones: ["Viereckig", "Rund", "Dreieckig"],
                correctas: ["Rund"],
                multiple: false
            },
{
                reto: 28,
                id: "R28-Av34km-de",
                tipo: "opcion-multiple",
                pregunta: "Was hält die Jungfrau in ihrer Hand?",
                opciones: ["Einen Rosenkranz", "Ein Kind", "Eine Krone"],
                correctas: ["Einen Rosenkranz", "Ein Kind"],
                multiple: true
            },
{
                reto: 29,
                id: "R29-Av34km-de",
                tipo: "opcion",
                pregunta: "Was übergibt der Engel dem Kind?",
                opciones: ["Eine Taube", "Eine Weltkugel", "Nahrungsmittel"],
                correctas: ["Eine Weltkugel"],
                multiple: false
            },
{
                reto: 30,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
{
                reto: 31,
                id: "R31-Av34km-de",
                tipo: "opcion-multiple",
                pregunta: "Der Fährmann, der gegen die Strömung rudert.",
                opciones: ["Ein Mann mit traurigem Gesicht, der ein kleines Holzboot steuert, flieht gegen die Strömung vor einem Monster."],
                correctas: ["Ein Mann mit traurigem Gesicht, der ein kleines Holzboot steuert, flieht gegen die Strömung vor einem Monster."],
                multiple: true
            },
{
                reto: 32,
                id: "R32-Av34km-de",
                tipo: "opcion-multiple",
                pregunta: "Ein toter Baum, Symbol der Sünde, ist zwischen den beiden Türflügeln zu sehen und erfüllt die Funktion eines Mittelpfostens.",
                opciones: ["Achten Sie in der Baumkrone darauf, wie sich 4 nackte Männer gegenseitig geißeln."],
                correctas: ["Achten Sie in der Baumkrone darauf, wie sich 4 nackte Männer gegenseitig geißeln."],
                multiple: true
            },
{
                reto: 33,
                id: "R33-Av34km-de",
                tipo: "opcion-multiple",
                pregunta: "Rechts ein Engel, der seinen Penis zeigt und…",
                opciones: ["…im Begriff ist, ihn in eine Vase einzuführen, die er mit der anderen Hand hält. Etwas seltsam und ungewöhnlich, finden Sie nicht?"],
                correctas: ["…im Begriff ist, ihn in eine Vase einzuführen, die er mit der anderen Hand hält. Etwas seltsam und ungewöhnlich, finden Sie nicht?"],
                multiple: true
            },
{
                reto: 34,
                id: "R34-Av34km-de",
                tipo: "opcion-multiple",
                pregunta: "In der Mitte der Bärtige und der Löwe:",
                opciones: ["Eine originelle und widersprüchliche Szene, in der ausgerechnet der Löwe der Zahme ist und nicht der bärtige Alte."],
                correctas: ["Eine originelle und widersprüchliche Szene, in der ausgerechnet der Löwe der Zahme ist und nicht der bärtige Alte."],
                multiple: true
            },
{
                reto: 35,
                id: "R35-Av34km-de",
                tipo: "opcion-multiple",
                pregunta: "Hier kommt eine Extraaufgabe! Suchen Sie den Lüstling der Lonja!",
                opciones: ["In einem ihrer Fenster finden Sie einen gemeißelten Mann: Sein Kopf ist nicht zu sehen, wohl aber seine Genitalien, und das sehr deutlich."],
                correctas: ["In einem ihrer Fenster finden Sie einen gemeißelten Mann: Sein Kopf ist nicht zu sehen, wohl aber seine Genitalien, und das sehr deutlich."],
                multiple: true
            },
{
                reto: 36,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
{
                reto: 37,
                id: "R37-Av34km-de",
                tipo: "texto",
                pregunta: "Wie breit ist der Eingang des schmalen Gebäudes?",
                correctas: ["1,07 Meter"]
            },
{
                reto: 38,
                id: "R38-Av34km-de",
                tipo: "opcion-multiple",
                pregunta: "Drei Blendbögen: Zwei davon sind glatt und der dritte blieb unverputzt. Was ist in diesem unverputzten Bogen zu sehen?",
                opciones: ["Ein Gesicht", "Ein Torso", "Ein Wasserspeier"],
                correctas: ["Ein Gesicht", "Ein Torso"],
                multiple: true
            },
{
                reto: 39,
                id: "R39-Av34km-de",
                tipo: "opcion",
                pregunta: "Was befindet sich ganz oben auf dem Barockturm von Santa Catalina?",
                opciones: ["Ein Kreuz", "Die Sonne", "Eine Taube"],
                correctas: ["Ein Kreuz"],
                multiple: false
            },
{
                reto: 40,
                id: "R40-Av34km-de",
                tipo: "texto",
                pregunta: "Welche Farbe haben die Ziegel der Kuppel des Barockturms von Santa Catalina?",
                correctas: ["Braun"]
            },
{
                reto: 41,
                id: "R41-Av34km-de",
                tipo: "opcion",
                pregunta: "Könnten Sie sagen, welche geometrische Form der Torre del Miguelete von Valencia hat?",
                opciones: ["Sechseckig", "Achteckig", "Viereckig"],
                correctas: ["Achteckig"],
                multiple: false
            },
{
                reto: 42,
                id: "R42-Av34km-de",
                tipo: "texto",
                pregunta: "Wie viele Fenster können Sie sehen?",
                correctas: ["?"]
            },
{
                reto: 43,
                id: "R43-Av34km-de",
                tipo: "opcion-multiple",
                pregunta: "Was ist in mehr als 35 Metern Höhe oben auf dem Barockportal zu sehen?",
                opciones: ["Eine Kugel", "Eine Fledermaus", "Ein Kreuz", "Ein Pferd"],
                correctas: ["Eine Kugel", "Ein Kreuz"],
                multiple: true
            },
{
                reto: 44,
                id: "R44-Av34km-de",
                tipo: "texto",
                pregunta: "Aus wie vielen Bögen besteht die Tür?",
                correctas: ["6"],
                multiple: false
            },
{
                reto: 45,
                id: "R45-Av34km-de",
                tipo: "opcion",
                pregunta: "Welche gemeißelte Figur ist im Rahmen des Retabels zu sehen?",
                opciones: ["Ein Drache", "Eine Fledermaus", "Eine Krone"],
                correctas: ["Eine Krone"],
                multiple: false
            },
{
                reto: 46,
                id: "R46-Av34km-de",
                tipo: "opcion-multiple",
                pregunta: "Was ist darin zu sehen?",
                opciones: ["Ein Altar", "Eine Fahne", "Ein Schwert"],
                correctas: ["Ein Altar", "Eine Fahne"],
                multiple: true
            },
{
                reto: 47,
                id: "R47-Av34km-de",
                tipo: "texto",
                pregunta: "Über dieser Tür befindet sich eine Gedenktafel. In welchem Jahr wurde diese Tafel angebracht?",
                correctas: ["1952"]
            },
{
                reto: 48,
                id: "R48-Av34km-de",
                tipo: "texto",
                pregunta: "In welchem Jahr wurde dieses Haus errichtet? Ein Hinweis! Schauen Sie auf den oberen Teil der Fassade.",
                correctas: ["1906"]
            },
{
                reto: 49,
                id: "R49-Av34km-de",
                tipo: "opcion",
                pregunta: "Wenn Sie das Bildnis des heiligen Valerius betrachten: Welcher Gegenstand könnte uns verraten, dass er gefangen gehalten wurde?",
                opciones: ["Die Ketten", "Das Buch", "Sein trauriges Gesicht"],
                correctas: ["Die Ketten"],
                multiple: false
            },
{
                reto: 50,
                id: "R50-Av34km-de",
                tipo: "opcion",
                pregunta: "Was ist darin zu sehen?",
                opciones: ["Eine Stierkampfarena", "Römische Bäder", "Eine U-Bahn-Station"],
                correctas: ["Römische Bäder"],
                multiple: false
            },
{
                reto: 51,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
{
                reto: 52,
                id: "R52-Av34km-de",
                tipo: "opcion",
                pregunta: "Könnten Sie sagen, welche geometrische Form er hat?",
                opciones: ["Sechseckig", "Achteckig", "Viereckig"],
                correctas: ["Achteckig"],
                multiple: false
            },
{
                reto: 53,
                id: "R53-Av34km-de",
                tipo: "opcion",
                pregunta: "In welcher Hand hält Neptun das Füllhorn des Überflusses?",
                opciones: ["Links", "Rechts"],
                correctas: ["Rechts"],
                multiple: false
            },
{
                reto: 54,
                id: "R54-Av34km-de",
                tipo: "texto",
                pregunta: "Wie viele Figuren umgeben den Brunnen?",
                correctas: ["8"]
            },
{
                reto: 55,
                id: "R55-Av34km-de",
                tipo: "opcion",
                pregunta: "Welcher der beiden Türme des Palacio de la Generalitat, glauben Sie, ist der neuere: der auf dem Platz oder dieser hier vor Ihnen?",
                opciones: ["Der auf dem Platz", "Dieser vor Ihnen"],
                correctas: ["Dieser vor Ihnen"],
                multiple: false
            },
{
                reto: 56,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
{
                reto: 57,
                id: "R57-Av34km-de",
                tipo: "opcion-multiple",
                pregunta: "Was ist auf diesem Keramikbild zu sehen? Sind es Totenköpfe? Ist es ein Kreuz? Gibt es auch eine Taube?",
                opciones: ["Totenköpfe", "Tauben", "Kreuz"],
                correctas: ["Totenköpfe", "Kreuz"],
                multiple: true
            },
{
                reto: 58,
                id: "R58-Av34km-de",
                tipo: "opcion",
                pregunta: "Wie viele Glocken beherbergt dieser Turm?",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
{
                reto: 59,
                id: "R59-Av34km-de",
                tipo: "opcion",
                pregunta: "Was hält die Figur in ihren Händen?",
                opciones: ["Einen Schild", "Eine Muschel", "Einen Krug", "Ein Schwert"],
                correctas: ["Eine Muschel"],
                multiple: false
            },
{
                reto: 60,
                id: "R60-Av34km-de",
                tipo: "opcion",
                pregunta: "Welche Richtung nimmt der festgelegte Weg?",
                opciones: ["Norden", "Süden", "Osten", "Westen"],
                correctas: ["Norden"],
                multiple: false
            },
{
                reto: 61,
                id: "R61-Av34km-de",
                tipo: "opcion",
                pregunta: "Wie viele Tore hatte die alte arabische Mauer von Balansiya?",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 62,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
{
                reto: 63,
                id: "R63-Av34km-de",
                tipo: "opcion",
                pregunta: "Über dem Türsturz sticht das Wappen des Karmeliterordens hervor. Was krönt das Wappen?",
                opciones: ["Eine Krone","Ein Kreuz","Ein Stern"],
                correctas: ["Eine Krone"],
                multiple: false
            },
{
                reto: 64,
                id: "R64-Av34km-de",
                tipo: "opcion",
                pregunta: "Was trägt die Jungfrau auf dem Arm?",
                opciones: ["Ein Herz","Eine Taube","Das Jesuskind"],
                correctas: ["Das Jesuskind"],
                multiple: false
            },
{
                reto: 65,
                id: "R65-Av34km-de",
                tipo: "opcion-multiple",
                pregunta: "Was trägt die heilige Teresa in ihren Händen?",
                opciones: ["Eine Feder","Ein Schwert","Ein Buch","Ein Krug"],
                correctas: ["Eine Feder","Ein Buch"],
                multiple: true
            },
{
                reto: 66,
                id: "R66-Av34km-de",
                tipo: "texto",
                pregunta: "Wie viel kostet der Eintritt in dieses Museum?",
                correctas: ["Gratis"]
            },
{
                reto: 67,
                id: "R67-Av34km-de",
                tipo: "opcion",
                pregunta: "Wie viele Katzen sind auf der Tafel dargestellt?",
                opciones: ["3","4","5"],
                correctas: ["4"],
                multiple: false
            },
{
                reto: 68,
                id: "R68-Av34km-de",
                tipo: "texto",
                pregunta: "Welche Höhe zeigt diese Tafel an?",
                correctas: ["1,90 Meter"]
            },
{
                reto: 69,
                id: "R69-Av34km-de",
                tipo: "texto",
                pregunta: "Welches Jahr zeigt die obere Tafel an?",
                correctas: ["2100"]
            },
{
                reto: 70,
                id: "R70-Av34km-de",
                tipo: "opcion",
                pregunta: "Was krönt das Wappen?",
                opciones: ["Eine Krone","Eine Fledermaus","Ein Drache"],
                correctas: ["Eine Krone"],
                multiple: false
            },
{
                reto: 71,
                id: "R71-Av34km-de",
                tipo: "texto",
                pregunta: "Wie viele Einschusslöcher können Sie zählen?",
                correctas: ["?"]
            },
{
                reto: 72,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
{
                reto: 73,
                id: "R73-Av34km-de",
                tipo: "opcion",
                pregunta: "Welche Form hat der Brunnen?",
                opciones: ["Muschel","Fisch","Person"],
                correctas: ["Person"],
                multiple: false
            },
{
                reto: 74,
                id: "R74-Av34km-de",
                tipo: "texto",
                pregunta: "In welchem Jahr begannen die Bauarbeiten? Schauen Sie an der Fassade nach!",
                correctas: ["1400"]
            },
{
                reto: 75,
                id: "R75-Av34km-de",
                tipo: "texto",
                pregunta: "Könnten Sie mir das Jahr ihrer letzten Renovierung nennen? Sie haben es sicher schon gesehen!",
                correctas: ["2012"]
            },
{
                reto: 76,
                id: "R76-Av34km-de",
                tipo: "texto",
                pregunta: "In welchem Jahr wurden diese Arbeiten durchgeführt? Brauchen Sie einen Hinweis? Schauen Sie an der Fassade des Gebäudes nach.",
                correctas: ["1756"]
            },
{
                reto: 77,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
{
                reto: 78,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
{
                reto: 79,
                id: "R79-Av34km-de",
                tipo: "opcion",
                pregunta: "Könnten Sie mir den Namen dieses alten Flusses nennen?",
                opciones: ["Turia","Júcar","Segura","Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
{
                reto: 80,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
{
                reto: 81,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
{
                reto: 82,
                id: "R82-Av34km-de",
                tipo: "opcion-multiple",
                pregunta: "Welche Funktionen können diese Schwellen haben?",
                opciones: ["Das Wasser aufhalten","Die Räder der Karren stoppen","Den Schmutz des Flusses auffangen"],
                correctas: ["Die Räder der Karren stoppen","Den Schmutz des Flusses auffangen"],
                multiple: true
            },
{
                reto: 83,
                id: "R83-Av34km-de",
                tipo: "opcion",
                pregunta: "Auf der Spitze der Türme weht die Fahne Valencias. Ihre Farben sind Rot, Gelb und… welche noch?",
                opciones: ["Violett","Grün","Blau"],
                correctas: ["Blau"],
                multiple: null
            },
{
                reto: 84,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
{
                reto: 85,
                id: "R85-Av34km-de",
                tipo: "opcion",
                pregunta: "Welchem Thema ist das Museum gewidmet?",
                opciones: ["Architektur","Geschichte","Naturwissenschaften"],
                correctas: ["Naturwissenschaften"],
                multiple: false
            },
{
                reto: 86,
                id: "R86-Av34km-de",
                tipo: "opcion",
                pregunta: "Welche Figur schmückt den Brunnen?",
                opciones: ["Eine Ente","Ein Storch","Ein Fisch"],
                correctas: ["Ein Storch"],
                multiple: false
            },
{
                reto: 87,
                id: "R87-Av34km-de",
                tipo: "texto",
                pregunta: "An dieser Fassade befindet sich eine Uhr. Welche Uhrzeit zeigt sie an?",
                correctas: ["?"],
                multiple: false
            },
{
                reto: 88,
                id: "R88-Av34km-de",
                tipo: "opcion",
                pregunta: "Was hält die Figur in ihrer Hand?",
                opciones: ["Harfe", "Schild", "Krug", "Schwert"],
                correctas: ["Schild"],
                multiple: false
            },
{
                reto: 89,
                id: "R89-Av34km-de",
                tipo: "opcion",
                pregunta: "Was trägt der heilige Laurentius in der Hand?",
                opciones: ["Eine Taube", "Einen Löffel", "Einen Rost"],
                correctas: ["Einen Rost"],
                multiple: false
            },
{
                reto: 90,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        zh: [
            // Array de retos Aventura34km (ZH)
{
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
{
                reto: 1,
                id: "R1-Av34km-zh",
                tipo: "opcion",
                pregunta: "使用València be Guides可以进行多少次冒险？",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 2,
                id: "R2-Av34km-zh",
                tipo: "opcion",
                pregunta: "现在是开始冒险的好时机吗？",
                opciones: ["是", "否"],
                correctas: ["?"],
                multiple: false
            },
{
                reto: 3,
                id: "R3-Av34km-zh",
                tipo: "opcion",
                pregunta: "这是您的第一个挑战，很简单。您能告诉我这座城楼叫什么名字吗？",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
{
                reto: 4,
                id: "PZ-19",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-19"
            },
{
                reto: 5,
                id: "R5-Av34km-zh",
                tipo: "opcion",
                pregunta: "您能告诉我巴伦西亚的这个民间节日叫什么名字吗？",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
{
                reto: 6,
                id: "R6-Av34km-zh",
                tipo: "opcion",
                pregunta: "大自然雕刻出了巴伦西亚的市徽。上方可以看到什么？",
                opciones: ["一面盾牌", "一只蝙蝠", "一条龙"],
                correctas: ["一只蝙蝠"],
                multiple: false
            },
{
                reto: 7,
                id: "R7-Av34km-zh",
                tipo: "texto",
                pregunta: "您能猜出它有多少级台阶吗？",
                correctas: ["16"],
                multiple: false
            },
{
                reto: 8,
                id: "R8-Av34km-zh",
                tipo: "opcion",
                pregunta: "此刻您伸手能摸到的是什么树？",
                opciones: ["橄榄树", "橙树", "棕榈树"],
                correctas: ["棕榈树"],
                multiple: false
            },
{
                reto: 9,
                id: "R9-Av34km-zh",
                tipo: "texto",
                pregunta: "您能告诉我进入这处游乐设施的票价吗？",
                correctas: ["免费"],
                multiple: false
            },
{
                reto: 10,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
{
                reto: 11,
                id: "R11-Av34km-zh",
                tipo: "opcion",
                pregunta: "Ciudad de las Artes y de las Ciencias建筑群由多少座建筑组成？",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
{
                reto: 12,
                id: "R12-Av34km-zh",
                tipo: "opcion",
                pregunta: "horchata是用什么做的？",
                opciones: ["油莎豆", "大麦", "大米"],
                correctas: ["油莎豆"],
                multiple: false
            },
{
                reto: 13,
                id: "R13-Av34km-zh",
                tipo: "opcion",
                pregunta: "桥的底部被什么环绕？",
                opciones: ["水", "草", "鸭子"],
                correctas: ["水"],
                multiple: false
            },
{
                reto: 14,
                id: "R14-Av34km-zh",
                tipo: "opcion",
                pregunta: "您还记得巴伦西亚市徽顶上是什么动物吗？",
                opciones: ["蝙蝠", "龙", "狮子"],
                correctas: ["蝙蝠"],
                multiple: false
            },
{
                reto: 15,
                id: "R15-Av34km-zh",
                tipo: "opcion",
                pregunta: "火车头上可以看到什么？",
                opciones: ["一条龙", "一颗星", "一个日期"],
                correctas: ["一颗星"],
                multiple: false
            },
{
                reto: 16,
                id: "R16-Av34km-zh",
                tipo: "opcion-multiple",
                pregunta: "在这个场景中可以看到哪些元素？",
                opciones: ["法雅男子和法雅女子", "橙子", "葡萄"],
                correctas: ["法雅男子和法雅女子", "橙子", "葡萄"],
                multiple: true
            },
{
                reto: 17,
                id: "R17-Av34km-zh",
                tipo: "opcion-multiple",
                pregunta: "会是什么呢？",
                opciones: ["面包", "螃蟹", "苹果"],
                correctas: ["面包", "螃蟹"],
                multiple: true
            },
{
                reto: 18,
                id: "R18-Av34km-zh",
                tipo: "texto",
                pregunta: "您能数出多少种动物？请看，其中有牛、有猪……",
                correctas: ["?"]
            },
{
                reto: 19,
                id: "PZ-20",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-20"
            },
{
                reto: 20,
                id: "R20-Av34km-zh",
                tipo: "texto",
                pregunta: "算上一楼，这座古迹一共有几层？",
                correctas: ["4"]
            },
{
                reto: 21,
                id: "R21-Av34km-zh",
                tipo: "opcion",
                pregunta: "请留意第一座塔楼的立面！装饰立面的是哪种巴伦西亚本地的柑橘类水果？",
                opciones: ["柠檬","葡萄柚","橙子"],
                correctas: ["橙子"],
                multiple: false
            },
{
                reto: 22,
                id: "R22-Av34km-zh",
                tipo: "texto",
                pregunta: "您能找到自己的语言吗？",
                correctas: ["能？不能？"]
            },
{
                reto: 23,
                id: "R23-Av34km-zh",
                tipo: "opcion",
                pregunta: "您还记得市徽顶上是什么动物吗？",
                opciones: ["一条龙", "一只蝙蝠", "一匹马"],
                correctas: ["一只蝙蝠"],
                multiple: false
            },
{
                reto: 24,
                id: "R24-Av34km-zh",
                tipo: "opcion-multiple",
                pregunta: "主入口上方的半圆拱内，寓意人物代表着五大洲。中央的人物拿着什么？",
                opciones: ["一支火炬", "一把剑", "一顶王冠"],
                correctas: ["一支火炬", "一把剑"],
                multiple: true
            },
{
                reto: 25,
                id: "R25-Av34km-zh",
                tipo: "opcion",
                pregunta: "这尊雕像手里拿着什么？",
                opciones: ["一架天平", "一本书", "一支羽毛笔"],
                correctas: ["一架天平"],
                multiple: false
            },
{
                reto: 26,
                id: "R26-Av34km-zh",
                tipo: "texto",
                pregunta: "算上一楼，这座建筑一共有几层？",
                correctas: ["10"]
            },
{
                reto: 27,
                id: "R27-Av34km-zh",
                tipo: "opcion",
                pregunta: "请在建筑的立面上寻找带有巴伦西亚Senyera旗帜颜色的彩色玻璃窗。您能看出它是什么形状吗？",
                opciones: ["四边形", "圆形", "三角形"],
                correctas: ["圆形"],
                multiple: false
            },
{
                reto: 28,
                id: "R28-Av34km-zh",
                tipo: "opcion-multiple",
                pregunta: "圣母手中拿着什么？",
                opciones: ["一串念珠", "一个孩子", "一顶王冠"],
                correctas: ["一串念珠", "一个孩子"],
                multiple: true
            },
{
                reto: 29,
                id: "R29-Av34km-zh",
                tipo: "opcion",
                pregunta: "天使把什么交给孩子？",
                opciones: ["一只鸽子", "一个宝球", "食物"],
                correctas: ["一个宝球"],
                multiple: false
            },
{
                reto: 30,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
{
                reto: 31,
                id: "R31-Av34km-zh",
                tipo: "opcion-multiple",
                pregunta: "逆流划桨的船夫。",
                opciones: ["一个面带愁容的男子驾着小木船，逆流而上，逃离一只怪物。"],
                correctas: ["一个面带愁容的男子驾着小木船，逆流而上，逃离一只怪物。"],
                multiple: true
            },
{
                reto: 32,
                id: "R32-Av34km-zh",
                tipo: "opcion-multiple",
                pregunta: "两扇门扉之间有一棵枯树，象征罪孽，起着中柱的作用。",
                opciones: ["请看树冠处，4个裸体男子正在互相鞭打。"],
                correctas: ["请看树冠处，4个裸体男子正在互相鞭打。"],
                multiple: true
            },
{
                reto: 33,
                id: "R33-Av34km-zh",
                tipo: "opcion-multiple",
                pregunta: "右边，一位天使露出阳具，并……",
                opciones: ["……准备把它放进另一只手拿着的花瓶里。真是奇怪又少见，您不觉得吗？"],
                correctas: ["……准备把它放进另一只手拿着的花瓶里。真是奇怪又少见，您不觉得吗？"],
                multiple: true
            },
{
                reto: 34,
                id: "R34-Av34km-zh",
                tipo: "opcion-multiple",
                pregunta: "中间，是大胡子和狮子：",
                opciones: ["这是一个别致而矛盾的场景，温顺的恰恰是狮子，而不是那位大胡子老人。"],
                correctas: ["这是一个别致而矛盾的场景，温顺的恰恰是狮子，而不是那位大胡子老人。"],
                multiple: true
            },
{
                reto: 35,
                id: "R35-Av34km-zh",
                tipo: "opcion-multiple",
                pregunta: "这里有一个额外的挑战！请寻找Lonja交易所的行淫者！",
                opciones: ["在它的一扇窗户上，您会发现一个雕刻的男子：看不到他的头，却能看到他的生殖器，而且非常清楚。"],
                correctas: ["在它的一扇窗户上，您会发现一个雕刻的男子：看不到他的头，却能看到他的生殖器，而且非常清楚。"],
                multiple: true
            },
{
                reto: 36,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
{
                reto: 37,
                id: "R37-Av34km-zh",
                tipo: "texto",
                pregunta: "这座狭窄建筑的入口有多宽？",
                correctas: ["1.07米"]
            },
{
                reto: 38,
                id: "R38-Av34km-zh",
                tipo: "opcion-multiple",
                pregunta: "三道盲拱：其中两道表面光滑，第三道则没有抹灰。在那道没有抹灰的拱里能看到什么？",
                opciones: ["一张脸", "一尊躯干像", "一尊滴水兽"],
                correctas: ["一张脸", "一尊躯干像"],
                multiple: true
            },
{
                reto: 39,
                id: "R39-Av34km-zh",
                tipo: "opcion",
                pregunta: "巴洛克式Santa Catalina钟楼的最高处有什么？",
                opciones: ["一个十字架", "太阳", "一只鸽子"],
                correctas: ["一个十字架"],
                multiple: false
            },
{
                reto: 40,
                id: "R40-Av34km-zh",
                tipo: "texto",
                pregunta: "巴洛克式Santa Catalina钟楼穹顶的瓦片是什么颜色的？",
                correctas: ["棕色"]
            },
{
                reto: 41,
                id: "R41-Av34km-zh",
                tipo: "opcion",
                pregunta: "您能判断巴伦西亚的Torre del Miguelete钟楼是什么几何形状吗？",
                opciones: ["六边形", "八边形", "四边形"],
                correctas: ["八边形"],
                multiple: false
            },
{
                reto: 42,
                id: "R42-Av34km-zh",
                tipo: "texto",
                pregunta: "您能看到几扇窗户？",
                correctas: ["?"]
            },
{
                reto: 43,
                id: "R43-Av34km-zh",
                tipo: "opcion-multiple",
                pregunta: "在巴洛克式大门35米多高的顶端，能看到什么？",
                opciones: ["一个圆球", "一只蝙蝠", "一个十字架", "一匹马"],
                correctas: ["一个圆球", "一个十字架"],
                multiple: true
            },
{
                reto: 44,
                id: "R44-Av34km-zh",
                tipo: "texto",
                pregunta: "这座大门由几道拱券组成？",
                correctas: ["6"],
                multiple: false
            },
{
                reto: 45,
                id: "R45-Av34km-zh",
                tipo: "opcion",
                pregunta: "祭坛画的边框上可以看到什么雕刻形象？",
                opciones: ["一条龙", "一只蝙蝠", "一顶王冠"],
                correctas: ["一顶王冠"],
                multiple: false
            },
{
                reto: 46,
                id: "R46-Av34km-zh",
                tipo: "opcion-multiple",
                pregunta: "里面能看到什么？",
                opciones: ["一座祭坛", "一面旗帜", "一把剑"],
                correctas: ["一座祭坛", "一面旗帜"],
                multiple: true
            },
{
                reto: 47,
                id: "R47-Av34km-zh",
                tipo: "texto",
                pregunta: "这扇门的上方有一块纪念牌。这块牌子是哪一年设立的？",
                correctas: ["1952"]
            },
{
                reto: 48,
                id: "R48-Av34km-zh",
                tipo: "texto",
                pregunta: "这座建筑建于哪一年？线索！请看立面的上方。",
                correctas: ["1906"]
            },
{
                reto: 49,
                id: "R49-Av34km-zh",
                tipo: "opcion",
                pregunta: "看着圣瓦莱罗的像，哪件物品能告诉我们他曾被囚禁？",
                opciones: ["锁链", "书本", "他悲伤的面容"],
                correctas: ["锁链"],
                multiple: false
            },
{
                reto: 50,
                id: "R50-Av34km-zh",
                tipo: "opcion",
                pregunta: "里面能看到什么？",
                opciones: ["一座斗牛场", "一处古罗马浴场", "一座地铁站"],
                correctas: ["一处古罗马浴场"],
                multiple: false
            },
{
                reto: 51,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
{
                reto: 52,
                id: "R52-Av34km-zh",
                tipo: "opcion",
                pregunta: "您能判断它是什么几何形状吗？",
                opciones: ["六边形", "八边形", "四边形"],
                correctas: ["八边形"],
                multiple: false
            },
{
                reto: 53,
                id: "R53-Av34km-zh",
                tipo: "opcion",
                pregunta: "海神尼普顿用哪只手拿着丰饶角？",
                opciones: ["左手", "右手"],
                correctas: ["右手"],
                multiple: false
            },
{
                reto: 54,
                id: "R54-Av34km-zh",
                tipo: "texto",
                pregunta: "喷泉周围有几尊人像？",
                correctas: ["8"]
            },
{
                reto: 55,
                id: "R55-Av34km-zh",
                tipo: "opcion",
                pregunta: "您觉得Palacio de la Generalitat的两座塔楼中哪一座更新：广场那边的那座，还是您眼前的这座？",
                opciones: ["广场那边的那座", "您眼前的这座"],
                correctas: ["您眼前的这座"],
                multiple: false
            },
{
                reto: 56,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
{
                reto: 57,
                id: "R57-Av34km-zh",
                tipo: "opcion-multiple",
                pregunta: "在这幅瓷砖画上能看到什么？是骷髅头吗？是十字架吗？还有一只鸽子吗？",
                opciones: ["骷髅头", "鸽子", "十字架"],
                correctas: ["骷髅头", "十字架"],
                multiple: true
            },
{
                reto: 58,
                id: "R58-Av34km-zh",
                tipo: "opcion",
                pregunta: "这座塔楼里有几口钟？",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
{
                reto: 59,
                id: "R59-Av34km-zh",
                tipo: "opcion",
                pregunta: "雕像手里拿着什么？",
                opciones: ["一面盾牌", "一枚贝壳", "一只水罐", "一把剑"],
                correctas: ["一枚贝壳"],
                multiple: false
            },
{
                reto: 60,
                id: "R60-Av34km-zh",
                tipo: "opcion",
                pregunta: "这条既定的路线朝哪个方向走？",
                opciones: ["北", "南", "东", "西"],
                correctas: ["北"],
                multiple: false
            },
{
                reto: 61,
                id: "R61-Av34km-zh",
                tipo: "opcion",
                pregunta: "Balansiya古老的阿拉伯城墙有几座城门？",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 62,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
{
                reto: 63,
                id: "R63-Av34km-zh",
                tipo: "opcion",
                pregunta: "大门门楣上方，加尔默罗会的会徽十分醒目。会徽顶上是什么？",
                opciones: ["一顶王冠", "一个十字架", "一颗星"],
                correctas: ["一顶王冠"],
                multiple: false
            },
{
                reto: 64,
                id: "R64-Av34km-zh",
                tipo: "opcion",
                pregunta: "圣母怀中抱着什么？",
                opciones: ["一颗心", "一只鸽子", "圣婴耶稣"],
                correctas: ["圣婴耶稣"],
                multiple: false
            },
{
                reto: 65,
                id: "R65-Av34km-zh",
                tipo: "opcion-multiple",
                pregunta: "圣特蕾莎手中拿着什么？",
                opciones: ["一支羽毛笔", "一把剑", "一本书", "一只水罐"],
                correctas: ["一支羽毛笔","一本书"],
                multiple: true
            },
{
                reto: 66,
                id: "R66-Av34km-zh",
                tipo: "texto",
                pregunta: "这座博物馆的门票多少钱？",
                correctas: ["免费"]
            },
{
                reto: 67,
                id: "R67-Av34km-zh",
                tipo: "opcion",
                pregunta: "牌子上画着几只猫？",
                opciones: ["3","4","5"],
                correctas: ["4"],
                multiple: false
            },
{
                reto: 68,
                id: "R68-Av34km-zh",
                tipo: "texto",
                pregunta: "这块牌子标示的高度是多少？",
                correctas: ["1.90米"]
            },
{
                reto: 69,
                id: "R69-Av34km-zh",
                tipo: "texto",
                pregunta: "上面这块牌子标的是哪一年？",
                correctas: ["2100"]
            },
{
                reto: 70,
                id: "R70-Av34km-zh",
                tipo: "opcion",
                pregunta: "盾徽顶上是什么？",
                opciones: ["一顶王冠","一只蝙蝠","一条龙"],
                correctas: ["一顶王冠"],
                multiple: false
            },
{
                reto: 71,
                id: "R71-Av34km-zh",
                tipo: "texto",
                pregunta: "您能数出多少个弹孔？",
                correctas: ["?"]
            },
{
                reto: 72,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
{
                reto: 73,
                id: "R73-Av34km-zh",
                tipo: "opcion",
                pregunta: "喷泉是什么形状的？",
                opciones: ["贝壳","鱼","人"],
                correctas: ["人"],
                multiple: false
            },
{
                reto: 74,
                id: "R74-Av34km-zh",
                tipo: "texto",
                pregunta: "工程是哪一年开始的？请看立面！",
                correctas: ["1400"]
            },
{
                reto: 75,
                id: "R75-Av34km-zh",
                tipo: "texto",
                pregunta: "您能说出它最近一次修复是哪一年吗？想必您已经看到了！",
                correctas: ["2012"]
            },
{
                reto: 76,
                id: "R76-Av34km-zh",
                tipo: "texto",
                pregunta: "那次工程是哪一年进行的？需要线索吗？请看建筑的立面。",
                correctas: ["1756"]
            },
{
                reto: 77,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
{
                reto: 78,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
{
                reto: 79,
                id: "R79-Av34km-zh",
                tipo: "opcion",
                pregunta: "您能说出这条古老河流的名字吗？",
                opciones: ["Turia","Júcar","Segura","Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
{
                reto: 80,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
{
                reto: 81,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
{
                reto: 82,
                id: "R82-Av34km-zh",
                tipo: "opcion-multiple",
                pregunta: "这些横棱有什么用处？",
                opciones: ["挡水", "卡住车轮", "收集河里的污物"],
                correctas: ["卡住车轮", "收集河里的污物"],
                multiple: true
            },
{
                reto: 83,
                id: "R83-Av34km-zh",
                tipo: "opcion",
                pregunta: "城楼顶端飘扬着巴伦西亚的旗帜。它的颜色有红色、黄色，还有……什么颜色？",
                opciones: ["紫色","绿色","蓝色"],
                correctas: ["蓝色"],
                multiple: null
            },
{
                reto: 84,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
{
                reto: 85,
                id: "R85-Av34km-zh",
                tipo: "opcion",
                pregunta: "这座博物馆以什么为主题？",
                opciones: ["建筑","历史","自然科学"],
                correctas: ["自然科学"],
                multiple: false
            },
{
                reto: 86,
                id: "R86-Av34km-zh",
                tipo: "opcion",
                pregunta: "装饰喷泉的是什么形象？",
                opciones: ["一只鸭子", "一只鹳", "一条鱼"],
                correctas: ["一只鹳"],
                multiple: false
            },
{
                reto: 87,
                id: "R87-Av34km-zh",
                tipo: "texto",
                pregunta: "这面立面上有一座钟。它指的是几点？",
                correctas: ["?"],
                multiple: false
            },
{
                reto: 88,
                id: "R88-Av34km-zh",
                tipo: "opcion",
                pregunta: "雕像手里拿着什么？",
                opciones: ["竖琴", "盾牌", "水罐", "剑"],
                correctas: ["盾牌"],
                multiple: false
            },
{
                reto: 89,
                id: "R89-Av34km-zh",
                tipo: "opcion",
                pregunta: "圣劳伦斯手里拿着什么？",
                opciones: ["一只鸽子", "一把勺子", "一个烤架"],
                correctas: ["一个烤架"],
                multiple: false
            },
{
                reto: 90,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        pl: [
            // Array de retos Aventura34km (PL)
{
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
{
                reto: 1,
                id: "R1-Av34km-pl",
                tipo: "opcion",
                pregunta: "Ile przygód można przeżyć z València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 2,
                id: "R2-Av34km-pl",
                tipo: "opcion",
                pregunta: "Czy to dobry moment, aby rozpocząć przygodę?",
                opciones: ["Tak", "Nie"],
                correctas: ["?"],
                multiple: false
            },
{
                reto: 3,
                id: "R3-Av34km-pl",
                tipo: "opcion",
                pregunta: "Oto pierwsze z wyzwań; to jest łatwiutkie. Czy potrafią Państwo powiedzieć, jak nazywają się te wieże?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
{
                reto: 4,
                id: "PZ-19",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-19"
            },
{
                reto: 5,
                id: "R5-Av34km-pl",
                tipo: "opcion",
                pregunta: "Czy potrafią Państwo powiedzieć, jak nazywa się to ludowe święto Walencji?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
{
                reto: 6,
                id: "R6-Av34km-pl",
                tipo: "opcion",
                pregunta: "Natura wyrzeźbiła herb Walencji. Co widać na górze?",
                opciones: ["Tarcza", "Nietoperz", "Smok"],
                correctas: ["Nietoperz"],
                multiple: false
            },
{
                reto: 7,
                id: "R7-Av34km-pl",
                tipo: "texto",
                pregunta: "Czy potrafią Państwo zgadnąć, ile stopni mają te schody?",
                correctas: ["16"],
                multiple: false
            },
{
                reto: 8,
                id: "R8-Av34km-pl",
                tipo: "opcion",
                pregunta: "Jakich drzew można tu teraz dotknąć?",
                opciones: ["Drzewa oliwne", "Drzewa pomarańczowe", "Palmy"],
                correctas: ["Palmy"],
                multiple: false
            },
{
                reto: 9,
                id: "R9-Av34km-pl",
                tipo: "texto",
                pregunta: "Czy potrafią Państwo podać cenę wstępu na tę atrakcję?",
                correctas: ["Bezpłatnie"],
                multiple: false
            },
{
                reto: 10,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
{
                reto: 11,
                id: "R11-Av34km-pl",
                tipo: "opcion",
                pregunta: "Z ilu budowli składa się Ciudad de las Artes y de las Ciencias?",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
{
                reto: 12,
                id: "R12-Av34km-pl",
                tipo: "opcion",
                pregunta: "Z czego robi się horchatę?",
                opciones: ["Chufa", "Jęczmień", "Ryż"],
                correctas: ["Chufa"],
                multiple: false
            },
{
                reto: 13,
                id: "R13-Av34km-pl",
                tipo: "opcion",
                pregunta: "Co otacza podstawę mostu?",
                opciones: ["Woda", "Trawa", "Kaczki"],
                correctas: ["Woda"],
                multiple: false
            },
{
                reto: 14,
                id: "R14-Av34km-pl",
                tipo: "opcion",
                pregunta: "Czy pamiętają Państwo, jakie zwierzę wieńczy herb Walencji?",
                opciones: ["Nietoperz", "Smok", "Lew"],
                correctas: ["Nietoperz"],
                multiple: false
            },
{
                reto: 15,
                id: "R15-Av34km-pl",
                tipo: "opcion",
                pregunta: "Co widać na lokomotywie?",
                opciones: ["Smok","Gwiazda","Data"],
                correctas: ["Gwiazda"],
                multiple: false
            },
{
                reto: 16,
                id: "R16-Av34km-pl",
                tipo: "opcion-multiple",
                pregunta: "Co widać w tej scenie?",
                opciones: ["Fallero i fallera", "Pomarańcze", "Winogrona"],
                correctas: ["Fallero i fallera", "Pomarańcze", "Winogrona"],
                multiple: true
            },
{
                reto: 17,
                id: "R17-Av34km-pl",
                tipo: "opcion-multiple",
                pregunta: "Co to może być?",
                opciones: ["Chleby", "Kraby", "Jabłka"],
                correctas: ["Chleby", "Kraby"],
                multiple: true
            },
{
                reto: 18,
                id: "R18-Av34km-pl",
                tipo: "texto",
                pregunta: "Ile zwierząt można tu naliczyć? Proszę się przyjrzeć: są wśród nich krowy, świnie…",
                correctas: ["?"]
            },
{
                reto: 19,
                id: "PZ-20",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-20"
            },
{
                reto: 20,
                id: "R20-Av34km-pl",
                tipo: "texto",
                pregunta: "Ile pięter ma ten zabytek, wliczając parter?",
                correctas: ["4"]
            },
{
                reto: 21,
                id: "R21-Av34km-pl",
                tipo: "opcion",
                pregunta: "Proszę zwrócić uwagę na fasadę pierwszej wieży! Jakie cytrusy pochodzące z Walencji zdobią fasadę?",
                opciones: ["Cytryny","Grejpfruty","Pomarańcze"],
                correctas: ["Pomarańcze"],
                multiple: false
            },
{
                reto: 22,
                id: "R22-Av34km-pl",
                tipo: "texto",
                pregunta: "Czy potrafią Państwo odnaleźć swój język?",
                correctas: ["Tak? Nie?"]
            },
{
                reto: 23,
                id: "R23-Av34km-pl",
                tipo: "opcion",
                pregunta: "Czy pamiętają Państwo, jakie zwierzę wieńczy herb miasta?",
                opciones: ["Smok", "Nietoperz", "Koń"],
                correctas: ["Nietoperz"],
                multiple: false
            },
{
                reto: 24,
                id: "R24-Av34km-pl",
                tipo: "opcion-multiple",
                pregunta: "Nad głównym wejściem, w łuku półkolistym, alegoryczne postacie przedstawiają pięć kontynentów. Co trzyma środkowa postać?",
                opciones: ["Pochodnia", "Miecz", "Korona"],
                correctas: ["Pochodnia", "Miecz"],
                multiple: true
            },
{
                reto: 25,
                id: "R25-Av34km-pl",
                tipo: "opcion",
                pregunta: "Co trzyma postać w ręce?",
                opciones: ["Waga", "Książka", "Pióro"],
                correctas: ["Waga"],
                multiple: false
            },
{
                reto: 26,
                id: "R26-Av34km-pl",
                tipo: "texto",
                pregunta: "Ile pięter ma budynek, wliczając parter?",
                correctas: ["10"]
            },
{
                reto: 27,
                id: "R27-Av34km-pl",
                tipo: "opcion",
                pregunta: "Proszę odszukać na fasadzie budynku witraż w barwach walenckiej flagi, zwanej Senyera. Czy potrafią Państwo określić, jaki ma kształt?",
                opciones: ["Czworokątny", "Okrągły", "Trójkątny"],
                correctas: ["Okrągły"],
                multiple: false
            },
{
                reto: 28,
                id: "R28-Av34km-pl",
                tipo: "opcion-multiple",
                pregunta: "Co trzyma w ręce Matka Boska?",
                opciones: ["Różaniec", "Dziecko", "Korona"],
                correctas: ["Różaniec", "Dziecko"],
                multiple: true
            },
{
                reto: 29,
                id: "R29-Av34km-pl",
                tipo: "opcion",
                pregunta: "Co anioł daje dziecku?",
                opciones: ["Gołąb", "Kula", "Jedzenie"],
                correctas: ["Kula"],
                multiple: false
            },
{
                reto: 30,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
{
                reto: 31,
                id: "R31-Av34km-pl",
                tipo: "opcion-multiple",
                pregunta: "Przewoźnik, który wiosłuje pod prąd.",
                opciones: ["Mężczyzna o smutnej twarzy, płynący małą drewnianą łódką, ucieka pod prąd przed potworem."],
                correctas: ["Mężczyzna o smutnej twarzy, płynący małą drewnianą łódką, ucieka pod prąd przed potworem."],
                multiple: true
            },
{
                reto: 32,
                id: "R32-Av34km-pl",
                tipo: "opcion-multiple",
                pregunta: "Między dwoma skrzydłami drzwi widać martwe drzewo, symbol grzechu, które pełni rolę środkowego filaru.",
                opciones: ["Proszę zobaczyć, jak w koronie drzewa 4 nagich mężczyzn chłoszcze się nawzajem."],
                correctas: ["Proszę zobaczyć, jak w koronie drzewa 4 nagich mężczyzn chłoszcze się nawzajem."],
                multiple: true
            },
{
                reto: 33,
                id: "R33-Av34km-pl",
                tipo: "opcion-multiple",
                pregunta: "Po prawej stronie anioł, który pokazuje penis i…",
                opciones: ["…zamierza włożyć go do dzbana trzymanego w drugiej ręce. Dziwne i niecodzienne, prawda?"],
                correctas: ["…zamierza włożyć go do dzbana trzymanego w drugiej ręce. Dziwne i niecodzienne, prawda?"],
                multiple: true
            },
{
                reto: 34,
                id: "R34-Av34km-pl",
                tipo: "opcion-multiple",
                pregunta: "Pośrodku brodacz i lew:",
                opciones: ["Oryginalna i przewrotna scena, w której łagodny jest właśnie lew, a nie brodaty starzec."],
                correctas: ["Oryginalna i przewrotna scena, w której łagodny jest właśnie lew, a nie brodaty starzec."],
                multiple: true
            },
{
                reto: 35,
                id: "R35-Av34km-pl",
                tipo: "opcion-multiple",
                pregunta: "A oto dodatkowe wyzwanie! Proszę odnaleźć rozpustnika z budynku Lonja!",
                opciones: ["W jednym z okien znajdą Państwo wyrzeźbionego mężczyznę: nie widać jego głowy, za to genitalia, i to bardzo wyraźnie."],
                correctas: ["W jednym z okien znajdą Państwo wyrzeźbionego mężczyznę: nie widać jego głowy, za to genitalia, i to bardzo wyraźnie."],
                multiple: true
            },
{
                reto: 36,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
{
                reto: 37,
                id: "R37-Av34km-pl",
                tipo: "texto",
                pregunta: "Jak szerokie jest wejście do wąskiego budynku?",
                correctas: ["1,07 metra"]
            },
{
                reto: 38,
                id: "R38-Av34km-pl",
                tipo: "opcion-multiple",
                pregunta: "Trzy ślepe łuki: dwa z nich są gładkie, a trzeci pozostawiono bez tynku. Co widać w tym nieotynkowanym łuku?",
                opciones: ["Twarz", "Tors", "Gargulec"],
                correctas: ["Twarz", "Tors"],
                multiple: true
            },
{
                reto: 39,
                id: "R39-Av34km-pl",
                tipo: "opcion",
                pregunta: "Co znajduje się na samym szczycie barokowej wieży Santa Catalina?",
                opciones: ["Krzyż", "Słońce", "Gołąb"],
                correctas: ["Krzyż"],
                multiple: false
            },
{
                reto: 40,
                id: "R40-Av34km-pl",
                tipo: "texto",
                pregunta: "Jakiego koloru są dachówki kopuły barokowej wieży Santa Catalina?",
                correctas: ["Brązowe"]
            },
{
                reto: 41,
                id: "R41-Av34km-pl",
                tipo: "opcion",
                pregunta: "Czy potrafią Państwo określić, jaki kształt ma Torre del Miguelete w Walencji?",
                opciones: ["Sześciokątny", "Ośmiokątny", "Czworokątny"],
                correctas: ["Ośmiokątny"],
                multiple: false
            },
{
                reto: 42,
                id: "R42-Av34km-pl",
                tipo: "texto",
                pregunta: "Ile okien widać?",
                correctas: ["?"]
            },
{
                reto: 43,
                id: "R43-Av34km-pl",
                tipo: "opcion-multiple",
                pregunta: "Co widać na wysokości ponad 35 metrów, na szczycie barokowego portalu?",
                opciones: ["Kula", "Nietoperz", "Krzyż", "Koń"],
                correctas: ["Kula", "Krzyż"],
                multiple: true
            },
{
                reto: 44,
                id: "R44-Av34km-pl",
                tipo: "texto",
                pregunta: "Z ilu łuków składa się portal?",
                correctas: ["6"],
                multiple: false
            },
{
                reto: 45,
                id: "R45-Av34km-pl",
                tipo: "opcion",
                pregunta: "Jaką rzeźbioną figurę widać na ramie retabulum?",
                opciones: ["Smok", "Nietoperz", "Korona"],
                correctas: ["Korona"],
                multiple: false
            },
{
                reto: 46,
                id: "R46-Av34km-pl",
                tipo: "opcion-multiple",
                pregunta: "Co widać w środku?",
                opciones: ["Ołtarz", "Chorągiew", "Miecz"],
                correctas: ["Ołtarz", "Chorągiew"],
                multiple: true
            },
{
                reto: 47,
                id: "R47-Av34km-pl",
                tipo: "texto",
                pregunta: "Nad tymi drzwiami znajduje się tablica pamiątkowa. W którym roku ją umieszczono?",
                correctas: ["1952"]
            },
{
                reto: 48,
                id: "R48-Av34km-pl",
                tipo: "texto",
                pregunta: "W którym roku zbudowano tę kamienicę? Wskazówka! Proszę spojrzeć na górną część fasady.",
                correctas: ["1906"]
            },
{
                reto: 49,
                id: "R49-Av34km-pl",
                tipo: "opcion",
                pregunta: "Patrząc na wizerunek świętego Waleriusza: jaki przedmiot mógłby nam powiedzieć, że przebywał on w więzieniu?",
                opciones: ["Łańcuchy", "Księga", "Jego smutna twarz"],
                correctas: ["Łańcuchy"],
                multiple: false
            },
{
                reto: 50,
                id: "R50-Av34km-pl",
                tipo: "opcion",
                pregunta: "Co widać w środku?",
                opciones: ["Arena do walk byków", "Rzymskie łaźnie", "Stacja metra"],
                correctas: ["Rzymskie łaźnie"],
                multiple: false
            },
{
                reto: 51,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
{
                reto: 52,
                id: "R52-Av34km-pl",
                tipo: "opcion",
                pregunta: "Czy potrafią Państwo określić, jaki ma kształt?",
                opciones: ["Sześciokątny", "Ośmiokątny", "Czworokątny"],
                correctas: ["Ośmiokątny"],
                multiple: false
            },
{
                reto: 53,
                id: "R53-Av34km-pl",
                tipo: "opcion",
                pregunta: "W której ręce Neptun trzyma róg obfitości?",
                opciones: ["W lewej", "W prawej"],
                correctas: ["W prawej"],
                multiple: false
            },
{
                reto: 54,
                id: "R54-Av34km-pl",
                tipo: "texto",
                pregunta: "Ile postaci otacza fontannę?",
                correctas: ["8"]
            },
{
                reto: 55,
                id: "R55-Av34km-pl",
                tipo: "opcion",
                pregunta: "Która z dwóch wież Palacio de la Generalitat jest Państwa zdaniem nowsza: ta od strony placu czy ta, którą mają Państwo teraz przed sobą?",
                opciones: ["Ta od strony placu", "Ta, którą mają Państwo przed sobą"],
                correctas: ["Ta, którą mają Państwo przed sobą"],
                multiple: false
            },
{
                reto: 56,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
{
                reto: 57,
                id: "R57-Av34km-pl",
                tipo: "opcion-multiple",
                pregunta: "Co można zobaczyć na tym ceramicznym panelu? Czy to czaszki? Czy jest krzyż? Czy jest też gołąb?",
                opciones: ["Czaszki", "Gołębie", "Krzyż"],
                correctas: ["Czaszki", "Krzyż"],
                multiple: true
            },
{
                reto: 58,
                id: "R58-Av34km-pl",
                tipo: "opcion",
                pregunta: "Ile dzwonów mieści ta wieża?",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
{
                reto: 59,
                id: "R59-Av34km-pl",
                tipo: "opcion",
                pregunta: "Co trzyma w rękach ta postać?",
                opciones: ["Tarcza", "Muszla", "Dzban", "Miecz"],
                correctas: ["Muszla"],
                multiple: false
            },
{
                reto: 60,
                id: "R60-Av34km-pl",
                tipo: "opcion",
                pregunta: "W jakim kierunku przebiega wyznaczona ścieżka?",
                opciones: ["Północ", "Południe", "Wschód", "Zachód"],
                correctas: ["Północ"],
                multiple: false
            },
{
                reto: 61,
                id: "R61-Av34km-pl",
                tipo: "opcion",
                pregunta: "Ile bram miał dawny arabski mur Balansiyi?",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 62,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
{
                reto: 63,
                id: "R63-Av34km-pl",
                tipo: "opcion",
                pregunta: "Nad nadprożem drzwi wyróżnia się herb zakonu karmelitów. Co wieńczy herb?",
                opciones: ["Korona","Krzyż","Gwiazda"],
                correctas: ["Korona"],
                multiple: false
            },
{
                reto: 64,
                id: "R64-Av34km-pl",
                tipo: "opcion",
                pregunta: "Co trzyma Matka Boska w ramionach?",
                opciones: ["Serce","Gołąb","Dzieciątko Jezus"],
                correctas: ["Dzieciątko Jezus"],
                multiple: false
            },
{
                reto: 65,
                id: "R65-Av34km-pl",
                tipo: "opcion-multiple",
                pregunta: "Co trzyma święta Teresa w rękach?",
                opciones: ["Pióro", "Miecz", "Książka", "Dzban"],
                correctas: ["Pióro","Książka"],
                multiple: true
            },
{
                reto: 66,
                id: "R66-Av34km-pl",
                tipo: "texto",
                pregunta: "Ile kosztuje wstęp do tego muzeum?",
                correctas: ["Bezpłatnie"]
            },
{
                reto: 67,
                id: "R67-Av34km-pl",
                tipo: "opcion",
                pregunta: "Ile kotów widać na panelu?",
                opciones: ["3","4","5"],
                correctas: ["4"],
                multiple: false
            },
{
                reto: 68,
                id: "R68-Av34km-pl",
                tipo: "texto",
                pregunta: "Jaką wysokość wskazuje ten panel?",
                correctas: ["1,90 metra"]
            },
{
                reto: 69,
                id: "R69-Av34km-pl",
                tipo: "texto",
                pregunta: "Jaki rok wskazuje górny panel?",
                correctas: ["2100"]
            },
{
                reto: 70,
                id: "R70-Av34km-pl",
                tipo: "opcion",
                pregunta: "Co wieńczy herb?",
                opciones: ["Korona","Nietoperz","Smok"],
                correctas: ["Korona"],
                multiple: false
            },
{
                reto: 71,
                id: "R71-Av34km-pl",
                tipo: "texto",
                pregunta: "Ile otworów po pociskach można zliczyć?",
                correctas: ["?"]
            },
{
                reto: 72,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
{
                reto: 73,
                id: "R73-Av34km-pl",
                tipo: "opcion",
                pregunta: "Jaki kształt ma fontanna?",
                opciones: ["Muszla","Ryba","Człowiek"],
                correctas: ["Człowiek"],
                multiple: false
            },
{
                reto: 74,
                id: "R74-Av34km-pl",
                tipo: "texto",
                pregunta: "W którym roku rozpoczęto prace? Proszę spojrzeć na fasadę!",
                correctas: ["1400"]
            },
{
                reto: 75,
                id: "R75-Av34km-pl",
                tipo: "texto",
                pregunta: "W którym roku przeprowadzono ostatnią renowację? Ta data na pewno już rzuciła się w oczy!",
                correctas: ["2012"]
            },
{
                reto: 76,
                id: "R76-Av34km-pl",
                tipo: "texto",
                pregunta: "W którym roku przeprowadzono te prace? Przyda się wskazówka? Proszę spojrzeć na fasadę budynku.",
                correctas: ["1756"]
            },
{
                reto: 77,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
{
                reto: 78,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
{
                reto: 79,
                id: "R79-Av34km-pl",
                tipo: "opcion",
                pregunta: "Jak nazywa się ta dawna rzeka?",
                opciones: ["Turia","Júcar","Segura","Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
{
                reto: 80,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
{
                reto: 81,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
{
                reto: 82,
                id: "R82-Av34km-pl",
                tipo: "opcion-multiple",
                pregunta: "Jakie funkcje mogą pełnić te progi?",
                opciones: ["Zatrzymywanie wody","Zatrzymywanie kół wozów","Zbieranie nieczystości z rzeki"],
                correctas: ["Zatrzymywanie kół wozów","Zbieranie nieczystości z rzeki"],
                multiple: true
            },
{
                reto: 83,
                id: "R83-Av34km-pl",
                tipo: "opcion",
                pregunta: "Na szczycie wież powiewa flaga Walencji. Jej kolory to czerwony, żółty i… jaki jeszcze?",
                opciones: ["Fioletowy","Zielony","Niebieski"],
                correctas: ["Niebieski"],
                multiple: null
            },
{
                reto: 84,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
{
                reto: 85,
                id: "R85-Av34km-pl",
                tipo: "opcion",
                pregunta: "Czemu poświęcone jest muzeum?",
                opciones: ["Architektura","Historia","Nauki przyrodnicze"],
                correctas: ["Nauki przyrodnicze"],
                multiple: false
            },
{
                reto: 86,
                id: "R86-Av34km-pl",
                tipo: "opcion",
                pregunta: "Jaka figura zdobi fontannę?",
                opciones: ["Kaczka","Bocian","Ryba"],
                correctas: ["Bocian"],
                multiple: false
            },
{
                reto: 87,
                id: "R87-Av34km-pl",
                tipo: "texto",
                pregunta: "Na tej fasadzie jest zegar. Którą godzinę pokazuje?",
                correctas: ["?"],
                multiple: false
            },
{
                reto: 88,
                id: "R88-Av34km-pl",
                tipo: "opcion",
                pregunta: "Co trzyma figura w dłoni?",
                opciones: ["Harfa", "Tarcza", "Dzban", "Miecz"],
                correctas: ["Tarcza"],
                multiple: false
            },
{
                reto: 89,
                id: "R89-Av34km-pl",
                tipo: "opcion",
                pregunta: "Co trzyma w ręce święty Wawrzyniec?",
                opciones: ["Gołąb", "Łyżka", "Ruszt"],
                correctas: ["Ruszt"],
                multiple: false
            },
{
                reto: 90,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        pt: [
            // Array de retos Aventura34km (PT)
{
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
{
                reto: 1,
                id: "R1-Av34km-pt",
                tipo: "opcion",
                pregunta: "Quantas aventuras podem ser feitas com València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 2,
                id: "R2-Av34km-pt",
                tipo: "opcion",
                pregunta: "É um bom momento para começar a sua aventura?",
                opciones: ["Sim", "Não"],
                correctas: ["?"],
                multiple: false
            },
{
                reto: 3,
                id: "R3-Av34km-pt",
                tipo: "opcion",
                pregunta: "Aqui vai o primeiro dos seus desafios; este é muito fácil. Saberia dizer-me como se chamam estas torres?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
{
                reto: 4,
                id: "PZ-19",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-19"
            },
{
                reto: 5,
                id: "R5-Av34km-pt",
                tipo: "opcion",
                pregunta: "Saberia dizer-me como se chamam estas festas populares de Valência?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
{
                reto: 6,
                id: "R6-Av34km-pt",
                tipo: "opcion",
                pregunta: "A natureza esculpiu o escudo de Valência. O que se pode ver em cima?",
                opciones: ["Um escudo", "Um morcego", "Um dragão"],
                correctas: ["Um morcego"],
                multiple: false
            },
{
                reto: 7,
                id: "R7-Av34km-pt",
                tipo: "texto",
                pregunta: "Saberia adivinhar quantos degraus tem?",
                correctas: ["16"],
                multiple: false
            },
{
                reto: 8,
                id: "R8-Av34km-pt",
                tipo: "opcion",
                pregunta: "Que tipo de árvores pode tocar agora mesmo?",
                opciones: ["Oliveiras", "Laranjeiras", "Palmeiras"],
                correctas: ["Palmeiras"],
                multiple: false
            },
{
                reto: 9,
                id: "R9-Av34km-pt",
                tipo: "texto",
                pregunta: "Saberia dizer-me o preço para aceder a esta atração?",
                correctas: ["Grátis"],
                multiple: false
            },
{
                reto: 10,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
{
                reto: 11,
                id: "R11-Av34km-pt",
                tipo: "opcion",
                pregunta: "De quantos monumentos se compõe a Ciudad de las Artes y de las Ciencias?",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
{
                reto: 12,
                id: "R12-Av34km-pt",
                tipo: "opcion",
                pregunta: "De que é feita a horchata?",
                opciones: ["Chufa", "Cevada", "Arroz"],
                correctas: ["Chufa"],
                multiple: false
            },
{
                reto: 13,
                id: "R13-Av34km-pt",
                tipo: "opcion",
                pregunta: "O que rodeia a base da ponte?",
                opciones: ["Água", "Erva", "Patos"],
                correctas: ["Água"],
                multiple: false
            },
{
                reto: 14,
                id: "R14-Av34km-pt",
                tipo: "opcion",
                pregunta: "Lembra-se de qual é o animal que coroa o escudo de Valência?",
                opciones: ["Morcego", "Dragão", "Leão"],
                correctas: ["Morcego"],
                multiple: false
            },
{
                reto: 15,
                id: "R15-Av34km-pt",
                tipo: "opcion",
                pregunta: "O que se pode ver na locomotiva?",
                opciones: ["Um dragão","Uma estrela","Uma data"],
                correctas: ["Uma estrela"],
                multiple: false
            },
{
                reto: 16,
                id: "R16-Av34km-pt",
                tipo: "opcion-multiple",
                pregunta: "Que elementos se podem ver nesta cena?",
                opciones: ["Um fallero e uma fallera", "Laranjas", "Uvas"],
                correctas: ["Um fallero e uma fallera", "Laranjas", "Uvas"],
                multiple: true
            },
{
                reto: 17,
                id: "R17-Av34km-pt",
                tipo: "opcion-multiple",
                pregunta: "O que pode ser?",
                opciones: ["Pães", "Caranguejos", "Maçãs"],
                correctas: ["Pães", "Caranguejos"],
                multiple: true
            },
{
                reto: 18,
                id: "R18-Av34km-pt",
                tipo: "texto",
                pregunta: "Quantos animais consegue contar? Repare: entre eles há vacas, porcos…",
                correctas: ["?"]
            },
{
                reto: 19,
                id: "PZ-20",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-20"
            },
{
                reto: 20,
                id: "R20-Av34km-pt",
                tipo: "texto",
                pregunta: "Quantos andares tem este monumento, contando com o rés-do-chão?",
                correctas: ["4"]
            },
{
                reto: 21,
                id: "R21-Av34km-pt",
                tipo: "opcion",
                pregunta: "Preste atenção à fachada da primeira torre! Que fruto cítrico natural de Valência decora a fachada?",
                opciones: ["Limões","Toranjas","Laranjas"],
                correctas: ["Laranjas"],
                multiple: false
            },
{
                reto: 22,
                id: "R22-Av34km-pt",
                tipo: "texto",
                pregunta: "Consegue encontrar o seu idioma?",
                correctas: ["Sim? Não?"]
            },
{
                reto: 23,
                id: "R23-Av34km-pt",
                tipo: "opcion",
                pregunta: "Lembra-se de qual é o animal que coroa o escudo municipal?",
                opciones: ["Um dragão", "Um morcego", "Um cavalo"],
                correctas: ["Um morcego"],
                multiple: false
            },
{
                reto: 24,
                id: "R24-Av34km-pt",
                tipo: "opcion-multiple",
                pregunta: "Sobre a entrada principal, num arco de volta inteira, figuras alegóricas representam os cinco continentes. O que segura a figura central?",
                opciones: ["Uma tocha", "Uma espada", "Uma coroa"],
                correctas: ["Uma tocha", "Uma espada"],
                multiple: true
            },
{
                reto: 25,
                id: "R25-Av34km-pt",
                tipo: "opcion",
                pregunta: "O que tem a figura na mão?",
                opciones: ["Uma balança", "Um livro", "Uma pena"],
                correctas: ["Uma balança"],
                multiple: false
            },
{
                reto: 26,
                id: "R26-Av34km-pt",
                tipo: "texto",
                pregunta: "Quantos andares tem o edifício, contando com o rés-do-chão?",
                correctas: ["10"]
            },
{
                reto: 27,
                id: "R27-Av34km-pt",
                tipo: "opcion",
                pregunta: "Procure o vitral com as cores da Senyera valenciana na fachada do edifício. Saberia determinar que forma tem?",
                opciones: ["Quadrangular", "Redonda", "Triangular"],
                correctas: ["Redonda"],
                multiple: false
            },
{
                reto: 28,
                id: "R28-Av34km-pt",
                tipo: "opcion-multiple",
                pregunta: "O que segura a Virgem na mão?",
                opciones: ["Um rosário", "Um menino", "Uma coroa"],
                correctas: ["Um rosário", "Um menino"],
                multiple: true
            },
{
                reto: 29,
                id: "R29-Av34km-pt",
                tipo: "opcion",
                pregunta: "O que entrega o anjo ao menino?",
                opciones: ["Uma pomba", "Um orbe", "Alimentos"],
                correctas: ["Um orbe"],
                multiple: false
            },
{
                reto: 30,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
{
                reto: 31,
                id: "R31-Av34km-pt",
                tipo: "opcion-multiple",
                pregunta: "O barqueiro que rema contra a corrente.",
                opciones: ["Um homem de rosto triste que maneja um pequeno bote de madeira escapa, contra a corrente, de um monstro."],
                correctas: ["Um homem de rosto triste que maneja um pequeno bote de madeira escapa, contra a corrente, de um monstro."],
                multiple: true
            },
{
                reto: 32,
                id: "R32-Av34km-pt",
                tipo: "opcion-multiple",
                pregunta: "Uma árvore morta, símbolo do pecado, vê-se entre as duas folhas da porta e cumpre a função de mainel.",
                opciones: ["Observe na copa da árvore como 4 homens nus se açoitam entre si."],
                correctas: ["Observe na copa da árvore como 4 homens nus se açoitam entre si."],
                multiple: true
            },
{
                reto: 33,
                id: "R33-Av34km-pt",
                tipo: "opcion-multiple",
                pregunta: "À direita, um anjo que mostra o seu pénis e…",
                opciones: ["…se dispõe a introduzi-lo num jarro que segura com a outra mão. Algo estranho e invulgar, não lhe parece?"],
                correctas: ["…se dispõe a introduzi-lo num jarro que segura com a outra mão. Algo estranho e invulgar, não lhe parece?"],
                multiple: true
            },
{
                reto: 34,
                id: "R34-Av34km-pt",
                tipo: "opcion-multiple",
                pregunta: "No centro, o barbudo e o leão:",
                opciones: ["Cena original e contraditória na qual o manso é precisamente o leão e não o ancião barbudo."],
                correctas: ["Cena original e contraditória na qual o manso é precisamente o leão e não o ancião barbudo."],
                multiple: true
            },
{
                reto: 35,
                id: "R35-Av34km-pt",
                tipo: "opcion-multiple",
                pregunta: "Aqui vai um desafio extra! Procure o fornicador da Lonja!",
                opciones: ["Numa das suas janelas encontrará um homem talhado: não se distingue a sua cabeça, mas sim os seus genitais, e muito claramente."],
                correctas: ["Numa das suas janelas encontrará um homem talhado: não se distingue a sua cabeça, mas sim os seus genitais, e muito claramente."],
                multiple: true
            },
{
                reto: 36,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
{
                reto: 37,
                id: "R37-Av34km-pt",
                tipo: "texto",
                pregunta: "Quanto mede a entrada do edifício estreito?",
                correctas: ["1,07 metros"]
            },
{
                reto: 38,
                id: "R38-Av34km-pt",
                tipo: "opcion-multiple",
                pregunta: "Três arcos cegos: dois deles são lisos e o terceiro foi deixado sem reboco. O que se pode ver nesse arco sem reboco?",
                opciones: ["Um rosto", "Um torso", "Uma gárgula"],
                correctas: ["Um rosto", "Um torso"],
                multiple: true
            },
{
                reto: 39,
                id: "R39-Av34km-pt",
                tipo: "opcion",
                pregunta: "O que há no ponto mais alto da torre barroca de Santa Catalina?",
                opciones: ["Uma cruz", "O sol", "Uma pomba"],
                correctas: ["Uma cruz"],
                multiple: false
            },
{
                reto: 40,
                id: "R40-Av34km-pt",
                tipo: "texto",
                pregunta: "De que cor são as telhas da cúpula da torre barroca de Santa Catalina?",
                correctas: ["Castanhas"]
            },
{
                reto: 41,
                id: "R41-Av34km-pt",
                tipo: "opcion",
                pregunta: "Saberia determinar que geometria tem a Torre del Miguelete de Valência?",
                opciones: ["Hexagonal", "Octogonal", "Quadrangular"],
                correctas: ["Octogonal"],
                multiple: false
            },
{
                reto: 42,
                id: "R42-Av34km-pt",
                tipo: "texto",
                pregunta: "Quantas janelas pode ver?",
                correctas: ["?"]
            },
{
                reto: 43,
                id: "R43-Av34km-pt",
                tipo: "opcion-multiple",
                pregunta: "O que se pode ver a mais de 35 metros de altura no alto do portal barroco?",
                opciones: ["Uma esfera", "Um morcego", "Uma cruz", "Um cavalo"],
                correctas: ["Uma esfera", "Uma cruz"],
                multiple: true
            },
{
                reto: 44,
                id: "R44-Av34km-pt",
                tipo: "texto",
                pregunta: "Quantos arcos compõem a porta?",
                correctas: ["6"],
                multiple: false
            },
{
                reto: 45,
                id: "R45-Av34km-pt",
                tipo: "opcion",
                pregunta: "Que figura esculpida se pode ver na moldura do retábulo?",
                opciones: ["Um dragão", "Um morcego", "Uma coroa"],
                correctas: ["Uma coroa"],
                multiple: false
            },
{
                reto: 46,
                id: "R46-Av34km-pt",
                tipo: "opcion-multiple",
                pregunta: "O que se pode ver dentro?",
                opciones: ["Um altar", "Uma bandeira", "Uma espada"],
                correctas: ["Um altar", "Uma bandeira"],
                multiple: true
            },
{
                reto: 47,
                id: "R47-Av34km-pt",
                tipo: "texto",
                pregunta: "Sobre esta porta há uma placa comemorativa. Em que ano foi exposta essa placa?",
                correctas: ["1952"]
            },
{
                reto: 48,
                id: "R48-Av34km-pt",
                tipo: "texto",
                pregunta: "Em que ano foi construído este edifício? Uma pista! Olhe para a parte superior da fachada.",
                correctas: ["1906"]
            },
{
                reto: 49,
                id: "R49-Av34km-pt",
                tipo: "opcion",
                pregunta: "Olhando a imagem de São Valero, que artefacto nos poderia dizer que esteve preso?",
                opciones: ["As correntes", "O livro", "O seu rosto triste"],
                correctas: ["As correntes"],
                multiple: false
            },
{
                reto: 50,
                id: "R50-Av34km-pt",
                tipo: "opcion",
                pregunta: "O que se pode ver dentro?",
                opciones: ["Uma praça de touros", "Uns banhos romanos", "Uma estação de metro"],
                correctas: ["Uns banhos romanos"],
                multiple: false
            },
{
                reto: 51,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
{
                reto: 52,
                id: "R52-Av34km-pt",
                tipo: "opcion",
                pregunta: "Saberia determinar que geometria tem?",
                opciones: ["Hexagonal", "Octogonal", "Quadrangular"],
                correctas: ["Octogonal"],
                multiple: false
            },
{
                reto: 53,
                id: "R53-Av34km-pt",
                tipo: "opcion",
                pregunta: "Com que mão segura Neptuno a cornucópia da abundância?",
                opciones: ["Esquerda", "Direita"],
                correctas: ["Direita"],
                multiple: false
            },
{
                reto: 54,
                id: "R54-Av34km-pt",
                tipo: "texto",
                pregunta: "Quantas figuras rodeiam a fonte?",
                correctas: ["8"]
            },
{
                reto: 55,
                id: "R55-Av34km-pt",
                tipo: "opcion",
                pregunta: "Qual das duas torres do Palacio de la Generalitat acha que é a mais nova: a da praça ou esta que tem agora à sua frente?",
                opciones: ["A da praça", "Esta que tem à sua frente"],
                correctas: ["Esta que tem à sua frente"],
                multiple: false
            },
{
                reto: 56,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
{
                reto: 57,
                id: "R57-Av34km-pt",
                tipo: "opcion-multiple",
                pregunta: "O que se pode ver neste painel cerâmico? São caveiras? É uma cruz? Há também uma pomba?",
                opciones: ["Caveiras", "Pombas", "Cruz"],
                correctas: ["Caveiras", "Cruz"],
                multiple: true
            },
{
                reto: 58,
                id: "R58-Av34km-pt",
                tipo: "opcion",
                pregunta: "Quantos sinos alberga esta torre?",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
{
                reto: 59,
                id: "R59-Av34km-pt",
                tipo: "opcion",
                pregunta: "O que segura a figura com as mãos?",
                opciones: ["Um escudo", "Uma concha", "Um jarro", "Uma espada"],
                correctas: ["Uma concha"],
                multiple: false
            },
{
                reto: 60,
                id: "R60-Av34km-pt",
                tipo: "opcion",
                pregunta: "Que direção toma o caminho estabelecido?",
                opciones: ["Norte", "Sul", "Este", "Oeste"],
                correctas: ["Norte"],
                multiple: false
            },
{
                reto: 61,
                id: "R61-Av34km-pt",
                tipo: "opcion",
                pregunta: "Quantas portas tinha a antiga muralha árabe de Balansiya?",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 62,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
{
                reto: 63,
                id: "R63-Av34km-pt",
                tipo: "opcion",
                pregunta: "Por cima do lintel da porta sobressai o escudo da Ordem do Carmo. O que coroa o escudo?",
                opciones: ["Uma coroa", "Uma cruz", "Uma estrela"],
                correctas: ["Uma coroa"],
                multiple: false
            },
{
                reto: 64,
                id: "R64-Av34km-pt",
                tipo: "opcion",
                pregunta: "O que tem a Virgem nos braços?",
                opciones: ["Um coração", "Uma pomba", "O Menino Jesus"],
                correctas: ["O Menino Jesus"],
                multiple: false
            },
{
                reto: 65,
                id: "R65-Av34km-pt",
                tipo: "opcion-multiple",
                pregunta: "O que tem Santa Teresa nas mãos?",
                opciones: ["Uma pena", "Uma espada", "Um livro", "Um jarro"],
                correctas: ["Uma pena","Um livro"],
                multiple: true
            },
{
                reto: 66,
                id: "R66-Av34km-pt",
                tipo: "texto",
                pregunta: "Quanto custa a entrada neste museu?",
                correctas: ["Grátis"]
            },
{
                reto: 67,
                id: "R67-Av34km-pt",
                tipo: "opcion",
                pregunta: "Quantos gatos podem ver-se representados no painel?",
                opciones: ["3","4","5"],
                correctas: ["4"],
                multiple: false
            },
{
                reto: 68,
                id: "R68-Av34km-pt",
                tipo: "texto",
                pregunta: "Que altura marca este painel?",
                correctas: ["1,90 metros"]
            },
{
                reto: 69,
                id: "R69-Av34km-pt",
                tipo: "texto",
                pregunta: "Que ano indica o painel superior?",
                correctas: ["2100"]
            },
{
                reto: 70,
                id: "R70-Av34km-pt",
                tipo: "opcion",
                pregunta: "O que coroa o escudo?",
                opciones: ["Uma coroa","Um morcego","Um dragão"],
                correctas: ["Uma coroa"],
                multiple: false
            },
{
                reto: 71,
                id: "R71-Av34km-pt",
                tipo: "texto",
                pregunta: "Quantas perfurações de projéteis consegue contabilizar?",
                correctas: ["?"]
            },
{
                reto: 72,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
{
                reto: 73,
                id: "R73-Av34km-pt",
                tipo: "opcion",
                pregunta: "Que forma tem a fonte?",
                opciones: ["Concha","Peixe","Pessoa"],
                correctas: ["Pessoa"],
                multiple: false
            },
{
                reto: 74,
                id: "R74-Av34km-pt",
                tipo: "texto",
                pregunta: "Em que ano começaram as obras? Olhe para a fachada!",
                correctas: ["1400"]
            },
{
                reto: 75,
                id: "R75-Av34km-pt",
                tipo: "texto",
                pregunta: "Saberia dizer-me o ano da sua última reabilitação? De certeza que já o viu!",
                correctas: ["2012"]
            },
{
                reto: 76,
                id: "R76-Av34km-pt",
                tipo: "texto",
                pregunta: "Em que ano se realizaram essas obras? Precisa de uma pista? Olhe para a fachada do edifício.",
                correctas: ["1756"]
            },
{
                reto: 77,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
{
                reto: 78,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
{
                reto: 79,
                id: "R79-Av34km-pt",
                tipo: "opcion",
                pregunta: "Saberia dizer-me o nome deste antigo rio?",
                opciones: ["Turia","Júcar","Segura","Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
{
                reto: 80,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
{
                reto: 81,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
{
                reto: 82,
                id: "R82-Av34km-pt",
                tipo: "opcion-multiple",
                pregunta: "Que usos podem ter essas lombas?",
                opciones: ["Parar a água", "Travar as rodas dos carros", "Recolher as sujidades do rio"],
                correctas: ["Travar as rodas dos carros", "Recolher as sujidades do rio"],
                multiple: true
            },
{
                reto: 83,
                id: "R83-Av34km-pt",
                tipo: "opcion",
                pregunta: "No cimo das torres ondeia a bandeira de Valência. As suas cores são o vermelho, o amarelo e… qual mais?",
                opciones: ["Violeta","Verde","Azul"],
                correctas: ["Azul"],
                multiple: null
            },
{
                reto: 84,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
{
                reto: 85,
                id: "R85-Av34km-pt",
                tipo: "opcion",
                pregunta: "A que está dedicado o museu?",
                opciones: ["Arquitetura","História","Ciências Naturais"],
                correctas: ["Ciências Naturais"],
                multiple: false
            },
{
                reto: 86,
                id: "R86-Av34km-pt",
                tipo: "opcion",
                pregunta: "Que figura decora a fonte?",
                opciones: ["Um pato","Uma cegonha","Um peixe"],
                correctas: ["Uma cegonha"],
                multiple: false
            },
{
                reto: 87,
                id: "R87-Av34km-pt",
                tipo: "texto",
                pregunta: "Nesta fachada há um relógio. Que horas marca?",
                correctas: ["?"],
                multiple: false
            },
{
                reto: 88,
                id: "R88-Av34km-pt",
                tipo: "opcion",
                pregunta: "O que segura a figura com a mão?",
                opciones: ["Harpa", "Escudo", "Jarro", "Espada"],
                correctas: ["Escudo"],
                multiple: false
            },
{
                reto: 89,
                id: "R89-Av34km-pt",
                tipo: "opcion",
                pregunta: "O que tem São Lourenço na mão?",
                opciones: ["Uma pomba", "Uma colher", "Uma grelha"],
                correctas: ["Uma grelha"],
                multiple: false
            },
{
                reto: 90,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        ru: [
            // Array de retos Aventura34km (RU)
{
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
{
                reto: 1,
                id: "R1-Av34km-ru",
                tipo: "opcion",
                pregunta: "Сколько приключений можно совершить с València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 2,
                id: "R2-Av34km-ru",
                tipo: "opcion",
                pregunta: "Сейчас хорошее время для начала приключения?",
                opciones: ["Да", "Нет"],
                correctas: ["?"],
                multiple: false
            },
{
                reto: 3,
                id: "R3-Av34km-ru",
                tipo: "opcion",
                pregunta: "Вот и первое задание; оно совсем простое. Сможете сказать, как называются эти башни?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
{
                reto: 4,
                id: "PZ-19",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-19"
            },
{
                reto: 5,
                id: "R5-Av34km-ru",
                tipo: "opcion",
                pregunta: "Сможете сказать, как называется этот народный праздник Валенсии?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
{
                reto: 6,
                id: "R6-Av34km-ru",
                tipo: "opcion",
                pregunta: "Природа изваяла герб Валенсии. Что можно увидеть наверху?",
                opciones: ["Щит", "Летучая мышь", "Дракон"],
                correctas: ["Летучая мышь"],
                multiple: false
            },
{
                reto: 7,
                id: "R7-Av34km-ru",
                tipo: "texto",
                pregunta: "Сможете угадать, сколько здесь ступеней?",
                correctas: ["16"],
                multiple: false
            },
{
                reto: 8,
                id: "R8-Av34km-ru",
                tipo: "opcion",
                pregunta: "До каких деревьев вы можете дотронуться прямо сейчас?",
                opciones: ["Оливковые деревья", "Апельсиновые деревья", "Пальмы"],
                correctas: ["Пальмы"],
                multiple: false
            },
{
                reto: 9,
                id: "R9-Av34km-ru",
                tipo: "texto",
                pregunta: "Сможете сказать, сколько стоит вход на этот аттракцион?",
                correctas: ["Бесплатно"],
                multiple: false
            },
{
                reto: 10,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
{
                reto: 11,
                id: "R11-Av34km-ru",
                tipo: "opcion",
                pregunta: "Из скольких сооружений состоит комплекс Ciudad de las Artes y de las Ciencias?",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
{
                reto: 12,
                id: "R12-Av34km-ru",
                tipo: "opcion",
                pregunta: "Из чего делают орчату?",
                opciones: ["Чуфа", "Ячмень", "Рис"],
                correctas: ["Чуфа"],
                multiple: false
            },
{
                reto: 13,
                id: "R13-Av34km-ru",
                tipo: "opcion",
                pregunta: "Что окружает основание моста?",
                opciones: ["Вода", "Трава", "Утки"],
                correctas: ["Вода"],
                multiple: false
            },
{
                reto: 14,
                id: "R14-Av34km-ru",
                tipo: "opcion",
                pregunta: "Помните, какое животное венчает герб Валенсии?",
                opciones: ["Летучая мышь", "Дракон", "Лев"],
                correctas: ["Летучая мышь"],
                multiple: false
            },
{
                reto: 15,
                id: "R15-Av34km-ru",
                tipo: "opcion",
                pregunta: "Что можно увидеть на паровозе?",
                opciones: ["Дракон","Звезда","Дата"],
                correctas: ["Звезда"],
                multiple: false
            },
{
                reto: 16,
                id: "R16-Av34km-ru",
                tipo: "opcion-multiple",
                pregunta: "Что можно увидеть в этой сцене?",
                opciones: ["Фальеро и фальера", "Апельсины", "Виноград"],
                correctas: ["Фальеро и фальера", "Апельсины", "Виноград"],
                multiple: true
            },
{
                reto: 17,
                id: "R17-Av34km-ru",
                tipo: "opcion-multiple",
                pregunta: "Что это может быть?",
                opciones: ["Хлеб", "Крабы", "Яблоки"],
                correctas: ["Хлеб", "Крабы"],
                multiple: true
            },
{
                reto: 18,
                id: "R18-Av34km-ru",
                tipo: "texto",
                pregunta: "Сколько животных вы можете насчитать? Обратите внимание: среди них коровы, свиньи…",
                correctas: ["?"]
            },
{
                reto: 19,
                id: "PZ-20",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-20"
            },
{
                reto: 20,
                id: "R20-Av34km-ru",
                tipo: "texto",
                pregunta: "Сколько этажей у этого памятника, включая первый?",
                correctas: ["4"]
            },
{
                reto: 21,
                id: "R21-Av34km-ru",
                tipo: "opcion",
                pregunta: "Обратите внимание на фасад первой башни! Какие цитрусовые, родные для Валенсии, украшают фасад?",
                opciones: ["Лимоны","Грейпфруты","Апельсины"],
                correctas: ["Апельсины"],
                multiple: false
            },
{
                reto: 22,
                id: "R22-Av34km-ru",
                tipo: "texto",
                pregunta: "Сможете найти свой язык?",
                correctas: ["Да? Нет?"]
            },
{
                reto: 23,
                id: "R23-Av34km-ru",
                tipo: "opcion",
                pregunta: "Помните, какое животное венчает городской герб?",
                opciones: ["Дракон", "Летучая мышь", "Лошадь"],
                correctas: ["Летучая мышь"],
                multiple: false
            },
{
                reto: 24,
                id: "R24-Av34km-ru",
                tipo: "opcion-multiple",
                pregunta: "Над главным входом, в полуциркульной арке, аллегорические фигуры изображают пять континентов. Что держит центральная фигура?",
                opciones: ["Факел", "Меч", "Корона"],
                correctas: ["Факел", "Меч"],
                multiple: true
            },
{
                reto: 25,
                id: "R25-Av34km-ru",
                tipo: "opcion",
                pregunta: "Что держит в руке эта фигура?",
                opciones: ["Весы", "Книга", "Перо"],
                correctas: ["Весы"],
                multiple: false
            },
{
                reto: 26,
                id: "R26-Av34km-ru",
                tipo: "texto",
                pregunta: "Сколько этажей в этом здании, включая первый?",
                correctas: ["10"]
            },
{
                reto: 27,
                id: "R27-Av34km-ru",
                tipo: "opcion",
                pregunta: "Найдите на фасаде здания витраж в цветах валенсийской Senyera. Сможете определить, какой он формы?",
                opciones: ["Четырёхугольная", "Круглая", "Треугольная"],
                correctas: ["Круглая"],
                multiple: false
            },
{
                reto: 28,
                id: "R28-Av34km-ru",
                tipo: "opcion-multiple",
                pregunta: "Что Богоматерь держит в руке?",
                opciones: ["Чётки", "Младенец", "Корона"],
                correctas: ["Чётки", "Младенец"],
                multiple: true
            },
{
                reto: 29,
                id: "R29-Av34km-ru",
                tipo: "opcion",
                pregunta: "Что ангел передаёт младенцу?",
                opciones: ["Голубь", "Держава", "Еда"],
                correctas: ["Держава"],
                multiple: false
            },
{
                reto: 30,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
{
                reto: 31,
                id: "R31-Av34km-ru",
                tipo: "opcion-multiple",
                pregunta: "Лодочник, гребущий против течения.",
                opciones: ["Мужчина с печальным лицом, управляя маленькой деревянной лодкой, уходит против течения от чудовища."],
                correctas: ["Мужчина с печальным лицом, управляя маленькой деревянной лодкой, уходит против течения от чудовища."],
                multiple: true
            },
{
                reto: 32,
                id: "R32-Av34km-ru",
                tipo: "opcion-multiple",
                pregunta: "Мёртвое дерево, символ греха, видно между двумя створками двери: оно служит столбом, который разделяет проём.",
                opciones: ["Посмотрите на крону дерева: там 4 обнажённых мужчины хлещут друг друга."],
                correctas: ["Посмотрите на крону дерева: там 4 обнажённых мужчины хлещут друг друга."],
                multiple: true
            },
{
                reto: 33,
                id: "R33-Av34km-ru",
                tipo: "opcion-multiple",
                pregunta: "Справа — ангел, который показывает свой половой член и…",
                opciones: ["…собирается ввести его в кувшин, который держит другой рукой. Несколько странно и необычно, не правда ли?"],
                correctas: ["…собирается ввести его в кувшин, который держит другой рукой. Несколько странно и необычно, не правда ли?"],
                multiple: true
            },
{
                reto: 34,
                id: "R34-Av34km-ru",
                tipo: "opcion-multiple",
                pregunta: "В центре — бородач и лев:",
                opciones: ["Оригинальная и противоречивая сцена, в которой смирен именно лев, а не бородатый старик."],
                correctas: ["Оригинальная и противоречивая сцена, в которой смирен именно лев, а не бородатый старик."],
                multiple: true
            },
{
                reto: 35,
                id: "R35-Av34km-ru",
                tipo: "opcion-multiple",
                pregunta: "А вот и дополнительное задание! Найдите блудника биржи Lonja!",
                opciones: ["В одном из её окон вы найдёте высеченного мужчину: его головы не видно, зато гениталии — очень отчётливо."],
                correctas: ["В одном из её окон вы найдёте высеченного мужчину: его головы не видно, зато гениталии — очень отчётливо."],
                multiple: true
            },
{
                reto: 36,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
{
                reto: 37,
                id: "R37-Av34km-ru",
                tipo: "texto",
                pregunta: "Какова ширина входа в узкое здание?",
                correctas: ["1,07 метра"]
            },
{
                reto: 38,
                id: "R38-Av34km-ru",
                tipo: "opcion-multiple",
                pregunta: "Три глухие арки: две из них гладкие, а третью оставили неоштукатуренной. Что можно увидеть в этой неоштукатуренной арке?",
                opciones: ["Лицо", "Торс", "Горгулья"],
                correctas: ["Лицо", "Торс"],
                multiple: true
            },
{
                reto: 39,
                id: "R39-Av34km-ru",
                tipo: "opcion",
                pregunta: "Что находится на самом верху барочной башни Santa Catalina?",
                opciones: ["Крест", "Солнце", "Голубь"],
                correctas: ["Крест"],
                multiple: false
            },
{
                reto: 40,
                id: "R40-Av34km-ru",
                tipo: "texto",
                pregunta: "Какого цвета черепица купола барочной башни Santa Catalina?",
                correctas: ["Коричневая"]
            },
{
                reto: 41,
                id: "R41-Av34km-ru",
                tipo: "opcion",
                pregunta: "Сможете определить, какой формы башня Torre del Miguelete в Валенсии?",
                opciones: ["Шестиугольная", "Восьмиугольная", "Четырёхугольная"],
                correctas: ["Восьмиугольная"],
                multiple: false
            },
{
                reto: 42,
                id: "R42-Av34km-ru",
                tipo: "texto",
                pregunta: "Сколько окон вы видите?",
                correctas: ["?"]
            },
{
                reto: 43,
                id: "R43-Av34km-ru",
                tipo: "opcion-multiple",
                pregunta: "Что можно увидеть на высоте более 35 метров, на самом верху барочного портала?",
                opciones: ["Сфера", "Летучая мышь", "Крест", "Лошадь"],
                correctas: ["Сфера", "Крест"],
                multiple: true
            },
{
                reto: 44,
                id: "R44-Av34km-ru",
                tipo: "texto",
                pregunta: "Из скольких арок состоит портал?",
                correctas: ["6"],
                multiple: false
            },
{
                reto: 45,
                id: "R45-Av34km-ru",
                tipo: "opcion",
                pregunta: "Какую фигуру, вырезанную на раме панно, можно увидеть?",
                opciones: ["Дракон", "Летучая мышь", "Корона"],
                correctas: ["Корона"],
                multiple: false
            },
{
                reto: 46,
                id: "R46-Av34km-ru",
                tipo: "opcion-multiple",
                pregunta: "Что можно увидеть внутри?",
                opciones: ["Алтарь", "Флаг", "Меч"],
                correctas: ["Алтарь", "Флаг"],
                multiple: true
            },
{
                reto: 47,
                id: "R47-Av34km-ru",
                tipo: "texto",
                pregunta: "Над этой дверью находится памятная табличка. В каком году её установили?",
                correctas: ["1952"]
            },
{
                reto: 48,
                id: "R48-Av34km-ru",
                tipo: "texto",
                pregunta: "В каком году построили этот дом? Подсказка! Посмотрите на верхнюю часть фасада.",
                correctas: ["1906"]
            },
{
                reto: 49,
                id: "R49-Av34km-ru",
                tipo: "opcion",
                pregunta: "Посмотрите на изображение святого Валерия: какой предмет подсказывает, что он был в заключении?",
                opciones: ["Цепи", "Книга", "Его печальное лицо"],
                correctas: ["Цепи"],
                multiple: false
            },
{
                reto: 50,
                id: "R50-Av34km-ru",
                tipo: "opcion",
                pregunta: "Что можно увидеть внутри?",
                opciones: ["Арена для корриды", "Римские бани", "Станция метро"],
                correctas: ["Римские бани"],
                multiple: false
            },
{
                reto: 51,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
{
                reto: 52,
                id: "R52-Av34km-ru",
                tipo: "opcion",
                pregunta: "Сможете определить, какой она формы?",
                opciones: ["Шестиугольная", "Восьмиугольная", "Четырёхугольная"],
                correctas: ["Восьмиугольная"],
                multiple: false
            },
{
                reto: 53,
                id: "R53-Av34km-ru",
                tipo: "opcion",
                pregunta: "В какой руке Нептун держит рог изобилия?",
                opciones: ["В левой", "В правой"],
                correctas: ["В правой"],
                multiple: false
            },
{
                reto: 54,
                id: "R54-Av34km-ru",
                tipo: "texto",
                pregunta: "Сколько фигур окружает фонтан?",
                correctas: ["8"]
            },
{
                reto: 55,
                id: "R55-Av34km-ru",
                tipo: "opcion",
                pregunta: "Какая из двух башен Palacio de la Generalitat, по-вашему, новее: та, что на площади, или эта, которая сейчас перед вами?",
                opciones: ["Та, что на площади", "Эта, которая перед вами"],
                correctas: ["Эта, которая перед вами"],
                multiple: false
            },
{
                reto: 56,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
{
                reto: 57,
                id: "R57-Av34km-ru",
                tipo: "opcion-multiple",
                pregunta: "Что можно увидеть на этом керамическом панно? Черепа? Крест? А есть ли там голубь?",
                opciones: ["Черепа", "Голуби", "Крест"],
                correctas: ["Черепа", "Крест"],
                multiple: true
            },
{
                reto: 58,
                id: "R58-Av34km-ru",
                tipo: "opcion",
                pregunta: "Сколько колоколов в этой башне?",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
{
                reto: 59,
                id: "R59-Av34km-ru",
                tipo: "opcion",
                pregunta: "Что держит фигура в руках?",
                opciones: ["Щит", "Раковина", "Кувшин", "Меч"],
                correctas: ["Раковина"],
                multiple: false
            },
{
                reto: 60,
                id: "R60-Av34km-ru",
                tipo: "opcion",
                pregunta: "В каком направлении идёт намеченный путь?",
                opciones: ["Север", "Юг", "Восток", "Запад"],
                correctas: ["Север"],
                multiple: false
            },
{
                reto: 61,
                id: "R61-Av34km-ru",
                tipo: "opcion",
                pregunta: "Сколько ворот было у древней арабской стены Balansiya?",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 62,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
{
                reto: 63,
                id: "R63-Av34km-ru",
                tipo: "opcion",
                pregunta: "Над перемычкой двери выделяется герб ордена кармелитов. Что венчает герб?",
                opciones: ["Корона","Крест","Звезда"],
                correctas: ["Корона"],
                multiple: false
            },
{
                reto: 64,
                id: "R64-Av34km-ru",
                tipo: "opcion",
                pregunta: "Что держит Богоматерь в руках?",
                opciones: ["Сердце","Голубь","Младенец Иисус"],
                correctas: ["Младенец Иисус"],
                multiple: false
            },
{
                reto: 65,
                id: "R65-Av34km-ru",
                tipo: "opcion-multiple",
                pregunta: "Что держит в руках святая Тереза?",
                opciones: ["Перо","Меч","Книга","Кувшин"],
                correctas: ["Перо","Книга"],
                multiple: true
            },
{
                reto: 66,
                id: "R66-Av34km-ru",
                tipo: "texto",
                pregunta: "Сколько стоит вход в этот музей?",
                correctas: ["Бесплатно"]
            },
{
                reto: 67,
                id: "R67-Av34km-ru",
                tipo: "opcion",
                pregunta: "Сколько кошек изображено на этой табличке?",
                opciones: ["3","4","5"],
                correctas: ["4"],
                multiple: false
            },
{
                reto: 68,
                id: "R68-Av34km-ru",
                tipo: "texto",
                pregunta: "Какую высоту отмечает это панно?",
                correctas: ["1,90 метра"]
            },
{
                reto: 69,
                id: "R69-Av34km-ru",
                tipo: "texto",
                pregunta: "Какой год указан на верхнем панно?",
                correctas: ["2100"]
            },
{
                reto: 70,
                id: "R70-Av34km-ru",
                tipo: "opcion",
                pregunta: "Что венчает герб?",
                opciones: ["Корона","Летучая мышь","Дракон"],
                correctas: ["Корона"],
                multiple: false
            },
{
                reto: 71,
                id: "R71-Av34km-ru",
                tipo: "texto",
                pregunta: "Сколько отверстий от пуль вы можете насчитать?",
                correctas: ["?"]
            },
{
                reto: 72,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
{
                reto: 73,
                id: "R73-Av34km-ru",
                tipo: "opcion",
                pregunta: "Какой формы фонтан?",
                opciones: ["Раковина", "Рыба", "Человек"],
                correctas: ["Человек"],
                multiple: false
            },
{
                reto: 74,
                id: "R74-Av34km-ru",
                tipo: "texto",
                pregunta: "В каком году начались работы? Посмотрите на фасад!",
                correctas: ["1400"]
            },
{
                reto: 75,
                id: "R75-Av34km-ru",
                tipo: "texto",
                pregunta: "Сможете сказать, в каком году её реставрировали в последний раз? Наверняка вы уже увидели ответ!",
                correctas: ["2012"]
            },
{
                reto: 76,
                id: "R76-Av34km-ru",
                tipo: "texto",
                pregunta: "В каком году провели эти работы? Нужна подсказка? Посмотрите на фасад здания.",
                correctas: ["1756"]
            },
{
                reto: 77,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
{
                reto: 78,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
{
                reto: 79,
                id: "R79-Av34km-ru",
                tipo: "opcion",
                pregunta: "Сможете сказать, как называется эта старая река?",
                opciones: ["Turia","Júcar","Segura","Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
{
                reto: 80,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
{
                reto: 81,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
{
                reto: 82,
                id: "R82-Av34km-ru",
                tipo: "opcion-multiple",
                pregunta: "Для чего могли служить эти бортики?",
                opciones: ["Останавливать воду", "Удерживать колёса повозок", "Собирать грязь из реки"],
                correctas: ["Удерживать колёса повозок", "Собирать грязь из реки"],
                multiple: true
            },
{
                reto: 83,
                id: "R83-Av34km-ru",
                tipo: "opcion",
                pregunta: "На вершине башен развевается флаг Валенсии. Его цвета — красный, жёлтый и… какой ещё?",
                opciones: ["Фиолетовый", "Зелёный", "Синий"],
                correctas: ["Синий"],
                multiple: null
            },
{
                reto: 84,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
{
                reto: 85,
                id: "R85-Av34km-ru",
                tipo: "opcion",
                pregunta: "Чему посвящён музей?",
                opciones: ["Архитектура","История","Естественные науки"],
                correctas: ["Естественные науки"],
                multiple: false
            },
{
                reto: 86,
                id: "R86-Av34km-ru",
                tipo: "opcion",
                pregunta: "Какая фигура украшает фонтан?",
                opciones: ["Утка","Аист","Рыба"],
                correctas: ["Аист"],
                multiple: false
            },
{
                reto: 87,
                id: "R87-Av34km-ru",
                tipo: "texto",
                pregunta: "На этом фасаде есть часы. Какое время они показывают?",
                correctas: ["?"],
                multiple: false
            },
{
                reto: 88,
                id: "R88-Av34km-ru",
                tipo: "opcion",
                pregunta: "Что держит в руке эта фигура?",
                opciones: ["Арфа", "Щит", "Кувшин", "Меч"],
                correctas: ["Щит"],
                multiple: false
            },
{
                reto: 89,
                id: "R89-Av34km-ru",
                tipo: "opcion",
                pregunta: "Что держит в руке святой Лаврентий?",
                opciones: ["Голубь", "Ложка", "Решётка для жарки"],
                correctas: ["Решётка для жарки"],
                multiple: false
            },
{
                reto: 90,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ],
        uk: [
            // Array de retos Aventura34km (UK)
{
                reto: 0,
                id: "PZ-intro",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-intro"
            },
{
                reto: 1,
                id: "R1-Av34km-uk",
                tipo: "opcion",
                pregunta: "Скільки пригод можна здійснити з València be Guides?",
                opciones: ["4", "5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 2,
                id: "R2-Av34km-uk",
                tipo: "opcion",
                pregunta: "Чи зараз гарний момент для початку пригоди?",
                opciones: ["Так", "Ні"],
                correctas: ["?"],
                multiple: false
            },
{
                reto: 3,
                id: "R3-Av34km-uk",
                tipo: "opcion",
                pregunta: "Ось і перше завдання; воно зовсім просте. Зможете сказати, як називаються ці вежі?",
                opciones: ["Torres de Quart", "Torres de Serranos", "Torre del Miguelete", "Torre de Santa Catalina"],
                correctas: ["Torres de Serranos"],
                multiple: false
            },
{
                reto: 4,
                id: "PZ-19",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-19"
            },
{
                reto: 5,
                id: "R5-Av34km-uk",
                tipo: "opcion",
                pregunta: "Зможете сказати, як називається це народне свято Валенсії?",
                opciones: ["Las Fallas", "La Tomatina", "Las Hogueras de San Juan"],
                correctas: ["Las Fallas"],
                multiple: false
            },
{
                reto: 6,
                id: "R6-Av34km-uk",
                tipo: "opcion",
                pregunta: "Природа вирізьбила герб Валенсії. Що можна побачити вгорі?",
                opciones: ["Щит", "Кажан", "Дракон"],
                correctas: ["Кажан"],
                multiple: false
            },
{
                reto: 7,
                id: "R7-Av34km-uk",
                tipo: "texto",
                pregunta: "Зможете вгадати, скільки тут сходинок?",
                correctas: ["16"],
                multiple: false
            },
{
                reto: 8,
                id: "R8-Av34km-uk",
                tipo: "opcion",
                pregunta: "До яких дерев ви можете доторкнутися просто зараз?",
                opciones: ["Оливкові дерева", "Апельсинові дерева", "Пальми"],
                correctas: ["Пальми"],
                multiple: false
            },
{
                reto: 9,
                id: "R9-Av34km-uk",
                tipo: "texto",
                pregunta: "Зможете сказати, скільки коштує вхід на цей атракціон?",
                correctas: ["Безкоштовно"],
                multiple: false
            },
{
                reto: 10,
                id: "PZ-09",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-09"
            },
{
                reto: 11,
                id: "R11-Av34km-uk",
                tipo: "opcion",
                pregunta: "Зі скількох споруд складається комплекс Ciudad de las Artes y de las Ciencias?",
                opciones: ["5", "6", "7"],
                correctas: ["6"],
                multiple: false
            },
{
                reto: 12,
                id: "R12-Av34km-uk",
                tipo: "opcion",
                pregunta: "З чого роблять орчату?",
                opciones: ["Чуфа", "Ячмінь", "Рис"],
                correctas: ["Чуфа"],
                multiple: false
            },
{
                reto: 13,
                id: "R13-Av34km-uk",
                tipo: "opcion",
                pregunta: "Що оточує основу мосту?",
                opciones: ["Вода", "Трава", "Качки"],
                correctas: ["Вода"],
                multiple: false
            },
{
                reto: 14,
                id: "R14-Av34km-uk",
                tipo: "opcion",
                pregunta: "Пам'ятаєте, яка тварина вінчає герб Валенсії?",
                opciones: ["Кажан", "Дракон", "Лев"],
                correctas: ["Кажан"],
                multiple: false
            },
{
                reto: 15,
                id: "R15-Av34km-uk",
                tipo: "opcion",
                pregunta: "Що можна побачити на паровозі?",
                opciones: ["Дракон","Зірка","Дата"],
                correctas: ["Зірка"],
                multiple: false
            },
{
                reto: 16,
                id: "R16-Av34km-uk",
                tipo: "opcion-multiple",
                pregunta: "Що можна побачити в цій сцені?",
                opciones: ["Фальєро й фальєра", "Апельсини", "Виноград"],
                correctas: ["Фальєро й фальєра", "Апельсини", "Виноград"],
                multiple: true
            },
{
                reto: 17,
                id: "R17-Av34km-uk",
                tipo: "opcion-multiple",
                pregunta: "Що це може бути?",
                opciones: ["Хліб", "Краби", "Яблука"],
                correctas: ["Хліб", "Краби"],
                multiple: true
            },
{
                reto: 18,
                id: "R18-Av34km-uk",
                tipo: "texto",
                pregunta: "Скільки тварин ви можете нарахувати? Зверніть увагу: серед них корови, свині…",
                correctas: ["?"]
            },
{
                reto: 19,
                id: "PZ-20",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-20"
            },
{
                reto: 20,
                id: "R20-Av34km-uk",
                tipo: "texto",
                pregunta: "Скільки поверхів має ця пам'ятка, включно з першим?",
                correctas: ["4"]
            },
{
                reto: 21,
                id: "R21-Av34km-uk",
                tipo: "opcion",
                pregunta: "Зверніть увагу на фасад першої вежі! Які цитрусові, рідні для Валенсії, прикрашають фасад?",
                opciones: ["Лимони","Грейпфрути","Апельсини"],
                correctas: ["Апельсини"],
                multiple: false
            },
{
                reto: 22,
                id: "R22-Av34km-uk",
                tipo: "texto",
                pregunta: "Зможете знайти свою мову?",
                correctas: ["Так? Ні?"]
            },
{
                reto: 23,
                id: "R23-Av34km-uk",
                tipo: "opcion",
                pregunta: "Пам'ятаєте, яка тварина вінчає міський герб?",
                opciones: ["Дракон", "Кажан", "Кінь"],
                correctas: ["Кажан"],
                multiple: false
            },
{
                reto: 24,
                id: "R24-Av34km-uk",
                tipo: "opcion-multiple",
                pregunta: "Над головним входом, у напівциркульній арці, алегоричні постаті зображають п'ять континентів. Що тримає центральна постать?",
                opciones: ["Смолоскип", "Меч", "Корона"],
                correctas: ["Смолоскип", "Меч"],
                multiple: true
            },
{
                reto: 25,
                id: "R25-Av34km-uk",
                tipo: "opcion",
                pregunta: "Що тримає в руці ця постать?",
                opciones: ["Терези", "Книга", "Перо"],
                correctas: ["Терези"],
                multiple: false
            },
{
                reto: 26,
                id: "R26-Av34km-uk",
                tipo: "texto",
                pregunta: "Скільки поверхів у цій будівлі, включно з першим?",
                correctas: ["10"]
            },
{
                reto: 27,
                id: "R27-Av34km-uk",
                tipo: "opcion",
                pregunta: "Знайдіть на фасаді будівлі вітраж у кольорах валенсійської Senyera. Зможете визначити, якої він форми?",
                opciones: ["Чотирикутна", "Кругла", "Трикутна"],
                correctas: ["Кругла"],
                multiple: false
            },
{
                reto: 28,
                id: "R28-Av34km-uk",
                tipo: "opcion-multiple",
                pregunta: "Що Богородиця тримає в руці?",
                opciones: ["Вервиця", "Немовля", "Корона"],
                correctas: ["Вервиця", "Немовля"],
                multiple: true
            },
{
                reto: 29,
                id: "R29-Av34km-uk",
                tipo: "opcion",
                pregunta: "Що ангел передає немовляті?",
                opciones: ["Голуб", "Куля-держава", "Їжа"],
                correctas: ["Куля-держава"],
                multiple: false
            },
{
                reto: 30,
                id: "PZ-04",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-04"
            },
{
                reto: 31,
                id: "R31-Av34km-uk",
                tipo: "opcion-multiple",
                pregunta: "Човняр, який веслує проти течії.",
                opciones: ["Чоловік із сумним обличчям, керуючи маленьким дерев'яним човном, утікає проти течії від чудовиська."],
                correctas: ["Чоловік із сумним обличчям, керуючи маленьким дерев'яним човном, утікає проти течії від чудовиська."],
                multiple: true
            },
{
                reto: 32,
                id: "R32-Av34km-uk",
                tipo: "opcion-multiple",
                pregunta: "Мертве дерево, символ гріха, видно між двома стулками дверей: воно слугує стовпом, що розділяє проріз.",
                opciones: ["Погляньте на крону дерева: там 4 оголені чоловіки шмагають один одного."],
                correctas: ["Погляньте на крону дерева: там 4 оголені чоловіки шмагають один одного."],
                multiple: true
            },
{
                reto: 33,
                id: "R33-Av34km-uk",
                tipo: "opcion-multiple",
                pregunta: "Праворуч — ангел, який показує свій статевий член і…",
                opciones: ["…збирається ввести його в глечик, що тримає другою рукою. Дещо дивно й незвично, чи не так?"],
                correctas: ["…збирається ввести його в глечик, що тримає другою рукою. Дещо дивно й незвично, чи не так?"],
                multiple: true
            },
{
                reto: 34,
                id: "R34-Av34km-uk",
                tipo: "opcion-multiple",
                pregunta: "У центрі — бородань і лев:",
                opciones: ["Оригінальна й суперечлива сцена, у якій сумирний саме лев, а не бородатий старий."],
                correctas: ["Оригінальна й суперечлива сцена, у якій сумирний саме лев, а не бородатий старий."],
                multiple: true
            },
{
                reto: 35,
                id: "R35-Av34km-uk",
                tipo: "opcion-multiple",
                pregunta: "А ось і додаткове завдання! Знайдіть розпусника біржі Lonja!",
                opciones: ["В одному з її вікон ви знайдете висіченого чоловіка: його голови не видно, зате геніталії — дуже виразно."],
                correctas: ["В одному з її вікон ви знайдете висіченого чоловіка: його голови не видно, зате геніталії — дуже виразно."],
                multiple: true
            },
{
                reto: 36,
                id: "PZ-07",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-07"
            },
{
                reto: 37,
                id: "R37-Av34km-uk",
                tipo: "texto",
                pregunta: "Яка ширина входу до вузької будівлі?",
                correctas: ["1,07 метра"]
            },
{
                reto: 38,
                id: "R38-Av34km-uk",
                tipo: "opcion-multiple",
                pregunta: "Три глухі арки: дві з них гладкі, а третю залишили нетинькованою. Що можна побачити в цій нетинькованій арці?",
                opciones: ["Обличчя", "Торс", "Гаргулья"],
                correctas: ["Обличчя", "Торс"],
                multiple: true
            },
{
                reto: 39,
                id: "R39-Av34km-uk",
                tipo: "opcion",
                pregunta: "Що розташоване на самому верху барокової вежі Santa Catalina?",
                opciones: ["Хрест", "Сонце", "Голуб"],
                correctas: ["Хрест"],
                multiple: false
            },
{
                reto: 40,
                id: "R40-Av34km-uk",
                tipo: "texto",
                pregunta: "Якого кольору черепиця купола барокової вежі Santa Catalina?",
                correctas: ["Коричнева"]
            },
{
                reto: 41,
                id: "R41-Av34km-uk",
                tipo: "opcion",
                pregunta: "Зможете визначити, якої форми вежа Torre del Miguelete у Валенсії?",
                opciones: ["Шестикутна", "Восьмикутна", "Чотирикутна"],
                correctas: ["Восьмикутна"],
                multiple: false
            },
{
                reto: 42,
                id: "R42-Av34km-uk",
                tipo: "texto",
                pregunta: "Скільки вікон ви бачите?",
                correctas: ["?"]
            },
{
                reto: 43,
                id: "R43-Av34km-uk",
                tipo: "opcion-multiple",
                pregunta: "Що можна побачити на висоті понад 35 метрів, на самому верху барокового порталу?",
                opciones: ["Сфера", "Кажан", "Хрест", "Кінь"],
                correctas: ["Сфера", "Хрест"],
                multiple: true
            },
{
                reto: 44,
                id: "R44-Av34km-uk",
                tipo: "texto",
                pregunta: "Зі скількох арок складається портал?",
                correctas: ["6"],
                multiple: false
            },
{
                reto: 45,
                id: "R45-Av34km-uk",
                tipo: "opcion",
                pregunta: "Яку фігуру, вирізьблену на рамі панно, можна побачити?",
                opciones: ["Дракон", "Кажан", "Корона"],
                correctas: ["Корона"],
                multiple: false
            },
{
                reto: 46,
                id: "R46-Av34km-uk",
                tipo: "opcion-multiple",
                pregunta: "Що можна побачити всередині?",
                opciones: ["Вівтар", "Прапор", "Меч"],
                correctas: ["Вівтар", "Прапор"],
                multiple: true
            },
{
                reto: 47,
                id: "R47-Av34km-uk",
                tipo: "texto",
                pregunta: "Над цими дверима розташована пам'ятна табличка. Якого року її встановили?",
                correctas: ["1952"]
            },
{
                reto: 48,
                id: "R48-Av34km-uk",
                tipo: "texto",
                pregunta: "Якого року збудували цей будинок? Підказка! Погляньте на верхню частину фасаду.",
                correctas: ["1906"]
            },
{
                reto: 49,
                id: "R49-Av34km-uk",
                tipo: "opcion",
                pregunta: "Погляньте на зображення святого Валерія: який предмет підказує, що він був ув'язнений?",
                opciones: ["Кайдани", "Книга", "Його сумне обличчя"],
                correctas: ["Кайдани"],
                multiple: false
            },
{
                reto: 50,
                id: "R50-Av34km-uk",
                tipo: "opcion",
                pregunta: "Що можна побачити всередині?",
                opciones: ["Арена для кориди", "Римські лазні", "Станція метро"],
                correctas: ["Римські лазні"],
                multiple: false
            },
{
                reto: 51,
                id: "PZ-02",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-02"
            },
{
                reto: 52,
                id: "R52-Av34km-uk",
                tipo: "opcion",
                pregunta: "Зможете визначити, якої вона форми?",
                opciones: ["Шестикутна", "Восьмикутна", "Чотирикутна"],
                correctas: ["Восьмикутна"],
                multiple: false
            },
{
                reto: 53,
                id: "R53-Av34km-uk",
                tipo: "opcion",
                pregunta: "У якій руці Нептун тримає ріг достатку?",
                opciones: ["У лівій", "У правій"],
                correctas: ["У правій"],
                multiple: false
            },
{
                reto: 54,
                id: "R54-Av34km-uk",
                tipo: "texto",
                pregunta: "Скільки постатей оточує фонтан?",
                correctas: ["8"]
            },
{
                reto: 55,
                id: "R55-Av34km-uk",
                tipo: "opcion",
                pregunta: "Яка з двох веж Palacio de la Generalitat, на вашу думку, новіша: та, що на площі, чи ця, яка зараз перед вами?",
                opciones: ["Та, що на площі", "Ця, яка перед вами"],
                correctas: ["Ця, яка перед вами"],
                multiple: false
            },
{
                reto: 56,
                id: "PZ-06",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-06"
            },
{
                reto: 57,
                id: "R57-Av34km-uk",
                tipo: "opcion-multiple",
                pregunta: "Що можна побачити на цьому керамічному панно? Черепи? Хрест? А чи є там голуб?",
                opciones: ["Черепи", "Голуби", "Хрест"],
                correctas: ["Черепи", "Хрест"],
                multiple: true
            },
{
                reto: 58,
                id: "R58-Av34km-uk",
                tipo: "opcion",
                pregunta: "Скільки дзвонів у цій вежі?",
                opciones: ["3", "4", "5"],
                correctas: ["5"],
                multiple: false
            },
{
                reto: 59,
                id: "R59-Av34km-uk",
                tipo: "opcion",
                pregunta: "Що тримає постать у руках?",
                opciones: ["Щит", "Мушля", "Глечик", "Меч"],
                correctas: ["Мушля"],
                multiple: false
            },
{
                reto: 60,
                id: "R60-Av34km-uk",
                tipo: "opcion",
                pregunta: "У якому напрямку йде накреслений шлях?",
                opciones: ["Північ", "Південь", "Схід", "Захід"],
                correctas: ["Північ"],
                multiple: false
            },
{
                reto: 61,
                id: "R61-Av34km-uk",
                tipo: "opcion",
                pregunta: "Скільки брам мав давній арабський мур Balansiya?",
                opciones: ["5", "6", "7"],
                correctas: ["7"],
                multiple: false
            },
{
                reto: 62,
                id: "PZ-18",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-18"
            },
{
                reto: 63,
                id: "R63-Av34km-uk",
                tipo: "opcion",
                pregunta: "Над перемичкою дверей вирізняється герб ордену кармелітів. Що вінчає герб?",
                opciones: ["Корона","Хрест","Зірка"],
                correctas: ["Корона"],
                multiple: false
            },
{
                reto: 64,
                id: "R64-Av34km-uk",
                tipo: "opcion",
                pregunta: "Що тримає Богородиця на руках?",
                opciones: ["Серце","Голуб","Немовля Ісус"],
                correctas: ["Немовля Ісус"],
                multiple: false
            },
{
                reto: 65,
                id: "R65-Av34km-uk",
                tipo: "opcion-multiple",
                pregunta: "Що тримає в руках свята Тереза?",
                opciones: ["Перо","Меч","Книга","Глечик"],
                correctas: ["Перо","Книга"],
                multiple: true
            },
{
                reto: 66,
                id: "R66-Av34km-uk",
                tipo: "texto",
                pregunta: "Скільки коштує вхід до цього музею?",
                correctas: ["Безкоштовно"]
            },
{
                reto: 67,
                id: "R67-Av34km-uk",
                tipo: "opcion",
                pregunta: "Скільки котів зображено на цій табличці?",
                opciones: ["3","4","5"],
                correctas: ["4"],
                multiple: false
            },
{
                reto: 68,
                id: "R68-Av34km-uk",
                tipo: "texto",
                pregunta: "Яку висоту позначає це панно?",
                correctas: ["1,90 метра"]
            },
{
                reto: 69,
                id: "R69-Av34km-uk",
                tipo: "texto",
                pregunta: "Який рік зазначено на верхньому панно?",
                correctas: ["2100"]
            },
{
                reto: 70,
                id: "R70-Av34km-uk",
                tipo: "opcion",
                pregunta: "Що вінчає герб?",
                opciones: ["Корона","Кажан","Дракон"],
                correctas: ["Корона"],
                multiple: false
            },
{
                reto: 71,
                id: "R71-Av34km-uk",
                tipo: "texto",
                pregunta: "Скільки отворів від куль ви можете нарахувати?",
                correctas: ["?"]
            },
{
                reto: 72,
                id: "PZ-15",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-15"
            },
{
                reto: 73,
                id: "R73-Av34km-uk",
                tipo: "opcion",
                pregunta: "Якої форми фонтан?",
                opciones: ["Мушля","Риба","Людина"],
                correctas: ["Людина"],
                multiple: false
            },
{
                reto: 74,
                id: "R74-Av34km-uk",
                tipo: "texto",
                pregunta: "Якого року почалися роботи? Подивіться на фасад!",
                correctas: ["1400"]
            },
{
                reto: 75,
                id: "R75-Av34km-uk",
                tipo: "texto",
                pregunta: "Зможете сказати, якого року її реставрували востаннє? Напевно, ви вже побачили відповідь!",
                correctas: ["2012"]
            },
{
                reto: 76,
                id: "R76-Av34km-uk",
                tipo: "texto",
                pregunta: "Якого року провели ці роботи? Потрібна підказка? Подивіться на фасад будівлі.",
                correctas: ["1756"]
            },
{
                reto: 77,
                id: "PZ-14",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-14"
            },
{
                reto: 78,
                id: "PZ-10",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-10"
            },
{
                reto: 79,
                id: "R79-Av34km-uk",
                tipo: "opcion",
                pregunta: "Зможете сказати, як називається ця стара річка?",
                opciones: ["Turia","Júcar","Segura","Ebro"],
                correctas: ["Turia"],
                multiple: false
            },
{
                reto: 80,
                id: "PZ-11",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-11"
            },
{
                reto: 81,
                id: "PZ-12",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-12"
            },
{
                reto: 82,
                id: "R82-Av34km-uk",
                tipo: "opcion-multiple",
                pregunta: "Для чого могли слугувати ці бортики?",
                opciones: ["Зупиняти воду", "Утримувати колеса возів", "Збирати бруд із річки"],
                correctas: ["Утримувати колеса возів", "Збирати бруд із річки"],
                multiple: true
            },
{
                reto: 83,
                id: "R83-Av34km-uk",
                tipo: "opcion",
                pregunta: "На вершині веж майорить прапор Валенсії. Його кольори — червоний, жовтий і… який ще?",
                opciones: ["Фіолетовий", "Зелений", "Синій"],
                correctas: ["Синій"],
                multiple: null
            },
{
                reto: 84,
                id: "PZ-13",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-13"
            },
{
                reto: 85,
                id: "R85-Av34km-uk",
                tipo: "opcion",
                pregunta: "Чому присвячено музей?",
                opciones: ["Архітектура","Історія","Природничі науки"],
                correctas: ["Природничі науки"],
                multiple: false
            },
{
                reto: 86,
                id: "R86-Av34km-uk",
                tipo: "opcion",
                pregunta: "Яка фігура прикрашає фонтан?",
                opciones: ["Качка","Лелека","Риба"],
                correctas: ["Лелека"],
                multiple: false
            },
{
                reto: 87,
                id: "R87-Av34km-uk",
                tipo: "texto",
                pregunta: "На цьому фасаді є годинник. Котру годину він показує?",
                correctas: ["?"],
                multiple: false
            },
{
                reto: 88,
                id: "R88-Av34km-uk",
                tipo: "opcion",
                pregunta: "Що тримає в руці ця постать?",
                opciones: ["Арфа", "Щит", "Глечик", "Меч"],
                correctas: ["Щит"],
                multiple: false
            },
{
                reto: 89,
                id: "R89-Av34km-uk",
                tipo: "opcion",
                pregunta: "Що тримає в руці святий Лаврентій?",
                opciones: ["Голуб", "Ложка", "Решітка для смаження"],
                correctas: ["Решітка для смаження"],
                multiple: false
            },
{
                reto: 90,
                id: "PZ-05",
                tipo: "puzzle",
                src: "puzzle.html?id=PZ-05"
            }
        ]
    }
};
