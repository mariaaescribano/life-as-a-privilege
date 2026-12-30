# Cómo seguir programando Life as a Privilege sin Claude

Guía para María. Sirve para seguir trabajando con ChatGPT (o con cualquier otra IA, o tú sola) si dejas de tener acceso a Claude Code.
No contiene contraseñas ni claves.

---

## 1. Lo primero: que no se pierda nada

1. **Todo está en git.** El código vive en `https://github.com/mariaaescribano/life-as-a-privilege` (rama `develop`).
   Mientras hagas `git push` regularmente, aunque se rompa el ordenador no pierdes el código.
   - Ver si tienes cosas sin subir: `git status` y `git log origin/develop..develop`
   - Subir: `git add -A` → `git commit -m "lo que hice"` → `git push`
2. **Los archivos secretos NO están en git** (están ignorados a propósito): `backend/.env` y `frontend/.env.local`.
   Haz **una copia a mano** de los dos en un sitio seguro (gestor de contraseñas o carpeta privada). Sin ellos la app no arranca en local.
3. **Las fotos y los PDFs viven en Supabase** (bucket `img`), no en git. La base de datos también es Supabase.
4. Antes de cualquier cambio grande: `git commit` del estado actual. Así siempre puedes volver atrás con `git checkout <archivo>` o `git revert`.

### Nunca le pegues esto a ChatGPT
- El contenido de `backend/.env` o `frontend/.env.local` (claves de Stripe, Supabase, Gmail, Google, JWT).
- Contraseñas, tokens, datos personales de clientes.
- Dentro de `backend/.env` hay una línea suelta con una «STRIPE PASSKEY» escrita en claro. Mejor sácala de ahí y guárdala en un gestor de contraseñas.

---

## 2. Cómo está montado el proyecto

| Parte | Tecnología | Carpeta |
|---|---|---|
| Web (lo que ve la gente) | React + TypeScript + Vite + Chakra UI v2 + framer-motion | `frontend/` |
| Servidor | NestJS (TypeScript) | `backend/` |
| Base de datos y fotos | Supabase (Postgres + bucket `img`) | SQL en `backend/sql/` |
| Pagos | Stripe | backend `payment/` |
| Correos | Gmail (nodemailer) | backend `mail/` |
| Alojamiento | Render (servidor y web) | `frontend/static.json` redirige todo a `index.html` |

Carpetas importantes:
- `frontend/src/app/` → las páginas (`web`, `metodo`, `admin`, `auth`, `home`, …).
- `frontend/src/components/` → piezas reutilizables.
- `frontend/src/i18n/textos/es/` y `.../en/` → **todos los textos visibles** (español es la fuente; inglés es la traducción).
- `frontend/src/GlobalVariables.tsx` → colores.
- `backend/src/<modulo>/` → un módulo por funcionalidad (pagos, astrología, cursos, etc.).
- `backend/sql/00-esquema-completo.sql` → la base de datos entera desde cero. Si creas una tabla nueva, se añade ahí.
- `scripts/` → utilidades (convertir fotos a WebP, volcar cursos, PDFs…).

### Documentos de la casa (léelos o pásaselos a la IA)
- **`DISENO.md`** → el estilo visual. Imprescindible antes de tocar cualquier cosa visual.
- **`CLAUDE.md`** → las reglas del proyecto en corto. **Es el mejor documento para pegarle a ChatGPT** (ver §4).
- **`PAGINAS.md`** → qué hace cada página y sus textos literales.
- **`PAGINAS-tecnico.md`** → lo técnico de esas páginas.

---

## 3. Arrancar la web en tu ordenador

Necesitas Node.js instalado. Desde la carpeta del proyecto:

```bash
# 1) Instalar dependencias (solo la primera vez o si cambian)
npm install
cd frontend && npm install && cd ..
cd backend && npm install && cd ..

# 2) Servidor (terminal 1)
cd backend
npm run start:dev

# 3) Web (terminal 2)
cd frontend
npx vite --port 5199
```

Abre `http://localhost:5199`.

Comprobar que no hay errores antes de subir:

```bash
cd frontend && npm run build      # revisa TypeScript y compila
cd backend && npm run build       # lo mismo en el servidor
cd backend && npm test            # tests del servidor
```

Si `npm run build` no da errores, casi siempre puedes subir tranquila.

### Publicar
Haz `git push` a la rama que despliega Render. Mira en el panel de Render qué rama despliega cada servicio (web y servidor) y si el despliegue es automático. Las variables secretas de producción están en el panel de Render (Environment), no en el repositorio.

---

## 4. Cómo trabajar con ChatGPT (paso a paso)

ChatGPT en el navegador **no ve tu ordenador**. Tú le das el contexto y tú aplicas lo que te devuelve. Hay dos formas:

### Opción A: ChatGPT en el navegador (la más simple)
1. Abre un chat nuevo y pega el **mensaje de arranque** de §5.
2. Pega también el contenido de `CLAUDE.md` y, si el cambio es visual, `DISENO.md`.
3. Pide el cambio **de una cosa cada vez** y pega **solo el archivo** (o el trozo) que hay que tocar.
   - Para saber qué archivo es: en VS Code, `Ctrl+Shift+F` busca una frase de la página (por ejemplo un título) y te dice el archivo.
4. Copia lo que te devuelva dentro del archivo, guarda, mira en el navegador si se ve bien.
5. `npm run build` en `frontend`. Si da error, pega el error entero a ChatGPT.
6. Si todo va bien: `git commit`. Si no, `git checkout <archivo>` deshace el cambio.

