import React, { useEffect, useState } from "react";
import { useT } from "../../i18n";
import { useComic } from "../../i18n/comics";
import {
  Box,
  Flex,
  Modal,
  ModalBody,
  ModalContent,
  ModalOverlay,
  Text,
} from "@chakra-ui/react";
import { keyframes } from "@emotion/react";
import { astrologiaBg, astrologiaTxt } from "../../GlobalVariables";
import { ComicViewer } from "./ComicViewer";
import type { Vineta } from "./ComicViewer";
import { usePrecargarImagenes } from "../../hooks/usePrecargarImagenes";
import { comicLoaderPorColor } from "./comicLoaders";
import { FUENTE_GLIFOS } from "./glifosAstro";
import { GlifoSigno } from "./Glifo";
import { SIGNOS_ORDEN } from "./signosIconos";

const SPACE_IMG = "/img/fondos/astrologia-marmol.webp";

const fadeInScale = keyframes`
  from { opacity: 0; transform: scale(0.95); }
  to   { opacity: 1; transform: scale(1); }
`;

// ────────────────────────────────────────────────────────────────────────────
// DATOS DE LOS 3 SUB-CÓMICS — solo cambian las viñetas (foto + texto).
// El frontend del cómic es el mismo (ComicViewer) que usa el del inicio.
// ────────────────────────────────────────────────────────────────────────────

export const VINETAS_PLANETAS: Vineta[] = [
  {
    src: "/viñetas/astrologia/planetas/sol.webp",
    paragraphs: [
      "El Sol es la energía que nuestra alma necesita manifestar en su más alta frecuencia.",
      "No es lo que somos, es a lo que llegamos cuando nos hemos realizado.",
    ],
  },
  {
    src: "/viñetas/astrologia/planetas/luna.webp",
    paragraphs: [
      "La Luna fue lo que nos cobijó los primeros años de Vida.",
      "Nuestra más sensible vulnerabilidad, nuestra seguridad, nuestro punto de inicio y dónde descansamos.",
    ],
  },
  {
    src: "/viñetas/astrologia/planetas/mercurio.webp",
    paragraphs: [
      "Mercurio es nuestro tipo de mentalidad.",
      "Dónde tenemos curiosidad, dónde permanecemos abiertos al cambio y preparados para descubrir cosas nuevas.",
    ],
  },
  {
    src: "/viñetas/astrologia/planetas/venus.webp",
    paragraphs: [
      "Venus es la energía que nos abre el corazón.",
      "Cómo disfrutamos de la Vida, dónde y cómo deseamos ser amados.",
    ],
  },
  {
    src: "/viñetas/astrologia/planetas/marte.webp",
    paragraphs: [
      "Marte es la energía que canaliza el deseo hacia la acción.",
      "Cómo y por qué entramos en acción, nuestra ambición y agresividad.",
    ],
  },
  {
    src: "/viñetas/astrologia/planetas/jupiter.webp",
    paragraphs: [
      "Júpiter es la expansión, la abundancia, las bendiciones que recibimos, los estudios y la alta consciencia.",
      "Nuestro estilo de crecimiento, nuestro deseo de trascender los límites y dónde buscamos el sentido de nuestra Vida.",
    ],
  },
  {
    src: "/viñetas/astrologia/planetas/saturno.webp",
    paragraphs: [
      "Saturno es la estructura y el autosostenimiento. Nos obliga a hacernos cargo de nosotros.",
      "Su crecimiento nos hace sentir inseguros, inadecuados y pequeños, pero si le integramos nos convertiremos en Maestros de esa energía.",
    ],
  },
  {
    src: "/viñetas/astrologia/planetas/urano.webp",
    paragraphs: [
      "Urano es la creación sin límites, la originalidad y lo impredecible.",
      "Dónde queremos más sin valorar lo que ya hay, el futurismo, lo inesperado y la libertad.",
    ],
  },
  {
    src: "/viñetas/astrologia/planetas/neptuno.webp",
    paragraphs: [
      "Neptuno es la confusión, el anhelo del Amor real y lo intangible.",
      "Dónde buscamos la fusión con Dios, cómo engañamos a otros y a nosotros. Puede no importarnos la realidad racional.",
    ],
  },
  {
    src: "/viñetas/astrologia/planetas/pluton.webp",
    paragraphs: [
      "Plutón es la bomba nuclear que nos destruye cíclicamente.",
      "No le vemos venir. Es nuestro miedo más profundo. Es la destrucción total que nos invita a una dolorosa pero necesaria transformación y reconstrucción.",
    ],
  },
  {
    src: "/viñetas/astrologia/planetas/nodoSur.webp",
    paragraphs: [
      "El Nodo Sur es lo que debemos dejar atrás en nuestra Vida porque ya no tiene más para nosotros.",
      "Pero es lo que nos resulta fácil y cómodo, dónde queremos permanecer por miedo a lo desconocido y a la incomodidad.",
    ],
  },
  {
    src: "/viñetas/astrologia/planetas/nodoNorte.webp",
    paragraphs: [
      "El Nodo Norte es lo que debemos integrar para convertirnos en quién hemos nacido para ser.",
      "Nos resulta incómodo porque es lo contrario a lo que estamos acostumbrados.",
    ],
  },
  {
    src: "/viñetas/astrologia/planetas/quiron.webp",
    paragraphs: [
      "Quirón es la herida más profunda del alma; la herida de la separación.",
      "Se abre antes de los 3 años. No se cura del todo. Se aprende a vivir y a aceptar el dolor, y al hacerlo, también aceptamos nuestro mayor don.",
    ],
  },
  {
    src: "/viñetas/astrologia/planetas/lilith.webp",
    paragraphs: [
      "Lilith es nuestro deseo más profundo, el que juzgamos inconfesable — porque nos enseñaron que no teníamos derecho a él.",
      "Tememos que se sepa, no lograrlo, o lograrlo y perderlo.",
      "Hay que aceptar nuestro deseo: cuanto más lo neguemos, más crecerá la frustración.",
      "Reconocerlo aunque no lleguemos a cumplirlo, nos acerca a nuestra esencia.",
    ],
  },
];

