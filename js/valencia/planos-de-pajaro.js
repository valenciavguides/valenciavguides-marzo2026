// planos-de-pajaro.js — los planos de pájaro del mapa del padre: dibujos del usuario de un sitio visto desde arriba (una
// zona de la ciudad con muchos monumentos juntos, un pueblo de fuera, un trozo de la costa) que de lejos se ven enteros en
// su sitio, encajados con las calles, y al acercarse se desvanecen y dejan sitio a los dibujos de lo que hay dentro (decisión
// del usuario). Los pone js/dibujos-del-mapa.js, con las piezas de js/estilos-mapa.js. Cada uno:
//   id         el nombre de su copia ligera, imagenes/planos/valencia/<id>.png, que hace tools/build-planos.js con su receta
//              (tools/planos-de-pajaro/);
//   original   su dibujo, en imagenes-origen/emojis-monumentos/: el de un plano lleva «-vista-pajaro» en el nombre;
//   esquinas   las cuatro de su copia en el mapa, [lng, lat]: arriba a la izquierda, arriba a la derecha, abajo a la derecha
//              y abajo a la izquierda. Salen de encajarlo con las calles, así que la copia no tiene por qué ir con el norte
//              arriba: el mapa la gira y la estira hasta sus esquinas;
//   deformado  su copia sale del original deformado para caer en sus puntos (tools/planos-de-pajaro/<id>-puntos.json), con
//              el norte arriba: el plano que no cuadra con las calles solo con girarlo y estirarlo.

export const PLANOS_DE_PAJARO = [
    { id: 'artes-ciencias', original: 'artes-ciencias-vista-pajaro.png', esquinas: [[-0.35677, 39.4608863], [-0.3429195, 39.4540581], [-0.3463273, 39.449913], [-0.3601778, 39.4567412]] },
    { id: 'ayuntamiento', original: 'plaza-ayuntamiento-ayuntamiento-correos-edificio-la-equitativa-vista-pajaro.png', esquinas: [[-0.3746086, 39.472136], [-0.3743328, 39.4690443], [-0.3783261, 39.4688308], [-0.378602, 39.4719225]] },
    { id: 'biblioteca', original: 'biblioteca-hostpital-museo-seda-muvim-vista-pajaro.png', esquinas: [[-0.3819252, 39.4721136], [-0.379333, 39.4706821], [-0.381182, 39.4686753], [-0.3837742, 39.4701067]] },
    { id: 'camino-devesa', original: 'camino-devesa-vista-pajaro.png', esquinas: [[-0.3336272, 39.3908541], [-0.3184443, 39.3908541], [-0.3184443, 39.3723536], [-0.3336272, 39.3723536]], deformado: true },
    { id: 'castillo-sagunto', original: '2-castillo-sagunto-vista-pajaro.png', esquinas: [[-0.2844365, 39.6805986], [-0.2741168, 39.6805744], [-0.2741481, 39.6726086], [-0.2844678, 39.6726327]] },
    { id: 'catedral', original: 'catedral-vista-pajaro.png', esquinas: [[-0.3740091, 39.476843], [-0.3742429, 39.4737366], [-0.375963, 39.4738142], [-0.3757292, 39.4769206]] },
    { id: 'gola-pujol', original: 'gola-pujol-vista-pajaro.png', esquinas: [[-0.3207534, 39.3543562], [-0.3063335, 39.3543562], [-0.3063335, 39.3391736], [-0.3207534, 39.3391736]], deformado: true },
    { id: 'jardin-botanico', original: 'jardin-botanico-vista-pajaro.png', esquinas: [[-0.387369, 39.4748444], [-0.3882991, 39.4785484], [-0.3854769, 39.478973], [-0.3845468, 39.475269]] },
    { id: 'mercado', original: 'mercado-central-lonja-iglesia-santos-juanes-plaza-collado-vista-pajaro.png', esquinas: [[-0.3773858, 39.4748067], [-0.3774352, 39.4728728], [-0.3799332, 39.472911], [-0.3798838, 39.4748449]] },
    { id: 'morella', original: 'morella-vista-pajaro.png', esquinas: [[-0.1071726, 40.6228669], [-0.0960909, 40.6228946], [-0.0960636, 40.6165675], [-0.1071454, 40.6165399]] },
    { id: 'parque-cabecera', original: '2-parque-cabecera-vista-pajaro.png', esquinas: [[-0.4050154, 39.4828134], [-0.4026896, 39.4733301], [-0.4149396, 39.4715297], [-0.4172653, 39.4810129]] },
    { id: 'parque-central', original: '2-parque-central-vista-pajaro.png', esquinas: [[-0.374944, 39.4589073], [-0.3764027, 39.4547784], [-0.3812021, 39.4560241], [-0.3797434, 39.4601529]] },
    { id: 'peniscola', original: '2-peñiscola-vista-pajaro.png', esquinas: [[0.4012697, 40.3613312], [0.4102168, 40.3613312], [0.4102168, 40.3547736], [0.4012697, 40.3547736]], deformado: true },
    { id: 'playa-pinedo', original: 'playa-pinedo-vista-pajaro.png', esquinas: [[-0.3280512, 39.4236563], [-0.3326947, 39.4155937], [-0.3398741, 39.4180756], [-0.3352305, 39.4261383]] },
    { id: 'plaza-redonda', original: '2-plaza-redonda-plaza-lope-vega-plaza milagro-mocadoret-vista-pajaro.jpg', esquinas: [[-0.375516, 39.4744543], [-0.3758211, 39.4731391], [-0.37752, 39.4733753], [-0.3772149, 39.4746905]] },
    { id: 'plaza-toros', original: 'plaza-toros-y-tren-vista-pajaro.png', esquinas: [[-0.3757563, 39.4656056], [-0.3781186, 39.4659797], [-0.3776353, 39.4678087], [-0.375273, 39.4674346]] },
    { id: 'port-sa-playa', original: 'port-sa-playa-vista-pajaro.png', esquinas: [[-0.3162798, 39.5134729], [-0.318063, 39.5060786], [-0.3252303, 39.5071134], [-0.3234471, 39.5145078]] },
    { id: 'puerto', original: '2-puerto-vista-pajaro.png', esquinas: [[-0.3532498, 39.472534], [-0.2789179, 39.472534], [-0.2789179, 39.4135894], [-0.3532498, 39.4135894]], deformado: true },
    { id: 'viveros', original: 'viveros-vista-pajaro.png', esquinas: [[-0.3644358, 39.4830287], [-0.3678887, 39.4768813], [-0.3712929, 39.4780271], [-0.3678399, 39.4841745]] },
];

