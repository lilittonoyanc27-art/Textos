export interface Sentence {
  id: string;
  spanish: string;
  armenian: string;
  highlightedVerbs: { spanish: string; armenian: string; type: 'simple' | 'perfecto' }[];
  contextNotes: string;
}

export interface VerbItem {
  spanish: string;
  armenian: string;
  type: 'simple' | 'perfecto';
  infinitive: string;
}

export interface QuizQuestion {
  id: string;
  text: string; // Armenian text / prompt
  correctAnswer: string; // Spanish correct answer
  options: string[]; // 4 Spanish options
  explanation: string; // Brief explain in Armenian
}

export const paragraphSentences: Sentence[][] = [
  // Paragraph 1
  [
    {
      id: "s1-1",
      spanish: "El próximo mes, Lucía y Carlos viajarán a España.",
      armenian: "Հաջորդ ամիս Լուսիան և Կառլոսը կճանապարհորդեն Իսպանիա։",
      highlightedVerbs: [
        { spanish: "viajarán", armenian: "կճանապարհորդեն (Futuro Simple)", type: "simple" }
      ],
      contextNotes: "Verbo 'viajar' (ճանապարհորդել) en Futuro Simple (3ª persona plural: ellos/ellas)."
    },
    {
      id: "s1-2",
      spanish: "Primero irán a Madrid, donde visitarán museos, caminarán por el centro y probarán comida española.",
      armenian: "Սկզբում նրանք կգնան Մադրիդ, որտեղ կայցելեն թանգարաններ, կքայլեն կենտրոնում և կփորձեն իսպանական ուտելիք։",
      highlightedVerbs: [
        { spanish: "irán", armenian: "կգնան (Futuro Simple)", type: "simple" },
        { spanish: "visitarán", armenian: "կայցելեն (Futuro Simple)", type: "simple" },
        { spanish: "caminarán", armenian: "կքայլեն (Futuro Simple)", type: "simple" },
        { spanish: "probarán", armenian: "կփորձեն (Futuro Simple)", type: "simple" }
      ],
      contextNotes: "Verbos en Futuro Simple de la tercera persona del plural (ellos). 'Ir' es irregular ('irán')."
    },
    {
      id: "s1-3",
      spanish: "También comprarán recuerdos para sus familias y sacarán muchas fotos.",
      armenian: "Նրանք նաև հուշանվերներ կգնեն իրենց ընտանիքների համար և շատ նկարներ կանեն։",
      highlightedVerbs: [
        { spanish: "comprarán", armenian: "կգնեն / կգնեն (Futuro Simple)", type: "simple" },
        { spanish: "sacarán", armenian: "նկարներ կանեն (Futuro Simple)", type: "simple" }
      ],
      contextNotes: "Verbos regulares 'comprar' y 'sacar' en Futuro Simple."
    }
  ],
  // Paragraph 2
  [
    {
      id: "s2-1",
      spanish: "Antes del viaje, Lucía habrá preparado su maleta y Carlos habrá comprado los billetes de tren.",
      armenian: "Մինչ ճանապարհորդությունը Լուսիան արդեն պատրաստած կլինի իր ճամպրուկը, իսկ Կառլոսը արդեն գնած կլինի գնացքի տոմսերը։",
      highlightedVerbs: [
        { spanish: "habrá preparado", armenian: "արդեն պատրաստած կլինի (Futuro Perfecto)", type: "perfecto" },
        { spanish: "habrá comprado", armenian: "արդեն գնած կլինի (Futuro Perfecto)", type: "perfecto" }
      ],
      contextNotes: "Futuro Perfecto: 'habrá' (auxiliar haber en Futuro) + participio ('preparado' / 'comprado'). Indica una acción completada antes de otro momento futuro."
    },
    {
      id: "s2-2",
      spanish: "Para el viernes, los dos habrán revisado todos los documentos: los pasaportes, las reservas del hotel y los billetes de avión.",
      armenian: "Մինչև ուրբաթ նրանք երկուսն էլ արդեն ստուգած կլինեն բոլոր փաստաթղթերը՝ անձնագրերը, հյուրանոցի ամրագրումները և ինքնաթիռի տոմսերը։",
      highlightedVerbs: [
        { spanish: "habrán revisado", armenian: "արդեն ստուգած կլինեն (Futuro Perfecto)", type: "perfecto" }
      ],
      contextNotes: "'Habrán revisado' es 3ª persona del plural (ellos). Expresa una acción terminada antes de un plazo límite del futuro ('Para el viernes')."
    }
  ],
  // Paragraph 3
  [
    {
      id: "s3-1",
      spanish: "Cuando lleguen a Madrid, tomarán un taxi hasta el hotel.",
      armenian: "Երբ նրանք հասնեն Մադրիդ, տաքսի կվերցնեն դեպի հյուրանոց։",
      highlightedVerbs: [
        { spanish: "tomarán", armenian: "կվերցնեն / կտանեն (Futuro Simple)", type: "simple" }
      ],
      contextNotes: "En español, 'Cuando' + subjuntivo ('lleguen') expresa un momento futuro. El verbo principal es 'tomarán' (Futuro Simple)."
    },
    {
      id: "s3-2",
      spanish: "Después descansarán un poco y saldrán a conocer la ciudad.",
      armenian: "Հետո մի քիչ կհանգստանան և դուրս կգան քաղաքը ճանաչելու։",
      highlightedVerbs: [
        { spanish: "descansarán", armenian: "կհանգստանան (Futuro Simple)", type: "simple" },
        { spanish: "saldrán", armenian: "դուրս կգան (Futuro Simple)", type: "simple" }
      ],
      contextNotes: "'Saldrán' procede de 'salir', que es un verbo irregular en Futuro Simple (pierde la 'i' y añade 'd')."
    },
    {
      id: "s3-3",
      spanish: "Por la tarde visitarán la Plaza Mayor y cenarán en un restaurante típico.",
      armenian: "Կեսօրից հետո նրանք կայցելեն Պլասա Մայոր և կընթրեն ավանդական ռեստորանում։",
      highlightedVerbs: [
        { spanish: "visitarán", armenian: "կայցելեն (Futuro Simple)", type: "simple" },
        { spanish: "cenarán", armenian: "կընթրեն (Futuro Simple)", type: "simple" }
      ],
      contextNotes: "Verbos regulares conjugation: infinitivo + rán en ellos/ellas."
    }
  ],
  // Paragraph 4
  [
    {
      id: "s4-1",
      spanish: "Al día siguiente, viajarán a Valencia.",
      armenian: "Հաջորդ օրը նրանք կճանապարհորդեն Վալենսիա։",
      highlightedVerbs: [
        { spanish: "viajarán", armenian: "կճանապարհորդեն (Futuro Simple)", type: "simple" }
      ],
      contextNotes: "Compárese con la primera frase de la historia, mismo verbo y tiempo."
    },
    {
      id: "s4-2",
      spanish: "Para entonces, ya habrán aprendido algunas palabras útiles en español y habrán practicado frases para el hotel, el restaurante y la estación.",
      armenian: "Այդ ժամանակ նրանք արդեն սովորած կլինեն մի քանի օգտակար իսպաներեն բառեր և արդեն վարժված կլինեն հյուրանոցի, ռեստորանի և կայարանի համար անհրաժեշտ արտահայտությունները։",
      highlightedVerbs: [
        { spanish: "habrán aprendido", armenian: "արդեն սովորած կլինեն (Futuro Perfecto)", type: "perfecto" },
        { spanish: "habrán practicado", armenian: "արդեն վարժված կլինեն (Futuro Perfecto)", type: "perfecto" }
      ],
      contextNotes: "'Ya' sirve de marcador para enfatizar la finalización anticipada de la acción (Futuro Perfecto)."
    },
    {
      id: "s4-3",
      spanish: "En Valencia irán a la playa, nadarán en el mar y comerán paella.",
      armenian: "Վալենսիայում նրանք կգնան լողափ, կլողան ծովում և պաեյա կուտեն։",
      highlightedVerbs: [
        { spanish: "irán", armenian: "կգնան (Futuro Simple)", type: "simple" },
        { spanish: "nadarán", armenian: "կլողան (Futuro Simple)", type: "simple" },
        { spanish: "comerán", armenian: "կուտեն (Futuro Simple)", type: "simple" }
      ],
      contextNotes: "'comerán' es el futuro del verbo 'comer' (segunda conjugación -er)."
    }
  ],
  // Paragraph 5
  [
    {
      id: "s5-1",
      spanish: "Lucía piensa que este viaje será muy especial.",
      armenian: "Լուսիան կարծում է, որ այս ճանապարհորդությունը շատ հատուկ կլինի։",
      highlightedVerbs: [
        { spanish: "será", armenian: "կլինի (Futuro Simple)", type: "simple" }
      ],
      contextNotes: "El verbo 'ser' en futuro simple de la tercera persona singular (él/ella/usted)."
    },
    {
      id: "s5-2",
      spanish: "Carlos cree que, cuando vuelvan a casa, habrán conocido muchos lugares nuevos y habrán mejorado su español.",
      armenian: "Կառլոսը կարծում է, որ երբ նրանք տուն վերադառնան, արդեն ճանաչած կլինեն շատ նոր վայրեր և բարելաված կլինեն իրենց իսպաներենը։",
      highlightedVerbs: [
        { spanish: "habrán conocido", armenian: "արդեն ճանաչած կլինեն (Futuro Perfecto)", type: "perfecto" },
        { spanish: "habrán mejorado", armenian: "արդեն բարելաված կլինեն (Futuro Perfecto)", type: "perfecto" }
      ],
      contextNotes: "Expresa dos logros futuros completados ('habrán conocido' de conocer, y 'habrán mejorado' de mejorar) antes de volver a casa."
    }
  ]
];

