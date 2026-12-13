TICKET {{ $json.ticket_id }}
Canal: {{ $json.canal_label }}
Socio: {{ $json.nombre }} ({{ $json.email }}) · Plan: {{ $json.plan }}
Asunto: {{ $json.asunto }}
Mensaje:
"""
{{ $json.mensaje }}
"""

CATÁLOGO DE FAQ DISPONIBLE:
{{ $json.faq_catalogo }}
