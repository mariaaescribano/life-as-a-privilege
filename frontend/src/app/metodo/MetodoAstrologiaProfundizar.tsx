import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Box, Flex, Text } from "@chakra-ui/react";
import axios from "axios";
import SiteHeader from "../../components/global/SiteHeader";
import SiteFooter from "../../components/global/Footer";
import { RecorridoLoading } from "../../components/metodo/RecorridoLoading";
import { MetodoStepHeader } from "../../components/metodo/MetodoStepHeader";
import { Glifo } from "../../components/metodo/Glifo";
import { cuerpoByKey, soloClavesPlaneta, type CuerpoKey } from "../../components/metodo/astrologiaData";
import { getTextoSigno, getTextoCasa } from "../../components/metodo/astrologiaTextos";
import { useOverridesRemotos } from "../../data/astrologiaOverridesRemotos";
import { MARMOL_IMG } from "../../components/metodo/SpaceBg";
import { useImagesReady } from "../../hooks/useImagesReady";
import { BotonCompania } from "../../components/global/BotonCompania";
import { Reveal } from "../../components/global/Reveal";
import { API_URL, astrologiaBg, astrologiaNom, astrologiaTxt } from "../../GlobalVariables";
import { useT } from "../../i18n";

/* Fondo espacial reutilizado */
const SpaceBg = ({ overlay = "rgba(8,13,30,0.25)" }: { overlay?: string }) => (
  <Box
    position="absolute"
    inset="0"
    pointerEvents="none"
    overflow="hidden"
    borderRadius="inherit"
    style={{
      background:
        "radial-gradient(ellipse at 30% 20%, #2a1b5c 0%, #14143a 45%, #050816 100%)",
    }}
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
      style={{ objectFit: "cover", objectPosition: "center", opacity: 1 }}
    />
    <Box position="absolute" inset="0" style={{ background: overlay }} />
  </Box>
);

// Renderiza el mini-formato de los arquetipos: **negrita** (con el color del planeta), *cursiva* y una
// línea con --- que dibuja una raya fina. Conserva los saltos de línea originales (gracias al
// whiteSpace: "pre-wrap" del Text contenedor).
const esRaya = (linea: string) => /^(-\s*){3,}$/.test(linea.trim());

function renderConNegritas(texto: string, color: string): React.ReactNode {
  const lineas = texto.split("\n");
  const salida: React.ReactNode[] = [];
  lineas.forEach((linea, n) => {
    if (esRaya(linea)) {
      salida.push(
        <span
          key={`r${n}`}
          aria-hidden
          style={{ display: "block", width: "42%", height: 1, margin: "1.1em auto", background: `${color}88`, boxShadow: `0 0 8px ${color}55` }}
        />,
      );
      return;
    }
    const partes = linea.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*)/g);
    partes.forEach((parte, i) => {
      if (/^\*\*[^*]+\*\*$/.test(parte)) {
        salida.push(
          <span key={`${n}-${i}`} style={{ fontWeight: 700, color, textShadow: `0 0 8px ${color}55` }}>
            {parte.slice(2, -2)}
          </span>,
        );
      } else if (/^\*[^*\n]+\*$/.test(parte)) {
        salida.push(<em key={`${n}-${i}`} style={{ fontStyle: "italic" }}>{parte.slice(1, -1)}</em>);
      } else if (parte) {
        salida.push(<React.Fragment key={`${n}-${i}`}>{parte}</React.Fragment>);
      }
    });
    // El salto de línea de después, salvo si lo que sigue es una raya (que ya es un bloque) o es la última.
    if (n < lineas.length - 1 && !esRaya(lineas[n + 1])) salida.push("\n");
  });
  return salida;
}

