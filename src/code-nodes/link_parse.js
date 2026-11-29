// Lee los parámetros del enlace pulsado en el email: a=demo|baja, id=Lead ID, t=token
const q = $json.query || {};
return { json: {
  accion: q.a === 'baja' ? 'baja' : 'demo',
  lead_id: String(q.id || '').replace(/[^a-f0-9]/gi, '').slice(0, 64),
  token: String(q.t || '').replace(/[^a-f0-9]/gi, '').slice(0, 64),
} };
