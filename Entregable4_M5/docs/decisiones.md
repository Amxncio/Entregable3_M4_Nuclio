# Decisiones de diseño

## Construcción
- Los workflows se crearon y modificaron con el **MCP de n8n** (`validate_workflow` → `create_workflow_from_code` → `update_workflow`), escribiendo código del Workflow SDK. No se ha escrito JSON a mano. El código SDK está en `workflows/`.
- El código de los nodos Code y los prompts están en `src/` para poder leerlos y versionarlos fuera de n8n.

## Entrada
- **3 canales → 1 esquema.** Cada canal tiene su nodo «Canal · …», que traduce sus campos a `canal, nombre, email, asunto, mensaje, socio_id, plan, gmail_message_id`. A partir de ahí el flujo es único.
- **CONFIG** centraliza supervisor, umbrales de la FAQ, chat de Telegram y firma, para cambiar el comportamiento sin tocar la lógica.
- **Validar sin romper.** «Normalizar y validar» nunca lanza excepciones (el flujo base sí lo hacía): un ticket incorrecto se marca `valido=false` y se registra como `Rechazado`. (La primera versión respondía 400 al webhook, pero n8n no permite el nodo «Respond to Webhook» en un workflow con Form Trigger, así que el webhook responde al recibir.)
- **Gmail:** solo los no leídos enviados a `+forja`. El email se marca como leído *después* de registrarlo, para no perder tickets si algo falla a mitad. Un anti-bucle ignora los correos que genera el propio sistema.

## Clasificación
- **Modelo:** gpt-4.1-mini con temperatura 0 (el flujo base usaba 2, con resultados aleatorios), salida forzada a un **esquema JSON con enumerados** y Gemini 2.5 Flash por OpenRouter como respaldo.
- **La IA propone y las reglas deciden.** «Decidir ruta y escalado» sanea los valores fuera de rango y aplica reglas deterministas de escalado y de elegibilidad de FAQ (complejidad ≤ 4, confianza ≥ 0,6, sin necesidad de intervención humana). Si la IA falla del todo, la salida de error del nodo lleva a una clasificación por palabras clave (`Reglas (fallback)`).
- **FAQ por significado:** la IA recibe el catálogo completo (id, pregunta y palabras clave) en lugar de buscar `keywords[0]` exacto como el flujo base.

## Respuesta FAQ
- La IA solo **personaliza** el texto oficial. Un validador comprueba que no haya placeholders ni cifras que no estén en la FAQ (precios, horarios) y que la longitud sea razonable; si algo falla, se envía la plantilla tal cual.
- Si el ticket llegó por email, se responde **en el mismo hilo**.

## Asignación
- La carga **no es un número fijo en la hoja**: se cuentan en cada ejecución los tickets `Asignado / Escalado / En curso` de cada agente en la hoja Tickets. El flujo base nunca actualizaba `current_load`, así que siempre ganaba el primer agente.
- Orden: especialistas activos → generalistas («otros») → cualquier agente activo. Gana la menor carga relativa (abiertos ÷ capacidad). En prioridad crítica se prefiere un senior. Si nadie tiene capacidad, el ticket se escala.

## Escalado
Prioridad crítica · riesgo legal, de salud o lesión, seguridad, acoso o datos personales · cobro indebido con cliente molesto · cliente muy enfadado con riesgo de baja o reputación · socio Premium con prioridad alta · complejidad ≥ 9 · red de seguridad por palabras clave (denuncia, abogado, lesión, robo…) aunque la IA no lo marque.
- Ajuste tras las pruebas: «muy negativo + alta» escalaba incidencias normales de la app, así que ahora exige además riesgo de baja o reputación, o complejidad ≥ 7.

## Registro y CRM
- Todos los caminos terminan en «Preparar registro», con el mismo esquema → fila en Google Sheets y ficha en Notion (mejora 6 del enunciado).
- Notion y las notificaciones usan `continueRegularOutput`: si fallan, el ticket se registra igualmente en Sheets, con `respuesta_enviada = error envío` cuando el email no salió.
- Los errores no controlados disparan el **Error Workflow**, que avisa por Telegram con el nodo, el error y el enlace a la ejecución.