export const VINETAS_SIGNOS: Vineta[] = [
  {
    src: "/viñetas/astrologia/signos/aries.webp",
    paragraphs: [
      "ARIES",
      "Acaba de nacer. No conoce las reglas.",
      "Actúa sin ser consciente de que sus actos tienen consecuencias. Cuando rompe la barrera, pierde interés en lo que hay detrás y busca la siguiente.",
      "Necesita novedad constante, por eso le cuesta acabar lo que empieza. Prefiere pelear antes que aceptar su derrota.",
    ],
  },
  {
    src: "/viñetas/astrologia/signos/tauro.webp",
    paragraphs: [
      "TAURO",
      "Materializa la energía. Conectado con la naturaleza.",
      "Vive en los sentidos. Disfruta despacio y trabaja constante. Termina lo que empieza.",
      "Necesita anclarse en algo sólido y estable. Confunde seguridad con apego a patrones tóxicos.",
    ],
  },
  {
    src: "/viñetas/astrologia/signos/geminis.webp",
    paragraphs: [
      "GÉMINIS",
      "La inteligencia en alta frecuencia. El ruido si no se pone consciencia.",
      "Le cuesta el mundo emocional, por eso se queda en lo mental. Piensa antes de sentir.",
      "No tolera el aburrimiento ni lo ya sabido. Cambia constantemente porque desea novedad.",
      "Debe aprender a profundizar y a bajar a su corazón.",
    ],
  },
  {
    src: "/viñetas/astrologia/signos/cancer.webp",
    paragraphs: [
      "CÁNCER",
      "Necesita sentir para saber quién es. Necesita pertenecer.",
      "Su identidad viene de sus raíces. Hace familia a aquellos que ama.",
      "Es vulnerable por dentro. Por eso construye un escudo por fuera. Le cuesta soltar el pasado, incluso cuando duele.",
    ],
  },
  {
    src: "/viñetas/astrologia/signos/leo.webp",
    paragraphs: [
      "LEO",
      "Brillante, carismático, encantador. Atrae atención y además la necesita.",
      "Busca la validación de otros, pero debe aprender a validarse a sí mismo.",
      "Domina de forma natural. Puede cazar para demostrar su supremacía. Le calma más el halago que la razón.",
    ],
  },
  {
    src: "/viñetas/astrologia/signos/virgo.webp",
    paragraphs: [
      "VIRGO",
      "Analiza, ordena, cuida, sirve.",
      "Vive sin querer ver su propio caos. Somatiza lo que niega.",
      "Es el crítico y juzgador más duro consigo mismo y con los demás.",
      "Debe poner sus dones al servicio de algo mayor.",
    ],
  },
  {
    src: "/viñetas/astrologia/signos/libra.webp",
    paragraphs: [
      "LIBRA",
      "La diplomacia. Necesita al otro para descubrirse a sí mismo.",
      "Quiere encajar y ser aceptado en la sociedad. Indeciso. Quiere que otros decidan por él.",
      "No le gustan las peleas. Recopila datos de todos para evitar desencuentros.",
    ],
  },
  {
    src: "/viñetas/astrologia/signos/escorpio.webp",
    paragraphs: [
      "ESCORPIO",
      "Intensidad, profundidad, transformación. Todo o nada.",
      "Paseos por los infiernos para descubrirse a sí mismo y a su sombra.",
      "Desea fundirse con el otro. La separación después de la fusión le duele mucho, pero debe de aprender a que sin uno no existe el otro.",
    ],
  },
  {
    src: "/viñetas/astrologia/signos/sagitario.webp",
    paragraphs: [
      "SAGITARIO",
      "El filósofo. Busca el sentido de la Vida. Encuentra el para qué de sus experiencias.",
      "Nómada por naturaleza. La libertad no se negocia.",
      "El maestro. El que va más allá.",
    ],
  },
  {
    src: "/viñetas/astrologia/signos/capricornio.webp",
    paragraphs: [
      "CAPRICORNIO",
      "La responsabilidad. Desea que lo que construye repercuta positivamente en las siguientes generaciones.",
      "Espera. Renuncia. Aguanta. Pone el deber antes que el deseo. Planificador meticuloso.",
      "Por dentro es frágil. No lo va a contar ni quiere que se note.",
      "Solo descansa cuando todo lo que supuestamente era su obligación está cumplido.",
    ],
  },
  {
    src: "/viñetas/astrologia/signos/acuario.webp",
    paragraphs: [
      "ACUARIO",
      "Ama a la humanidad, odia a los humanos.",
      "Desea pertenecer, pero no quiere perder su individualidad. Original. Innovador.",
      "Analiza a todos antes de fiarse. No le gustan los vínculos ni compromisos emocionales.",
    ],
  },
  {
    src: "/viñetas/astrologia/signos/piscis.webp",
    paragraphs: [
      "PISCIS",
      "Debe diferenciar si lo que siente es suyo o si lo ha absorbido sin querer.",
      "Carga la basura psíquica de otros, debe aprender a liberarse. Ese dolor no es suyo.",
      "Necesita periodos de soledad. Sensible, dulce. Su gran corazón es rosa.",
    ],
  },
];

