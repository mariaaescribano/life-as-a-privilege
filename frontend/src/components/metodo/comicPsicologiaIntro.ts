import type { Vineta } from "./ComicViewer";

// ─────────────────────────────────────────────────────────────────────────
// Cómic de intro de PSICOLOGÍA (se muestra la 1ª vez que se entra al recorrido).
// Imágenes en public/viñetas/psicologia/sufrimiento (sufrimiento1.png … sufrimiento8.png).
// ─────────────────────────────────────────────────────────────────────────

const P = "/viñetas/psicologia/sufrimiento";

export const INTRO_PSICOLOGIA: Vineta[] = [
  {
    src: `${P}/sufrimiento1.webp`,
    paragraphs: [
      "Mucho antes de nacer, ya existía una historia.",
      "Las heridas, las experiencias, el amor, los miedos y la forma en que tus padres se relacionaban consigo mismos y entre ellos empezaban a influir sobre ti.",
    ],
  },
  {
    src: `${P}/sufrimiento2.webp`,
    paragraphs: [
      "Tu historia comenzó a desarrollarse incluso antes de tu nacimiento. Durante el embarazo, el organismo, los pensamientos y las circunstancias de tu madre ya empezaban a influir en tu desarrollo. Después, las experiencias familiares, los vínculos y el entorno en el que creciste siguieron dejando una huella en ti.",
      "Tus padres también tenían una historia propia. Te ofrecieron los recursos, el cuidado y el amor que pudieron, condicionados por sus propias experiencias y circunstancias.",
    ],
  },
  {
    src: `${P}/sufrimiento3.webp`,
    paragraphs: [
      "El cerebro infantil se desarrolla en relación con su entorno.",
      "Desde los primeros momentos de vida, el cerebro va organizándose a través de la interacción con quienes nos cuidan y con el mundo que nos rodea.",
      "Por eso, muchas de las respuestas emocionales y formas de relacionarnos comienzan a desarrollarse antes de que podamos comprender o recordar con palabras lo que vivimos.",
    ],
  },
  {
    src: `${P}/sufrimiento4.webp`,
    paragraphs: [
      "Durante la infancia, necesitamos el vínculo con quienes nos cuidan.",
      "Los niños dependen de sus cuidadores para sentirse protegidos y desarrollar una sensación de seguridad.",
      "En determinadas circunstancias, cuando perciben angustia, enfado o rechazo en sus figuras de referencia, pueden llegar a interpretar que ellos mismos son los culpables de lo que sucede.",
      "A veces, esa interpretación puede convertirse en una creencia dolorosa: «Ellos tienen razón, debe de haber hay algo muy malo en mí para que me traten así».",
    ],
  },
  {
    src: `${P}/sufrimiento5.webp`,
    paragraphs: [
      "Puede aparecer un conflicto muy difícil de resolver...",
      "El sistema de apego parece decir: «Acércate, ahí está quien te protege».",
      "Mientras tanto, la respuesta defensiva puede decir: «Aléjate, ahí también está quien te hace daño».",
      "Cuando la persona de quien dependes para sentirte protegido es también una fuente de miedo o sufrimiento, pueden aparecer respuestas contradictorias y una profunda confusión.",
      "Algunos niños terminan interiorizando una conclusión dolorosa: «El problema soy yo».",
    ],
  },
  {
    src: `${P}/sufrimiento6.webp`,
    paragraphs: [
      "Aunque crezcas, algunas de esas experiencias pueden seguir influyendo en ti.",
      "Las formas de interpretar el mundo, relacionarte y protegerte que desarrollaste durante la infancia pueden mantenerse en la vida adulta.",
      "Allá donde vayas, puedes seguir sintiendo que no eres suficiente, que tienes que demostrar tu valor o que no mereces recibir amor.",
    ],
  },
  {
    src: `${P}/sufrimiento7.webp`,
    paragraphs: [
      "Así pueden mantenerse algunas heridas y patrones.",
      "Podemos seguir culpándonos, sintiéndonos insuficientes o repitiendo respuestas que en algún momento nos ayudaron a adaptarnos a nuestro entorno.",
      "«Si quienes debían quererme no pudieron hacerlo, quizá significa que no soy merecedor de amor. Entonces, ¿quién podría quererme?»",
    ],
  },
  {
    src: `${P}/sufrimiento8.webp`,
    paragraphs: [
      "Pero que hayas aprendido a verte de esa manera no significa que sea cierta.",
      "Hoy puedes empezar a construir otra relación contigo mismo.",
      "Tus padres, tus abuelos y las generaciones anteriores también tuvieron sus propias experiencias, dificultades y formas de relacionarse con el mundo.",
      "Comprender cómo su historia pudo influir en la tuya no significa justificar el daño ni restarle importancia a lo que viviste.",
      "Significa reconocer que aquello que ocurrió no determina tu valor ni tiene por qué definir tu futuro.",
      "Puedes empezar a cuestionar las creencias que aprendiste, comprender tus necesidades y desarrollar una forma más amable de mirarte y tratarte.",
    ],
  },
];
