// Fusiona el score: 60% reglas + 40% IA. Guardarraíl: la IA solo puede mover el segmento UN nivel.
// Si la IA ha fallado (rama de error), se usa solo el score por reglas (fallback).
const l = $('Scoring determinista (reglas ICP)').item.json;
const cfg = $('CONFIG · Parámetros globales').item.json;
const ia = $json.output && typeof $json.output === 'object' ? $json.output : null;
const orden = ['Cold', 'Warm', 'Hot'];
let scoreIa = null, final = l.score_reglas, modo = 'Solo reglas (fallback)';
if (ia && Number.isFinite(Number(ia.score_ia))) {
  scoreIa = Math.max(0, Math.min(100, Math.round(Number(ia.score_ia))));
  final = Math.round(0.6 * l.score_reglas + 0.4 * scoreIa);
  modo = 'IA + reglas';
}
let seg = final >= cfg.UMBRAL_HOT ? 'Hot' : final >= cfg.UMBRAL_WARM ? 'Warm' : 'Cold';
const diff = orden.indexOf(seg) - orden.indexOf(l.segmento_reglas);
if (Math.abs(diff) > 1) seg = orden[orden.indexOf(l.segmento_reglas) + Math.sign(diff)];
const razones = ia && Array.isArray(ia.razones) ? ia.razones.slice(0, 3) : ['Score calculado solo con reglas: ' + l.desglose_score];
return { json: {
  ...l,
  score_ia: scoreIa,
  score_final: final,
  segmento: seg,
  modo_scoring: modo,
  razones_ia: razones.join(' · '),
  dolor_principal: (ia && ia.dolor_principal) || l.problema.slice(0, 200),
  angulo: (ia && ia.angulo_personalizacion) || 'Planificar rutas en minutos en lugar de horas y reducir kilómetros en vacío',
  resumen_empresa: (ia && ia.resumen_empresa) || (l.web_descripcion || l.web_titulo || 'No disponible'),
  alertas_ia: ia && Array.isArray(ia.alertas) ? ia.alertas.join(' · ') : '',
} };