export const VINETAS_CASAS: Vineta[] = [
  {
    src: "/viñetas/astrologia/casas/casa1.webp",
    paragraphs: [
      "CASA I",
      "El instante del nacimiento.",
      "Cómo nos recibieron y, por tanto, cómo esperamos que nos reciban.",
      "Nuestra forma de presentarnos ante el mundo, de percibirnos a nosotros mismos, de cómo nos perciben los demás y de entender nuestra propia identidad.",
      "Representa la manera en que nos abrimos caminos en la vida. También se relaciona con nuestra apariencia física y nuestra salud natal.",
      "Siempre que iniciamos algo nuevo, volvemos a esta casa.",
    ],
  },
  {
    src: "/viñetas/astrologia/casas/casa2.webp",
    paragraphs: [
      "CASA II",
      "El contacto y el valor que le damos al mundo tangible.",
      "Esta relación se establece durante los primeros años de vida, cuando descubrimos nuestro cuerpo y comenzamos a relacionarnos con la materia.",
      "Habla de nuestra propia valía, del valor que sentimos que podemos aportar al mundo y de nuestra relación con los recursos y el dinero.",
      "También revela las capacidades que queremos desarrollar.",
    ],
  },
  {
    src: "/viñetas/astrologia/casas/casa3.webp",
    paragraphs: [
      "CASA III",
      "La estructura del pensamiento, la comunicación y la infancia.",
      "Habla de cómo creamos nuestra realidad a través de nuestras propias palabras y pensamientos, así como de las influencias que recibimos y que intervienen en nuestra forma de pensar.",
      "Revela cómo fueron nuestra infancia y nuestros años escolares, además del trato y la influencia que recibimos de las personas de nuestro entorno más próximo, como profesores, compañeros, hermanos y vecinos.",
    ],
  },
  {
    src: "/viñetas/astrologia/casas/casa4.webp",
    paragraphs: [
      "CASA IV",
      "La influencia de la familia de origen.",
      "La seguridad que recibimos durante la infancia moldea cómo vivimos las circunstancias desde nuestro interior. Los vínculos que establecemos con nuestros padres influyen en nuestra seguridad interna y en cómo afrontamos la vida.",
      "Todos llevamos dentro al niño que fuimos, con sus inseguridades, heridas y, tal vez, falta de amor.",
      "La Casa IV nos invita a convertirnos en nuestro propio refugio y a construir un verdadero hogar dentro de nosotros. No hace falta tener hijos.",
    ],
  },
  {
    src: "/viñetas/astrologia/casas/casa5.webp",
    paragraphs: [
      "CASA V",
      "El niño que fuimos, el romance, la creatividad y el disfrute de las cosas buenas.",
      "Revela la intensidad con la que necesitamos sentirnos únicos, desde dónde creamos y nuestra necesidad de crear. Esto también se puede extender a los hijos.",
      "En su lado más negativo, también nos habla de las características que adquiere el ego, que es aquello que nos separa de nuestra alma y la unidad, con el objetivo de tener una experiencia individualizada. Por ello, puede llevarnos a hacer cosas para sentirnos especiales.",
    ],
  },
  {
    src: "/viñetas/astrologia/casas/casa6.webp",
    paragraphs: [
      "CASA VI",
      "Qué hacemos a diario con nuestra energía y nuestro tiempo.",
      "Nuestra rutina y la forma en que cuidamos de los demás y de nosotros mismos. También habla de la necesidad de orden y limpieza, tanto en nuestro cuerpo como en nuestro hogar.",
      "Debes encontrar tu propio orden interno y aplicarlo. De lo contrario, es posible que somatices la incomodidad o la ansiedad.",
    ],
  },
  {
    src: "/viñetas/astrologia/casas/casa7.webp",
    paragraphs: [
      "CASA VII",
      "La pareja, las relaciones de igualdad y los socios.",
      "Muestra cómo vivimos estas relaciones, qué personas atraemos y qué personas nos atraen.",
      "También nos recuerda que aquello que proyectamos en el otro puede hablarnos de aspectos propios. Espiritualmente, el otro se presta para que podamos ver aquello que proyectamos. Psicológicamente, a veces nos resulta más fácil reconocer en los demás características propias que todavía no sabemos cómo gestionar en nosotros mismos.",
    ],
  },
  {
    src: "/viñetas/astrologia/casas/casa8.webp",
    paragraphs: [
      "CASA VIII",
      "Aquello que hemos tenido que negar de nosotros mismos, pero que sigue pulsando desde el inconsciente hasta que nos hacemos cargo de ello. Pueden ser deseos, emociones o partes de nuestra identidad que nos cuesta reconocer porque durante nuestra infancia fueron negados o no se nos permitió expresarlos.",
      "Puede hablar de cómo vivimos la sexualidad y de la intensidad y la fusión que le otorgamos, pero también de los abusos de poder y sexuales.",
      "Es el área de la muerte y la destrucción, que dan paso a un nuevo cultivo y a una transformación profunda.",
    ],
  },
  {
    src: "/viñetas/astrologia/casas/casa9.webp",
    paragraphs: [
      "CASA IX",
      "La búsqueda y la importancia del sentido existencial.",
      "Se nos presenta la vida como algo que vale la pena entender. Para ello, podemos recurrir a distintas filosofías, la espiritualidad, el conocimiento superior y las culturas extranjeras.",
      "También habla de ampliar nuestra visión del mundo, cuestionar nuestras creencias y encontrar nuestra propia verdad.",
    ],
  },
  {
    src: "/viñetas/astrologia/casas/casa10.webp",
    paragraphs: [
      "CASA X",
      "La vocación, la profesión, el estatus y el perfil público.",
      "También puede hablar de nuestra relación con la autoridad, la ambición y la responsabilidad, así como de la necesidad de crear algo que trascienda nuestra propia existencia.",
    ],
  },
  {
    src: "/viñetas/astrologia/casas/casa11.webp",
    paragraphs: [
      "CASA XI",
      "Los amigos, los grupos, los cleintes, las asociaciones y los anhelos del alma.",
      "Esta casa nos invita a salir de la individualidad para conectar con la humanidad y la sociedad, normalmente a través de grupos u organizaciones.",
      "En negativo, puede llevarnos a renunciar a nuestra propia individualidad para poder pertenecer. En positivo, nos permite conectar con esa red que, espiritualmente, nos une a todos los seres humanos."
    ],
  },
  {
    src: "/viñetas/astrologia/casas/casa12.webp",
    paragraphs: [
      "CASA XII",
      "Esta es la casa de la conexión divina con tu alma y con lo trascendental.",
      "Habla de cómo vivimos el inconsciente colectivo más cercano y de cómo nos encontramos con el transgeneracional: aquello de lo que nuestros ancestros no pudieron hacerse cargo y cuyas heridas se transmiten a través del árbol familiar hasta que alguien realiza el trabajo de sanarlas. Sanarlas también te permite avanzar en tu propio camino y compromiso, no solo contribuir a sanar a tu familia.",
      "Aquí es normal que el ego tema su disolución, porque representa la vuelta al origen, al Uno y al Todo. Por eso, todo aquello por lo que habíamos trabajado arduamente puede disolverse con nuestra vida; solo queda la energía que hemos utilizado y el Amor que hemos sentido al vivir .",
    ],
  },
];

