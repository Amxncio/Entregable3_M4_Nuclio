// Consolida el lead con el enriquecimiento: registro MX (DNS) + texto de la web corporativa
const lead = $('Normalizar, validar y firmar lead').item.json;
const dns = $('DNS · Verificar MX del dominio').item.json || {};
const webRes = $json || {};
const mxOk = Array.isArray(dns.Answer) && dns.Answer.length > 0;
const html = typeof webRes.data === 'string' ? webRes.data : '';
const pick = (re) => { const m = html.match(re); return m ? m[1].replace(/\s+/g, ' ').trim() : ''; };
const title = pick(/<title[^>]*>([\s\S]*?)<\/title>/i);
const description = pick(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) || pick(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
const h1 = pick(/<h1[^>]*>([\s\S]*?)<\/h1>/i).replace(/<[^>]+>/g, '');
const texto = html
  .replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim().slice(0, 2500);
return { json: {
  ...lead,
  mx_valido: mxOk,
  web_accesible: html.length > 200,
  web_titulo: title.slice(0, 200),
  web_descripcion: description.slice(0, 300),
  web_h1: h1.slice(0, 200),
  web_texto: texto,
} };
