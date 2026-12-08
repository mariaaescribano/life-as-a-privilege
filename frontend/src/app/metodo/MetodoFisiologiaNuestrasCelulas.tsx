import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Flex, SimpleGrid, useBreakpointValue } from "@chakra-ui/react";
import axios from "axios";
import { getUserMe } from "../../api/userMe";
import SiteHeader from "../../components/global/SiteHeader";
import SiteFooter from "../../components/global/Footer";
import { FisiologiaLoading } from "../../components/metodo/comicLoaders";
import { MetodoStepHeader } from "../../components/metodo/MetodoStepHeader";
import { IndiceFisiologia } from "../../components/metodo/IndiceFisiologia";
import { BotonCompania } from "../../components/global/BotonCompania";
import { BotonPaso } from "../../components/metodo/BotonPaso";
import { CelulaCard, CelulaModal } from "../../components/metodo/celulasUi";
import { Reveal } from "../../components/global/Reveal";
import { precargarImagenes } from "../../hooks/usePrecargarImagenes";
import { useCelulas } from "../../hardCoded/espacio/useCelulas";
import type { Celula } from "../../hardCoded/espacio/CelulasCuerpoData";
import { API_URL, fisiologiaBg, fisiologiaNom, fisiologiaTxt, FisiologiaIcon, noSelectSx } from "../../GlobalVariables";
import { useT } from "../../i18n";

// Misma clave que usa «Los órganos» y el popup antiguo: lo descubierto se comparte.
const VISTAS_KEY = "celulas_vistas";

// ─────────────────────────────────────────────────────────────────────────
// NUESTRAS CÉLULAS · paso 7/11 (/metodo/fisiologia/nuestras-celulas).
// Todas las células de «Nuestras células» (antes un popup) en una página:
// rejilla de tarjetas y, al pulsar una, su ficha con flechas.
// ─────────────────────────────────────────────────────────────────────────
export default function MetodoFisiologiaNuestrasCelulas() {
  const t = useT();
  const navigate = useNavigate();
  const celulas = useCelulas();
  const columnas = useBreakpointValue({ base: 2, md: 4 }) ?? 2;
  const [loading, setLoading] = useState(true);
  const [celula, setCelula] = useState<Celula | null>(null);
  const [yaVista, setYaVista] = useState(false);
  const [vistas, setVistas] = useState<Set<string>>(new Set());
  const dataRef = useRef<Record<string, any>>({});

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");
    if (!userId || !token) { navigate("/welcome"); return; }
    (async () => {
      try {
        const me = await getUserMe();
        if (!me.data?.fisiologia_suscrito) { navigate("/metodo/fisiologia"); return; }
        try {
          const r = await axios.get(`${API_URL}/metodo-fisiologia/${userId}`, { headers: { Authorization: `Bearer ${token}` } });
          dataRef.current = r.data?.data && typeof r.data.data === "object" ? r.data.data : {};
          const g = dataRef.current[VISTAS_KEY];
          if (Array.isArray(g)) setVistas(new Set(g.map(String)));
        } catch { /* sin fila todavía */ }
        await precargarImagenes(celulas.map((c) => encodeURI(c.foto)));
      } catch { navigate("/metodo/fisiologia"); return; }
      finally { setLoading(false); }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  const verCelula = (c: Celula) => {
    setYaVista(vistas.has(c.id));
    setCelula(c);
    if (vistas.has(c.id)) return;
    const next = new Set(vistas);
    next.add(c.id);
    setVistas(next);
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");
    if (!userId || !token) return;
    const data = { ...dataRef.current, [VISTAS_KEY]: Array.from(next) };
    dataRef.current = data;
    axios.patch(`${API_URL}/metodo-fisiologia/${userId}`, { data }, { headers: { Authorization: `Bearer ${token}` } })
      .catch(() => { /* se reintenta la próxima vez */ });
  };

  if (loading) return <FisiologiaLoading />;

  const irOrganos = () => navigate("/metodo/fisiologia/todas-tus-celulas");

  return (
    <Box minH="100vh" display="flex" flexDirection="column" bg="#F0DCC0" fontFamily="'EB Garamond', serif" sx={noSelectSx}>
      <SiteHeader variant="private" />

      <Flex flex="1" justify="center" px={{ base: 5, md: 10, lg: 16 }} pt={{ base: 8, md: 12 }} pb={{ base: 28, md: 36 }}>
        <Flex direction="column" align="center" w="100%" maxW="1100px" gap={7}>

          <Reveal direction="down" distance={16} duration={0.6} w="100%" display="flex" justifyContent="center">
            <MetodoStepHeader
              icon={<FisiologiaIcon size={{ base: "40px", md: "56px" }} />}
              title={t("fisioPortada.boton")}
              pageLabel="7/11"
              compact
              bgColor={`${fisiologiaBg}dd`}
              color={fisiologiaTxt}
              nom={fisiologiaNom}
              mb={0}
              prev={{ label: `← ${t("fisiologia.celula.titulo")}`, onClick: () => navigate("/metodo/fisiologia/celula") }}
              next={{ label: `${t("fisiologia.losOrganos.titulo")} →`, onClick: irOrganos }}
            />
          </Reveal>

          <SimpleGrid columns={{ base: 2, md: 4 }} spacing={{ base: 4, md: 6 }} w="100%">
            {celulas.map((c, i) => (
              <Reveal key={c.id} inView once amount={0.2} direction="up" distance={30} scaleFrom={0.96}
                      duration={0.8} delay={0.1 + (i % columnas) * 0.12} display="flex">
                <Box w="100%"><CelulaCard celula={c} visto={vistas.has(c.id)} onClick={() => verCelula(c)} /></Box>
              </Reveal>
            ))}
          </SimpleGrid>

          <BotonPaso label={t("fisiologia.losOrganos.titulo")} onClick={irOrganos}
                     nom={fisiologiaNom} color={fisiologiaTxt} bg={fisiologiaBg} />
        </Flex>
      </Flex>

      {celula && (
        <CelulaModal celula={celula} celulas={celulas} leida={yaVista}
                     onSelect={verCelula} onClose={() => setCelula(null)} />
      )}

      <IndiceFisiologia />
      <BotonCompania color={fisiologiaTxt} bgColor={fisiologiaBg} disciplinaNom={fisiologiaNom} />
      <SiteFooter />
    </Box>
  );
}
