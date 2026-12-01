// Integración con Google Maps: mapa, polígonos de riesgo, pin arrastrable con color por zona, clic y geocodificación
import { CONFIG } from "../config.js";
import { ZONAS } from "../data/zonas.js";

let map, marker, geocoder, contenedor;

function cargarGoogleMaps(key) {
  return new Promise((ok, fallo) => {
    if (window.google && google.maps) return ok();
    window.__gmInit = ok;
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${key}&callback=__gmInit`;
    s.onerror = () => fallo(new Error("No se pudo cargar Google Maps"));
    document.head.appendChild(s);
  });
}

// onMover(lat, lng): se llama al hacer clic en el mapa o al arrastrar el pin
export async function iniciarMapa(el, onMover) {
  contenedor = el;
  if (CONFIG.GOOGLE_MAPS_API_KEY.startsWith("TU_")) {
    el.innerHTML = "Falta tu llave de Google Maps.<br>Pégala en <b>js/config.js</b>. Mientras tanto, la ubicación y el análisis funcionan con coordenadas o colonias.";
    return false;
  }
  try { await cargarGoogleMaps(CONFIG.GOOGLE_MAPS_API_KEY); }
  catch { el.textContent = "No se pudo cargar Google Maps. Revisa tu llave y tu conexión."; return false; }

  el.innerHTML = ""; el.style.display = "block"; el.style.padding = "0";
  map = new google.maps.Map(el, { center: CONFIG.CENTRO, zoom: 12, streetViewControl: false });
  marker = new google.maps.Marker({ map, draggable: true, visible: false });
  geocoder = new google.maps.Geocoder();
  Object.values(ZONAS).forEach(z => new google.maps.Polygon({
    map, paths: z.pts.map(([lat, lng]) => ({ lat, lng })),
    strokeColor: z.color, strokeWeight: 2, fillColor: z.color, fillOpacity: .3, clickable: false
  }));
  map.addListener("click", e => onMover(e.latLng.lat(), e.latLng.lng()));
  marker.addListener("dragend", e => onMover(e.latLng.lat(), e.latLng.lng()));
  return true;
}

// acercar = true centra y acerca el mapa; en clics y arrastres se deja el zoom como está
export function ubicar(lat, lng, color = "#B3261E", acercar = true) {
  if (!map) {
    if (contenedor) contenedor.innerHTML = `Ubicación elegida:<br><b>${lat.toFixed(4)}, ${lng.toFixed(4)}</b><br>(el mapa aparece al configurar la llave de Google Maps)`;
    return;
  }
  marker.setIcon({ path: google.maps.SymbolPath.CIRCLE, scale: 11, fillColor: color, fillOpacity: 1, strokeColor: "#fff", strokeWeight: 3 });
  marker.setPosition({ lat, lng }); marker.setVisible(true);
  if (acercar) { marker.setAnimation(google.maps.Animation.DROP); map.panTo({ lat, lng }); map.setZoom(15); }
}

export function geocodificar(consulta) {
  return new Promise(ok => {
    if (!geocoder) return ok(null);
    geocoder.geocode({ address: consulta }, (r, s) => {
      ok(s === "OK" ? { lat: r[0].geometry.location.lat(), lng: r[0].geometry.location.lng() } : null);
    });
  });
}
