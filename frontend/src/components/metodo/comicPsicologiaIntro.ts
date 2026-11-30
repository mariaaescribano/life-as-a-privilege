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
      "Las heridas, las historias, el amor, el rencor, los miedos y la forma en que tus padres se trataban a sí mismos y entre ellos, ya empezaban a influir en tu percepción de la realidad.",
    ],
  },
  {
    src: `${P}/sufrimiento2.webp`,
    paragraphs: [
      "Tu historia comenzó a construirse desde el embarazo de tu madre, desde su propia historia y la historia de tu padre. Ellos te dieron el amor que fueron capaces y el dolor que nunca aprendieron a sanar.",
    ],
  },
  {
    src: `${P}/sufrimiento3.webp`,
    paragraphs: [
      "El cerebro de los niños siempre se desarrolla adaptándose a quienes le cuidan. Por eso, muchas de las conexiones que hoy dirigen tu forma de sentir, pensar y relacionarte nacieron cuando aún no podías comprender ni recordar con palabras lo que vivías.",
    ],
  },
  {
    src: `${P}/sufrimiento4.webp`,
    paragraphs: [
      "Como mecanismo de vinculación, los niños necesitan conservar el amor de sus cuidadores.",
      "Los hijos suelen desear que sus padres sean felices, por eso, cuando ven a sus padres angustiados, enfadados o tristes se culpan a sí mismos, pensando que es su culpa que sus padres le traten injustamente. Aquí se instala la creencia, no es que no me quieran, es que yo no merezco amor.",
    ],
  },
  {
    src: `${P}/sufrimiento5.webp`,
    paragraphs: [
      "Apareció un conflicto muy difícil...",
      "El sistema de apego decía: «Acércate, ahí está quien te protege.»",
      "El sistema de defensa respondía: «Aléjate, ahí también está quien te hace daño.»",
      "Para resolver esa contradicción, muchos niños llegan a una conclusión devastadora: «El problema soy yo.»",
    ],
  },
  {
    src: `${P}/sufrimiento6.webp`,
    paragraphs: [
      "Aunque uno crezca, puede arrastrar las heridas de la infancia.",
      "Allá a dónde vaya puede seguir pensando que no es suficiente.",
    ],
  },
  {
    src: `${P}/sufrimiento7.webp`,
    paragraphs: [
      "Así viven muchas personas: creyendo que son insuficientes, culpándose y repitiendo adaptaciones que un día les ayudaron a sobrevivir, pero que hoy las mantienen atrapadas.",
      "«Si quienes debían quererme no pudieron hacerlo, significa que no soy merecedor de amor. ¿Quién podría quererme?»",
    ],
  },
  {
    src: `${P}/sufrimiento8.webp`,
    paragraphs: [
      "Pero hoy puedes empezar otro camino.",
      "Tus padres, tus abuelos y tus ancestros también se sintieron no queridos en su propia historia. Por eso, te dieron lo que te pudieron dar.",
      "Comprender no significa justificar; significa dejar de seguir cargando con un peso que nunca fue culpa tuya.",
      "Aprende a mirarte y a tratarte con el amor que siempre necesitaste.",
    ],
  },
];
