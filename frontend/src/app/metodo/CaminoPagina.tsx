// El CAMINO de una disciplina (/camino/<slug>): todas sus páginas como cajitas
// unidas por flechas, para ver de un vistazo por dónde se va y qué queda. Es lo
// primero que ve la persona al pulsar una disciplina. Las páginas abiertas se
// pulsan; las que aún abre María salen con candado. María (panel de admin
// desbloqueado) entra a donde quiera.
//
// De arriba abajo: el header de la casa (icono + nombre con la foto de la
// disciplina), una frase épica de bienvenida a esa disciplina (sin barra de avance:
// la persona no necesita medirse) y el camino.
import React, { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { Box, Flex, Text } from "@chakra-ui/react";
import SiteHeader from "../../components/global/SiteHeader";
import SiteFooter from "../../components/global/Footer";
import { CaminoCargando } from "../../components/metodo/CaminoCargando";
import { Reveal } from "../../components/global/Reveal";
import { MetodoStepHeader } from "../../components/metodo/MetodoStepHeader";
import { rutaHome } from "../../api/sesion";
import { useT, type ClaveTexto } from "../../i18n";
import { nombreDisciplina } from "../../i18n/nombreDisciplina";
import { esMariaMirando, personaActiva } from "../../api/persona";
import { claveDeSlug } from "../../data/camino";
import { disciplinaByKey } from "../../data/adminDisciplinas";
import { FONDO_PAGINA_TURQUESA } from "../../GlobalVariables";
import CaminoDisciplina from "../../components/metodo/CaminoDisciplina";

export default function CaminoPagina() {
  const { disciplina } = useParams();
  const clave = claveDeSlug(disciplina);
  const t = useT();
  const [cargando, setCargando] = useState(true);
  const listo = !cargando;
  // EL ORDEN DE ENTRADA, uno detrás de otro: 0 = el header; 1 = la frase (cuando el header ha
  // acabado de entrar y de escribir su título); 2 = el camino.
  const reducir = useReducedMotion();
  const [fase, setFase] = useState(0);
  useEffect(() => {
    if (!listo) return;
    if (reducir) { setFase(2); return; }
    if (fase >= 2) return;
    const id = window.setTimeout(() => setFase((f) => f + 1), fase === 0 ? 1200 : 200);
    return () => window.clearTimeout(id);
  }, [listo, fase, reducir]);

  if (!clave) return <Navigate to={rutaHome()} replace />;
  const disc = disciplinaByKey(disciplina === "medicinachina" ? "tcm" : disciplina ?? "");
  const tinta = FONDO_PAGINA_TURQUESA;
  // Hasta tener el camino no se pinta nada de la página: solo el header de la casa
  // y, en el centro, el loader de ESTA disciplina (nada de mandala genérico ni de cabecera que
  // entra por su cuenta).

  return (
    // En ordenador, el camino se ve como con un 110 % de zoom (todo un pelín más grande); en móvil, a su tamaño.
    <Box minH="100vh" display="flex" flexDirection="column" bg="#F0DCC0" fontFamily="'EB Garamond', serif"
         sx={{ "@media (min-width: 768px)": { zoom: 1.1 } }}>
      {/* Mientras carga, la MISMA pantalla que la descarga de la página (header + loader). */}
      {!listo && <Box position="fixed" inset={0} zIndex={5}><CaminoCargando txt={disc?.txt} /></Box>}
      <SiteHeader variant="private" />

      <Flex flex="1" direction="column" align="center" px={{ base: 4, md: 8 }} pt={{ base: 8, md: 12 }} pb={{ base: 10, md: 14 }}
            display={listo ? "flex" : "none"}>
        {disc && listo && (
          <Reveal direction="down" distance={18} duration={0.7} w="100%" maxW="850px">
            <MetodoStepHeader
              // Astrología va sin icono (Psicoeducación lo lleva a la izquierda del título) en el header del camino.
              icon={disciplina === "astrologia" ? null : <disc.Icon size={{ base: "40px", md: "52px" }} />}
              // La persona de lectura ve en el título a qué ha venido: «Astrología · Tu Carta Astral».
              title={disciplina === "psicologia" ? t("disciplina.psicologia") : disciplina === "astrologia" ? t("metodo.astro.paso.introduccion") : nombreDisciplina(disc.nombre)}
              nom={disc.nombre}
              bgColor={`${disc.bg}dd`}
              color={disc.txt}
              fondoFoto={disciplina === "astrologia" ? "/img/fondos/astrologia-marmol.webp" : undefined}
              mb={0}
              hideCursos
            />
          </Reveal>
        )}

        {/* Frase bajo el header. Fuera de las cajas: turquesa oscuro y sin sombra de texto.
            Astrología lleva siempre la de la lectura; el resto, su frase épica de bienvenida. */}
        {listo && fase >= 1 && (
          <Reveal direction="up" distance={14} duration={0.6} w="100%" maxW="680px" mt={{ base: 8, md: 10 }} mb={{ base: 10, md: 14 }}>
            <Text color={tinta} fontSize={{ base: "lg", md: "xl" }} lineHeight="1.8" textAlign="center" fontStyle="italic">
              {disciplina === "astrologia"
                ? t("metodo.camino.astro.lectura", { nombre: (localStorage.getItem("name") ?? "").trim().split(/\s+/)[0] ?? "" })
                : t(`metodo.camino.epica.${clave}` as ClaveTexto)}
            </Text>
          </Reveal>
        )}

        {/* María, dentro del camino de la persona, ve además los botones para abrirle pasos. */}
        <Box w="100%"><CaminoDisciplina mostrar={fase >= 2} clave={clave} userId={personaActiva()?.id} esAdmin={esMariaMirando()} onCargando={setCargando} /></Box>
      </Flex>

      <SiteFooter />
    </Box>
  );
}
