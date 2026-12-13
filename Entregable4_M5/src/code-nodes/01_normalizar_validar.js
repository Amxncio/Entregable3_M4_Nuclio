// Nodo: «Normalizar y validar ticket» (Run Once for Each Item)
// Une los 3 canales en un único esquema y valida sin lanzar excepciones:
// un ticket incorrecto se marca como no válido y se registra, nunca rompe el flujo.
const t = $json;
const cfg = t.cfg || {};
const errores = [];

const limpiar = (s) => String(s ?? '')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]*>/g, ' ')
  .replace(/&nbsp;/g, ' ')
  .replace(/&[a-z]+;/gi, ' ')
  .replace(/[ \t]+/g, ' ')
  .replace(/\n{3,}/g, '\n\n')
  .trim();

// Email
const emailRaw = limpiar(t.email).toLowerCase();
const m = emailRaw.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
const email = m ? m[0].toLowerCase() : '';
if (!email) errores.push('email ausente o no válido');

// Mensaje (en email se corta el hilo citado)
let mensaje = limpiar(t.mensaje);
if (t.canal === 'email') {
  mensaje = mensaje.split(/\n?(El .{5,120} escribió:|On .{5,120} wrote:|-----Original Message-----)/)[0].trim();
}
if (mensaje.length < 10) errores.push('mensaje vacío o demasiado corto (mínimo 10 caracteres)');
if (mensaje.length > 4000) mensaje = mensaje.slice(0, 4000) + '…';

// Evitar bucles: no procesar los emails que genera el propio sistema
// (remitente del sistema + asunto con número de ticket [FJ-...])
if (t.canal === 'email' && cfg.email_sistema && email === String(cfg.email_sistema).toLowerCase() && /\[FJ-\d{8}-/.test(String(t.asunto))) {
  errores.push('email generado por el propio sistema (anti-bucle)');
}

const asunto = (limpiar(t.asunto).replace(/^(re|rv|fwd?):\s*/i, '').slice(0, 150)) || mensaje.slice(0, 60) || 'Sin asunto';
const nombre = limpiar(t.nombre).slice(0, 80) || (email ? email.split('@')[0] : 'Socio/a');
const planTxt = limpiar(t.plan).toLowerCase();
const plan = planTxt.startsWith('prem') ? 'Premium' : planTxt.startsWith('plus') ? 'Plus' : planTxt.startsWith('bás') || planTxt.startsWith('bas') ? 'Básico' : 'Sin indicar';

const ahora = $now.setZone('Europe/Madrid');
const ticket_id = 'FJ-' + ahora.toFormat('yyyyMMdd') + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
const canalLabel = { chat: 'Chat/Web', formulario: 'Formulario', email: 'Email' };

return {
  json: {
    ticket_id,
    fecha: ahora.toFormat('yyyy-MM-dd HH:mm'),
    fecha_iso: ahora.toISO(),
    canal: t.canal || 'desconocido',
    canal_label: canalLabel[t.canal] || 'Chat/Web',
    nombre,
    email,
    asunto,
    mensaje,
    socio_id: limpiar(t.socio_id).slice(0, 30),
    plan,
    gmail_message_id: t.gmail_message_id || '',
    gmail_thread_id: t.gmail_thread_id || '',
    valido: errores.length === 0,
    errores: errores.join('; '),
    cfg,
  },
};
