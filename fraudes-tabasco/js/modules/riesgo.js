// Evaluación territorial: cruza las coordenadas con las capas de riesgo y con lo que dice el contrato
import { ZONAS } from "../data/zonas.js";
import { enPoligono } from "../utils.js";

export function evaluarTerreno(p, afirma = {}) {
  const z = zonasEn(p.lat, p.lng);
  const ejido = z.includes("ejido"), inunda = z.includes("inundacion"), urbana = z.includes("urbana");

  const regimen = ejido
    ? { sev:"alto", titulo:"Situación del terreno", valor:"Ejidal, sin regularizar", d:"El predio cae dentro de un núcleo ejidal. No puede venderse como propiedad privada sin regularización.", ley:"agraria", a:"Consulta el Registro Agrario Nacional antes de pagar." }
    : urbana
    ? { sev:"seg", titulo:"Situación del terreno", valor:"Zona urbana regularizada", d:"El predio está en una zona urbana con regularización en la capa de la demo." }
    : inunda
    ? { sev:"seg", titulo:"Situación del terreno", valor:"Sin terreno ejidal detectado", d:"No cae en núcleo ejidal. Confirma de todos modos el uso de suelo con el catastro municipal." }
    : { sev:"prec", titulo:"Situación del terreno", valor:"Sin información en las capas de la demo", d:"No hay datos suficientes para confirmar su regularización.", a:"Verifica el uso de suelo con el catastro municipal." };

  const inund = inunda
    ? { sev:"prec", titulo:"Riesgo de inundación", valor:"Zona propensa a inundación", d:"Cercano al río Grijalva, con historial de anegamiento en Tabasco.", a:"Pide a Protección Civil la constancia de riesgo y cotiza seguro y obras de mitigación." }
    : (ejido || urbana)
    ? { sev:"seg", titulo:"Riesgo de inundación", valor:"Sin riesgo identificado", d:"El punto no cae en el polígono de inundación de la demo." }
    : { sev:"prec", titulo:"Riesgo de inundación", valor:"Sin información", d:"Fuera de las capas de la demo." };

  let coin;
  if (ejido && afirma.privada && !afirma.ejidal)
    coin = { sev:"alto", titulo:"¿Coincide con el contrato?", valor:"No coincide", d:"El contrato lo describe como propiedad privada o regularizada, pero el mapa lo ubica en terreno ejidal.", ley:"agraria", a:"No firmes: exige pruebas de que el terreno salió del régimen ejidal." };
  else if (afirma.privada || afirma.ejidal)
    coin = { sev:"seg", titulo:"¿Coincide con el contrato?", valor:"Sin contradicciones", d:"Lo que dice el contrato sobre el terreno no contradice lo que muestra el mapa." };
  else
    coin = { sev:"prec", titulo:"¿Coincide con el contrato?", valor:"No se puede comparar", d:"El contrato no describe el régimen del terreno." };

  return { zonas: z, cards: [regimen, inund, coin] };
}

export const zonasEn = (lat, lng) => Object.keys(ZONAS).filter(k => enPoligono(lat, lng, ZONAS[k].pts));

// Color y mensaje que se muestran en cuanto se fija un punto en el mapa
export function estadoUbicacion(lat, lng) {
  const z = zonasEn(lat, lng);
  if (z.includes("ejido")) return { color:"#B8893C", titulo:"No regularizada: terreno ejidal", d:"El punto cae en un núcleo ejidal sin regularizar. Hay riesgo de fraude si se vende como propiedad privada." };
  if (z.includes("inundacion")) return { color:"#3A8FC4", titulo:"Zona con riesgo de inundación", d:"El punto cae en un polígono propenso a inundación. Evalúa seguro y obras de mitigación." };
  if (z.includes("urbana")) return { color:"#2E9E5B", titulo:"Zona urbana regularizada", d:"El punto cae en una zona urbana regularizada, sin alertas en las capas de la demo." };
  return { color:"#7A8A90", titulo:"Sin información en las capas de la demo", d:"Verifica el uso de suelo y el riesgo con el catastro municipal." };
}
