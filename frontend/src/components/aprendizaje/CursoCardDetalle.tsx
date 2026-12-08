import React, { useState } from "react";
import {
  Box,
  Flex,
  Text,
  Image,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalBody,
  ModalCloseButton,
  Divider,
} from "@chakra-ui/react";
import type { Curso } from "../../hardCoded/cursos";
import { DisciplinaBgLayer, hasDisciplinaBg } from "../global/DisciplinaBgLayer";
import { recordarOrigenCurso } from "../global/VolverAlMapa";
import { LifeLoader } from "../metodo/comicLoaders";
import { useIdioma, useT } from "../../i18n";
import { neuropsicologiaNom, nutricionNom, ayurvedaNom, FONDO_PAGINA_TURQUESA } from "../../GlobalVariables";

const STRIPE_PAYMENT_LINK = "https://buy.stripe.com/14A7sEfdJbLm9E3gr22VG00";

/**
 * Tarjeta de curso "detallada" — antes era el contenido de un popup; ahora la
 * tarjeta ES el detalle completo y vive directamente en la página. Empieza por
 * la foto (sin título encima), seguida de descripción, lecciones desplegables y
 * precio + botón. Al pulsar "Acceder" se entra directamente al curso (o a
 * Stripe si es de pago). Sin popup intermedio.
 */
