// ─────────────────────────────────────────────────────────────────────────
// PDF del cuestionario «¿Cómo estás de verdad?» (/cierre-2026): «Tu resumen personal».
//
// UNA página, para la propia persona, pensada para guardarlo y volver a él más adelante («Guárdalo y
// vuelve en 2027») y comparar cómo estaba al cerrar 2026. Papel beige de la casa con un degradado muy
// suave, letra marrón chocolate, iconos de línea dibujados con vectores y, abajo, la invitación a
// escribir a María por Instagram o WhatsApp (los dos botones son enlaces pulsables).
//
// Recibe los textos ya traducidos (no sabe nada de i18n ni de las preguntas) y solo pinta lo que la
// persona ha contestado. Se carga con `await import(...)` al pulsar el botón: arrastra jsPDF y la
// tipografía embebida, y no tienen por qué pesar al entrar en el cuestionario.
// ─────────────────────────────────────────────────────────────────────────
import jsPDF from "jspdf";
import { registerEbGaramond, GARAMOND } from "../fonts/ebGaramond";
import { blindarFuente } from "./glifos";
import { conAlfa, poligono, polar, puntosArco, type Punto, type RGB } from "./formas";

export interface CierrePdfBloque {
  /** «Cómo te sientes». */
  titulo: string;
  /** Una línea por pregunta contestada de ese bloque (el texto de la opción elegida). */
  respuestas: string[];
}

export interface CierrePdfOpts {
  titulo: string;
  subtitulo: string;
  intro: string;
  /** «Tu respuesta:». */
  etiquetaRespuesta: string;
  bloques: CierrePdfBloque[];
  panel: { titulo: string; texto: string };
  cta: { titulo: string; texto: string };
  instagram: { texto: string; url: string };
  whatsapp: { texto: string; url: string };
  pie: string;
  archivo: string;
}

const TINTA: RGB = [59, 36, 24];       // #3B2418
const SUAVE: RGB = [112, 84, 66];
const ARENA: RGB = [226, 205, 182];    // panel y brochazo
const CIRCULO: RGB = [233, 215, 195];  // fondo de los iconos
const BLANCO_CALIDO: RGB = [251, 245, 236];

const W = 210;
const H = 297;
const M = 16;

/** El papel: beige de la casa con un degradado vertical y dos luces suaves, como un lienzo (JPEG). */
function papel(): string {
  const c = document.createElement("canvas");
  c.width = 840; c.height = 1188;
  const g = c.getContext("2d")!;
  const v = g.createLinearGradient(0, 0, 0, c.height);
  v.addColorStop(0, "#f6e8d6");
  v.addColorStop(0.55, "#f0dcc0");
  v.addColorStop(1, "#ead2b6");
  g.fillStyle = v;
  g.fillRect(0, 0, c.width, c.height);
  const luz = (x: number, y: number, r: number, color: string) => {
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, color);
    rg.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = rg;
    g.fillRect(0, 0, c.width, c.height);
  };
  luz(120, 80, 420, "rgba(190,150,110,0.20)");   // sombra suave arriba a la izquierda
  luz(720, 1090, 460, "rgba(255,250,240,0.35)"); // luz abajo a la derecha
  return c.toDataURL("image/jpeg", 0.9);
}

/* ── Iconos de línea (todo vectorial) ─────────────────────────────────────── */

type Dibujo = (doc: jsPDF, cx: number, cy: number, s: number) => void;

const hoja = (doc: jsPDF, x: number, y: number, ang: number, largo: number, ancho: number) => {
  // Una hoja = dos arcos que se juntan en la punta.
  const a = (ang * Math.PI) / 180;
  const pts: Punto[] = [];
  const N = 14;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    pts.push([t * largo, Math.sin(Math.PI * t) * ancho]);
  }
  for (let i = N; i >= 0; i--) {
    const t = i / N;
    pts.push([t * largo, -Math.sin(Math.PI * t) * ancho]);
  }
  poligono(doc, pts.map(([px, py]) => [x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a)] as Punto), "S");
};

const iconoBrote: Dibujo = (doc, cx, cy, s) => {
  doc.line(cx, cy + 0.9 * s, cx, cy - 0.1 * s);
  hoja(doc, cx, cy - 0.1 * s, -140, 0.95 * s, 0.32 * s);
  hoja(doc, cx, cy + 0.25 * s, -40, 1.05 * s, 0.34 * s);
};

const iconoCorazon: Dibujo = (doc, cx, cy, s) => {
  const pts: Punto[] = [];
  for (let i = 0; i <= 60; i++) {
    const t = (i / 60) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push([cx + (x / 17) * s, cy - (y / 17) * s + 0.05 * s]);
  }
  poligono(doc, pts, "S");
};

const iconoBrujula: Dibujo = (doc, cx, cy, s) => {
  doc.circle(cx, cy, s, "S");
  poligono(doc, [polar(cx, cy, 0.62 * s, 40), polar(cx, cy, 0.2 * s, 130), polar(cx, cy, 0.62 * s, 220), polar(cx, cy, 0.2 * s, 310)], "S");
};

