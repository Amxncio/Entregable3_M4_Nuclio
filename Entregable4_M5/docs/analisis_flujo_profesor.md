# Análisis del flujo base del profesor

Material de la clase práctica (Semana 13): workflow **«Atención al Cliente FanTech_Version_Estable»** (22 nodos), 3 hojas de Google Sheets (`Support_FAQs`, `Agent_Matrix`, `Ticket_Log`) y un ejemplo aparte de sub-workflow para el envío de email.

> El material original no se sube al repo; aquí solo queda el análisis.

## Qué hace hoy

```
Webhook POST → 2.Normalize → 3.Gemini_Clasificador → 4.Parse → 5.Switch (is_faq)
  ├─ FAQ    → 6A.Lookup FAQ (keywords[0]) → 7A.Validate → 7A.Switch
  │             ├─ encontrada → 8A.Gemini redacta HTML → 9A.Extraer → 10A.Gmail → 11A.Set
  │             └─ no         → (rama de agente)
  └─ No FAQ → 6B.Lookup_Agent (category) → 7B_1.menor carga → 7B_2.Combinar → 8B.¿critical?
                ├─ sí → 9B1.Telegram supervisor → 10B1.Set
                └─ no → 9B2.Telegram agente     → 10B2.Set
  → 12.Preparar_Datos → 13.Sheets_Log (append)
```

## Puntos débiles detectados (y cómo los cambiamos)

| # | Problema en el flujo base | Efecto | Cambio en nuestra versión |
|---|---|---|---|
| 1 | Un solo canal (webhook) | No llega a los 2 pts de multicanal | Webhook + **Formulario n8n público** + **Gmail Trigger**, unificados en un mismo esquema de ticket |
| 2 | `2.Normalize` lanza `throw` si faltan campos | El flujo se rompe con datos incorrectos | Validación sin excepciones: el ticket inválido se responde con 400 y se registra como `rechazado` |
| 3 | `current_load` nunca se actualiza | El reparto siempre elige al primero (en el log, todo va a Carlos Méndez) | Se calcula la carga real desde la hoja de tickets abiertos (o se incrementa al asignar) |
| 4 | Agente solo por `category` | La especialidad no influye | La IA devuelve también `subcategoria`; puntuación = afinidad de especialidad + carga relativa |
| 5 | FAQ por coincidencia exacta de `keywords[0]` | Si la primera palabra clave no coincide, no hay FAQ aunque exista | Búsqueda por puntuación sobre todas las keywords + `faq_id` sugerido por la IA |
| 6 | Si el lookup de Sheets no devuelve filas, la rama muere | El ticket se pierde sin registro | `alwaysOutputData` + fallback a agente |
| 7 | Gmail con destinatario fijo (email del profesor) | El cliente nunca recibe la respuesta | Se responde al `sender` real; en Gmail, en el mismo hilo |
| 8 | `temperature: 2` en el redactor | Respuestas erráticas | Temperatura baja y prompt restringido a la plantilla |
| 9 | Escalado solo si `priority == critical` | No escala a clientes furiosos, amenazas legales ni dudas de la IA | Reglas de escalado: crítico, amenaza legal/RGPD, sentimiento muy negativo con prioridad alta, cliente VIP o confianza IA baja |
| 10 | El supervisor solo recibe Telegram, y el agente ya no se entera | Falta trazabilidad del caso | Supervisor: Telegram con botones + email; también se asigna agente |
| 11 | El cliente no recibe acuse en los casos no FAQ | Mala experiencia | Acuse automático con nº de ticket y SLA según prioridad |
| 12 | Expresiones rotas (`host`, regla sin `=`) | Datos basura en el log | Limpieza de nodos Set y una única fuente de verdad del ticket |
| 13 | Sin Error Workflow ni reintentos | Fallos silenciosos | Reintentos en nodos externos, fallback de IA y Error Workflow con aviso |
| 14 | Sin CRM real | No suma la mejora 6 | Alta del ticket en CRM/ticketing real |
