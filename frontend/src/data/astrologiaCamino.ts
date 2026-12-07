/**
 * «El camino de tu lectura» (página de Astrología, tras los dos botones de la lectura): cada foto lleva SU frase.
 * La primera es la que se ve grande al entrar; el resto, en pequeño, y al pulsar una pasa a ser la grande.
 * Fotos en `/public/img/astrologia/camino/`. Frases provisionales (en inglés, traducción provisional): María las ajusta.
 */
export type PasoCamino = {
  foto: string;
  frase: { es: string; en: string };
};

const F = (n: string) => `/img/astrologia/camino/${n}.webp`;

export const CAMINO_LECTURA: PasoCamino[] = [
  { foto: F("camino"), frase: { es: "Un camino con pasos, para recorrerlo a tu ritmo.", en: "A path made of steps, to walk at your own pace." } },
  { foto: F("universo"), frase: { es: "Empezamos por el principio: el Universo.", en: "We begin at the beginning: the Universe." } },
  { foto: F("carta-natal"), frase: { es: "Hasta llegar al instante en que naciste.", en: "Until we reach the moment you were born." } },
  { foto: F("historia"), frase: { es: "Viajamos por la historia de la Astrología, desde Mesopotamia hasta hoy.", en: "We travel through the history of Astrology, from Mesopotamia to today." } },
  { foto: F("signos"), frase: { es: "Conoces los doce Signos y las características de cada uno.", en: "You meet the twelve Signs and the characteristics of each one." } },
  { foto: F("libra"), frase: { es: "Cada Signo tiene su propia forma de querer y de temer.", en: "Each Sign has its own way of wanting and of fearing." } },
  { foto: F("capricornio"), frase: { es: "Y su propio modo de ponerse en marcha.", en: "And its own way of setting out." } },
  { foto: F("planetas-1"), frase: { es: "Los Planetas son verbos: lo que haces con lo que vives.", en: "The Planets are verbs: what you do with what you live." } },
  { foto: F("planetas-2"), frase: { es: "Cada uno aporta un don y también un conflicto.", en: "Each one brings a gift and also a conflict." } },
  { foto: F("casas-explicacion"), frase: { es: "Las Casas nos cuentan en qué áreas de tu vida se mueve todo lo anterior.", en: "The Houses tell us in which areas of your life everything above moves." } },
  { foto: F("carta"), frase: { es: "Y por fin, tu Carta Astral, con todo lo aprendido.", en: "And at last, your Birth Chart, with everything you have learnt." } },
  { foto: F("casas"), frase: { es: "Después, tus doce Casas, una a una: cada una, un área de tu vida.", en: "Then your twelve Houses, one by one: each one, an area of your life." } },
  { foto: F("casa-1"), frase: { es: "Casa I: tu nacimiento, cómo llegaste al mundo.", en: "House I: your birth, how you arrived in the world." } },
  { foto: F("casa-2"), frase: { es: "Casa II: tus recursos, lo que recibiste y lo que valoras.", en: "House II: your resources, what you received and what you value." } },
  { foto: F("casa-3"), frase: { es: "Casa III: tu mente, cómo piensas y cómo te comunicas.", en: "House III: your mind, how you think and how you communicate." } },
  { foto: F("casa-4"), frase: { es: "Casa IV: tu hogar, de dónde vienes.", en: "House IV: your home, where you come from." } },
  { foto: F("casa-5"), frase: { es: "Casa V: tu creatividad, lo que te hace disfrutar.", en: "House V: your creativity, what makes you enjoy yourself." } },
  { foto: F("casa-6"), frase: { es: "Casa VI: tu día a día, tus rutinas y tu cuerpo.", en: "House VI: your daily life, your routines and your body." } },
  { foto: F("casa-7"), frase: { es: "Casa VII: tus vínculos, cómo te relacionas con los demás.", en: "House VII: your bonds, how you relate to others." } },
  { foto: F("casa-8"), frase: { es: "Casa VIII: tus profundidades, lo que casi nunca cuentas.", en: "House VIII: your depths, what you almost never tell." } },
  { foto: F("casa-9"), frase: { es: "Casa IX: tu sentido, lo que buscas y en lo que crees.", en: "House IX: your meaning, what you seek and what you believe in." } },
  { foto: F("casa-10"), frase: { es: "Casa X: tu vocación, lo que quieres construir.", en: "House X: your vocation, what you want to build." } },
  { foto: F("casa-11"), frase: { es: "Casa XI: tus amistades, tu lugar en el grupo.", en: "House XI: your friendships, your place in the group." } },
  { foto: F("casa-12"), frase: { es: "Casa XII: tu transgeneracional, lo que viene de antes que tú.", en: "House XII: your transgenerational, what comes from before you." } },
  { foto: F("pdf"), frase: { es: "Al final, toda tu carta en PDF, tuya para siempre.", en: "At the end, your whole chart as a PDF, yours for ever." } },
];