export default function MetodoAstrologiaProfundizar() {
  const t = useT();
  const navigate = useNavigate();
  const { planetaKey, campo } = useParams<{ planetaKey: string; campo: "signo" | "casa" }>();
  const cuerpo = cuerpoByKey(planetaKey || "");

  // Guardamos la promesa del PATCH para esperarla al volver a planetas
  const profundizadoPromise = useRef<Promise<void> | null>(null);
  const [loading, setLoading] = useState(true);
  const [valor, setValor] = useState<{ signo?: string; casa?: number }>({});
  // Los textos editados desde /admin viven en la BD: al llegar, esto provoca el
  // re-render para que getTextoSigno/getTextoCasa devuelvan ya la versión nueva.
  const overridesListos = useOverridesRemotos();
  const fotosListas = useImagesReady([MARMOL_IMG]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");
    if (!userId || !token) { navigate("/welcome"); return; }
    if (!cuerpo) { navigate("/metodo/astrologia/planetas", { replace: true }); return; }

    // Carga el estado actual y, si hace falta, marca este apartado como profundizado.
    profundizadoPromise.current = (async () => {
      try {
        const res = await axios.get(`${API_URL}/metodo-astrologia/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        // Solo claves de planeta (no arrastrar el progreso de lectura del JSONB).
        const data = soloClavesPlaneta(res.data?.data) as Record<string, any>;
        const existente = data[cuerpo.key] || {};
        setValor({ signo: existente.signo, casa: existente.casa });

        const flag = campo === "signo" ? "profundizadoSigno" : "profundizadoCasa";
        if (!existente[flag]) {
          const nextData = {
            ...data,
            [cuerpo.key]: { ...existente, [flag]: true },
          };
          await axios.patch(
            `${API_URL}/metodo-astrologia/${userId}`,
            { data: nextData },
            { headers: { Authorization: `Bearer ${token}` } },
          );
        }
      } catch {
        // Silencioso: si BD falla, el flag no se persiste pero la UI sigue
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const volverAPlanetas = async () => {
    // Espera a que el PATCH de profundizado termine antes de navegar,
    // para que la página de planetas vea el flag al recargar datos.
    if (profundizadoPromise.current) {
      try { await profundizadoPromise.current; } catch { /* ignore */ }
    }
    navigate("/metodo/astrologia/planetas");
  };

  if (loading || !fotosListas || !overridesListos) {
    return <RecorridoLoading />;
  }
  if (!cuerpo) return null;

  const esSigno = campo === "signo";
  const titulo = esSigno
    ? `Astrología: ${cuerpo.label}`
    : `Astrología: ${cuerpo.label} Casa`;

  // Recupera el texto guardado para el signo/casa elegido por el usuario
  const textoMostrado = esSigno
    ? (valor.signo ? getTextoSigno(cuerpo.key, valor.signo) : null)
    : (valor.casa != null ? getTextoCasa(cuerpo.key, valor.casa) : null);

  return (
    <Box minH="100vh" display="flex" flexDirection="column" bg="#F0DCC0" fontFamily="'EB Garamond', serif">
      <SiteHeader variant="private" />

      <Flex flex="1" justify="center" px={{ base: 5, md: 10, lg: 16 }} pt={{ base: 8, md: 12 }} pb={{ base: 28, md: 36 }}>
        <Flex direction="column" align="center" w="100%" maxW="850px" gap={6}>

          {/* ── Header con icono del planeta ── */}
          <Reveal direction="down" distance={16} duration={0.6} w="100%" display="flex" justifyContent="center">
            <MetodoStepHeader
              icon={<Glifo symbol={cuerpo.symbol} color={cuerpo.color} size={42} />}
              title={titulo}
              bgColor={`${cuerpo.color}1f`}
              color={cuerpo.color}
              space
              mb={0}
              prev={{ label: "← Volver a planetas", onClick: () => { void volverAPlanetas(); } }}
            />
          </Reveal>

          {/* ── Box con el texto profundo (fondo estrellado) ──
                Su parte alta ya se ve al cargar: entra al montar. */}
          <Reveal
            direction="up"
            distance={30}
            scaleFrom={0.97}
            delay={0.12}
            duration={0.7}
            position="relative"
            w="100%"
            borderRadius="2xl"
            overflow="hidden"
            border={`1px solid ${cuerpo.color}55`}
            boxShadow={`0 0 28px ${cuerpo.color}33, 0 0 72px ${cuerpo.color}1f`}
          >
            <SpaceBg overlay="rgba(8,13,30,0.38)" />

            <Box position="relative" zIndex={1} px={{ base: 7, md: 12 }} py={{ base: 9, md: 12 }}>
              {textoMostrado ? (
                <Text
                  color={`${cuerpo.color}e6`}
                  fontSize={{ base: "lg", md: "xl" }}
                  lineHeight="1.9"
                  letterSpacing="0.015em"
                  textAlign="left"
                  style={{
                    whiteSpace: "pre-wrap",
                    textShadow: `0 0 8px ${cuerpo.color}77, 0 0 20px ${cuerpo.color}44`,
                  }}
                >
                  {renderConNegritas(textoMostrado, cuerpo.color)}
                </Text>
              ) : (
                <Text
                  color={`${cuerpo.color}aa`}
                  fontSize={{ base: "md", md: "lg" }}
                  lineHeight="1.8"
                  letterSpacing="0.015em"
                  fontStyle="italic"
                  textAlign="center"
                >
                  {t("metodo.astro.profundizarSinTexto")}
                </Text>
              )}
            </Box>
          </Reveal>

        </Flex>
      </Flex>

      <BotonCompania color={astrologiaTxt} bgColor={astrologiaBg} disciplinaNom={astrologiaNom} llamadaTitulo={t("metodo.astro.reservaLlamada")} />
      <SiteFooter />
    </Box>
  );
}

// Re-export para que TS no marque CuerpoKey como muerto si se requiere en el futuro
export type { CuerpoKey };
