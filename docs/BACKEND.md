# Cambios que necesitan el servidor (Supabase)

La lógica del agente, el envío de candidaturas y la base de datos no están en este repositorio, así que estas mejoras de la auditoría no se pueden hacer desde aquí. Están ordenadas por impacto. La lista completa, con su número, está en `docs/AUDITORIA-ESTADO.md` (estado «Necesita servidor»).

## 1. HECHO 24-oct-2026: reenviar el enlace del panel por email (jb_panel_link_request)

La página `/acceso` llama a esta función. Mientras no exista, la web muestra la alternativa manual (escribir a hello@).

```
jb_panel_link_request(p_email text, p_lang text) returns boolean
```

- Busca el lead por email (minúsculas) y, si existe, envía con Resend el enlace `https://jobersity.com/panel/<id>`.
- Devuelve `true` siempre (no revelar si el email existe). Límite: 3 envíos por email y hora.

## 2. Pagos con Stripe

- Webhook `checkout.session.completed` y `invoice.paid`: con `client_reference_id` (el id del lead, que ya manda la web) marcar `paid = true` y `paid_at`.
- `customer.subscription.deleted`: `paid = false`.
- Así el Pro se activa al instante y se renueva solo.

## 3. Candidaturas

- Estados nuevos: `viewed`, `rejected_by_company`, `no_reply_14d`, `bounced`.
- Detectar respuestas de empresas (buzón de respuesta por candidato o reenvío) y marcar entrevista automáticamente.
- Enviar con `Reply-To` del candidato y remitente «Nombre vía Jobersity».
- No enviar a ofertas caducadas (comprobar la URL antes) ni dos veces a la misma empresa en 30 días.
- Modo «yo apruebo»: dejar las cartas en `ready` hasta que el usuario pulse enviar.
- Lista de empresas excluidas por usuario.
- Aviso breve en el email de que la candidatura es asistida por IA con permiso del candidato, y enlace de baja para empresas.

## 4. Preferencias de búsqueda

Campos nuevos en el lead y en el matching: radio por ciudad, tipo de contrato, jornada, híbrido, empresas y palabras excluidas, tamaño de empresa, disponibilidad, permiso de trabajo, zona horaria, pausa con fecha de vuelta, umbral de encaje ajustable (60-90 %).

## 5. Avisos

- Email de bienvenida con el enlace al panel.
- Resumen diario o semanal de lo que hizo el agente.
- Aviso de cupo gratis agotado y de garantía en riesgo.
- Cabecera `List-Unsubscribe` en todos los emails; SPF, DKIM y DMARC en el dominio de envío.

## 6. Datos y seguridad

- Revisar políticas RLS: que la clave pública solo pueda llamar a las funciones `jb_*` previstas.
- Caducidad del token de `/cv/:id`.
- Borrado automático tras 12 meses de inactividad (y actualizar la política de privacidad cuando esté activo).
- Registro del consentimiento con fecha y versión del texto.
- Límite de peticiones por IP en subida de CV e IA.

## 7. CV y IA

- OCR para PDF escaneados.
- Detectar el idioma del CV y traducir el CV a medida al idioma de la oferta.
- Versión maestra del CV editable, secciones bloqueadas, plantillas ATS y descarga en .docx.
- Comprobación automática de que la carta no añade datos que no estén en el CV.
- Historial de documentos del asistente por oferta.

## Seguridad del repositorio

El workflow `.github/workflows/apply-src-patch.yml` descarga y ejecuta un script desde una URL cualquiera y hace commit a main. Cualquiera con permiso para lanzar workflows puede usarlo para meter código. Si ya no lo usas, bórralo.
