// Formatea la alerta del Error Workflow y enmascara cualquier dato personal (emails, teléfonos)
const d = $input.first().json;
const exec = d.execution || {};
const wf = d.workflow || {};
const trig = d.trigger || {};
const err = exec.error || trig.error || {};
const mask = (s) => String(s || '')
  .replace(/([A-Za-z0-9._%+-])[A-Za-z0-9._%+-]*@([A-Za-z0-9.-]+\.[A-Za-z]{2,})/g, '$1***@$2')
  .replace(/(\+?\d[\d\s]{6,}\d)/g, (m) => m.slice(0, 3) + '****' + m.slice(-2));
const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const message = mask(err.message || 'Error sin mensaje');
const node = exec.lastNodeExecuted || (err.node && err.node.name) || 'Desconocido';
const isTriggerError = !exec.id;
const critical = /gmail|notion|form|telegram/i.test(node) || isTriggerError;
const severity = critical ? 'Crítico' : 'Aviso';
const emails = String(err.message || '').match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || [];
const leadMasked = emails.length ? mask(emails[0]) : '—';
const now = new Date().toISOString();
const html = [
  (critical ? '🔴' : '🟠') + ' <b>RutaLogic · Error en automatización</b>',
  '',
  '<b>Workflow:</b> ' + esc(wf.name || '—'),
  '<b>Nodo:</b> ' + esc(node),
  '<b>Severidad:</b> ' + severity,
  '<b>Mensaje:</b> <code>' + esc(message.slice(0, 600)) + '</code>',
  '<b>Lead:</b> ' + esc(leadMasked),
  '<b>Modo:</b> ' + esc(exec.mode || (isTriggerError ? 'trigger' : '—')),
  exec.url ? '<a href="' + exec.url + '">Abrir ejecución #' + exec.id + '</a>' : '',
].filter((l) => l !== null).join('\n');
return [{ json: {
  titulo: '[' + severity + '] ' + node + ' · ' + (wf.name || 'workflow'),
  workflow: wf.name || '—',
  workflowId: wf.id || '',
  nodo: node,
  mensaje: message.slice(0, 1900),
  severidad: severity,
  executionId: String(exec.id || ''),
  executionUrl: exec.url || '',
  leadMasked,
  fecha: now,
  telegramHtml: html,
  emailHtml: html.replace(/\n/g, '<br>'),
} }];
