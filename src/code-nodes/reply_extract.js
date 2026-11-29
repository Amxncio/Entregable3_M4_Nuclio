// Extrae remitente y texto limpio (sin el historial citado) de la respuesta recibida en Gmail
const m = $json;
const from = (m.from && m.from.value && m.from.value[0]) || {};
let texto = String(m.text || '').replace(/\r/g, '');
const cortes = [/\n>.*/s, /\nEl .{5,120}escribi[oó]:.*/s, /\nOn .{5,120}wrote:.*/s, /\n-{2,}\s*Mensaje original.*/si, /\nDe: .*/s];
for (const re of cortes) texto = texto.replace(re, '');
return { json: {
  remitente_email: String(from.address || '').toLowerCase().trim(),
  remitente_nombre: from.name || '',
  asunto: m.subject || '',
  texto: texto.trim().slice(0, 3000),
  message_id: m.id,
  thread_id: m.threadId,
} };
