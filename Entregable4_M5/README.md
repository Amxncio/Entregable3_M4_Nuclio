# 🎧 Entregable 4 · M5 · Automatización en Atención al Cliente

**Máster en Automation & AI** · Nuclio Digital School
**Alumno:** Amancio Casares · **Docente:** Francisco Javier Méndez
**Entrega:** vídeo de ≤ 10 min (`Entregable4|M5_AmancioCasares.mp4`) en el Campus Virtual. Enunciado completo en [`docs/enunciado.pdf`](docs/enunciado.pdf).

> ⚠️ El enunciado pide **modificar el flujo que el profesor entrega en la clase práctica**. Hay que partir de ese JSON y que se note el cambio.

## Rúbrica (10 pts)

| Criterio | Tipo | Pts | Cómo lo cubrimos |
|---|---|---|---|
| Recepción multicanal (≥ 2 canales) | Obligatorio | 2 | Webhook POST (chat/web) + Formulario n8n público + Gmail Trigger |
| Clasificación con IA (prioridad, categoría, complejidad) | Obligatorio | 2,5 | LLM con salida JSON estructurada y validada, fallback a reglas |
| Respuestas FAQ automáticas | Obligatorio | 1,5 | Base de conocimiento en Google Sheets → respuesta personalizada por email |
| Asignación inteligente (especialidad + carga) | Obligatorio | 1 | Hoja `Agentes`: especialidad, tickets abiertos, capacidad → menor carga relativa |
| Escalado automático | Opcional | 1 | Prioridad crítica, cliente VIP, sentimiento muy negativo o baja confianza de la IA → supervisor |
| Notificaciones | Opcional | 1,5 | Telegram a agente y supervisor (con botones) |
| Trazabilidad | Opcional | 1 | Todos los tickets en la hoja `Tickets` con su estado |
| Manejo de errores | Opcional | 0,5 | Validación de entrada, reintentos, Error Workflow |
| *(Mejora)* Integración real CRM/ticketing | Extra | — | Ticket/caso en Twenty CRM (o Notion) además de Sheets |

## Arquitectura propuesta

```mermaid
flowchart TB
  W[Webhook POST · chat/web] --> N
  F[Formulario n8n público] --> N
  G[Gmail Trigger · soporte@] --> N
  N[Normalizar + validar · ticket_id] -->|inválido| ERR[Respuesta 400 + log]
  N --> IA[IA clasifica: categoría · prioridad · complejidad · sentimiento · ¿FAQ?]
  IA --> R{Router}
  R -->|FAQ y baja complejidad| KB[Buscar en KB · Sheets] --> RESP[IA redacta respuesta personalizada] --> MAIL[Gmail al cliente] --> LOG
  R -->|complejo| AS[Asignar agente: especialidad + menor carga] --> TGA[Telegram al agente] --> LOG
  R -->|crítico| SUP[Escalar a supervisor] --> TGS[Telegram supervisor + email] --> LOG
  LOG[Google Sheets · Tickets] --> CRM[CRM / ticketing]
```

## Los 3 casos del vídeo

1. **FAQ → email automático** · «¿Cómo cambio mi contraseña?» desde el formulario.
2. **Complejo → asignación a agente** · incidencia técnica de integración desde el webhook.
3. **Crítico → escalado a supervisor** · «Me habéis cobrado dos veces y voy a denunciar» por email.

## Estructura

| Carpeta | Contenido |
|---|---|
| `docs/` | Enunciado, decisiones, guion del vídeo, resultados de pruebas |
| `workflows/` | JSON exportados de n8n (principal + Error Workflow) |
| `src/code-nodes/` | Código de los nodos Code |
| `src/prompts/` | Prompts de clasificación y de respuesta |
| `data/` | CSV de las hojas: `FAQ`, `Agentes`, `Tickets` |
| `tests/` | Payloads de prueba (válidos, críticos y malformados) |

## Estado

- [x] Carpeta y plan
- [x] Flujo del profesor analizado → [`docs/analisis_flujo_profesor.md`](docs/analisis_flujo_profesor.md)
- [ ] Google Sheet (FAQ, Agentes, Tickets)
- [ ] Workflow en n8n
- [ ] Pruebas de los 3 casos + datos malformados
- [ ] Guion y grabación del vídeo
