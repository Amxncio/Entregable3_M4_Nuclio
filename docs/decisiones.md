# Decisiones de diseño (ADR)

## ADR-01 · Un único workflow con varios disparadores
**Contexto:** el enunciado pide un `Workflow.json` (más un `ErrorWorkflow.json` opcional). Con sub-workflows, el JSON importado en otra instancia tendría referencias rotas.
**Decisión:** un workflow autocontenido con 4 disparadores (Formulario, Gmail, Telegram, Webhook). Todos pasan por un nodo **CONFIG** y un **Router** que manda cada evento a su carril. El Error Workflow va aparte y se enlaza en *Settings → Error Workflow*.
**Consecuencia:** se importa y se entiende de un vistazo. La modularidad está en los carriles (notas de colores) y no en archivos separados.

## ADR-02 · Notion como CRM
**Decisión:** Notion, con 3 bases de datos relacionadas (Leads, Interacciones y Errores).
**Por qué:** es una base de datos accesible que el enunciado acepta, admite relaciones y deja el historial de cada lead dentro de su ficha.
**Anti-duplicados:** Notion no tiene *upsert*, así que el flujo **busca por email normalizado antes de crear**: si existe, actualiza y, si no, crea. Hay además idempotencia de 10 minutos para dobles envíos simultáneos.

## ADR-03 · Wait frente a un scheduler
**Opciones:** (a) nodos Wait dentro de la misma ejecución; (b) un Schedule diario que consulte `Próximo envío` en Notion.
**Decisión:** (a). Así la secuencia se ve en el canvas y se puede demostrar en directo. Los Wait de más de 65 s se guardan en la base de datos de n8n y sobreviven a un reinicio.
**Mitigación del riesgo de (a):** antes de cada envío, un **guard relee el estado** en Notion. Si el lead respondió, se dio de baja o lo asignó un comercial, la ejecución termina sin enviar. El campo `Próximo envío` deja preparada la migración a (b) si el volumen lo pide.

## ADR-04 · Scoring híbrido
Las reglas solas no captan matices y la IA sola no es auditable. Por eso el score es **60 % reglas y 40 % IA**, con un guardarraíl que solo deja a la IA mover el segmento un nivel. Si la IA falla (dos modelos con fallback), se usa **solo reglas** y queda anotado en el CRM (`Modo scoring`).

## ADR-05 · Emails escritos por IA con red de seguridad
La IA solo redacta el texto. La firma, el botón, el pie RGPD y el enlace de baja salen de una plantilla fija. Un **validador** bloquea placeholders, cifras no autorizadas y emails que no mencionen el nombre y la empresa reales. Si falla, se envía una **plantilla determinista ya rellenada**. Antes de enviar hay una última comprobación que, si encuentra un placeholder, lanza un error y no envía nada.

## ADR-06 · Reintentos medidos
- Notion y Telegram: 3 intentos.
- Gmail: solo 2, para que un reintento nunca acabe en un email duplicado.
- IA: 2 intentos más el modelo de respaldo.
- Los pasos no críticos (historial, avisos, enriquecimiento) siguen aunque fallen, con `continueRegularOutput`.

## ADR-07 · Seguridad y RGPD
- Consentimiento obligatorio y fecha guardados en el CRM.
- Enlaces de demo y baja con **token aleatorio por lead**; un token inválido devuelve 403.
- El Error Workflow **enmascara** emails y teléfonos antes de enviar alertas.
- El identificador público del lead es `SHA-256(email)`, nunca el email.
