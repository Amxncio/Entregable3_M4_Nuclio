// Nodo: «Asignar agente (especialidad + carga)» (Run Once for All Items)
// 1) Filtra agentes activos con la especialidad de la categoría.
// 2) Calcula su carga REAL contando sus tickets abiertos en la hoja Tickets
//    (en el flujo base current_load nunca se actualizaba y siempre ganaba el primero).
// 3) Elige la menor carga relativa (abiertos / capacidad). En prioridad crítica
//    prefiere perfiles senior. Si todos están al límite, escala al supervisor.
const norm = (s) => String(s ?? '').trim().toLowerCase();
const agentes = $('Leer agentes').all().map((i) => i.json).filter((a) => a.agente_id && norm(a.activo).startsWith('s'));
const ABIERTOS = ['asignado', 'escalado', 'en curso'];

const carga = {};
for (const r of $input.all().map((i) => i.json)) {
  if (r.agente_id && ABIERTOS.includes(norm(r.estado))) carga[r.agente_id] = (carga[r.agente_id] || 0) + 1;
}

const especialidades = (a) => norm(a.especialidades).split(',').map((s) => s.trim()).filter(Boolean);
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ETQ = { cuotas_pagos: 'Cuotas y pagos', reservas_app: 'Reservas y app', membresia_bajas: 'Membresía y bajas', instalaciones: 'Instalaciones', entrenamiento_salud: 'Entrenamiento y salud', otros: 'Otros' };
const PRIO = { critica: '🔴 CRÍTICA', alta: '🟠 Alta', media: '🟡 Media', baja: '⚪ Baja' };

const casos = $('Decidir ruta y escalado').all().map((i) => i.json).filter((c) => c.ruta !== 'faq');

