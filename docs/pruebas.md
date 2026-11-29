# Resultados de las pruebas

Pruebas ejecutadas en la instancia real (n8n self-hosted + Notion + OpenAI + Telegram).

| # | Caso | Ejecución | Resultado |
|---|---|---|---|
| T1 | Lead Hot nuevo | #3264 | ✅ Score reglas 90 · IA 90 · final 90 → **Hot**. Ficha creada en Notion (RL-LEAD-1), alerta con botones en Telegram y email 1 redactado por la IA. El validador lo dio por bueno: sin placeholders, con nombre y empresa reales. ⚠️ El envío por Gmail falló porque la credencial OAuth de Gmail había caducado. Hay que reconectarla en n8n. |
| T4 | Mismo email con mayúsculas y espacios | #3265 | ✅ Normalizado a la misma clave → rama «ya existe». **Misma ficha** con «Nº envíos formulario» = 2, interacción «Reenvío formulario» y aviso en Telegram. No se creó ninguna fila nueva. |
| T5 | Email desechable (mailinator) | #3266 | ✅ Descartado en la validación («Email desechable»). No llega a Notion. |
| T8a | Enlace de baja con token manipulado | #3267 | ✅ «IF · ¿Token válido?» → falso → respuesta **403**. |
| T8b | Enlace «Reservar demo» con token válido | #3268 | ✅ Notion: Estado «Respondido», Intención «Interesado en reunión», interacción registrada y aviso en Telegram. |

## Pendiente de reconectar Gmail
Estas pruebas dependen de la credencial de Gmail: envío de la secuencia, guard que para la secuencia, respuestas del lead, botón «Enviar agenda» y respaldo por Gmail del Error Workflow.
