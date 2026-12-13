// Nodo: «Montar email FAQ (HTML + validación)» (Run Once for Each Item)
// Valida el texto de la IA (sin placeholders, longitud razonable, sin datos inventados)
// y, si no pasa, usa la plantilla de la base de conocimiento tal cual.
const t = $('Decidir ruta y escalado').item.json;
const cfg = t.cfg || {};
let texto = String($json.text || '').trim();

const problemas = [];
if (!texto) problemas.push('IA sin respuesta');
if (/\[[^\]]{2,40}\]|\{\{|\}\}|<nombre>|XXX|lorem/i.test(texto)) problemas.push('placeholders sin rellenar');
if (texto && (texto.length < 80 || texto.length > 2500)) problemas.push('longitud fuera de rango');
// Las cifras (precios, plazos) tienen que salir de la plantilla: la IA no puede inventarlas
const cifras = (s) => (s.match(/\d+(?:[.,]\d+)?/g) || []);
const permitidas = new Set(cifras(t.faq_respuesta + ' ' + t.mensaje + ' ' + t.ticket_id));
const inventadas = cifras(texto).filter((n) => !permitidas.has(n));
if (inventadas.length) problemas.push('cifras no presentes en la FAQ: ' + inventadas.join(', '));

const usaPlantilla = problemas.length > 0;
if (usaPlantilla) {
  const nombre = t.nombre.split(' ')[0];
  texto = `Hola ${nombre}:\n\nGracias por escribirnos. Te dejamos la respuesta a tu consulta:\n\n${t.faq_respuesta}\n\nSi necesitas algo más, responde a este correo y te atenderá una persona del equipo.`;
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const parrafos = esc(texto)
  .split(/\n{2,}/)
  .map((p) => `<p style="margin:0 0 14px;line-height:1.6">${p.replace(/\n/g, '<br>')}</p>`)
  .join('');

const html = `<div style="font-family:Helvetica,Arial,sans-serif;background:#F3F1EC;padding:24px 0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden">
<tr><td style="background:#111111;padding:18px 28px;font-size:20px;font-weight:800;letter-spacing:2px;color:#fff">FORJA<span style="color:#FF5A1F">.</span> <span style="font-size:12px;font-weight:400;letter-spacing:0;color:#bbb">Fitness Club</span></td></tr>
<tr><td style="padding:26px 28px 8px;font-size:15px;color:#1d1d1d">${parrafos}</td></tr>
<tr><td style="padding:0 28px 24px;font-size:13px;color:#555">Un saludo,<br><strong>${esc(cfg.firma || 'Equipo de Atención al Socio · FORJA')}</strong></td></tr>
<tr><td style="background:#F7F7F7;padding:12px 28px;font-size:11px;color:#888">Ticket ${esc(t.ticket_id)} · Respuesta automática a una consulta frecuente (${esc(t.faq_id)}). Si no resuelve tu duda, responde a este email y te atenderá una persona.</td></tr>
</table></div>`;

return {
  json: {
    ...t,
    email_asunto: `Re: ${t.asunto} [${t.ticket_id}]`,
    email_html: html,
    respuesta_texto: texto,
    respuesta_origen: usaPlantilla ? 'Plantilla (validación: ' + problemas.join('; ') + ')' : 'IA personalizada',
  },
};
