// Motor de la secuencia: calcula el siguiente paso pendiente. En la 1ª vuelta lee el estado inicial;
// en las siguientes, el estado que devuelve "Avanzar al siguiente paso" (bucle).
const st = $json.seq_state ? $json.seq_state : $('Preparar secuencia según segmento').item.json;
const cfg = $('CONFIG · Parámetros globales').item.json;
const idx = Number(st.paso_actual || 0);
const paso = st.plan[idx];
return { json: {
  ...st,
  hay_paso: Boolean(paso),
  paso: idx + 1,
  total_pasos: st.plan.length,
  delay_dias: paso ? paso.delay_dias : 0,
  objetivo: paso ? paso.objetivo : '',
  cta: paso ? paso.cta : '',
  demo_mode: Boolean(cfg.DEMO_MODE),
  prompt_email: paso ? [
    'Segmento del lead: ' + st.segmento + ' · Paso ' + (idx + 1) + ' de ' + st.plan.length,
    'Objetivo de este email: ' + paso.objetivo,
    'Texto del botón (ya aparece debajo del email): ' + paso.cta,
    'Nombre de pila: ' + st.nombre + ' · Empresa: ' + st.empresa + ' · Cargo: ' + st.cargo,
    'Flota: ' + st.flota + ' vehículos · Sector: ' + st.sector + ' · Herramienta actual: ' + st.herramienta + ' · Plazo: ' + st.plazo,
    'Su problema con sus palabras: ' + st.problema,
    'Dolor principal detectado: ' + st.dolor_principal,
    'Ángulo de personalización: ' + st.angulo,
    'Qué hace su empresa (según su web): ' + st.resumen_empresa,
  ].join('\n') : '',
} };