export const futuroSimpleVerbs: VerbItem[] = [
  { spanish: "viajarán", armenian: "նրանք կճանապարհորդեն", type: "simple", infinitive: "viajar" },
  { spanish: "irán", armenian: "նրանք կգնան", type: "simple", infinitive: "ir" },
  { spanish: "visitarán", armenian: "նրանք կայցելեն", type: "simple", infinitive: "visitar" },
  { spanish: "caminarán", armenian: "նրանք կքայլեն", type: "simple", infinitive: "caminar" },
  { spanish: "probarán", armenian: "նրանք կփորձեն", type: "simple", infinitive: "probar" },
  { spanish: "comprarán", armenian: "նրանք կգնեն", type: "simple", infinitive: "comprar" },
  { spanish: "sacarán", armenian: "նրանք նկարներ կանեն", type: "simple", infinitive: "sacar" },
  { spanish: "tomarán", armenian: "նրանք կվերցնեն", type: "simple", infinitive: "tomar" },
  { spanish: "descansarán", armenian: "նրանք կհանգստանան", type: "simple", infinitive: "descansar" },
  { spanish: "saldrán", armenian: "նրանք դուրս կգան", type: "simple", infinitive: "salir" },
  { spanish: "cenarán", armenian: "նրանք կընթրեն", type: "simple", infinitive: "cenar" },
  { spanish: "será", armenian: "կլինի (այն)", type: "simple", infinitive: "ser" },
  { spanish: "volverán", armenian: "նրանք կվերադառնան", type: "simple", infinitive: "volver" }
];

