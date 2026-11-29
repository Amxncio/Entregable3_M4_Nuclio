# Guion del vídeo (máx. 5:00 · objetivo 4:40)

> Antes de grabar: `DEMO_MODE = true` en el nodo **CONFIG** (1 día = 1 minuto) y el workflow **publicado**.
> Pestañas abiertas: canvas de n8n · formulario · Gmail del lead · Notion › Leads · Telegram.
> Usa como lead un alias de tu propia cuenta (p. ej. `amanciocasares2+laura@gmail.com`). Para la respuesta basta con darle a «Responder» desde tu Gmail: el workflow reconoce un «Re:» enviado desde tu cuenta y lo asocia al lead por el alias.

| Tiempo | Pantalla | Qué decir (resumen) |
|---|---|---|
| 0:00 – 0:15 | Portada del dossier | «Soy Amancio Casares. Este es RutaLogic Lead Engine: el ciclo comercial inicial automatizado en n8n, de formulario a venta.» |
| 0:15 – 1:20 | Canvas de n8n, nota a nota | 4 entradas → **CONFIG** → **Router** → carriles. ① Formulario con campos obligatorios, normalización, idempotencia, MX y web. ② Scoring reglas + IA con fallback. ③ Notion: **busca por email antes de crear**. ④ Bucle de secuencias: Wait (días / minutos), guard, IA, **validador anti-placeholders**, Gmail, Notion. Respuestas, Telegram y enlaces en 10 s. |
| 1:20 – 2:30 | **EN DIRECTO** | Relleno el formulario con un lead **Hot** → la ejecución avanza en verde → Notion: ficha con score, razones IA y desglose → Telegram: alerta con botones → Gmail: email 1 personalizado, sin placeholders, con botón y enlace de baja. |
| 2:30 – 3:05 | Duplicado | Vuelvo a enviar el formulario con el mismo email en mayúsculas → rama «ya existe» → **misma ficha** con «Nº envíos = 2», aviso en Telegram, ninguna fila nueva. |
| 3:05 – 3:45 | Stop-on-reply | Respondo al email desde mi Gmail («me interesa, ¿hablamos el jueves?») → en ≤ 1 min: Notion «Respondido · Interesado en reunión», Telegram con la intención y borrador en Gmail. La ejecución en espera llega al guard y **no envía el paso 2**. |
| 3:45 – 4:20 | Error Workflow | `FORCE_ERROR = true` → envío el formulario → aviso 🔴 en Telegram y fila en Notion › Errores con el email enmascarado. Enseño los ajustes de **reintentos** de un nodo. |
| 4:20 – 4:40 | Cierre | «Checklist del enunciado cumplido: sin placeholders, Wait con unidad explícita, campos obligatorios y sin duplicados. JSON exportado con DEMO_MODE desactivado.» |

**Plan B si algo falla en directo:** ejecuciones de prueba ya guardadas en *Executions* para enseñar el recorrido completo.