return casos.map((c) => {
  const cfg = c.cfg || {};
  let candidatos = agentes.filter((a) => especialidades(a).includes(c.categoria));
  let criterio = 'especialista en ' + (ETQ[c.categoria] || c.categoria);
  if (!candidatos.length) { candidatos = agentes.filter((a) => especialidades(a).includes('otros')); criterio = 'sin especialista: agente generalista'; }
  if (!candidatos.length) { candidatos = agentes; criterio = 'sin especialista: cualquier agente activo'; }

  const urgente = c.prioridad === 'critica';
  const evaluados = candidatos.map((a) => {
    const cap = Number(a.capacidad_max) || 5;
    const abiertos = carga[a.agente_id] || 0;
    return { a, cap, abiertos, ratio: abiertos / cap, senior: norm(a.nivel) === 'senior' };
  }).sort((x, y) => (urgente ? (y.senior - x.senior) : 0) || (x.ratio - y.ratio) || (x.abiertos - y.abiertos));

  // En críticos, senior con hueco; si no, el de menor carga
  let conHueco = evaluados.filter((e) => e.abiertos < e.cap);
  let elegido = conHueco[0];
  if (urgente && elegido && !elegido.senior) elegido = conHueco.sort((x, y) => x.ratio - y.ratio)[0];
  if (!urgente && conHueco.length) elegido = conHueco.sort((x, y) => x.ratio - y.ratio || x.abiertos - y.abiertos)[0];

  let escalar = c.escalar;
  let motivo_escalado = c.motivo_escalado;
  let sinCapacidad = false;
  if (!elegido) {
    sinCapacidad = true;
    elegido = evaluados.sort((x, y) => x.ratio - y.ratio)[0];
    escalar = true;
    motivo_escalado = [motivo_escalado, 'todos los agentes de la especialidad están al límite de capacidad'].filter(Boolean).join(' · ');
  }

  const a = elegido ? elegido.a : { agente_id: 'SUP', nombre: cfg.supervisor_nombre || 'Supervisor', nivel: 'supervisor', telegram_chat_id: cfg.telegram_chat_supervisor, email: cfg.supervisor_email };
  const antes = elegido ? elegido.abiertos : 0;
  const cap = elegido ? elegido.cap : 0;
  if (elegido) carga[a.agente_id] = antes + 1;

  const tabla = evaluados.map((e) => `${e.a.nombre} ${e.abiertos}/${e.cap}${e.senior ? ' (senior)' : ''}`).join(' · ');
  const ruta = escalar ? 'supervisor' : 'agente';

  const cabecera =
    `<b>Ticket:</b> <code>${esc(c.ticket_id)}</code>\n` +
    `<b>Cliente:</b> ${esc(c.nombre)} · ${esc(c.email)}${c.plan !== 'Sin indicar' ? ' · plan ' + esc(c.plan) : ''}\n` +
    `<b>Canal:</b> ${esc(c.canal_label)}  <b>Categoría:</b> ${esc(ETQ[c.categoria])}\n` +
    `<b>Prioridad:</b> ${PRIO[c.prioridad]}  <b>Complejidad:</b> ${c.complejidad}/10  <b>Sentimiento:</b> ${esc(c.sentimiento.replace('_', ' '))}\n` +
    `<b>Asunto:</b> ${esc(c.asunto)}\n` +
    `<b>Resumen IA:</b> ${esc(c.resumen_ia)}\n` +
    `<b>Mensaje:</b> <i>${esc(c.mensaje.slice(0, 600))}</i>\n`;

  const tg_agente =
    `📋 <b>Nuevo ticket asignado a ${esc(a.nombre)}</b>\n\n` + cabecera +
    `\n👤 <b>Asignación:</b> ${esc(criterio)} con menor carga\n📊 <b>Carga del equipo:</b> ${esc(tabla)}\n⏱ <b>SLA de respuesta:</b> ${c.sla}`;

  const tg_supervisor =
    `🚨 <b>TICKET ESCALADO · requiere supervisión</b>\n\n` + cabecera +
    `\n⚠️ <b>Motivo del escalado:</b> ${esc(motivo_escalado)}\n` +
    `👤 <b>Agente de apoyo asignado:</b> ${esc(a.nombre)}${elegido ? ` (${antes}/${cap} tickets abiertos)` : ''}\n` +
    `⏱ <b>SLA:</b> ${c.sla}. Contacta con el socio cuanto antes.`;

  const firma = esc(cfg.firma || 'Equipo de Atención al Socio · FORJA');
  const marco = (cuerpo) => `<div style="font-family:Helvetica,Arial,sans-serif;background:#F3F1EC;padding:24px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden"><tr><td style="background:#111111;padding:18px 28px;font-size:20px;font-weight:800;letter-spacing:2px;color:#fff">FORJA<span style="color:#FF5A1F">.</span> <span style="font-size:12px;font-weight:400;letter-spacing:0;color:#bbb">Fitness Club</span></td></tr><tr><td style="padding:26px 28px;font-size:15px;line-height:1.6;color:#1d1d1d">${cuerpo}</td></tr><tr><td style="background:#F7F7F7;padding:12px 28px;font-size:11px;color:#888">Ticket ${esc(c.ticket_id)} · Para añadir información, responde a este email sin cambiar el asunto.</td></tr></table></div>`;

  const nombreCorto = esc(c.nombre.split(' ')[0]);
  const acuse_html = escalar
    ? marco(`<p>Hola ${nombreCorto}:</p><p>Hemos recibido tu mensaje sobre «${esc(c.asunto)}» y lo hemos marcado como <strong>prioritario</strong>. Lo está revisando directamente nuestra responsable de atención al socio, que se pondrá en contacto contigo en un plazo máximo de <strong>${c.sla}</strong>.</p><p>Sentimos las molestias y gracias por avisarnos.</p><p>Un saludo,<br><strong>${firma}</strong></p>`)
    : marco(`<p>Hola ${nombreCorto}:</p><p>Hemos recibido tu consulta sobre «${esc(c.asunto)}». Se la hemos asignado a <strong>${esc(a.nombre.split(' ')[0])}</strong>, del equipo de ${esc(ETQ[c.categoria])}, que te responderá en un plazo máximo de <strong>${c.sla}</strong>.</p><p>Guarda tu número de ticket por si necesitas consultarlo: <strong>${esc(c.ticket_id)}</strong>.</p><p>Un saludo,<br><strong>${firma}</strong></p>`);

  const supervisor_html = marco(`<p><strong>Ticket escalado:</strong> ${esc(c.ticket_id)}</p><p><strong>Motivo:</strong> ${esc(motivo_escalado)}</p><p><strong>Cliente:</strong> ${esc(c.nombre)} (${esc(c.email)}) · plan ${esc(c.plan)} · canal ${esc(c.canal_label)}</p><p><strong>Clasificación:</strong> ${esc(ETQ[c.categoria])} · prioridad ${esc(c.prioridad)} · complejidad ${c.complejidad}/10 · sentimiento ${esc(c.sentimiento)} · modo ${esc(c.modo_clasificacion)}</p><p><strong>Resumen IA:</strong> ${esc(c.resumen_ia)}</p><p><strong>Mensaje original:</strong><br><em>${esc(c.mensaje).replace(/\n/g, '<br>')}</em></p><p><strong>Agente de apoyo:</strong> ${esc(a.nombre)} · <strong>SLA:</strong> ${c.sla}</p>`);

  return {
    json: {
      ...c,
      ruta,
      escalar,
      motivo_escalado,
      agente_id: a.agente_id,
      agente_nombre: a.nombre,
      agente_nivel: a.nivel || '',
      agente_telegram: String(a.telegram_chat_id || cfg.telegram_chat_supervisor || ''),
      carga_antes: antes,
      capacidad: cap,
      sin_capacidad: sinCapacidad,
      criterio_asignacion: criterio,
      carga_equipo: tabla,
      tg_agente,
      tg_supervisor,
      acuse_asunto: `Re: ${c.asunto} [${c.ticket_id}]`,
      acuse_html,
      supervisor_asunto: `🚨 Escalado ${c.ticket_id} · ${c.asunto}`,
      supervisor_html,
    },
  };
});
