# 🚚 RutaLogic · Lead Engine

**Entregable 3 · M4 · Automatización de Ventas** — Máster en Automation & AI · Nuclio Digital School
**Alumno:** Amancio Casares · **Docente:** Denis Popa

Workflow de n8n que automatiza el ciclo comercial inicial de **RutaLogic**, un SaaS ficticio de planificación de rutas para distribuidoras. Lo hace en cuatro pasos:

1. **Captura** el lead desde un formulario.
2. Lo **califica** con reglas y con IA.
3. Lanza una **secuencia de follow-up personalizada** según su segmento.
4. Mantiene el **CRM de Notion** al día y **sin duplicados**.

🌐 **Web de RutaLogic:** https://rutalogic.vercel.app — landing con un hero WebGL «Ink Dissolve» (adaptado de la plantilla Solvent de Kolpu Sites): al arrastrar, la tinta disuelve el wordmark y descubre el mapa de rutas optimizadas. Su botón «Solicita tu demo» abre el formulario de n8n, que es la entrada del workflow.

🎬 **Vídeo (Loom):** https://www.loom.com/share/68ad829c4ff74e1fbc2b2253628d5026

## Entregables

| Archivo | Qué es |
|---|---|
| [`workflows/Entregable3_M4_AmancioCasares_Workflow.json`](workflows/Entregable3_M4_AmancioCasares_Workflow.json) | Workflow principal (89 nodos, 4 disparadores) |
| [`workflows/Entregable3_M4_AmancioCasares_ErrorWorkflow.json`](workflows/Entregable3_M4_AmancioCasares_ErrorWorkflow.json) | Error Workflow, enlazado en *Settings → Error Workflow* |
| [`Entregable3_M4_AmancioCasares_Video.doc`](Entregable3_M4_AmancioCasares_Video.doc) | Documento con el enlace al vídeo: https://www.loom.com/share/68ad829c4ff74e1fbc2b2253628d5026 |
| Dossier PDF (Claude Design) | PDF explicativo opcional: identidad de marca, arquitectura, scoring, CRM y pruebas |

## Arquitectura

```mermaid
flowchart TB
  F[Formulario n8n] --> C
  G[Gmail Trigger · respuestas] --> C
  T[Telegram Trigger · botones] --> C
  W[Webhook · enlaces demo/baja] --> C
  C[CONFIG · parámetros globales] --> R{Router}
  R -->|formulario| A[Validar · MX · web · scoring reglas+IA]
  A --> D{¿Existe en Notion?}
  D -->|sí| U[Actualizar ficha · sin duplicar ni reiniciar]
  D -->|no| N[Crear lead] --> H{¿Hot?}
  H -->|sí| TG[Alerta Telegram con botones]
  H --> S[Motor de secuencia]
  TG --> S
  S --> WT[Wait días · minutos en demo] --> GD{Guard: ¿sigue activa?}
  GD -->|sí| IA[IA redacta] --> V[Validador anti-placeholders] --> GM[Gmail] --> NN[Notion + historial] --> S
  GD -->|no| STOP[Fin]
  R -->|respuesta| RC[IA clasifica intención] --> RS[Parar secuencia · aviso · borrador]
  R -->|telegram| TB[Asignar · enviar agenda · descartar]
  R -->|enlace| L[Token válido → demo o baja RGPD · 403 si no]
```

| Bloque | Qué hace |
|---|---|
| ① Captura | Formulario con 13 campos obligatorios, RGPD y honeypot. Normaliza los datos, descarta emails desechables, calcula `Lead ID = SHA-256(email)` y aplica idempotencia de 10 minutos. |
| ② Enriquecimiento | Comprueba el registro MX del dominio (DNS de Google) y lee la web de la empresa. |
| ③ Scoring híbrido | Reglas del perfil de cliente ideal (0-100) más IA (gpt-4.1-mini con salida JSON y fallback a Gemini por OpenRouter). Fusión 60/40 con guardarraíl. Si la IA falla, se usan solo las reglas. |
| ④ CRM Notion | Busca por email antes de crear. Si existe, actualiza la ficha y suma un envío; si no, crea la ficha completa. Cada acción queda en Interacciones. |
| ⑤ Secuencias | Hot D0/D+1/D+3 · Warm D0/D+2/D+5/D+10 · Cold D0/D+7/D+21. Cada paso pasa por un guard en Notion, la IA redacta, el validador revisa y sale por Gmail con HTML de marca y enlace de baja. |
| ⑥ Respuestas | La IA clasifica la intención y para la secuencia. Avisa por Telegram y deja un borrador de respuesta en Gmail. |
| ⑦ Telegram | Botones *Lo llamo yo*, *Enviar agenda* y *Descartar* (human-in-the-loop). |
| ⑧ Enlaces | Reservar demo y darse de baja con token por lead. Un token inválido devuelve 403. |
| 🚨 Errores | Reintentos en todos los nodos externos y fallbacks. El Error Workflow enmascara datos personales, avisa por Telegram (con Gmail de respaldo) y registra el fallo en Notion. |

Las decisiones de diseño están en [`docs/decisiones.md`](docs/decisiones.md). El código de los nodos Code y los prompts, en [`src/`](src).

## Cómo importarlo

1. Importa los dos JSON en n8n y reasigna las credenciales: Notion, Gmail OAuth2, OpenAI, OpenRouter y Telegram.
2. Crea en Notion las bases de datos Leads, Interacciones y Errores (esquema en [`docs/notion.md`](docs/notion.md)) y conéctales la integración de n8n.
3. Publica el Error Workflow. Luego, en el workflow principal, ve a *Settings → Error Workflow* y selecciónalo.
4. En **CONFIG · Parámetros globales**, ajusta `TELEGRAM_CHAT_ID`, `BASE_URL_ENLACES` y la firma. Para la demo, pon `DEMO_MODE = true`: 1 día equivale a 1 minuto. El JSON se entrega con `false`.
5. Publica el workflow y abre la URL del formulario `/form/rutalogic-demo`.

## Pruebas

Los casos están en [`tests/casos_de_prueba.json`](tests/casos_de_prueba.json) y los resultados en [`docs/pruebas.md`](docs/pruebas.md).

## Checklist del enunciado

- [x] Captura desde formulario, con los campos obligatorios marcados
- [x] Calificación automática (reglas + IA)
- [x] Secuencia de follow-up personalizada por email
- [x] Actualización del CRM (Notion) **sin duplicados**
- [x] Sin placeholders tipo `[nombre]` o `[enlace]`: validador automático más plantillas ya rellenas
- [x] Nodos Wait con la unidad correcta y visible: `days` en producción, `minutes` en demo
- [x] Error Workflow y reintentos en los nodos que llaman a servicios externos