type Seccion = "signos" | "casas" | "planetas";

const VINETAS_BY_SECCION: Record<Seccion, Vineta[]> = {
  signos: VINETAS_SIGNOS,
  casas: VINETAS_CASAS,
  planetas: VINETAS_PLANETAS,
};

interface SelectorOption {
  seccion: Seccion;
  title: string;
  cover: string;
  /** Fallback de glifos si la imagen de portada no carga. */
  glyphs: string[];
  /** Si true, en vez de `glyphs` se pintan los 12 iconos de los signos. */
  iconosSigno?: boolean;
}

const SELECTOR_OPTIONS: SelectorOption[] = [
  {
    seccion: "signos",
    title: "Los Signos",
    cover: "/viñetas/astrologia/portadasignos.webp",
    // Los signos van como ICONO dibujado (no su carácter): se pintan aparte.
    glyphs: [],
    iconosSigno: true,
  },
  {
    seccion: "casas",
    title: "Las Casas",
    cover: "/viñetas/astrologia/portadacasas.webp",
    glyphs: ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"],
  },
  {
    seccion: "planetas",
    title: "Los Planetas",
    cover: "/viñetas/astrologia/portadaplanetas.webp",
    glyphs: ["☉", "☽", "☿", "♀", "♂", "♃", "♄", "♅", "♆", "♇", "⚷"],
  },
];

