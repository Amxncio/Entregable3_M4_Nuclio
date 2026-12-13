// Nodo: «Adjuntar catálogo FAQ» (Run Once for All Items)
// Lee la base de conocimiento (hoja FAQ) una sola vez y se la pasa a la IA
// junto a cada ticket válido, para que elija la FAQ por significado y no por
// coincidencia exacta de una palabra (fallo del flujo base: keywords[0]).
const faqs = $input.all()
  .map((i) => i.json)
  .filter((f) => f.faq_id && f.respuesta)
  .map((f) => ({
    faq_id: String(f.faq_id).trim(),
    categoria: String(f.categoria || '').trim(),
    pregunta: String(f.pregunta || '').trim(),
    keywords: String(f.keywords || '').trim(),
    respuesta: String(f.respuesta || '').trim(),
  }));

const catalogo = faqs
  .map((f) => `- ${f.faq_id} [${f.categoria}] ${f.pregunta} (palabras clave: ${f.keywords})`)
  .join('\n');

const tickets = $('Normalizar y validar ticket').all()
  .map((i) => i.json)
  .filter((t) => t.valido);

return tickets.map((t) => ({ json: { ...t, faq_catalogo: catalogo, faqs } }));
