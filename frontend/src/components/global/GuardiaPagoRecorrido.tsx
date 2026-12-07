// GuardiaPagoRecorrido.tsx — nadie entra en una disciplina que no esté abierta.
//
// OJO: YA NO HAY PAGO. Una disciplina se abre cuando María la desbloquea (`<scope>_suscrito`); si no
// está abierta, esto devuelve a /home sin ningún box de pago. El texto de abajo es el de cuando sí lo había.
//
// El pago tiene que salir en /home, ANTES de meterse, nunca dentro de la
// disciplina. En /home los círculos ya lo hacen así, pero a una disciplina se
// llega también por otros caminos: la portada «El Recorrido», las
// presentaciones /d/, el botón «Continuar», el header, una URL pegada… Este
// guardia vigila TODAS las rutas /metodo/<disciplina>/… en un solo sitio: si
// esa disciplina no está pagada, devuelve a /home?entrar=<scope>, y Home abre
// ahí su box de pago.
//
// Mientras comprueba, tapa la página con la pantalla de carga de la casa: así
// no llega a verse la disciplina (ni su propio pago) antes de volver a /home.
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Box } from "@chakra-ui/react";
import { getUserMe } from "../../api/userMe";
import { LifeLoading } from "./LifeLoading";
import { FisiologiaLoading } from "../metodo/comicLoaders";
import { esMariaMirando } from "../../api/persona";

/** Prefijo de ruta → scope de la disciplina (el de `<scope>_suscrito`). */
const SCOPE_POR_RUTA: [string, string][] = [
  ["/metodo/astrologia", "metodo"],
  ["/metodo/psicologia", "psicologia"],
  ["/metodo/ayurveda", "ayurveda"],
  ["/metodo/tcm", "tcm"],
  ["/metodo/fisiologia", "fisiologia"],
  ["/metodo/nutricion", "nutricion"],
  ["/metodo/cabala", "cabala"],
  ["/metodo/cultura", "cultura"],
  // El camino de cada disciplina (/camino/<slug>) se guarda igual que la disciplina.
  ["/camino/astrologia", "metodo"],
  ["/camino/psicologia", "psicologia"],
  ["/camino/ayurveda", "ayurveda"],
  ["/camino/tcm", "tcm"],
  ["/camino/fisiologia", "fisiologia"],
  ["/camino/nutricion", "nutricion"],
  ["/camino/cabala", "cabala"],
  ["/camino/cultura", "cultura"],
];

// Astrología, aunque no esté abierta: su camino, la entrada y los tres primeros pasos (Bienvenida, Historia y Explicación)
// son para todo el mundo. Lo demás lo abre María.
const SIEMPRE_ABIERTAS = [
  "/camino/astrologia",
  "/metodo/astrologia",
  "/metodo/astrologia/origen",
  "/metodo/astrologia/bienvenida",
  "/metodo/astrologia/historia",
  "/metodo/astrologia/explicacion",
];

function scopeDeRuta(pathname: string): string | null {
  const p = pathname.toLowerCase().replace(/\/+$/, "");
  if (SIEMPRE_ABIERTAS.includes(p)) return null;
  const hit = SCOPE_POR_RUTA.find(([pre]) => p === pre || p.startsWith(`${pre}/`));
  return hit ? hit[1] : null;
}

// Lo que ya se sabe PAGADO en esta visita (y de qué cuenta). Solo se guarda el
// «sí»: un «no» se vuelve a preguntar siempre, porque puede que acabe de pagar.
let pagadas: { uid: string | null; scopes: Set<string> } = { uid: null, scopes: new Set() };

export function GuardiaPagoRecorrido() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const scope = scopeDeRuta(pathname);
  const [comprobando, setComprobando] = useState(false);

  useEffect(() => {
    if (!scope) { setComprobando(false); return; }
    // María (el panel desbloqueado, o dentro de la cuenta de una persona) entra a donde quiera, sin «pagar» nada.
    if (esMariaMirando()) { setComprobando(false); return; }
    let uid: string | null = null;
    try { uid = localStorage.getItem("userId"); } catch { /* modo privado */ }
    // Sin sesión: de eso ya se encargan las propias páginas (→ /welcome).
    if (!uid) { setComprobando(false); return; }
    if (pagadas.uid !== uid) pagadas = { uid, scopes: new Set() };
    if (pagadas.scopes.has(scope)) { setComprobando(false); return; }

    let vivo = true;
    setComprobando(true);
    // Siempre FRESCO: un «no pagado» hay que re-preguntarlo (puede que acabe de
    // pagar). De paso, esta petición deja la caché de getUserMe() recién puesta
    // y las páginas de la disciplina ya no repiten el viaje.
    getUserMe({ fresca: true })
      .then(({ data }) => {
        for (const [k, v] of Object.entries(data ?? {})) {
          if (k.endsWith("_suscrito") && v === true) pagadas.scopes.add(k.slice(0, -"_suscrito".length));
        }
        if (!vivo) return;
        if (pagadas.scopes.has(scope)) setComprobando(false);
        else navigate("/home", { replace: true });
      })
      // Sin red o servidor caído: no se bloquea. Las páginas siguen teniendo
      // su propia comprobación detrás.
      .catch(() => { if (vivo) setComprobando(false); });
    return () => { vivo = false; };
  }, [scope, navigate]);

  if (!comprobando) return null;
  return (
    <Box position="fixed" inset={0} zIndex={2000}>
      {scope === "fisiologia" ? <FisiologiaLoading /> : <LifeLoading variant="private" />}
    </Box>
  );
}
