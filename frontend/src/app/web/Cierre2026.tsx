import React, { useCallback, useEffect, useRef, useState } from "react";
import { Box, Flex, Text, Textarea } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { Reveal } from "../../components/global/Reveal";
import { FlechaBonita } from "../../components/global/FlechaBonita";
import { LifeLoader } from "../../components/metodo/comicLoaders";
import {
  API_URL, FONDO_PAGINA_BEIGE, FONDO_PAGINA_TURQUESA, INSTAGRAM_URL, whatsappUrl,
} from "../../GlobalVariables";
import { useT, useIdioma, TextoRico, type ClaveTexto } from "../../i18n";
import {
  BLOQUES_CIERRE,
  MAX_CONTACTO_CIERRE,
  PREGUNTAS_CIERRE,
  type RespuestasCierre,
} from "../../data/cierre2026";

/**
 * /cierre-2026 — cuestionario «¿Cómo estás de verdad?», ANÓNIMO, pensado para gente que no nos conoce.
 *
 *  · Sin header ni footer ni enlaces: solo el cuestionario (no nos presentamos hasta el final).
 *  · Caja crema de introducción, luego UNA pregunta por pantalla sin scroll, y ninguna es obligatoria
 *    (siempre se puede «Saltar»).
 *  · Última pantalla: presentación de María + caja para dejar el contacto (opcional) + dos botones:
 *    «Descargar en pdf» (la persona se queda en la página) y «Acabar» (mensaje de gracias → «Sí» lleva a «/»).
 *  · Colores de la casa: beige de fondo, marrón chocolate para letra y botones.
 *
 * CÓMO SE GUARDA (el 100 % de las respuestas, sin que se note):
 *  1. Cada respuesta (y el contacto) se escribe al momento en el navegador (localStorage): si se cierra
 *     la pestaña o se va la conexión, al volver sigue todo ahí.
 *  2. Mientras la persona responde, se manda al servidor EN SEGUNDO PLANO (con un breve retraso, y de una
 *     en una para que lleguen en orden). Así incluso quien abandona a medias deja lo contestado.
 *  3. El envío usa un uuid propio de la persona: reenviar lo mismo ACTUALIZA la misma fila, nunca duplica.
 *     Con reintentos si falla.
 *  4. «Descargar en pdf» TAMBIÉN envía todo, sin que la persona lo sepa (por si nunca pulsa «Acabar»).
 *  5. Al pulsar «Acabar» solo se enseña el mensaje de gracias cuando el servidor ha confirmado; si no hay
 *     manera, se dice con calma y se puede reintentar (las respuestas siguen en el dispositivo).
 *  6. Al abrir la página se «despierta» el servidor (Render se duerme) mientras se lee la intro.
 */

const TINTA = FONDO_PAGINA_TURQUESA; // el marrón chocolate de la casa
const CREMA = "#FFFAF1";             // crema casi blanco: la caja de la intro y del cierre sobresalen del beige
const HALO = `0 0 20px ${TINTA}1a, 0 0 48px ${TINTA}10`;
const FOCO = { outline: `2px solid ${TINTA}`, outlineOffset: "2px" } as const;

const LS = "cierre2026";

type Fase = "intro" | "pregunta" | "cierre" | "guardando" | "gracias" | "error";

interface Guardado {
  id: string;
  respuestas: RespuestasCierre;
  contacto: string;
  completo: boolean;
  acabado: boolean;
}

