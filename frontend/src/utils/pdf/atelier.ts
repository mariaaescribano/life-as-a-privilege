// ─────────────────────────────────────────────────────────────────────────
// EL TALLER — la maquinaria común de todos los PDF descargables.
//
// La idea: que cada documento parezca un libro pequeño hecho a mano, no el
// volcado de un formulario. Para eso, todo PDF comparte cuatro cosas:
//
//  1. PAPEL. Ninguna página es blanco plano. Se genera una vez una textura de
//     papel (crema o tinta oscura según la disciplina) con vetas suaves, grano
//     fino y viñeta en los bordes, y se reutiliza en todas las páginas con el
//     mismo alias: pesa una sola vez en el archivo.
//  2. ACUARELA. La misma ilustración que la persona ha visto en la web: a
//     sangre en la portada, y como lavado que se funde con el papel en la
//     cabecera de las páginas interiores. Nunca con corte duro.
//  3. TIPOGRAFÍA. EB Garamond embebida, la de la casa. Antetítulos en
//     versalitas espaciadas, capitulares al abrir capítulo, cursivas para la
//     voz del documento y filetes finos para separar. Nada de negritas
//     gigantes: el ritmo lo pone el espacio en blanco.
//  4. ORNAMENTO. Filigranas de esquina, rombos de separación y el emblema de
//     la disciplina como marca de agua. Todo vectorial (formas.ts).
//
// El texto va como TEXTO de verdad (se busca, se copia, se imprime nítido).
// Solo el papel y la acuarela son mapas de bits.
// ─────────────────────────────────────────────────────────────────────────
import jsPDF from "jspdf";
import { registerEbGaramond, GARAMOND } from "../fonts/ebGaramond";
import type { Tema, RGB } from "./temas";
import type { FotoPdf } from "./fotos";
import { blindarFuente } from "./glifos";
import { esGlifo, rasterGlifo, grafemas } from "./glifosTexto";
import {
  conAlfa,
  divisorRombo,
  filete,
  filigranaEsquina,
  barra,
} from "./formas";

export const A4_W = 210;
export const A4_H = 297;
export const MARGEN = 21;
export const ANCHO = A4_W - MARGEN * 2;

const rgbCss = (c: RGB) => `rgb(${c[0]},${c[1]},${c[2]})`;

/* ── Imágenes ─────────────────────────────────────────────────────────────── */

function cargarImagen(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) { resolve(null); return; }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Recorta la foto «a cover» dentro de un lienzo de w×h. */
function pintarCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number) {
  const escala = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const iw = img.naturalWidth * escala;
  const ih = img.naturalHeight * escala;
  ctx.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
}

/** Una foto como fondo de página (JPEG): a sangre, girada 90° para que su lado largo vaya a lo
 *  alto de la hoja y se recorte lo menos posible (el cielo no tiene «arriba»). */
function fondoDeFoto(img: HTMLImageElement, desenfoqueTexto = false): string {
  // A la resolución de la foto (hasta ~150 ppp): lo mínimo es 930×1316, pero si la foto da más, se aprovecha.
  const largo = Math.max(img.naturalWidth, img.naturalHeight);
  const H = Math.min(1754, Math.max(1316, largo));
  const W = Math.round((H * 930) / 1316);
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#04070f";
  ctx.fillRect(0, 0, W, H);
  ctx.imageSmoothingQuality = "high";
  const apaisada = img.naturalWidth > img.naturalHeight;
  ctx.save();
  ctx.translate(W / 2, H / 2);
  if (apaisada) {
    ctx.rotate(-Math.PI / 2);
    const e = Math.max(H / img.naturalWidth, W / img.naturalHeight);
    ctx.drawImage(img, (-img.naturalWidth * e) / 2, (-img.naturalHeight * e) / 2, img.naturalWidth * e, img.naturalHeight * e);
  } else {
    const e = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    ctx.drawImage(img, (-img.naturalWidth * e) / 2, (-img.naturalHeight * e) / 2, img.naturalWidth * e, img.naturalHeight * e);
  }
  ctx.restore();
  if (desenfoqueTexto) {
    // Desenfoque SOLO donde va el texto (a petición de María, para esa carta): una copia borrosa de la foto
    // se pega con una máscara de bordes suaves sobre la zona de lectura; fuera de ella, la foto queda nítida.
    const mm = W / 210;
    const borroso = document.createElement("canvas");
    borroso.width = W; borroso.height = H;
    const b = borroso.getContext("2d")!;
    b.filter = `blur(${Math.round(W / 85)}px)`;
    b.drawImage(c, -W * 0.02, -H * 0.02, W * 1.04, H * 1.04); // un pelo más grande: así el borde no se aclara
    b.filter = "none";
    const mascara = document.createElement("canvas");
    mascara.width = W; mascara.height = H;
    const m = mascara.getContext("2d")!;
    m.filter = `blur(${Math.round(5 * mm)}px)`;
    m.fillStyle = "#fff";
    m.fillRect(15 * mm, 31 * mm, (210 - 30) * mm, (297 - 44) * mm);
    b.globalCompositeOperation = "destination-in";
    b.filter = "none";
    b.drawImage(mascara, 0, 0);
    ctx.drawImage(borroso, 0, 0);
  }
  return c.toDataURL("image/jpeg", 0.92);
}

/**
 * Textura de papel. Se genera a 620×877 (unos 75 ppp) a propósito: lo que
 * imita es una FIBRA, no un detalle, y a esa resolución el archivo pesa poco y
 * al imprimir se lee como grano natural en vez de como píxeles.
 */
function texturaPapel(tema: Tema): string {
  const W = 620;
  const H = 877;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = rgbCss(tema.papel);
  ctx.fillRect(0, 0, W, H);

  // Vetas: manchas grandes y muy suaves, como el papel hecho a mano.
  const veta = rgbCss(tema.papelVeta);
  for (let i = 0; i < 110; i++) {
    // Ruido determinista (nada de Math.random: dos descargas iguales deben
    // producir el mismo archivo).
    const s = Math.sin(i * 12.9898) * 43758.5453;
    const t = Math.sin(i * 78.233) * 12345.6789;
    const x = ((s - Math.floor(s)) * W);
    const y = ((t - Math.floor(t)) * H);
    const r = 40 + ((s * 7 - Math.floor(s * 7)) * 150);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, veta);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.05;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Grano fino.
  const datos = ctx.getImageData(0, 0, W, H);
  const px = datos.data;
  for (let i = 0; i < px.length; i += 4) {
    const n = ((i * 1103515245 + 12345) >> 8) % 11 - 5;
    px[i] = Math.max(0, Math.min(255, px[i] + n));
    px[i + 1] = Math.max(0, Math.min(255, px[i + 1] + n));
    px[i + 2] = Math.max(0, Math.min(255, px[i + 2] + n));
  }
  ctx.putImageData(datos, 0, 0);

  // Viñeta: los bordes de una hoja siempre están un punto más apagados.
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.78);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, tema.oscuro ? "rgba(0,0,0,0.34)" : "rgba(120,96,64,0.10)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);

  return c.toDataURL("image/jpeg", 0.82);
}

