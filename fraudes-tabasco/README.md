# Plataforma Web con IA para Detección de Fraudes Inmobiliarios y Certeza Jurídica (Tabasco)

Prototipo académico. Los contratos de ejemplo no tienen validez legal.

## Estructura
- `index.html` – pantalla principal
- `css/estilos.css` – estilos base · `css/reporte.css` – documento, hallazgos, terreno, semáforo
- `js/app.js` – coordina todo el flujo
- `js/config.js` – **aquí va tu llave de Google Maps**
- `js/modules/` – `lector` (PDF/Word/TXT/foto con OCR), `analizador` (cláusulas), `extractor` (ubicación y datos), `mapa` (Google Maps), `riesgo` (terreno), `render` (pantalla)
- `js/data/` – `reglas` (cláusulas abusivas), `leyes` (fundamentos), `zonas` (polígonos y colonias), `ejemplos`

## Cómo correrlo
Abre la carpeta con tu servidor local (usa módulos ES, no funciona con doble clic) y entra a `index.html`.

## Google Maps
1. Crea una llave en Google Cloud Console y activa "Maps JavaScript API" y "Geocoding API".
2. Pégala en `js/config.js`.

## Preguntas a la IA
Por defecto responde con un motor local (busca en el texto y en los hallazgos). Para IA real, levanta un servidor tuyo que llame a un modelo de lenguaje y pon su URL en `IA_ENDPOINT` (`js/config.js`). Recibe `{pregunta, contrato, hallazgos}` y debe devolver `{respuesta}`. La llave del modelo vive en el servidor, nunca en el HTML.

## Nota
Los polígonos de inundación/ejido y los fundamentos legales son ilustrativos. En un proyecto real se conectan a CENAPRED, Atlas de Riesgos, RAN y se revisan con un abogado.