// ────────────────────────────────────────────────────────────────────────────
// Tarjeta del selector — foto arriba, título debajo, look invitador a pinchar.
// ────────────────────────────────────────────────────────────────────────────

interface SelectorCardProps {
  option: SelectorOption;
  onClick: () => void;
  delay?: string;
}

function SelectorCard({ option, onClick, delay = "0s" }: SelectorCardProps) {
  const t = useT();
  const [coverFailed, setCoverFailed] = useState(false);
  return (
    <Box
      as="button"
      onClick={onClick}
      position="relative"
      flex="1"
      w="100%"
      // En móvil cada card queda más estrecho (≈300px) para que foto cuadrada
      // + título quepan juntos en el viewport sin partirse en dos pantallazos.
      // En desktop recuperamos los anchos generosos para que se vean amplios.
      minW={{ base: "auto", sm: "280px", md: "300px" }}
      maxW={{ base: "300px", md: "360px" }}
      borderRadius="2xl"
      overflow="hidden"
      border={`1px solid ${astrologiaTxt}55`}
      bg="rgba(8,13,30,0.55)"
      cursor="pointer"
      fontFamily="'EB Garamond', serif"
      animation={`${fadeInScale} 0.55s ease ${delay} both`}
      sx={{
        backdropFilter: "blur(8px)",
        transition: "all 0.25s ease",
        boxShadow: "0 4px 18px rgba(0,0,0,0.35)",
        _hover: {
          transform: "translateY(-4px)",
          borderColor: astrologiaTxt,
          boxShadow: "0 10px 30px rgba(0,0,0,0.45)",
        },
        _active: { transform: "translateY(-1px)" },
      }}
    >
      {/* Portada del cómic — imagen subida en /viñetas/astrologia/. Si falla, fallback al mosaico. */}
      <Box
        position="relative"
        w="100%"
        aspectRatio={1}
        overflow="hidden"
        borderBottom={`1px solid ${astrologiaTxt}44`}
        bg="rgba(8,13,30,0.6)"
      >
        {!coverFailed ? (
          <Box
            as="img"
            src={encodeURI(option.cover)}
            alt={option.title}
            loading="eager"
            position="absolute"
            inset="0"
            w="100%"
            h="100%"
            style={{ objectFit: "cover", objectPosition: "center" }}
            onError={() => setCoverFailed(true)}
          />
        ) : (
          <>
            <Box
              as="img"
              src="/img/fondos/astrologia-marmol.webp"
              alt=""
              loading="eager"
              position="absolute"
              inset="0"
              w="100%"
              h="100%"
              style={{ objectFit: "cover", objectPosition: "center", opacity: 0.55 }}
            />
            <Box
              position="absolute"
              inset="0"
              style={{
                background: `radial-gradient(ellipse at center, transparent 0%, rgba(8,13,30,0.7) 75%, rgba(8,13,30,0.95) 100%)`,
              }}
            />
            <Flex position="absolute" inset="0" align="center" justify="center" p={{ base: 4, md: 5 }}>
              <Flex wrap="wrap" justify="center" align="center" gap={{ base: 2, md: 2.5 }} maxW="200px">
                {option.iconosSigno && SIGNOS_ORDEN.map((nombre) => (
                  <GlifoSigno key={nombre} nombre={nombre} color={astrologiaTxt} size={22} />
                ))}
                {option.glyphs.map((g, i) => (
                  <Box
                    key={i}
                    color={astrologiaTxt}
                    fontFamily={FUENTE_GLIFOS}
                    sx={{ fontVariantEmoji: "text" }}
                    fontSize={{ base: "lg", md: "xl" }}
                    lineHeight="1"
                    opacity={0.85}
                    style={{ textShadow: `0 0 8px ${astrologiaTxt}99, 0 0 18px ${astrologiaTxt}55` }}
                  >
                    {g}
                  </Box>
                ))}
              </Flex>
            </Flex>
          </>
        )}
      </Box>

      {/* Box inferior: título + flecha "pinchar" */}
      <Flex
        direction="column"
        align="center"
        gap={1}
        position="relative"
        py={{ base: 4, md: 5 }}
        px={3}
      >
        <Text
          color={astrologiaTxt}
          fontSize={{ base: "lg", md: "xl" }}
          fontWeight="700"
          letterSpacing="0.18em"
          textTransform="uppercase"
          textAlign="center"
          lineHeight="1.1"
          style={{
            textShadow: `0 0 12px ${astrologiaTxt}cc, 0 0 28px ${astrologiaTxt}77`,
          }}
        >
          {option.title}
        </Text>
        <Flex
          align="center"
          gap={1.5}
          mt={2}
          color={astrologiaTxt}
          fontSize={{ base: "xs", md: "sm" }}
          letterSpacing="0.18em"
          textTransform="uppercase"
          style={{ textShadow: `0 0 10px ${astrologiaTxt}aa` }}
        >
          <Text as="span">{t("metodo.leer")}</Text>
          <Box
            as="svg"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 -960 960 960"
            w="14px"
            h="14px"
            fill="currentColor"
          >
            <path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" />
          </Box>
        </Flex>
      </Flex>
    </Box>
  );
}