/** Lavado de acuarela para la cabecera interior: se funde con el papel. */
function lavadoCabecera(tema: Tema, img: HTMLImageElement | null): string | null {
  if (!img) return null;
  const W = 1240;
  const H = 170;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = rgbCss(tema.papel);
  ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = tema.oscuro ? 1 : 0.55;
  pintarCover(ctx, img, W, H);
  ctx.globalAlpha = 1;
  // Degradado hasta el color del papel: sin corte duro por abajo.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  const papel = tema.papel;
  g.addColorStop(0, `rgba(${papel[0]},${papel[1]},${papel[2]},${tema.oscuro ? 0.42 : 0.46})`);
  g.addColorStop(0.55, `rgba(${papel[0]},${papel[1]},${papel[2]},${tema.oscuro ? 0.72 : 0.78})`);
  g.addColorStop(1, `rgba(${papel[0]},${papel[1]},${papel[2]},1)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  return c.toDataURL("image/jpeg", 0.84);
}

/** Acuarela a sangre para la portada, con el velo del tema. */
function lienzoPortada(tema: Tema, img: HTMLImageElement | null): string {
  const W = 1240;
  const H = 1754; // A4 a 150 ppp
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = rgbCss(tema.papel);
  ctx.fillRect(0, 0, W, H);
  if (img) pintarCover(ctx, img, W, H);

  const velo = ctx.createLinearGradient(0, 0, 0, H);
  velo.addColorStop(0, tema.veloPortada[0]);
  velo.addColorStop(0.45, tema.veloPortada[1]);
  velo.addColorStop(1, tema.veloPortada[2]);
  ctx.fillStyle = velo;
  ctx.fillRect(0, 0, W, H);

  // Claro central: la zona donde va el emblema respira un poco más.
  const foco = ctx.createRadialGradient(W / 2, H * 0.46, 0, W / 2, H * 0.46, W * 0.62);
  foco.addColorStop(0, "rgba(255,255,255,0.10)");
  foco.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = foco;
  ctx.fillRect(0, 0, W, H);

  // Viñeta de bordes: encuadra la portada.
  const vin = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.8);
  vin.addColorStop(0, "rgba(0,0,0,0)");
  vin.addColorStop(1, "rgba(0,0,0,0.42)");
  ctx.fillStyle = vin;
  ctx.fillRect(0, 0, W, H);

  return c.toDataURL("image/jpeg", 0.86);
}

/* ── Opciones ─────────────────────────────────────────────────────────────── */

export interface PortadaOpts {
  /** Versalitas de arriba. Por defecto, «LIFE AS A PRIVILEGE». */
  antetitulo?: string;
  titulo: string;
  subtitulo?: string;
  /** Nombre de la persona, si lo hay. */
  nombre?: string;
  /** Frase corta bajo la lámina. */
  pieLamina?: string;
  /**
   * Lámina central de la portada: el diagnóstico dibujado (el Árbol, la rueda,
   * el ternario…). Recibe el eje central, la Y donde puede empezar a dibujar y
   * el ancho disponible. Si no se pasa, se dibuja el emblema de la disciplina.
   */
  lamina?: (doc: jsPDF, cx: number, yTop: number, ancho: number) => void;
  /** Versalitas del pie de portada. Por defecto, «EL MAPA». */
  cierre?: string;
}

export interface TallerOpts {
  /** Foto que hace de fondo en TODAS las páginas interiores (en lugar del papel). Sin lavado,
   *  sin marca de agua y sin numeral: solo la foto. */
  fondo?: string;
  /** Lo que se lee arriba a la derecha en las páginas interiores. */
  titulo: string;
  /** Acuarela distinta a la del tema (p. ej. la del doṣha concreto). */
  acuarela?: string;
  /**
   * MODO INFORME (los documentos que María escribe en /admin/informes para sus clientes): la foto de
   * `fondo` llena toda la hoja, sin cajas encima; la cabecera lleva el mandala y «MARÍA ESCRIBANO» a la
   * izquierda y el icono con el nombre de la disciplina a la derecha. El color de la letra es el del
   * tema que se pase (en los informes, el Txt de la disciplina). `disciplina` es el nombre de la derecha.
   */
  /**
   * MODO SENCILLO (los cuadernos que la persona se descarga): la foto de `fondo` llena la hoja; arriba a la
   * izquierda, el mandala y, a su derecha, el nombre de la persona con «MARÍA ESCRIBANO» debajo. Sin portada,
   * sin cajas ni adornos: la letra es la del tema y cada tema se separa del siguiente con una raya horizontal.
   */
  sencillo?: { nombre: string };
  informe?: { disciplina: string; /** El icono de siempre de la disciplina (PNG en base64); sin él, el emblema del taller. */ icono?: string; /** true = ni icono ni emblema: solo el nombre de la disciplina. */ sinIcono?: boolean; /** true = cabecera solo con el mandala y «María Escribano» pequeño a la derecha (sin nombre de disciplina). */ mandalaDerecha?: boolean; /** true = la foto de fondo se desenfoca (con bordes suaves) por donde va el texto, para que se lea bien. */ desenfoqueTexto?: boolean };
}

/** El mandala de la marca (PNG con fondo transparente) repintado de un solo color. */
function mandalaTeñido(img: HTMLImageElement, color: RGB): string {
  const L = 240;
  const c = document.createElement("canvas");
  c.width = L; c.height = L;
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, L, L);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = rgbCss(color);
  ctx.fillRect(0, 0, L, L);
  return c.toDataURL("image/png");
}

/* ── El taller ────────────────────────────────────────────────────────────── */

export class Taller {
  readonly doc: jsPDF;
  readonly tema: Tema;
  y = 0;
  private pagina = 0;
  private titulo: string;
  private readonly papel: string;
  private readonly lavado: string | null;
  private readonly portadaImg: string;
  private readonly fecha: string;
  /** Numeral fantasma del capítulo en curso (marca de agua de la página). */
  private capituloNum = 0;
  private readonly conFondo: boolean;
  /** Nombre de la disciplina de la cabecera del informe; null = no es un informe. */
  private readonly informe: string | null;
  /** El icono de la disciplina para la cabecera del informe (PNG en base64), si lo hay. */
  private readonly informeIcono: string | null;
  /** true = la cabecera del informe lleva solo el nombre de la disciplina, sin icono ni emblema. */
  private readonly informeSinIcono: boolean;
  private readonly mandalaDerecha: boolean;
  /** Nombre de la persona en la cabecera del modo sencillo; null = no es un cuaderno sencillo. */
  private readonly sencillo: string | null;
  /** El mandala de la marca teñido con el acento de la disciplina (PNG en base64). */
  private readonly mandalaTenido: string | null;

  private constructor(
    tema: Tema,
    opts: TallerOpts,
    img: HTMLImageElement | null,
    fondoImg: HTMLImageElement | null = null,
    mandala: HTMLImageElement | null = null,
  ) {
    this.tema = tema;
    this.titulo = opts.titulo;
    this.doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true });
    registerEbGaramond(this.doc);
    // Antes de imprimir una sola letra: la fuente embebida es un subconjunto y
    // se come en silencio lo que no tiene (ver glifos.ts).
    blindarFuente(this.doc);
    this.conFondo = !!fondoImg;
    this.informe = opts.informe ? opts.informe.disciplina : null;
    this.informeIcono = opts.informe?.icono ?? null;
    this.informeSinIcono = !!opts.informe?.sinIcono;
    this.mandalaDerecha = !!opts.informe?.mandalaDerecha;
    this.sencillo = opts.sencillo ? (opts.sencillo.nombre || "").trim() : null;
    this.mandalaTenido = (opts.informe || opts.sencillo) && mandala ? mandalaTeñido(mandala, tema.acento) : null;
    this.papel = fondoImg ? fondoDeFoto(fondoImg, !!opts.informe?.desenfoqueTexto) : texturaPapel(tema);
    this.lavado = fondoImg ? null : lavadoCabecera(tema, img);
    this.portadaImg = lienzoPortada(tema, img);
    this.fecha = new Date().toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
  }

  static async abrir(tema: Tema, opts: TallerOpts): Promise<Taller> {
    const img = await cargarImagen(opts.acuarela ?? tema.acuarela);
    const fondoImg = opts.fondo ? await cargarImagen(opts.fondo) : null;
    const mandala = opts.informe || opts.sencillo ? await cargarImagen("/img/correo/mandala-chocolate.png") : null;
    return new Taller(tema, opts, img, fondoImg, mandala);
  }

  /* ── Tipografía ─────────────────────────────────────────────────────── */

  private fuente(estilo: "normal" | "bold" | "italic" | "bolditalic", tam: number, color: RGB) {
    this.doc.setFont(GARAMOND, estilo);
    this.doc.setFontSize(tam);
    this.doc.setTextColor(...color);
  }

  /** Versalitas espaciadas: el antetítulo de la casa. */
  versalitas(texto: string, x: number, y: number, tam = 8, color?: RGB, alineado: "left" | "center" | "right" = "left") {
    this.fuente("normal", tam, color ?? this.tema.apagado);
    this.doc.setCharSpace(tam * 0.16);
    this.doc.text(texto.toUpperCase(), x, y, { align: alineado });
    this.doc.setCharSpace(0);
  }

  /* ── Páginas ────────────────────────────────────────────────────────── */

  /** Fondo, lavado, marca de agua, cabecera y pie. Deja `y` lista para escribir. */
  nuevaPagina(): void {
    const doc = this.doc;
    if (this.pagina > 0) doc.addPage();
    this.pagina++;
    const t = this.tema;

    doc.addImage(this.papel, "JPEG", 0, 0, A4_W, A4_H, "papel", "FAST");
    if (this.lavado) doc.addImage(this.lavado, "JPEG", 0, 0, A4_W, 28, "lavado", "FAST");

    // Cuaderno sencillo: la foto, la cabecera con el mandala y el número de página. Nada más.
    if (this.sencillo !== null) {
      this.marcoSencillo();
      this.y = 40;
      return;
    }

    // Informe: el marco propio (foto alrededor, píldora de cabecera y caja de papel). Nada más.
    if (this.informe) {
      this.marcoInforme();
      this.y = 40;
      return;
    }

    // Marca de agua: el emblema de la disciplina, apenas insinuado.
    if (!this.conFondo) conAlfa(doc, t.oscuro ? 0.07 : 0.055, () => {
      t.emblema(doc, A4_W / 2, 168, 56, t.acento, t.papel);
    });

    // Numeral fantasma del capítulo, mordiendo el margen exterior.
    if (this.capituloNum > 0 && !this.conFondo) {
      conAlfa(doc, t.oscuro ? 0.055 : 0.05, () => {
        this.fuente("bold", 88, t.acento);
        doc.text(String(this.capituloNum).padStart(2, "0"), A4_W - 3, 52, { align: "right" });
      });
    }

    // Cabecera.
    this.versalitas("María Escribano", MARGEN, 15, 7.4, t.apagado);
    this.fuente("italic", 9.5, t.acento);
    doc.text(this.titulo, A4_W - MARGEN, 15, { align: "right" });
    doc.setDrawColor(...t.acento);
    doc.setLineWidth(0.3);
    doc.line(MARGEN, 19.5, A4_W - MARGEN, 19.5);
    doc.setLineWidth(0.15);
    doc.line(MARGEN, 20.6, A4_W - MARGEN, 20.6);

    // Pie.
    doc.setDrawColor(...t.trama);
    doc.setLineWidth(0.2);
    doc.line(MARGEN, A4_H - 15, A4_W - MARGEN, A4_H - 15);
    this.versalitas(t.disciplina, MARGEN, A4_H - 10, 7.2, t.apagado);
    this.fuente("normal", 9, t.apagado);
    doc.text(String(this.pagina), A4_W - MARGEN, A4_H - 10, { align: "right" });
    if (!this.conFondo) {
      doc.setFillColor(...t.acento);
      const dx = A4_W - MARGEN - 7.5;
      doc.triangle(dx, A4_H - 11.6, dx + 1.1, A4_H - 10.5, dx, A4_H - 9.4, "F");
      doc.triangle(dx, A4_H - 11.6, dx - 1.1, A4_H - 10.5, dx, A4_H - 9.4, "F");
    }

    this.y = 36;
  }

  /**
   * Prueba `fn` SIN pintar nada y dice si cabe entera en lo que queda de esta página (sin saltar a otra).
   * Sirve para meter varios textos cortos en una misma hoja. Todo lo que `fn` toque (y, página, capítulo) se
   * restaura; los métodos que dibujan se vuelven mudos, los que miden siguen midiendo de verdad.
   */
  cabe(fn: () => void): boolean {
    const real = this.doc;
    const y0 = this.y;
    const p0 = this.pagina;
    const c0 = this.capituloNum;
    const MUDOS = new Set(["text", "addImage", "line", "rect", "roundedRect", "triangle", "circle", "ellipse", "lines", "addPage", "path"]);
    const mudo: jsPDF = new Proxy(real, {
      get: (t, k) => {
        const v = (t as unknown as Record<string | symbol, unknown>)[k];
        if (typeof v !== "function") return v;
        if (MUDOS.has(String(k))) return () => mudo;
        return (v as (...a: unknown[]) => unknown).bind(t);
      },
    });
    (this as unknown as { doc: jsPDF }).doc = mudo;
    let cabe = false;
    try {
      fn();
      cabe = this.pagina === p0;
    } finally {
      (this as unknown as { doc: jsPDF }).doc = real;
      this.y = y0;
      this.pagina = p0;
      this.capituloNum = c0;
    }
    return cabe;
  }

  /**
   * El marco de cada página de un informe. La foto de la disciplina llena TODA la hoja (nada de cajas
   * encima) y la letra es la de la disciplina. Arriba, a la izquierda, el mandala con «MARÍA ESCRIBANO»
   * y, a la derecha, el icono de la disciplina con su nombre; debajo, un filete fino.
   */
  private marcoInforme(): void {
    const doc = this.doc;
    const t = this.tema;

    // Cabecera mínima: el mandala con «María Escribano» pequeño, arriba a la derecha, y nada más.
    if (this.mandalaDerecha) {
      const lado = 10;
      const xDer = A4_W - MARGEN;
      if (this.mandalaTenido) doc.addImage(this.mandalaTenido, "PNG", xDer - lado, 9.5, lado, lado, "mandala", "FAST");
      const nom = "MARÍA ESCRIBANO";
      const tamN = 6.6;
      const espN = tamN * 0.16;
      this.fuente("normal", tamN, t.tinta);
      doc.setCharSpace(0);
      const anchoN = doc.getTextWidth(nom) + (nom.length - 1) * espN;
      this.versalitas(nom, xDer - lado - 3 - anchoN, 15.6, tamN, t.tinta);
      doc.setDrawColor(...t.acento);
      doc.setLineWidth(0.3);
      doc.line(MARGEN, 26, A4_W - MARGEN, 26);
      this.fuente("normal", 9, t.tinta);
      doc.text(String(this.pagina), A4_W - MARGEN, A4_H - 12, { align: "right" });
      return;
    }

    // Izquierda: el mandala y el nombre.
    if (this.mandalaTenido) doc.addImage(this.mandalaTenido, "PNG", MARGEN, 9, 13, 13, "mandala", "FAST");
    this.versalitas("María Escribano", MARGEN + 17.5, 17.2, 9.4, t.tinta);

    // Derecha: el nombre de la disciplina y, a su izquierda, su icono. jsPDF no cuenta el espaciado
    // entre letras al alinear a la derecha, así que se mide a mano y se escribe alineado a la izquierda.
    const nombre = (this.informe ?? "").toUpperCase();
    const tam = 8.8;
    const espaciado = tam * 0.16;
    this.fuente("normal", tam, t.tinta);
    doc.setCharSpace(0);
    const ancho = doc.getTextWidth(nombre) + Math.max(0, nombre.length - 1) * espaciado;
    const xDerecha = A4_W - MARGEN;
    this.versalitas(nombre, xDerecha - ancho, 17.2, tam, t.tinta);
    if (this.informeSinIcono) { /* Astrología: solo el nombre */ }
    else if (this.informeIcono) doc.addImage(this.informeIcono, "PNG", xDerecha - ancho - 12.5, 10.4, 9.2, 9.2, "icono", "FAST");
    else t.emblema(doc, xDerecha - ancho - 7.5, 15.4, 4.8, t.acento, t.papel);

    // Filete bajo la cabecera y número de página abajo.
    doc.setDrawColor(...t.acento);
    doc.setLineWidth(0.3);
    doc.line(MARGEN, 26, A4_W - MARGEN, 26);
    this.fuente("normal", 9, t.tinta);
    doc.text(String(this.pagina), A4_W - MARGEN, A4_H - 12, { align: "right" });
  }

  /** true = cuaderno sencillo (sin portada ni cajas). */
  get esSencillo(): boolean { return this.sencillo !== null; }

  /** Cabecera del cuaderno sencillo: mandala a la izquierda; a su derecha, el nombre y debajo «María Escribano». */
  private marcoSencillo(): void {
    const doc = this.doc;
    const t = this.tema;
    if (this.mandalaTenido) doc.addImage(this.mandalaTenido, "PNG", MARGEN, 9, 14, 14, "mandala", "FAST");
    const x = MARGEN + 18;
    if (this.sencillo) {
      this.fuente("bold", 12.5, t.tinta);
      doc.text(this.sencillo, x, 15.2);
    }
    this.versalitas("María Escribano", x, this.sencillo ? 20.4 : 17.2, 7.2, t.tinta);
    doc.setDrawColor(...t.tinta);
    doc.setLineWidth(0.25);
    doc.line(MARGEN, 27, A4_W - MARGEN, 27);
    this.fuente("normal", 9, t.tinta);
    doc.text(String(this.pagina), A4_W - MARGEN, A4_H - 12, { align: "right" });
  }

  /** Raya horizontal fina, elegante, a todo el ancho: separa un tema o un ejercicio del siguiente. */
  private rayaTema(): void {
    this.y += 4;
    this.doc.setDrawColor(...this.tema.tinta);
    this.doc.setLineWidth(0.25);
    this.doc.line(MARGEN, this.y, A4_W - MARGEN, this.y);
    this.y += 9;
  }

  /** Título de un informe: grande, con su filete y, debajo, para quién es y la fecha. */
  tituloInforme(titulo: string, para?: string): void {
    const doc = this.doc;
    const t = this.tema;
    this.fuente("bold", 22, t.tinta);
    const lineas = doc.splitTextToSize((titulo || "").trim(), ANCHO) as string[];
    for (const l of lineas) { doc.text(l, MARGEN, this.y); this.y += 9.5; }
    this.y += 1;
    doc.setDrawColor(...t.acento);
    doc.setLineWidth(0.5);
    doc.line(MARGEN, this.y, MARGEN + 26, this.y);
    this.y += 7;
    const quien = (para || "").trim();
    this.versalitas(quien ? `Para ${quien} · ${this.fecha}` : this.fecha, MARGEN, this.y, 8, t.apagado);
    this.y += 11;
  }

  /** Encabezado de sección dentro de un texto largo (más pequeño que un capítulo, sin número). */
  encabezado(texto: string): void {
    this.reservar(22);
    this.y += 4;
    this.fuente("bold", 14, this.tema.tinta);
    const l = this.doc.splitTextToSize(texto, ANCHO) as string[];
    l.forEach((x) => { this.doc.text(x, MARGEN, this.y); this.y += 6.4; });
    this.y += 1.6;
  }

  /** Lo que se lee arriba a la derecha en las páginas que se abran a partir de ahora. */
  cabecera(texto: string): void { this.titulo = texto; }

  /** Raya fina a todo el ancho entre dos textos de la misma hoja. */
  separador(): void {
    this.y += 5;
    this.doc.setDrawColor(...this.tema.tinta);
    this.doc.setLineWidth(0.25);
    this.doc.line(MARGEN, this.y, A4_W - MARGEN, this.y);
    this.y += 11;
  }

  /** Si no caben `alto` mm, salta de página. */
  reservar(alto: number): void {
    if (this.y + alto > A4_H - 22) this.nuevaPagina();
  }

  espacio(mm: number): void { this.y += mm; }

  /* ── Portada ────────────────────────────────────────────────────────── */

  portada(o: PortadaOpts): void {
    const doc = this.doc;
    const t = this.tema;
    const cx = A4_W / 2;

    // Cuaderno sencillo: no hay portada; la primera hoja abre directamente con el título.
    if (this.sencillo !== null) {
      this.nuevaPagina();
      this.fuente("bold", 22, t.tinta);
      (doc.splitTextToSize(o.titulo, ANCHO) as string[]).forEach((l) => { doc.text(l, MARGEN, this.y); this.y += 9.5; });
      if (o.subtitulo) {
        this.fuente("italic", 11.5, t.tinta);
        (doc.splitTextToSize(o.subtitulo, ANCHO) as string[]).forEach((l) => { doc.text(l, MARGEN, this.y); this.y += 5.6; });
      }
      this.versalitas(this.fecha, MARGEN, this.y + 3, 7.6, t.tinta);
      this.y += 10;
      return;
    }

    doc.addImage(this.portadaImg, "JPEG", 0, 0, A4_W, A4_H, "portada", "FAST");

    // Marco doble con filigranas en las cuatro esquinas.
    doc.setDrawColor(...t.acentoSuave);
    doc.setLineWidth(0.5);
    doc.rect(11, 11, A4_W - 22, A4_H - 22);
    doc.setLineWidth(0.18);
    doc.rect(13.2, 13.2, A4_W - 26.4, A4_H - 26.4);
    filigranaEsquina(doc, 11, 11, 1, 1, t.acentoSuave);
    filigranaEsquina(doc, A4_W - 11, 11, -1, 1, t.acentoSuave);
    filigranaEsquina(doc, 11, A4_H - 11, 1, -1, t.acentoSuave);
    filigranaEsquina(doc, A4_W - 11, A4_H - 11, -1, -1, t.acentoSuave);

    this.versalitas(o.antetitulo ?? "María Escribano", cx, 30, 9, t.acentoSuave, "center");
    filete(doc, cx, 34.5, 34, t.acentoSuave, 0.25);

    // Sobre la acuarela no vale el acento del tema: en las disciplinas de
    // acuarela clara (Ayurveda, Psicología, Nutrición) el subtítulo en color
    // desaparecía. Todo el texto secundario de la portada va en crema.
    const tituloColor: RGB = [255, 250, 242];
    const cremaSuave: RGB = [246, 236, 222];
    this.fuente("bold", o.titulo.length > 26 ? 27 : 33, tituloColor);
    const lineasTitulo = doc.splitTextToSize(o.titulo, ANCHO - 10) as string[];
    let yt = 52;
    lineasTitulo.forEach((l) => { doc.text(l, cx, yt, { align: "center" }); yt += 12; });

    if (o.subtitulo) {
      this.fuente("italic", 13, cremaSuave);
      doc.text(o.subtitulo, cx, yt + 1, { align: "center" });
      yt += 9;
    }
    divisorRombo(doc, cx, yt + 5, 46, t.acentoSuave);

    // Lámina central: entre el rombo y el bloque del nombre (~A4_H − 70).
    const laminaTop = yt + 16;
    if (o.lamina) {
      o.lamina(doc, cx, laminaTop, ANCHO - 24);
    } else {
      const hueco = A4_H - 70 - laminaTop;
      t.emblema(doc, cx, laminaTop + hueco / 2, Math.min(46, hueco / 2), t.acentoSuave, t.papel);
    }

    if (o.pieLamina) {
      this.fuente("italic", 9.8, cremaSuave);
      const lp = doc.splitTextToSize(o.pieLamina, ANCHO - 30) as string[];
      lp.forEach((l, i) => doc.text(l, cx, A4_H - 62 + i * 5.4, { align: "center" }));
    }

    if (o.nombre) {
      this.fuente("bold", 17, tituloColor);
      doc.text(o.nombre, cx, A4_H - 44, { align: "center" });
    }
    filete(doc, cx, A4_H - 38, 22, t.acentoSuave, 0.25);
    this.fuente("normal", 10, cremaSuave);
    doc.text(this.fecha, cx, A4_H - 31, { align: "center" });
    this.versalitas(o.cierre ?? "El Mapa", cx, A4_H - 20, 8, t.acentoSuave, "center");

    this.pagina = 1;
  }

  /** Portada que es UNA imagen a sangre, ya compuesta (foto, icono, rótulo). */
  portadaImagen(dataUrl: string): void {
    this.doc.addImage(dataUrl, "JPEG", 0, 0, A4_W, A4_H, "portada", "FAST");
    this.pagina = 1;
  }

  /* ── Bloques de contenido ───────────────────────────────────────────── */

  /**
   * Abre capítulo. Panel con tinte suave, numeral, barra de acento y filete.
   * A partir de aquí, el numeral fantasma de las páginas es el de este capítulo.
   */
  capitulo(titulo: string, subtitulo?: string, color?: RGB): void {
    const doc = this.doc;
    const t = this.tema;
    const ac = color ?? t.acento;
    this.capituloNum++;
    this.reservar(subtitulo ? 46 : 36);
    if (this.sencillo !== null) {
      // Sin panel ni numeral: raya, título y (si lo hay) el subtítulo en cursiva.
      if (this.y > 52) this.rayaTema(); else this.y += 2;
      this.fuente("bold", 15, t.tinta);
      doc.text(titulo, MARGEN, this.y);
      this.y += 8;
      if (subtitulo) {
        this.fuente("italic", 10.5, t.tinta);
        (doc.splitTextToSize(subtitulo, ANCHO) as string[]).forEach((x) => { this.reservar(6); doc.text(x, MARGEN, this.y); this.y += 5.4; });
        this.y += 3;
      }
      return;
    }
    this.y += 6;

    const alto = 15;
    const arriba = this.y - 8.5;
    conAlfa(doc, t.oscuro ? 0.16 : 0.075, () => {
      doc.setFillColor(...ac);
      doc.roundedRect(MARGEN, arriba, ANCHO, alto, 2.6, 2.6, "F");
    });
    doc.setFillColor(...ac);
    doc.roundedRect(MARGEN, arriba, 2.2, alto, 1.1, 1.1, "F");

    this.fuente("bold", 9.5, ac);
    doc.text(String(this.capituloNum).padStart(2, "0"), MARGEN + 7.5, this.y);
    this.fuente("bold", 16, color ?? t.tinta);
    doc.text(titulo, MARGEN + 17, this.y);

    this.y = arriba + alto + 7;
    if (subtitulo) {
      this.fuente("italic", 10.5, t.tintaSuave);
      const l = doc.splitTextToSize(subtitulo, ANCHO) as string[];
      l.forEach((x) => { this.reservar(6); doc.text(x, MARGEN, this.y); this.y += 5.4; });
      this.y += 3;
    }
  }

  /** Antetítulo de bloque: versalitas + filete corto. */
  antetitulo(texto: string): void {
    this.reservar(14);
    this.versalitas(texto, MARGEN, this.y, 8, this.tema.acento);
    this.y += 2.6;
    this.doc.setDrawColor(...this.tema.acento);
    this.doc.setLineWidth(0.35);
    this.doc.line(MARGEN, this.y, MARGEN + 18, this.y);
    this.y += 6.5;
  }

  parrafo(
    texto: string,
    o?: { cursiva?: boolean; tam?: number; color?: RGB; ancho?: number; x?: number; capitular?: boolean },
  ): void {
    const doc = this.doc;
    const t = this.tema;
    const tam = o?.tam ?? 11;
    const salto = tam * 0.5;
    const x = o?.x ?? MARGEN;
    const ancho = o?.ancho ?? ANCHO;
    const color = o?.color ?? t.tinta;
    const limpio = (texto || "").trim();
    if (!limpio) return;

    if (o?.capitular && limpio.length > 3) {
      // Capitular de dos líneas: la letra inicial grande, en el acento, con el
      // texto abrazándola. Es el detalle que convierte una página en una página
      // de libro.
      const letra = limpio[0];
      const resto = limpio.slice(1);
      const tamCap = tam * 4.1;
      this.fuente("bold", tamCap, t.acento);
      const anchoCap = doc.getTextWidth(letra) + 2.6;

      this.fuente(o.cursiva ? "italic" : "normal", tam, color);
      const estrechas = doc.splitTextToSize(resto, ancho - anchoCap) as string[];
      // Con menos de tres líneas la capitular queda colgando de un párrafo que
      // no la sostiene: se cae sola y se compone en redonda.
      if (estrechas.length < 3) {
        this.parrafo(limpio, { ...o, capitular: false });
        return;
      }
      const primeras = estrechas.slice(0, 2);
      const sobra = estrechas.slice(2).join(" ").trim();

      this.reservar(salto * 2 + 6);
      const yBase = this.y;
      this.fuente("bold", tamCap, t.acento);
      doc.text(letra, x, yBase + salto);
      this.fuente(o.cursiva ? "italic" : "normal", tam, color);
      primeras.forEach((l, i) => doc.text(l, x + anchoCap, yBase + i * salto));
      this.y = yBase + primeras.length * salto;

      if (sobra) this.parrafo(sobra, { ...o, capitular: false });
      else this.y += 2.4;
      return;
    }

    this.fuente(o?.cursiva ? "italic" : "normal", tam, color);
    const lineas = doc.splitTextToSize(limpio, ancho) as string[];
    for (const l of lineas) {
      this.reservar(salto + 1);
      this.fuente(o?.cursiva ? "italic" : "normal", tam, color);
      doc.text(l, x, this.y);
      this.y += salto;
    }
    this.y += 2.4;
  }

  /**
   * Párrafo «rico»: respeta los saltos de línea del texto, admite **negrita** y *cursiva* en mitad de
   * una frase y pinta como imagen, en su sitio, lo que la fuente no tiene (☉ ☽ ☿ ♀ ♆ ♅… y emoji).
   * Lo usan los informes (generateInformePdf.ts).
   *
   * Cuida la página como un libro: varios espacios seguidos se quedan en uno y un párrafo nunca deja
   * UNA sola línea suelta ni al pie de una página (huérfana) ni al principio de la siguiente (viuda).
   */
  parrafoRico(texto: string, o?: { tam?: number; color?: RGB }): void {
    const doc = this.doc;
    const tam = o?.tam ?? 11;
    const salto = tam * 0.5;
    const color = o?.color ?? this.tema.tinta;
    const lado = tam * 0.3528 * 1.12; // mm: el cuerpo del texto, un poco más
    type Estilo = "normal" | "bold" | "italic";
    type Atomo = { t: "txt"; s: string; est: Estilo; w: number } | { t: "glifo"; g: string; w: number } | { t: "esp"; w: number };
    const anchoDe = (s: string, est: Estilo) => { this.fuente(est, tam, color); return doc.getTextWidth(s); };

    // 1) Todos los renglones del párrafo (cada línea escrita por María empieza renglón nuevo).
    const todos: Atomo[][] = [];
    for (const lineaFuente of (texto || "").replace(/\r/g, "").split("\n")) {
      const atomos: Atomo[] = [];
      const poner = (a: Atomo) => {
        // Nada de dos espacios seguidos ni de espacio al principio de la línea.
        if (a.t === "esp" && (!atomos.length || atomos[atomos.length - 1].t === "esp")) return;
        atomos.push(a);
      };
      for (const parte of lineaFuente.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*)/g)) {
        if (!parte) continue;
        let est: Estilo = "normal";
        let s = parte;
        if (parte.length > 4 && parte.startsWith("**") && parte.endsWith("**")) { est = "bold"; s = parte.slice(2, -2); }
        else if (parte.length > 2 && parte.startsWith("*") && parte.endsWith("*")) { est = "italic"; s = parte.slice(1, -1); }
        let palabra = "";
        const cerrar = () => { if (palabra) { poner({ t: "txt", s: palabra, est, w: anchoDe(palabra, est) }); palabra = ""; } };
        for (const g of grafemas(s)) {
          if (g === " ") { cerrar(); poner({ t: "esp", w: anchoDe(" ", est) }); }
          else if (esGlifo(g)) { cerrar(); poner({ t: "glifo", g, w: lado }); }
          else palabra += g;
        }
        cerrar();
      }
      while (atomos.length && atomos[atomos.length - 1].t === "esp") atomos.pop();

      // Se reparte en renglones sin partir palabras.
      let renglon: Atomo[] = [];
      let x = 0;
      for (const a of atomos) {
        if (x + a.w > ANCHO + 0.01 && a.t !== "esp" && renglon.some((z) => z.t !== "esp")) {
          while (renglon.length && renglon[renglon.length - 1].t === "esp") x -= (renglon.pop() as Atomo).w;
          todos.push(renglon);
          renglon = [];
          x = 0;
        }
        if (a.t === "esp" && !renglon.length) continue;
        renglon.push(a);
        x += a.w;
      }
      if (renglon.length) todos.push(renglon);
    }

    // 2) Se pinta página a página.
    const limite = A4_H - 22;
    const caben = () => { let n = 0; for (let y = this.y; y + salto + 1 <= limite; y += salto) n++; return n; };
    const pintar = (r: Atomo[]) => {
      let px = MARGEN;
      for (const a of r) {
        if (a.t === "txt") { this.fuente(a.est, tam, color); doc.text(a.s, px, this.y); }
        else if (a.t === "glifo") {
          doc.addImage(rasterGlifo(a.g, color), "PNG", px + lado * 0.02, this.y - lado * 0.84, lado * 0.96, lado * 0.96, `g|${a.g}|${color.join(",")}`, "FAST");
        }
        px += a.w;
      }
      this.y += salto;
    };
    let i = 0;
    while (i < todos.length) {
      const resto = todos.length - i;
      const n = caben();
      let tomar = Math.min(n, resto);
      if (tomar === 0) { this.nuevaPagina(); continue; }
      if (resto > tomar) {
        if (tomar === 1) { this.nuevaPagina(); continue; } // huérfana
        if (resto - tomar === 1) { // viuda
          if (tomar >= 3) tomar -= 1;
          else { this.nuevaPagina(); continue; }
        }
      }
      for (let k = 0; k < tomar; k++) pintar(todos[i + k]);
      i += tomar;
      if (i < todos.length) this.nuevaPagina();
    }
    this.y += 2.4;
  }

  /** Una imagen (p. ej. la rueda de una carta) sobre una tarjeta blanca de esquinas redondas, centrada. */
  imagenTarjeta(data: string, w: number, h: number, ancho = 120): void {
    const doc = this.doc;
    const alto = ancho * (h / w);
    const pad = 3;
    this.reservar(alto + pad * 2 + 4);
    const x = MARGEN + (ANCHO - ancho) / 2 - pad;
    const y = this.y - 2;
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(x, y, ancho + pad * 2, alto + pad * 2, 3, 3, "F");
    doc.addImage(data, "PNG", x + pad, y + pad, ancho, alto, undefined, "FAST");
    this.y = y + alto + pad * 2 + 7;
  }

  /** Lista con viñeta de rombo. */
  lista(items: string[], o?: { tam?: number; color?: RGB }): void {
    const doc = this.doc;
    const t = this.tema;
    const tam = o?.tam ?? 11;
    const salto = tam * 0.52;
    for (const it of items) {
      const texto = (it || "").trim();
      if (!texto) continue;
      this.fuente("normal", tam, o?.color ?? t.tinta);
      const lineas = doc.splitTextToSize(texto, ANCHO - 9) as string[];
      this.reservar(lineas.length * salto + 2.5);
      doc.setFillColor(...t.acento);
      const yv = this.y - 1.4;
      doc.triangle(MARGEN + 1.6, yv - 1.15, MARGEN + 2.75, yv, MARGEN + 1.6, yv + 1.15, "F");
      doc.triangle(MARGEN + 1.6, yv - 1.15, MARGEN + 0.45, yv, MARGEN + 1.6, yv + 1.15, "F");
      this.fuente("normal", tam, o?.color ?? t.tinta);
      lineas.forEach((l, i) => doc.text(l, MARGEN + 9, this.y + i * salto));
      this.y += lineas.length * salto + 2.2;
    }
    this.y += 1.5;
  }

  /**
   * Lista en dos columnas: para inventarios largos (alimentos, hierbas) que en
   * una sola columna dejan media página vacía a la derecha.
   */
  listaDoble(items: string[], o?: { tam?: number }): void {
    const doc = this.doc;
    const t = this.tema;
    const tam = o?.tam ?? 10;
    const salto = tam * 0.52;
    const colW = (ANCHO - 8) / 2;
    const limpios = items.map((i) => (i || "").trim()).filter(Boolean);
    // Si algún elemento es largo, no merece la pena partir en columnas.
    this.fuente("normal", tam, t.tinta);
    const cabeLargo = limpios.every((i) => doc.getTextWidth(i) < colW - 9);
    if (!cabeLargo) { this.lista(limpios, { tam }); return; }

    for (let i = 0; i < limpios.length; i += 2) {
      this.reservar(salto + 3);
      const yv = this.y - 1.3;
      for (let col = 0; col < 2; col++) {
        const texto = limpios[i + col];
        if (!texto) continue;
        const x = MARGEN + col * (colW + 8);
        doc.setFillColor(...t.acento);
        doc.triangle(x + 1.6, yv - 1.05, x + 2.6, yv, x + 1.6, yv + 1.05, "F");
        doc.triangle(x + 1.6, yv - 1.05, x + 0.6, yv, x + 1.6, yv + 1.05, "F");
        this.fuente("normal", tam, t.tinta);
        doc.text(texto, x + 7, this.y);
      }
      this.y += salto + 1.6;
    }
    this.y += 2;
  }

  /**
   * Glosario: entradas del tipo «Ashwagandha · adaptógeno que calma…».
   * El texto de la app ya viene con ese punto medio separando el nombre de la
   * explicación, así que aquí se aprovecha para componerlo como un diccionario:
   * el nombre en negrita, la explicación en redonda y sangría francesa.
   */
  glosario(items: string[], o?: { tam?: number }): void {
    const doc = this.doc;
    const t = this.tema;
    const tam = o?.tam ?? 10.2;
    const salto = tam * 0.52;
    const limpios = items.map((i) => (i || "").trim()).filter(Boolean);

    limpios.forEach((item, idx) => {
      const corte = item.indexOf("·");
      const lead = corte > 0 ? item.slice(0, corte).trim() : item;
      const resto = corte > 0 ? item.slice(corte + 1).trim() : "";

      this.fuente("bold", tam, t.tinta);
      const anchoLead = doc.getTextWidth(lead);
      // Si el nombre ocupa más de media línea, no hay sangría francesa que valga.
      const enLinea = anchoLead < ANCHO - 46 && !!resto;
      const sangria = 6;

      if (enLinea) {
        this.fuente("normal", tam, t.tintaSuave);
        const primera = doc.splitTextToSize(resto, ANCHO - sangria - anchoLead - 3) as string[];
        const sobra = primera.slice(1).join(" ");
        const lineas = sobra ? (doc.splitTextToSize(sobra, ANCHO - sangria) as string[]) : [];
        this.reservar((lineas.length + 1) * salto + 5);

        const yPrimera = this.y;
        this.fuente("bold", tam, t.tinta);
        doc.text(lead, MARGEN + sangria, this.y);
        this.fuente("normal", tam, t.tintaSuave);
        doc.text(`· ${primera[0] ?? ""}`, MARGEN + sangria + anchoLead + 2, this.y);
        this.y += salto;
        lineas.forEach((l) => { doc.text(l, MARGEN + sangria, this.y); this.y += salto; });
        doc.setFillColor(...t.acento);
        doc.circle(MARGEN + 1.6, yPrimera - 1.2, 0.85, "F");
      } else {
        this.fuente("bold", tam, t.tinta);
        const lb = doc.splitTextToSize(lead, ANCHO - sangria) as string[];
        this.fuente("normal", tam, t.tintaSuave);
        const lr = resto ? (doc.splitTextToSize(resto, ANCHO - sangria) as string[]) : [];
        this.reservar((lb.length + lr.length) * salto + 5);
        const yPrimera = this.y;
        this.fuente("bold", tam, t.tinta);
        lb.forEach((l) => { doc.text(l, MARGEN + sangria, this.y); this.y += salto; });
        this.fuente("normal", tam, t.tintaSuave);
        lr.forEach((l) => { doc.text(l, MARGEN + sangria, this.y); this.y += salto; });
        doc.setFillColor(...t.acento);
        doc.circle(MARGEN + 1.6, yPrimera - 1.2, 0.85, "F");
      }

      // Filete finísimo entre entradas: el aire de un diccionario.
      if (idx < limpios.length - 1) {
        this.y += 1.6;
        conAlfa(doc, 0.5, () => {
          doc.setDrawColor(...t.trama);
          doc.setLineWidth(0.15);
          doc.line(MARGEN + 6, this.y, A4_W - MARGEN, this.y);
        });
        this.y += 3.4;
      } else {
        this.y += 3;
      }
    });
    this.y += 2;
  }

  /**
   * Tarjeta: tinte suavísimo, barra de acento a la izquierda y esquinas
   * redondeadas. Es el envase de todo lo que la persona escribió.
   */
  tarjeta(o: { titulo?: string; cuerpo?: string; extra?: string; cursivaCuerpo?: boolean }): void {
    const doc = this.doc;
    const t = this.tema;
    const innerW = ANCHO - 17;
    const medir = (txt: string | undefined, estilo: "bold" | "italic" | "normal", tam: number) => {
      if (!txt || !txt.trim()) return [] as string[];
      this.fuente(estilo, tam, t.tinta);
      return doc.splitTextToSize(txt.trim(), innerW) as string[];
    };
    const lt = medir(o.titulo, "bold", 12.5);
    const lc = medir(o.cuerpo, o.cursivaCuerpo === false ? "normal" : "italic", 11);
    const le = medir(o.extra, "normal", 9.5);
    if (!lt.length && !lc.length && !le.length) return;

    const altoTexto = lt.length * 6 + lc.length * 5.6 + (le.length ? 3 + le.length * 4.8 : 0);
    const alto = altoTexto + 11;
    this.reservar(alto + 5);

    const arriba = this.y - 3.5;
    if (this.sencillo === null) {
      conAlfa(doc, t.oscuro ? 0.13 : 0.05, () => {
        doc.setFillColor(...t.acento);
        doc.roundedRect(MARGEN, arriba, ANCHO, alto, 2.8, 2.8, "F");
      });
      conAlfa(doc, t.oscuro ? 0.5 : 0.35, () => {
        doc.setDrawColor(...t.acento);
        doc.setLineWidth(0.2);
        doc.roundedRect(MARGEN, arriba, ANCHO, alto, 2.8, 2.8, "S");
      });
      doc.setFillColor(...t.acento);
      doc.roundedRect(MARGEN, arriba, 2.1, alto, 1.05, 1.05, "F");
    }

    let yy = arriba + 8.5;
    if (lt.length) {
      this.fuente("bold", 12.5, t.tinta);
      lt.forEach((l) => { doc.text(l, MARGEN + 9.5, yy); yy += 6; });
    }
    if (lc.length) {
      this.fuente(o.cursivaCuerpo === false ? "normal" : "italic", 11, t.tintaSuave);
      lc.forEach((l) => { doc.text(l, MARGEN + 9.5, yy); yy += 5.6; });
    }
    if (le.length) {
      yy += 3;
      this.fuente("normal", 9.5, t.acento);
      le.forEach((l) => { doc.text(l, MARGEN + 9.5, yy); yy += 4.8; });
    }
    this.y = arriba + alto + 6;
  }

  /** Pregunta en versalitas + respuesta en cursiva con filete lateral. */
  preguntaRespuesta(pregunta: string, respuesta: string): void {
    const doc = this.doc;
    const t = this.tema;
    const resp = (respuesta || "").trim();
    if (!resp) return;

    this.fuente("bold", 9.2, t.acento);
    doc.setCharSpace(1.1);
    const lp = doc.splitTextToSize(pregunta.toUpperCase(), ANCHO - 6) as string[];
    doc.setCharSpace(0);
    this.fuente("italic", 11.5, t.tinta);
    const lr = doc.splitTextToSize(resp, ANCHO - 9) as string[];

    this.reservar(lp.length * 4.8 + lr.length * 5.8 + 9);
    const arriba = this.y - 3;
    this.fuente("bold", 9.2, t.acento);
    doc.setCharSpace(1.1);
    lp.forEach((l) => { doc.text(l, MARGEN + 8, this.y); this.y += 4.8; });
    doc.setCharSpace(0);
    this.y += 1.6;
    this.fuente("italic", 11.5, t.tinta);
    lr.forEach((l) => { doc.text(l, MARGEN + 8, this.y); this.y += 5.8; });

    doc.setDrawColor(...t.acento);
    doc.setLineWidth(0.9);
    doc.line(MARGEN + 1.6, arriba, MARGEN + 1.6, this.y - 4.2);
    this.y += 5;
  }

  /** Fila «etiqueta — valor» con barra proporcional. El lenguaje de la web. */
  filaBarra(o: {
    etiqueta: string;
    coletilla?: string;
    valor: string;
    fraccion: number;
    color?: RGB;
  }): void {
    const doc = this.doc;
    const t = this.tema;
    this.reservar(13);
    const color = o.color ?? t.acento;
    this.fuente("bold", 11.5, color);
    doc.text(o.etiqueta, MARGEN, this.y);
    if (o.coletilla) {
      const w = doc.getTextWidth(o.etiqueta);
      this.fuente("italic", 9.2, t.apagado);
      doc.text(o.coletilla, MARGEN + w + 4, this.y);
    }
    this.fuente("bold", 10.5, t.tinta);
    doc.text(o.valor, A4_W - MARGEN, this.y, { align: "right" });
    this.y += 3.2;
    barra(doc, MARGEN, this.y, ANCHO, 1.9, o.fraccion, color, t.trama);
    this.y += 9;
  }

  /** Separador de aire: rombo entre dos filetes. */
  divisor(): void {
    this.reservar(14);
    if (this.sencillo !== null) { this.rayaTema(); return; }
    this.y += 5;
    divisorRombo(this.doc, A4_W / 2, this.y, 40, this.tema.acentoSuave);
    this.y += 10;
  }

  /**
   * Lámina: reserva un hueco de `alto` mm, lo enmarca con un filete finísimo y
   * llama a `dibujar` con el centro. Para los gráficos.
   */
  lamina(alto: number, dibujar: (doc: jsPDF, cx: number, cy: number, ancho: number) => void, pie?: string): void {
    this.reservar(alto + (pie ? 14 : 6));
    const arriba = this.y;
    const t = this.tema;
    if (this.sencillo === null) conAlfa(this.doc, t.oscuro ? 0.1 : 0.04, () => {
      this.doc.setFillColor(...t.acento);
      this.doc.roundedRect(MARGEN, arriba, ANCHO, alto, 3, 3, "F");
    });
    dibujar(this.doc, A4_W / 2, arriba + alto / 2, ANCHO - 16);
    this.y = arriba + alto + 5;
    if (pie) {
      this.fuente("italic", 9.2, this.tema.apagado);
      const l = this.doc.splitTextToSize(pie, ANCHO - 24) as string[];
      l.forEach((x) => { this.doc.text(x, A4_W / 2, this.y, { align: "center" }); this.y += 4.8; });
      this.y += 3;
    }
  }

  /* ── Fotos ──────────────────────────────────────────────────────────── */
  //
  // Las ilustraciones llegan ya cargadas y comprimidas (fotos.ts): aquí solo se
  // colocan, así que estos métodos son SÍNCRONOS como el resto del taller y se
  // pueden intercalar con los párrafos sin romper el flujo de la página.
  //
  // Van montadas como una foto pegada en un cuaderno: un filete finísimo del
  // acento alrededor y, debajo, el pie en cursiva. Sin sombras ni esquinas
  // redondeadas, que jsPDF no recorta imágenes y quedaría un borde sucio.

  /** Marco + imagen. Devuelve el alto ocupado. */
  private pegarFoto(f: FotoPdf, x: number, y: number, w: number, h: number) {
    const doc = this.doc;
    const t = this.tema;
    // Passe-partout: un pelín de papel alrededor de la foto para que no parezca
    // pegada a la caja.
    conAlfa(doc, t.oscuro ? 0.5 : 0.4, () => {
      doc.setDrawColor(...t.acentoSuave);
      doc.setLineWidth(0.3);
      doc.rect(x - 1.1, y - 1.1, w + 2.2, h + 2.2, "S");
    });
    doc.addImage(f.data, "JPEG", x, y, w, h, undefined, "FAST");
  }

  /**
   * Una foto a lo ancho de la caja (o del ancho que se pida), centrada.
   * `altoMax` la recorta en alto: sin él, una foto vertical se come la página.
   */
  foto(f: FotoPdf | undefined, o?: { ancho?: number; altoMax?: number; pie?: string }): void {
    if (!f) return;
    const doc = this.doc;
    const ancho = Math.min(o?.ancho ?? ANCHO, ANCHO);
    const altoNatural = ancho * (f.h / f.w);
    const alto = Math.min(altoNatural, o?.altoMax ?? 118);
    // Si el tope de alto manda, se estrecha la foto para no deformarla.
    const w = alto < altoNatural ? alto * (f.w / f.h) : ancho;
    const x = MARGEN + (ANCHO - w) / 2;

    this.reservar(alto + (o?.pie ? 12 : 6));
    this.pegarFoto(f, x, this.y, w, alto);
    this.y += alto + 4;

    if (o?.pie) {
      this.fuente("italic", 9, this.tema.apagado);
      const l = doc.splitTextToSize(o.pie, ANCHO - 24) as string[];
      l.forEach((line) => { doc.text(line, A4_W / 2, this.y, { align: "center" }); this.y += 4.6; });
      this.y += 1.5;
    }
    this.y += 2.5;
  }

  /**
   * Viñeta: la ilustración a la izquierda y su texto al lado, como se lee en la
   * web. Es el bloque con el que se compone casi todo lo que se descarga.
   *
   * Se mide TODO antes de pintar nada (el alto de la foto y las líneas del
   * texto) para decidir de una vez si el bloque cabe en esta página o empieza en
   * la siguiente: así una viñeta no se parte nunca por la mitad.
   */
  vineta(
    f: FotoPdf | undefined,
    parrafos: string[],
    o?: { titulo?: string; eyebrow?: string; anchoFoto?: number },
  ): void {
    const doc = this.doc;
    const t = this.tema;
    const textos = (parrafos ?? []).map((p) => (p || "").trim()).filter(Boolean);
    if (!f) {
      // Sin ilustración, la viñeta es texto corriente: título y párrafos.
      if (o?.eyebrow) this.antetitulo(o.eyebrow);
      if (o?.titulo) { this.fuente("bold", 12.5, t.tinta); this.reservar(9); doc.text(o.titulo, MARGEN, this.y); this.y += 7; }
      textos.forEach((p) => this.parrafo(p));
      this.y += 2;
      return;
    }

    const wFoto = o?.anchoFoto ?? 62;
    const hFoto = Math.min(wFoto * (f.h / f.w), 96);
    const wFotoReal = hFoto < wFoto * (f.h / f.w) ? hFoto * (f.w / f.h) : wFoto;
    const xTexto = MARGEN + wFoto + 8;
    const wTexto = A4_W - MARGEN - xTexto;

    // Medida del texto (mismos tamaños con los que se pintará después).
    const tamCuerpo = 10.2;
    const saltoCuerpo = tamCuerpo * 0.52;
    this.fuente("normal", tamCuerpo, t.tinta);
    const bloques = textos.map((p) => doc.splitTextToSize(p, wTexto) as string[]);
    const altoTexto =
      (o?.eyebrow ? 7 : 0) +
      (o?.titulo ? 7.5 : 0) +
      bloques.reduce((acc, b) => acc + b.length * saltoCuerpo + 3, 0);

    const alto = Math.max(hFoto, altoTexto);
    // Un bloque más alto que la caja de la página no cabe en ninguna: en ese
    // caso se pone la foto sola y el texto fluye debajo, paginando solo.
    const cajaUtil = A4_H - 22 - 36;
    if (alto > cajaUtil) {
      this.foto(f, { ancho: 108, pie: o?.titulo });
      if (o?.eyebrow) this.antetitulo(o.eyebrow);
      textos.forEach((p) => this.parrafo(p, { tam: tamCuerpo }));
      return;
    }
    this.reservar(alto + 8);

    const yTop = this.y;
    this.pegarFoto(f, MARGEN + (wFoto - wFotoReal) / 2, yTop, wFotoReal, hFoto);

    let yy = yTop + 1;
    if (o?.eyebrow) {
      this.versalitas(o.eyebrow, xTexto, yy + 3, 7.6, t.acento);
      yy += 7;
    }
    if (o?.titulo) {
      this.fuente("bold", 12.2, t.tinta);
      doc.text(o.titulo, xTexto, yy + 4.5);
      yy += 7.5;
    }
    bloques.forEach((lineas) => {
      this.fuente("normal", tamCuerpo, t.tinta);
      lineas.forEach((l, i) => doc.text(l, xTexto, yy + 4 + i * saltoCuerpo));
      yy += lineas.length * saltoCuerpo + 3;
    });

    this.y = yTop + alto + 9;
  }

  /** Frase de cierre, centrada y en cursiva, con su rombo encima. */
  cierre(texto: string): void {
    this.reservar(34);
    if (this.sencillo !== null) { this.rayaTema(); }
    else {
      this.y += 6;
      divisorRombo(this.doc, A4_W / 2, this.y, 40, this.tema.acentoSuave);
      this.y += 11;
    }
    this.fuente("italic", 11.5, this.tema.tintaSuave);
    const l = this.doc.splitTextToSize(texto, ANCHO - 26) as string[];
    l.forEach((x) => { this.doc.text(x, A4_W / 2, this.y, { align: "center" }); this.y += 6; });
  }

  /* ── Salida ─────────────────────────────────────────────────────────── */

  guardar(nombre: string): void { this.doc.save(nombre); }
  blob(): Blob { return this.doc.output("blob"); }
}
