// Define la secuencia de follow-up según el segmento. delay_dias = días de espera ANTES de ese paso.
const l = $('Fusionar score final (60% reglas + 40% IA)').item.json;
const page = $json;
const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const planes = {
  Hot: [
    { delay_dias: 0, objetivo: 'Agradecer la solicitud, conectar con su problema concreto y proponer una llamada de 15 minutos esta misma semana.', cta: 'Reservar 15 minutos' },
    { delay_dias: 1, objetivo: 'Compartir cómo una distribuidora de su sector dejó de planificar en Excel y redujo kilómetros, y volver a proponer la llamada.', cta: 'Ver cómo funcionaría en mi flota' },
    { delay_dias: 2, objetivo: 'Último mensaje breve y directo: preguntar si prefieren que les llamemos en otro momento o si lo dejamos aquí, con tono amable.', cta: 'Reservar 15 minutos' },
  ],
  Warm: [
    { delay_dias: 0, objetivo: 'Explicar en pocas frases cómo RutaLogic resuelve su problema y ofrecer una estimación de ahorro para su flota.', cta: 'Quiero mi estimación de ahorro' },
    { delay_dias: 2, objetivo: 'Contar un caso de éxito de una empresa de su sector y el resultado conseguido.', cta: 'Ver una demo de 15 minutos' },
    { delay_dias: 3, objetivo: 'Resolver la objeción más típica: cambiar desde su herramienta actual sin parar la operación (implantación en 2 semanas).', cta: 'Resolver mis dudas en una llamada' },
    { delay_dias: 5, objetivo: 'Cierre: preguntar si lo vemos en 15 minutos o prefieren retomarlo más adelante.', cta: 'Reservar 15 minutos' },
  ],
  Cold: [
    { delay_dias: 0, objetivo: 'Aportar valor sin presión comercial: 3 claves para dejar de planificar rutas en Excel.', cta: 'Ver cómo lo hace RutaLogic' },
    { delay_dias: 7, objetivo: 'Contenido educativo: los errores más comunes que disparan los kilómetros en vacío y cómo evitarlos.', cta: 'Ver cómo lo hace RutaLogic' },
    { delay_dias: 14, objetivo: 'Reactivación con una pregunta de cualificación: cuántos vehículos tienen y cuándo se plantean mejorar la planificación.', cta: 'Hablar con el equipo' },
  ],
};
return { json: {
  ...l,
  page_id: page.id,
  page_url: page.url,
  plan: planes[l.segmento] || planes.Cold,
  paso_actual: 0,
  tg_hot: '🔥 <b>Lead HOT · ' + l.score_final + '/100</b>\n'
    + '<b>' + esc(l.nombre_completo) + '</b> · ' + esc(l.cargo) + ' en <b>' + esc(l.empresa) + '</b>\n'
    + '🚚 Flota: ' + esc(l.flota) + ' · ' + esc(l.sector) + ' · Plazo: ' + esc(l.plazo) + '\n'
    + '📞 ' + esc(l.telefono || 'sin teléfono') + ' · ✉️ ' + esc(l.email) + '\n\n'
    + '💡 <b>Dolor:</b> ' + esc(l.dolor_principal) + '\n'
    + '🧠 <b>Por qué es HOT:</b> ' + esc(l.razones_ia) + '\n'
    + '🏢 <b>Empresa:</b> ' + esc(l.resumen_empresa) + '\n'
    + '📊 Reglas ' + l.score_reglas + ' · IA ' + (l.score_ia ?? '—') + ' · ' + esc(l.modo_scoring) + '\n'
    + '<a href="' + page.url + '">Abrir ficha en Notion</a>',
} };
