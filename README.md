# Ahorro Diario 🪙

App móvil sencilla para ahorrar cada día: **guardas el número del día en dólares**
(día 1 = $1, día 2 = $2, día 15 = $15...). Puedes agregar extra el mismo día.
**Sin tasa de interés**: el total es solo la suma de tus depósitos.

Funciona en **iPhone y Android** desde el navegador, y también sin internet
después de abrirla la primera vez.

## Cómo abrirla

Necesitas el enlace de la app (por ejemplo, si se activa GitHub Pages) o los
archivos servidos por HTTPS.

### iPhone (Safari)
1. Abre el enlace en **Safari**.
2. Toca el botón **Compartir** (el cuadro con la flecha hacia arriba).
3. Elige **Añadir a pantalla de inicio**.
4. Queda como una app más en tu pantalla.

### Android (Chrome)
1. Abre el enlace en **Chrome**.
2. Toca el menú **⋮** (arriba a la derecha).
3. Elige **Instalar app** o **Añadir a pantalla principal**.
4. Queda como una app más en tu pantalla.

## Tus datos

Los depósitos se guardan **en cada teléfono** (en el navegador), no en una
cuenta ni en un servidor. Si abres la app en otro teléfono, empieza vacía ahí.
Si borras los datos del navegador, se borra el historial.

## Archivos

- `index.html` — la pantalla de la app
- `styles.css` — diseño oscuro con dorado
- `app.js` — la lógica (depósito de hoy, extra, historial, borrar)
- `manifest.webmanifest` + `sw.js` — para instalarla y usarla sin internet
- `icon.svg` — el icono de monedas doradas
