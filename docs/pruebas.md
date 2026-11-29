# Resultados de las pruebas

Todas se han ejecutado contra la instancia real: n8n self-hosted, Notion, OpenAI, Gmail y Telegram. Las de producción se lanzaron con el workflow publicado y `DEMO_MODE = true` (1 día = 1 minuto).

| # | Caso | Ejecución | Resultado |
|---|---|---|---|
| T1 | Lead **Hot** nuevo (Lucía) | #3276 | ✅ Score 90 → Hot. Ficha en Notion, alerta con botones en Telegram y **3 emails de la secuencia Hot**, cada uno con su objetivo (D0 · D+1 · D+3 en modo demo). El lead acaba en «Finalizada», paso 3, con 3 interacciones en el historial. |
| T2 | Lead **Warm** (Javier) | #3286 | ✅ Score 55 → Warm. Sin alerta Telegram. Email 1 enviado y el Wait del paso 2 a 2 «días» (2 min en demo). |
| T3 | Lead **Cold** (Marta) | #3287 | ✅ Score 12 → Cold. Email educativo y el siguiente paso a 7 «días». |
| T4 | Email duplicado (mayúsculas y espacios) | #3265 | ✅ Misma ficha con «Nº envíos» = 2, interacción «Reenvío formulario» y aviso en Telegram. Ninguna fila nueva ni secuencia reiniciada. |
| T5 | Email desechable | #3266 | ✅ Descartado en la validación; no llega a Notion. |
| T6 | **Stop-on-reply** (Diego) | #3277 · #3278 | ✅ Respuesta «Re:» desde la propia cuenta, asociada al lead por el alias. Notion pasa a «Respondido», con historial, Telegram y email marcado como leído. Tras el Wait, el guard lee «Respondido» y **no envía el paso 2** (rama «Secuencia detenida»). |
| T7 | Respuesta pidiendo precio (Diego) | #3285 | ✅ Intención «Pide info» (95 %). **Borrador de respuesta en Gmail** dentro del hilo y aviso en Telegram. |
| T8 | Enlaces del email | #3267 · #3268 · #3280 | ✅ Token manipulado → 403. «Reservar demo» → «Respondido · Interesado en reunión». «Darme de baja» → «Baja». |
| T9 | **Error Workflow** (fallo real de Gmail) | #3269 · #3270 → #3271 · #3272 | ✅ Se dispara en producción, avisa por Telegram y registra la fila en Notion › Errores con el enlace a la ejecución. |
| T10 | Scoring con la IA independiente (Ana) | #3289 | ✅ Reglas 46 · IA 65 → final 54 (Warm), con razones explicadas. Teléfono vacío guardado como «No indicado». |
| T11 | Botón «📅 Enviar agenda» en Telegram (Lucía) | #3292 | ✅ Responde al pulsar y confirma en el chat. Notion: «Asignada a comercial», Owner «Amancio Casares» e interacción «Acción comercial». Email con el enlace de reserva enviado al lead. |

## Fallos encontrados en las pruebas y corregidos
1. **Respuestas solo en HTML.** El texto llegaba vacío a la IA. Ahora se extrae del HTML, cortando la cita (v1.1).
2. **Teléfono opcional vacío.** Notion rechazaba la propiedad. Ahora se guarda «No indicado» (v1.2).
4. **El formulario público no arrancaba** («Workflow could not be started»). n8n no permite un Form Trigger en un workflow que contenga nodos *Respond to Webhook*, y las pruebas por API se saltaban esa validación. Ahora el webhook de enlaces responde con el HTML del último nodo (v1.4).
3. **Anclaje del scoring.** La IA copiaba el score de reglas. Ya no lo recibe y su valoración es independiente (v1.3).
