// Punto de entrada: coordina lectura, análisis legal, ubicación en el mapa, preguntas y reporte
import { $, norm, pausa } from "./utils.js";
import { EJEMPLOS } from "./data/ejemplos.js";
import { COLONIAS } from "./data/zonas.js";
import { leerArchivo } from "./modules/lector.js";
import { analizarContrato } from "./modules/analizador.js";
import { extraerDatos } from "./modules/extractor.js";
import { evaluarTerreno, estadoUbicacion } from "./modules/riesgo.js";
import { iniciarMapa, ubicar, geocodificar } from "./modules/mapa.js";
import { responder } from "./modules/preguntas.js";
import { renderDocumento, renderTerreno, renderReporte, renderEstadoUbi, renderChat } from "./modules/render.js";

const estado = { texto: "", A: null, D: null, punto: null, T: null, chat: [] };

function etapa(txt, p) {
  $("progreso").hidden = false; $("progTxt").textContent = txt; $("progBar").style.width = Math.round(p * 100) + "%";
}

function refrescarTerreno() {
  estado.T = estado.punto ? evaluarTerreno(estado.punto, estado.D ? estado.D.afirma : {}) : null;
  renderTerreno(estado.D, estado.punto, estado.T);
  renderReporte(estado.A, estado.T);
}

// Fija el terreno: pin con color por zona, mensaje bajo el mapa y análisis del terreno
function fijarPunto(lat, lng, fuente, acercar = true) {
  estado.punto = { lat, lng, fuente };
  const e = estadoUbicacion(lat, lng);
  ubicar(lat, lng, e.color, acercar);
  renderEstadoUbi(e);
  $("mapaInfo").textContent = `Ubicación: ${fuente}. Puedes arrastrar el pin para ajustarla.`;
  $("latManual").value = lat.toFixed(5); $("lngManual").value = lng.toFixed(5);
  refrescarTerreno();
}

async function resolverUbicacion(D) {
  if (D.coords) return { ...D.coords, fuente: "coordenadas escritas en el contrato" };
  if (D.colonia) return { lat: D.colonia.lat, lng: D.colonia.lng, fuente: `"${D.colonia.nombre}" reconocida en el contrato (base local de la demo)` };
  if (D.consulta) { const g = await geocodificar(D.consulta); if (g) return { ...g, fuente: "Google Maps (dirección del contrato)" }; }
  return null;
}

async function procesar(texto) {
  if (texto.trim().length < 40) { etapa("No se pudo leer texto del documento. Prueba con otro archivo o pega el texto.", 0); return; }
  etapa("Buscando cláusulas abusivas según la legislación mexicana…", .4); await pausa(700);
  estado.texto = texto; estado.chat = []; renderChat([]);
  estado.A = analizarContrato(texto); estado.D = extraerDatos(texto);
  renderDocumento(estado.A);
  etapa("Ubicando el terreno en el mapa…", .75); await pausa(600);
  const p = await resolverUbicacion(estado.D);
  etapa("Evaluando riesgos del terreno…", .95); await pausa(500);
  if (p) fijarPunto(p.lat, p.lng, p.fuente);
  else if (!estado.punto) { $("mapaInfo").textContent = "El contrato no indica la ubicación. Escríbela debajo del mapa o haz clic en él."; refrescarTerreno(); }
  else refrescarTerreno();
  etapa("Análisis terminado", 1); setTimeout(() => $("progreso").hidden = true, 1200);
  $("sec-visor").scrollIntoView({ behavior: "smooth" });
}

async function procesarArchivo(file) {
  if (!file) return;
  try {
    etapa(`Leyendo ${file.name}…`, .1);
    await procesar(await leerArchivo(file, (p, t) => etapa(t, .1 + p * .25)));
  } catch (e) { etapa("No se pudo leer el archivo: " + e.message, 0); }
}

// ---- Mapa: clic o arrastre del pin (sin cambiar el zoom)
iniciarMapa($("map"), (lat, lng) => fijarPunto(lat, lng, "ajuste manual en el mapa", false));

// ---- Ubicación manual
async function buscarDireccion() {
  const q = $("dirManual").value.trim(); if (!q) return;
  const n = norm(q);
  const col = COLONIAS.find(k => n.includes(norm(k.nombre)) || (n.length > 3 && norm(k.nombre).includes(n)));
  if (col) return fijarPunto(col.lat, col.lng, `"${col.nombre}" escrita por ti (base local de la demo)`);
  const g = await geocodificar(`${q}, Villahermosa, Tabasco, México`);
  if (g) fijarPunto(g.lat, g.lng, "dirección escrita por ti (Google Maps)");
  else $("mapaInfo").textContent = "No encontré esa dirección. Prueba otra referencia, escribe coordenadas o haz clic en el mapa.";
}
function usarCoordenadas() {
  const la = parseFloat($("latManual").value.replace(",", ".")), lo = parseFloat($("lngManual").value.replace(",", "."));
  if (isNaN(la) || isNaN(lo) || la < 14 || la > 33 || lo < -119 || lo > -86) {
    $("mapaInfo").textContent = "Coordenadas no válidas. Ejemplo: latitud 17.9892 y longitud -92.9475."; return;
  }
  fijarPunto(la, lo, "coordenadas escritas por ti");
}
$("btnDir").onclick = buscarDireccion;
$("btnCoord").onclick = usarCoordenadas;
$("dirManual").onkeydown = e => { if (e.key === "Enter") buscarDireccion(); };

// ---- Preguntas a la IA
async function preguntar() {
  const q = $("pregunta").value.trim(); if (!q) return;
  $("pregunta").value = "";
  const r = await responder(q, estado);
  estado.chat.unshift({ q, a: r.a, citas: r.citas });
  renderChat(estado.chat);
}
$("btnPreguntar").onclick = preguntar;
$("pregunta").onkeydown = e => { if (e.key === "Enter") preguntar(); };

// ---- Carga de contratos
$("archivo").onchange = e => procesarArchivo(e.target.files[0]);
const drop = $("drop");
["dragover", "dragenter"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add("over"); }));
["dragleave", "drop"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove("over"); }));
drop.addEventListener("drop", e => procesarArchivo(e.dataTransfer.files[0]));
$("btnManual").onclick = () => procesar($("txtManual").value);

// Enlaces para descargar contratos de prueba (.txt) y subirlos como archivo
Object.entries(EJEMPLOS).forEach(([k, t]) => {
  const a = document.createElement("a"); a.textContent = `${k}.txt`; a.download = `contrato_${k}.txt`;
  a.href = URL.createObjectURL(new Blob([t], { type: "text/plain;charset=utf-8" }));
  $("descargas").appendChild(a);
});