const iconoPersonas: Dibujo = (doc, cx, cy, s) => {
  doc.circle(cx - 0.42 * s, cy - 0.32 * s, 0.3 * s, "S");
  poligono(doc, puntosArco(cx - 0.42 * s, cy + 0.82 * s, 0.62 * s, -75, 75, 18).map(([x, y]) => [x, y] as Punto), "S", false);
  doc.circle(cx + 0.55 * s, cy - 0.22 * s, 0.26 * s, "S");
  poligono(doc, puntosArco(cx + 0.55 * s, cy + 0.82 * s, 0.55 * s, -70, 70, 18), "S", false);
};

const iconoEstrella: Dibujo = (doc, cx, cy, s) => {
  const pts: Punto[] = [];
  for (let i = 0; i < 10; i++) pts.push(polar(cx, cy + 0.06 * s, i % 2 === 0 ? s : 0.42 * s, i * 36));
  poligono(doc, pts, "S");
};

const iconoCalendario: Dibujo = (doc, cx, cy, s) => {
  doc.roundedRect(cx - s, cy - 0.85 * s, 2 * s, 1.85 * s, 0.22 * s, 0.22 * s, "S");
  doc.line(cx - s, cy - 0.35 * s, cx + s, cy - 0.35 * s);
  doc.line(cx - 0.45 * s, cy - 1.12 * s, cx - 0.45 * s, cy - 0.6 * s);
  doc.line(cx + 0.45 * s, cy - 1.12 * s, cx + 0.45 * s, cy - 0.6 * s);
};

const iconoInstagram: Dibujo = (doc, cx, cy, s) => {
  doc.roundedRect(cx - s, cy - s, 2 * s, 2 * s, 0.55 * s, 0.55 * s, "S");
  doc.circle(cx, cy, 0.46 * s, "S");
  doc.circle(cx + 0.58 * s, cy - 0.58 * s, 0.07 * s, "F");
};

const iconoWhatsapp: Dibujo = (doc, cx, cy, s) => {
  doc.circle(cx, cy, s, "S");
  poligono(doc, [[cx - 0.72 * s, cy + 0.62 * s], [cx - 1.05 * s, cy + 1.08 * s], [cx - 0.3 * s, cy + 0.9 * s]], "S", false);
  // El auricular: un arco con dos topes.
  poligono(doc, puntosArco(cx - 0.05 * s, cy + 0.05 * s, 0.5 * s, 150, 290, 16), "S", false);
};

const ICONOS_BLOQUE: Dibujo[] = [iconoCorazon, iconoBrote, iconoBrujula, iconoPersonas, iconoEstrella];

/** Línea fina a cada lado de un icono, centrado en `cx`. */
function adorno(doc: jsPDF, cx: number, y: number, ancho: number, icono: Dibujo, s: number) {
  doc.setDrawColor(...TINTA);
  doc.setLineWidth(0.3);
  doc.line(cx - ancho / 2, y, cx - s * 2.1, y);
  doc.line(cx + s * 2.1, y, cx + ancho / 2, y);
  doc.setLineWidth(0.4);
  icono(doc, cx, y, s);
}

