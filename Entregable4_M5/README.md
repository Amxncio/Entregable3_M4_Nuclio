# 🏋️ Entregable 4 · M5 · Automatización en Atención al Cliente

**Máster en Automation & AI** · Nuclio Digital School
**Alumno:** Amancio Casares · **Docente:** Francisco Javier Méndez
**Entrega:** vídeo de ≤ 10 min (`Entregable4|M5_AmancioCasares.mp4`) en el Campus Virtual. Enunciado en [`docs/enunciado.pdf`](docs/enunciado.pdf).

**Negocio (ficticio):** FORJA Fitness Club, una cadena de gimnasios con planes Básico, Plus y Premium. El sistema atiende las consultas de los socios.

Partimos del flujo de la clase práctica y lo rehicimos. Los 14 fallos detectados y cómo se resuelve cada uno están en [`docs/analisis_flujo_profesor.md`](docs/analisis_flujo_profesor.md).

## Enlaces

| Recurso | Enlace |
|---|---|
| **Vídeo de la entrega** | https://www.loom.com/share/6bb468fae0e44c49814ebe5285efd401 |
| Memoria (Claude Design, exportable a PDF) | https://claude.ai/artifact/NpRVprL4uCw9y47z6fCa8u |
| Workflow principal (n8n) | https://n8n.amanciocasares.tech/workflow/62uyZNk23T66O47Q |
| Error Workflow (n8n) | https://n8n.amanciocasares.tech/workflow/tVJ8IuKLiLSzfnQm |
| Web del gimnasio (Vercel) | https://forja-fitness-club-iota.vercel.app (código en `web/index.html`) |
| Formulario público | https://n8n.amanciocasares.tech/form/forja-soporte-form |
| Webhook Chat/Web (POST) | https://n8n.amanciocasares.tech/webhook/forja-soporte |
| Email de entrada | `amanciocasares2+forja@gmail.com` |
| Google Sheet (FAQ · Agentes · Tickets) | https://docs.google.com/spreadsheets/d/1j4hyrha30l_5xh0Q7gqFli03-8hm2aY-i11IVpUY_vk/edit |
| CRM en Notion (base de datos Tickets) | https://app.notion.com/p/43566b34240281c48d8eccc8a044e918 |

## Rúbrica (10 pts)

| Criterio | Pts | Cómo lo cubrimos |
|---|---|---|
| Recepción multicanal | 2 | 3 canales: webhook POST (chat/web), formulario público de n8n y Gmail. Se unifican en un único esquema de ticket |
| Clasificación con IA | 2,5 | gpt-4.1-mini (temperatura 0) con salida JSON validada por esquema: categoría, prioridad, complejidad, sentimiento, riesgos, FAQ y confianza. Gemini 2.5 Flash como modelo de respaldo y clasificación por reglas si la IA falla |
| Respuestas FAQ automáticas | 1,5 | Base de conocimiento en Sheets (13 FAQ). La IA elige la FAQ por significado y redacta una respuesta personalizada. Si inventa cifras o deja huecos, se envía la plantilla oficial. Se responde en el mismo hilo si el ticket llegó por email |
| Asignación inteligente | 1 | Especialidad + carga real: se cuentan los tickets abiertos de cada agente en la hoja y gana la menor carga relativa (abiertos ÷ capacidad). En casos críticos se prefiere un senior. Si todos están al límite, se escala |
| Escalado automático | 1 | Prioridad crítica, riesgo legal, de salud, seguridad, acoso o datos, cobro indebido con cliente molesto, socio Premium con prioridad alta, complejidad ≥ 9, y una red de seguridad por palabras clave |
| Notificaciones | 1,5 | Telegram al agente (con la carga del equipo) y al supervisor. Email de informe al supervisor y acuse con número de ticket y SLA al socio |
| Trazabilidad | 1 | Cada ticket, incluidos los rechazados, queda en la hoja `Tickets` con estado, ruta, agente, motivo, confianza IA y execution_id |
| Manejo de errores | 0,5 | Validación sin excepciones (los datos mal formados se registran como «Rechazado»), reintentos en APIs, `onError` en notificaciones, fallback de la IA, anti-bucle de email y Error Workflow por Telegram |
| *(Mejora 6)* CRM real | — | Cada ticket se crea también como ficha en una base de datos de Notion |

## Arquitectura

```mermaid
flowchart TB
  W[Webhook POST · Chat/Web] --> C
  F[Formulario público] --> C
  G[Gmail · +forja] --> C
  C[CONFIG] --> N[Normalizar y validar]
  N -->|no válido| LOG
  N -->|válido| KB[Leer FAQ · Sheets] --> IA[IA clasifica + esquema JSON] --> D{Decidir ruta y escalado}
  D -->|FAQ| RED[IA redacta] --> VAL[Validar + HTML] --> MAIL[Gmail: responder hilo o enviar] --> LOG
  D -->|agente / supervisor| AG[Leer agentes + carga real] --> AS[Asignar: especialidad + menor carga]
  AS -->|escalar| SUP[Telegram + email supervisor] --> ACK1[Acuse al socio] --> LOG
  AS -->|agente| TGA[Telegram agente] --> ACK2[Acuse al socio] --> LOG
  LOG[Preparar registro] --> SH[Google Sheets · Tickets]
  LOG --> NO[Notion · CRM]
  SH --> RD[Marcar email como leído]
```

## Los 3 casos del vídeo (probados)

| Caso | Canal | Resultado |
|---|---|---|
| 1 · FAQ | Chat/Web | «¿A qué hora abrís los domingos?» → FAQ F03 (confianza 0,95) → email personalizado → `Resuelto · FAQ` |
| 2 · Complejo | Formulario | Error al reservar y reservas duplicadas en la app → `reservas_app`, prioridad media → **Irene Soto** (2/6) y no Marcos (5/5) → Telegram al agente |
| 3 · Crítico | Chat/Web o email | Lesión por una máquina rota y amenaza de abogado → crítica, riesgos legal y salud → **escalado** → Telegram + email a la supervisora, con Javier (senior) de apoyo |
| Extra | Webhook | Email no válido y mensaje «hola» → ticket `Rechazado`, sin romper el flujo |

Payloads en [`tests/casos_prueba.json`](tests/casos_prueba.json). Detalle de cada ejecución en [`docs/pruebas.md`](docs/pruebas.md).

## Estructura

| Carpeta | Contenido |
|---|---|
| `docs/` | Enunciado, análisis del flujo del profesor, decisiones, pruebas y guion del vídeo |
| `workflows/` | Código SDK de n8n de los 3 workflows (principal, Error Workflow y setup de la hoja), creados mediante el MCP de n8n |
| `src/code-nodes/` | Código de los 6 nodos Code |
| `src/prompts/` | Prompts del clasificador y del redactor, y esquema JSON |
| `data/` | Datos iniciales de las hojas FAQ, Agentes y Tickets históricos |
| `tests/` | Casos de prueba |

## Estado

- [x] Flujo del profesor analizado
- [x] Google Sheet (FAQ, Agentes, Tickets) y CRM en Notion
- [x] Workflow principal y Error Workflow en n8n
- [x] Pruebas de los 3 casos + datos mal formados
- [x] Credencial de Gmail reconectada y envíos de email verificados (ejecuciones 4109–4111)
- [x] Workflow principal publicado
- [x] Grabar el vídeo → guion en [`docs/guion_video.md`](docs/guion_video.md)
