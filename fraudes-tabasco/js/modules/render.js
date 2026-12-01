// Dibuja en pantalla: documento analizado, terreno y reporte preventivo
import { $, esc } from "../utils.js";
import { LEYES } from "../data/leyes.js";

const item = h => `<li class="${h.sev}"${h.idx !== undefined ? ` data-idx="${h.idx}"` : ""}>
  ${h.n ? `<span class="num">${h.n}</span>` : ""}
  <div><strong>${h.t}</strong><p>${h.d}</p>
  ${h.ley ? `<p class="ley">Fundamento: ${LEYES[h.ley]}</p>` : ""}
  ${h.q ? `<q>${esc(h.q.length > 200 ? h.q.slice(0, 200) + "…" : h.q)}</q>` : ""}</div></li>`;

export function renderDocumento(A) {
  $("sec-visor").hidden = false;
  const marcas = {};
  A.clausulas.forEach(h => {
    const m = marcas[h.idx] ??= { n: [], sev: "prec" };
    m.n.push(h.n); if (h.sev === "alto") m.sev = "alto";
  });
  $("visor").innerHTML = A.orig.map((o, i) => {
    const m = marcas[i];
    const t = m ? `<mark class="${m.sev}" id="m${i}">${esc(o.s)}<sup>${m.n.join(",")}</sup></mark>` : esc(o.s);
    return t + (o.br ? "<br><br>" : " ");
  }).join("");

  const nA = A.clausulas.filter(h => h.sev === "alto").length;
  $("conteo").textContent = `${A.clausulas.length} cláusulas señaladas (${nA} graves) y ${A.faltantes.length} datos o cláusulas que faltan. Haz clic en una para verla en el documento.`;
  $("listaClausulas").innerHTML = A.clausulas.map(item).join("") ||
    item({ sev: "seg", t: "No se detectaron cláusulas abusivas", d: "Aun así, confirma el contrato con un Notario Público." });
  $("listaFaltantes").innerHTML = A.faltantes.map(item).join("") ||
    item({ sev: "seg", t: "Contiene los datos clave", d: "Folio real, escritura pública, libertad de gravamen y plazo de escrituración." });

  document.querySelectorAll("#listaClausulas li[data-idx]").forEach(li => li.onclick = () => {
    const m = $("m" + li.dataset.idx); if (!m) return;
    m.scrollIntoView({ behavior: "smooth", block: "center" });
    m.classList.add("flash"); setTimeout(() => m.classList.remove("flash"), 1500);
  });
}

export function renderTerreno(D, punto, T) {
  $("sec-terreno").hidden = false;
  $("terrInfo").textContent = punto
    ? `Ubicación: ${punto.lat.toFixed(4)}, ${punto.lng.toFixed(4)} · Fuente: ${punto.fuente}`
    : "No se encontró la ubicación en el contrato. Haz clic en el mapa para elegir el terreno.";
  const datos = D ? [["Ubicación", D.lugar || (D.colonia && D.colonia.nombre)], ["Superficie", D.superficie],
    ["Folio real", D.folio], ["Clave catastral", D.catastral], ["Precio", D.precio]] : [];
  $("chips").innerHTML = datos.map(([k, v]) =>
    v ? `<span class="chip"><b>${k}:</b> ${esc(String(v))}</span>` : `<span class="chip falta"><b>${k}:</b> no aparece</span>`).join("");
  $("cardsTerreno").innerHTML = T ? T.cards.map(c => `<div class="tcard ${c.sev}"><small>${c.titulo}</small><strong>${c.valor}</strong><p>${c.d}</p>${c.ley ? `<p>${LEYES[c.ley]}</p>` : ""}</div>`).join("") : "";
}

export function renderReporte(A, T) {
  const todos = [...(A ? [...A.clausulas, ...A.faltantes] : []), ...(T ? T.cards : [])];
  if (!todos.length) return;
  $("sec-reporte").hidden = false;
  const alto = todos.filter(h => h.sev === "alto").length, prec = todos.filter(h => h.sev === "prec").length;
  const nivel = alto ? "alto" : (prec || !A || !T) ? "prec" : "seg";
  const txt = { alto: ["Riesgo alto", "No se recomienda avanzar sin asesoría notarial."],
                prec: ["Precaución", "Hay puntos por aclarar antes de firmar o pagar."],
                seg:  ["Seguro", "No se detectaron riesgos relevantes en esta revisión."] }[nivel];
  $("lights").className = "lights " + nivel;
  $("nivel").className = "nivel " + nivel; $("nivel").textContent = txt[0];
  $("resumen").textContent = `${txt[1]} Hallazgos graves: ${alto} · a revisar: ${prec}.` +
    (!A ? " Falta cargar el contrato." : !T ? " Falta ubicar el terreno." : "");

  const acc = [...new Set(todos.map(h => h.a).filter(Boolean))];
  if (A && A.clausulas.some(h => h.sev === "alto")) acc.unshift("Pide eliminar o renegociar las cláusulas marcadas en rojo, con ayuda de un abogado.");
  if (alto) acc.unshift("No pagues ni firmes hasta revisar el contrato con un Notario Público.");
  if (!acc.length) acc.push("Confirma los datos con un Notario Público antes de firmar.");
  $("acciones").innerHTML = acc.map(t => `<li class="${alto ? "prec" : "seg"}"><div>${t}</div></li>`).join("");
}

// Color y mensaje de la ubicación fijada (debajo del mapa)
export function renderEstadoUbi(e) {
  const el = $("estadoUbi");
  el.style.setProperty("--c", e ? e.color : "#7A8A90");
  el.innerHTML = e ? `<strong>${e.titulo}</strong><span>${e.d}</span>` : "Aún no hay ubicación elegida.";
}

// Historial de preguntas y respuestas (la más reciente arriba)
export function renderChat(hist) {
  $("chatLista").innerHTML = hist.map(h => `<div class="qa"><p class="q">${esc(h.q)}</p>
    <p class="a">${esc(h.a).replace(/\n/g, "<br>")}</p>
    ${h.citas.length ? `<div class="citas"><small>En el contrato:</small>${h.citas.map(c => `<q>${esc(c)}</q>`).join("")}</div>` : ""}</div>`).join("");
}