function nuevoId(): string {
  try {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  } catch { /* sigue */ }
  // Respaldo para navegadores viejos: uuid v4 con Math.random.
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function leerGuardado(): Guardado {
  try {
    const crudo = localStorage.getItem(LS);
    if (crudo) {
      const g = JSON.parse(crudo);
      // Blindado: datos con otra forma no deben reventar el render.
      if (g && typeof g.id === "string" && g.respuestas && typeof g.respuestas === "object" && !Array.isArray(g.respuestas)) {
        const respuestas: RespuestasCierre = {};
        for (const [k, v] of Object.entries(g.respuestas as Record<string, unknown>)) {
          if (typeof v === "string") respuestas[k] = v;
        }
        return {
          id: g.id,
          respuestas,
          contacto: typeof g.contacto === "string" ? g.contacto : "",
          completo: g.completo === true,
          acabado: g.acabado === true,
        };
      }
    }
  } catch { /* sigue */ }
  return { id: nuevoId(), respuestas: {}, contacto: "", completo: false, acabado: false };
}

function escribirGuardado(g: Guardado) {
  try { localStorage.setItem(LS, JSON.stringify(g)); } catch { /* sin espacio / modo privado: el servidor es el respaldo */ }
}

const esperar = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Cierre2026() {
  const t = useT();
  const navigate = useNavigate();
  const { idioma } = useIdioma();
  const tx = useCallback((k: string, v?: Record<string, string | number>) => t(k as ClaveTexto, v), [t]);

  // El estado «vivo» vive en un ref además de en React: los envíos en segundo plano tienen que leer
  // SIEMPRE lo último, no lo que había cuando se programaron.
  const datos = useRef<Guardado & { version: number; enviada: number }>({ ...leerGuardado(), version: 0, enviada: 0 });
  const [respuestas, setRespuestas] = useState<RespuestasCierre>(() => datos.current.respuestas);
  const [contacto, setContacto] = useState<string>(() => datos.current.contacto);
  const [fase, setFase] = useState<Fase>(() =>
    datos.current.acabado ? "gracias" : datos.current.completo ? "cierre" : "intro");
  const [idx, setIdx] = useState(0);
  const [generandoPdf, setGenerandoPdf] = useState(false);
  const [errorPdf, setErrorPdf] = useState(false);

  const total = PREGUNTAS_CIERRE.length;

  // ── Envío al servidor ────────────────────────────────────────────────
  const idiomaRef = useRef(idioma);
  idiomaRef.current = idioma;
  const cola = useRef<Promise<boolean>>(Promise.resolve(true));

  const persistir = () => {
    const d = datos.current;
    escribirGuardado({ id: d.id, respuestas: d.respuestas, contacto: d.contacto, completo: d.completo, acabado: d.acabado });
  };

  const enviarUltimo = useCallback(async (): Promise<boolean> => {
    const d = datos.current;
    if (d.enviada === d.version) return true; // lo último ya está en el servidor
    const version = d.version;
    const cuerpo = JSON.stringify({
      id: d.id, respuestas: d.respuestas, contacto: d.contacto, completo: d.completo, idioma: idiomaRef.current,
    });
    const pausas = [800, 2000, 5000];
    for (let intento = 0; intento <= pausas.length; intento++) {
      try {
        const r = await fetch(`${API_URL}/cierre`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: cuerpo,
          keepalive: cuerpo.length < 60000, // sobrevive a cerrar la pestaña
        });
        if (r.ok) {
          d.enviada = Math.max(d.enviada, version);
          return true;
        }
        if (r.status === 400) return false; // la petición es mala: reintentar no la arregla
      } catch { /* sin red: reintenta */ }
      if (intento < pausas.length) await esperar(pausas[intento]);
    }
    return false;
  }, []);

  /** Encola un envío (de uno en uno, en orden). Devuelve si lo último quedó guardado. */
  const sincronizar = useCallback((): Promise<boolean> => {
    cola.current = cola.current.then(enviarUltimo, enviarUltimo);
    return cola.current;
  }, [enviarUltimo]);

  const temporizador = useRef<number | undefined>(undefined);
  const programar = useCallback(() => {
    window.clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(() => { sincronizar(); }, 700);
  }, [sincronizar]);

  const elegir = useCallback((id: string, valor: string | null) => {
    const d = datos.current;
    const sig = { ...d.respuestas };
    if (valor === null) delete sig[id]; else sig[id] = valor;
    d.respuestas = sig;
    d.version++;
    setRespuestas(sig);
    persistir();
    programar();
  }, [programar]);

  const escribirContacto = useCallback((valor: string) => {
    const d = datos.current;
    d.contacto = valor.slice(0, MAX_CONTACTO_CIERRE);
    d.version++;
    setContacto(d.contacto);
    persistir();
    programar();
  }, [programar]);

  // Despertar al servidor, no indexar la página, y guardar al irse (pestaña oculta / cierre).
  useEffect(() => {
    fetch(`${API_URL}/cierre/ping`).catch(() => {});

    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.appendChild(meta);

    const alIrse = () => {
      if (document.visibilityState === "hidden") {
        window.clearTimeout(temporizador.current);
        sincronizar();
      }
    };
    document.addEventListener("visibilitychange", alIrse);
    window.addEventListener("pagehide", alIrse);
    return () => {
      document.removeEventListener("visibilitychange", alIrse);
      window.removeEventListener("pagehide", alIrse);
      window.clearTimeout(temporizador.current);
      meta.remove();
    };
  }, [sincronizar]);

  /** Marca el cuestionario como llegado al final (y lo manda). */
  const marcarCompleto = useCallback(() => {
    const d = datos.current;
    d.completo = true;
    d.version++;
    persistir();
    window.clearTimeout(temporizador.current);
  }, []);

  const acabar = useCallback(async () => {
    marcarCompleto();
    setFase("guardando");
    const ok = await sincronizar();
    if (ok) {
      datos.current.acabado = true;
      persistir();
    }
    setFase(ok ? "gracias" : "error");
  }, [marcarCompleto, sincronizar]);

  /**
   * «Rehacer el test»: vuelve al principio con todo en blanco. Estrena un id NUEVO a propósito: así la
   * primera tanda de respuestas se queda como estaba en el servidor y no se sobrescribe con la nueva.
   */
  const rehacer = () => {
    window.clearTimeout(temporizador.current);
    datos.current = { id: nuevoId(), respuestas: {}, contacto: "", completo: false, acabado: false, version: 0, enviada: 0 };
    persistir();
    setRespuestas({});
    setContacto("");
    setErrorPdf(false);
    setIdx(0);
    setFase("intro");
  };

  // ── Navegación ───────────────────────────────────────────────────────
  const siguiente = () => {
    if (idx >= total - 1) {
      marcarCompleto();
      sincronizar(); // en segundo plano: llegar a la última pantalla ya deja todo guardado
      setFase("cierre");
      return;
    }
    setIdx(idx + 1);
  };
  const atras = () => {
    if (idx === 0) { setFase("intro"); return; }
    setIdx(idx - 1);
  };

  // ── PDF ──────────────────────────────────────────────────────────────
  const descargarPdf = async () => {
    // Descargar también ENVÍA todo, sin que la persona lo note (por si nunca llega a pulsar «Acabar»).
    marcarCompleto();
    sincronizar();
    if (generandoPdf) return;
    setGenerandoPdf(true);
    setErrorPdf(false);
    try {
      const { generarCierrePdf } = await import("../../utils/pdf/cierre2026");
      const bloques = BLOQUES_CIERRE.map((n) => ({
        titulo: tx(`cierre.bloque.${n}`),
        respuestas: PREGUNTAS_CIERRE
          .filter((p) => p.bloque === n && typeof respuestas[p.id] === "string")
          .map((p) => tx(`cierre.p.${p.id}.o.${respuestas[p.id] as string}`)),
      }));
      const { blob, nombre } = generarCierrePdf({
        titulo: tx("cierre.pdf.titulo"),
        subtitulo: tx("cierre.pdf.sub"),
        intro: tx("cierre.pdf.intro"),
        etiquetaRespuesta: tx("cierre.pdf.respuesta"),
        bloques,
        detalle: BLOQUES_CIERRE.map((n, i) => ({
          titulo: tx(`cierre.bloque.${n}`),
          icono: i,
          preguntas: PREGUNTAS_CIERRE
            .map((p, k) => ({ p, num: k + 1 }))
            .filter(({ p }) => p.bloque === n)
            .map(({ p, num }) => ({
              num,
              texto: tx(`cierre.p.${p.id}.q`),
              opciones: p.opciones.map((o) => tx(`cierre.p.${p.id}.o.${o}`)),
              elegida: typeof respuestas[p.id] === "string" ? p.opciones.indexOf(respuestas[p.id] as string) : -1,
            })),
        })),
        notas: tx("cierre.pdf.notas"),
        panel: { titulo: tx("cierre.pdf.panel.titulo"), texto: tx("cierre.pdf.panel.texto") },
        cta: { titulo: tx("cierre.pdf.cta.titulo"), texto: tx("cierre.pdf.cta.texto") },
        instagram: { texto: tx("cierre.pdf.instagram"), url: INSTAGRAM_URL },
        whatsapp: { texto: tx("cierre.pdf.whatsapp"), url: whatsappUrl() },
        pie: tx("cierre.pdf.pie"),
        archivo: "mi-resumen-2026.pdf",
      });
      // Descarga en esta misma página (no se navega a ningún sitio): la persona sigue donde estaba.
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = nombre;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch {
      setErrorPdf(true);
    } finally {
      setGenerandoPdf(false);
    }
  };

  // ── Piezas ───────────────────────────────────────────────────────────
  const pildora = (
    texto: React.ReactNode,
    onClick: () => void,
    o: { relleno?: boolean; deshabilitado?: boolean; flecha?: "prev" | "next"; ancho?: string } = {},
  ) => (
    <Box
      as="button"
      type="button"
      onClick={onClick}
      disabled={o.deshabilitado}
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      gap={2}
      w={o.ancho}
      px={{ base: 4, md: 7 }}
      py={{ base: "8px", md: "10px" }}
      borderRadius="full"
      border={`1.5px solid ${TINTA}`}
      bg={o.relleno ? TINTA : "transparent"}
      color={o.relleno ? FONDO_PAGINA_BEIGE : TINTA}
      fontFamily="'EB Garamond', serif"
      fontStyle="italic"
      fontWeight="600"
      fontSize={{ base: "md", md: "lg" }}
      letterSpacing="0.05em"
      cursor={o.deshabilitado ? "not-allowed" : "pointer"}
      opacity={o.deshabilitado ? 0.6 : 1}
      boxShadow={HALO}
      transition="all 0.18s ease"
      _hover={o.deshabilitado ? {} : { transform: "translateY(-2px)", bg: o.relleno ? "#5a3624" : `${TINTA}14` }}
      _active={{ transform: "scale(0.96)" }}
      _focusVisible={FOCO}
      sx={{ touchAction: "manipulation" }}
    >
      {o.flecha === "prev" && <FlechaBonita dir="prev" size="20px" />}
      {texto}
      {o.flecha === "next" && <FlechaBonita dir="next" size="20px" />}
    </Box>
  );

  const iconoInstagram = (
    <Box as="svg" viewBox="0 0 24 24" w="20px" h="20px" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" flexShrink={0}>
      <rect x="3" y="3" width="18" height="18" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.3" cy="6.7" r="0.9" fill="currentColor" stroke="none" />
    </Box>
  );

  /** El enlace a tu Instagram (se abre en pestaña nueva: la persona no pierde esta página). */
  const enlaceInstagram = (grande: boolean) => (
    <Box
      as="a"
      href={INSTAGRAM_URL}
      target="_blank"
      rel="noopener noreferrer"
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      gap={2}
      px={grande ? { base: 5, md: 7 } : 3}
      py={grande ? { base: "8px", md: "10px" } : "4px"}
      borderRadius="full"
      border={grande ? `1.5px solid ${TINTA}` : "none"}
      color={TINTA}
      fontFamily="'EB Garamond', serif"
      fontStyle="italic"
      fontWeight={grande ? "600" : "500"}
      fontSize={grande ? { base: "md", md: "lg" } : "md"}
      letterSpacing="0.05em"
      textDecoration={grande ? "none" : "underline"}
      textUnderlineOffset="4px"
      boxShadow={grande ? HALO : undefined}
      transition="all 0.18s ease"
      _hover={{ bg: `${TINTA}14`, transform: grande ? "translateY(-2px)" : undefined, textDecoration: grande ? "none" : "underline" }}
      _active={{ transform: "scale(0.96)" }}
      _focusVisible={FOCO}
    >
      {iconoInstagram}
      {tx("cierre.gracias.instagram")}
    </Box>
  );

  /** Caja crema (sobresale del beige sin cargarse la estética: mismo halo y mismas formas). */
  const caja = (hijos: React.ReactNode, ancho = "640px", compacta = false) => (
    <Box
      w="100%"
      maxW={ancho}
      borderRadius="2xl"
      bg={CREMA}
      boxShadow={HALO}
      px={{ base: 4, md: 10 }}
      py={compacta ? { base: 4, md: 8 } : { base: 6, md: 9 }}
      color={TINTA}
      textAlign="center"
    >
      {hijos}
    </Box>
  );

  const pregunta = PREGUNTAS_CIERRE[idx];
  const elegida = pregunta ? respuestas[pregunta.id] : undefined;
  const respondida = typeof elegida === "string";

  const parrafo = (clave: string, extra: Record<string, unknown> = {}) => (
    <Text fontSize={{ base: "md", md: "xl" }} lineHeight="1.7" {...extra}>
      <TextoRico>{tx(clave)}</TextoRico>
    </Text>
  );

  return (
    <Box
      // minH (no h): cada pregunta cabe en una pantalla, y la última, más larga, crece y se desplaza.
      minH="100dvh"
      display="flex"
      flexDirection="column"
      bg={FONDO_PAGINA_BEIGE}
      color={TINTA}
      fontFamily="'EB Garamond', serif"
    >
      <Flex flex="1" direction="column" align="center" justify="center" px={{ base: 4, md: 10 }} py={{ base: 5, md: 10 }} gap={{ base: 4, md: 6 }}>
        {/* ── INTRO: la caja de antes de empezar ── */}
        {fase === "intro" && (
          <Reveal key="intro" activo direction="up" distance={20} duration={0.9} w="100%" display="flex" flexDirection="column" alignItems="center" gap={7}>
            {caja(
              <>
                <Text fontWeight="700" fontSize={{ base: "2xl", md: "4xl" }} letterSpacing="0.03em" lineHeight="1.2">
                  {tx("cierre.titulo")}
                </Text>
                <Flex mt={{ base: 4, md: 5 }} align="center" justify="center" gap={3} wrap="wrap" fontSize={{ base: "md", md: "lg" }}>
                  <Text fontStyle="italic">{tx("cierre.intro.duracion")}</Text>
                  {/* «Resaltado en un círculo rectangular»: un rectángulo de esquinas muy redondeadas. */}
                  <Box px={4} py="4px" borderRadius="xl" border={`1.5px solid ${TINTA}`} bg={`${TINTA}0f`} fontWeight="700">
                    {tx("cierre.intro.duracionValor")}
                  </Box>
                </Flex>
                {parrafo("cierre.intro.1", { mt: { base: 5, md: 6 }, fontStyle: "italic" })}
                {parrafo("cierre.intro.2", { mt: 3 })}
                <Text mt={{ base: 5, md: 6 }} fontSize={{ base: "sm", md: "md" }} opacity={0.8} letterSpacing="0.02em">
                  {tx("cierre.intro.pie")}
                </Text>
              </>,
              "700px",
            )}
            {pildora(tx("cierre.empezar"), () => { setIdx(0); setFase("pregunta"); }, { relleno: true, flecha: "next" })}
          </Reveal>
        )}

        {/* ── UNA PREGUNTA POR PANTALLA ── */}
        {fase === "pregunta" && pregunta && (
          <>
            <Text fontStyle="italic" fontSize={{ base: "sm", md: "md" }} letterSpacing="0.08em" opacity={0.75}>
              {tx("cierre.progreso", { n: idx + 1, total })}
            </Text>
            <Reveal key={pregunta.id} activo direction="up" distance={18} duration={0.7} w="100%" display="flex" justifyContent="center">
              {caja(
                <>
                  <Text fontWeight="700" fontSize={{ base: "lg", md: "2xl" }} lineHeight="1.3">
                    {tx(`cierre.p.${pregunta.id}.q`)}
                  </Text>
                  <Flex direction="column" gap={{ base: 2, md: 3 }} mt={{ base: 4, md: 6 }}>
                    {pregunta.opciones.map((o) => {
                      const activa = elegida === o;
                      return (
                        <Box
                          key={o}
                          as="button"
                          type="button"
                          onClick={() => elegir(pregunta.id, activa ? null : o)}
                          aria-pressed={activa}
                          w="100%"
                          textAlign="left"
                          px={{ base: 4, md: 5 }}
                          py={{ base: "8px", md: "11px" }}
                          borderRadius="xl"
                          border={`1.5px solid ${TINTA}`}
                          bg={activa ? TINTA : "transparent"}
                          color={activa ? FONDO_PAGINA_BEIGE : TINTA}
                          fontFamily="'EB Garamond', serif"
                          fontWeight="600"
                          fontSize={{ base: "md", md: "lg" }}
                          lineHeight="1.3"
                          cursor="pointer"
                          transition="all 0.16s ease"
                          _hover={{ bg: activa ? TINTA : `${TINTA}14` }}
                          _active={{ transform: "scale(0.985)" }}
                          _focusVisible={FOCO}
                          sx={{ touchAction: "manipulation" }}
                        >
                          {tx(`cierre.p.${pregunta.id}.o.${o}`)}
                        </Box>
                      );
                    })}
                  </Flex>
                </>,
                "680px",
                true,
              )}
            </Reveal>
            <Flex w="100%" maxW="680px" justify="space-between" align="center" gap={3}>
              {pildora(tx("cierre.atras"), atras, { flecha: "prev" })}
              {pildora(
                idx >= total - 1 ? tx("cierre.terminar") : respondida ? tx("cierre.siguiente") : tx("cierre.saltar"),
                siguiente,
                { relleno: respondida, flecha: "next" },
              )}
            </Flex>
          </>
        )}

        {/* ── ÚLTIMA PANTALLA: presentación + contacto + PDF / Acabar ── */}
        {fase === "cierre" && (
          <Reveal key="cierre" activo direction="up" distance={20} duration={0.9} w="100%" display="flex" flexDirection="column" alignItems="center" gap={6}>
            {caja(
              // Tu foto a la izquierda y el texto a la derecha (en móvil, la foto arriba): la estructura de
              // «box con ilustración» de la casa. El texto se alinea a la izquierda al lado de la foto.
              <Flex direction={{ base: "column", md: "row" }} align={{ base: "center", md: "flex-start" }} gap={{ base: 5, md: 9 }}>
                <Box
                  flexShrink={0}
                  w={{ base: "180px", md: "260px" }}
                  borderRadius="22px"
                  overflow="hidden"
                  border={`1.5px solid ${TINTA}`}
                  boxShadow={HALO}
                >
                  <Box as="img" src="/img/me/maria-portada.webp" alt="María" w="100%" h="auto" display="block" />
                </Box>
                <Box flex="1" minW={0} textAlign={{ base: "center", md: "left" }}>
                  <Text fontWeight="700" fontSize={{ base: "2xl", md: "4xl" }} lineHeight="1.2">{tx("cierre.hola.titulo")}</Text>
                  {parrafo("cierre.hola.1", { mt: 4 })}
                  {parrafo("cierre.hola.2", { mt: 3 })}
                  {parrafo("cierre.hola.3", { mt: 5 })}
                  {parrafo("cierre.hola.4", { mt: 3 })}
                  {parrafo("cierre.hola.5", { mt: 5 })}
                  <Textarea
                    mt={4}
                    value={contacto}
                    onChange={(e) => escribirContacto(e.target.value)}
                    placeholder={tx("cierre.contactoPh")}
                    aria-label={tx("cierre.hola.5")}
                    rows={3}
                    resize="none"
                    maxLength={MAX_CONTACTO_CIERRE}
                    bg="white"
                    border={`2px solid ${TINTA}`}
                    borderRadius="xl"
                    color={TINTA}
                    fontFamily="'EB Garamond', serif"
                    fontSize={{ base: "md", md: "lg" }}
                    lineHeight="1.5"
                    textAlign="left"
                    _placeholder={{ color: `${TINTA}99` }}
                    _hover={{ borderColor: TINTA }}
                    _focus={{ borderColor: TINTA, boxShadow: `0 0 0 3px ${TINTA}22` }}
                    _focusVisible={{ borderColor: TINTA, boxShadow: `0 0 0 3px ${TINTA}22` }}
                  />
                  {parrafo("cierre.hola.6", { mt: 5 })}
                </Box>
              </Flex>,
              "980px",
            )}
            <Flex direction="column" align="center" gap={3} w="100%" maxW="360px">
              {pildora(generandoPdf ? tx("cierre.pdf.generando") : tx("cierre.pdf"), descargarPdf, { deshabilitado: generandoPdf, ancho: "100%" })}
              {pildora(tx("cierre.acabar"), acabar, { relleno: true, ancho: "100%" })}
            </Flex>
            {errorPdf && <Text fontStyle="italic" role="alert">{tx("cierre.pdf.error")}</Text>}
          </Reveal>
        )}

        {/* ── GUARDANDO ── */}
        {fase === "guardando" && (
          <Reveal key="guardando" activo direction="up" distance={12} duration={0.6}>
            {/* El spinner de la flor de la casa (sin texto), en chocolate sobre el beige. */}
            <Box role="status" aria-label="…"><LifeLoader size="96px" /></Box>
          </Reveal>
        )}

        {/* ── GRACIAS (tras «Acabar») ── */}
        {fase === "gracias" && (
          <Reveal key="gracias" activo direction="up" distance={20} duration={0.9} w="100%" display="flex" flexDirection="column" alignItems="center" gap={6}>
            {caja(
              <>
                <Text fontWeight="700" fontSize={{ base: "2xl", md: "3xl" }} lineHeight="1.25">{tx("cierre.gracias.1")}</Text>
                {parrafo("cierre.gracias.2", { mt: 4 })}
                {parrafo("cierre.gracias.3", { mt: 3, fontStyle: "italic" })}
                <Text mt={6} fontWeight="700" fontSize={{ base: "lg", md: "2xl" }} lineHeight="1.35">{tx("cierre.gracias.4")}</Text>
              </>,
              "700px",
            )}
            <Flex gap={3} wrap="wrap" justify="center">
              {pildora(tx("cierre.gracias.rehacer"), rehacer)}
              {pildora(tx("cierre.gracias.si"), () => navigate("/"), { relleno: true, flecha: "next" })}
            </Flex>
            {enlaceInstagram(true)}
          </Reveal>
        )}

        {/* ── NO SE HA PODIDO GUARDAR (las respuestas siguen en el dispositivo) ── */}
        {fase === "error" && (
          <Reveal key="error" activo direction="up" distance={20} duration={0.8} w="100%" display="flex" flexDirection="column" alignItems="center" gap={6}>
            {caja(
              <>
                <Text fontWeight="700" fontSize={{ base: "xl", md: "3xl" }} lineHeight="1.3">{tx("cierre.error.titulo")}</Text>
                <Text mt={4} fontSize={{ base: "md", md: "lg" }} lineHeight="1.7">{tx("cierre.error.texto")}</Text>
              </>,
              "680px",
            )}
            <Flex gap={4} wrap="wrap" justify="center">
              {pildora(tx("cierre.error.reintentar"), acabar, { relleno: true })}
              {pildora(generandoPdf ? tx("cierre.pdf.generando") : tx("cierre.pdf"), descargarPdf, { deshabilitado: generandoPdf })}
            </Flex>
            {errorPdf && <Text fontStyle="italic" role="alert">{tx("cierre.pdf.error")}</Text>}
          </Reveal>
        )}
      </Flex>

      {/* Pie: solo tras «Acabar» (antes no nos presentamos). Otra vez el enlace a Instagram. */}
      {fase === "gracias" && (
        <Flex as="footer" justify="center" pb={{ base: 6, md: 8 }}>
          {enlaceInstagram(false)}
        </Flex>
      )}
    </Box>
  );
}
