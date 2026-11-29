// Extrae remitente y texto limpio (sin el historial citado) de la respuesta recibida en Gmail.
// Si el email lo envía la propia cuenta (etiqueta SENT), solo cuenta como respuesta si es un "Re:"
// y el lead se identifica por el destinatario (p. ej. un alias +lead). Así los emails que manda
// el propio workflow nunca se confunden con respuestas.
const m = $json;
const addr = (v) => String((v && v.value && v.value[0] && v.value[0].address) || '').toLowerCase().trim();
const from = (m.from && m.from.value && m.from.value[0]) || {};
const propio = Array.isArray(m.labelIds) && m.labelIds.includes('SENT');
const esRe = /^\s*(re|rv|fwd?)\s*:/i.test(String(m.subject || ''));
let remitente = addr(m.from);
if (propio) remitente = esRe ? addr(m.to) : 'ignorar@rutalogic.invalid';
let texto = String(m.text || '').replace(/\r/g, '');
// Algunas respuestas solo traen HTML: se toma la parte anterior a la cita y se limpia
if (!texto.trim() && m.html) {
  const h = String(m.html).split(/<div class="gmail_extra"|<div class="gmail_quote"|<blockquote/i)[0];
  texto = h.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div)>/gi, '\n').replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
}
const cortes = [/\n>.*/s, /\nEl .{5,160}escribi[oó]:.*/s, /\nOn .{5,160}wrote:.*/s, /\n-{2,}\s*Mensaje original.*/si, /\nDe: .*/s];
for (const re of cortes) texto = texto.replace(re, '');
return { json: {
  remitente_email: remitente,
  remitente_nombre: from.name || '',
  enviado_desde_cuenta_propia: propio,
  asunto: m.subject || '',
  texto: texto.trim().slice(0, 3000),
  message_id: m.id,
  thread_id: m.threadId,
} };
