# Guion del vídeo (≤ 10 min) · `Entregable4|M5_AmancioCasares.mp4`

**Antes de grabar:** Gmail reconectado · workflow publicado · filas de prueba borradas de `Tickets` · Telegram abierto en el móvil o en el escritorio · pestañas abiertas: n8n, formulario, Sheet, Notion, Gmail y Postman o terminal.

| Min | Qué se ve | Qué se dice |
|---|---|---|
| 0:00–0:45 | Portada / README | FORJA Fitness Club: soporte para socios. Partimos del flujo de clase y lo rehicimos (3 o 4 fallos clave: un solo canal, la carga nunca se actualiza, la FAQ busca una palabra exacta, temperatura 2) |
| 0:45–2:30 | Lienzo de n8n con los grupos plegados y luego desplegados | Recorrido: 3 canales → CONFIG → validación → IA con esquema y modelo de respaldo → decidir ruta → FAQ / agente / supervisor → registro en Sheets y Notion. Mencionar el Error Workflow |
| 2:30–4:00 | **Caso 1 · FAQ** (Postman → webhook, o formulario) | Preguntar el horario del domingo → respuesta JSON con el ticket_id → email personalizado en Gmail → fila `Resuelto · FAQ` |
| 4:00–5:45 | **Caso 2 · Complejo** (formulario público) | Error al reservar en la app → Telegram a **Irene**: explicar que Marcos es especialista pero está 5/5 y gana la menor carga relativa. Acuse al socio con el SLA de 24 h |
| 5:45–7:30 | **Caso 3 · Crítico** (email a `+forja` o webhook) | Lesión por máquina + abogado → Telegram 🚨 a la supervisora con el motivo del escalado, informe por email y acuse prioritario (SLA de 1 h) |
| 7:30–8:15 | Caso extra: datos mal formados | Respuesta 400 con los errores → fila `Rechazado`: nada se pierde |
| 8:15–9:15 | Google Sheet `Tickets` + Notion | Trazabilidad: estado, ruta, agente, motivo, confianza IA y execution_id. Mismo ticket como ficha en el CRM de Notion |
| 9:15–10:00 | Cierre | Mejoras futuras: botones en Telegram para cerrar tickets, SLA con recordatorios y panel de métricas |
