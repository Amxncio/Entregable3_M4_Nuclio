// Prepara la acción del enlace (agenda o baja) y la página HTML de confirmación con la marca RutaLogic
const p = $('Leer parámetros del enlace').item.json;
const lead = $json;
const nombre = lead.property_nombre || lead.name || '';
const esDemo = p.accion === 'demo';
const titulo = esDemo ? '¡Hecho, ' + nombre.split(' ')[0] + '!' : 'Te hemos dado de baja';
const texto = esDemo
  ? 'Hemos recibido tu solicitud. Un especialista de RutaLogic te escribirá en menos de 24 horas laborables para cerrar el día y la hora de tu demo de 15 minutos.'
  : 'No volverás a recibir emails comerciales de RutaLogic. Hemos registrado tu decisión conforme al RGPD. Si ha sido un error, responde a cualquiera de nuestros emails.';
const html = '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RutaLogic</title></head>'
  + '<body style="margin:0;background:#F4F1EA;font-family:Helvetica,Arial,sans-serif;color:#1B2433;">'
  + '<div style="max-width:520px;margin:64px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 10px 30px rgba(14,42,71,.08)">'
  + '<div style="background:#0E2A47;padding:22px 28px;font-size:22px;font-weight:700;color:#fff">Ruta<span style="color:#FF6A3D">Logic</span></div>'
  + '<div style="padding:32px 28px"><h1 style="margin:0 0 12px;font-size:24px">' + titulo + '</h1><p style="margin:0;font-size:16px;line-height:1.6;color:#3A4A5E">' + texto + '</p></div></div></body></html>';
const esc = (t) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
return { json: {
  page_id: lead.id,
  page_url: lead.url,
  accion: p.accion,
  estado_nuevo: esDemo ? 'Respondido' : 'Baja',
  intencion: esDemo ? 'Interesado en reunión' : 'Baja',
  resumen: esDemo ? 'El lead ha pulsado el botón de reservar demo en el email' : 'El lead se ha dado de baja desde el enlace del email',
  telegram_html: (esDemo ? '🎯 <b>' + esc(nombre) + ' quiere una demo</b>\nHa pulsado el botón del email. Llámale hoy.' : '🔕 <b>' + esc(nombre) + ' se ha dado de baja</b>\nSecuencia detenida (RGPD).') + '\n<a href="' + lead.url + '">Abrir ficha en Notion</a>',
  html,
} };
