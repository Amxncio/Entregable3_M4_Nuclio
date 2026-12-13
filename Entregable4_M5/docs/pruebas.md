# Pruebas (13/12/2026, ejecuciones manuales vía MCP)

| Ejec. | Caso | Canal | Clasificación IA | Ruta / acción | Resultado |
|---|---|---|---|---|---|
| 4102 | FAQ horario | Chat/Web | instalaciones · baja · 1/10 · F03 · conf. 0,95 | FAQ → IA redacta → email | ✅ Respuesta personalizada (sin cifras inventadas), Sheets + Notion. ⚠️ Gmail: credencial por reconectar |
| 4103 | App + penalización (v1) | Formulario | reservas_app · alta · muy negativo | Escalado (Marcos 4/5) | Detectamos dos reglas demasiado agresivas → ajustadas (ver decisiones) |
| 4104 | App + penalización (v2) | Formulario | reservas_app · alta · negativo · riesgo cobro_indebido | Escalado, apoyo Irene | La IA trata la penalización como cobro → para la demo se usa un mensaje sin componente económico |
| 4107 | App: error al reservar y reservas duplicadas | Formulario | reservas_app · media · 5/10 · negativo | Agente **Irene Soto (2/6)** frente a Marcos (5/5) | ✅ Telegram al agente con la carga del equipo, Sheets + Notion |
| 4105 | Lesión por máquina + abogado | Chat/Web | entrenamiento_salud · **crítica** · 9/10 · legal, salud_lesion · conf. 1 | Escalado, apoyo **Javier Ortega (senior)** | ✅ Telegram a la supervisora, Sheets + Notion |
| 4106 | Datos mal formados | Chat/Web | — (no llega a la IA) | HTTP 400 + `Rechazado` | ✅ Errores: email no válido, mensaje < 10 caracteres |

## Repetición con Gmail reconectado

| Ejec. | Caso | Emails |
|---|---|---|
| 4109 | FAQ horario | ✅ Respuesta FAQ enviada al socio |
| 4110 | App (complejo) | ✅ Acuse al socio · asignado a Irene Soto |
| 4111 | Lesión (crítico) | ✅ Informe a la supervisora + acuse prioritario al socio |

Workflow publicado después de esta prueba. Falta probar el canal email entrante en vivo (enviar un correo a `amanciocasares2+forja@gmail.com`).

> Los tickets de prueba suman carga a los agentes en la hoja. Antes de grabar el vídeo, borra las filas de prueba de la hoja `Tickets` (deja las 12 históricas, con `execution_id = seed`) para que la demo de carga salga como se espera.
