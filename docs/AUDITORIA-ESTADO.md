# Estado de las 500 mejoras de la auditoría

Actualizado el 23 de octubre de 2026.

| Estado | Nº |
|---|---|
| ✅ Hecho | 184 |
| 🟡 Parcial | 54 |
| 🔑 Falta tu cuenta/ID | 30 |
| 🛠️ Necesita servidor | 138 |
| 📋 Necesita datos o decisión tuya | 30 |
| ⏭️ No aplicado | 64 |

- **Falta tu cuenta/ID**: el código está hecho y se activa al rellenar `src/config.ts` (ver `docs/CONFIGURACION.md`).
- **Necesita servidor**: requiere cambios en la base de datos o en los procesos de Supabase, que no están en este repositorio (ver `docs/BACKEND.md`).
- **Necesita datos o decisión tuya**: testimonios, cifras, contratos o decisiones de negocio que no se pueden inventar.


## Hallazgos críticos

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 1 | Crítica | Todas las páginas (/empleo/*, /jobs/*, /nota-cv, /empresas…) declaran canonical = https://jobersity.com/: Google las trata como duplicados de la home y no las indexa. Poner canonical propio en cada URL. | ✅ Hecho | Cada página prerenderizada lleva su canonical propio. |
| 2 | Crítica | La web es una SPA sin renderizado en servidor: el HTML inicial solo trae <div id="root">. Las ~170 páginas SEO de empleo llegan vacías a buscadores y previsualizaciones. Prerenderizar o hacer SSR (al menos /empleo, /jobs, /oferta, /nota-cv, /empresas). | ✅ Hecho | Prerender en el build (no SSR): cada URL pública tiene su HTML con contenido. |
| 3 | Crítica | No hay ninguna etiqueta de analítica ni de conversión (sin gtag, GTM, Meta Pixel…). Imposible optimizar Google Ads o medir el embudo. Instalar GA4 + Google Ads conversion + Consent Mode v2. | 🔑 Falta tu cuenta/ID | Código listo con Consent Mode v2. Falta pegar tus IDs en src/config.ts. |
| 4 | Crítica | El pago Pro es un enlace de Wise que se abre en otra pestaña y la activación es manual: alta fricción y sin renovación. Integrar Stripe/Paddle con checkout embebido, activación automática y suscripción. | 🟡 Parcial | Stripe Payment Link listo (misma pestaña, email y lead prerrellenados). La activación automática necesita un webhook en el servidor. |
| 5 | Crítica | La landing promete «Asistente IA sin límite» en Pro, pero los Términos dicen «Pro 80 usos al día». Alinear promesa y condiciones (riesgo legal y de confianza). | ✅ Hecho |  |
| 6 | Crítica | El acceso al panel es solo un enlace privado («Guarda este enlace»). Si el usuario lo pierde, pierde su cuenta. Añadir login por email (magic link / OTP) y recuperación de acceso. | 🟡 Parcial | Página /acceso, el navegador recuerda tus paneles y botón «Mi panel». El envío del enlace por email necesita la función jb_panel_link_request. |
| 7 | Crítica | La landing dice que las ofertas salen de «miles de páginas de carreras de empresas», pero las páginas de empleo muestran «Jobs by Adzuna». Hacer coherente el origen de las ofertas. | ✅ Hecho |  |
| 8 | Crítica | Se promete enviar el CV «al email directo del reclutador», pero el panel dice «nuestro equipo las envía». Explicar con honestidad el proceso (IA + revisión humana) y tiempos reales. | ✅ Hecho |  |
| 9 | Crítica | og:title, og:description, og:locale (en_GB) e imagen OG están en inglés incluso en /es: al compartir en WhatsApp/LinkedIn en español sale en inglés. Metadatos por idioma. | ✅ Hecho |  |
| 10 | Crítica | hreflang apunta a /es y /en mientras el canonical de ambas apunta a /: señales contradictorias. Canonical autorreferente por idioma + hreflang recíproco. | ✅ Hecho |  |
| 11 | Crítica | Bloque «Casas para trabajar en remoto» de RealHunt (Toscana, lago de Como…) dentro de un producto de empleo: distrae y resta seriedad. Quitarlo del flujo principal. | ✅ Hecho |  |
| 12 | Crítica | Mensajes de tiempo contradictorios: «Empieza en 1 segundo», «30 segundos», «10 segundos», «1 minuto» y «tarda hasta 2 minutos». Unificar una promesa realista. | ✅ Hecho |  |
| 13 | Crítica | Límite de archivo distinto: 10 MB en la home y 4,5 MB en Nota de CV. Unificar y explicarlo antes de subir. | ✅ Hecho |  |
| 14 | Crítica | La página de CV a medida (/cv/…) muestra nombre, email, teléfono y experiencia a cualquiera con el enlace. Añadir tokens caducables, noindex y control de acceso. | 🛠️ Necesita servidor | La página ya pide un token (?k=). La caducidad del token se decide en el servidor. |
| 15 | Crítica | «Pago mes a mes, sin cobros automáticos» obliga a pagar a mano cada mes: rompe la retención del Pro y la garantía mensual. Ofrecer suscripción con cancelación en 1 clic. | 🔑 Falta tu cuenta/ID | Con Stripe en suscripción mensual se resuelve; el texto se adapta solo. |
| 16 | Crítica | La entidad legal es una LLC de Wyoming (EE. UU.) tratando CVs de usuarios europeos: añadir mecanismo de transferencia internacional (SCC/DPF), representante UE (art. 27 RGPD) y DPA con proveedores. | 🟡 Parcial | Política actualizada con transferencias y base legal. Firmar DPAs y nombrar representante UE es tuyo. |
| 17 | Crítica | No hay banner de consentimiento ni gestión de cookies, a pesar de guardar datos en el navegador y de que será necesario al añadir analítica/Ads. Implementar CMP certificada. | ✅ Hecho |  |
| 18 | Crítica | Solo 3 aria-label en todo el bundle principal: botones de icono, selector de país y zona de subida no son accesibles a lectores de pantalla. | ✅ Hecho |  |
| 19 | Crítica | No existe la ruta de ofertas individuales (/oferta/{id}) en el sitemap: el contenido más long-tail no se descubre. Generar sitemap de ofertas activas y retirarlas al caducar. | ✅ Hecho |  |
| 20 | Crítica | El sitemap marca changefreq «daily» y la misma lastmod (2026-10-06) en todas las URLs, incluidas legales. Usar fechas reales de modificación. | ✅ Hecho |  |
| 21 | Crítica | El panel hace polling cada 20 s a la base de datos mientras está abierto: coste y batería en móvil. Usar realtime/suscripciones o polling adaptativo. | ✅ Hecho |  |
| 22 | Crítica | Definir el KPI norte (entrevistas conseguidas por usuario activo) y mostrarlo en la home con dato real verificable. | 🟡 Parcial | La portada ya muestra entrevistas reales cuando haya 10 o más; hoy la base dice 0. |
| 23 | Crítica | El asistente IA del plan gratis (12 usos/día) y la Nota de CV no explican qué cuenta como «uso». Mostrar contador visible y qué consume cada acción. | ✅ Hecho |  |
| 24 | Crítica | Añadir revisión/aprobación opcional antes de enviar cada candidatura (modo «yo apruebo»): reduce el miedo a que el agente aplique mal en tu nombre. | 🛠️ Necesita servidor | Hoy se puede leer la carta en cola y pausar; aprobar una a una necesita estado nuevo en la base. |
| 25 | Crítica | La autorización para aplicar en nombre del usuario está en un texto pequeño bajo el botón. Hacer el consentimiento explícito con checkbox y resumen de qué se enviará. | 🟡 Parcial | Texto de autorización más visible y concreto. No añadí casilla obligatoria para no frenar el alta; el clic en «Activar» es el acto afirmativo. |

## Propuesta de valor y hero

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 26 | Alta | El titular «Consigue entrevistas mientras duermes» es potente pero genérico; añadir una prueba concreta debajo (ej. «X entrevistas conseguidas este mes»). | 🟡 Parcial | Se muestra solo con datos reales (≥10 entrevistas). |
| 27 | Alta | Hacer un test A/B de titular orientado a resultado frente a orientado a ahorro de tiempo («Deja de aplicar a mano»). | 🔑 Falta tu cuenta/ID |  |
| 28 | Alta | El subtítulo mezcla «la IA entiende», «te proponemos» y «te conseguimos»: simplificar a una sola promesa en una frase. | ✅ Hecho |  |
| 29 | Alta | Mostrar en el hero una captura o animación real del panel con candidaturas enviadas. | 📋 Necesita datos o decisión tuya |  |
| 30 | Alta | Las tres viñetas del hero compiten con el CTA; reducirlas a dos y situar la garantía como sello junto al botón. | 🟡 Parcial | Viñetas reescritas y garantía como sello aparte; siguen siendo 3 viñetas. |
| 31 | Alta | Añadir un microvídeo de 20-30 s «cómo funciona» con subtítulos, sin autoplay con sonido. | 📋 Necesita datos o decisión tuya |  |
| 32 | Media | Incluir logotipos de empresas donde usuarios han conseguido entrevistas (con permiso). | 📋 Necesita datos o decisión tuya |  |
| 33 | Alta | «Sin registro. Sin tarjeta.» es cierto solo para empezar; luego se pide email. Matizar: «Sin tarjeta. Solo tu email para avisarte.» | ✅ Hecho |  |
| 34 | Media | Personalizar el hero según la página de origen o la keyword de Ads (ej. «Trabajo de marketing en Madrid»). | ✅ Hecho |  |
| 35 | Media | Añadir un contador dinámico de ofertas analizadas hoy (dato real). | ✅ Hecho |  |
| 36 | Alta | Mover el bloque de garantía «La garantía, sin letra pequeña» más arriba en la página: es el argumento diferencial. | ✅ Hecho |  |
| 37 | Media | Explicar en una línea quién está detrás del producto (equipo, ubicación) para generar confianza. | ✅ Hecho |  |
| 38 | Media | «Pega tu LinkedIn o sube tu CV»: el orden sugiere que LinkedIn es lo principal, pero la URL no siempre funciona; priorizar el CV. | ✅ Hecho |  |
| 39 | Media | Añadir un segundo CTA secundario «Ver ofertas sin registrarme» para usuarios que aún no confían. | ✅ Hecho |  |
| 40 | Media | Mostrar el sueldo medio de las ofertas encontradas para el perfil típico como gancho. | ⏭️ No aplicado | No hay un dato de sueldo fiable por perfil para la portada. |
| 41 | Baja | Revisar el color rojo #E8192C en grandes superficies: transmite urgencia/error; equilibrar con un neutro de confianza. | ⏭️ No aplicado | Decisión de marca: mantengo el rojo. |
| 42 | Media | Incluir una frase de diferenciación frente a LinkedIn Easy Apply e Infojobs. | ✅ Hecho |  |
| 43 | Media | Añadir tiempo ahorrado estimado («ahorra ~15 h a la semana») con metodología. | ⏭️ No aplicado | No hay metodología para medir horas ahorradas; no la invento. |
| 44 | Baja | Revisar el emoji y tono informal para el público senior/directivo; ofrecer una variante más sobria. | ⏭️ No aplicado | El tono actual encaja con el público principal. |
| 45 | Media | Mostrar en la home el plan gratuito con más protagonismo para quien llega frío. | 🟡 Parcial | El plan gratis tiene su columna y CTA; no lo destaqué más. |

## Coherencia de mensajes y promesas

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 46 | Alta | «Aplicamos a hasta 10 ofertas al mes» (gratis) frente a «tu agente aplica a cada nueva oferta» en las páginas de empleo: aclarar límites en cada CTA. | ✅ Hecho |  |
| 47 | Alta | El panel dice que solo se aplica a ofertas con encaje ≥75 %, pero la landing no lo menciona. Explicar el umbral y permitir ajustarlo. | ✅ Hecho |  |
| 48 | Alta | «Lo enviamos al email directo del reclutador» no se cumple cuando la oferta viene de un agregador sin email: explicar qué pasa en esos casos. | ✅ Hecho |  |
| 49 | Media | La FAQ dice que buscas «en cualquier país» y otra frase que «empezamos por España, Latinoamérica y Europa»; la página /jobs habla de «Europe, the US». Unificar cobertura. | 🟡 Parcial | Cobertura unificada en ofertas, legal y empresas; la FAQ de países se mantiene. |
| 50 | Media | «Sin inventar nada» aparece en varias secciones con redacciones distintas; crear un único sello «Tu CV, sin datos inventados» con enlace a la explicación. | 🟡 Parcial |  |
| 51 | Media | El texto del flujo pide «el texto completo de tu perfil» (Ctrl+A), pero el hero pide «la URL de tu perfil». Unificar el método recomendado. | ✅ Hecho |  |
| 52 | Media | Los planes llaman a la función «Carta adaptada» y el panel «Cartas listas»; la FAQ habla de «CV en PDF y carta». Unificar terminología. | ✅ Hecho |  |
| 53 | Media | Free: «Nota de tu perfil»; página: «Nota de tu CV»; inglés: «Profile score» y «CV score». Unificar nombre de producto. | ✅ Hecho |  |
| 54 | Media | «Te avisamos en cuanto te llaman» implica que Jobersity sabe cuándo llaman, pero el usuario debe marcar las entrevistas. Aclarar cómo se detectan. | ✅ Hecho |  |
| 55 | Media | «Prioridad: tus mejores ofertas primero» en Pro no se explica: ¿prioridad en la cola de envío? Detallarlo. | ✅ Hecho |  |
| 56 | Media | «Simulacros de entrevista con voz» aparece en B2B y en la política de privacidad, pero no en los planes de consumidor. Mostrarlo si existe. | ✅ Hecho |  |
| 57 | Media | «Asistente IA: entrevista, CV, LinkedIn y sueldo» no detalla los entregables; listar los 5 (prep entrevista, CV, mensaje recruiter, email de seguimiento, guion de sueldo). | ✅ Hecho |  |
| 58 | Media | Revisar todos los textos con un glosario de marca (agente, candidatura, aplicación, oferta) para evitar sinónimos que confunden. | 🟡 Parcial |  |
| 59 | Media | Se usa «aplicar» (anglicismo) y «candidatura» indistintamente; en España «postular/inscribirse» o «enviar candidatura» suena más natural. | ✅ Hecho |  |
| 60 | Baja | «Suéltalo aquí» en la zona de arrastre es poco claro; usar «Suelta tu CV aquí». | ✅ Hecho |  |
| 61 | Media | La garantía exige «que subas tu CV», pero se puede empezar con LinkedIn pegado: aclarar si cuenta. | 🟡 Parcial |  |
| 62 | Media | Los Términos dicen «Si tu CV contiene datos falsos, podemos dejar de prestarte el servicio»; sin embargo la IA reescribe el CV: aclarar responsabilidad de lo enviado. | ✅ Hecho |  |
| 63 | Baja | Usar cifras redondas coherentes: «miles de ofertas» vs «thousands of company career pages» vs «10 webs». | ✅ Hecho |  |
| 64 | Media | «Descartando ofertas con 500 candidatos…» en la animación de carga sugiere un dato que no se muestra luego. Mostrar ese filtro en la ficha o retirarlo. | ✅ Hecho |  |
| 65 | Media | «Mirando salarios y empresas que contratan ya…» es animación decorativa; si no se calcula, cambiar por pasos reales para no parecer falso. | ✅ Hecho |  |

## Onboarding: subida de CV y LinkedIn

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 66 | Alta | Nota de CV acepta .txt pero el mensaje de error dice «PDF o Word». Alinear formatos aceptados y mensajes. | ✅ Hecho |  |
| 67 | Alta | Los PDF escaneados fallan («que no sea una imagen escaneada»). Añadir OCR en lugar de rechazar. | 🛠️ Necesita servidor |  |
| 68 | Alta | Permitir importar desde LinkedIn con OAuth o con el PDF «Guardar como PDF» guiado paso a paso con capturas. | 🟡 Parcial |  |
| 69 | Alta | Mostrar una vista previa de los datos extraídos del CV (nombre, puestos, años) y permitir corregirlos antes de seguir. | 🟡 Parcial |  |
| 70 | Alta | Si la lectura falla, el mensaje «No hemos podido leer tu CV. Dinos el puesto y seguimos» deja al usuario sin CV válido para la garantía: ofrecer reintento o subir otro formato. | ✅ Hecho |  |
| 71 | Media | Aceptar también imágenes (foto del CV con el móvil) y Google Docs. | 🛠️ Necesita servidor |  |
| 72 | Media | Permitir subir desde Google Drive/Dropbox en móvil. | ✅ Hecho |  |
| 73 | Media | Mostrar una barra de progreso real de subida para archivos grandes en redes lentas. | ⏭️ No aplicado | fetch no da progreso de subida y los CV pesan <4,5 MB. |
| 74 | Media | Detectar el idioma del CV y preguntar en qué idiomas quiere candidaturas. | 🛠️ Necesita servidor |  |
| 75 | Media | «Demasiados intentos. Prueba en un rato» no dice cuánto esperar; indicar el tiempo. | 🛠️ Necesita servidor |  |
| 76 | Media | Recordar el progreso del formulario si el usuario cierra la pestaña y volver al paso exacto. | ✅ Hecho |  |
| 77 | Media | Permitir varios CVs (ej. uno por tipo de puesto) y elegir cuál usar por búsqueda. | 🛠️ Necesita servidor |  |
| 78 | Media | Ofrecer «No tengo CV»: crear uno guiado con IA en 5 preguntas. | 🛠️ Necesita servidor |  |
| 79 | Media | Validar que el texto pegado de LinkedIn tiene contenido suficiente y avisar si solo se pegó la cabecera. | ✅ Hecho |  |
| 80 | Baja | Añadir ejemplo visual de qué seleccionar en LinkedIn (GIF corto). | ⏭️ No aplicado | Sustituido por instrucciones escritas paso a paso. |
| 81 | Media | Indicar explícitamente qué datos sensibles (DNI, foto, fecha de nacimiento) conviene quitar del CV. | ✅ Hecho |  |
| 82 | Media | Detectar automáticamente si el CV tiene foto y advertir de su uso según país. | 🛠️ Necesita servidor |  |
| 83 | Baja | Permitir arrastrar el archivo a cualquier parte de la página, no solo a la caja. | ⏭️ No aplicado | Poca ganancia; la zona de subida ya es grande. |
| 84 | Media | Evitar que el teclado móvil tape el campo de pegar texto (scroll al foco). | ⏭️ No aplicado | El navegador ya desplaza el campo con el teclado. |
| 85 | Media | Mostrar un ejemplo de CV bien puntuado para generar expectativa. | 📋 Necesita datos o decisión tuya |  |
| 86 | Media | Si el usuario sube un CV en un idioma y busca en otro, ofrecer traducción automática revisable. | 🛠️ Necesita servidor |  |
| 87 | Baja | Mostrar el nombre del archivo subido con opción de cambiarlo antes de procesar. | ✅ Hecho |  |
| 88 | Media | Reducir los pasos de onboarding: hoy son subida → email → WhatsApp → dónde → puesto → sueldo → nivel/idiomas → activar. Agrupar en 3 pantallas. | ✅ Hecho |  |
| 89 | Alta | Mostrar un indicador de pasos («Paso 2 de 4») durante todo el alta. | ✅ Hecho |  |
| 90 | Media | Permitir volver atrás en cada paso sin perder lo introducido. | ✅ Hecho |  |
| 91 | Media | La animación de carga muestra pasos fijos aunque el proceso falle; enlazar estados reales del backend. | ✅ Hecho |  |
| 92 | Media | Ofrecer «Sigue por email» si el procesamiento tarda más de 60 s, para no perder al usuario. | ✅ Hecho |  |
| 93 | Baja | Añadir microcopy tranquilizador junto a la subida: «Tu CV no se publica en ningún sitio». | ✅ Hecho |  |
| 94 | Media | Guardar el CV original y permitir descargarlo después desde el panel. | 🛠️ Necesita servidor |  |
| 95 | Media | Detectar CVs duplicados (mismo email) y redirigir al panel existente en lugar de crear otro. | 🛠️ Necesita servidor |  |

## Onboarding: preferencias de búsqueda

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 96 | Alta | «Escribe ciudades separadas por comas» es propenso a errores; usar autocompletado con chips (ya existe un buscador de lugares, usarlo aquí). | ✅ Hecho |  |
| 97 | Alta | Permitir radio de distancia por ciudad (ej. Madrid + 30 km). | 🛠️ Necesita servidor |  |
| 98 | Alta | El sueldo mínimo se pide «al año, bruto» sin moneda visible; mostrar moneda según país y permitir sueldo mensual/por hora. | ✅ Hecho |  |
| 99 | Media | Sugerir un rango de sueldo según puesto y ciudad con datos de las ofertas. | 🛠️ Necesita servidor |  |
| 100 | Alta | Explicar qué pasa con las ofertas que no publican sueldo (hoy se aplica igual): dejar elegir incluirlas o no. | 🟡 Parcial |  |
| 101 | Media | Añadir tipo de contrato (indefinido, temporal, freelance, prácticas). | 🛠️ Necesita servidor |  |
| 102 | Media | Añadir jornada (completa, parcial) y turnos. | 🛠️ Necesita servidor |  |
| 103 | Media | Añadir modalidad híbrida además de remoto/presencial. | 🛠️ Necesita servidor |  |
| 104 | Media | Permitir excluir empresas (ej. la actual o competidores). | 🛠️ Necesita servidor |  |
| 105 | Media | Permitir excluir sectores o palabras clave («comercial a puerta fría», «MLM»). | 🛠️ Necesita servidor |  |
| 106 | Media | Permitir varios puestos objetivo con prioridad. | 🛠️ Necesita servidor |  |
| 107 | Media | Preguntar disponibilidad de incorporación. | 🛠️ Necesita servidor |  |
| 108 | Media | Preguntar si necesita patrocinio de visado / permiso de trabajo (sin guardar estatus migratorio en detalle). | 🛠️ Necesita servidor |  |
| 109 | Media | «Nivel e idiomas» agrupa dos cosas distintas en una pantalla; separar o etiquetar mejor. | 🟡 Parcial |  |
| 110 | Baja | Mostrar el número estimado de ofertas que cumplen los filtros mientras se ajustan. | 🛠️ Necesita servidor |  |
| 111 | Media | Avisar si los filtros son tan estrictos que habrá pocas ofertas. | 🛠️ Necesita servidor |  |
| 112 | Media | «No quiero esperar, lo elijo yo» es ambiguo; renombrar a «Elegir mi puesto manualmente». | ✅ Hecho |  |
| 113 | Media | Los puestos sugeridos por IA aparecen como botones sin explicar por qué; añadir «según tus 5 años en…». | ✅ Hecho |  |
| 114 | Baja | Permitir indicar zona horaria preferida para remoto. | 🛠️ Necesita servidor |  |
| 115 | Media | Preguntar por el nivel de seniority con ejemplos (junior 0-2 años, etc.). | 🛠️ Necesita servidor |  |
| 116 | Media | Añadir preferencias de tamaño de empresa (startup, pyme, multinacional). | 🛠️ Necesita servidor |  |
| 117 | Baja | Añadir preferencia de idioma de trabajo distinta al idioma de la interfaz. | 🛠️ Necesita servidor |  |
| 118 | Media | Permitir pausar la búsqueda por vacaciones con fecha de reactivación. | 🛠️ Necesita servidor |  |
| 119 | Baja | Permitir indicar el sueldo actual de forma opcional y privada para el guion de negociación. | 🛠️ Necesita servidor |  |
| 120 | Media | «Remoto o en» sin completar aparece como texto en el panel cuando faltan ciudades; ocultar si está vacío. | ✅ Hecho |  |

## Email, WhatsApp y verificación

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 121 | Alta | Se pide el email después de procesar el CV; probar a pedirlo antes para no perder leads que abandonan durante la espera. | ✅ Hecho |  |
| 122 | Alta | Verificar el email con un código de 6 dígitos o enlace mágico antes de aplicar en nombre del usuario. | 🛠️ Necesita servidor |  |
| 123 | Media | «¿Querías decir…?» para corregir dominios es buena práctica: extenderlo a dominios corporativos y .es/.mx. | ✅ Hecho |  |
| 124 | Media | El selector de prefijo telefónico no tiene aria-label ni búsqueda por nombre en inglés/español mezclados; mejorar accesibilidad. | ✅ Hecho |  |
| 125 | Media | Validar el número de WhatsApp (formato E.164) y enviar un mensaje de confirmación. | 🟡 Parcial |  |
| 126 | Media | Explicar con qué número escribirá Jobersity por WhatsApp para que lo guarden. | 📋 Necesita datos o decisión tuya |  |
| 127 | Media | «¿Y si el email te llega a spam?» es buena idea; añadir instrucciones para marcar como seguro en Gmail/Outlook. | ⏭️ No aplicado | Encaja mejor en el email de bienvenida (servidor). |
| 128 | Media | Configurar SPF, DKIM, DMARC y BIMI para entregabilidad de los avisos. | 🔑 Falta tu cuenta/ID |  |
| 129 | Baja | Ofrecer Telegram además de WhatsApp. | ⏭️ No aplicado | Mantener dos canales (email y WhatsApp) es suficiente. |
| 130 | Media | Permitir cambiar email y teléfono desde el panel. | 🛠️ Necesita servidor |  |
| 131 | Media | Enviar email de bienvenida inmediato con el enlace al panel y qué esperar en las próximas 24 h. | 🛠️ Necesita servidor |  |
| 132 | Media | Detectar emails temporales/desechables y pedir uno real. | ✅ Hecho |  |
| 133 | Baja | Prellenar el email desde el CV si aparece y pedir confirmación. | 🛠️ Necesita servidor |  |
| 134 | Media | Permitir elegir frecuencia de avisos (inmediato, diario, semanal). | 🛠️ Necesita servidor |  |
| 135 | Baja | Mostrar el email parcialmente enmascarado en el panel (ya existe la función) también en el paso de confirmación. | ⏭️ No aplicado | Poco impacto. |

## Cuenta, acceso y seguridad

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 136 | Crítica | Sustituir el acceso por enlace secreto por cuentas con login (email + código, Google, Apple). | 🟡 Parcial |  |
| 137 | Alta | El enlace del panel aparece en la URL: si se comparte por error, otra persona ve candidaturas y CV. Rotar tokens y caducar sesiones. | 🛠️ Necesita servidor |  |
| 138 | Alta | Añadir «Iniciar sesión» visible en la cabecera de todas las páginas. | ✅ Hecho |  |
| 139 | Alta | Añadir «He perdido mi enlace»: reenviar acceso al email registrado. | 🟡 Parcial |  |
| 140 | Media | Mostrar dispositivos/sesiones activas y permitir cerrarlas. | 🛠️ Necesita servidor |  |
| 141 | Media | Borrar cuenta pide escribir el email: bien. Añadir exportación de datos (portabilidad) antes de borrar. | ✅ Hecho |  |
| 142 | Media | Añadir 2FA opcional para cuentas Pro. | 🛠️ Necesita servidor |  |
| 143 | Media | Proteger las páginas de panel y CV con noindex y cabecera X-Robots-Tag. | ✅ Hecho |  |
| 144 | Media | Añadir cabeceras de seguridad (CSP, HSTS, X-Frame-Options, Referrer-Policy). | 🟡 Parcial |  |
| 145 | Media | Limitar tasa de peticiones a endpoints de subida e IA por IP y por cuenta. | 🛠️ Necesita servidor |  |
| 146 | Media | La clave pública de la base de datos va en el cliente (normal en Supabase): revisar políticas RLS para que nadie pueda listar leads o CVs. | 🛠️ Necesita servidor |  |
| 147 | Media | Registrar auditoría de cada candidatura enviada (a quién, cuándo, qué archivo) visible para el usuario. | 🛠️ Necesita servidor |  |
| 148 | Media | Cifrar CVs en reposo y firmar URLs de descarga con caducidad corta. | 🛠️ Necesita servidor |  |
| 149 | Baja | Añadir página de estado del servicio. | ⏭️ No aplicado | Poco impacto para el tamaño actual. |
| 150 | Media | Pantalla de ajustes unificada (perfil, notificaciones, plan, privacidad) en vez de opciones dispersas. | ⏭️ No aplicado | Las opciones ya están en un solo panel. |
| 151 | Media | «No encontramos este panel» no ofrece recuperar acceso; añadir formulario de reenvío por email. | ✅ Hecho |  |
| 152 | Baja | Permitir cambiar el idioma de la interfaz desde el panel. | ⏭️ No aplicado | El panel sigue el idioma de la cuenta. |
| 153 | Media | Notificar por email cada vez que se accede al panel desde un dispositivo nuevo. | 🛠️ Necesita servidor |  |
| 154 | Baja | Añadir modo «solo lectura» para compartir el progreso con un mentor sin dar control. | ⏭️ No aplicado | Poco uso esperado. |
| 155 | Media | Bloquear el panel en iframes de terceros (clickjacking). | ✅ Hecho |  |

## Panel: ofertas y matching

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 156 | Alta | El panel dice «Las primeras suelen aparecer en menos de una hora»; mostrar un estado de progreso real y una ETA en lugar de una pantalla vacía. | 🟡 Parcial |  |
| 157 | Alta | Explicar el porcentaje de encaje de cada oferta con 3 razones («5 años en SEO», «Madrid», «inglés C1») y lo que falta. | 🟡 Parcial |  |
| 158 | Alta | Las acciones «Me interesa / No me interesa» no piden motivo; añadir motivos rápidos (sueldo, ubicación, empresa, seniority) para reentrenar el matching. | 🟡 Parcial |  |
| 159 | Alta | Mostrar el sueldo normalizado (anual bruto) y marcar ofertas sin sueldo. | 🛠️ Necesita servidor |  |
| 160 | Media | Ya existe vista lista y tablero; recordar la preferencia del usuario y hacer el tablero tipo kanban arrastrable. | 🟡 Parcial |  |
| 161 | Media | Añadir filtros por fecha de publicación, sueldo, modalidad, empresa y encaje. | 🟡 Parcial |  |
| 162 | Media | Añadir búsqueda por texto dentro de las ofertas del panel. | ✅ Hecho |  |
| 163 | Media | «Ya la apliqué yo» es útil; permitir añadir ofertas externas (pegando URL) para tener todo en un mismo seguimiento. | 🛠️ Necesita servidor |  |
| 164 | Media | Marcar ofertas duplicadas (la misma vacante en varios portales) y agruparlas. | 🛠️ Necesita servidor |  |
| 165 | Media | Mostrar el logo de la empresa y un enlace a su web y Glassdoor. | 🛠️ Necesita servidor |  |
| 166 | Media | Mostrar antigüedad de la oferta con alerta si tiene más de 30 días. | ✅ Hecho |  |
| 167 | Media | «1 oferta nueva desde tu última visita» es buen patrón; resaltar visualmente las nuevas y permitir «marcar todo como visto». | 🟡 Parcial |  |
| 168 | Media | Añadir ordenación por sueldo además de encaje y fecha. | ✅ Hecho |  |
| 169 | Media | Mostrar el número total de ofertas analizadas frente a las seleccionadas para dar sensación de filtrado. | 🛠️ Necesita servidor |  |
| 170 | Media | Permitir guardar ofertas en listas (favoritas, para más tarde). | 🟡 Parcial |  |
| 171 | Media | Permitir ocultar una empresa entera desde una oferta. | 🛠️ Necesita servidor |  |
| 172 | Baja | Mostrar el mapa de ubicación y tiempo de desplazamiento desde la casa del usuario. | ⏭️ No aplicado | Requiere la dirección de casa; no la pedimos. |
| 173 | Media | Indicar si la oferta es de empresa directa o de agencia de selección. | 🛠️ Necesita servidor |  |
| 174 | Media | Detectar y marcar ofertas sospechosas o fraudulentas. | 🛠️ Necesita servidor |  |
| 175 | Media | Mostrar las palabras clave del puesto que faltan en el CV del usuario. | 🛠️ Necesita servidor |  |
| 176 | Media | Paginación con «Ver X más» acumula muchas tarjetas; añadir scroll virtual en listas largas. | ⏭️ No aplicado | Máximo 30 por tanda; no hace falta. |
| 177 | Baja | Permitir compartir una oferta con un amigo (enlace con referido). | ⏭️ No aplicado | Poco impacto. |
| 178 | Media | Explicar por qué una oferta encaja pero no se aplicó (por debajo del 75 %, sin email…). | ✅ Hecho |  |
| 179 | Media | Permitir al usuario subir o bajar el umbral de encaje (60-90 %). | 🛠️ Necesita servidor |  |
| 180 | Media | Mostrar el «estado del agente» (activo, pausado, límite gratis alcanzado) siempre visible arriba. | ✅ Hecho |  |
| 181 | Media | «Tu perfil según nuestra IA» debe permitir editar lo que la IA dedujo (puestos, habilidades, seniority). | 🛠️ Necesita servidor |  |
| 182 | Media | Mostrar tendencias del mercado para su perfil (ofertas por semana, sueldo medio). | 🛠️ Necesita servidor |  |
| 183 | Baja | Añadir atajos de teclado (J/K para navegar, L para me interesa) para usuarios intensivos. | ⏭️ No aplicado | Poco uso esperado. |
| 184 | Media | Mostrar skeletons de carga en lugar de saltos de contenido al refrescar cada 20 s. | ✅ Hecho |  |
| 185 | Media | Evitar que el refresco automático mueva la tarjeta que el usuario está leyendo. | ⏭️ No aplicado | El refresco no reordena mientras lees (solo cada 20-60 s y conserva el orden). |

## Panel: candidaturas y seguimiento

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 186 | Alta | Los estados (Enviada, Entrevista, Oferta) son pocos; añadir «Vista por la empresa», «Rechazada», «Sin respuesta en 14 días». | 🛠️ Necesita servidor |  |
| 187 | Alta | Mostrar una línea temporal por candidatura: preparada → enviada → abierta → respuesta. | 🛠️ Necesita servidor |  |
| 188 | Alta | Detectar respuestas de empresas (reenvío de email o buzón dedicado) y actualizar el estado automáticamente. | 🛠️ Necesita servidor |  |
| 189 | Alta | Permitir ver el CV a medida y la carta enviados en cada candidatura (hoy solo «Ver la carta»). | 🛠️ Necesita servidor |  |
| 190 | Media | Permitir editar la carta antes del envío cuando está «en cola». | 🛠️ Necesita servidor |  |
| 191 | Media | Permitir cancelar una candidatura en cola. | 🛠️ Necesita servidor |  |
| 192 | Media | «Añadir a mi calendario» genera un .ics: añadir también enlace directo a Google Calendar y Outlook. | ✅ Hecho |  |
| 193 | Media | Recordatorio automático de seguimiento a los 7 días con email sugerido. | 🛠️ Necesita servidor |  |
| 194 | Media | Registrar notas privadas por candidatura (persona de contacto, sueldo hablado). | ✅ Hecho |  |
| 195 | Media | Métricas personales: tasa de respuesta, entrevistas por 10 candidaturas, mejor tipo de oferta. | 🟡 Parcial |  |
| 196 | Media | Mostrar a qué email se envió (dominio) para transparencia. | 🛠️ Necesita servidor |  |
| 197 | Media | Permitir exportar todas las candidaturas a CSV. | ✅ Hecho |  |
| 198 | Media | Notificar cuando se agota el cupo gratis de 10 candidaturas, con upgrade contextual. | ✅ Hecho |  |
| 199 | Media | «Garantía cumplida este mes ✓» es buen refuerzo; mostrar progreso de la garantía durante el mes (días restantes, candidaturas enviadas). | 🟡 Parcial |  |
| 200 | Media | Pedir feedback tras cada entrevista (¿cómo fue?) para mejorar el matching. | 🛠️ Necesita servidor |  |
| 201 | Baja | Celebrar hitos (primera entrevista, primera oferta) con un mensaje y opción de compartir. | ⏭️ No aplicado | Poco impacto. |
| 202 | Media | Permitir marcar «Me contrataron» y cerrar la búsqueda con pausa automática. | ✅ Hecho |  |
| 203 | Media | Mostrar la posición en la cola de envío y hora estimada. | 🛠️ Necesita servidor |  |
| 204 | Baja | Permitir adjuntar documentos extra por candidatura (portfolio, certificados). | 🛠️ Necesita servidor |  |
| 205 | Media | Añadir vista resumen semanal «Esta semana tu agente…». | 🛠️ Necesita servidor |  |
| 206 | Media | Permitir reintentar una candidatura fallida (rebote de email). | 🛠️ Necesita servidor |  |
| 207 | Media | Informar de rebotes de email del reclutador en lugar de contarlas como enviadas. | 🛠️ Necesita servidor |  |
| 208 | Baja | Permitir filtrar candidaturas por estado y fecha. | ✅ Hecho |  |
| 209 | Media | Mostrar el contacto del reclutador cuando responde, para continuar la conversación directamente. | 🛠️ Necesita servidor |  |
| 210 | Media | Evitar aplicar dos veces a la misma empresa en un periodo corto y avisar. | 🛠️ Necesita servidor |  |

## Asistente IA y entrevistas

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 211 | Alta | Hacer visible el simulacro de entrevista por voz en el panel de consumidor si ya existe para B2B. | ✅ Hecho |  |
| 212 | Alta | Generar preguntas de entrevista específicas de la empresa y del puesto con respuestas modelo basadas en el CV. | ✅ Hecho |  |
| 213 | Media | Dar feedback puntuado de las respuestas del simulacro (claridad, STAR, duración). | ✅ Hecho |  |
| 214 | Media | Preparar un resumen de la empresa (qué hace, noticias recientes, cultura). | 🛠️ Necesita servidor |  |
| 215 | Media | Guion de negociación salarial con rango de mercado y frases concretas. | ✅ Hecho |  |
| 216 | Media | Plantillas de email de agradecimiento post-entrevista. | ✅ Hecho |  |
| 217 | Media | Mensaje de LinkedIn al recruiter con versión corta (300 caracteres) y larga. | ✅ Hecho |  |
| 218 | Media | Permitir copiar con un clic cada texto generado. | ✅ Hecho |  |
| 219 | Media | Guardar historial de todo lo generado por oferta. | 🛠️ Necesita servidor |  |
| 220 | Media | Contador de usos visible (12/día gratis, 80/día Pro) en el asistente. | ✅ Hecho |  |
| 221 | Media | Permitir regenerar con tono distinto (formal, cercano, breve). | 🛠️ Necesita servidor |  |
| 222 | Media | Permitir chatear libremente con el asistente sobre la oferta. | 🛠️ Necesita servidor |  |
| 223 | Baja | Modo «práctica rápida» de 5 minutos con una pregunta al día. | ⏭️ No aplicado | El simulacro ya cubre la práctica. |
| 224 | Media | Preparación de preguntas para hacer al entrevistador. | ✅ Hecho |  |
| 225 | Media | Checklist del día de la entrevista (enlace, hora, documentos, ropa). | ✅ Hecho |  |
| 226 | Baja | Simulación de entrevista en inglés para quienes buscan fuera. | 🛠️ Necesita servidor |  |
| 227 | Media | Detectar huecos laborales en el CV y preparar cómo explicarlos. | 🛠️ Necesita servidor |  |
| 228 | Media | Preparar respuesta a «¿por qué quieres dejar tu trabajo?». | 🛠️ Necesita servidor |  |
| 229 | Media | Análisis del ajuste cultural según la descripción de la oferta. | 🛠️ Necesita servidor |  |
| 230 | Baja | Permitir valorar cada respuesta de la IA (útil / no útil). | ✅ Hecho |  |
| 231 | Media | Avisar de que los textos son propuestas a revisar (como dicen los Términos) en la propia UI. | ✅ Hecho |  |
| 232 | Media | Ofrecer optimización del perfil de LinkedIn (titular, extracto) paso a paso. | ✅ Hecho |  |
| 233 | Baja | Generar un pitch personal de 30 segundos. | ⏭️ No aplicado | Poco impacto. |
| 234 | Media | Indicar en el móvil que el micrófono se procesa en el navegador (privacidad). | ✅ Hecho |  |
| 235 | Baja | Permitir descargar la preparación de entrevista en PDF. | ⏭️ No aplicado | Se puede copiar cada bloque. |

## CV a medida y cartas

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 236 | Alta | Mostrar el CV a medida antes de enviarlo (al menos en Pro) con diferencias resaltadas frente al original. | 🛠️ Necesita servidor |  |
| 237 | Alta | Plantillas de CV ATS-friendly y elección de diseño. | 🛠️ Necesita servidor |  |
| 238 | Media | La página de CV muestra «Descargar PDF»; añadir también .docx editable. | 🛠️ Necesita servidor |  |
| 239 | Media | Permitir fijar secciones que la IA no debe reescribir. | 🛠️ Necesita servidor |  |
| 240 | Media | Mostrar la puntuación ATS del CV a medida frente a la oferta. | 🛠️ Necesita servidor |  |
| 241 | Media | Mantener una «versión maestra» del CV editable en el panel. | 🛠️ Necesita servidor |  |
| 242 | Media | Permitir añadir foto opcional según país. | ⏭️ No aplicado | La foto resta en muchos países; no la promovemos. |
| 243 | Media | Carta con longitud ajustable y opción de no enviar carta. | 🛠️ Necesita servidor |  |
| 244 | Media | Validar que la carta no contenga datos inventados con un chequeo automático frente al CV. | 🛠️ Necesita servidor |  |
| 245 | Media | Evitar frases genéricas de IA detectables («Me apasiona…») con una lista de estilo. | 🛠️ Necesita servidor |  |
| 246 | Baja | Permitir firmar la carta con firma escaneada. | ⏭️ No aplicado | Poco impacto. |
| 247 | Media | Nombre de archivo profesional (Nombre_Apellido_CV_Empresa.pdf). | ✅ Hecho |  |
| 248 | Media | «Este CV no existe o el enlace ha caducado» no ofrece salida; añadir enlace al panel. | ✅ Hecho |  |
| 249 | Media | Ofrecer CV en el idioma de la oferta automáticamente. | 🛠️ Necesita servidor |  |
| 250 | Media | Revisar ortografía y gramática del CV original con sugerencias. | 🛠️ Necesita servidor |  |
| 251 | Baja | Permitir añadir enlaces a portfolio/GitHub destacados. | 🛠️ Necesita servidor |  |
| 252 | Media | Mostrar el texto del email que acompaña al CV, no solo la carta. | 🛠️ Necesita servidor |  |
| 253 | Media | Permitir al usuario aprobar un «estilo» de carta una vez y reutilizarlo. | 🛠️ Necesita servidor |  |
| 254 | Baja | Añadir versión una página / dos páginas del CV. | 🛠️ Necesita servidor |  |
| 255 | Media | Etiquetar el CV con metadatos PDF correctos (autor, título) para ATS. | 🟡 Parcial |  |

## Calidad y transparencia del agente

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 256 | Alta | Publicar una página «Cómo aplicamos» con el proceso completo, ejemplos reales de email enviado y criterios de selección. | ✅ Hecho |  |
| 257 | Alta | Indicar en cada candidatura si la envió la IA o una persona del equipo. | 🛠️ Necesita servidor |  |
| 258 | Alta | Enviar desde un dominio de envío dedicado con nombre del candidato («María Pérez vía Jobersity») y Reply-To al candidato. | 🛠️ Necesita servidor |  |
| 259 | Alta | Asegurar que las respuestas del reclutador llegan directamente al email del usuario. | 🛠️ Necesita servidor |  |
| 260 | Media | Respetar las ofertas que piden aplicar solo por su portal: avisar al usuario y darle el enlace. | 🟡 Parcial |  |
| 261 | Media | Limitar el número de candidaturas por empresa y día para no quemar la marca del usuario. | 🛠️ Necesita servidor |  |
| 262 | Media | Mostrar la calidad del email del reclutador (verificado, genérico tipo info@). | 🛠️ Necesita servidor |  |
| 263 | Media | Permitir al usuario vetar ciertos destinatarios (ej. su empresa actual). | 🟡 Parcial |  |
| 264 | Media | Explicar cómo se obtienen los emails de reclutadores y la base legal frente a la empresa receptora. | 🛠️ Necesita servidor |  |
| 265 | Media | Incluir en cada email un aviso breve de que la candidatura es asistida por IA con consentimiento del candidato. | 🛠️ Necesita servidor |  |
| 266 | Media | Medir y mostrar la tasa media de respuesta de las candidaturas enviadas por Jobersity. | 📋 Necesita datos o decisión tuya |  |
| 267 | Media | Evitar aplicar a ofertas caducadas (verificar que la URL sigue activa antes de enviar). | 🛠️ Necesita servidor |  |
| 268 | Media | Revisión humana por muestreo de calidad de cartas y CVs con métrica interna. | 🛠️ Necesita servidor |  |
| 269 | Media | Permitir «modo manual»: la IA prepara y el usuario pulsa enviar. | 🛠️ Necesita servidor |  |
| 270 | Baja | Mostrar el horario de envío (ej. martes a jueves 9-11 h) y por qué. | ⏭️ No aplicado | Depende del equipo que envía (servidor). |
| 271 | Media | «Nuestro equipo las envía» puede implicar retrasos; mostrar SLA de envío. | 🛠️ Necesita servidor |  |
| 272 | Media | Notificar si una oferta se cerró antes del envío. | 🛠️ Necesita servidor |  |
| 273 | Media | Explicar qué ocurre cuando el usuario no tiene permiso de trabajo en el país de la oferta. | 🛠️ Necesita servidor |  |
| 274 | Baja | Ofrecer informe mensual en PDF del trabajo del agente. | 🛠️ Necesita servidor |  |
| 275 | Media | Mecanismo para que las empresas pidan dejar de recibir candidaturas (opt-out B2B). | ✅ Hecho |  |

## Precios, Pro y pagos

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 276 | Crítica | Sustituir el enlace Wise por pasarela con tarjeta, Apple Pay, Google Pay, Bizum y PayPal. | 🔑 Falta tu cuenta/ID |  |
| 277 | Alta | Activar el Pro al instante tras el pago (hoy «en cuanto se confirme»). | 🔑 Falta tu cuenta/ID |  |
| 278 | Alta | Mostrar el precio en la moneda local (MXN, COP, ARS…) para Latinoamérica. | 🔑 Falta tu cuenta/ID |  |
| 279 | Alta | Ofrecer precio regional (paridad de poder adquisitivo) para Latinoamérica: 65 €/mes es alto para muchos mercados. | 📋 Necesita datos o decisión tuya |  |
| 280 | Alta | Añadir plan trimestral con descuento alineado con la duración media de búsqueda. | 🔑 Falta tu cuenta/ID |  |
| 281 | Alta | Prueba gratuita de Pro de 7 días con tarjeta. | 🔑 Falta tu cuenta/ID |  |
| 282 | Media | La tabla de planes no tiene comparación línea a línea; hacer una tabla con checks. | ✅ Hecho |  |
| 283 | Media | Mostrar «más popular» y el coste por candidatura (ej. 65 € / ilimitado). | ⏭️ No aplicado | Confunde con «ilimitado». |
| 284 | Media | Mostrar IVA incluido o no según país y emitir factura. | 📋 Necesita datos o decisión tuya |  |
| 285 | Media | Permitir factura con NIF/CIF para autónomos. | 🟡 Parcial |  |
| 286 | Media | Gestión de suscripción en el panel: cambiar plan, cancelar, descargar facturas. | 🟡 Parcial |  |
| 287 | Media | Recordatorio antes de cada renovación. | 🔑 Falta tu cuenta/ID |  |
| 288 | Media | Plan intermedio (ej. 25 €/mes, 50 candidaturas) entre gratis y Pro. | 📋 Necesita datos o decisión tuya |  |
| 289 | Media | Descuento para estudiantes y desempleados con verificación. | 📋 Necesita datos o decisión tuya |  |
| 290 | Media | «Se ha abierto el pago seguro en otra pestaña» puede ser bloqueado por el bloqueador de ventanas; abrir en la misma pestaña o modal. | ✅ Hecho |  |
| 291 | Media | Mostrar sellos de pago seguro y logos de métodos de pago. | ⏭️ No aplicado | Los métodos los muestra la pasarela. |
| 292 | Media | Upgrade contextual: cuando el usuario alcanza 10 candidaturas, mostrar las ofertas pendientes que Pro enviaría. | ✅ Hecho |  |
| 293 | Media | Mostrar el valor recibido en el mes (candidaturas, cartas, horas ahorradas) en la página de renovación. | 🛠️ Necesita servidor |  |
| 294 | Baja | Tarjetas regalo («regala Pro a un amigo que busca trabajo»). | ⏭️ No aplicado | Poco impacto ahora. |
| 295 | Media | Pausar suscripción en lugar de cancelar. | 🔑 Falta tu cuenta/ID |  |
| 296 | Media | Encuesta de motivo al cancelar con oferta de retención. | 🛠️ Necesita servidor |  |
| 297 | Media | Precios en página propia /precios indexable. | ✅ Hecho |  |
| 298 | Media | Plan anual con dos meses gratis para quien prefiere pagar una vez. | 🔑 Falta tu cuenta/ID |  |
| 299 | Media | Test A/B de precio (49 € vs 65 €) con analítica de conversión. | 🔑 Falta tu cuenta/ID |  |
| 300 | Media | Mostrar el ahorro frente a un servicio de outplacement o coach de carrera. | ⏭️ No aplicado | No hay precio público comparable fiable. |

## Garantía

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 301 | Alta | La garantía depende de que el usuario marque entrevistas; añadir botón «Reclamar garantía» en el panel en lugar de escribir un email. | ✅ Hecho |  |
| 302 | Alta | Definir qué es «entrevista» con ejemplos (llamada de screening sí/no). | ✅ Hecho |  |
| 303 | Media | Mostrar el contador de garantía en tiempo real (días restantes, candidaturas, entrevistas). | 🟡 Parcial |  |
| 304 | Media | Reembolso automático si a fin de mes hay 0 entrevistas y se cumplen condiciones. | 🛠️ Necesita servidor |  |
| 305 | Media | Publicar el porcentaje de usuarios Pro que consiguen entrevista en el primer mes. | 📋 Necesita datos o decisión tuya |  |
| 306 | Media | «Sin preguntas» contradice las condiciones (CV subido, no pausar, marcar entrevistas); redactar con precisión. | ✅ Hecho |  |
| 307 | Media | Explicar el plazo de reembolso (ej. 5 días hábiles). | ✅ Hecho |  |
| 308 | Baja | Ofrecer extensión de un mes gratis como alternativa al reembolso. | ⏭️ No aplicado | La garantía es reembolso; simplicidad. |
| 309 | Media | Alinear la garantía con perfiles con pocas ofertas (ej. sectores nicho) y avisar antes de pagar. | 📋 Necesita datos o decisión tuya |  |
| 310 | Media | Incluir la garantía en el email de confirmación de pago. | 🛠️ Necesita servidor |  |

## Confianza y prueba social

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 311 | Alta | Añadir testimonios reales con nombre, foto y puesto conseguido. | 📋 Necesita datos o decisión tuya |  |
| 312 | Alta | Casos de éxito detallados (antes/después del CV, número de candidaturas, tiempo hasta entrevista). | 📋 Necesita datos o decisión tuya |  |
| 313 | Alta | Mostrar reseñas de Trustpilot o Google con widget verificado. | 🔑 Falta tu cuenta/ID |  |
| 314 | Media | Página «Sobre nosotros» con equipo y misión. | ✅ Hecho |  |
| 315 | Media | Mostrar estadísticas agregadas reales (usuarios, candidaturas, entrevistas). | 🟡 Parcial |  |
| 316 | Media | Añadir menciones en prensa si existen. | 📋 Necesita datos o decisión tuya |  |
| 317 | Media | Mostrar una dirección o entidad europea si la hay; la LLC de Wyoming puede generar desconfianza. | 📋 Necesita datos o decisión tuya |  |
| 318 | Media | Añadir un chat de soporte o email con tiempo de respuesta. | 🟡 Parcial |  |
| 319 | Media | Insignia «Datos alojados en la UE» si aplica. | 📋 Necesita datos o decisión tuya |  |
| 320 | Media | Explicar el uso de IA y qué proveedor (ya en privacidad) en un lenguaje claro en la home. | ✅ Hecho |  |
| 321 | Baja | Añadir firma de los fundadores en la FAQ. | ⏭️ No aplicado | No hay nombres de fundadores publicados. |
| 322 | Media | Mostrar ejemplo real de carta enviada (anonimizada). | 📋 Necesita datos o decisión tuya |  |
| 323 | Media | Mostrar ejemplo de panel de un usuario con datos ficticios marcados como demo. | ⏭️ No aplicado | Sin datos reales sería una demo inventada. |
| 324 | Baja | Añadir perfil de LinkedIn de la empresa en el pie. | 🔑 Falta tu cuenta/ID |  |
| 325 | Media | Responder a la objeción «¿Las empresas rechazan candidaturas automáticas?» en la FAQ. | ✅ Hecho |  |
| 326 | Media | Responder a «¿Mi empresa actual puede enterarse?» en la FAQ. | ✅ Hecho |  |
| 327 | Media | Responder a «¿Y si no me gusta lo que envía la IA?» en la FAQ. | ✅ Hecho |  |
| 328 | Media | Añadir garantía de privacidad: «Nunca aplicamos a tu empresa actual». | 🟡 Parcial |  |
| 329 | Baja | Mostrar el número de ofertas activas por país en la home. | 🟡 Parcial |  |
| 330 | Media | Incluir una política editorial de la IA (qué puede y qué no puede cambiar del CV). | ✅ Hecho |  |

## Páginas de empleo (/empleo, /jobs)

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 331 | Crítica | Renderizar en servidor el listado de ofertas para que Google vea el contenido de las ~170 páginas. | ✅ Hecho |  |
| 332 | Alta | Añadir datos estructurados JobPosting en /oferta/{id} (título, empresa, ubicación, sueldo, fecha, validThrough) para Google for Jobs. | ✅ Hecho |  |
| 333 | Alta | Las páginas de rol+ciudad muestran «ofertas publicadas en los últimos 60 días»: filtrar a las vigentes y marcar las antiguas. | ✅ Hecho |  |
| 334 | Alta | Añadir filtros en página (remoto, sueldo, jornada, fecha) con URLs indexables controladas. | ✅ Hecho |  |
| 335 | Media | Título SEO «X · N ofertas hoy \| Jobersity»: incluir año y ciudad al principio para CTR. | ✅ Hecho |  |
| 336 | Media | Texto introductorio único por página (rol + ciudad) con datos de sueldo y demanda. | ✅ Hecho |  |
| 337 | Media | «Sueldo habitual» se calcula si hay ≥3 ofertas con sueldo; mostrar el tamaño muestral y la fuente. | ✅ Hecho |  |
| 338 | Media | Ampliar la matriz de roles y ciudades según volumen de búsqueda (ej. Zaragoza, Bilbao, Lima, Santiago). | 🛠️ Necesita servidor |  |
| 339 | Media | Algunas combinaciones existen solo en español o solo en inglés (ej. /empleo/enfermero sin ciudades): completar la matriz de forma coherente. | ⏭️ No aplicado | Cambiaría la lista de páginas generada por datos. |
| 340 | Media | Slugs mixtos «marketing-en-london», «desarrollador-en-lisbon»: usar el nombre local en español (londres, lisboa). | ⏭️ No aplicado | Cambiar URLs ya publicadas exige redirecciones en el hosting. |
| 341 | Media | Breadcrumbs (Empleo › Marketing › Madrid) con datos estructurados. | ✅ Hecho |  |
| 342 | Media | Enlazado interno entre ciudades cercanas y roles relacionados (ya hay «Búsquedas relacionadas»: ampliarlo). | ✅ Hecho |  |
| 343 | Media | El estado vacío dice «No hay ofertas para esta búsqueda ahora mismo»: no indexar páginas vacías (noindex temporal). | ✅ Hecho |  |
| 344 | Media | CTA contextual en cada tarjeta de oferta («Que mi agente aplique a esta»). | 🟡 Parcial |  |
| 345 | Media | Mostrar el porcentaje de encaje estimado si el usuario ya subió su CV. | 🛠️ Necesita servidor |  |
| 346 | Media | Paginación indexable o carga incremental con enlaces rastreables. | ⏭️ No aplicado | Cada página muestra hasta 30 ofertas; no hay paginación que rastrear. |
| 347 | Baja | Añadir FAQ por rol («¿Cuánto cobra un comercial en Valencia?») con FAQPage schema. | ✅ Hecho |  |
| 348 | Media | «Jobs by Adzuna» como atribución: revisar los términos de uso de Adzuna sobre indexación y reutilización. | 📋 Necesita datos o decisión tuya |  |
| 349 | Media | Formulario de alerta por email en cada página para quien no quiere subir CV aún. | ✅ Hecho |  |
| 350 | Media | Página índice /empleos con buscador libre de rol y ciudad. | ✅ Hecho |  |
| 351 | Media | El enlace «¿Prefieres buscar en inglés?» cambia de catálogo, no de idioma de la misma página: aclarar. | ✅ Hecho |  |
| 352 | Baja | Mostrar fecha de última actualización visible en cada página. | ✅ Hecho |  |
| 353 | Media | Imágenes OG dinámicas por página (rol + ciudad + nº ofertas). | ✅ Hecho |  |
| 354 | Media | Medir posiciones en Search Console por plantilla de página. | 🔑 Falta tu cuenta/ID |  |
| 355 | Media | Evitar canibalización entre /empleo/ventas y /empleo/comercial: fusionar o diferenciar intención. | 📋 Necesita datos o decisión tuya |  |

## Ficha de oferta (/oferta)

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 356 | Alta | «This job is no longer available» muestra solo un enlace: listar ofertas similares y mantener la página con 410/noindex. | 🟡 Parcial |  |
| 357 | Alta | Cuando la empresa no publica detalles, se dice «Ábrela en su web»: completar con resumen IA de la empresa y requisitos típicos. | ✅ Hecho |  |
| 358 | Media | Mostrar sueldo, modalidad, jornada y fecha arriba en chips. | ✅ Hecho |  |
| 359 | Media | Botón fijo en móvil «Que mi agente aplique». | ✅ Hecho |  |
| 360 | Media | Mostrar encaje del usuario logueado y qué le falta. | 🛠️ Necesita servidor |  |
| 361 | Media | Compartir oferta por WhatsApp/LinkedIn con OG dinámica. | ✅ Hecho |  |
| 362 | Media | Guardar oferta sin registrarse (pide email). | 🛠️ Necesita servidor |  |
| 363 | Media | «View original posting» lleva al agregador; priorizar el enlace a la web de la empresa. | ⏭️ No aplicado | El enlace original es la URL que da la fuente. |
| 364 | Baja | Mostrar cuántas personas de Jobersity han aplicado (sin datos personales). | 🛠️ Necesita servidor |  |
| 365 | Media | Reportar oferta falsa o caducada. | ✅ Hecho |  |
| 366 | Media | Formato legible de la descripción (listas, negritas) en vez de texto plano. | ✅ Hecho |  |

## Nota de CV (lead magnet)

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 367 | Alta | La nota de CV es gratis y sin registro: buen imán; conectar el resultado con el alta del agente sin volver a subir el CV (ya lo intenta: hacerlo explícito). | ✅ Hecho |  |
| 368 | Media | Compartir «Mi CV ha sacado un X/100 😅» puede avergonzar con notas bajas; mostrar el botón solo con notas altas o permitir editar el texto. | ✅ Hecho |  |
| 369 | Media | Mostrar la nota por secciones (experiencia, logros cuantificados, formato, palabras clave). | 🛠️ Necesita servidor |  |
| 370 | Media | Aplicar las 5 mejoras con un clic y descargar el CV mejorado. | 🛠️ Necesita servidor |  |
| 371 | Media | Comparar con la media de perfiles similares. | 🛠️ Necesita servidor |  |
| 372 | Media | «Suele tardar entre 30 y 90 segundos» con contador: bien; añadir contenido útil durante la espera. | ✅ Hecho |  |
| 373 | Media | Enviar el informe por email para recuperarlo después. | 🛠️ Necesita servidor |  |
| 374 | Media | Página de resultados con URL propia para volver. | 🟡 Parcial |  |
| 375 | Baja | Recalcular la nota tras editar para mostrar la mejora. | ✅ Hecho |  |
| 376 | Media | Página en inglés /cv-score y en español /nota-cv con canonical a la home: corregir y enlazar entre sí con hreflang. | ✅ Hecho |  |
| 377 | Media | Campañas de Google Ads específicas para «revisar CV gratis» hacia esta página. | 🔑 Falta tu cuenta/ID |  |

## Empresas / outplacement B2B

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 378 | Alta | 99 €/persona/mes con mínimo 3 meses: mostrar un ejemplo de coste total (ej. 10 personas = 2.970 €) y comparar con outplacement tradicional. | ✅ Hecho |  |
| 379 | Alta | Caso de éxito B2B con métricas (tiempo medio hasta recolocación). | 📋 Necesita datos o decisión tuya |  |
| 380 | Media | «Te respondemos en 24 h»: añadir reserva directa de llamada (Calendly) tras el formulario. | 🔑 Falta tu cuenta/ID |  |
| 381 | Media | Descargable en PDF (one-pager) para RR. HH. y dirección. | ⏭️ No aplicado | La página se puede compartir tal cual. |
| 382 | Media | Explicar cumplimiento RGPD y confidencialidad del empleado frente a la empresa. | ✅ Hecho |  |
| 383 | Media | El enlace «Para empresas» está solo en el pie; añadirlo a la cabecera. | ✅ Hecho |  |
| 384 | Media | Demo del panel de seguimiento para la empresa. | 📋 Necesita datos o decisión tuya |  |
| 385 | Media | Mencionar compatibilidad con planes de recolocación obligatorios en ERE (España, >50 despidos). | ✅ Hecho |  |
| 386 | Media | Validar email corporativo (no gmail) en el formulario. | ✅ Hecho |  |
| 387 | Baja | Página para universidades y bootcamps (empleabilidad de alumnos). | ⏭️ No aplicado | Producto distinto; mejor tras validar B2B. |
| 388 | Media | Existe bootcamp.jobersity.com enlazado en el código pero no en la navegación: decidir si integrarlo o retirarlo. | 📋 Necesita datos o decisión tuya |  |

## SEO técnico

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 389 | Alta | Generar title y meta description únicos por ruta en el HTML servido, no solo vía JavaScript. | ✅ Hecho |  |
| 390 | Alta | El html lang="es" se sirve también en /en hasta que carga el JS: servir lang correcto por ruta. | ✅ Hecho |  |
| 391 | Media | Añadir sitemap índice dividido (páginas, ofertas, idiomas). | ⏭️ No aplicado | Un solo sitemap cabe de sobra (<50.000 URLs). |
| 392 | Media | robots.txt bloquea /admin y /panel/, pero el panel real usa otra ruta: revisar que paneles y CVs no sean indexables. | ✅ Hecho |  |
| 393 | Media | Implementar 404 reales (código HTTP 404) en lugar de 200 con «Página no encontrada». | ⏭️ No aplicado | Depende del hosting: la SPA siempre responde 200; la 404 lleva noindex. |
| 394 | Media | El JSON-LD Organization usa favicon.svg como logo: usar PNG cuadrado ≥112 px. | ✅ Hecho |  |
| 395 | Media | Añadir JSON-LD WebSite con SearchAction. | ✅ Hecho |  |
| 396 | Media | Blog con guías (CV, entrevistas, sueldos) para captar tráfico informacional. | 📋 Necesita datos o decisión tuya |  |
| 397 | Media | Configurar Search Console y Bing Webmaster con propiedades por idioma. | 🔑 Falta tu cuenta/ID |  |
| 398 | Media | Redirigir / según idioma del navegador con hreflang x-default correcto y sin redirección forzada a bots. | ✅ Hecho |  |
| 399 | Baja | URLs en minúsculas, sin barra final inconsistente. | ✅ Hecho |  |
| 400 | Media | Enlaces internos en el pie a las principales páginas de empleo. | ✅ Hecho |  |
| 401 | Media | Generar imágenes OG para cada página principal en su idioma (existe og-en.png; falta og-es). | ✅ Hecho |  |

## Analítica, medición y Google Ads

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 402 | Crítica | Instalar GA4 y Google Tag Manager con Consent Mode v2 (hoy no hay medición de terceros). | 🔑 Falta tu cuenta/ID |  |
| 403 | Alta | Definir eventos: cv_upload, cv_parsed, email_submit, agent_activated, panel_open, upgrade_click, payment_success. | ✅ Hecho |  |
| 404 | Alta | Conversiones de Google Ads: alta de agente (primaria) y pago Pro (valor 65 €). | 🔑 Falta tu cuenta/ID |  |
| 405 | Alta | Enhanced Conversions con email hasheado para mejorar la atribución. | ✅ Hecho |  |
| 406 | Alta | Conversiones offline: importar a Ads las entrevistas conseguidas y los pagos. | 🛠️ Necesita servidor |  |
| 407 | Alta | Capturar gclid/UTM en el alta y guardarlo con el lead. | ✅ Hecho |  |
| 408 | Media | Landing pages específicas por grupo de anuncios (rol + ciudad) usando las páginas /empleo. | ✅ Hecho |  |
| 409 | Media | Embudo en GA4: visita → subida → email → activación → pago, con abandono por paso. | 🔑 Falta tu cuenta/ID |  |
| 410 | Media | Grabaciones de sesión y mapas de calor (Clarity) con consentimiento. | 🔑 Falta tu cuenta/ID |  |
| 411 | Media | Dashboard semanal de KPIs: CAC, conversión a Pro, entrevistas por usuario, churn. | 🔑 Falta tu cuenta/ID |  |
| 412 | Media | Tests A/B con herramienta (GrowthBook/VWO) sobre hero, precios y orden del alta. | 🔑 Falta tu cuenta/ID |  |
| 413 | Media | Medir Core Web Vitals reales (RUM) por plantilla. | ⏭️ No aplicado | Sin herramienta RUM configurada; GA4 ya da Web Vitals básicos. |
| 414 | Media | Medir errores de cliente (Sentry) en subida de CV y pago. | 🔑 Falta tu cuenta/ID |  |
| 415 | Media | Etiquetar campañas de WhatsApp/referidos con UTM. | ✅ Hecho |  |
| 416 | Media | Remarketing a quienes subieron CV pero no activaron (con consentimiento). | 🔑 Falta tu cuenta/ID |  |
| 417 | Baja | Meta Pixel + Conversions API si se invierte en Instagram/Facebook. | 🔑 Falta tu cuenta/ID |  |

## Rendimiento

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 418 | Alta | El bundle principal pesa ~255 KB sin comprimir e incluye datos de RealHunt y ciudades: dividir por ruta y cargar bajo demanda. | 🟡 Parcial |  |
| 419 | Alta | La fuente Inter carga 6 pesos (400-900): reducir a 2-3 y autoalojar con font-display: swap. | ✅ Hecho |  |
| 420 | Media | Precargar el chunk de la ruta actual en el HTML. | ⏭️ No aplicado | El chunk principal ya se carga primero. |
| 421 | Media | Servir imágenes (RealHunt, logos) en WebP/AVIF con tamaños responsivos. | ✅ Hecho |  |
| 422 | Media | No hay loading="lazy" en imágenes: añadirlo bajo el pliegue. | ⏭️ No aplicado | Ya no hay imágenes bajo el pliegue tras quitar RealHunt. |
| 423 | Media | CDN con caché larga para /assets y compresión Brotli. | ✅ Hecho |  |
| 424 | Media | Reducir el CSS (~78 KB) eliminando utilidades no usadas. | ⏭️ No aplicado | Tailwind ya purga clases no usadas. |
| 425 | Media | Objetivo LCP < 2,5 s en móvil 4G para la home y páginas de empleo. | ⏭️ No aplicado | Objetivo de seguimiento, no cambio de código. |
| 426 | Media | Evitar CLS en el hero cuando carga la fuente y el panel de subida. | 🟡 Parcial |  |
| 427 | Media | Mover las llamadas de geocodificación (open-meteo, photon) a búsqueda con debounce y caché. | ⏭️ No aplicado | Ya tenía debounce. |
| 428 | Media | Service Worker para cachear la app shell (PWA) y acelerar visitas repetidas al panel. | ⏭️ No aplicado | Un service worker puede servir versiones antiguas tras publicar; riesgo mayor que la mejora. |
| 429 | Baja | Prefetch del panel al terminar el alta. | ⏭️ No aplicado | Poco impacto. |

## Accesibilidad

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 430 | Alta | Añadir aria-label a botones de icono (copiar enlace, cerrar, vista lista/tablero, idioma). | ✅ Hecho |  |
| 431 | Alta | Zona de subida accesible por teclado (Enter/Espacio) con foco visible. | ✅ Hecho |  |
| 432 | Alta | Anunciar con aria-live los cambios de estado (procesando CV, errores, oferta guardada). | ✅ Hecho |  |
| 433 | Media | Etiquetas <label> asociadas a cada campo, no solo placeholders. | ✅ Hecho |  |
| 434 | Media | Errores de formulario vinculados con aria-describedby. | 🟡 Parcial |  |
| 435 | Media | No hay soporte de prefers-reduced-motion: desactivar animaciones de carga para quien lo pida. | ✅ Hecho |  |
| 436 | Media | Verificar contraste de textos grises (#gray-400/500) sobre blanco (mínimo 4,5:1). | ✅ Hecho |  |
| 437 | Media | Orden de foco lógico en el selector de país y modales. | ⏭️ No aplicado | El selector ya tiene orden lógico. |
| 438 | Media | Atrapar el foco en modales y cerrar con Escape. | ⏭️ No aplicado | No hay modales bloqueantes salvo el banner, que no atrapa el foco a propósito. |
| 439 | Media | Emojis informativos (🎉, 🏆, 📨) con texto alternativo o aria-hidden + texto. | 🟡 Parcial |  |
| 440 | Media | Encabezados jerárquicos (un H1 por página). | ✅ Hecho |  |
| 441 | Media | Tamaño mínimo de objetivos táctiles de 44×44 px en chips y botones. | 🟡 Parcial |  |
| 442 | Baja | Declaración de accesibilidad publicada. | ✅ Hecho |  |
| 443 | Media | Auditoría con axe/Lighthouse en CI. | ⏭️ No aplicado | Necesita CI configurado. |

## Móvil y PWA

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 444 | Alta | Diseñar el alta mobile-first: la mayoría subirá el CV desde el móvil. | 🟡 Parcial |  |
| 445 | Alta | Permitir subir el CV desde la app de Archivos/Drive en iOS/Android con prueba en dispositivos reales. | ✅ Hecho |  |
| 446 | Media | Existe manifest PWA con start_url ?source=pwa: añadir pantalla de instalación y medir instalaciones. | ✅ Hecho |  |
| 447 | Media | Notificaciones push web para entrevistas y nuevas ofertas. | 🛠️ Necesita servidor |  |
| 448 | Media | Iconos marcados «any maskable» con el mismo archivo: crear icono maskable con zona segura. | ✅ Hecho |  |
| 449 | Media | Barra inferior de navegación en el panel móvil. | ⏭️ No aplicado | El panel es una sola columna en móvil. |
| 450 | Media | Gestos (deslizar para me interesa / no me interesa). | ⏭️ No aplicado | Poco impacto. |
| 451 | Media | Evitar campos con autoFocus que abren el teclado al cargar. | ⏭️ No aplicado | El autofocus está solo tras pulsar. |
| 452 | Media | Inputs con inputmode y autocomplete correctos (email, tel). | ✅ Hecho |  |
| 453 | Baja | Modo oscuro (no hay soporte dark). | ⏭️ No aplicado | Requiere rediseño completo de colores. |
| 454 | Media | Probar safe areas (viewport-fit=cover ya activo) en iPhone con notch. | ✅ Hecho |  |
| 455 | Baja | Apps nativas solo tras validar retención con la PWA. | ⏭️ No aplicado | Validar antes la PWA. |

## Internacionalización

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 456 | Alta | Detectar idioma y país y mostrar ofertas y precios de su mercado por defecto. | 🟡 Parcial |  |
| 457 | Media | Cadenas mezcladas: «Read profile», «Your details» o «Pro activo» aparecen sin traducir o en el idioma contrario. | ✅ Hecho |  |
| 458 | Media | Formato de números, fechas y monedas con Intl según locale (es-ES, es-MX, es-AR). | 🟡 Parcial |  |
| 459 | Media | Variantes de español (España/Latam): «ordenador/computadora», «currículum/hoja de vida». | ⏭️ No aplicado | El texto ya es neutro en la mayoría de pantallas. |
| 460 | Media | Selector de idioma visible en la cabecera. | ✅ Hecho |  |
| 461 | Media | Ampliar a portugués (Brasil/Portugal) por volumen de ofertas en Lisboa. | 📋 Necesita datos o decisión tuya |  |
| 462 | Media | Sueldos en unidades locales (Latam suele usar mensual). | 🛠️ Necesita servidor |  |
| 463 | Baja | Revisar traducciones con nativos, no solo IA. | 📋 Necesita datos o decisión tuya |  |
| 464 | Media | Recordar el idioma elegido entre visitas (localStorage ya se usa: añadir cookie para SSR). | ✅ Hecho |  |
| 465 | Media | Prefijo telefónico por defecto según país detectado. | ✅ Hecho |  |

## Notificaciones y emails

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 466 | Alta | Email inmediato al detectar una entrevista con preparación incluida. | 🛠️ Necesita servidor |  |
| 467 | Alta | Resumen diario o semanal con lo que hizo el agente. | 🛠️ Necesita servidor |  |
| 468 | Media | Plantillas de email con diseño responsive y modo oscuro. | 🛠️ Necesita servidor |  |
| 469 | Media | Centro de preferencias de notificación con baja por tipo. | 🛠️ Necesita servidor |  |
| 470 | Media | Ya existe baja de emails (unsub) en el panel; añadir List-Unsubscribe en cabecera. | 🛠️ Necesita servidor |  |
| 471 | Media | Avisos de límite gratis alcanzado y de garantía en riesgo. | 🛠️ Necesita servidor |  |
| 472 | Media | WhatsApp solo para eventos de alto valor (entrevista), como se promete. | 🛠️ Necesita servidor |  |
| 473 | Media | Notificación cuando el CV a medida está listo para revisar. | 🛠️ Necesita servidor |  |
| 474 | Baja | Email de aniversario o de «¿encontraste trabajo?» para cerrar ciclo. | 🛠️ Necesita servidor |  |
| 475 | Media | Plantillas en el idioma del usuario siempre. | 🛠️ Necesita servidor |  |

## Referidos y crecimiento

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 476 | Alta | «Invita a 3 amigos y te regalamos 1 mes de Pro»: mostrarlo también tras el alta y en emails, no solo en el panel. | ✅ Hecho |  |
| 477 | Media | Recompensa para el amigo invitado (ej. 20 candidaturas extra). | 📋 Necesita datos o decisión tuya |  |
| 478 | Media | El mensaje de WhatsApp está fijo; permitir personalizarlo. | ⏭️ No aplicado | Poco impacto. |
| 479 | Media | Compartir en LinkedIn tras conseguir trabajo («Encontré trabajo con Jobersity»). | ⏭️ No aplicado | Poco impacto. |
| 480 | Media | Programa de afiliados para orientadores, bootcamps y universidades. | 📋 Necesita datos o decisión tuya |  |
| 481 | Media | Integración con comunidades (Slack/Discord de empleo). | 📋 Necesita datos o decisión tuya |  |
| 482 | Baja | Ranking o niveles de referidos. | ⏭️ No aplicado | Poco impacto. |

## Privacidad, legal y RGPD

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 483 | Alta | Registro de consentimiento con fecha, versión del texto y IP para el envío de candidaturas. | 🛠️ Necesita servidor |  |
| 484 | Alta | Evaluación de impacto (EIPD) por tratamiento a gran escala de CVs con IA. | 📋 Necesita datos o decisión tuya |  |
| 485 | Alta | La política menciona «Supabase/Lovable», Anthropic y Resend: indicar país de tratamiento y garantías de cada uno. | ✅ Hecho |  |
| 486 | Media | Plazo concreto de conservación tras inactividad (ej. 12 meses) y borrado automático. | 🟡 Parcial |  |
| 487 | Media | Aviso legal (LSSI) con datos completos del titular para España. | 🟡 Parcial |  |
| 488 | Media | Condiciones de consumo europeas: derecho de desistimiento de 14 días en suscripciones. | ✅ Hecho |  |
| 489 | Media | Política de cookies separada y detallada. | ✅ Hecho |  |
| 490 | Media | Exportación de datos en JSON/PDF desde el panel. | ✅ Hecho |  |
| 491 | Media | Informar al reclutador receptor sobre el origen de los datos (art. 14 RGPD) en el email. | 🛠️ Necesita servidor |  |
| 492 | Media | Verificación de edad mínima (16+) en el alta. | 🟡 Parcial |  |

## Retención, soporte y ayuda

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 493 | Alta | Centro de ayuda con búsqueda y artículos cortos. | ✅ Hecho |  |
| 494 | Media | Chat de soporte en el panel con respuesta humana en horario laboral. | 🔑 Falta tu cuenta/ID |  |
| 495 | Media | Reactivación de usuarios inactivos con «X ofertas nuevas para ti». | 🛠️ Necesita servidor |  |
| 496 | Media | Onboarding en el panel con un tour de 3 pasos. | ⏭️ No aplicado | Los pasos del panel ya se explican en cada bloque. |
| 497 | Media | Encuesta NPS a los 14 días. | 🔑 Falta tu cuenta/ID |  |
| 498 | Media | Programa de alumni: quienes encontraron trabajo reciben alertas pasivas. | 🛠️ Necesita servidor |  |
| 499 | Media | Feedback in-app («¿Qué mejorarías?»). | 🟡 Parcial |  |
| 500 | Baja | Página de novedades (changelog) para mostrar progreso del producto. | ⏭️ No aplicado | Poco impacto ahora. |
