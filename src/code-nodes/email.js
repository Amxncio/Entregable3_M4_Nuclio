// Guardarraíles del email: (1) sin placeholders tipo [nombre], {{ }}, undefined, lorem…
// (2) debe mencionar el nombre y la empresa reales  (3) longitud y asunto razonables
// (4) solo cifras de la lista blanca. Si algo falla → plantilla determinista validada.
const s = $('Motor de secuencia · ¿Siguiente paso?').item.json;
const cfg = $('CONFIG · Parámetros globales').item.json;
const ia = $json.output && typeof $json.output === 'object' ? $json.output : {};
const PLACEHOLDER = /\[[^\]]*\]|\{\{|\}\}|\{[a-z_]+\}|\bundefined\b|\bnull\b|lorem|ipsum|\bXXX\b|\bTODO\b|<[^>]+>|\bnombre del (cliente|lead)\b|\btu empresa\b/i;
const PERMITIDOS = ['15%', '15 %'];
const norm = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const fallos = [];
const asuntoIa = String(ia.asunto || '').trim();
const cuerpoIa = String(ia.cuerpo || '').trim();
const texto = asuntoIa + '\n' + cuerpoIa;
if (!asuntoIa || !cuerpoIa) fallos.push('IA sin respuesta');
if (PLACEHOLDER.test(texto)) fallos.push('Placeholder detectado');
if (!norm(cuerpoIa).includes(norm(s.nombre))) fallos.push('No menciona el nombre');
if (!norm(cuerpoIa).includes(norm(s.empresa).split(' ')[0])) fallos.push('No menciona la empresa');
const palabras = cuerpoIa.split(/\s+/).filter(Boolean).length;
if (palabras < 40 || palabras > 200) fallos.push('Longitud fuera de rango (' + palabras + ' palabras)');
if (asuntoIa.length > 80) fallos.push('Asunto demasiado largo');
const pct = texto.match(/\d+\s?%/g) || [];
if (pct.some((p) => !PERMITIDOS.includes(p))) fallos.push('Cifra no autorizada: ' + pct.join(', '));

// Plantillas deterministas (respaldo) — sin variables sin resolver
const n = s.nombre, e = s.empresa;
const dolor = String(s.dolor_principal || '').replace(/[\[\]{}<>]/g, '');
const plantillas = {
  Hot: [
    ['Hola ' + n + ', ' + e + ' y sus rutas', 'Gracias por pedir la demo de RutaLogic. Nos has contado que vuestro reto es: "' + dolor + '". Es justo lo que resolvemos: planificar las rutas de toda la flota en minutos y recortar de media un 15% los kilómetros.\n\n¿Te encaja una llamada de 15 minutos esta semana? Te enseño cómo quedaría con los datos de ' + e + '.'],
    [n + ', así lo resolvió una distribuidora como ' + e, 'Te escribo con un ejemplo cercano: una distribuidora de ' + (s.sector || 'vuestro sector').toLowerCase() + ' que planificaba en Excel pasó a generar sus rutas en minutos y redujo de media un 15% los kilómetros.\n\nCreo que en ' + e + ' el impacto podría ser parecido. ¿Lo vemos juntos en 15 minutos?'],
    ['¿Lo dejamos para otro momento, ' + n + '?', 'No quiero llenarte la bandeja de entrada. Si ahora no es buen momento para ' + e + ', dímelo y lo retomamos más adelante.\n\nY si te apetece verlo, reserva 15 minutos y te enseño RutaLogic con vuestros propios datos.'],
  ],
  Warm: [
    [n + ', una idea para las rutas de ' + e, 'Gracias por tu interés en RutaLogic. Con vuestra flota (' + s.flota + ' vehículos), automatizar la planificación suele ahorrar horas cada día y de media un 15% de kilómetros.\n\nSi quieres, preparo una estimación de ahorro para ' + e + ' sin compromiso.'],
    ['Un caso real del sector ' + (s.sector || '').toLowerCase() + ' para ' + e, 'Hola ' + n + ', te comparto un caso: una empresa de ' + (s.sector || 'vuestro sector').toLowerCase() + ' con un equipo de tráfico parecido al vuestro dejó el Excel y ahora planifica en minutos.\n\n¿Te enseño en 15 minutos cómo lo aplicaríamos en ' + e + '?'],
    [n + ', cambiar de herramienta sin parar la operación', 'Una duda habitual es cómo cambiar sin frenar el día a día. En RutaLogic la implantación se hace en 2 semanas: importamos vuestros datos y formamos al equipo de ' + e + ' sobre la marcha.\n\n¿Resolvemos tus dudas en una llamada corta?'],
    ['¿Lo vemos o lo retomamos más adelante, ' + n + '?', 'Te escribo por última vez sobre RutaLogic. Si mejorar la planificación de rutas en ' + e + ' encaja ahora, reserva 15 minutos.\n\nSi prefieres retomarlo más adelante, responde a este email y lo apuntamos.'],
  ],
  Cold: [
    ['3 claves para dejar de planificar rutas en Excel, ' + n, 'Hola ' + n + ', gracias por tu interés. Te dejo tres claves que vemos en muchas empresas como ' + e + ': centralizar pedidos y direcciones, fijar ventanas horarias realistas y medir los kilómetros en vacío.\n\nSi en algún momento quieres ver cómo lo automatiza RutaLogic, aquí estamos.'],
    ['Los kilómetros en vacío que se escapan, ' + n, 'Uno de los errores más comunes es repartir sin agrupar por zonas y sin tener en cuenta el retorno. En empresas como ' + e + ' corregirlo reduce mucho los kilómetros en vacío.\n\nTe lo cuento con más detalle cuando quieras.'],
    [n + ', una pregunta rápida sobre ' + e, '¿Cuántos vehículos movéis hoy en ' + e + ' y cuándo os planteáis mejorar la planificación de rutas?\n\nCon esa información te digo, sin compromiso, si RutaLogic tiene sentido para vosotros.'],
  ],
};
let asunto = asuntoIa, cuerpo = cuerpoIa, modo = 'IA';
if (fallos.length) {
  const t = (plantillas[s.segmento] || plantillas.Cold)[s.paso - 1] || plantillas.Cold[0];
  asunto = t[0]; cuerpo = t[1]; modo = 'Plantilla (fallback)';
}
if (PLACEHOLDER.test(asunto + cuerpo)) throw new Error('El email del paso ' + s.paso + ' contiene un placeholder sin resolver y se ha bloqueado');

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const parrafos = cuerpo.split(/\n{1,}/).map((p) => p.trim()).filter(Boolean)
  .map((p) => '<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#1B2433;">' + esc(p) + '</p>').join('');
