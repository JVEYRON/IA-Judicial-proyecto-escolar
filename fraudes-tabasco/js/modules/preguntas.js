// Preguntas y respuestas sobre el contrato.
// Modo local: busca en el texto y en los hallazgos. Con CONFIG.IA_ENDPOINT usa una IA real en tu servidor.
import { CONFIG } from "../config.js";
import { norm } from "../utils.js";
import { LEYES } from "../data/leyes.js";

const PARADA = new Set("para como esta este esos esas cual cuales cuanto cuando donde sobre tiene tengo puedo debo hay del los las una unos que por con sin mas muy pero son ser fue dice dicen contrato".split(" "));
const corto = s => s.length > 220 ? s.slice(0, 220) + "…" : s;
const ley = h => LEYES[h.ley] ? LEYES[h.ley].split(":")[0] : "";

export async function responder(pregunta, ctx) {
  if (!ctx.A) return { a: "Primero sube un contrato o pega su texto, y con gusto respondo tus preguntas sobre él.", citas: [] };
  if (CONFIG.IA_ENDPOINT) {
    try {
      const r = await fetch(CONFIG.IA_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pregunta, contrato: ctx.texto, hallazgos: [...ctx.A.clausulas, ...ctx.A.faltantes].map(h => h.t) }) });
      if (r.ok) { const j = await r.json(); if (j.respuesta) return { a: j.respuesta, citas: [] }; }
    } catch { /* si falla, se usa el modo local */ }
  }
  return local(pregunta, ctx);
}

