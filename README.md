# Material gráfico infantil

Aplicación web 100 % client-side para que educadoras de párvulos creen material gráfico. Primera herramienta: **generador de diplomas** (individual o por curso completo).

Sin backend, sin servicios externos, sin autenticación. Imágenes, nombres y plantillas permanecen en el navegador (IndexedDB). Las fuentes están incluidas en el proyecto (`@fontsource`). Funciona sin conexión tras la primera carga (service worker).

## Iniciar

```bash
npm install
npm run dev        # desarrollo
npm run build      # compilación en dist/
npm run preview    # servir dist/ (el modo offline/PWA solo se activa en build)
```

## Uso

1. **Diseño**: elige «Crear desde cero» (fondo, marco, insignia, textos) o «Usar una imagen PNG» y agrega los campos variables (alumno, educadora, técnico, año, texto fijo). Arrastra y redimensiona en el lienzo; edita propiedades en el panel. Técnico y año se pueden ocultar con «Mostrar en el diseño» sin eliminarlos. Guarda, duplica o elimina plantillas.
2. **Datos**: educadora, técnico (opcional), año y lista de alumnos (un nombre por línea). El año sugerido es el actual solo en plantillas nuevas; al abrir una plantilla se usa el año guardado, y los cambios solo se persisten con «Guardar».
3. **Generar**: resumen y barra de progreso. Los nombres largos reducen el tamaño de fuente hasta el mínimo; si aun así no caben, se avisa.
4. **Resultados**: galería, descarga PNG individual (`diploma-nombre-apellido.png`), ZIP completo o PDF (una página A4 por diploma; la orientación sigue a la plantilla y la imagen se ajusta sin deformarse). La exportación usa la resolución original de la plantilla (A4 a 300 dpi en «desde cero»).

## Herramientas

- **Diplomas**: diseños listos, firmas, adornos (dibujitos, formas, imágenes), deshacer y rehacer, y edición de un diploma individual después de generar.
- **Tarjetas e invitaciones**: cumpleaños, actos, reuniones y más, en formato A5 horizontal o vertical.
- **Sopas de letras y laberintos**: con hoja de respuestas opcional.
- **Caligrafía**: fichas con letras punteadas o grises para repasar, con renglones guía.
- **Carteles grandes**: una letra por hoja, o un texto/imagen repartido en varias hojas A4.

Cada herramienta tiene un botón «Ver guía paso a paso». Pruebas: `npm test`.

## Arquitectura

- `src/core/`: registro de herramientas (`tools.ts`, agregar una pestaña nueva = una entrada) y fuentes.
- `src/diplomas/`: `types.ts`, `defaults.ts`, `render/` (motor canvas + ajuste de texto), `storage/` (IndexedDB), `generation/` (lista de alumnos, lote asíncrono), `export/` (nombres de archivo, PNG, ZIP con JSZip), `components/` (UI, editor, galería).
- Coordenadas de campos relativas (0–1) al tamaño original; la vista previa y la exportación usan el mismo motor de render.

## Despliegue en GitHub Pages

El workflow `.github/workflows/deploy.yml` compila y publica `dist/` en cada push a `main`. Solo se necesita activarlo una vez: en el repositorio, **Settings → Pages → Build and deployment → Source: GitHub Actions**. La app queda en `https://<usuario>.github.io/<repositorio>/`. `vite.config.ts` usa `base: './'`, así que funciona en esa subruta sin cambios.