const saludo = /^hola\b/i.test(cuerpo.trim()) ? '' : '<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#1B2433;">Hola ' + esc(n) + ',</p>';
const html = '<div style="background:#F4F1EA;padding:24px 0;font-family:Helvetica,Arial,sans-serif;">'
  + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#FFFFFF;border-radius:12px;overflow:hidden;">'
  + '<tr><td style="background:#0E2A47;padding:20px 28px;"><span style="font-size:20px;font-weight:700;color:#FFFFFF;letter-spacing:-0.3px;">Ruta<span style="color:#FF6A3D;">Logic</span></span>'
  + '<span style="float:right;font-size:12px;color:#9FB3C8;line-height:28px;">Planificación inteligente de rutas</span></td></tr>'
  + '<tr><td style="padding:28px;">' + saludo + parrafos
  + '<p style="margin:24px 0;"><a href="' + s.url_agenda + '" style="background:#FF6A3D;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:15px;padding:12px 22px;border-radius:8px;display:inline-block;">' + esc(s.cta) + ' →</a></p>'
  + '<p style="margin:0;font-size:15px;line-height:1.6;color:#1B2433;">Un saludo,<br><strong>' + esc(cfg.FIRMA_NOMBRE) + '</strong><br><span style="color:#5B6B7F;">' + esc(cfg.FIRMA_CARGO) + '</span></p>'
  + '</td></tr>'
  + '<tr><td style="padding:16px 28px;background:#F8FAFC;border-top:1px solid #E5EAF0;font-size:11px;line-height:1.5;color:#7A8899;">'
  + 'Recibes este email porque solicitaste información en rutalogic.es y aceptaste la política de privacidad. '
  + '<a href="' + s.url_baja + '" style="color:#7A8899;">Darme de baja</a></td></tr>'
  + '</table></div>';
const espera = (d) => cfg.DEMO_MODE ? d * 60 * 1000 : d * 24 * 3600 * 1000;
const siguiente = s.plan[s.paso];
return { json: {
  ...s,
  email_asunto: asunto,
  email_texto: cuerpo,
  email_html: html,
  copy_mode: modo,
  validacion: fallos.length ? fallos.join(' · ') : 'OK',
  proximo_envio: siguiente ? new Date(Date.now() + espera(siguiente.delay_dias)).toISOString() : '',
  paso_actual: s.paso,
} };
