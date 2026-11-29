// Scoring determinista 0-100 según el perfil de cliente ideal (ICP) de RutaLogic
const l = $json;
const tabla = {
  flota: { '1-9': 5, '10-49': 20, '50-199': 30, '200+': 25 },
  cargo: { 'Dirección general': 20, 'Operaciones / Logística': 20, 'Jefe de tráfico': 15, 'Compras': 8, 'Otro': 2 },
  sector: { 'Alimentación': 10, 'Bebidas': 10, 'Farmacia': 10, 'Paquetería': 10, 'Otro': 3 },
  herramienta: { 'Excel / papel': 15, 'Ninguna': 12, 'Software propio': 8, 'Otro SaaS': 5 },
  plazo: { 'Menos de 1 mes': 15, '1-3 meses': 10, '3-6 meses': 5, 'Solo explorando': 0 },
  presupuesto: { 'Más de 2.000 €/mes': 10, '500-2.000 €/mes': 7, 'Menos de 500 €/mes': 2, 'No indicado': 3 },
};
const desglose = {};
let total = 0;
for (const campo of Object.keys(tabla)) { const p = tabla[campo][l[campo]] ?? 0; desglose[campo] = p; total += p; }
const penal = {};
if (l.tipo_email === 'Gratuito') penal.email_gratuito = -10;
if (!l.mx_valido) penal.sin_mx = -15;
if (!l.web_accesible) penal.web_no_accesible = -3;
if (l.dominio_coincide_web) penal.bonus_dominio_coincide = 5;
for (const v of Object.values(penal)) total += v;
total = Math.max(0, Math.min(100, total));
const cfg = $('CONFIG · Parámetros globales').item.json;
const seg = total >= cfg.UMBRAL_HOT ? 'Hot' : total >= cfg.UMBRAL_WARM ? 'Warm' : 'Cold';
const texto = Object.entries({ ...desglose, ...penal }).map(([k, v]) => k + ': ' + (v > 0 ? '+' : '') + v).join(' | ');
const datos = [
  'LEAD: ' + l.nombre_completo + ' · ' + l.cargo + ' en ' + l.empresa,
  'Email: tipo ' + l.tipo_email + ' · dominio MX válido: ' + (l.mx_valido ? 'sí' : 'no') + ' · dominio coincide con la web: ' + (l.dominio_coincide_web ? 'sí' : 'no'),
  'Flota: ' + l.flota + ' vehículos · Sector: ' + l.sector + ' · Herramienta actual: ' + l.herramienta,
  'Plazo de implantación: ' + l.plazo + ' · Presupuesto: ' + l.presupuesto,
  'Problema contado por el lead: ' + l.problema,
  'WEB (' + (l.web || 'sin web') + '): ' + (l.web_accesible ? [l.web_titulo, l.web_descripcion, l.web_h1, l.web_texto.slice(0, 1800)].filter(Boolean).join(' | ') : 'no se pudo leer'),
].join('\n');
// Nota: el score por reglas NO se pasa a la IA para que su valoración sea independiente (evita el sesgo de anclaje).
return { json: { ...l, score_reglas: total, segmento_reglas: seg, desglose_score: texto, prompt_scoring: datos } };