export const futuroPerfectoVerbs: VerbItem[] = [
  { spanish: "habrá preparado", armenian: "նա արդեն պատրաստած կլինի", type: "perfecto", infinitive: "preparar" },
  { spanish: "habrá comprado", armenian: "նա արդեն գնած կլինի", type: "perfecto", infinitive: "comprar" },
  { spanish: "habrán revisado", armenian: "նրանք արդեն ստուգած կլինեն", type: "perfecto", infinitive: "revisar" },
  { spanish: "habrán aprendido", armenian: "նրանք արդեն սովորած կլինեն", type: "perfecto", infinitive: "aprender" },
  { spanish: "habrán practicado", armenian: "նրանք արդեն վարժված կլինեն", type: "perfecto", infinitive: "practicar" },
  { spanish: "habrán conocido", armenian: "նրանք արդեն ճանաչած կլինեն", type: "perfecto", infinitive: "conocer" },
  { spanish: "habrán mejorado", armenian: "նրանք արդեն բարելաված կլինեն", type: "perfecto", infinitive: "mejorar" }
];

// Game 1: Verb Conjugation Challenge
export const quizGame1: QuizQuestion[] = [
  {
    id: "g1-q1",
    text: "նրանք կճանապարհորդեն",
    correctAnswer: "viajarán",
    options: ["viajarán", "viajarían", "habrán viajado", "viajaron"],
    explanation: "'viajar' բայի Futuro Simple ժամանակաձևն է երրորդ դեմքի հոգնակի թվի (ellos/ellas) համար։"
  },
  {
    id: "g1-q2",
    text: "նրանք կգնան",
    correctAnswer: "irán",
    options: ["irán", "iban", "fueron", "irían"],
    explanation: "'ir' (գնալ) անկանոն բայի Futuro Simple ձևն է (նրանք)։"
  },
  {
    id: "g1-q3",
    text: "նա արդեն պատրաստած կլինի",
    correctAnswer: "habrá preparado",
    options: ["habrá preparado", "habrán preparado", "preparará", "habría preparado"],
    explanation: "Futuro Perfecto ձևն է երրորդ դեմքի եզակի թվի (él/ella): 'habrá' (օժանդակ բայ) + participio ('preparado')։"
  },
  {
    id: "g1-q4",
    text: "նրանք կայցելեն",
    correctAnswer: "visitarán",
    options: ["visitarán", "visitaron", "visitarían", "habrán visitado"],
    explanation: "'visitar' (այցելել) բայի Futuro Simple ձևն է (նրանք)։"
  },
  {
    id: "g1-q5",
    text: "նրանք արդեն ստուգած կլինեն",
    correctAnswer: "habrán revisado",
    options: ["habrán revisado", "habrá revisado", "revisarán", "habrían revisado"],
    explanation: "Futuro Perfecto ձևն է երրորդ դեմքի հոգնակի թվի (ellos) համար` 'habrán' + 'revisado'։"
  },
  {
    id: "g1-q6",
    text: "նրանք կքայլեն",
    correctAnswer: "caminarán",
    options: ["caminarán", "caminaban", "caminaron", "caminarían"],
    explanation: "'caminar' (քայլել) բայի Futuro Simple ձևն է (նրանք)։"
  },
  {
    id: "g1-q7",
    text: "նրանք կփորձեն",
    correctAnswer: "probarán",
    options: ["probarán", "probaron", "prueban", "probarían"],
    explanation: "'probar' (փորձել/ճաշակել) բայի Futuro Simple հոգնակի ձևն է։"
  },
  {
    id: "g1-q8",
    text: "նա արդեն գնած կլինի",
    correctAnswer: "habrá comprado",
    options: ["habrá comprado", "habrán comprado", "comprará", "habría comprado"],
    explanation: "'comprar' բայի Futuro Perfecto եզակի ձևն է՝ 'habrá comprado'։"
  },
  {
    id: "g1-q9",
    text: "նրանք դուրս կգան",
    correctAnswer: "saldrán",
    options: ["saldrán", "salían", "salieron", "saldrían"],
    explanation: "'salir' (դուրս գալ) անկանոն բայ է, որի արմատը փոխվում է s原始-ից saldr-ի ապառնիում։"
  },
  {
    id: "g1-q10",
    text: "նրանք արդեն սովորած կլինեն",
    correctAnswer: "habrán aprendido",
    options: ["habrán aprendido", "habrá aprendido", "aprenderán", "habrán aprendido"],
    explanation: "'aprender' (սովորել) բայի Futuro Perfecto հոգնակի ձևն է՝ 'habrán aprendido'։"
  }
];

