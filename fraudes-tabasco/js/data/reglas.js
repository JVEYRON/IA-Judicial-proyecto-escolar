// Reglas de detección de cláusulas abusivas y faltantes. "ley" apunta a data/leyes.js
const pct = (s, re, min) => { const m = s.match(re); return !!m && +m[1] >= min; };

// Se evalúan frase por frase (texto normalizado: sin acentos y en minúsculas)
export const REGLAS = [
 {sev:"alto", t:"Pérdida de todo lo pagado sin devolución", d:"Cláusula desequilibrada: el comprador lo pierde todo y el vendedor no arriesga nada.", ley:"ccf1843",
  f:s=>/(perdera|pierde)\b.{0,60}(pagad|cantidad|anticipo|enganche|todo)|sin derecho a (devolucion|reembolso)|no habra (devolucion|reembolso)/.test(s)},
 {sev:"alto", t:"Pena convencional desproporcionada", d:"La penalización supera el 30% del valor del inmueble.", ley:"ccf1843",
  f:s=>pct(s,/pena convencional.{0,80}?(\d{2,3})\s*(%|por ciento)/,30)},
 {sev:"alto", t:"Rescisión unilateral", d:"Una sola parte puede terminar el contrato, sin juez y sin responsabilidad.", ley:"ccf1797",
  f:s=>/unilateral|a su exclusiva (voluntad|discrecion)|sin necesidad de (declaracion|resolucion) judicial/.test(s)},
 {sev:"alto", t:"Cambio de precio o condiciones sin consentimiento", d:"El vendedor puede modificar el precio a su criterio.", ley:"lfpc90",
  f:s=>/(modificar|aumentar|ajustar|cambiar).{0,50}(precio|costo|monto).{0,60}(sin previo aviso|sin consentimiento|a su juicio|cuando lo considere)/.test(s)},
 {sev:"alto", t:"Intereses moratorios excesivos", d:"Tasa mensual muy superior a lo razonable.", ley:"ccf2395",
  f:s=>pct(s,/(\d{1,3})\s*(%|por ciento)\s*(mensual|al mes)/,5)},
 {sev:"alto", t:"Renuncia a derechos del comprador", d:"Se le pide renunciar a la protección de PROFECO o a reclamar vicios ocultos.", ley:"lfpc90",
  f:s=>/renuncia\w*.{0,80}(derecho|accion|profeco|vicios ocultos|saneamiento)/.test(s)},
 {sev:"alto", t:"Pago total antes de escriturar", d:"Pagar el 100% antes de firmar ante notario te deja sin garantía.", ley:"ccf2316",
  f:s=>/(100\s*(%|por ciento)|pago total|totalidad del precio).{0,80}(antes de|previo a|al momento de)\b.{0,20}(firma|escritur)/.test(s)},
 {sev:"alto", t:"Entrega de escrituras ambigua", d:"No se fija fecha ni responsable para escriturar.", ley:"ccf2316",
  f:s=>/escritur/.test(s) && /(en su momento|cuando sea posible|cuando las condiciones lo permitan|a su conveniencia|sin fecha)/.test(s)},
 {sev:"alto", t:"Se vende posesión, no propiedad", d:"Los derechos posesorios o cesiones no equivalen a un título de propiedad.", ley:"ccf2316",
  f:s=>/derechos posesorios|cesion de derechos|constancia de posesion|carta de posesion|constancia ejidal/.test(s)},
 {sev:"prec", t:"Menciona tierra ejidal", d:"La tierra ejidal exige asamblea ejidal e inscripción en el Registro Agrario Nacional.", ley:"agraria",
  f:s=>/ejid|comisariado/.test(s)}
];

// Se evalúan sobre todo el documento (full) y sus frases (S)
export const AUSENCIAS = [
 {sev:"alto", t:"No menciona el folio real", d:"Sin folio real no puedes verificar la inscripción del inmueble en el Registro Público.", ley:"ccf3007", a:"Pide el folio real y verifícalo en el Registro Público de la Propiedad.",
  g:full=>!/folio real/.test(full)},
 {sev:"alto", t:"El vendedor no acredita su titularidad con escritura pública", d:"No se cita escritura pública, instrumento ni poder notarial.", ley:"ccf2316", a:"Solicita copia de la escritura y confírmala con un Notario Público.",
  g:full=>!/escritura publica|instrumento notarial|poder notarial/.test(full)},
 {sev:"prec", t:"No declara que el inmueble esté libre de gravámenes", d:"Podría tener hipotecas o embargos.", ley:"ccf3007", a:"Solicita un certificado de libertad de gravamen.",
  g:full=>!/libre de (todo )?(gravamen|gravamenes|limitacion)|sin gravamen/.test(full)},
 {sev:"prec", t:"Escrituración sin plazo claro", d:"No se indica en cuántos días o meses se firmará la escritura.", ley:"ccf2316", a:"Fija un plazo máximo para escriturar en el contrato.",
  g:(full,S)=>/escritur/.test(full) && !S.some(s=>/escritur/.test(s) && /(\d+\s*(dias|meses)|plazo|a mas tardar)/.test(s))}
];
