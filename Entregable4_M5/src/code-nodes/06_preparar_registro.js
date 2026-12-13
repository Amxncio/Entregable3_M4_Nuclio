// Nodo: «Preparar registro» (Run Once for Each Item)
// Punto único de trazabilidad: todos los caminos (FAQ, agente, supervisor y
// rechazados) acaban aquí con el mismo esquema, que se guarda en Sheets y en Notion.
const t = $json;
const ETQ_CAT = { cuotas_pagos: 'Cuotas y pagos', reservas_app: 'Reservas y app', membresia_bajas: 'Membresía y bajas', instalaciones: 'Instalaciones', entrenamiento_salud: 'Entrenamiento y salud', otros: 'Otros' };
const ETQ_PRIO = { critica: 'Crítica', alta: 'Alta', media: 'Media', baja: 'Baja' };
const ETQ_SENT = { positivo: 'Positivo', neutro: 'Neutro', negativo: 'Negativo', muy_negativo: 'Muy negativo' };
const ETQ_RUTA = { faq: 'FAQ automática', agente: 'Agente', supervisor: 'Supervisor' };

const rechazado = t.valido === false;
const estado = rechazado ? 'Rechazado' : t.estado || (t.ruta === 'faq' ? 'Resuelto · FAQ' : t.escalar ? 'Escalado' : 'Asignado');

const fila = {
  ticket_id: t.ticket_id,
  fecha: t.fecha,
  canal: t.canal,
  cliente: t.nombre || '',
  email: t.email || '',
  asunto: t.asunto || '',
  mensaje: String(t.mensaje || '').slice(0, 1000),
  categoria: rechazado ? '' : t.categoria,
  prioridad: rechazado ? '' : t.prioridad,
  complejidad: rechazado ? '' : t.complejidad,
  sentimiento: rechazado ? '' : t.sentimiento,
  es_faq: t.ruta === 'faq' ? 'si' : 'no',
  faq_id: t.faq_id || '',
  ruta: rechazado ? 'rechazado' : t.ruta,
  agente_id: t.ruta === 'faq' || rechazado ? '' : t.agente_id || '',
  agente: rechazado ? '' : t.ruta === 'faq' ? 'Auto-respuesta FAQ' : t.agente_nombre || '',
  escalado: t.escalar ? 'si' : 'no',
  motivo_escalado: rechazado ? 'Rechazado: ' + t.errores : t.motivo_escalado || '',
  estado,
  respuesta_enviada: t.respuesta_enviada || (rechazado ? 'no' : 'acuse'),
  confianza_ia: t.confianza_ia ?? '',
  modelo_ia: t.modo_clasificacion || '',
  resumen_ia: t.resumen_ia || '',
  execution_id: $execution.id,
};

return {
  json: {
    ...fila,
    // Campos solo para Notion y para marcar el email como leído
    n_categoria: ETQ_CAT[t.categoria] || 'Otros',
    n_prioridad: ETQ_PRIO[t.prioridad] || 'Baja',
    n_sentimiento: ETQ_SENT[t.sentimiento] || 'Neutro',
    n_ruta: ETQ_RUTA[t.ruta] || 'Agente',
    n_canal: t.canal_label || 'Chat/Web',
    n_fecha_iso: t.fecha_iso,
    n_faq: t.faq_id ? `${t.faq_id} · ${t.faq_pregunta || ''} (${t.respuesta_origen || ''})` : '',
    n_escalado: !!t.escalar,
    n_rechazado: rechazado,
    gmail_message_id: t.gmail_message_id || '',
  },
};