function local(pregunta, { A, D, T, punto }) {
  const q = norm(pregunta), S = A.orig.map(o => norm(o.s));
  const buscar = re => A.orig.filter((o, i) => re.test(S[i])).map(o => corto(o.s)).slice(0, 3);
  const graves = A.clausulas.filter(h => h.sev === "alto");
  const falt = A.faltantes;
  const es = re => re.test(q);
  const nota = "\n\nRespuesta informativa: confirma con un Notario Público o abogado.";
  let a, citas = [];

  if (es(/resum|de que trata|que dice|explica|en que consiste/)) {
    const lugar = D && (D.lugar || (D.colonia && D.colonia.nombre));
    a = `Es un contrato${S.some(s => /compraventa/.test(s)) ? " de compraventa" : ""}${lugar ? ` sobre un inmueble en ${lugar}` : ""}${D && D.superficie ? `, de ${D.superficie}` : ""}${D && D.precio ? `, con precio de ${D.precio}` : ""}. Encontré ${A.clausulas.length} cláusulas señaladas (${graves.length} graves) y ${falt.length} datos o cláusulas que faltan.`;
  } else if (es(/firmar|seguro|confiable|riesgo|fraude|estafa|recomiend|conviene|confiar/)) {
    const malos = [...graves, ...falt.filter(h => h.sev === "alto")].slice(0, 3).map(h => "• " + h.t);
    const terr = T ? T.cards.find(c => c.sev !== "seg") : null;
    a = malos.length ? `No te recomiendo firmar todavía. Lo más grave:\n${malos.join("\n")}` :
        (A.clausulas.length || falt.length) ? "No veo riesgos graves, pero hay puntos por aclarar antes de firmar." : "No detecté riesgos graves en el texto del contrato.";
    if (terr) a += `\n\nSobre el terreno: ${terr.valor}. ${terr.d}`;
    a += nota;
  } else if (es(/abusiv|clausula|problema|trampa|mala/)) {
    a = A.clausulas.length ? "Cláusulas señaladas:\n" + A.clausulas.map(h => `• ${h.t} (${ley(h)})`).join("\n") : "No detecté cláusulas abusivas en el texto.";
  } else if (es(/rescin|cancel|terminar|arrepent|echarme/)) {
    citas = buscar(/rescin|rescision|cancel|terminar/);
    a = citas.length ? "Esto dice el contrato sobre la rescisión o cancelación." : "El contrato no menciona cómo se puede rescindir o cancelar; conviene que lo defina por escrito.";
    if (A.clausulas.some(h => h.t === "Rescisión unilateral")) a += "\nOjo: una de las partes puede rescindir sola, y la ley no permite dejar el cumplimiento al arbitrio de una sola parte (CCF art. 1797).";
  } else if (es(/pena|penaliz|incumpl|multa|pierdo|perder/)) {
    citas = buscar(/pena|incumpl|perdera|pierde/);
    a = citas.length ? "Esto dice el contrato sobre penalizaciones por incumplimiento. La pena convencional no puede exceder la obligación principal (CCF art. 1843)." : "El contrato no menciona penalizaciones.";
  } else if (es(/interes|mora|atras/)) {
    citas = buscar(/interes|mora/);
    a = citas.length ? "Esto dice el contrato sobre intereses y atrasos." : "El contrato no menciona intereses por atraso.";
  } else if (es(/escritur|plazo|entreg|notari/)) {
    citas = buscar(/escritur|notari/);
    a = citas.length ? "Esto dice el contrato sobre la escrituración." : "El contrato no habla de la escrituración.";
    const am = A.clausulas.find(h => h.t === "Entrega de escrituras ambigua") || falt.find(h => h.t === "Escrituración sin plazo claro");
    if (am) a += `\nAlerta: ${am.t.toLowerCase()}. Exige fecha y responsable por escrito.`;
  } else if (es(/precio|costo|cuanto|pago|pagar|enganche|saldo|dinero/)) {
    citas = buscar(/pag|enganche|precio|saldo/);
    a = `${D && D.precio ? `El precio que aparece es ${D.precio}. ` : "No encontré un precio claro. "}${citas.length ? "Así se establece el pago." : ""}`;
    if (A.clausulas.some(h => h.t === "Pago total antes de escriturar")) a += "\nOjo: se pide pagar todo antes de escriturar, lo que te deja sin garantía.";
  } else if (es(/folio|registro|gravamen|hipoteca|embargo/)) {
    citas = buscar(/folio|gravamen|registro publico/);
    a = (D && D.folio ? `El contrato cita el folio real ${D.folio}. ` : "El contrato no menciona folio real. ") +
        (falt.some(h => h.t.includes("gravámenes")) ? "Tampoco declara que el inmueble esté libre de gravámenes; pide un certificado de libertad de gravamen." : "");
  } else if (es(/ubic|donde|direccion|colonia|terreno|inunda|ejid|regulariz|mapa|zona/)) {
    const lugar = D && (D.lugar || (D.colonia && D.colonia.nombre));
    a = lugar ? `El contrato ubica el inmueble en ${lugar}.` : "El contrato no indica una ubicación clara; ubícala manualmente en el mapa.";
    if (punto && T) a += "\n" + T.cards.map(c => `• ${c.titulo}: ${c.valor}`).join("\n");
  } else if (es(/superficie|metros|hectarea|tamano|medida/)) {
    a = D && D.superficie ? `La superficie que aparece es ${D.superficie}.` : "No encontré la superficie en el contrato.";
  } else if (es(/profeco|derecho|vicios|garantia|renuncia/)) {
    citas = buscar(/renuncia|profeco|vicios|garantia/);
    a = citas.length ? "Esto dice el contrato sobre derechos y garantías. La ley no permite renunciar a la protección del consumidor (LFPC art. 90)." : "No veo cláusulas de renuncia a tus derechos.";
  } else if (es(/que hago|que debo|siguiente paso|consejo|hacer ahora/)) {
    const acc = [...new Set([...falt, ...(T ? T.cards : [])].map(h => h.a).filter(Boolean))].slice(0, 4);
    a = "Pasos sugeridos:\n" + [...acc, "Revisa el contrato con un Notario Público antes de pagar."].map(t => "• " + t).join("\n");
  } else {
    const toks = q.split(/[^a-z0-9]+/).filter(t => t.length > 3 && !PARADA.has(t));
    const pts = S.map((s, i) => [toks.filter(t => s.includes(t)).length, i]).filter(x => x[0] > 0).sort((x, y) => y[0] - x[0]).slice(0, 2);
    if (pts.length) { citas = pts.map(x => corto(A.orig[x[1]].s)); a = "Esto es lo más cercano que encontré en el contrato."; }
    else a = "No encontré eso en el contrato. Prueba preguntar por el precio, la escrituración, penalizaciones, rescisión, ubicación o riesgos.";
  }
  return { a, citas };
}
