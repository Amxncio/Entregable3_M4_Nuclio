// Traduce la intención detectada por la IA en una acción comercial y un nuevo estado de la secuencia
const r = $('Extraer remitente y texto de la respuesta').item.json;
const lead = $('Notion · ¿El remitente es un lead?').item.json;
const ia = $json.output && typeof $json.output === 'object' ? $json.output : { intencion: 'otro', confianza: 0, resumen: 'La IA no pudo clasificar la respuesta', borrador_respuesta: '' };
const mapa = {
  interesado_reunion: { estado: 'Respondido', etiqueta: 'Interesado en reunión', emoji: '🟢', borrador: true },
  pide_info: { estado: 'Respondido', etiqueta: 'Pide info', emoji: '🔵', borrador: true },
  objecion_precio: { estado: 'Respondido', etiqueta: 'Objeción precio', emoji: '🟠', borrador: true },
  no_ahora: { estado: 'Pausada', etiqueta: 'No ahora', emoji: '🟡', borrador: false },
  baja: { estado: 'Baja', etiqueta: 'Baja', emoji: '🔴', borrador: false },
  fuera_oficina: { estado: 'Activa', etiqueta: 'Fuera de oficina', emoji: '⚪', borrador: false },
  otro: { estado: 'Respondido', etiqueta: 'Otro', emoji: '⚪', borrador: false },
};
const a = mapa[ia.intencion] || mapa.otro;
const conf = Number(ia.confianza) || 0;
const revisar = conf < 0.7;
const nombre = lead.name || lead.property_nombre || r.remitente_nombre;
const esc = (t) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const tg = a.emoji + ' <b>Respuesta de ' + esc(nombre) + '</b>\n'
  + '<b>Intención:</b> ' + a.etiqueta + ' (' + Math.round(conf * 100) + '% confianza)\n'
  + '<b>Resumen:</b> ' + esc(ia.resumen) + '\n'
  + '<b>Secuencia:</b> ' + (a.estado === 'Activa' ? 'sigue activa' : 'detenida → ' + a.estado)
  + (revisar ? '\n⚠️ Confianza baja: revisa la respuesta a mano.' : '')
  + (a.borrador && ia.borrador_respuesta ? '\n✍️ Tienes un borrador de respuesta en Gmail.' : '')
  + '\n<a href="' + lead.url + '">Abrir ficha en Notion</a>';
return { json: {
  ...r,
  page_id: lead.id,
  page_url: lead.url,
  lead_nombre: nombre,
  intencion: ia.intencion,
  intencion_etiqueta: a.etiqueta,
  confianza: conf,
  resumen: ia.resumen,
  estado_nuevo: a.estado,
  crear_borrador: a.borrador && Boolean(String(ia.borrador_respuesta || '').trim()),
  borrador: String(ia.borrador_respuesta || ''),
  telegram_html: tg,
} };
