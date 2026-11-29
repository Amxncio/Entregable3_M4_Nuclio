# Esquema del CRM en Notion

Página raíz: **RutaLogic · CRM de Leads (Entregable 3 · M4)**. La integración de n8n tiene que estar conectada a esta página.

## Leads (una fila por lead · clave: Email normalizado)
| Propiedad | Tipo | Notas |
|---|---|---|
| Nombre | Título | Nombre y apellidos capitalizados |
| Email | Email | trim + minúsculas · **clave anti-duplicados** |
| Lead ID | Texto | SHA-256 del email (identificador público en los enlaces) |
| Token enlaces | Texto | Token aleatorio para validar los enlaces de demo y baja |
| Empresa · Web · Teléfono | Texto · URL · Teléfono | |
| Cargo · Flota · Sector · Herramienta actual · Plazo · Presupuesto | Select | Mismas opciones que el formulario |
| Problema | Texto | Respuesta libre del lead |
| Tipo email | Select | Corporativo / Gratuito |
| MX válido | Checkbox | Resultado de la consulta DNS |
| Resumen empresa | Texto | Generado por la IA a partir de su web |
| Score reglas · Score IA · Score final | Número | |
| Segmento | Select | Hot / Warm / Cold |
| Desglose score · Razones IA · Dolor principal · Ángulo personalización | Texto | Explicabilidad del scoring |
| Modo scoring | Select | IA + reglas / Solo reglas (fallback) |
| Estado secuencia | Select | Activa · Asignada a comercial · Respondido · Pausada · Baja · Finalizada · Descartado |
| Paso actual · Próximo envío · Último contacto | Número · Fecha · Fecha | |
| Nº envíos formulario | Número | Sube al reenviar el formulario |
| Owner · Intención respuesta | Texto · Select | |
| Consentimiento RGPD · Fecha consentimiento | Checkbox · Fecha | |
| Origen · Última ejecución · ID (RL-LEAD-n) · Creado · Actualizado | | |

## Interacciones (historial, relacionada con Leads)
Resumen (título) · Lead (relación) · Tipo (Email enviado, Respuesta recibida, Alerta Telegram, Acción comercial, Reenvío formulario, Baja, Secuencia detenida) · Paso · Canal · Asunto · Contenido · Modo copy (IA / Plantilla) · Fecha · Execution ID

## Errores (Error Workflow)
Error (título) · Workflow · Nodo · Mensaje (PII enmascarada) · Execution URL · Execution ID · Lead (enmascarado) · Severidad · Fecha · Resuelto
