// Motor de análisis legal (simulación de PLN por reglas): detecta cláusulas abusivas y faltantes
import { REGLAS, AUSENCIAS } from "../data/reglas.js";
import { norm } from "../utils.js";

export function analizarContrato(texto) {
  // Une saltos de línea sueltos (típicos del OCR) y conserva los párrafos (renglón vacío)
  const limpio = texto.replace(/\r/g, "").replace(/([^\n])\n(?=[^\n])/g, "$1 ");
  const orig = [];
  limpio.split(/\n{2,}/).forEach(b => {
    const ss = b.split(/(?<=[.;])\s+/).map(x => x.trim()).filter(Boolean);
    ss.forEach((s, k) => orig.push({ s, br: k === ss.length - 1 }));
  });
  const S = orig.map(o => norm(o.s)), full = S.join(" ");

  const clausulas = [];
  REGLAS.forEach(r => S.forEach((s, i) => {
    if (r.f(s)) clausulas.push({ sev: r.sev, t: r.t, d: r.d, ley: r.ley, idx: i, q: orig[i].s });
  }));
  clausulas.sort((a, b) => a.idx - b.idx).forEach((h, i) => h.n = i + 1);

  const faltantes = AUSENCIAS.filter(r => r.g(full, S)).map(r => ({ sev: r.sev, t: r.t, d: r.d, ley: r.ley, a: r.a }));
  return { orig, clausulas, faltantes };
}
