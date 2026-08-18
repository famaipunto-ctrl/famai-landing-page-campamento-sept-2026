# FAMA i. — Landing "Edición Medellín" (Campamento · Sept 2026)

Landing de **una sola página, estática y mobile-first** para la Edición Medellín del
FAMA i. Music Camp (29 sept – 1 oct de 2026). HTML + CSS + JS en un solo `index.html`.
Sin build, sin servidor, sin base de datos.

## Estructura
```
index.html                 # la página completa (CSS + JS adentro)
img/                        # imágenes que usa la página (NO renombrar)
apps-script-medellin.gs     # backend OPCIONAL para guardar leads en Google Sheets
```

## Cómo desplegar
Sirve en cualquier hosting estático (Vercel, Netlify, Cloudflare Pages, GitHub Pages,
cPanel, S3…). No hay comando de build: se publican `index.html` + `img/` tal cual,
juntos y con la misma estructura.

- **Vercel / Netlify / Cloudflare Pages:** conectar este repo. Sin configuración
  (Framework: *Other* / *None*, sin build command, output = raíz del repo).
- **GitHub Pages:** Settings → Pages → Deploy from branch → `main` / root.

## Formulario "Quiero mi cupo"
Al enviar (Nombre, Email, Teléfono), por defecto abre un correo hacia
**famaipunto@gmail.com** con los datos (no requiere backend). Para guardar cada lead
automáticamente en una Google Sheet, seguir los pasos dentro de
`apps-script-medellin.gs` y pegar la URL `/exec` en la variable `ENDPOINT_URL` de
`index.html`.

## Notas
- Accesible y responsive (probado a 360px y en desktop).
- Única dependencia externa: Google Fonts (se cargan en el navegador del visitante).
- Contacto: famaipunto@gmail.com
