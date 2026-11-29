// 1) Normaliza los datos del formulario  2) Valida (email, honeypot, RGPD, dominios desechables)
// 3) Calcula Lead ID = SHA-256(email)  4) Idempotencia: bloquea reenvíos del mismo email en < 10 min
function sha256(ascii) {
  function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
  const mp = Math.pow, maxWord = mp(2, 32); let result = ''; const words = []; const bitLen = ascii.length * 8;
  const hash = [], k = []; let primeCounter = 0; const isComposite = {};
  for (let c = 2; primeCounter < 64; c++) { if (!isComposite[c]) { for (let i = 0; i < 313; i += c) isComposite[i] = c;
    hash[primeCounter] = (mp(c, .5) * maxWord) | 0; k[primeCounter++] = (mp(c, 1 / 3) * maxWord) | 0; } }
  ascii += '\x80'; while (ascii.length % 64 - 56) ascii += '\x00';
  for (let i = 0; i < ascii.length; i++) { const j = ascii.charCodeAt(i); if (j >> 8) return ''; words[i >> 2] |= j << ((3 - i) % 4) * 8; }
  words[words.length] = ((bitLen / maxWord) | 0); words[words.length] = (bitLen);
  let h = hash.slice(0, 8);
  for (let j = 0; j < words.length;) { const w = words.slice(j, j += 16); const oldHash = h; h = h.slice(0, 8);
    for (let i = 0; i < 64; i++) { const w15 = w[i - 15], w2 = w[i - 2]; const a = h[0], e = h[4];
      const temp1 = h[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & h[5]) ^ ((~e) & h[6])) + k[i]
        + (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
      const temp2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & h[1]) ^ (a & h[2]) ^ (h[1] & h[2]));
      h = [(temp1 + temp2) | 0].concat(h); h[4] = (h[4] + temp1) | 0; }
    for (let i = 0; i < 8; i++) h[i] = (h[i] + oldHash[i]) | 0; }
  for (let i = 0; i < 8; i++) for (let j = 3; j + 1; j--) { const b = (h[i] >> (j * 8)) & 255; result += ((b < 16) ? 0 : '') + b.toString(16); }
  return result;
}
const cfg = $('CONFIG · Parámetros globales').item.json;
const f = $json;
const clean = (v) => String(v ?? '').replace(/\s+/g, ' ').trim();
const title = (v) => clean(v).toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (m, s, l) => s + l.toUpperCase());
const pick = (v) => Array.isArray(v) ? clean(v[0]) : clean(v);

const email = clean(f.email).toLowerCase();
const dominio = email.split('@')[1] || '';
const FREE = ['gmail.com','googlemail.com','hotmail.com','hotmail.es','outlook.com','outlook.es','live.com','yahoo.com','yahoo.es','icloud.com','me.com','protonmail.com','proton.me','gmx.com','aol.com'];
const DISPOSABLE = ['mailinator.com','yopmail.com','10minutemail.com','guerrillamail.com','tempmail.com','temp-mail.org','trashmail.com','sharklasers.com','getnada.com','dispostable.com'];
let web = clean(f.web).toLowerCase();
if (web && !/^https?:\/\//.test(web)) web = 'https://' + web;
const webDominio = web.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];

const motivos = [];
if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) motivos.push('Email con formato inválido');
if (DISPOSABLE.includes(dominio)) motivos.push('Email desechable');
if (clean(f.website_url)) motivos.push('Honeypot relleno (bot)');
const rgpd = Array.isArray(f.rgpd) ? f.rgpd.length > 0 : Boolean(f.rgpd);
if (!rgpd) motivos.push('Sin consentimiento RGPD');

const leadId = sha256(email);
// Idempotencia: el mismo email en menos de 10 minutos no se procesa dos veces (doble clic / reenvío)
const store = $getWorkflowStaticData('global');
store.recent = store.recent || {};
const now = Date.now();
for (const key of Object.keys(store.recent)) if (now - store.recent[key] > 10 * 60 * 1000) delete store.recent[key];
const dobleEnvio = Boolean(store.recent[leadId]) && $execution.mode !== 'manual';
if (dobleEnvio) motivos.push('Reenvío del mismo email en menos de 10 minutos (idempotencia)');
if (!motivos.length) store.recent[leadId] = now;

const token = Array.from({ length: 24 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
const base = cfg.BASE_URL_ENLACES;
const nombre = title(f.nombre);
const apellidos = title(f.apellidos);
return { json: {
  valido: motivos.length === 0,
  motivo_rechazo: motivos.join(' · '),
  lead_id: leadId,
  token,
  nombre, apellidos,
  nombre_completo: (nombre + ' ' + apellidos).trim(),
  email, dominio,
  tipo_email: FREE.includes(dominio) ? 'Gratuito' : 'Corporativo',
  dominio_coincide_web: Boolean(webDominio) && webDominio === dominio,
  telefono: clean(f.telefono).replace(/[^\d+]/g, ''),
  empresa: clean(f.empresa),
  web,
  cargo: pick(f.cargo), flota: pick(f.flota), sector: pick(f.sector),
  herramienta: pick(f.herramienta), plazo: pick(f.plazo),
  presupuesto: pick(f.presupuesto) || 'No indicado',
  problema: clean(f.problema).slice(0, 1500),
  consentimiento: rgpd,
  fecha_alta: new Date().toISOString(),
  url_agenda: base + '?a=demo&id=' + leadId + '&t=' + token,
  url_baja: base + '?a=baja&id=' + leadId + '&t=' + token,
} };
