// Capas territoriales ILUSTRATIVAS (no oficiales).
// En un proyecto real se sustituyen por CENAPRED, Atlas de Riesgos de Tabasco, RAN e INEGI.
export const ZONAS = {
  inundacion: { color:"#3A8FC4", pts:[[18.006,-92.938],[18.006,-92.918],[17.985,-92.910],[17.960,-92.922],[17.960,-92.942],[17.985,-92.936]] },
  ejido:      { color:"#B8893C", pts:[[17.965,-92.885],[17.965,-92.855],[17.935,-92.855],[17.935,-92.885]] },
  urbana:     { color:"#2E9E5B", pts:[[18.012,-92.968],[18.012,-92.946],[17.986,-92.946],[17.986,-92.968]] }
};

// Colonias y localidades de prueba (coordenadas aproximadas, solo para la demo)
export const COLONIAS = [
  { nombre:"Tabasco 2000",   lat:17.9990, lng:-92.9560 },
  { nombre:"Gaviotas Sur",   lat:17.9780, lng:-92.9300 },
  { nombre:"Plátano y Cacao",lat:17.9500, lng:-92.8700 },
  { nombre:"Pomoca",         lat:17.9450, lng:-92.8650 }
];
