// Nodo: «Decidir ruta y escalado» (Run Once for Each Item)
// Combina la clasificación de la IA con reglas de negocio deterministas.
// Si la IA falla (error o JSON inválido), clasifica por reglas: el flujo nunca se para.
const ticket = $('Adjuntar catálogo FAQ').item.json;
const cfg = ticket.cfg || {};
const ia = $json.output && typeof $json.output === 'object' ? $json.output : null;

const CATS = ['cuotas_pagos', 'reservas_app', 'membresia_bajas', 'instalaciones', 'entrenamiento_salud', 'otros'];
const PRIOS = ['baja', 'media', 'alta', 'critica'];
const SENTS = ['positivo', 'neutro', 'negativo', 'muy_negativo'];
const texto = (ticket.asunto + ' ' + ticket.mensaje).toLowerCase();

// ---------- Clasificación por reglas (fallback) ----------
function porReglas() {
  const has = (re) => re.test(texto);
  let categoria = 'otros';
  if (has(/cobr|recibo|factur|iban|cuota|precio|pago|cargo|reembols/)) categoria = 'cuotas_pagos';
  else if (has(/app|contraseñ|password|qr|reserv|clase|login|sesión/)) categoria = 'reservas_app';
  else if (has(/baja|pausa|congel|invitad|edad|alta|titular/)) categoria = 'membresia_bajas';
  else if (has(/horario|taquilla|ducha|vestuario|máquina|maquina|limpieza|aire/)) categoria = 'instalaciones';
  else if (has(/entrenador|rutina|lesi|dolor|salud/)) categoria = 'entrenamiento_salud';
  let prioridad = 'media';
  if (has(/denunci|abogad|demanda|lesi[oó]n grave|herid|ambulancia|desmay|robo|acoso|fuga de datos/)) prioridad = 'critica';
  else if (has(/urgente|no puedo entrar|duplicad|dos veces|inaceptable|vergüenza/)) prioridad = 'alta';
  else if (has(/¿|cómo|como puedo|horario|información/)) prioridad = 'baja';
  const sentimiento = has(/vergüenza|inaceptable|harto|estafa|fatal|denunci/) ? 'muy_negativo' : has(/molest|enfad|mal|error|no funciona/) ? 'negativo' : 'neutro';
  return {
    categoria, prioridad, sentimiento,
    complejidad: prioridad === 'critica' ? 9 : prioridad === 'alta' ? 6 : 4,
    es_faq: false, faq_id: '', riesgos: [], requiere_humano: true,
    resumen: ticket.asunto, motivo: 'Clasificado por reglas: la IA no respondió a tiempo o devolvió un formato inválido.',
    confianza: 0.4,
  };
}

let c = ia || porReglas();
const modo_clasificacion = ia ? 'IA' : 'Reglas (fallback)';

// Saneado de valores fuera de los enumerados
c.categoria = CATS.includes(c.categoria) ? c.categoria : 'otros';
c.prioridad = PRIOS.includes(c.prioridad) ? c.prioridad : 'media';
c.sentimiento = SENTS.includes(c.sentimiento) ? c.sentimiento : 'neutro';
c.complejidad = Math.min(10, Math.max(1, Math.round(Number(c.complejidad) || 5)));
c.confianza = Math.min(1, Math.max(0, Number(c.confianza) || 0));
c.riesgos = Array.isArray(c.riesgos) ? c.riesgos.filter((r) => r && r !== 'ninguno') : [];

// ---------- Reglas de escalado al supervisor ----------
const motivos = [];
if (c.prioridad === 'critica') motivos.push('prioridad crítica');
const graves = c.riesgos.filter((r) => ['legal', 'salud_lesion', 'seguridad', 'acoso', 'datos_personales'].includes(r));
if (graves.length) motivos.push('riesgo: ' + graves.join(', '));
if (c.riesgos.includes('cobro_indebido') && ['negativo', 'muy_negativo'].includes(c.sentimiento)) motivos.push('cobro indebido con cliente molesto');
if (c.sentimiento === 'muy_negativo' && c.prioridad === 'alta' && (c.complejidad >= 7 || c.riesgos.some((r) => ['reputacion', 'baja_cliente'].includes(r)))) motivos.push('cliente muy enfadado con riesgo de baja o reputación');
if (ticket.plan === 'Premium' && ['alta', 'critica'].includes(c.prioridad)) motivos.push('socio Premium con prioridad alta');
if (c.complejidad >= 9) motivos.push('complejidad ' + c.complejidad + '/10');
// Red de seguridad independiente de la IA
if (/denunci|abogad|demanda|ocu\b|hoja de reclamaci|lesi[oó]n|herid|ambulancia|desmay|robo|acoso/.test(texto) && !motivos.length) {
  motivos.push('palabras de riesgo detectadas en el mensaje');
}
const escalar = motivos.length > 0;

// ---------- ¿Se resuelve con FAQ? ----------
const faq = (ticket.faqs || []).find((f) => f.faq_id === String(c.faq_id || '').trim());
const umbral = Number(cfg.umbral_confianza_faq ?? 0.6);
const maxComplejidad = Number(cfg.complejidad_max_faq ?? 4);
const esFaq = !escalar && c.es_faq === true && !!faq && c.complejidad <= maxComplejidad && c.confianza >= umbral && c.requiere_humano !== true;

let motivo_no_faq = '';
if (!esFaq && c.es_faq) {
  motivo_no_faq = escalar ? 'se escala' : !faq ? 'FAQ sugerida no existe en la base' : c.complejidad > maxComplejidad ? 'complejidad alta' : c.confianza < umbral ? 'confianza IA baja' : 'requiere intervención humana';
}

const ruta = esFaq ? 'faq' : escalar ? 'supervisor' : 'agente';
const SLA = { critica: '1 hora', alta: '4 horas', media: '24 horas', baja: '48 horas' };
const { faqs, faq_catalogo, ...base } = ticket;

return {
  json: {
    ...base,
    categoria: c.categoria,
    prioridad: c.prioridad,
    complejidad: c.complejidad,
    sentimiento: c.sentimiento,
    riesgos: c.riesgos.join(', '),
    es_faq: esFaq,
    faq_id: esFaq ? faq.faq_id : '',
    faq_pregunta: esFaq ? faq.pregunta : '',
    faq_respuesta: esFaq ? faq.respuesta : '',
    motivo_no_faq,
    resumen_ia: String(c.resumen || '').slice(0, 300),
    motivo_ia: String(c.motivo || '').slice(0, 500),
    confianza_ia: Number(c.confianza.toFixed(2)),
    modo_clasificacion,
    escalar,
    motivo_escalado: motivos.join(' · '),
    ruta,
    sla: SLA[c.prioridad],
  },
};