// Game 2: Sentence Builder & Comprehension
export const quizGame2: QuizQuestion[] = [
  {
    id: "g2-q1",
    text: "Ինչպե՞ս կլինի իսպաներեն. «Հաջորդ ամիս Լուսիան և Կառլոսը կճանապարհորդեն Իսպանիա։»",
    correctAnswer: "El próximo mes, Lucía y Carlos viajarán a España.",
    options: [
      "El próximo mes, Lucía y Carlos viajarán a España.",
      "El mes pasado, Lucía y Carlos viajaron a España.",
      "El próximo mes, Lucía y Carlos habrán viajado a España.",
      "Este mes, Lucía y Carlos viajan a España."
    ],
    explanation: "Օգտագործվում է պարզ ապառնի ժամանակաձևը (viajarán) հաջորդ ամսվա պլանի համար։"
  },
  {
    id: "g2-q2",
    text: "Ի՞նչ է նշանակում 'Para el viernes, los dos habrán revisado todos los documentos'.",
    correctAnswer: "Մինչև ուրբաթ նրանք երկուսն էլ արդեն ստուգած կլինեն բոլոր փաստաթղթերը։",
    options: [
      "Մինչև ուրբաթ նրանք երկուսն էլ արդեն ստուգած կլինեն բոլոր փաստաթղթերը։",
      "Ուրբաթ օրը նրանք ստուգելու են բոլոր կարևոր փաստաթղթերը։",
      "Ուրբաթ օրը նրանք կսկսեն ստուգել փաստաթղթերը հյուրանոցում։",
      "Նրանք արդեն ստուգել են բոլոր փաստաթղթերը անցած ուրբաթ օրը։"
    ],
    explanation: "'Para el viernes' նշանակում է 'մինչև ուրբաթ', իսկ 'habrán revisado'՝ 'արդեն ստուգած կլինեն' (Futuro Perfecto)։"
  },
  {
    id: "g2-q3",
    text: "Լրացրեք բաց թողնված բառը. «Cuando lleguen a Madrid, ______ un taxi hasta el hotel.» (կվերցնեն տաքսի)",
    correctAnswer: "tomarán",
    options: ["tomarán", "tomaron", "habrán tomado", "tomarían"],
    explanation: "`tomarán` (կվերցնեն) բայը Futuro Simple է, որը համապատասխանում է տեքստին։"
  },
  {
    id: "g2-q4",
    text: "Ինչպե՞ս կլինի իսպաներեն. «Լուսիան կարծում է, որ այս ճանապարհորդությունը շատ հատուկ կլինի։»",
    correctAnswer: "Lucía piensa que este viaje será muy especial.",
    options: [
      "Lucía piensa que este viaje será muy especial.",
      "Lucía pensó que este viaje sería muy especial.",
      "Lucía cree que el tren habrá llegado muy tarde.",
      "Lucía se imagina que viajar a España es aburrido."
    ],
    explanation: "'será' (կլինի) բայը 'ser' բայի Futuro Simple ձևն է։"
  },
  {
    id: "g2-q5",
    text: "Լրացրեք նախադասությունը. «Al día siguiente, viajarán a...»",
    correctAnswer: "Valencia",
    options: ["Valencia", "Madrid", "Barcelona", "Sevilla"],
    explanation: "Համաձայն տեքստի՝ Մադրիդից հետո հաջորդ օրը նրանք կշարժվեն դեպի Վալենսիա (Valencia)։"
  },
  {
    id: "g2-q6",
    text: "Ի՞նչ են անելու հերոսները Վալենսիայում ըստ տեքստի։",
    correctAnswer: "Կգնան լողափ, կլողան ծովում և պաեյա կուտեն։",
    options: [
      "Կգնան լողափ, կլողան ծովում և պաեյա կուտեն։",
      "Կայցելեն թանգարաններ և կգնեն շատ նոր հուշանվերներ։",
      "Կմնան հյուրանոցում և կստուգեն տոմսերը։",
      "Կգնեն գնացքի տոմսեր և կվերադառնան տուն։"
    ],
    explanation: "Տեքստում ասվում է. 'En Valencia irán a la playa, nadarán en el mar y comerán paella'."
  },
  {
    id: "g2-q7",
    text: "Ի՞նչ կառույց է օգտագործվում `habrán conocido` արտահայտության մեջ։",
    correctAnswer: "Futuro Perfecto (արդեն ճանաչած կլինեն)",
    options: [
      "Futuro Perfecto (արդեն ճանաչած կլինեն)",
      "Futuro Simple (կճանապարհորդեն)",
      "Pretérito Perfecto (արդեն ճանաչել են)",
      "Condicional Simple (կճանաչեին)"
    ],
    explanation: "`habrán conocido`-ն Futuro Perfecto է (Haber-ի ապառնի + հարակատար դերբայ/participio)։"
  }
];