// ────────────────────────────────────────────────────────────────────────────

interface ComicAstrologiaModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Se llama solo cuando el usuario completa el cómic con la flecha final (no al cerrar con X). */
  onComplete?: () => void;
}

export function ComicAstrologiaModal({ isOpen, onClose, onComplete }: ComicAstrologiaModalProps) {
  const t = useT();
  const [seccion, setSeccion] = useState<Seccion | null>(null);
  // El texto de la sección abierta en el idioma activo (las fotos y el orden, del español).
  const vinetasSeccion = useComic(`astrologia-${seccion ?? "signos"}`, VINETAS_BY_SECCION[seccion ?? "signos"]);

  // El selector muestra las portadas TODAS a la vez: hasta que carguen (con el
  // fondo espacial) se ve la animación de la estrella, para que no aparezcan de
  // golpe. La vista de cómic NO se precarga entera: va viñeta a viñeta (el
  // ComicViewer muestra la estrella por foto y precarga la siguiente por detrás).
  const selectorListo = usePrecargarImagenes(
    isOpen && !seccion ? [SPACE_IMG, ...SELECTOR_OPTIONS.map((o) => encodeURI(o.cover))] : [],
  );

  // Reinicia al selector cada vez que se abre el modal.
  useEffect(() => {
    if (isOpen) setSeccion(null);
  }, [isOpen]);

  const elegirSeccion = (s: Seccion) => setSeccion(s);
  const volverAlSelector = () => setSeccion(null);

  const handleComplete = () => {
    if (onComplete) onComplete();
    // Al terminar el cómic (tick final) volvemos al selector para que el
    // usuario pueda enlazar con otro sub-cómic sin reabrir el modal.
    volverAlSelector();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="full"
      // - Vista cómic: "outside" → la página entera del modal scrollea usando
      //   la scrollbar del navegador (lo que pidió la usuaria).
      // - Vista selector: "inside" → mantiene el layout original con su
      //   propio scroll interno.
      scrollBehavior={seccion ? "outside" : "inside"}
      // La barra de scroll que se veía a la derecha del popup NO era suya: era
      // la de la página de debajo, que Chakra deja pintada (pero muerta: no
      // scrollea nada) porque su default es preserveScrollBarGap. Con `false`
      // esa barra fantasma desaparece; el scroll DENTRO del popup sigue igual
      // (el ModalBody del selector y el contenedor de la vista cómic).
      preserveScrollBarGap={false}
    >
      <ModalOverlay bg="rgba(0,0,0,0.95)" sx={{ backdropFilter: "blur(24px)" }} />
      <ModalContent
        bg="transparent"
        border="none"
        borderRadius="0"
        boxShadow="none"
        m={0}
        fontFamily="'EB Garamond', serif"
        minH="100dvh"
      >
        {/* ── VISTA SELECTOR ── */}
        {!seccion && (
          <>
            {/* X cerrar — solo en el selector. En la vista cómic la pinta ComicViewer. */}
            <Box
              as="button"
              aria-label={t("comun.cerrar")}
              onClick={onClose}
              position="fixed"
              top={{ base: 3, md: 5 }}
              right={{ base: 3, md: 5 }}
              zIndex={10}
              p={2}
              borderRadius="md"
              color={astrologiaTxt}
              _hover={{ bg: `${astrologiaTxt}22` }}
            >
              <Box as="svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" w="24px" h="24px" fill={astrologiaTxt}>
                <path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" />
              </Box>
            </Box>

            {/* Fondo espacial del selector: la foto a plena opacidad (como en el
                resto de disciplinas) y solo un velo oscuro suave para que las
                tarjetas y el título lean bien. Antes iba al 60% + velo al 65% y
                el cielo directamente no se veía. */}
            <Box
              position="fixed"
              inset="0"
              pointerEvents="none"
              zIndex={0}
              bg="#050505"
              overflow="hidden"
            >
              <Box
                as="img"
                src="/img/fondos/astrologia-marmol.webp"
                alt=""
                loading="eager"
                position="absolute"
                inset="0"
                w="100%"
                h="100%"
                style={{ objectFit: "cover", objectPosition: "center" }}
              />
              <Box position="absolute" inset="0" bg="rgba(0,0,0,0.35)" />
            </Box>

            {/* Hasta que el fondo y las portadas carguen: solo la estrella. */}
            {!selectorListo && (
              <Flex position="relative" zIndex={2} minH="100dvh" align="center" justify="center">
                {comicLoaderPorColor(astrologiaTxt)}
              </Flex>
            )}
            {selectorListo && (
            <ModalBody
              position="relative"
              zIndex={2}
              w="100%"
              px={{ base: 5, md: 10 }}
              pt={{ base: 16, md: 14 }}
              pb={{ base: 10, md: 14 }}
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent={{ base: "flex-start", md: "center" }}
              minH={{ base: "auto", md: "100vh" }}
              overflowY="auto"
              overflowX="hidden"
              sx={{
                WebkitOverflowScrolling: "touch",
                scrollbarWidth: "none",
                "&::-webkit-scrollbar": { display: "none" },
              }}
            >
              <Flex
                direction="column"
                align="center"
                gap={{ base: 8, md: 10 }}
                w="100%"
                maxW="1280px"
                mx="auto"
                mt={{ base: 8, md: 4 }}
                mb={{ base: 10, md: 8 }}
              >
                <Flex direction="column" align="center" gap={2}>
                  <Text
                    color={astrologiaTxt}
                    fontSize={{ base: "2xl", md: "4xl" }}
                    fontWeight="700"
                    letterSpacing="0.2em"
                    textTransform="uppercase"
                    textAlign="center"
                    lineHeight="1.1"
                    style={{
                      textShadow: `0 0 14px ${astrologiaTxt}99, 0 0 30px ${astrologiaTxt}63, 0 0 56px ${astrologiaTxt}52`,
                    }}
                  >
                    {t("metodo.ilustracionesDe", { disciplina: t("disciplina.astrologia") })}
                  </Text>
                  <Text
                    color={`${astrologiaTxt}cc`}
                    fontSize={{ base: "sm", md: "md" }}
                    fontStyle="italic"
                    letterSpacing="0.08em"
                    textAlign="center"
                    maxW="520px"
                  >
                    {t("metodo.ilustracionesElige")}
                  </Text>
                </Flex>

                <Flex
                  direction={{ base: "column", md: "row" }}
                  gap={{ base: 5, md: 6 }}
                  w="100%"
                  justify="center"
                  align={{ base: "center", md: "stretch" }}
                  wrap="wrap"
                >
                  {SELECTOR_OPTIONS.map((opt, i) => (
                    <SelectorCard
                      key={opt.seccion}
                      option={opt}
                      onClick={() => elegirSeccion(opt.seccion)}
                      delay={`${i * 0.08}s`}
                    />
                  ))}
                </Flex>
              </Flex>
            </ModalBody>
            )}
          </>
        )}

        {/* ── VISTA CÓMIC ── usa el mismo ComicViewer que el cómic del Inicio.
            SIN botón «Saltar» (la X ya cierra; el «Saltar» solo tiene sentido en
            los cómics incrustados en el recorrido). El texto usa la sombra NEGRA
            por defecto del ComicViewer (sin la luz de color), como el cómic del
            Origen y el de la Historia de la Astrología.
            Va CON la sombra del box (sin `sinSombra`): sobre el cielo estrellado
            el panel quedaba plano, sin despegarse del fondo.
            Modo DISCIPLINA con la foto de astrología (el cielo) en los dos
            fondos: a pantalla completa (con su velo negro encima) y dentro del
            box del texto, a plena calidad — antes el box la apagaba bajo un
            degradado morado y un velo azul. */}
        {seccion && (
          <ComicViewer
            key={seccion}
            vinetas={vinetasSeccion}
            disciplinaBgImage="/img/fondos/astrologia-marmol.webp"
            disciplinaBgColor={astrologiaBg}
            onClose={onClose}
            onComplete={handleComplete}
            onBack={volverAlSelector}
          />
        )}
      </ModalContent>
    </Modal>
  );
}