### Opción B: un asistente dentro del editor (más cómodo)
Herramientas como **Codex de OpenAI**, **Cursor** o **GitHub Copilot (modo agente)** sí leen y editan tus archivos. Con ellas no tienes que copiar y pegar. Les dices lo mismo que a Claude Code. Siguen las reglas si les pones `CLAUDE.md` (o lo copias como `AGENTS.md` en la raíz, que es el nombre que muchas usan).

Truco útil: copia `CLAUDE.md` a `AGENTS.md` en la raíz del proyecto. Así otras herramientas lo leen solas.

### Consejos para que ChatGPT no estropee nada
- **Un cambio pequeño por mensaje.** Los cambios grandes son los que se rompen.
- Pídele siempre: «**dime exactamente qué archivos tocas y muestra solo el cambio**».
- Dile: «**no cambies ningún texto visible, no inventes estilos, copia la página hermana**».
- Si te devuelve un archivo entero muy distinto del tuyo, desconfía. Pide solo las líneas cambiadas.
- Haz `git commit` antes de pegar su respuesta. Si sale mal, vuelves atrás en un segundo.
- Si no sabe algo del proyecto, que **lea el archivo**: pégaselo en vez de dejar que adivine.

---

## 5. Mensaje de arranque para pegar a ChatGPT

> Voy a trabajar en una web llamada «Life as a Privilege». Es un monorepo: `frontend/` (React + TypeScript + Vite + Chakra UI v2 + framer-motion) y `backend/` (NestJS, Supabase/Postgres, Stripe). Soy María, la dueña; sé lo básico de programación y necesito que me guíes con pasos concretos.
>
> Reglas que debes respetar siempre:
> - No cambies ningún texto visible por tu cuenta. Si hace falta un texto nuevo, propónmelo antes. Todos los textos van en `frontend/src/i18n/textos/es` y `en`.
> - No inventes estilos: reutiliza los componentes y copia la página más parecida. Fondo siempre el de la casa, letra EB Garamond, botones en píldora, sin emojis ni adornos.
> - Los colores se usan desde `frontend/src/GlobalVariables.tsx`, nunca a mano.
> - Nunca blur en fotos ni velo oscuro nuevo.
> - Di «valoración», no «diagnóstico».
> - Haz cambios pequeños y dime exactamente en qué archivo va cada uno.
>
> A continuación te pego `CLAUDE.md` y, si hace falta, `DISENO.md`. Después te iré pidiendo cambios.

Después pega `CLAUDE.md` y `DISENO.md`.

---

## 6. Frases útiles para pedirle cosas a la IA

- «Quiero cambiar el texto X de la página Y. Dime en qué archivo está y cuál es la línea.»
- «Esta página debe parecerse a Z. Compara los dos archivos que te pego y dime qué cambia.»
- «Me da este error al hacer `npm run build`: [pegar]. Explícamelo y dime cómo arreglarlo.»
- «Antes de tocar nada, explícame qué hace este archivo en lenguaje sencillo.»
- «Haz un resumen de lo que hemos cambiado hoy para que lo ponga en el mensaje del commit.»

---

## 7. Cosas del proyecto que conviene saber (para no romper nada)

- **Textos en dos idiomas.** Si cambias uno en `es`, cambia el equivalente en `en` (la clave es la misma, por ejemplo `quienSoy.a2`).
- **Formato de los textos:** `***x***` negrita y cursiva, `**x**` negrita, `*x*` cursiva.
- **Tabla nueva en la base de datos** (cualquier tabla con `user_id`): hay que activar RLS sin políticas, añadirla a `backend/sql/00-esquema-completo.sql` y a la lista de tablas que se borran al borrar una cuenta.
- **El SQL no se aplica solo.** Los archivos de `backend/sql/` hay que ejecutarlos a mano en Supabase (el editor SQL del panel sirve). Algunos pendientes de correr están anotados en `PAGINAS-tecnico.md`.
- **Fotos nuevas:** conviértelas a WebP (`scripts/webp/`) y súbelas al bucket `img` de Supabase. No las dejes pesadas: Render tiene límite de ancho de banda.
- **Texto con `{/* */}` justo después de `return (`** en un componente de React rompe la página. Usa `//`.
- **Pagos:** el importe de las llamadas lo decide el servidor, no la web.
- **Memoria TFG** (`memoria/`, `scripts/memoria/`): solo local, nunca a git.

---

## 8. Si algo se rompe

1. `git status` → mira qué archivos cambiaste.
2. `git diff <archivo>` → mira qué cambió.
3. Deshacer un archivo: `git checkout -- <archivo>`.
4. Deshacer el último commit sin perder el trabajo: `git reset --soft HEAD~1`.
5. Pantalla en blanco en la web: abre la consola del navegador (`F12` → pestaña Console) y pega el error rojo a ChatGPT.
6. No arranca el servidor: casi siempre falta algo en `backend/.env`. Compara con tu copia guardada.

---

## 9. Qué guardar ahora mismo (lista rápida)

- [ ] `git push` de todo lo pendiente.
- [ ] Copia de `backend/.env` y `frontend/.env.local` en un sitio seguro.
- [ ] Acceso a: GitHub, Render, Supabase, Stripe, Gmail/Google Cloud (con su verificación en dos pasos a mano).
- [ ] Copiar `CLAUDE.md` a `AGENTS.md` si vas a usar Codex/Cursor.
- [ ] Probar una vez el arranque en local de §3 para saber que funciona.