export function CursoCardDetalle({
  curso,
  color,
  bgColor,
  nom,
  prioritaria = true,
  proporcionFoto = "16 / 9",
  sinAccesoLibre = false,
}: {
  curso: Curso;
  color: string;
  bgColor: string;
  nom: string;
  /** ¿Está en la primera pantalla? Si no, su portada espera a acercarse
   *  (`loading="lazy"`) en vez de bajar con las demás. */
  prioritaria?: boolean;
  /** Proporción de la foto de arriba (por defecto apaisada, 16 / 9). «1 / 1» enseña una foto cuadrada entera. */
  proporcionFoto?: string;
  /** No escribir «Acceso Libre» (cuando todos los cursos lo son): solo queda el botón. */
  sinAccesoLibre?: boolean;
}) {
  const t = useT();
  const { idioma } = useIdioma();
  const [leccionesOpen, setLeccionesOpen] = useState(false);
  const [fotoOk, setFotoOk] = useState(false); // portada del curso ya cargada
  const [fotoFallo, setFotoFallo] = useState(false); // la portada no se pudo cargar
  // ¿Hay portada? Un curso recién creado en el admin puede no tenerla todavía
  // (`curso.foto` vacío). Sin esto, la tarjeta se quedaba con el LifeLoader
  // girando PARA SIEMPRE en el hueco de la foto —el `<img src="">` no dispara
  // ni `load` ni `error`— y, como el nombre del curso vive en la propia
  // portada, la tarjeta no decía ni cómo se llamaba el curso.
  const hayFoto = !!curso.foto && !fotoFallo;

  const handleAcceder = () => {
    if (curso.precio === null) {
      // Si entramos desde el Mapa (/metodo/...), recordamos el origen para el
      // botón flotante «Volver al Mapa».
      // El curso se abre en una pestaña nueva. Sin `noopener` a propósito: así
      // la pestaña hereda el sessionStorage y conserva ese origen.
      recordarOrigenCurso();
      window.open(curso.cursoLink, "_blank");
    } else window.open(STRIPE_PAYMENT_LINK, "_blank");
  };
  // El precio se muestra con la convención de cada idioma: «19,90 €» en español,
  // «€19.90» en inglés. La moneda es la misma (los cobra Stripe en euros).
  const formatPrecio = (precio: number | null) =>
    precio === null
      ? t("curso.accesoLibre")
      : idioma === "es"
      ? `${precio.toFixed(2).replace(".", ",")} €`
      : `€${precio.toFixed(2)}`;

  const nLecciones =
    curso.modulos?.reduce((a, m) => a + m.submodules.length, 0) ??
    curso.numLecciones ?? 0;
  const nEjercicios = (curso.modulos ?? []).reduce(
    (a, m) => a + m.submodules.reduce((b, s) => b + (s.tipo === "test" ? (s.ejercicios?.length ?? 0) : 0), 0),
    0,
  );
  const tShadow = `0 1px 4px ${bgColor}, 0 0 10px ${bgColor}, 0 0 22px ${bgColor}`;

  const conBordeChoco = nom === neuropsicologiaNom || nom === nutricionNom || nom === ayurvedaNom;

  return (
    <Flex
      role="group"
      direction="column"
      position="relative"
      w="100%"
      h="100%"
      borderRadius="2xl"
      overflow="hidden"
      bg={bgColor}
      // Psicología y Alimentación: borde chocolate fino y sin halo, como el resto de sus cajas.
      border={conBordeChoco ? `1px solid ${FONDO_PAGINA_TURQUESA}` : undefined}
      boxShadow={conBordeChoco ? "none" : `0 0 24px ${color}40, 0 0 60px ${color}22`}
    >
      {/* Fondo propio de la disciplina (con su color real, sin velo) */}
      {hasDisciplinaBg(nom) && <DisciplinaBgLayer nom={nom} borderRadius="2xl" />}

      {/* Foto del curso a sangre — ocupa toda la parte de arriba de la tarjeta
          (ancho completo, sin margen ni borde; las esquinas superiores las
          redondea el overflow:hidden de la tarjeta). */}
      <Box
        position="relative"
        zIndex={1}
        w="100%"
        flexShrink={0}
        overflow="hidden"
        sx={{ aspectRatio: proporcionFoto }}
      >
        {hayFoto ? (
          <>
            <Image src={curso.foto} alt={curso.titulo} w="100%" h="100%" objectFit="cover" display="block"
                   loading={prioritaria ? "eager" : "lazy"}
                   onLoad={() => setFotoOk(true)}
                   onError={() => setFotoFallo(true)}
                   opacity={fotoOk ? 1 : 0}
                   transition="opacity 0.5s ease, transform 0.9s cubic-bezier(0.22,1,0.36,1)"
                   _groupHover={{ transform: "scale(1.05)" }} />
            {!fotoOk && (
              <Box position="absolute" inset="0" display="flex" alignItems="center" justifyContent="center">
                <LifeLoader color={color} size={{ base: "52px", md: "60px" }} />
              </Box>
            )}
          </>
        ) : (
          /* Sin portada: en su sitio, el icono de la disciplina y el NOMBRE del
             curso (que normalmente lo lleva la propia foto), sobre el fondo de
             la disciplina que ya pinta la tarjeta. */
          <Flex position="absolute" inset="0" direction="column" align="center" justify="center"
                gap={{ base: 2, md: 3 }} px={{ base: 5, md: 7 }} textAlign="center">
            <Box opacity={0.9}>{curso.icon}</Box>
            <Text color={color} fontWeight="700" fontSize={{ base: "lg", md: "xl" }} lineHeight="1.25"
                  letterSpacing="0.02em" style={{ textShadow: tShadow }}>
              {curso.titulo}
            </Text>
          </Flex>
        )}
      </Box>

      {/* Contenido */}
      <Flex direction="column" position="relative" zIndex={1} flex="1" px={{ base: 4, md: 5 }} pt={{ base: 3, md: 4 }} pb={{ base: 4, md: 5 }} gap={{ base: 3, md: 3 }}>
        {/* Descripción (secundaria) */}
        <Text
          color={color}
          fontSize={{ base: "xs", md: "sm" }}
          lineHeight={{ base: "1.6", md: "1.55" }}
          letterSpacing="0.01em"
          textAlign="center"
          opacity={0.9}
          style={{ textShadow: tShadow }}
        >
          {curso.descripcion}
        </Text>

        {/* N lecciones — abre un popup discreto con módulos y submódulos */}
        <Box>
          <Flex
            as="button"
            w="100%"
            align="center"
            justify="center"
            px={{ base: 4, md: 4 }}
            py={{ base: 2, md: 2.5 }}
            borderRadius="lg"
            bg="rgba(255,255,255,0.08)"
            border={`1px solid ${color}33`}
            sx={{ backdropFilter: "blur(8px)" }}
            cursor="pointer"
            onClick={() => setLeccionesOpen(true)}
            transition="background 0.2s"
            _hover={{ bg: "rgba(255,255,255,0.14)" }}
          >
            <Text color={color} fontSize={{ base: "xs", md: "sm" }} fontWeight="600" letterSpacing="0.03em" opacity={0.9} style={{ textShadow: tShadow }}>
              {nLecciones} {t(nLecciones === 1 ? "curso.leccion" : "curso.lecciones")}
              {nEjercicios > 0 && ` · ${nEjercicios} ${t(nEjercicios === 1 ? "curso.ejercicio" : "curso.ejercicios")}`}
            </Text>
          </Flex>
        </Box>

        {/* Popup discreto de contenido — solo para ubicar al usuario. Se cierra
            fácilmente (botón ✕, click fuera o Esc). */}
        <Modal isOpen={leccionesOpen} onClose={() => setLeccionesOpen(false)} isCentered scrollBehavior="inside" size={{ base: "xs", md: "md" }}>
          <ModalOverlay bg="rgba(0,0,0,0.45)" sx={{ backdropFilter: "blur(2px)" }} />
          <ModalContent
            bg={bgColor}
            borderRadius="2xl"
            border={`1px solid ${color}44`}
            boxShadow={`0 10px 40px rgba(0,0,0,0.45), 0 0 24px ${color}33`}
            overflow="hidden"
            maxH="80vh"
            mx={4}
          >
            {hasDisciplinaBg(nom) && <DisciplinaBgLayer nom={nom} borderRadius="2xl" />}
            <ModalCloseButton color={color} zIndex={2} />

            {/* Cabecera fija: título + minidescripción (1 frase) y separación horizontal */}
            <Box position="relative" zIndex={1} px={{ base: 5, md: 7 }} pt={{ base: 5, md: 6 }} pb={3}>
              <Text color={color} fontWeight="700" fontSize={{ base: "sm", md: "md" }} letterSpacing="0.12em" textTransform="uppercase" pr={6} style={{ textShadow: tShadow }}>
                {t("curso.contenido")}
              </Text>
              <Text color={color} opacity={0.8} fontSize={{ base: "xs", md: "sm" }} fontStyle="italic" lineHeight="1.5" mt={2} pr={6} style={{ textShadow: tShadow }}>
                {curso.descripcionContenido || curso.descripcion}
              </Text>
            </Box>
            <Divider position="relative" zIndex={1} borderColor={`${color}33`} opacity={1} />

            {/* Cuerpo con scroll vertical */}
            <ModalBody
              position="relative"
              zIndex={1}
              px={{ base: 5, md: 7 }}
              py={{ base: 5, md: 6 }}
              sx={{
                "&::-webkit-scrollbar": { width: "6px" },
                "&::-webkit-scrollbar-thumb": { background: `${color}44`, borderRadius: "9999px" },
                "&::-webkit-scrollbar-track": { background: "transparent" },
              }}
            >
              {(curso.modulos ?? []).map((mod, mi) => (
                <Box key={mi} mb={mi < (curso.modulos!.length - 1) ? 4 : 0}>
                  <Text color={color} fontWeight="700" fontSize={{ base: "xs", md: "sm" }} letterSpacing="0.06em" textTransform="uppercase" mb={2} opacity={0.95} style={{ textShadow: tShadow }}>
                    {mod.title}
                  </Text>
                  <Flex direction="column" gap={1.5} pl={3}>
                    {mod.submodules.map((sub, si) => (
                      <Flex key={si} align="center" gap={2.5}>
                        <Box w="4px" h="4px" borderRadius="full" bg={color} flexShrink={0} opacity={0.8} />
                        <Text color={color} opacity={0.85} fontSize={{ base: "xs", md: "sm" }} lineHeight="1.5" style={{ textShadow: tShadow }}>{sub.nom}</Text>
                      </Flex>
                    ))}
                  </Flex>
                </Box>
              ))}
              {(!curso.modulos || curso.modulos.length === 0) && (
                <Text color={color} opacity={0.8} fontStyle="italic" fontSize="xs" style={{ textShadow: tShadow }}>{t("comun.proximamente")}</Text>
              )}
            </ModalBody>
          </ModalContent>
        </Modal>

        {/* Precio (izquierda) + botón Comenzar/Pagar (derecha) — secundarios,
            compactos: el protagonista es la foto. */}
        <Flex align="center" justify={sinAccesoLibre && curso.precio === null ? "center" : "space-between"} gap={3} mt="auto" pt={1} flexWrap="wrap">
          {!(sinAccesoLibre && curso.precio === null) && (
          <Text
            color={color}
            fontSize={{ base: "lg", md: "xl" }}
            fontWeight="700"
            lineHeight="1"
            style={{ textShadow: tShadow }}
          >
            {formatPrecio(curso.precio)}
          </Text>
          )}
          <Box
            as="button"
            onClick={handleAcceder}
            color={bgColor}
            bg={color}
            fontFamily="'EB Garamond', serif"
            fontWeight="700"
            fontSize={{ base: "sm", md: "md" }}
            letterSpacing="0.06em"
            px={{ base: 5, md: 6 }}
            py="9px"
            borderRadius="full"
            cursor="pointer"
            flexShrink={0}
            _hover={{ opacity: 0.9, transform: "translateY(-1px)" }}
            transition="all 0.2s"
            boxShadow={`0 3px 14px rgba(0,0,0,0.35), 0 0 16px ${color}55`}
          >
            {t(curso.precio === null ? "curso.comenzar" : "curso.pagar")} →
          </Box>
        </Flex>
      </Flex>
    </Flex>
  );
}

export default CursoCardDetalle;
