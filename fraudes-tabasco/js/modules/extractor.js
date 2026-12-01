// Extrae del contrato: ubicación, superficie, folio, clave catastral, precio y cómo describe el terreno
import { COLONIAS } from "../data/zonas.js";
import { norm } from "../utils.js";

export function extraerDatos(texto) {
  const n = norm(texto), d = {};

  const c = texto.match(/(-?\d{1,2}\.\d{3,})\s*[,;]\s*(-?\d{2,3}\.\d{3,})/);
  if (c && +c[1] > 14 && +c[1] < 33 && +c[2] < -86 && +c[2] > -119) d.coords = { lat: +c[1], lng: +c[2] };

  d.colonia = COLONIAS.find(k => n.includes(norm(k.nombre)));
  const l = texto.match(/(colonia|fraccionamiento|ejido|poblado|ranchería|rancheria)\s+([A-ZÁÉÍÓÚÑ][\wáéíóúñ]*(?:\s+(?:de|del|y|la|las|los)?\s*[A-ZÁÉÍÓÚÑ0-9][\wáéíóúñ]*){0,3})/);
  const calle = texto.match(/(calle|avenida|av\.|carretera|boulevard|blvd\.)\s+[^,.;\n]{3,50}/i);
  d.lugar = l ? `${l[1]} ${l[2]}` : null;
  d.consulta = (l || calle) ? [calle && calle[0], d.lugar, "Villahermosa, Tabasco, México"].filter(Boolean).join(", ") : null;

  const sup = texto.match(/(\d[\d,.]*)\s*(m2|m²|metros cuadrados|hect[aá]reas|has?\b)/i);
  d.superficie = sup ? `${sup[1]} ${sup[2]}` : null;
  const folio = n.match(/folio real(?: electronico)?\s*(?:numero|no\.?)?\s*:?\s*(\d+)/);
  d.folio = folio ? folio[1] : null;
  const cat = n.match(/clave catastral\s*:?\s*([a-z0-9\-]+)/);
  d.catastral = cat ? cat[1] : null;
  const pr = texto.match(/\$\s?([\d,]+(?:\.\d+)?)/);
  d.precio = pr ? "$" + pr[1] : null;

  // Cómo describe el contrato la naturaleza del terreno (para compararlo con el mapa)
  d.afirma = {
    privada: /propiedad privada|dominio pleno|regularizad|escritura publica|folio real/.test(n),
    ejidal: /ejid|parcela|comisariado/.test(n)
  };
  return d;
}