/** Monta el PDF y lo devuelve como blob. */
export function generarCierrePdf(o: CierrePdfOpts): { blob: Blob; nombre: string } {
  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true });
  registerEbGaramond(doc);
  blindarFuente(doc);

  const fuente = (estilo: "normal" | "bold" | "italic" | "bolditalic", tam: number, color: RGB = TINTA) => {
    doc.setFont(GARAMOND, estilo);
    doc.setFontSize(tam);
    doc.setTextColor(...color);
  };
  const centrado = (texto: string, x: number, y: number, ancho: number, salto: number): number => {
    const l = doc.splitTextToSize(texto, ancho) as string[];
    l.forEach((t, i) => doc.text(t, x, y + i * salto, { align: "center" }));
    return y + l.length * salto;
  };

  doc.addImage(papel(), "JPEG", 0, 0, W, H, "papel", "FAST");

  // ── Cabecera ──
  doc.setDrawColor(...TINTA);
  adorno(doc, W / 2, 15, 52, iconoBrote, 3.4);

  fuente("normal", 33);
  doc.text(o.titulo, W / 2, 33, { align: "center" });

  // El brochazo tras el subtítulo.
  fuente("italic", 20);
  const anchoSub = doc.getTextWidth(o.subtitulo) + 18;
  doc.setFillColor(...ARENA);
  conAlfa(doc, 0.8, () => doc.roundedRect(W / 2 - anchoSub / 2, 38.5, anchoSub, 12.5, 4.5, 4.5, "F"));
  fuente("italic", 20);
  doc.text(o.subtitulo, W / 2, 47.2, { align: "center" });

  fuente("normal", 11.2, TINTA);
  const yIntro = centrado(o.intro, W / 2, 60, 140, 5.2);

  // ── Tarjeta de respuestas (izquierda) ──
  const xI = M;
  const anchoI = 118;
  const xD = xI + anchoI + 6;
  const anchoD = W - M - xD;
  const arriba = yIntro + 5;

  const filas = o.bloques.map((b) => {
    const lineas: string[] = [];
    fuente("normal", 10.4);
    for (const r of b.respuestas) {
      lineas.push(...(doc.splitTextToSize(`${o.etiquetaRespuesta} ${r}`, anchoI - 36) as string[]));
    }
    if (lineas.length === 0) lineas.push("–");
    return { titulo: b.titulo, lineas, alto: 9 + lineas.length * 4.8 + 5 };
  });
  const altoI = filas.reduce((a, f) => a + f.alto, 0) + 4;

  doc.setFillColor(...BLANCO_CALIDO);
  conAlfa(doc, 0.7, () => doc.roundedRect(xI, arriba, anchoI, altoI, 5, 5, "F"));

  let y = arriba + 4;
  filas.forEach((f, i) => {
    const cyIcono = y + f.alto / 2 - 0.5;
    doc.setFillColor(...CIRCULO);
    doc.circle(xI + 14, cyIcono, 7, "F");
    doc.setDrawColor(...TINTA);
    doc.setLineWidth(0.4);
    (ICONOS_BLOQUE[i] ?? iconoEstrella)(doc, xI + 14, cyIcono, 3.1);

    fuente("bold", 13);
    doc.text(f.titulo, xI + 26, y + 6.6);
    fuente("normal", 10.4, SUAVE);
    f.lineas.forEach((l, k) => doc.text(l, xI + 27, y + 12 + k * 4.8));

    y += f.alto;
    if (i < filas.length - 1) {
      doc.setDrawColor(...CIRCULO);
      doc.setLineWidth(0.3);
      doc.line(xI + 8, y - 1, xI + anchoI - 8, y - 1);
    }
  });

  // ── Panel «Guárdalo y vuelve en 2027» (derecha) ──
  const altoPanel = altoI - 4;
  doc.setFillColor(...ARENA);
  conAlfa(doc, 0.8, () => doc.roundedRect(xD, arriba + 2, anchoD, altoPanel, 5, 5, "F"));
  // El contenido se centra en vertical dentro del panel: se mide primero.
  fuente("italic", 17);
  const nTit = (doc.splitTextToSize(o.panel.titulo, anchoD - 10) as string[]).length;
  fuente("normal", 10.6);
  const nTxt = (doc.splitTextToSize(o.panel.texto, anchoD - 12) as string[]).length;
  const altoContenido = 11 + 8 + nTit * 7.2 + 8 + nTxt * 5.3;
  const y0 = arriba + 2 + Math.max(4, (altoPanel - altoContenido) / 2);
  doc.setDrawColor(...TINTA);
  doc.setLineWidth(0.4);
  iconoCalendario(doc, xD + anchoD / 2, y0 + 6, 5.2);
  fuente("italic", 17);
  let yp = centrado(o.panel.titulo, xD + anchoD / 2, y0 + 22, anchoD - 10, 7.2);
  doc.setLineWidth(0.4);
  doc.line(xD + anchoD / 2 - 7, yp - 2, xD + anchoD / 2 + 7, yp - 2);
  fuente("normal", 10.6);
  yp = centrado(o.panel.texto, xD + anchoD / 2, yp + 6, anchoD - 12, 5.3);

  // ── Invitación al acompañamiento ──
  const yCta = arriba + altoI + 11;
  adorno(doc, W / 2, yCta, 150, iconoCorazon, 2.6);

  fuente("italic", 21);
  let yc = centrado(o.cta.titulo, W / 2, yCta + 13, 150, 8.6);
  fuente("normal", 11.4);
  yc = centrado(o.cta.texto, W / 2, yc + 2.5, 158, 5.2);

  // Los dos botones, pulsables.
  const yBot = yc + 5;
  const anchoBot = (W - M * 2 - 8) / 2;
  const boton = (x: number, texto: string, url: string, icono: Dibujo) => {
    doc.setDrawColor(...TINTA);
    doc.setLineWidth(0.45);
    doc.roundedRect(x, yBot, anchoBot, 13, 6.5, 6.5, "S");
    doc.setLineWidth(0.4);
    icono(doc, x + 11, yBot + 6.5, 3.3);
    fuente("normal", 12.4);
    doc.text(texto, x + 20, yBot + 8.2);
    doc.link(x, yBot, anchoBot, 13, { url });
  };
  boton(M, o.instagram.texto, o.instagram.url, iconoInstagram);
  boton(M + anchoBot + 8, o.whatsapp.texto, o.whatsapp.url, iconoWhatsapp);

  fuente("italic", 10);
  centrado(o.pie, W / 2, yBot + 13 + 9, 150, 4.6);

  return { blob: doc.output("blob"), nombre: o.archivo };
}
