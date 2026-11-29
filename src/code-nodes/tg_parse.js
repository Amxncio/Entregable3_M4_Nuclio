// Interpreta el botón pulsado por el comercial en Telegram (callback_data = "accion:pageId")
const q = $json.callback_query || {};
const [accion, pageId] = String(q.data || '').split(':');
const quien = [q.from && q.from.first_name, q.from && q.from.last_name].filter(Boolean).join(' ') || 'Comercial';
const acciones = {
  own: { estado: 'Asignada a comercial', texto: '📞 ' + quien + ' se encarga de llamar a este lead', aviso: 'Asignado a ti. ¡A por él!' },
  agd: { estado: 'Asignada a comercial', texto: '📅 Enlace de agenda enviado al lead por ' + quien, aviso: 'Enviando enlace de agenda…' },
  drop: { estado: 'Descartado', texto: '🗑 Lead descartado por ' + quien, aviso: 'Lead descartado' },
};
const a = acciones[accion] || acciones.own;
return { json: {
  accion, page_id: pageId, quien,
  estado_nuevo: a.estado, texto_confirmacion: a.texto, aviso: a.aviso,
  query_id: q.id, chat_id: q.message && q.message.chat && q.message.chat.id,
  enviar_agenda: accion === 'agd',
} };