// Los nombres de las poblaciones de los planos (decisión del usuario: «asegura que los nombres de los pueblos/ciudades
// aparecen por encima de estas imagenes también»): el de cada pueblo y cada sitio de la costa, sobre su plano, y el de
// València, sobre los del centro. Los pinta, encima de todo, capaNombresDeLosPlanos (js/estilos-mapa.js): desde el zoom
// en que se acaban los de las poblaciones del mapa (el 14) mientras se ven los planos (hasta el 18); el de València, hasta
// el 16 (`hasta`), porque más cerca, en el centro de la ciudad, mandan los nombres de calle. Cada uno, como lo escribe el
// IGN, en su punto (`punto`, [lng, lat]): el de las teselas que pintan los nombres de las poblaciones hasta el 14, para
// que el nombre no salte al pasar de una capa a la otra, y en los de la costa, que esas no escriben, el punto del IGN con
// su nombre que cae sobre su plano. Sobre el de la Gola del Pujol no cae ninguna población, y no lleva.
export const NOMBRES_DE_LOS_PLANOS = [
    { nombre: 'València', punto: [-0.3774, 39.46991], hasta: 16 },
    { nombre: 'Sagunt', punto: [-0.27854, 39.68004] },
    { nombre: 'Peníscola', punto: [0.40647, 40.35842] },
    { nombre: 'Morella', punto: [-0.09909, 40.61939] },
    { nombre: 'Urbanització Port Saplaya', punto: [-0.3216, 39.51126] },
    { nombre: 'Pinedo', punto: [-0.33641, 39.42148] },
    { nombre: 'El Saler', punto: [-0.33285, 39.38289] },
];
