# Las 1.000 mejoras de jobersity.com: estado

Actualizado el 24 de octubre de 2026. Página filtrable: artifact "Jobersity 1000" en claude.ai.

| Estado | Nº |
|---|---|
| Hecho | 136 |
| A medias | 247 |
| Pendiente en la web | 154 |
| Falta servidor | 280 |
| Falta acceso de Carlos | 66 |
| Decisión de Carlos | 117 |

Leyenda: **web** = se puede hacer solo en este repo o en el Worker; **servidor** = Supabase (agente, envíos, BD); **acceso** = falta una cuenta o ID; **decisión** = datos, dinero, contratos o decisión de negocio.

## Errores y SEO técnico

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 1 | P0 | Prerenderiza el HTML de cada URL con su title, description y canonical propios | Hecho | Prerender en build con title, description y canonical por URL; fichas /oferta por Worker (pendiente de publicar). |
| 2 | P0 | Sirve un canonical autorreferente correcto en el HTML inicial de cada página | Hecho | Cada página prerenderizada sirve canonical propio; check-seo lo valida en el build. |
| 3 | P0 | Genera meta description única en servidor para landings, /empleos, /business y fichas | A medias | Description única por landing con nº de ofertas; falta añadir sueldo mediano a la plantilla. |
| 4 | P0 | Renderiza en el HTML inicial el H1, el texto y la lista de ofertas de cada landing | Hecho | El prerender incluye H1, intro, lista de ofertas con enlaces y búsquedas relacionadas. |
| 5 | P0 | Incluye el JobPosting completo en el HTML servido de cada /oferta/<id> | Hecho | El Worker inyecta JobPosting en el HTML de /oferta/<id>; falta publicarlo con OK de Carlos. |
| 6 | P0 | Genera og:title, og:description, og:url y og:image por URL en servidor | Hecho | og y twitter por URL en prerender y en el Worker para fichas. |
| 7 | P0 | Unifica el idioma de title, description, og y twitter en cada home | Hecho | og por idioma en /es y /en con locale correcto (auditoría #9). |
| 8 | P0 | Decide qué sirve la raíz / y redirige con 301 o x-default coherente | Hecho | Raíz con x-default a / y redirección por idioma sin forzar a bots (auditoría #398). |
| 9 | P0 | Corrige hreflang de cada landing para apuntar a su equivalente en el otro idioma | Hecho | hreflang recíproco entre landing española e inglesa con altFor y x-default. |
| 10 | P1 | Crea una tabla de equivalencias ES/EN de puestos y ciudades para generar hreflang | Hecho | Pares de puesto y ciudad ES/EN en src/lib/seo-pages.ts usados para hreflang y sitemap. |
| 11 | P0 | Traduce las ciudades en los slugs españoles: londres, lisboa, nueva-york, ciudad-de-mexico | Hecho | Slugs con londres, nueva-york, lisboa; 301 desde los antiguos en el Worker. |
| 12 | P0 | Configura redirecciones 301 de los slugs antiguos en el fichero _redirects de Pages | Hecho | 301 por redirects.json que lee el Worker (no _redirects, que no aplica tras el Worker). |
| 13 | P0 | Pon lastmod real por URL en el sitemap según la última oferta añadida | A medias | Ofertas con lastmod real; landings usan la fecha del build, falta la de su oferta más reciente. |
| 14 | P1 | Elimina changefreq y priority del sitemap o ajústalos a la realidad | Hecho | El sitemap ya no emite changefreq ni priority. |
| 15 | P1 | Divide el sitemap en un índice con sitemaps por idioma y por tipo | A medias | Índice con sitemap-pages y sitemap-offers; falta separar landings ES y EN. |
| 16 | P1 | Añade xhtml:link hreflang dentro del sitemap de landings | Hecho | sitemap-pages incluye xhtml:link hreflang en cada URL con alternativa. |
| 17 | P0 | Crea un sitemap de ofertas activas regenerado cada día | A medias | sitemap-offers con activas y lastmod, pero se regenera solo en cada build; falta cron diario. |
| 18 | P1 | Notifica altas y bajas de ofertas con la Indexing API de Google | Falta acceso de Carlos | Requiere cuenta de servicio de Google y Search Console de Carlos, más un proceso en servidor. |
| 19 | P2 | Activa IndexNow para Bing y Yandex desde Cloudflare | Falta acceso de Carlos | Activar Crawler Hints en el panel de Cloudflare de Carlos. |
| 20 | P1 | Crea la landing de enfermero/nurse en más ciudades o retírala del sitemap | Hecho | Enfermero con Madrid, Londres y remoto (umbral de 8+ ofertas); nurse con remoto. |
| 21 | P0 | Crea landings de camarero/waiter o cambia el chip de la home | A medias | Existen landings de camarero; el chip de la home sigue siendo un botón JS de búsqueda. |
| 22 | P1 | Haz que cada chip de la home enlace con <a href> rastreable a su landing | Pendiente en la web | Los chips POPULAR de DemoSearch son button con onClick; cambiarlos por Link a su landing. |
| 23 | P0 | Quita el % de encaje de las landings cuando el visitante no ha subido CV | Hecho | Quitado el % de encaje para visitantes sin CV. |
| 24 | P0 | Filtra sueldos atípicos antes de publicarlos en landings y JSON-LD | Hecho | clean.ts y el Worker descartan sueldos imposibles y no emiten baseSalary dudoso. |
| 25 | P1 | Normaliza el periodo del salario (hora, mes, año) en baseSalary | A medias | Detecta MONTH o YEAR; falta HOUR y la unidad local de Latam necesita datos del servidor. |
| 26 | P1 | Calcula el sueldo habitual de cada landing con mediana y percentiles, no con min-max | Pendiente en la web | Calcular P25-P75 y nº de ofertas con sueldo en Jobs.tsx y prerender en vez de min-max. |
| 27 | P0 | Limpia nombres de empresa con prefijos numéricos como 6000 Accenture S.L. Company | Hecho | cleanCompany quita prefijos numéricos y sufijos legales duplicados. |
| 28 | P0 | Recorta espacios y caracteres invisibles en todos los campos del JSON-LD | Hecho | cleanTitle hace trim y limpieza antes de serializar el JSON-LD. |
| 29 | P0 | Reclasifica ofertas por categoría con reglas y modelo, no por coincidencia de palabra | A medias | Diccionario multilingüe manda lo ajeno a Otras ofertas; taxonomía ESCO o modelo IA sería servidor. |
| 30 | P0 | Ordena las listas de ofertas por fecha y relevancia, con las de hoy primero | Hecho | Más recientes primero, fecha relativa y etiqueta Nueva. |
| 31 | P0 | Sirve la ficha de oferta en el idioma de la ruta de origen con URL propia | A medias | Interfaz en idioma del visitante por cookie; faltan URLs /es/oferta y /en/job con hreflang. |
| 32 | P0 | Genera la meta description de la ficha con plantilla, no con el texto crudo | Hecho | Meta description de ficha con puesto, empresa y ciudad más snippet limpio. |
| 33 | P2 | Normaliza mayúsculas de títulos y descripciones importadas | Hecho | clean.ts pasa a tipo frase los títulos en MAYÚSCULAS. |
| 34 | P1 | Devuelve 410 Gone en fichas de ofertas caducadas sin sustituto | A medias | Worker da 410 y noindex; falta enlazar ofertas similares en esa página. |
| 35 | P1 | Añade validThrough a cada JobPosting y retíralo al vencer | Hecho | validThrough a 60 días y JSON-LD retirado en ofertas de más de 60 días. |
| 36 | P0 | Devuelve 404 real para URLs inexistentes en lugar del HTML de la home | Hecho | Worker devuelve 404 real con noindex para rutas desconocidas (pendiente de publicar). |
| 37 | P1 | Completa los campos obligatorios y recomendados de JobPosting | A medias | Faltan logo y sameAs de empresa y PostalAddress completo; requiere datos de la fuente. |
| 38 | P1 | Marca el teletrabajo con jobLocationType TELECOMMUTE y applicantLocationRequirements | A medias | TELECOMMUTE emitido; applicantLocationRequirements usa location en vez de país normalizado. |
| 39 | P2 | Añade directApply solo donde Jobersity realmente gestiona la candidatura | Decisión de Carlos | Hoy directApply false en todo; Carlos debe decidir dónde el flujo se completa en Jobersity. |
| 40 | P1 | Valida cada plantilla con Rich Results Test y el informe de empleos de Search Console | Falta acceso de Carlos | Revisión manual con Rich Results Test y Search Console de Carlos. |
| 41 | P1 | Añade un test automático en CI que valide JSON-LD y head por plantilla | A medias | check-seo valida title, description y canonical; falta hreflang, JSON-LD y usar --strict en CI. |
| 42 | P1 | Revisa el ItemList de landings para que liste URLs de ofertas reales y rastreables | Hecho | ItemList con /oferta/<id> rastreables, position correcto y sin Adzuna. |
| 43 | P1 | Añade BreadcrumbList en landings y fichas | A medias | BreadcrumbList en landings; falta en fichas /oferta del Worker. |
| 44 | P3 | Implanta WebSite con SearchAction apuntando al buscador de ofertas | A medias | SearchAction existe en Jobs.tsx; falta en la home y apuntar a /empleos?q=. |
| 45 | P2 | Completa Organization con logo, sameAs, contactPoint y legalName | A medias | Organization con legalName, email y logo; faltan sameAs y contactPoint (perfiles sociales de Carlos). |
| 46 | P3 | Marca la FAQ de la home y de landings con FAQPage solo si es visible | Hecho | FAQPage en home, landings y guías con preguntas visibles. |
| 47 | P3 | Añade Product u Offer con precios a la sección de planes | Pendiente en la web | Añadir Offer con Gratis y Pro en EUR al JSON-LD de la home y /precios. |
| 48 | P1 | Muestra el número de ofertas de la landing calculado en el build, no hardcodeado | Hecho | El nº de ofertas de title y description sale de los items reales del build. |
| 49 | P1 | Calcula las cifras del hero (70.590 ofertas, 11.887 empresas) desde la base real | A medias | Contadores salen de la base con actualizado hoy; deduplicar entre fuentes es del servidor. |
| 50 | P1 | Deduplica ofertas repetidas entre Adzuna y otras fuentes | Falta servidor | Deduplicar entre Adzuna y otras fuentes en la ingesta de la base. |
| 51 | P1 | Evita indexar ofertas con descripción idéntica a la fuente sin valor añadido | A medias | Ficha con requisitos y similares; resumen IA propio por oferta necesita servidor. |
| 52 | P1 | Revisa los términos de Adzuna sobre indexación y atribución de sus ofertas | Decisión de Carlos | Revisar licencia de Adzuna; hoy sus ofertas no se enlazan ni van en sitemap. |
| 53 | P2 | Aplica noindex a fichas con descripción mínima o datos incompletos | Pendiente en la web | Añadir en el Worker noindex,follow si la descripción es corta o falta ubicación. |
| 54 | P1 | Define un umbral mínimo de ofertas para publicar una landing puesto-ciudad | Hecho | Solo se generan combinaciones con 8+ ofertas reales; vacías con noindex. |
| 55 | P1 | Añade a cada landing texto propio con datos del mercado local | A medias | Intro y sueldo por landing; faltan empresas que más contratan y tendencia de 90 días. |
| 56 | P1 | Crea páginas hub por puesto (/empleo/marketing) y por ciudad (/empleo/madrid) | A medias | Hubs por puesto existen; faltan hubs por ciudad como /empleo/madrid. |
| 57 | P1 | Enlaza cada landing con puestos relacionados en la misma ciudad y mismo puesto en otras | Hecho | Bloques de mismo puesto en otras ciudades y otros puestos en la misma ciudad. |
| 58 | P1 | Enlaza desde cada ficha de oferta a su landing de puesto-ciudad y a similares | Hecho | Ficha enlaza a 5 similares y a la landing del puesto. |
| 59 | P1 | Convierte /empleos y /jobs en un directorio rastreable de todas las landings | Hecho | /empleos y /jobs prerenderizadas con enlaces a todas las landings por idioma. |
| 60 | P2 | Implementa paginación con URLs ?page=N rastreables en landings con muchas ofertas | Decisión de Carlos | Hoy máximo 40 ofertas por landing sin paginación; decidir si se pagina. |
| 61 | P1 | Aplica noindex o canonical a combinaciones de filtros del buscador | A medias | Búsquedas sin landing con noindex; filtros en query de landings sin noindex explícito. |
| 62 | P2 | Normaliza parámetros UTM y de seguimiento con canonical limpio | Hecho | Canonical fijo sin parámetros en el HTML prerenderizado. |
| 63 | P1 | Fuerza una única versión de host, protocolo y barra final con 301 | Falta acceso de Carlos | Comprobar redirección de www y http en Cloudflare DNS y reglas de Carlos. |
| 64 | P2 | Elimina cadenas de redirección y redirecciones en JavaScript | A medias | 301 en un salto en el Worker; falta rastreo que confirme ausencia de cadenas. |
| 65 | P1 | Normaliza slugs en minúsculas, sin acentos y con guiones | A medias | slugify único en jb.ts; falta 301 en el Worker de variantes con mayúsculas o acentos. |
| 66 | P2 | Añade a la URL de ficha un slug descriptivo además del id | Pendiente en la web | Ruta /oferta/<slug>-<id> en React y Worker con 301 si el slug cambia. |
| 67 | P1 | Unifica /cv-score y /nota-cv con hreflang recíproco | Hecho | /nota-cv y /cv-score con canonical propio y hreflang recíproco. |
| 68 | P1 | Une /empresas y /business con hreflang y contenido equivalente | Hecho | /empresas y /business prerenderizadas con title propio y hreflang. |
| 69 | P3 | Traduce privacy y terms o declara hreflang entre versiones | Hecho | Legales en ES y EN (/privacidad y /privacy) emparejadas con hreflang. |
| 70 | P0 | Declara el atributo lang correcto en <html> de cada página servida | Hecho | lang por ruta en prerender y en el Worker para fichas. |
| 71 | P1 | Añade al robots.txt la línea Sitemap con la URL del índice de sitemaps | Hecho | robots.txt declara Sitemap: https://jobersity.com/sitemap.xml. |
| 72 | P2 | Bloquea en robots.txt endpoints internos y parámetros de búsqueda sin valor | Pendiente en la web | Añadir a robots.txt Disallow de /__sb/, /api/ y parámetros de orden. |
| 73 | P1 | Añade X-Robots-Tag noindex a los dominios pages.dev del proyecto web-lovable | Pendiente en la web | Enviar X-Robots-Tag noindex cuando el host no sea jobersity.com en el Worker. |
| 74 | P2 | Revisa que el panel y las páginas privadas lleven noindex además del Disallow | Hecho | Worker añade noindex, nofollow y no-store en /panel y /cv. |
| 75 | P1 | Verifica jobersity.com como propiedad de dominio en Search Console y Bing | Falta acceso de Carlos | Verificar dominio por DNS en Search Console y Bing con cuentas de Carlos. |
| 76 | P2 | Analiza logs de rastreo de Googlebot con Cloudflare para detectar páginas no visitadas | Falta acceso de Carlos | Necesita Logpush o analítica de bots de Cloudflare (plan y cuenta de Carlos). |
| 77 | P1 | Configura caché de Cloudflare por tipo de página con TTL y purga al regenerar | A medias | Fichas con max-age 600 y assets inmutables; purga por URL necesita token de Cloudflare. |
| 78 | P2 | Sirve el sitemap de ofertas con caché corta y cabecera Last-Modified | Pendiente en la web | Servir sitemaps en el Worker con max-age 3600 y Last-Modified. |
| 79 | P1 | Asegura que el Bot Fight Mode de Cloudflare no bloquea a Googlebot ni a Bingbot | Falta acceso de Carlos | Revisar Bot Fight Mode y WAF en el panel de Cloudflare de Carlos. |
| 80 | P0 | Haz visible la caja de subir CV en móvil desde el primer pintado | Hecho | Caja de subir CV sin animación de entrada. |
| 81 | P1 | Mide Core Web Vitals reales por plantilla con Cloudflare Web Analytics | Falta acceso de Carlos | Activar Cloudflare Web Analytics con el token de Carlos. |
| 82 | P1 | Reduce el JavaScript inicial dividiendo el bundle de la SPA por ruta | A medias | Panel, Admin, Cv y Legal con lazy; Jobs y guías siguen en el bundle principal. |
| 83 | P2 | Carga Microsoft Clarity diferido tras la interacción o el evento load | Pendiente en la web | Retrasar la carga de Clarity en analytics.ts hasta load o primera interacción. |
| 84 | P2 | Precarga la fuente principal y usa font-display swap | Hecho | Inter autoalojada con preload y font-display swap. |
| 85 | P2 | Reserva espacio para listas de ofertas y bloques que cargan después | A medias | CLS del hero parcial; faltan alturas mínimas o esqueletos en listas que cargan después. |
| 86 | P2 | Añade rel nofollow o sponsored a los enlaces salientes hacia RealHunt | A medias | RealHunt fuera de la home; RealHomes.tsx sigue con enlaces sin rel nofollow o sponsored. |
| 87 | P3 | Califica con rel nofollow los enlaces de aplicar hacia webs externas | Hecho | Enlace a la oferta original con rel noopener noreferrer nofollow. |
| 88 | P2 | Genera una imagen og:image dinámica por landing y por oferta | A medias | OG de 152 landings antiguas; faltan las nuevas y las fichas, idealmente con Worker. |
| 89 | P1 | Optimiza los title de landings con puesto, ciudad, nº de ofertas y año | A medias | Title con nº real, puesto, ciudad y año; falta el mes. |
| 90 | P2 | Revisa que cada plantilla tenga un único H1 y jerarquía de encabezados limpia | Pendiente en la web | Auditar en las plantillas que haya un único H1 y H2 por sección. |
| 91 | P2 | Prepara la arquitectura de URLs para nuevos idiomas con subcarpetas /fr, /de, /pt | Decisión de Carlos | Abrir /fr, /de o /pt depende de qué mercados elija Carlos. |
| 92 | P3 | Usa hreflang con región para las landings de México, Bogotá y Buenos Aires | Decisión de Carlos | Usar es-MX o es-AR exige páginas propias por país; decidir si compensa. |
| 93 | P2 | Muestra fechas, monedas y sueldos en el formato local de cada mercado | A medias | currency correcta en baseSalary; fechas y monedas locales por mercado incompletas. |
| 94 | P1 | Monitoriza errores JavaScript en producción y alerta si falla el render | Pendiente en la web | Capturar window.onerror y unhandledrejection y enviarlos como evento; alertas con servidor. |
| 95 | P2 | Programa un rastreo semanal con Screaming Frog o similar y compara resultados | Decisión de Carlos | Elegir y pagar herramienta de rastreo semanal y quién revisa el informe. |
| 96 | P1 | Comprueba con renderizado sin JS cada despliegue usando curl en la pipeline | Pendiente en la web | Añadir paso con curl a 10 URLs tras desplegar que falle si el title es el de la home. |
| 97 | P1 | Añade un enlace de cambio de idioma que lleve a la página equivalente | Pendiente en la web | El enlace de idioma va a /jobs o /empleos; usar altFor para la página equivalente. |
| 98 | P3 | Publica un feed XML de ofertas para agregadores y Google for Jobs partners | Falta servidor | Feed XML diario de ofertas generado desde la base con un cron. |
| 99 | P1 | Añade datePosted y fecha visible coherentes con la fecha real de la fuente | Hecho | datePosted y fecha visible salen de posted_at real de la fuente. |
| 100 | P3 | Expone llms.txt y permite rastreo a buscadores de IA con política clara | Pendiente en la web | Publicar llms.txt y reglas de bots de IA en robots.txt. |

## SEO de contenido global

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 101 | P0 | Servir title, canonical y meta description propios en el HTML de cada landing | Hecho | Prerender escribe title, description y canonical propios por landing; check-seo lo valida en el build. |
| 102 | P0 | Prerenderizar el contenido completo de las landings en el HTML sin JS | A medias | El HTML trae H1, texto y lista; falta prerenderizar la FAQ y los datos de sueldo que hoy solo pinta React. |
| 103 | P0 | Unificar og:title, og:description y og:locale con el idioma de cada URL | Hecho | Raíz y /es con og:locale es_ES y /en con en_GB, og y twitter por idioma en el prerender. |
| 104 | P0 | Traducir las ciudades de los slugs españoles y redirigir con 301 | Hecho | Slugs con londres, lisboa, nueva-york y 301 desde las antiguas en el Worker (pendiente publicar Worker). |
| 105 | P0 | Filtrar sueldos absurdos antes de mostrar la horquilla de cada landing | A medias | clean.ts descarta ratio >3,5 y >1,5M; falta recorte p10-p90 de la horquilla agregada de cada landing. |
| 106 | P0 | Normalizar nombres de empresa y eliminar espacios finales en el JSON-LD | Hecho | cleanCompany y cleanTitle en clean.ts y en el Worker quitan prefijos numéricos, Company y espacios. |
| 107 | P0 | Reclasificar ofertas mal asignadas con un clasificador de puesto | A medias | rankJobs ordena por diccionario multilingüe y manda lo ajeno a Otras ofertas; sin taxonomía ESCO/O*NET. |
| 108 | P0 | Ordenar las ofertas de cada landing por fecha y relevancia, no por antigüedad | Hecho | rankJobs pone las más recientes primero y se filtran las de más de 45 días. |
| 109 | P0 | Escribir meta description limpia en cada ficha de oferta | Hecho | Snippet limpio sin mayúsculas en ficha y Worker; no usa la plantilla Puesto en Empresa, Ciudad exacta. |
| 110 | P0 | Poner lastmod real y changefreq coherente en el sitemap | A medias | Sitemap con lastmod por tipo y sin changefreq; landings usan la fecha del build, no la de su oferta más reciente. |
| 111 | P0 | Añadir validThrough y retirar JobPosting de ofertas caducadas | Hecho | JobPosting con validThrough; el Worker da 410 si no existe y noindex con más de 60 días (pendiente publicar). |
| 112 | P0 | Devolver 404 real para landings y ofertas inexistentes | Hecho | El Worker devuelve 404 real con noindex para rutas inexistentes; falta publicarlo con OK de Carlos. |
| 113 | P1 | Diseñar la matriz programática puesto x ciudad con umbral mínimo de ofertas | A medias | Matriz de 586 landings con 8+ ofertas reales; escalar a 300 puestos x 500 ciudades necesita datos del servidor. |
| 114 | P1 | Crear hubs de país con enlaces a sus ciudades y puestos principales | Pendiente en la web | Generar en prerender /empleo/espana y /jobs/united-kingdom agregando las landings y ofertas ya disponibles. |
| 115 | P1 | Crear hubs de puesto a nivel global | A medias | Existen /empleo/marketing sin ciudad; faltan desglose por país, sueldos comparados y habilidades. |
| 116 | P1 | Añadir sitemap de ofertas segmentado e indexar las fichas vigentes | A medias | sitemap-offers.xml solo con ofertas enlazadas desde landings; indexar las 70.000 en lotes necesita RPC de servidor. |
| 117 | P1 | Escribir un párrafo único por landing con datos del mercado local | A medias | Intro con nº ofertas, % remoto y empresas; faltan mediana, tendencia mensual y 150-250 palabras. |
| 118 | P1 | Añadir FAQ específica por landing con datos reales y FAQPage schema | A medias | FAQPage de 3 preguntas con datos reales en React; ampliar a 5-6 y prerenderizarla en el HTML. |
| 119 | P1 | Definir plantillas de title por tipo de página con cifra y año | Hecho | Title con contador real y año en build: 30 ofertas de Marketing en Madrid (2026) / Jobersity. |
| 120 | P1 | Crear páginas de salario por puesto y ciudad | Pendiente en la web | Páginas /salario generables en prerender con salaryRange de las ofertas de cada landing. |
| 121 | P1 | Crear páginas de empresa con sus ofertas activas | Pendiente en la web | Prerender de /empresa/<slug> agrupando por empresa las ofertas ya descargadas para las landings. |
| 122 | P1 | Lanzar landings de empleo remoto por puesto y por país de residencia | A medias | Hay landings -en-remoto por puesto; el filtro por residencia fiscal necesita ese dato en la base. |
| 123 | P1 | Crear landings de empleo sin experiencia por ciudad | Pendiente en la web | Landings junior/prácticas por ciudad filtrando con levelOf del título y una guía de primer CV. |
| 124 | P1 | Crear landings de empleo para extranjeros por país | Decisión de Carlos | Requiere datos fiables de patrocinio de visado y contenido legal revisado; decidir alcance. |
| 125 | P1 | Publicar guías de visado de trabajo por país | Decisión de Carlos | Guías de visado YMYL: necesitan redacción y revisión experta fechada; decisión y recursos de Carlos. |
| 126 | P1 | Publicar guías de CV por país con formato local | A medias | Existe la guía /guias/cv-por-pais; faltan páginas por país y plantilla descargable del agente. |
| 127 | P1 | Publicar guías de entrevista por país y por puesto | A medias | Guía general de preguntas de entrevista ES/EN; faltan guías por país y por puesto. |
| 128 | P1 | Crear páginas de habilidad con demanda y sueldo asociado | Pendiente en la web | Páginas /habilidad derivadas de la extracción de requisitos de clean.ts sobre las ofertas del build. |
| 129 | P1 | Crear páginas de autor con biografía verificable para las guías | Decisión de Carlos | Necesita autores reales con foto, cargo y LinkedIn; Carlos debe decidir quién firma. |
| 130 | P1 | Publicar una página de metodología de datos | Pendiente en la web | Página /metodologia con fuentes, cálculo p25-p75, limpieza y frecuencia; el texto existe en /como-aplicamos. |
| 131 | P1 | Enlazar landings hermanas con bloques de puestos y ciudades relacionados | Hecho | Bloques Puesto en otras ciudades y Otros puestos en la ciudad en React y prerender. |
| 132 | P1 | Añadir migas de pan con BreadcrumbList en todas las páginas | A medias | BreadcrumbList Ofertas > Puesto > Ciudad; falta el nivel país y en guías y fichas. |
| 133 | P1 | Añadir más idiomas empezando por portugués, francés y alemán | Decisión de Carlos | Abrir PT, FR y DE exige traducción nativa y decisión de mercado (auditoría 461). |
| 134 | P1 | Usar slugs nativos en cada idioma | Decisión de Carlos | Depende de lanzar nuevos idiomas; los slugs nativos se hacen en web una vez decidido. |
| 135 | P1 | Mostrar el sueldo en moneda local y en periodo habitual del país | Falta servidor | Moneda y periodo local requieren normalizar sueldos en la base (auditoría 462). |
| 136 | P1 | Marcar JobPosting con baseSalary, employmentType y jobLocationType | Hecho | JobPosting con baseSalary, employmentType, TELECOMMUTE y applicantLocationRequirements en ficha y Worker. |
| 137 | P1 | Implementar Indexing API o IndexNow para ofertas nuevas y caducadas | Falta acceso de Carlos | IndexNow necesita clave publicada y Indexing API cuenta de servicio de Google de Carlos; altas desde servidor. |
| 138 | P1 | Publicar un informe mensual de mercado laboral con datos propios | Decisión de Carlos | Barómetro mensual: decidir formato, responsable y difusión; los datos se podrían sacar del build. |
| 139 | P1 | Crear un archivo llms.txt y páginas resumen para búsqueda por IA | Pendiente en la web | Publicar /llms.txt estático en public con estructura, hubs y guías. |
| 140 | P1 | Permitir explícitamente a los rastreadores de IA en robots.txt | Pendiente en la web | Añadir en robots.txt Allow explícito a OAI-SearchBot, PerplexityBot, ClaudeBot y Google-Extended; Sitemap ya está. |
| 141 | P1 | Redactar respuestas directas de 40-60 palabras al inicio de cada guía | A medias | Guías abren con intro directa; falta respuesta de 40-60 palabras con cifra y fecha en landings. |
| 142 | P1 | Añadir enlaces internos desde la home hacia hubs de país y puesto | A medias | La home enlaza landings solo desde el pie (TOP_SEARCHES); faltan bloques por país y profesión. |
| 143 | P1 | Hacer la paginación de listados rastreable con URLs propias | Pendiente en la web | Hoy se muestran 40 sin paginación; añadir ?page=2 con <a href> y canonical propio si hay más ofertas. |
| 144 | P1 | Mostrar fecha de actualización visible y dateModified en cada landing | A medias | Fecha visible Actualizado el en landings; falta dateModified en el schema de la landing. |
| 145 | P1 | Definir una política de noindex para combinaciones con pocas ofertas | A medias | Noindex solo con 0 ofertas; falta umbral automático de 5 para quitar y 10 para reactivar. |
| 146 | P2 | Crear comparativas de ciudades para un mismo puesto | Pendiente en la web | Comparativas generables en prerender con sueldo, nº ofertas y % remoto; coste de vida necesita fuente. |
| 147 | P2 | Crear comparativas de Jobersity frente a otros portales | Decisión de Carlos | Comparativa honesta frente a competidores: Carlos debe validar contenido y riesgo legal. |
| 148 | P2 | Crear páginas de puesto con descripción de funciones y trayectoria | Pendiente en la web | Páginas /puesto evergreen redactadas por plantilla y enlazadas a sus landings de ciudad. |
| 149 | P2 | Añadir landings por nivel de seniority | Pendiente en la web | Landings junior y senior por ciudad con levelOf cuando haya volumen en los datos del build. |
| 150 | P2 | Añadir landings por modalidad y jornada | Pendiente en la web | Variantes media jornada e híbrido filtrando job_type y texto en prerender cuando haya volumen. |
| 151 | P2 | Crear landings de empleo en inglés dentro de países no anglófonos | Pendiente en la web | Landings english-speaking-jobs filtrando ofertas en inglés en ciudades no anglófonas. |
| 152 | P2 | Crear landings de empleo con patrocinio de visado | A medias | Se puede filtrar sponsorship por texto en web; enlazar a guía de visado depende de la 125. |
| 153 | P2 | Crear calculadora de sueldo neto por país | Decisión de Carlos | Calculadora neta exige tramos fiscales vigentes y verificados por país; decidir y validar. |
| 154 | P2 | Crear plantillas de carta de presentación por puesto | Pendiente en la web | Páginas /carta-presentacion por puesto con ejemplo y CTA al alta; adaptación por el agente ya existe en Pro. |
| 155 | P2 | Crear ejemplos de CV por puesto | Pendiente en la web | Páginas /ejemplo-cv por puesto con muestra ficticia marcada y CTA a /nota-cv. |
| 156 | P2 | Enriquecer /nota-cv y /cv-score con contenido explicativo indexable | Pendiente en la web | Añadir bajo la herramienta /nota-cv contenido explicativo, criterios ATS y FAQ prerenderizados. |
| 157 | P2 | Añadir schema SoftwareApplication y Offer reales a la página de precios | A medias | Service con Offer Free y Pro 65 EUR en index.html; falta SoftwareApplication en /precios. |
| 158 | P2 | Unificar entidad de marca con Organization y sameAs | A medias | Organization con logo, legalName y email; faltan sameAs (perfiles sociales de Carlos) y parentOrganization. |
| 159 | P2 | Publicar página Sobre nosotros con equipo y propósito | A medias | /sobre-nosotros existe con empresa matriz y contacto; falta equipo con nombres, que decide Carlos. |
| 160 | P2 | Mostrar revisión experta en guías de visado y CV | Decisión de Carlos | Revisión por RR. HH. o abogado de extranjería requiere contratar o designar a un experto. |
| 161 | P2 | Citar fuentes oficiales con enlaces salientes en cada guía | Pendiente en la web | Añadir enlaces a fuentes oficiales (SEPE, gov.uk, Make it in Germany) en las guías existentes. |
| 162 | P2 | Publicar casos reales de usuarios con permiso y datos verificables | Decisión de Carlos | Necesita usuarios reales con consentimiento; hoy la base no tiene casos (auditoría 312). |
| 163 | P2 | Mostrar logos y enlaces a las empresas con ofertas activas | Decisión de Carlos | Logos de empresas requieren fuente y permiso de uso; los enlaces a /empresa dependen de la 121. |
| 164 | P2 | Añadir imágenes OG dinámicas por landing | A medias | OG dinámica solo en las 152 landings antiguas; las nuevas usan la general por el límite de archivos. |
| 165 | P2 | Preparar contenido apto para Google Discover | Decisión de Carlos | Artículos de tendencias para Discover requieren plan editorial y redactor. |
| 166 | P2 | Añadir meta robots max-image-preview:large y max-snippet:-1 | A medias | max-image-preview:large en todas; falta añadir max-snippet:-1 en index.html, prerender y Worker. |
| 167 | P2 | Crear un glosario de términos laborales por país | Pendiente en la web | Glosario /glosario con una URL por término, redactado y enlazado a guías. |
| 168 | P2 | Crear guías de derechos laborales básicos por país | Decisión de Carlos | Guías de derechos laborales YMYL: requieren redacción y revisión legal por país. |
| 169 | P2 | Publicar páginas de sectores con sus puestos y empresas | Pendiente en la web | Páginas /sector agrupando puestos de SEO_PAGES con sueldos y empresas del build. |
| 170 | P2 | Mostrar estadística de tendencia histórica en cada landing | Falta servidor | Histórico de ofertas por mes requiere guardar y exponer series de 12 meses en la base. |
| 171 | P2 | Usar anchor text descriptivo y variado en enlaces internos | A medias | Enlaces internos con nombre de puesto y ciudad; quedan anchors genéricos como Ver todas las ofertas parecidas. |
| 172 | P2 | Enlazar cada ficha de oferta a su landing, empresa, salario y habilidades | A medias | La ficha enlaza a búsqueda de parecidas; faltan enlaces a landing exacta, /empresa, /salario y /habilidad. |
| 173 | P2 | Mostrar ofertas similares en la ficha cuando caduque | A medias | Worker da 410 y la ficha muestra parecidas en vivo; falta mantener 30 días con aviso y 10 similares en HTML. |
| 174 | P2 | Lanzar una estrategia de enlaces con datos para prensa | Decisión de Carlos | Estrategia de prensa: requiere barómetro, contactos y tiempo de Carlos. |
| 175 | P2 | Ofrecer widget embebible de ofertas para universidades y asociaciones | Pendiente en la web | Crear página embebible por iframe con ofertas filtradas por puesto o ciudad y enlace atribuido. |
| 176 | P2 | Crear landings de prácticas y empleo para estudiantes | Pendiente en la web | Landings /empleo/practicas-en-<ciudad> filtrando prácticas y junior, con guía de primer CV. |
| 177 | P2 | Añadir hreflang por región para variantes del español y del inglés | Decisión de Carlos | Depende de crear landings locales por región y moneda local (135); hoy solo es y en. |
| 178 | P2 | Crear landings de empleo por idioma requerido | Pendiente en la web | Landings por idioma requerido filtrando el texto de las ofertas cuando haya volumen. |
| 179 | P2 | Medir indexación y rendimiento por tipo de plantilla en Search Console | Falta acceso de Carlos | Necesita Search Console verificado por Carlos para crear filtros por prefijo. |
| 180 | P3 | Variar el texto de introducción entre landings con múltiples plantillas | Pendiente en la web | Rotar 6-8 plantillas de intro en prerender según puesto y tamaño de mercado. |
| 181 | P3 | Añadir sección "Qué piden las empresas" con habilidades extraídas | Pendiente en la web | Agregar por landing las habilidades ya extraídas en clean.ts y mostrar las 10 más citadas. |
| 182 | P3 | Añadir bloque de búsquedas relacionadas con datos de Search Console | Falta acceso de Carlos | Requiere datos de consultas de Search Console de Carlos para elegir las búsquedas reales. |
| 183 | P3 | Gestionar sinónimos de puesto con canonical a la landing principal | Decisión de Carlos | Decidir mapa de sinónimos y fusiones según volumen (auditoría 355 ventas vs comercial). |
| 184 | P3 | Incluir coste de vida y alquiler medio en landings de ciudad | Decisión de Carlos | Coste de vida y alquiler necesitan fuente de datos con licencia de uso. |
| 185 | P3 | Añadir vídeo corto explicativo con VideoObject en guías clave | Decisión de Carlos | Grabar vídeos requiere producción y presupuesto; el schema VideoObject es trivial después. |
| 186 | P3 | Publicar HowTo paso a paso en guías de solicitud | Pendiente en la web | Añadir HowTo estructurado con pasos numerados en las guías de solicitud existentes. |
| 187 | P3 | Añadir tabla resumen al inicio de páginas de salario | Pendiente en la web | Tabla junior, medio, senior y mediana al inicio de cada página de salario, con la 120. |
| 188 | P3 | Revisar trimestralmente las guías evergreen y actualizar fecha | Decisión de Carlos | Revisión trimestral es un proceso editorial con responsable; decidirlo y asignarlo. |
| 189 | P3 | Crear calendario editorial por mercado y estacionalidad | Decisión de Carlos | Calendario editorial estacional por mercado: decisión y recursos de contenido. |
| 190 | P3 | Optimizar textos alternativos y nombres de archivo de imágenes | Pendiente en la web | Alt descriptivos y nombres de archivo con palabras clave en imágenes OG y nuevas. |
| 191 | P3 | Añadir enlace de suscripción a alertas por landing | Hecho | Formulario de alerta por email en cada landing con puesto y ciudad; el envío de alertas es del servidor. |
| 192 | P3 | Crear feed RSS o JSON de ofertas por landing | Pendiente en la web | Generar en prerender feed.xml por landing con las ofertas del build. |
| 193 | P3 | Añadir sección de preguntas de entrevista habituales por puesto en landings | Pendiente en la web | Añadir 3 preguntas de entrevista por puesto en landings enlazando a la guía de entrevista. |
| 194 | P3 | Mantener un registro público de cambios en la metodología | Pendiente en la web | Registro de cambios dentro de /metodologia; depende de crear la página (130). |
| 195 | P2 | Crear páginas de puestos emergentes con datos propios de demanda | Falta servidor | Detectar puestos emergentes y su evolución mensual requiere series históricas en la base. |
| 196 | P2 | Publicar páginas de convenio colectivo y salario mínimo por sector y país | Decisión de Carlos | Convenios y salario mínimo exigen datos oficiales verificados por sector y país. |
| 197 | P3 | Crear glosario laboral por país con términos como finiquito, paro o notice period | Pendiente en la web | Duplicada de la 167: glosario por país con definición, ejemplo y enlaces. |
| 198 | P2 | Generar páginas de oposiciones y empleo público con enlaces a fuentes oficiales | Decisión de Carlos | Empleo público necesita fuente de convocatorias de boletines oficiales y su mantenimiento. |
| 199 | P2 | Publicar comparativas de coste de vida frente a sueldo medio entre ciudades | Decisión de Carlos | Comparativa coste de vida requiere fuente de alquileres con licencia; sueldo mediano ya está. |

## Diseño y marca

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 200 | P0 | Mostrar la caja de subir CV visible desde el primer frame en móvil | Hecho | La caja de subir CV ya sale sin animación de entrada desde el HTML. |
| 201 | P0 | Generar una imagen OG distinta por cada landing de empleo | A medias | Solo las 152 landings antiguas tienen OG propia; las 434 nuevas usan la general. Falta generarlas al vuelo en el Worker. |
| 202 | P0 | Normalizar visualmente los nombres de empresa sucios en las tarjetas | Hecho | src/lib/clean.ts limpia prefijos numéricos y sufijos tipo S.L. o Company antes de pintar. |
| 203 | P0 | Ocultar rangos salariales absurdos en tarjetas y landings | Hecho | clean.ts oculta ratios >3,5 y sueldos imposibles; el sueldo habitual usa percentiles 25 a 75. |
| 204 | P0 | Reescribir la meta description de cada oferta sin mayúsculas crudas | Hecho | Snippet limpio en caja normal en la ficha y en el HTML del Worker (pendiente de publicar). |
| 205 | P0 | Eliminar del hero las repeticiones de 'mientras duermes' | Hecho | Mientras duermes ya aparece una sola vez en la portada. |
| 206 | P1 | Sustituir la sección de casas de RealHunt por prueba de producto | A medias | RealHunt ya no está en la home; falta poner en su lugar una vista real del panel o un CV a medida de ejemplo. |
| 207 | P1 | Crear un sistema de tokens de diseño documentado | Pendiente en la web | No hay tokens: el rojo y los grises están repetidos como constantes en cada componente. Centralizar en variables CSS. |
| 208 | P1 | Comprobar y corregir el contraste del rojo #E8192C sobre blanco | Pendiente en la web | Se usa #E8192C con texto blanco en botones; falta un tono más oscuro para texto pequeño. |
| 209 | P1 | Definir una escala completa del rojo de marca de 50 a 900 | Pendiente en la web | No existe escala 50 a 900; solo #E8192C y un SOFT suelto. |
| 210 | P1 | Separar el rojo de marca del color de error | Pendiente en la web | Los errores usan el mismo rojo de marca; falta un color de error propio con icono. |
| 211 | P1 | Añadir un color secundario de confianza para estados positivos | Pendiente en la web | No hay color secundario de estados positivos; se puede añadir verde o azul profundo en tokens. |
| 212 | P2 | Implementar modo oscuro completo con prefers-color-scheme | Pendiente en la web | Sin modo oscuro (la auditoría 453 lo dejó sin aplicar). Requiere tokens previos. |
| 213 | P2 | Ajustar el rojo para modo oscuro sin vibración visual | Pendiente en la web | Depende del modo oscuro: definir un rojo más claro y menos saturado para fondos oscuros. |
| 214 | P1 | Elegir una tipografía propia con buena cobertura de idiomas | A medias | Inter variable ya adoptada; solo se sirven subsets latin y latin-ext. Falta cirílico y griego al abrir idiomas. |
| 215 | P1 | Autoalojar la fuente con preload y font-display swap | Hecho | Inter autoalojada en WOFF2 con preload del subset latin y font-display swap. |
| 216 | P2 | Definir una escala tipográfica fluida con clamp() | Pendiente en la web | No hay escala fluida: tamaños fijos de Tailwind y clamp() solo en RealHomes. |
| 217 | P3 | Usar cifras tabulares en contadores, sueldos y porcentajes | Pendiente en la web | tabular-nums solo en el admin; falta en contador, sueldos y porcentajes públicos. |
| 218 | P1 | Rediseñar el logotipo con versión símbolo para favicon y app | Decisión de Carlos | Rediseñar el isotipo es una decisión de marca de Carlos; hoy solo hay favicon.svg. |
| 219 | P1 | Publicar el set completo de favicons y apple-touch-icon | A medias | Hay favicon.svg, ICO y manifest con maskable 192/512; falta apple-touch 180 px y favicon con modo oscuro. |
| 220 | P3 | Definir theme-color para la barra del navegador móvil | A medias | Hay theme-color #E8192C; falta la variante oscura con media prefers-color-scheme. |
| 221 | P1 | Mostrar logos reales de empresas en las tarjetas de oferta | Falta servidor | Los datos no traen dominio de empresa; resolver logos y cachearlos en R2 exige proceso de servidor. |
| 222 | P1 | Crear avatares de iniciales de respaldo cuando no hay logo | Pendiente en la web | No hay avatares de iniciales; se generan en el cliente con color derivado del nombre. |
| 223 | P1 | Rediseñar la tarjeta de oferta con jerarquía clara | A medias | La tarjeta tiene título en negrita y línea de datos; faltan logo, chips de ciudad y modalidad y sueldo destacado. |
| 224 | P2 | Añadir chips visuales de modalidad remoto, híbrido y presencial | A medias | La ficha ya tiene chips con icono; en las tarjetas la modalidad sigue como texto plano. |
| 225 | P1 | Mostrar la antigüedad de la oferta con fecha relativa y color | Hecho | Fecha relativa, recientes primero, aviso de puede estar cerrada a partir de 30 días y chip ámbar en la ficha. |
| 226 | P2 | Añadir estado hover y focus consistente a todas las tarjetas | A medias | Hay foco visible global y hover con borde gris; falta la elevación con sombra y borde rojo suave. |
| 227 | P2 | Hacer clicable toda la superficie de la tarjeta de oferta | Hecho | La tarjeta entera ya es un enlace de bloque a la ficha. |
| 228 | P1 | Crear skeletons para la lista de ofertas del buscador | A medias | Hay esqueletos en landings y ficha (4 bloques); falta igualar geometría y ponerlos en el buscador de la portada. |
| 229 | P1 | Diseñar un estado de carga explicativo al analizar el CV | Hecho | Al subir el CV se muestran pasos (Leyendo tu experiencia, Detectando puestos, Buscando ofertas...). |
| 230 | P1 | Diseñar el estado vacío cuando una búsqueda no da resultados | Hecho | La página sin resultados ya ofrece alternativas y búsquedas relacionadas. |
| 231 | P1 | Diseñar el estado vacío del panel antes de la primera candidatura | A medias | El panel vacío muestra un texto de que el agente busca; falta la línea de tiempo con el siguiente paso. |
| 232 | P2 | Crear una página 404 con buscador y marca | A medias | Hay 404 real con marca y enlaces; falta el buscador Puesto + Dónde y los chips de profesiones. |
| 233 | P1 | Diseñar el estado de oferta caducada en la ficha | A medias | El Worker responde 410 y noindex si no existe; falta la banda gris de no activa y ofertas similares en la ficha. |
| 234 | P1 | Mostrar una vista previa real del CV a medida en la home | Pendiente en la web | Se puede montar una comparativa con un CV de ejemplo anonimizado y marcado como ejemplo. |
| 235 | P1 | Añadir una captura animada del panel de estado Pro | Pendiente en la web | Se puede añadir en /precios un mock del panel Pro con datos de ejemplo marcados como tal. |
| 236 | P2 | Crear una ilustración de marca propia para los 4 pasos | Pendiente en la web | Los 4 pasos usan círculos numerados; se pueden dibujar 4 iconos SVG propios en línea y rojo. |
| 237 | P2 | Unificar la iconografía en una sola librería y grosor | Pendiente en la web | Mezcla de emojis y Lucide; unificar en Lucide (ya instalado) con trazo 1,5 px. |
| 238 | P2 | Rediseñar la tabla 'a mano vs Jobersity' para móvil | Pendiente en la web | La comparativa es una rejilla de 2 columnas con ✕ y ✓ sin texto accesible; pasar a tarjetas apiladas en móvil. |
| 239 | P2 | Destacar visualmente el plan Pro sin exagerar | A medias | El Pro ya se distingue con fondo rojo y etiqueta de garantía; falta la etiqueta Recomendado si buscas activamente. |
| 240 | P1 | Dar un sello visual propio a la garantía de entrevista | A medias | La garantía usa el emoji 🛡️ con enlace a #garantia; falta un sello gráfico propio. |
| 241 | P1 | Mostrar 'sin cobros automáticos' como icono junto al precio | A medias | Bajo el precio sale el texto sin renovación automática; falta el icono de candado. Revisar si se pasa a suscripción. |
| 242 | P2 | Añadir la atribución 'Jobs by Adzuna' con diseño integrado | A medias | Jobs by Adzuna aparece como texto en cada tarjeta; falta un pie de lista con el logo en gris. |
| 243 | P1 | Crear un bloque de prueba social con datos verificables | A medias | La portada muestra entrevistas reales a partir de 10; hoy la base tiene 0, así que faltan datos reales. |
| 244 | P1 | Diseñar tarjetas de testimonio con foto, puesto y LinkedIn | Decisión de Carlos | Necesita usuarios reales que consientan nombre, foto y LinkedIn. |
| 245 | P1 | Añadir datos de empresa responsable en el footer | Hecho | El pie ya muestra Equinox Investment Group LLC, el email de contacto y el enlace a aviso legal. |
| 246 | P1 | Añadir microcopy de privacidad junto a la caja de subir CV | Falta servidor | La frase solo se envía a las que apruebes sería falsa hasta que exista el modo yo apruebo en el servidor. |
| 247 | P1 | Rediseñar la zona de arrastrar CV con estados visuales claros | A medias | Hay estado de arrastre y error de formato; faltan barra de progreso y estado de éxito con nombre de archivo claros. |
| 248 | P1 | Validar el pegado de URL de LinkedIn con feedback inmediato | Pendiente en la web | La URL de LinkedIn se valida al pulsar el botón; falta el check y aviso en vivo al pegar. |
| 249 | P2 | Añadir microinteracción de éxito al activar el agente | Pendiente en la web | Se puede añadir una animación breve de check y el resumen del primer paso al activar el agente. |
| 250 | P1 | Respetar prefers-reduced-motion en todas las animaciones | Hecho | index.css anula animaciones y transiciones con prefers-reduced-motion. |
| 251 | P2 | Limitar las animaciones de entrada a menos de 200 ms | Pendiente en la web | No hay tokens de movimiento; fijar duración máxima de 200 ms y curvas comunes. |
| 252 | P3 | Animar el contador de ofertas solo una vez y con datos reales | Hecho | El contador muestra la cifra real con actualizado hoy; solo faltaría la fecha en tooltip. |
| 253 | P2 | Revisar el espaciado vertical entre secciones de la home | Pendiente en la web | Las secciones usan py-16/md:py-20 de forma desigual; fijar un ritmo único en tokens. |
| 254 | P2 | Limitar el ancho de línea del texto a unos 70 caracteres | A medias | Las guías ya usan 68ch; falta limitar descripciones de oferta y legales. |
| 255 | P1 | Formatear la descripción de la oferta con estructura legible | A medias | La ficha separa bloques y listas y extrae Lo que piden; falta detectar responsabilidades y beneficios. |
| 256 | P1 | Añadir una barra de acción fija en la ficha de oferta móvil | Hecho | La ficha móvil ya tiene barra fija abajo con el botón de aplicar. |
| 257 | P1 | Crear una cabecera de ficha con logo, datos clave y fuente | A medias | La cabecera agrupa puesto, empresa, ubicación, modalidad, sueldo y fecha; faltan logo y la fuente en el bloque. |
| 258 | P1 | Mostrar el encaje real con desglose visual tras subir el CV | Falta servidor | El desglose de motivos del encaje lo tiene que calcular y guardar el matching del servidor. |
| 259 | P2 | Diseñar el indicador de encaje con colores accesibles | Pendiente en la web | Mostrar Alto, Medio o Bajo con texto y forma además del color en el panel. |
| 260 | P2 | Crear una cabecera visual distinta por landing de ciudad | Decisión de Carlos | Requiere fotos con licencia o ilustraciones por ciudad; decidir fuente y presupuesto. |
| 261 | P2 | Añadir un mini gráfico de sueldos en cada landing | Pendiente en la web | Los sueldos ya están en el cliente; se puede pintar un histograma sin outliers en cada landing. |
| 262 | P2 | Mostrar en cada landing las empresas que más contratan con sus logos | A medias | La landing ya cita en texto las empresas que más contratan; faltan enlaces y logos (logos dependen del servidor). |
| 263 | P2 | Diseñar migas de pan visibles y traducidas en landings y fichas | Hecho | Migas traducidas en landings y ficha, con BreadcrumbList en JSON-LD. |
| 264 | P1 | Igualar el diseño de cabecera entre home, landings y fichas | A medias | Landings, fichas y legales comparten SiteHeader; la portada usa su propia cabecera. |
| 265 | P2 | Rediseñar el selector de idioma con nombre nativo | A medias | El pie de la portada usa botones ES/EN y otras páginas llevan a la home; falta nombre nativo y página equivalente. |
| 266 | P1 | Revisar objetivos táctiles de 44 px en móvil | Pendiente en la web | Chips, enlaces del pie y botones pequeños no garantizan 44x44 px; revisar padding. |
| 267 | P2 | Hacer los chips del buscador desplazables en horizontal en móvil | Pendiente en la web | Los chips del buscador usan flex-wrap; pasar a fila con scroll horizontal y degradado en móvil. |
| 268 | P3 | Diseñar el FAQ como acordeón con animación y anclas | A medias | El FAQ ya es details/summary con icono que rota; faltan anclas compartibles por pregunta. |
| 269 | P2 | Rediseñar el footer en columnas con jerarquía clara | Hecho | El pie ya está en columnas Producto, Ofertas, Ayuda y Legal con logo, idioma y contacto. |
| 270 | P2 | Crear un diseño propio para la página /empresas | Pendiente en la web | Dar a /empresas una variante B2B más sobria reutilizando el mismo sistema. |
| 271 | P1 | Diseñar el panel con navegación lateral y estados por candidatura | A medias | El panel tiene pestañas y estados básicos; falta menú lateral. Estados abierta o respondida necesitan servidor. |
| 272 | P1 | Añadir una línea de tiempo visual por candidatura en el panel | Falta servidor | Hitos como email abierto o respuesta requieren seguimiento y eventos guardados en el servidor. |
| 273 | P2 | Mostrar el consumo del plan Gratis con barra de progreso | A medias | Ya hay barra de candidaturas del mes; falta la del asistente diario. |
| 274 | P1 | Diseñar el panel en móvil como lista con tarjetas | Pendiente en la web | Pasar el panel móvil a tarjetas con acción principal y barra inferior. |
| 275 | P3 | Diseñar notificaciones toast coherentes en el panel | Pendiente en la web | Existe el componente toast de shadcn sin usar; el admin tiene uno propio. Unificar variantes. |
| 276 | P1 | Crear una plantilla de email transaccional con la marca | Falta servidor | Las plantillas de email se envían desde Supabase y Resend, fuera del repo. |
| 277 | P1 | Diseñar el email de 'tienes una entrevista' como momento destacado | Falta servidor | Requiere detectar la entrevista y enviar el email desde el servidor. |
| 278 | P2 | Enviar un resumen semanal visual de actividad del agente | Falta servidor | Resumen semanal necesita cron y envío de emails en el servidor. |
| 279 | P2 | Asegurar que los emails se ven bien en modo oscuro | Falta servidor | Depende de las plantillas de email del servidor; probar en Gmail, Outlook y Apple Mail. |
| 280 | P2 | Configurar BIMI con el logo para los emails de Jobersity | Falta acceso de Carlos | Necesita DNS de Cloudflare, DMARC estricto y certificado VMC de pago para Gmail. |
| 281 | P1 | Diseñar plantillas del CV a medida con aspecto profesional | Falta servidor | El PDF que llega al reclutador y la elección de plantilla se generan en el servidor. |
| 282 | P1 | Garantizar que el PDF del CV es compatible con ATS | Falta servidor | La generación del PDF para el envío está en el servidor; la página /cv solo imprime. |
| 283 | P1 | Evitar marcas de Jobersity dentro del CV enviado al reclutador | Hecho | La página /cv no incluye marca de Jobersity en el documento; comprobar también el PDF del servidor. |
| 284 | P1 | Permitir previsualizar el CV a medida antes de enviarlo | Falta servidor | Aprobar antes de enviar necesita el estado ready del modo yo apruebo y diff guardado. |
| 285 | P2 | Diseñar la carta de presentación Pro con el mismo estilo que el CV | Falta servidor | La carta Pro la genera el servidor; aplicar allí la misma plantilla que el CV. |
| 286 | P2 | Nombrar los PDF del CV de forma profesional | A medias | /cv propone Nombre_Apellido_CV_Empresa al guardar; falta el nombre del adjunto que envía el servidor. |
| 287 | P1 | Rediseñar la página /nota-cv con un informe visual | A medias | La nota ya usa indicador circular y tarjetas; falta descargar el informe. |
| 288 | P3 | Generar una imagen compartible con la nota del CV | Pendiente en la web | Se puede generar en el Worker una OG con la nota y el logo sin datos personales. |
| 289 | P1 | Crear imagen OG dinámica para cada ficha de oferta | Pendiente en la web | El Worker ya pinta HTML por oferta; falta generar la imagen OG al vuelo. |
| 290 | P1 | Limpiar espacios y mayúsculas en títulos de oferta antes de pintarlos | Hecho | clean.ts recorta espacios y pasa MAYÚSCULAS a formato título en tarjetas, fichas y JSON-LD. |
| 291 | P2 | Optimizar imágenes con AVIF, tamaños responsive y lazy loading | Hecho | Imágenes en WebP/AVIF responsive (auditoría 421); aplicar el mismo patrón a imágenes nuevas. |
| 292 | P1 | Eliminar saltos de layout en el hero y las listas | A medias | Auditoría 426 parcial: falta reservar altura para contador y tarjetas que cargan por JS y medir CLS. |
| 293 | P1 | Añadir un estilo de foco visible en toda la web | Hecho | index.css define :focus-visible con anillo rojo de 2 px en toda la web. |
| 294 | P3 | Crear una guía de marca pública en /marca | Decisión de Carlos | Publicar logos y normas de uso exige decidir antes la identidad de marca. |
| 295 | P2 | Definir una guía de tono visual de confianza y sobriedad | Decisión de Carlos | La guía de tono la tiene que validar Carlos como criterio de marca. |
| 296 | P2 | Crear una librería de componentes compartida para todas las plantillas | Pendiente en la web | No hay librería propia: botones, chips y tarjetas se repiten inline. Extraer componentes compartidos. |
| 297 | P3 | Diseñar una tarjeta compartible de entrevista conseguida | Pendiente en la web | Se puede generar la tarjeta en el cliente o Worker cuando el usuario marca una entrevista. |
| 298 | P3 | Crear una mascota o símbolo del agente nocturno coherente con la marca | Decisión de Carlos | Crear una mascota es una decisión creativa y de marca de Carlos. |
| 299 | P2 | Diseñar un modo de alta legibilidad con texto grande y contraste reforzado | Pendiente en la web | Se puede añadir un interruptor que suba tamaño y contraste guardado en el navegador. |

## Home, onboarding y conversión

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 300 | P0 | Hacer visible la caja de LinkedIn/CV desde el primer frame en móvil | Hecho | La caja de subir CV ya se pinta sin animación de entrada (ola de hoy). |
| 301 | P0 | Reescribir el hero para usar "mientras duermes" una sola vez | Hecho | H1 con la promesa y la caja titulada Sube tu CV o pega tu LinkedIn; la frase solo vuelve en el cierre final. |
| 302 | P0 | Traducir la interfaz de la ficha de oferta al idioma de llegada | Hecho | La ficha /oferta ya sale en el idioma del visitante (hecho hoy). |
| 303 | P0 | Verificar que el chip "Camarero" de la home lleva a resultados reales | Hecho | Ya existen landings de camarero con 8+ ofertas reales y el chip lanza una búsqueda con resultados. |
| 304 | P0 | Mostrar la fecha de actualización junto a "70.590 ofertas activas" | A medias | Muestra actualizado hoy, pero sin hora; falta que la API devuelva la hora real del último recuento y pintarla. |
| 305 | P1 | Explicar en el subtítulo los 3 hechos que hace el agente | Hecho | El subtítulo ya dice que busca ofertas, prepara candidatura a medida, la envía con permiso y tú vas a la entrevista. |
| 306 | P1 | Añadir bajo el CTA una línea de garantías de fricción | A medias | Bajo la caja hay Gratis, Sin tarjeta, Listo en 2 min; falta Hasta 10 al mes. Tú apruebas cada envío requiere modo aprobación. |
| 307 | P1 | Mostrar un ejemplo real de CV adaptado antes y después en la home | Pendiente en la web | No existe; se puede maquetar un visor antes/después con un CV ficticio marcado como ejemplo. |
| 308 | P1 | Añadir una vista previa del email que recibe el reclutador | Pendiente en la web | No hay vista previa del email; se puede maquetar en home o /como-aplicamos con el formato real que usa el equipo. |
| 309 | P1 | Dejar elegir modo de envío: automático o con aprobación previa | Falta servidor | Aprobar cada envío necesita un estado nuevo en la base (cartas en ready hasta que el usuario pulse). |
| 310 | P1 | Publicar cifras reales de resultados con su metodología | Falta servidor | La home solo pinta entrevistas con 10 o más; tasa de respuesta y envíos verificables necesitan métricas del backend. |
| 311 | P1 | Mostrar logos solo de empresas cuyas ofertas están hoy en el índice | Pendiente en la web | Se puede rotar nombres o logos de empresas con ofertas activas del índice, sin sugerir partnership. |
| 312 | P1 | Crear un programa de testimonios verificados con consentimiento | Decisión de Carlos | Necesita usuarios reales con entrevista que firmen la reseña y den consentimiento. |
| 313 | P1 | Integrar reseñas de una plataforma externa como Trustpilot | Falta acceso de Carlos | El enlace a reseñas ya lee VITE_REVIEWS_URL; falta cuenta Trustpilot y el email de petición es del servidor. |
| 314 | P1 | Añadir página "Cómo funciona por dentro" con fuentes de ofertas | A medias | /como-aplicamos ya cita Adzuna y otras fuentes; falta explicar cómo se obtiene el email del reclutador y la frecuencia. |
| 315 | P1 | Validar la URL de LinkedIn en vivo mientras se pega | A medias | Valida el formato al enviar y al pegar arranca solo; falta el check verde o aviso en vivo mientras se escribe. |
| 316 | P1 | Mostrar progreso por pasos al analizar el perfil o CV | Hecho | La espera ya muestra pasos (Leyendo experiencia, Detectando puestos, Buscando ofertas) y barra de progreso. |
| 317 | P1 | Permitir arrastrar y soltar el CV y hacer foto del CV en móvil | A medias | Arrastrar y soltar ya funciona; la foto del CV con cámara necesita OCR en el servidor. |
| 318 | P1 | Ofrecer alternativa para quien no tiene CV ni LinkedIn | Falta servidor | Generar un CV base con 6 preguntas necesita IA del servidor y guardar el CV creado. |
| 319 | P1 | Mostrar antes de registrarse 5 ofertas reales que encajan con el CV | A medias | Se enseñan las primeras ofertas con encaje, pero después de pedir el email; cambiar el orden es decisión de embudo. |
| 320 | P1 | Enseñar la nota del CV como gancho dentro del flujo principal | Pendiente en la web | Reutilizar la llamada de /nota-cv tras subir el CV en la home y mostrar nota y 3 mejoras en el flujo. |
| 321 | P1 | Mostrar qué datos se han extraído del CV y dejar corregirlos | A medias | Se muestran puesto, nivel, años y ciudad detectados, pero no se pueden corregir; guardar correcciones es del servidor. |
| 322 | P1 | Guardar el CV subido aunque el usuario no termine el registro | Hecho | El progreso y el id del lead se guardan en el navegador y el flujo se retoma al volver. |
| 323 | P1 | Añadir login con Google en un clic | Falta servidor | No hay cuentas con login, el acceso es por enlace; requiere Supabase Auth y cliente OAuth de Google. |
| 324 | P1 | Añadir Sign in with Apple para usuarios de iPhone | Falta servidor | Requiere sistema de cuentas, cuenta Apple Developer y gestionar el reenvío del correo oculto. |
| 325 | P1 | Añadir login con LinkedIn que importe el perfil automáticamente | Falta servidor | Requiere Supabase Auth con OpenID de LinkedIn y app de LinkedIn; hoy no hay cuentas con login. |
| 326 | P1 | Usar enlace mágico por email en vez de contraseña | A medias | La página /acceso ya pide el email; falta la función jb_panel_link_request que envía el enlace. |
| 327 | P1 | Pedir solo email en el registro y el resto después | Pendiente en la web | Hoy se piden nombre, email y WhatsApp juntos; se puede dejar solo el email y pedir el resto en el panel. |
| 328 | P1 | Pedir WhatsApp solo cuando el usuario active avisos por ese canal | Pendiente en la web | El WhatsApp es opcional pero está en el primer paso; moverlo al momento de activar avisos por WhatsApp. |
| 329 | P1 | Crear onboarding de 5 preguntas con una por pantalla | A medias | Hay pasos con barra y chips de puesto, sueldo y modalidad; tipo de contrato e idiomas necesitan campos en el servidor. |
| 330 | P1 | Preguntar qué empresas o sectores excluir | Falta servidor | Lista de empresas excluidas por usuario necesita campo nuevo y filtro en el matching del servidor. |
| 331 | P2 | Dejar fijar un tope diario de candidaturas | Falta servidor | El tope diario de envíos lo tiene que respetar la cola de envío del servidor. |
| 332 | P2 | Preguntar disponibilidad para entrevistas en el onboarding | Falta servidor | Guardar franjas de disponibilidad y usarlas en el aviso de entrevista es del servidor. |
| 333 | P1 | Mostrar un resumen "Así trabajará tu agente" al final del onboarding | Pendiente en la web | Antes de Activar se puede pintar un resumen con puesto, ciudades y sueldo, que ya están en el cliente. |
| 334 | P2 | Permitir saltar preguntas con valores sugeridos desde el CV | A medias | Los puestos se sugieren desde el CV; ciudad, nivel e idiomas no se rellenan solos por defecto. |
| 335 | P1 | Enviar la primera candidatura de ejemplo en los primeros 60 segundos | Falta servidor | Preparar al instante un CV adaptado a la mejor oferta y pedir aprobación necesita el agente y estado de aprobación. |
| 336 | P1 | Mostrar un panel vacío útil, nunca una pantalla en blanco | A medias | El panel vacío ya explica el progreso; faltan ofertas en cola, próximos pasos y la nota del CV. |
| 337 | P1 | Enviar email de bienvenida con las 3 primeras ofertas encontradas | Falta servidor | El email de bienvenida con ofertas y botón de aprobar lo envía el servidor con Resend. |
| 338 | P1 | Medir el tiempo hasta el primer valor como métrica principal | Falta acceso de Carlos | Los eventos del embudo ya se registran; falta el ID de Clarity o GA4 para medir el tiempo hasta el primer valor. |
| 339 | P1 | Escribir con letra clara las condiciones de la garantía de entrevista | Hecho | La garantía ya define qué cuenta como entrevista, cómo se reclama y el plazo de 10 días laborables. |
| 340 | P1 | Explicar "sin cobros automáticos" con el flujo real de renovación | A medias | Ya dice sin renovación automática; falta mostrar el flujo de recordatorio y pago manual, y el recordatorio es del servidor. |
| 341 | P1 | Crear una página /precios independiente y enlazada en el menú | Hecho | Existe /precios (y /pricing) con tabla, garantía y FAQ de pago, enlazada en el menú. |
| 342 | P1 | Añadir tabla comparativa Gratis vs Pro fila a fila | Hecho | /precios ya tiene la tabla Gratis vs Pro fila a fila con checks y límites. |
| 343 | P2 | Mostrar el coste por candidatura del plan Pro | Decisión de Carlos | Se descartó por confundir con candidaturas ilimitadas; Carlos debe decidir si lo quiere. |
| 344 | P2 | Mostrar precios en moneda local según país | Falta acceso de Carlos | Mostrar el importe exacto en libras, dólares o pesos depende de configurar precios por moneda en Stripe. |
| 345 | P2 | Ofrecer una semana Pro de prueba al alcanzar el límite gratis | Falta servidor | Dar 7 días de Pro al agotar el cupo necesita activar y caducar el Pro en la base de datos. |
| 346 | P2 | Indicar métodos de pago aceptados con iconos en precios | Falta acceso de Carlos | Los métodos dependen de lo que se active en Stripe (Apple Pay, Google Pay, Bizum); hoy el pago es Wise. |
| 347 | P2 | Mostrar factura con datos fiscales de Equinox Investment Group LLC | Decisión de Carlos | Hace falta confirmar los datos fiscales de la LLC y quién emite la factura antes de mostrarlo. |
| 348 | P1 | Ampliar la FAQ de 7 a unas 15 preguntas basadas en objeciones reales | A medias | La FAQ ya tiene 11 preguntas (empresa actual, revisar, países, cancelar); falta qué pasa si me responden y otras. |
| 349 | P1 | Responder en la FAQ cómo se consigue el email del reclutador | Decisión de Carlos | Explicar la fuente del email del reclutador exige confirmar el proceso real y la base legal con Carlos. |
| 350 | P1 | Responder si el envío parece spam o hecho por un bot | Pendiente en la web | Añadir a la FAQ y a /como-aplicamos que cada email es único y firmado por el candidato, con un ejemplo. |
| 351 | P2 | Marcar la FAQ con FAQPage en JSON-LD solo en el HTML servido | Hecho | El prerender ya mete la FAQ en el HTML servido con JSON-LD FAQPage. |
| 352 | P2 | Colocar respuestas a objeciones junto a cada CTA, no solo en la FAQ | A medias | Solo el CTA principal lleva microlínea (Tu CV no se publica); faltan en precios, final y fichas. |
| 353 | P1 | Añadir un bloque de privacidad del CV visible en el hero | A medias | Hay una línea Tu CV no se publica con enlace; faltan los tres puntos: dónde se guarda, quién lo ve, cómo borrarlo. |
| 354 | P1 | Dar un botón "Borrar mi CV y mis datos" accesible desde el panel | A medias | El panel ya tiene Borrar mi cuenta y todos mis datos; falta la confirmación por email, que es del servidor. |
| 355 | P2 | Ocultar teléfono y dirección del CV enviado si el usuario lo elige | Falta servidor | Anonimizar teléfono y dirección en el PDF enviado lo hace la generación del CV en el servidor. |
| 356 | P1 | Mostrar quién está detrás de Jobersity con razón social y contacto | Hecho | /sobre-nosotros y el pie ya muestran Equinox Investment Group LLC y el contacto hello@. |
| 357 | P1 | Mostrar un historial de cada envío con CV, destinatario y fecha | Falta servidor | Registrar a quién, cuándo y qué archivo se envió necesita auditoría de envíos en la base. |
| 358 | P2 | Resumir la política de privacidad en 5 líneas antes del texto legal | Pendiente en la web | Añadir un resumen de 5 líneas al inicio de /privacidad y enlazarlo desde la caja de subida. |
| 359 | P1 | Sacar la sección de casas de RealHunt de la home | Hecho | La sección de RealHunt ya no está en la home. |
| 360 | P2 | Mostrar RealHunt solo a quien elige trabajo remoto en el onboarding | Pendiente en la web | Mostrar el componente RealHomes en el paso final solo si eligió remoto; en el email sería del servidor. |
| 361 | P2 | Medir con Clarity si la sección RealHunt reduce el clic en CTA | Falta acceso de Carlos | La sección ya se retiró; medir con Clarity requiere pegar el ID de Clarity en la config. |
| 362 | P1 | Usar un único verbo de CTA en toda la home | Pendiente en la web | Conviven Sube tu CV, Empezar gratis y Activar mi agente; unificar el texto en hero, precios y cierre. |
| 363 | P1 | Añadir un CTA fijo en móvil al hacer scroll | Hecho | Ya hay barra fija inferior en móvil con Sube tu CV gratis que aparece al salir del flujo. |
| 364 | P1 | Hacer que el CTA de las landings lleve el puesto y ciudad precargados | A medias | Las landings ya pasan puesto y modalidad (?role, ?mode); falta precargar la ciudad. |
| 365 | P1 | Cambiar el CTA de la ficha de oferta por "Postular con mi CV adaptado" | A medias | El botón dice Que mi agente aplique y precarga el puesto; falta el texto con CV adaptado y ligar esa oferta concreta. |
| 366 | P2 | Poner un CTA de cierre tras la tabla "a mano vs Jobersity" | Pendiente en la web | Añadir un botón justo debajo de la tabla A mano vs Jobersity. |
| 367 | P2 | Mantener el buscador "Pruébalo sin registrarte" como CTA secundario | Hecho | El buscador sin registro va en sección aparte bajo el hero, separado de la caja principal. |
| 368 | P1 | Montar experimentos A/B con Zaraz y un flag en Supabase | Falta acceso de Carlos | Requiere acceso a Cloudflare Zaraz o asignar variante en el Worker; los eventos ya se registran con track. |
| 369 | P2 | Probar H1 orientado a resultado frente a H1 orientado a ahorro de tiempo | Falta acceso de Carlos | Depende del montaje A/B con Zaraz o la herramienta elegida; los textos son triviales. |
| 370 | P2 | Probar CTA LinkedIn primero frente a subir CV primero | Falta acceso de Carlos | Depende del montaje A/B; la métrica de inicio de subida ya existe como evento. |
| 371 | P3 | Probar mostrar u ocultar el contador de ofertas en el hero | Falta acceso de Carlos | Depende del montaje A/B con Zaraz o similar; el contador ya se puede ocultar por variante. |
| 372 | P2 | Probar la garantía en el hero frente a solo en precios | Falta acceso de Carlos | Depende del montaje A/B; la garantía ya está como sello en el hero y en precios. |
| 373 | P3 | Probar precio anual o trimestral frente a solo mensual | Decisión de Carlos | Requiere decidir precio y descuento trimestral y crearlo en el sistema de pago. |
| 374 | P1 | Enviar email a quien subió CV pero no activó el agente | Falta servidor | El email a las 2 horas a quien no activó lo envía un cron del servidor. |
| 375 | P1 | Guardar el progreso del onboarding y reanudarlo al volver | Hecho | El onboarding guarda el paso y las respuestas en el navegador y se retoma donde se dejó. |
| 376 | P3 | Mostrar un aviso de salida suave solo en escritorio | Pendiente en la web | Aviso de salida en escritorio con enlace a /nota-cv; enviar la nota por email sería del servidor. |
| 377 | P2 | Recuperar a quien abandona en la pantalla de pago | Falta servidor | El email a las 24 horas a quien abandona el pago necesita evento de checkout y cron en el servidor. |
| 378 | P2 | Reactivar usuarios gratis inactivos con nuevas ofertas | Falta servidor | Reactivar a los 14 días con ofertas nuevas es un cron de emails del servidor. |
| 379 | P1 | Avisar en la candidatura 8 de 10 que se acerca el límite gratis | Pendiente en la web | El panel ya cuenta X de 10; añadir aviso al llegar a 8 con resumen. El email del aviso sería del servidor. |
| 380 | P1 | Mostrar en el panel las ofertas que Pro habría enviado este mes | A medias | Al agotar el cupo el panel dice cuántas ofertas esperan; falta listarlas. |
| 381 | P2 | Ofrecer la carta de presentación a medida como muestra gratis | Falta servidor | Generar la carta Pro en la primera candidatura gratis lo decide el agente del servidor. |
| 382 | P2 | Mostrar el límite del asistente IA con contador visible | A medias | El asistente explica 12 al día y 80 en Pro; falta el contador de usos restantes, que debe dar el servidor. |
| 383 | P2 | Enviar resumen semanal con resultados y comparativa Pro | Falta servidor | El resumen semanal con envíos, aperturas y respuestas es un email programado del servidor. |
| 384 | P1 | Instrumentar el embudo completo con eventos nombrados | Falta acceso de Carlos | Los eventos del embudo ya están nombrados; falta el ID de GA4 o similar para ver caídas por paso. |
| 385 | P3 | Mover "Para empresas" del footer a un enlace discreto en el menú | A medias | Empresas ya está en la cabecera de las páginas internas, pero la cabecera propia de la home no lo tiene. |
| 386 | P2 | Añadir microcopia de tiempo estimado en cada paso | A medias | Hay Listo en 2 minutos y Paso X de Y; falta el tiempo estimado en cada paso del onboarding. |
| 387 | P2 | Mostrar en el hero los países donde el agente busca hoy | Pendiente en la web | Pintar en el hero los países con ofertas en el índice; si la API no da el desglose, calcularlo en el build. |
| 388 | P2 | Añadir ilustraciones o capturas reales del panel en los 4 pasos | Decisión de Carlos | Faltan capturas reales del panel, del CV generado y del aviso de WhatsApp aprobadas por Carlos. |
| 389 | P3 | Comprobar que el CTA principal mide al menos 48 px de alto en móvil | Pendiente en la web | El botón Empezar de LinkedIn y algunos chips miden menos de 48 px; subir altura en móvil. |
| 390 | P3 | Usar el nombre del usuario en el panel y en los avisos | A medias | El panel ya saluda con el nombre; los avisos por email los personaliza el servidor. |
| 391 | P3 | Añadir enlace a la nota del CV en el 404 y en páginas sin resultados | A medias | La 404 ya enlaza a la nota del CV; falta en las páginas de empleo sin resultados. |
| 392 | P2 | Celebrar la primera entrevista con un mensaje y petición de reseña | Pendiente en la web | Mensaje de felicitación al marcar entrevista en el panel; pedir reseña verificada requiere cuenta de reseñas. |
| 393 | P2 | Revisar la home con lector de pantalla y navegación por teclado | A medias | Ya hay aria-label, foco y aria-live; falta la revisión manual con lector de pantalla y teclado. |
| 394 | P3 | Añadir un vídeo de 30 segundos mostrando el flujo completo | Decisión de Carlos | Hace falta grabar el vídeo con el producto real; decisión y producción de Carlos. |
| 395 | P2 | Permitir empezar enviando el CV por WhatsApp o email | Falta servidor | Un buzón cv@ o número de WhatsApp que cree la cuenta necesita ingesta en el servidor y cuentas de Resend o WhatsApp. |
| 396 | P2 | Mostrar en la home un contador de candidaturas enviadas ayer con su método | Falta servidor | Contar candidaturas enviadas ayer y exponerlo necesita una función nueva en la base. |
| 397 | P2 | Añadir una ruta clara para empresas en la cabecera de la home | A medias | Las páginas internas ya llevan Empresas en la cabecera; la home tiene cabecera propia sin ese enlace. |
| 398 | P1 | Explicar en una línea qué pasa si no quiero que apliquen por mí | Pendiente en la web | Sin activar Aplicad por mí ya solo hay sugerencias; falta explicarlo en una línea en la home. |
| 399 | P3 | Pedir referencias laborales opcionales y adjuntarlas cuando la oferta las valore | Falta servidor | Guardar referencias con consentimiento y que el agente las use según el sector es del servidor. |

## Búsqueda, listados y ofertas

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 400 | P0 | Servir title, canonical y meta description propios de cada ficha /oferta/<id> en el HTML | Hecho | El Worker pone title, description, canonical, og y JobPosting en cada /oferta; falta publicarlo con el OK de Carlos |
| 401 | P0 | Limpiar nombres de empresa con prefijos numéricos y sufijos redundantes | Hecho | cleanCompany en src/lib/clean.ts quita códigos, S.L. y Company duplicados |
| 402 | P0 | Reclasificar ofertas por categoría con un clasificador sobre título y descripción | A medias | Diccionario multilingüe separa puesto y Otras ofertas; faltan clasificador con embeddings y revisión manual en servidor |
| 403 | P0 | Ordenar los listados por fecha de publicación descendente por defecto | Hecho | rankJobs ordena por frescura (7/21 días) y las más recientes primero |
| 404 | P0 | Generar la meta description de la oferta con un resumen limpio en minúsculas | Hecho | Meta description con Puesto en Empresa (Ciudad) y snippet limpio sin mayúsculas; podría añadir sueldo y antigüedad |
| 405 | P0 | Marcar las ofertas caducadas y devolver 410 o noindex tras 30 días | A medias | Worker da 410 y noindex >60 días; la página cerrada no lista similares y validThrough es fijo a 60 días |
| 406 | P1 | Añadir validThrough, baseSalary y employmentType completos al JSON-LD JobPosting | Hecho | JobPosting con validThrough, baseSalary con moneda y unidad, employmentType, TELECOMMUTE y applicantLocationRequirements |
| 407 | P1 | Crear un sitemap de ofertas activas con lastmod real | Hecho | sitemap-offers.xml con ofertas activas y lastmod real dentro del índice de sitemaps |
| 408 | P1 | Corregir el contador de ofertas de cada landing para que coincida con la lista | Pendiente en la web | El texto cuenta todas las ofertas pero la lista corta en 40 sin paginación; unificar contador y lista |
| 409 | P1 | Implementar autocompletado de puestos con sinónimos en varios idiomas | Pendiente en la web | Ya hay diccionario de sinónimos en clean.ts; falta la caja de autocompletado de puestos en el buscador |
| 410 | P1 | Implementar autocompletado mundial de ubicaciones con GeoNames | A medias | CitySearch usa Photon y Open-Meteo mundial con nombre traducido; falta el número de ofertas por lugar |
| 411 | P1 | Añadir 'Remoto' y 'Cerca de mí' como opciones fijas en el campo Dónde | Pendiente en la web | Añadir opciones fijas Remoto, Remoto en mi país y Cerca de mí con geolocalización del navegador |
| 412 | P1 | Añadir radio de distancia configurable a la búsqueda por ciudad | Falta servidor | El radio por ciudad necesita coordenadas y búsqueda geográfica en Supabase (BACKEND.md punto 4) |
| 413 | P1 | Activar búsqueda semántica con embeddings sobre las ofertas | Falta servidor | Necesita pgvector, embeddings de ofertas y una función de búsqueda en Supabase |
| 414 | P1 | Tolerar errores tipográficos en el buscador | Falta servidor | Búsqueda difusa con pg_trgm y sugerencia Quizás quisiste decir en la función de búsqueda |
| 415 | P1 | Mostrar una página de cero resultados útil con alternativas | A medias | Sin resultados ofrece remoto, cualquier sitio, otros puestos y alerta; falta quitar filtros uno a uno con su conteo |
| 416 | P1 | Crear la página de resultados /empleos con URL compartible por parámetros | A medias | Landings por slug con filtros en la URL (?modo, ?dias, ?orden); falta /empleos?q=&l= para búsqueda libre |
| 417 | P1 | Añadir filtro de sueldo mínimo con slider y moneda local | A medias | Hay campo de sueldo mínimo anual en la moneda de las ofertas y filtro Con sueldo; faltan slider y conteo sin sueldo |
| 418 | P1 | Normalizar todos los sueldos a anual bruto y a la moneda del usuario | A medias | annualSalary ya pasa a anual; falta mostrar el equivalente en la moneda del usuario con tipo de cambio diario |
| 419 | P1 | Añadir filtro de modalidad Remoto, Híbrido y Presencial | A medias | Filtro Solo remoto y Presencial; falta detectar Híbrido, selección múltiple y conteos |
| 420 | P1 | Distinguir remoto mundial de remoto restringido a país o región | A medias | remoteScope distingue mundial de según país; falta extraer la restricción concreta (solo UE, solo España) |
| 421 | P2 | Añadir filtro por zona horaria compatible | Falta servidor | Extraer la zona horaria del texto de cada oferta al importarla y guardarla en la base |
| 422 | P1 | Añadir filtro por idioma de trabajo requerido | Falta servidor | Detectar idioma de la oferta e idiomas exigidos al importar y guardarlos como campos filtrables |
| 423 | P1 | Añadir filtro de patrocinio de visado y ayuda a la reubicación | Falta servidor | Extraer visado y reubicación del texto al importar; luego filtro y etiqueta en la web |
| 424 | P1 | Añadir filtro de tipo de contrato | A medias | La ficha muestra job_type; falta taxonomía común de contrato en la importación y el filtro |
| 425 | P1 | Añadir filtro de seniority | Hecho | Filtro de nivel (prácticas a lead) deducido del título con levelOf; no usa años de experiencia |
| 426 | P1 | Añadir filtro de fecha de publicación | Hecho | Filtro 24 h, semana y mes con chip Última semana; falta solo la opción de 3 días |
| 427 | P2 | Añadir filtro por empresa con autocompletado | A medias | Se pueden ocultar empresas por texto; falta buscador de empresas con autocompletado, incluir y conteos |
| 428 | P2 | Añadir filtro por tamaño de empresa | Falta servidor | Necesita enriquecer empresas con tamaño desde una fuente de datos externa y guardarlo en la base |
| 429 | P2 | Añadir filtro por sector de la empresa | Falta servidor | Necesita sector de empresa enriquecido y guardado en la base, independiente de la categoría |
| 430 | P2 | Añadir opción para excluir agencias de selección y ETTs | Falta servidor | Marcar agencias y ETTs al importar (lista de intermediarios) para poder ocultarlas |
| 431 | P1 | Añadir filtro 'Con email directo del reclutador' | Falta servidor | El dato de email del reclutador está en el backend; hay que exponerlo como campo filtrable |
| 432 | P1 | Mostrar chips de filtros activos con botón para quitar cada uno | Hecho | Chips de filtros activos con quitar cada uno y Quitar todos encima de la lista |
| 433 | P2 | Mostrar el número de resultados junto a cada opción de filtro | Pendiente en la web | Calcular conteos por opción de filtro sobre la lista ya cargada y mostrarlos en cada faceta |
| 434 | P1 | Crear un panel de filtros a pantalla completa en móvil | Pendiente en la web | Hoja inferior de filtros en móvil con botón Filtros (N) y Ver N ofertas |
| 435 | P1 | Añadir ordenación por relevancia, fecha, sueldo y encaje | A medias | Orden por recientes y sueldo; faltan relevancia y encaje (este último necesita CV y servidor) |
| 436 | P1 | Agrupar ofertas duplicadas publicadas en varias fuentes | Falta servidor | Deduplicar entre fuentes por empresa, título y texto al importar y guardar el grupo |
| 437 | P1 | Rediseñar la tarjeta de oferta con los datos que deciden el clic | A medias | Tarjeta con título, empresa, lugar, remoto, sueldo y antigüedad; faltan logo y etiquetas de visado o idioma |
| 438 | P2 | Mostrar logos de empresa en tarjetas y fichas | Falta servidor | Hace falta el dominio de cada empresa y caché de logos en R2; las iniciales de respaldo sí son solo web |
| 439 | P2 | Mostrar antigüedad relativa de la oferta en lugar de fecha cruda | A medias | Muestra hace N días y Nueva (<2 días); faltan horas, fecha exacta en tooltip y Nueva a 24 h |
| 440 | P2 | Añadir paginación con URLs indexables y scroll cómodo en móvil | Pendiente en la web | La lista corta en 40 sin paginar; añadir ?page=2 rastreable y Cargar más que actualice la URL |
| 441 | P1 | Conservar la posición del listado al volver de una ficha | Hecho | Volver atrás recupera la posición del listado y los filtros viven en la URL |
| 442 | P2 | Añadir vista de mapa de resultados | Falta servidor | Las ofertas no traen coordenadas; hay que geocodificarlas en el backend antes del mapa MapLibre |
| 443 | P3 | Mostrar tiempo de desplazamiento estimado a la oferta | Decisión de Carlos | Pedir la dirección y pagar una API de rutas; la auditoría lo descartó (172) |
| 444 | P1 | Permitir guardar búsquedas con nombre | Falta servidor | Guardar búsquedas con nombre en una tabla de Supabase y listarlas en el panel |
| 445 | P1 | Crear alertas de empleo por email con frecuencia elegible | A medias | Formulario Avisarme por email en landings; falta el envío diario o semanal y la baja en el servidor |
| 446 | P2 | Ofrecer alertas por WhatsApp para ofertas de alto encaje | Falta servidor | Aviso por WhatsApp al entrar oferta con >85 % de encaje, desde el agente en Supabase |
| 447 | P1 | Permitir crear una alerta sin registro solo con email | A medias | Ya se pide solo email en landings; falta la doble confirmación y el envío en el servidor |
| 448 | P1 | Añadir favoritos con un icono de guardar en cada tarjeta | A medias | Favoritos en el navegador con lista Guardadas; falta sincronizar en Supabase y avisar si caduca |
| 449 | P2 | Permitir comparar hasta 3 ofertas lado a lado | Pendiente en la web | Tabla comparativa de hasta 3 ofertas guardadas con sueldo, modalidad, contrato y requisitos |
| 450 | P2 | Permitir ocultar ofertas y empresas que no interesan | A medias | Ocultar por palabras o empresas existe; falta botón No me interesa por oferta y que alimente el ranking |
| 451 | P1 | Marcar visualmente ofertas vistas y ya aplicadas | A medias | Etiqueta Vista y título atenuado hechos; falta Enviado por tu agente cruzando con las candidaturas del lead |
| 452 | P1 | Añadir resumen IA de la oferta en 3-5 puntos al inicio de la ficha | Falta servidor | Resumen IA cacheado por oferta e idioma generado en el servidor |
| 453 | P2 | Traducir la descripción de la oferta al idioma del usuario bajo demanda | Falta servidor | Traducción bajo demanda con IA y caché en el servidor |
| 454 | P1 | Destacar requisitos obligatorios frente a deseables en la ficha | A medias | Caja Lo que piden y Se valora por reglas; falta extracción con IA de años, estudios e idiomas |
| 455 | P1 | Marcar qué requisitos cumple el CV del usuario en la ficha | Falta servidor | Cruzar requisitos con el CV necesita el perfil del lead y IA del servidor |
| 456 | P1 | Explicar el cálculo del % de encaje con un desglose | Falta servidor | El desglose del % de encaje depende del cálculo del agente en Supabase |
| 457 | P2 | Mostrar sueldo de mercado cuando la oferta no lo publica | Falta servidor | Estimar horquilla con datos agregados por puesto, ciudad y nivel en la base |
| 458 | P2 | Comparar el sueldo de la oferta con la mediana del puesto | Pendiente en la web | Comparar con la mediana de ofertas parecidas ya cargables con searchJobs y mostrar el indicador |
| 459 | P3 | Mostrar el sueldo neto aproximado por país | Pendiente en la web | Calculadora orientativa de neto con tablas fiscales por país y aviso de aproximación |
| 460 | P1 | Añadir bloque de información de empresa en la ficha | Falta servidor | Requiere datos de empresa (sector, tamaño, sede) y páginas /empresa generadas desde la base |
| 461 | P1 | Mostrar ofertas similares al final de la ficha | A medias | Ficha muestra 5 ofertas parecidas por título y lugar; faltan embeddings y mostrarlas arriba en las cerradas |
| 462 | P2 | Mostrar más ofertas de la misma empresa en la ficha | Pendiente en la web | Bloque Otras ofertas en esta empresa con una búsqueda por nombre de empresa en la ficha |
| 463 | P1 | Hacer fijo el botón de aplicar en móvil | Hecho | Barra fija en móvil con Que mi agente aplique en la ficha; falta añadir guardar a la barra |
| 464 | P1 | Separar claramente 'Aplicar con Jobersity' de 'Ver oferta original' | Hecho | Dos botones separados: Que mi agente aplique y Ver la oferta original |
| 465 | P1 | Indicar el uso del cupo gratuito al aplicar | Pendiente en la web | Leer el cupo del lead guardado en el navegador y mostrar Te quedan N de 10 junto a aplicar |
| 466 | P2 | Añadir botones de compartir oferta con enlace limpio | A medias | WhatsApp, LinkedIn y copiar enlace con OG por oferta en el Worker; faltan email y URL corta |
| 467 | P2 | Generar imágenes Open Graph dinámicas por oferta | Pendiente en la web | Generar la imagen OG por oferta en el Worker (título, empresa, lugar, sueldo) |
| 468 | P1 | Añadir botón 'Reportar oferta' con motivos | A medias | Reportar con motivos se guarda como evento; falta tabla propia y ocultado automático tras varios reportes |
| 469 | P1 | Detectar ofertas fraudulentas con reglas automáticas | Falta servidor | Reglas antifraude al importar ofertas y exclusión antes de publicarlas |
| 470 | P1 | Verificar periódicamente que las ofertas siguen activas | Falta servidor | Cron diario que compruebe la URL de origen y marque cerradas las ofertas |
| 471 | P2 | Mostrar la fuente y la fecha de última verificación en cada ficha | A medias | Se muestra la fuente con atribución a Adzuna; falta la fecha de última verificación (necesita servidor) |
| 472 | P2 | Añadir migas de pan localizadas y con enlaces a landings | A medias | Ficha con miga Ofertas › Empresa localizada; falta Categoría › Ciudad y BreadcrumbList en la ficha |
| 473 | P2 | Hacer que los chips de la home lancen la búsqueda con la ubicación detectada | Pendiente en la web | Usar el país o ciudad de Cloudflare (request.cf) para lanzar los chips de la home con esa ubicación |
| 474 | P1 | Usar slugs con ciudades en el idioma de la landing | Hecho | Slugs con ciudades en español (londres, nueva-york) y 301 desde los antiguos en el Worker |
| 475 | P2 | Ampliar las landings programáticas solo donde haya ofertas suficientes | A medias | Matriz de 586 landings con 8+ ofertas en el build; falta reconstrucción periódica que retire las que bajen |
| 476 | P2 | Añadir enlaces internos entre landings relacionadas | Hecho | Enlaces a mismo puesto en otras ciudades, otros empleos en la ciudad y versión remoto |
| 477 | P2 | Mostrar en cada landing datos reales del mercado local | A medias | Sueldo por percentiles, empresas que más contratan, % remoto y fecha; falta evolución a 90 días |
| 478 | P0 | Revisar el rango 'sueldo habitual' de las landings con percentiles | Hecho | Rango habitual con percentiles 25-75 y número de ofertas usadas |
| 479 | P2 | Añadir búsqueda por habilidades y herramientas | Falta servidor | Extraer habilidades de las ofertas al importar y permitir buscarlas en la base |
| 480 | P1 | Sugerir búsquedas a partir del CV subido | Pendiente en la web | Tras analizar el CV, proponer 3-5 landings o búsquedas con su número de ofertas |
| 481 | P3 | Añadir historial de búsquedas recientes en el buscador | Pendiente en la web | Guardar las últimas 5 búsquedas en el navegador y mostrarlas al enfocar el campo |
| 482 | P2 | Usar vista dividida lista y detalle en escritorio | Pendiente en la web | Panel lateral de detalle en escritorio >1200 px que actualice la URL |
| 483 | P3 | Precargar la ficha al pasar el cursor por una tarjeta | Pendiente en la web | Prefetch de jobPublic al pasar el cursor o al entrar la tarjeta en pantalla |
| 484 | P2 | Añadir estados de carga con esqueletos en el listado | A medias | Esqueletos de carga en listado y ficha; falta mensaje claro si falla la API |
| 485 | P1 | Medir búsquedas, filtros y clics en Cloudflare Analytics y Clarity | Falta acceso de Carlos | Eventos de búsqueda, filtros, guardar y aplicar ya se registran; falta el ID de Clarity o analítica de Carlos |
| 486 | P2 | Registrar las búsquedas sin resultados para ampliar fuentes | A medias | Las búsquedas se registran como evento; falta guardar las vacías aparte y revisarlas cada semana |
| 487 | P1 | Añadir más fuentes de ofertas además de Adzuna | Falta servidor | Ya hay Adzuna, Himalayas, Arbeitnow y Get on Board; añadir Greenhouse, Lever y Ashby en la importación |
| 488 | P2 | Priorizar ofertas publicadas directamente en el ATS de la empresa | Falta servidor | Dar más peso a ofertas de ATS en el ranking del backend y marcar Directa de la empresa |
| 489 | P3 | Mostrar beneficios extraídos de la oferta como etiquetas | Falta servidor | Extraer beneficios del texto al importar para tener chips filtrables |
| 490 | P2 | Mostrar alerta de oferta antigua antes de aplicar | A medias | Ficha y tarjeta avisan puede estar cerrada con >30 días; falta el aviso junto al botón aplicar |
| 491 | P3 | Añadir filtro de oferta accesible y apta para primer empleo | A medias | El filtro de nivel incluye prácticas; falta etiquetar sin experiencia y graduate con un filtro propio |
| 492 | P3 | Añadir búsqueda por foto de un anuncio de empleo en la calle o en redes | Falta servidor | OCR e IA para leer la captura y buscar la oferta, en el servidor |
| 493 | P2 | Mostrar tiempo de trayecto en transporte público desde la dirección del usuario | Decisión de Carlos | Necesita la dirección del usuario y una API de transporte de pago; decidir si compensa |
| 494 | P2 | Filtrar por turno: mañana, tarde, noche, fines de semana y jornada partida | Falta servidor | Extraer el turno con IA al importar y guardarlo como campo filtrable |
| 495 | P2 | Marcar ofertas de incorporación inmediata y de temporada | Falta servidor | Detectar incorporación inmediata y temporada al importar y guardarlo como etiqueta |
| 496 | P2 | Añadir filtro de ofertas aptas para personas con discapacidad | Falta servidor | Detectar ofertas con certificado de discapacidad al importar; los programas locales los decide Carlos |
| 497 | P2 | Mostrar cuántos candidatos ha enviado Jobersity a cada oferta | Falta servidor | El número de candidatos enviados por oferta está en la base del agente; exponerlo y usarlo en el reparto |
| 498 | P1 | Permitir excluir empresas, palabras y sectores de los resultados | A medias | Ocultar palabras y empresas funciona en el buscador; falta aplicarlo al agente (BACKEND.md punto 3) |

## Agente IA y candidaturas

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 499 | P0 | Bloquea el envío automático a ofertas mal clasificadas por categoría | A medias | La web ya ordena por puesto con diccionario (clean.ts); falta clasificador con umbral en el agente antes de candidatar |
| 500 | P0 | No candidates a ofertas de más de 30 días sin verificar que siguen abiertas | Falta servidor | El agente debe comprobar la URL de origen antes de enviar; la web solo marca antigüedad y noindex a los 60 días |
| 501 | P0 | Filtra sueldos atípicos antes de usarlos en matching y negociación | A medias | clean.ts ya descarta sueldos imposibles en la web; falta aplicar el mismo filtro en matching y negociación del servidor |
| 502 | P0 | Normaliza nombres de empresa antes de personalizar CV y carta | A medias | clean.ts limpia empresas en la web; falta usar el nombre limpio en CV, carta y asunto que genera el servidor |
| 503 | P0 | Configura SPF, DKIM y DMARC en un subdominio dedicado a envíos de candidaturas | Falta acceso de Carlos | Requiere DNS en Cloudflare y dominio verificado en Resend para mail.jobersity.com con SPF, DKIM y DMARC |
| 504 | P0 | Exige aprobación explícita del usuario antes del primer envío de cada candidatura | Falta servidor | Modo yo apruebo: dejar candidaturas en ready hasta que el usuario pulse enviar (BACKEND.md punto 3) |
| 505 | P0 | Verifica la base legal antes de escribir al email de un reclutador | Falta servidor | Usar solo emails publicados en la oferta y guardar fuente y fecha de cada dirección en la base de datos |
| 506 | P0 | Añade enlace de baja para reclutadores en cada email enviado | A medias | Hay opt-out para empresas (#275); falta enlace de baja en cada email y lista de supresión por dominio en el servidor |
| 507 | P0 | Impide que el CV a medida invente experiencia, títulos o fechas | Falta servidor | Validar el CV generado contra el perfil estructurado en la función de IA del servidor |
| 508 | P1 | Muestra un diff entre el CV original y el CV a medida | Falta servidor | Requiere guardar original y versión a medida para calcular el diff (#236) |
| 509 | P1 | Explica cada % de encaje con requisitos cumplidos, parciales y faltantes | A medias | El panel muestra la razón del encaje y la ficha extrae requisitos; falta estado por requisito con evidencia del CV |
| 510 | P1 | Calibra el % de encaje con datos reales de respuesta de reclutadores | Decisión de Carlos | Necesita volumen real de respuestas de reclutadores para calibrar los tramos de encaje |
| 511 | P1 | Extrae del CV un perfil estructurado editable antes de buscar ofertas | A medias | Hay vista previa parcial en el alta (#69); falta ficha estructurada editable guardada que alimente el matching |
| 512 | P1 | Soporta CV escaneados con OCR y avisa si la lectura es dudosa | Falta servidor | OCR para PDF escaneados e imágenes en la lectura del CV (#67) |
| 513 | P1 | Lee perfiles de LinkedIn mediante PDF exportado en vez de scraping | A medias | La home ya acepta el PDF de LinkedIn y texto pegado; faltan instrucciones de 3 pasos con capturas para Guardar en PDF |
| 514 | P1 | Detecta y pide los datos que faltan para candidatar con calidad | Falta servidor | Campos nuevos de disponibilidad, permiso, sueldo y modalidad en el lead y cuestionario según lo que falte |
| 515 | P1 | Añade filtros duros que el agente nunca salte: sueldo mínimo, ciudad, remoto, sector | Falta servidor | Reglas duras por usuario (sueldo, ciudad, sector, empresas) en el lead y el matching (#104, #105) |
| 516 | P0 | Excluye por defecto a la empresa actual del usuario y sus filiales | A medias | La FAQ promete excluir la empresa actual si se pide por email; falta detección y bloqueo automático en el agente |
| 517 | P1 | Limita candidaturas por empresa y por reclutador en una ventana de 30 días | Falta servidor | Límite de una candidatura por empresa cada 30 días en el proceso de envío (#210, #261) |
| 518 | P1 | Deduplica la misma oferta publicada en varias fuentes | Falta servidor | Deduplicar ofertas por empresa, título, ciudad y descripción en la ingesta (#164) |
| 519 | P1 | Prioriza candidatar en el canal oficial de la oferta cuando lo exige | A medias | Las ofertas solo por portal salen con enlace en el panel (#260); faltan textos preparados para pegar en el ATS |
| 520 | P1 | Calienta el dominio de envío con volumen creciente durante 4 semanas | Falta servidor | Calentamiento con límites diarios crecientes en la cola de envío vigilando rebotes y quejas |
| 521 | P1 | Valida cada email de reclutador antes de enviar para evitar rebotes | Falta servidor | Validar sintaxis, MX y buzón y descartar noreply antes de enviar (#262) |
| 522 | P1 | Monitoriza rebotes y quejas con Google Postmaster y alertas automáticas | Falta acceso de Carlos | Alta en Google Postmaster Tools y Microsoft SNDS con el dominio de Carlos; la pausa automática es servidor |
| 523 | P1 | Envía desde un remitente con el nombre del candidato y reply-to a su email | Falta servidor | Remitente Nombre vía Jobersity con Reply-To del candidato en el envío (#258) |
| 524 | P1 | Evita plantillas idénticas en el cuerpo de los emails de candidatura | Falta servidor | Generar cuerpos de email específicos por oferta en la función de IA del envío |
| 525 | P2 | Adjunta el CV como PDF ligero y con nombre de archivo profesional | A medias | Nombre de archivo profesional hecho (#247); falta limitar el PDF a 300 KB en la generación |
| 526 | P1 | Garantiza que los CV generados sean legibles por ATS | Falta servidor | Plantilla ATS de una columna y prueba con parser antes de enviar (#237) |
| 527 | P1 | Genera el CV a medida en el idioma de la oferta | Falta servidor | Detectar idioma de la oferta y traducir el CV a medida en el servidor (#249) |
| 528 | P2 | Adapta el formato del CV al país de la oferta | Falta servidor | Reglas por país para foto, fecha de nacimiento y estado civil en la generación del CV |
| 529 | P2 | Deja que el usuario bloquee secciones del CV que el agente no puede tocar | Falta servidor | Secciones fijas del CV guardadas y respetadas por la IA (#239) |
| 530 | P1 | Guarda historial versionado de cada CV y carta enviada | Falta servidor | Guardar PDF y carta inmutables por candidatura con fecha y destinatario (#189) |
| 531 | P2 | Ofrece revisión humana opcional del CV por un experto antes de enviar | Decisión de Carlos | Necesita expertos humanos, precio del complemento y plazo de 24 h; decisión de negocio de Carlos |
| 532 | P1 | Genera cartas de presentación de 150-200 palabras ligadas a la oferta | Falta servidor | Ajustar el prompt de la carta a 150-200 palabras con gancho, dos logros y cierre (#243) |
| 533 | P2 | Prohíbe frases cliché en cartas y emails generados | Falta servidor | Lista negra de clichés por idioma y regeneración en la función de IA (#245) |
| 534 | P3 | Permite elegir el tono de la carta: formal, cercano o directo | Falta servidor | Tono de carta formal, cercano o directo guardado por sector (#221, #253) |
| 535 | P1 | Crea un panel de candidaturas con estados claros y fechas | A medias | Panel con Encontrada, Enviada, Entrevista, Oferta, Descartada; faltan Pendiente, Abierta y Respondida (#186) |
| 536 | P1 | Programa un seguimiento educado a los 7 días hábiles sin respuesta | Falta servidor | Seguimiento automático a los 7 días hábiles en el mismo hilo (#193) |
| 537 | P0 | Detén cualquier seguimiento en cuanto llegue una respuesta | Falta servidor | Cancelar seguimientos al detectar respuesta en el buzón; requiere detección de respuestas (#188) |
| 538 | P1 | Clasifica respuestas de reclutadores en entrevista, rechazo, info o automática | Falta servidor | Clasificar respuestas con IA y avisar por email o WhatsApp solo en entrevista o petición de info |
| 539 | P2 | Ignora respuestas automáticas de fuera de oficina al detectar estado | Falta servidor | Detectar Auto-Submitted y out of office y reprogramar el seguimiento |
| 540 | P2 | Extrae fecha, hora y enlace de entrevista y crea evento de calendario | A medias | Hay .ics y enlaces a Google y Outlook (#192); falta extraer fecha, hora y enlace del email del reclutador |
| 541 | P2 | Sugiere borrador de respuesta al reclutador sin enviarlo solo | Falta servidor | Necesita leer la respuesta del reclutador para preparar el borrador (#188) |
| 542 | P0 | Define qué cuenta como entrevista para la garantía Pro | Hecho | La definición de entrevista para la garantía ya está publicada (#302) |
| 543 | P1 | Prepara un dossier de entrevista por oferta | A medias | Preparar la entrevista ya existe en el asistente; falta resumen de empresa (#214) y generarlo al confirmar entrevista |
| 544 | P1 | Lanza un simulador de entrevista por voz con preguntas de la oferta real | Hecho | Simulacro de entrevista por voz en el panel con preguntas de la oferta y reconocimiento de voz del navegador (#211) |
| 545 | P1 | Da feedback del simulador con método STAR y ejemplos reformulados | A medias | Feedback puntuado con STAR hecho (#213); falta comprobar que propone versión mejorada solo con hechos del CV |
| 546 | P2 | Mide muletillas, ritmo y duración en el simulador de voz | Pendiente en la web | Medir palabras por minuto, muletillas y duración desde la transcripción y un cronómetro en el navegador |
| 547 | P1 | No guardes las grabaciones de voz salvo consentimiento expreso | Hecho | La voz se procesa en el navegador y solo se envía la transcripción (#234); borrado total disponible en el panel |
| 548 | P2 | Ofrece el simulador en el idioma de la oferta, incluido inglés | A medias | El simulacro usa es-ES o en-GB según la interfaz; falta elegir idioma y nivel de exigencia aparte |
| 549 | P3 | Simula entrevistas por tipo: RR. HH., técnica, caso y panel | Falta servidor | Generar preguntas por fase (RR. HH., técnica, caso, panel) en la función de IA del simulacro |
| 550 | P1 | Crea un asistente de negociación salarial con rango de mercado justificado | A medias | Guion de negociación hecho (#215); faltan percentiles 25-50-75 desde ofertas limpias (#99) |
| 551 | P2 | Genera guiones de negociación para contraoferta por email y por llamada | Hecho | El guion ya incluye estrategia, frases, argumentos del CV y qué negociar además del sueldo |
| 552 | P3 | Compara ofertas recibidas en coste total, no solo sueldo bruto | Pendiente en la web | Comparador en el navegador con neto aproximado, coste de vida y supuestos visibles |
| 553 | P1 | Desglosa la nota de CV en criterios con puntuación y arreglo concreto | Falta servidor | Nota de CV por criterios con arreglo para cada uno (#369) |
| 554 | P0 | Haz la nota de CV estable y reproducible para el mismo documento | Falta servidor | Temperatura cero, rúbrica fija y caché por hash del archivo en la función de nota |
| 555 | P2 | Calcula la nota de CV frente a un puesto objetivo, no en abstracto | Falta servidor | Añadir puesto objetivo en /nota-cv y nota para ese puesto en la función de IA |
| 556 | P2 | Aplica las mejoras de la nota de CV con un clic y revisión | Falta servidor | Aplicar sugerencias una a una y generar el CV mejorado (#370) |
| 557 | P2 | Detecta logros sin cifras y pregunta para cuantificarlos | Falta servidor | Detectar logros sin cifras y preguntar en el flujo de IA del CV |
| 558 | P2 | Lanza un optimizador de LinkedIn con titular, extracto y habilidades | Hecho | La nota de perfil ya da titular, extracto y puestos objetivo de LinkedIn para copiar (#232) |
| 559 | P2 | Detecta incoherencias entre CV y LinkedIn antes de candidatar | Falta servidor | Comparar CV y LinkedIn con IA y avisar de discrepancias |
| 560 | P2 | Muestra el contador de usos del asistente gratis y cuándo se reinicia | A medias | Se muestra el límite de 12/80 al día; falta contador de usos restantes y hora de reinicio (necesita dato del servidor) |
| 561 | P1 | Da al asistente acceso al contexto del perfil y las candidaturas | Falta servidor | Inyectar perfil, ofertas guardadas y estado de candidaturas en el contexto de la IA |
| 562 | P2 | Añade acciones rápidas en el asistente sobre candidaturas concretas | Hecho | El asistente de cada oferta ya tiene botones de CV a medida, preparar entrevista y seguimiento |
| 563 | P1 | Haz que el asistente diga cuando no sabe algo de una empresa | Falta servidor | Exigir fuente o declarar falta de información en los prompts del asistente |
| 564 | P1 | Recoge feedback de pulgar en cada oferta propuesta por el agente | Hecho | Me interesa / No me interesa con chips de motivo (sueldo, ubicación, puesto, nivel, empresa) ya registrados |
| 565 | P1 | Ajusta el matching de cada usuario con sus descartes y aprobaciones | Falta servidor | Actualizar pesos de matching por usuario con descartes y aprobaciones |
| 566 | P2 | Aprende qué versiones de CV obtienen respuesta y aplícalo | Falta servidor | Pruebas A/B internas de variantes de CV con medición de respuestas |
| 567 | P2 | Envía un informe semanal del agente con lo hecho y lo aprendido | Falta servidor | Email semanal con resumen del agente (#205) |
| 568 | P1 | Añade un botón de pausa del agente visible en todo momento | Hecho | Botón Pausar candidaturas visible en el panel con estado del agente arriba (#180) |
| 569 | P2 | Pide confirmación por WhatsApp o email antes de envíos en modo automático | Falta servidor | Resumen diario con aprobar todas por email o WhatsApp y no enviar sin respuesta en 24 h |
| 570 | P1 | Muestra el registro completo de acciones del agente | Falta servidor | Registro de acciones del agente en la base de datos y vista en el panel |
| 571 | P1 | Permite borrar CV, perfil y candidaturas con efecto inmediato | Hecho | Borrar mi cuenta y todos mis datos en el panel con confirmación por email (jb_panel_delete) |
| 572 | P1 | No uses los CV de usuarios para entrenar modelos sin consentimiento | A medias | Privacidad ya dice que Anthropic no entrena con los datos; falta decirlo en la caja de subida y el interruptor opcional |
| 573 | P1 | Elimina datos sensibles del CV antes de enviarlo por defecto | A medias | Ya se avisa de qué datos sensibles quitar (#81); falta detectarlos y proponer quitarlos automáticamente |
| 574 | P1 | Cifra los CV almacenados y caduca los enlaces de descarga | Falta servidor | Cifrado en almacenamiento y URLs firmadas de 7 días para el CV |
| 575 | P1 | Informa al reclutador de que la candidatura se ha preparado con ayuda de IA | Falta servidor | Línea de firma sobre la ayuda de IA en cada email enviado (#265) |
| 576 | P1 | Evita sesgos del matching por edad, género u origen | Falta servidor | Excluir nombre, foto, edad y nacionalidad del matching y auditar por grupos |
| 577 | P2 | Publica una página de límites éticos del agente | A medias | /como-aplicamos tiene Lo que nunca hacemos; falta página propia enlazada desde la caja de subida y el footer |
| 578 | P1 | Explica en la home cómo consigue Jobersity el email del reclutador | A medias | La home dice que se envía al contacto de la oferta; falta explicar que solo se usan emails publicados en la oferta |
| 579 | P2 | Deja que el usuario elija entre email propio conectado o envío por Jobersity | Falta servidor | OAuth de Gmail con envío y lectura de hilos; además necesita verificación de la app en Google |
| 580 | P2 | Lee solo los hilos de candidatura si el usuario conecta su email | Falta servidor | Filtrar por etiqueta o hilos de Jobersity en la integración de email |
| 581 | P3 | Mide aperturas sin píxeles invasivos y con opción de desactivarlo | Falta servidor | Medir clics en el enlace al CV y desactivar píxeles en el envío |
| 582 | P2 | Muestra por qué el agente descartó cada oferta | A medias | El panel explica por qué una oferta no se aplicó (#178); falta lista de descartes del agente con opción de recuperar |
| 583 | P1 | Prioriza ofertas recientes en la cola de candidaturas | Falta servidor | Ordenar la cola de envío por encaje ponderado por frescura |
| 584 | P1 | Detecta requisitos excluyentes como idioma, licencia o permiso de trabajo | Falta servidor | Extraer requisitos excluyentes y bloquear el envío si el perfil no los cumple |
| 585 | P1 | Detecta ofertas fraudulentas antes de candidatar | Falta servidor | Detectar señales de fraude en la ingesta y no candidatar (#174) |
| 586 | P2 | Ajusta el nivel de seniority entre perfil y oferta | A medias | La web deduce el nivel del título (levelOf en clean.ts); falta comparar nivel en el matching del agente |
| 587 | P2 | Reconoce habilidades equivalentes y sinónimos en el matching | Falta servidor | Taxonomía multilingüe de habilidades y sinónimos en el matching |
| 588 | P3 | Sugiere puestos alternativos a los que el perfil encaja | A medias | La nota de perfil sugiere puestos objetivo; falta encaje y ofertas disponibles por cada puesto alternativo |
| 589 | P3 | Señala las habilidades que más ofertas piden y al usuario le faltan | Falta servidor | Calcular habilidades ausentes frecuentes en ofertas del puesto (#175) |
| 590 | P1 | Muestra al usuario el CV final tal y como lo verá el reclutador | Falta servidor | Vista previa del PDF y email exactos en el paso de aprobación; requiere modo aprobación |
| 591 | P2 | Permite editar a mano el CV y la carta generados antes de aprobar | Falta servidor | Editor de CV y carta con regeneración del PDF al guardar (#190) |
| 592 | P1 | Cuenta solo candidaturas enviadas para el límite de 10 del plan Gratis | Falta servidor | Descontar del cupo solo al enviar y devolver el contador restante del mes |
| 593 | P2 | Prueba el agente en modo demostración con un CV de ejemplo | Decisión de Carlos | Se descartó una demo con datos inventados (#323); Carlos debe decidir si usar un CV ficticio marcado |
| 594 | P2 | Evalúa la calidad de los CV generados con un conjunto de pruebas fijo | Falta servidor | Conjunto fijo de 50 pares CV y oferta ejecutado en cada despliegue de la IA |
| 595 | P2 | Publica métricas agregadas reales de respuestas y entrevistas | Decisión de Carlos | Necesita métricas reales de respuestas y entrevistas antes de publicarlas (#266, #305) |
| 596 | P3 | Pide valoración al usuario cuando consiga entrevista o empleo | Falta servidor | Pedir valoración y permiso de publicación al marcar entrevista o empleo y guardarlos |
| 597 | P2 | Detén el agente automáticamente cuando el usuario consiga empleo | A medias | Me contrataron ya pausa la búsqueda (#202); falta detectar una oferta aceptada y preguntar automáticamente |
| 598 | P2 | Dejar que el usuario explique en voz qué trabajo quiere | Falta servidor | Transcribir la nota de voz y convertirla en preferencias con IA en el servidor |
| 599 | P2 | Detectar huecos en el CV y proponer cómo explicarlos con honestidad | Falta servidor | Detectar huecos en el CV y proponer una línea veraz (#227) |
| 600 | P2 | Adaptar el tono del email al país y al sector del reclutador | Falta servidor | Adaptar el registro del email por país y sector en la función de IA del envío |

## Panel, cuenta y avisos

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 601 | P1 | Crea un kanban de candidaturas: Enviada, Vista, Respondida, Entrevista, Oferta, Descartada | A medias | Vista Por etapas con columnas Encontradas/Enviadas/Entrevistas/Ofertas; faltan Vista, Respondida, arrastrar y soltar |
| 602 | P1 | Muestra en cada tarjeta del kanban el PDF exacto y el email enviado al reclutador | Falta servidor | Hoy solo se ve la carta; el PDF a medida y el email enviado no los devuelve jb_panel |
| 603 | P2 | Registra la fecha y hora de cada cambio de estado en un historial por candidatura | Falta servidor | Hace falta tabla de eventos con fecha por candidatura en Supabase; el panel solo tiene applied_at |
| 604 | P1 | Detecta respuestas de reclutadores y mueve la tarjeta a Respondida automáticamente | Falta servidor | Requiere buzón de respuesta y análisis de correos entrantes en el backend |
| 605 | P0 | Añade estado Rebotado cuando el email del reclutador no se entrega | Falta servidor | Estado bounced y webhooks de rebote de Resend en el servidor; reintento a otro contacto |
| 606 | P2 | Permite añadir a mano candidaturas hechas fuera de Jobersity | Falta servidor | Necesita guardar candidaturas externas en la BD; hoy solo existe Ya la apliqué yo |
| 607 | P2 | Incluye filtros del kanban por estado, empresa, ciudad, fecha y remoto | A medias | Hay pestañas por estado y búsqueda por texto; faltan filtros por empresa, ciudad y fecha en candidaturas |
| 608 | P2 | Ofrece vista de lista además del kanban con orden por columnas | A medias | Existe vista lista ordenable por encaje, fecha y sueldo; falta tabla compacta con orden por columnas |
| 609 | P1 | Explica en cada tarjeta por qué el agente eligió esa oferta | A medias | Se muestra m.reason del servidor; faltan razones desglosadas (habilidades, sueldo, ubicación) y lo que falta |
| 610 | P1 | Permite descartar una oferta antes del envío con motivo | Falta servidor | Cola de revisión antes del envío y motivo que afecte al agente; hoy el motivo solo se registra como evento |
| 611 | P1 | Añade modo de aprobación previa: el agente propone y el usuario confirma | Falta servidor | Modo yo apruebo: dejar candidaturas en ready hasta confirmar; cambio en el agente |
| 612 | P0 | Crea una lista de empresas bloqueadas a las que nunca se envía el CV | Falta servidor | Lista de empresas excluidas por usuario en la BD y en el matching |
| 613 | P0 | Evita enviar dos veces a la misma empresa o al mismo reclutador en 30 días | Falta servidor | Control de duplicados por empresa y reclutador en 30 días en el proceso de envío |
| 614 | P1 | Construye un calendario de entrevistas con vista semana y mes | Falta servidor | Hace falta guardar fecha, hora y enlace de la entrevista; hoy solo se marca estado y se descarga .ics |
| 615 | P1 | Sincroniza entrevistas con Google Calendar, Outlook y Apple Calendar | A medias | Hay .ics y enlaces a Google Calendar y Outlook; falta feed ICS suscribible y OAuth (servidor) |
| 616 | P1 | Muestra la hora de la entrevista en la zona horaria del usuario y la de la empresa | Falta servidor | Requiere guardar fecha y zona de la empresa; mostrar dos zonas con Intl es trivial después |
| 617 | P1 | Envía recordatorio 24 h y 1 h antes de cada entrevista | Falta servidor | Recordatorios programados por email o WhatsApp necesitan cron y envío desde Supabase |
| 618 | P2 | Genera una ficha de preparación por entrevista con la empresa y preguntas probables | A medias | El asistente ya prepara entrevista y preguntas; falta resumen de la empresa y ligarlo a la tarjeta guardado |
| 619 | P2 | Pide valoración tras cada entrevista y registra el resultado | Falta servidor | Formulario tras la entrevista y guardar resultado para ajustar el agente requieren BD y hora de fin |
| 620 | P1 | Muestra métricas personales: envíos, aperturas, respuestas y entrevistas | A medias | Hay contadores de encontradas, enviadas y entrevistas; faltan aperturas, respuestas y tasas del embudo |
| 621 | P3 | Compara la tasa de respuesta del usuario con la media de su puesto y ciudad | Falta servidor | Necesita datos agregados anónimos por puesto y ciudad calculados en el servidor |
| 622 | P2 | Indica qué versión de CV obtiene más respuestas | Falta servidor | El agente debe generar variantes y medir respuestas por versión; no existe en el backend |
| 623 | P1 | Muestra el progreso hacia la garantía de 1 entrevista al mes | A medias | Hay caja de garantía con entrevistas y envíos del mes; faltan días restantes y barra de progreso |
| 624 | P1 | Añade botón para solicitar la devolución de la garantía desde el panel | A medias | Botón Reclamar garantía con mensaje precompletado; aún obliga a enviarlo por email, falta envío directo |
| 625 | P2 | Permite fijar objetivos semanales de envíos y entrevistas | Pendiente en la web | Objetivos semanales con barra de avance usando stats del panel; guardar en localStorage o luego en BD |
| 626 | P0 | Muestra el contador de candidaturas restantes del plan Gratis | A medias | Hay barra X/10 candidaturas gratis del mes; falta indicar la fecha de renovación del cupo |
| 627 | P1 | Muestra los usos del asistente IA que quedan hoy en el plan Gratis | A medias | Se explica el límite de 12 usos al día; falta mostrar cuántos quedan hoy y la hora de reinicio |
| 628 | P2 | Añade notas libres por candidatura con fecha | A medias | Notas por candidatura hechas pero en localStorage y sin fecha; falta fecharlas y guardarlas en el servidor |
| 629 | P3 | Permite añadir contactos por candidatura: reclutador, mánager, referido | Falta servidor | Contactos por candidatura (reclutador, mánager, referido) necesitan tabla nueva en la BD |
| 630 | P3 | Genera emails de agradecimiento tras la entrevista listos para enviar | A medias | El asistente genera email de agradecimiento para copiar; falta enviarlo desde el panel (servidor) |
| 631 | P2 | Crea una sección Documentos con CV base, cartas, certificados y portfolio | Falta servidor | Sección Documentos con subida y almacenamiento de archivos en Supabase Storage |
| 632 | P2 | Guarda el historial de versiones del CV con fecha y permite restaurar | Falta servidor | Historial de versiones del CV con restauración requiere almacenarlas en la BD |
| 633 | P0 | Impide que el agente añada habilidades o títulos que no están en el CV original | Falta servidor | Comprobación del CV y la carta frente al CV base en el proceso de IA del servidor |
| 634 | P1 | Permite mantener CV base en español e inglés y elegir según la oferta | Falta servidor | Dos CV base ES y EN y elección por idioma de la oferta en el agente |
| 635 | P2 | Muestra la nota del CV y su evolución en el panel | Falta servidor | Guardar la nota de /nota-cv ligada a la cuenta y su historial para el gráfico |
| 636 | P1 | Crea una pantalla de preferencias del agente con puestos, ciudades y sueldo mínimo | A medias | El panel edita puesto, ciudades, sueldo mínimo y remoto; faltan híbrido y más campos en el backend |
| 637 | P1 | Añade palabras clave obligatorias y excluidas en las preferencias del agente | Falta servidor | Palabras clave obligatorias y excluidas deben aplicarse en el matching del servidor |
| 638 | P2 | Permite elegir tamaño de empresa, sector y tipo de contrato preferidos | Falta servidor | Tamaño de empresa, sector y contrato: campos nuevos en el lead y en el matching |
| 639 | P2 | Fija un umbral mínimo de encaje para que el agente envíe el CV | Falta servidor | Umbral de encaje ajustable (fijo en 75 %) requiere cambio en el agente |
| 640 | P2 | Limita el número de envíos diarios configurable por el usuario | Falta servidor | Tope diario de envíos configurable lo debe respetar el proceso de envío |
| 641 | P1 | Muestra una vista previa de las ofertas que el agente enviará mañana | Falta servidor | Cola de próximos envíos con opción de quitar requiere que el agente exponga y respete la cola |
| 642 | P1 | Añade botón Pausar agente con duración: 1 semana, 1 mes o indefinido | A medias | Existe pausar y reanudar candidaturas; falta duración (1 semana, 1 mes) con reactivación automática |
| 643 | P2 | Muestra un banner claro de agente en pausa con botón de reanudar | Hecho | El panel muestra Has pausado las candidaturas con botón para reactivarlas |
| 644 | P2 | Ofrece marcar He encontrado trabajo para detener el agente y celebrar | A medias | Se puede marcar oferta conseguida; falta flujo He encontrado trabajo con pausa, empresa, sueldo y enhorabuena |
| 645 | P2 | Muestra el estado del agente en tiempo real: buscando, preparando CV, enviando | A medias | Se muestra estado activo o en pausa y carta en preparación; falta última acción del agente con hora |
| 646 | P1 | Añade ajustes de privacidad para ocultar el CV a empresas concretas | Falta servidor | Ocultar el perfil en /empresas a dominios elegidos requiere lógica B2B en el backend |
| 647 | P1 | Permite elegir si teléfono y dirección aparecen en los CV enviados | Falta servidor | Elegir qué datos personales salen en el PDF se aplica al generar el CV en el servidor |
| 648 | P0 | Muestra un registro de a quién se ha enviado el CV y cuándo | Falta servidor | Registro de destinatarios con email y fecha: el panel no recibe a quién se envió |
| 649 | P1 | Añade botón de exportar todos mis datos en JSON y PDF | A medias | Exportación JSON y CSV desde el panel hecha; faltan PDF, versiones de CV y zip completo |
| 650 | P1 | Añade borrado de cuenta en autoservicio con confirmación y plazo de 7 días | A medias | Borrado en autoservicio con confirmación por email hecho; faltan plazo de 7 días y email de aviso |
| 651 | P1 | Gestiona consentimientos separados para envío de CV, marketing y analítica | A medias | Banner de cookies separa analítica y hay consentimiento de envío y baja de emails; falta registro con versión |
| 652 | P2 | Permite revocar el acceso a LinkedIn y borrar los datos importados | Falta servidor | Borrar por separado los datos importados de LinkedIn requiere función nueva en Supabase |
| 653 | P1 | Añade inicio de sesión con enlace mágico y con Google | Falta servidor | Hoy el acceso es por enlace secreto; enlace mágico y Google necesitan Supabase Auth |
| 654 | P2 | Ofrece verificación en dos pasos y lista de sesiones activas | Falta servidor | 2FA y lista de sesiones requieren cuentas con login real en Supabase Auth |
| 655 | P2 | Permite cambiar el email de la cuenta con verificación del nuevo | Falta servidor | Cambio de email con verificación del nuevo necesita función y envío en el backend |
| 656 | P1 | Crea una página de facturación con plan actual, próxima fecha y facturas | Falta acceso de Carlos | Hay enlace al portal de Stripe en config; falta la URL del portal y el webhook para estado del plan |
| 657 | P2 | Emite facturas con NIF y razón social editables del cliente | Falta acceso de Carlos | Datos fiscales y facturas con NIF se resuelven con Stripe Billing; falta la cuenta de Carlos |
| 658 | P0 | Avisa 3 días antes del fin del mes Pro con botón de renovar | Falta servidor | Recordatorio 3 días antes necesita cron y email; con Stripe recurrente pasa a ser aviso de renovación |
| 659 | P1 | Explica qué pasa con las candidaturas al volver de Pro a Gratis | Pendiente en la web | Texto en panel y /precios explicando que el historial se conserva y se vuelve a 10 envíos |
| 660 | P1 | Añade cancelación en dos clics sin llamadas ni emails | Falta acceso de Carlos | Cancelar desde el portal de cliente de Stripe; el código lo enlaza, falta configurar VITE_STRIPE_PORTAL_URL |
| 661 | P2 | Pregunta el motivo de baja con opciones y ofrece pausa como alternativa | Falta servidor | Encuesta de baja y pausa como alternativa deben guardarse y conectarse con Stripe en el backend |
| 662 | P2 | Permite pagar con tarjeta, Bizum, PayPal y métodos locales de LatAm | Falta acceso de Carlos | Bizum, PayPal y métodos LatAm se activan en Stripe; falta la cuenta y los métodos habilitados |
| 663 | P2 | Muestra precios en moneda local con impuestos incluidos | Decisión de Carlos | Moneda local e IVA por país requieren decidir precios regionales y configurar Stripe Tax |
| 664 | P1 | Crea un centro de notificaciones con interruptores por canal y por tipo | Falta servidor | Matriz de canales y tipos de aviso debe guardarse y respetarse en los envíos del servidor |
| 665 | P0 | Verifica el número de WhatsApp con código antes de enviar avisos | Falta servidor | Verificación por código de WhatsApp requiere envío desde el backend con WhatsApp Business |
| 666 | P1 | Usa plantillas aprobadas de WhatsApp Business con opción de baja | Falta acceso de Carlos | Plantillas aprobadas exigen cuenta de WhatsApp Business API y número verificado de Carlos |
| 667 | P2 | Añade un bot de Telegram para recibir avisos y aprobar envíos | Decisión de Carlos | La auditoría decidió no añadir Telegram; requiere bot, backend y confirmar que compensa |
| 668 | P2 | Activa notificaciones push web con permiso pedido en el momento adecuado | Falta servidor | Push web necesita service worker y claves VAPID más envío desde el servidor |
| 669 | P2 | Define horario silencioso para avisos no urgentes | Falta servidor | Horario silencioso se aplica en el proceso que envía los avisos |
| 670 | P1 | Agrupa avisos de envíos en un resumen diario en lugar de uno por CV | Falta servidor | Resumen diario agrupado requiere cron y plantilla de email en Supabase |
| 671 | P1 | Envía un resumen semanal con envíos, respuestas, entrevistas y siguiente paso | Falta servidor | Resumen semanal de los lunes con cifras necesita cron y email desde el backend |
| 672 | P3 | Incluye en el resumen semanal una mejora concreta del CV basada en resultados | Falta servidor | Sugerencia de mejora del CV según resultados la genera la IA del servidor |
| 673 | P0 | Añade enlace de baja de un clic en todos los emails no transaccionales | Falta servidor | Cabecera List-Unsubscribe se añade en el envío con Resend del backend |
| 674 | P0 | Envía los avisos en el idioma elegido por el usuario, no en inglés por defecto | Falta servidor | Las plantillas de email y WhatsApp deben usar el idioma del lead en el servidor |
| 675 | P1 | Añade enlaces profundos en cada aviso que abren la tarjeta concreta del panel | Falta servidor | Enlaces profundos a la tarjeta los genera el envío; el panel podría abrir #id con poco código |
| 676 | P1 | Convierte el panel en PWA instalable con manifest e icono | A medias | Manifest e iconos maskable hechos; falta service worker para que sea instalable del todo |
| 677 | P2 | Cachea el kanban y el calendario para consulta sin conexión | Pendiente en la web | Service worker que cachee el panel y la última respuesta de jb_panel para verlo sin conexión |
| 678 | P3 | Muestra un aviso de instalación de la PWA tras la segunda visita | Pendiente en la web | Aviso de instalación con beforeinstallprompt e instrucciones para iOS Safari tras la segunda visita |
| 679 | P2 | Publica app iOS y Android con kanban, avisos push y aprobación de ofertas | Decisión de Carlos | App nativa en tiendas: decisión de inversión y cuentas de App Store y Google Play |
| 680 | P3 | Añade gesto de deslizar para aprobar o descartar ofertas en móvil | Decisión de Carlos | Requiere cola de aprobación del servidor antes; la auditoría lo marcó como poco impacto |
| 681 | P3 | Añade widget de pantalla de inicio con próxima entrevista y envíos de hoy | Decisión de Carlos | Widget de pantalla de inicio solo existe con app nativa, que aún no está decidida |
| 682 | P2 | Lanza extensión de Chrome para guardar ofertas de cualquier web en el kanban | Decisión de Carlos | Extensión de Chrome es un producto nuevo: decisión, cuenta de Chrome Web Store y API del servidor |
| 683 | P3 | Muestra en la extensión el encaje con tu CV sobre la oferta que estás viendo | Decisión de Carlos | Depende de la extensión y de una API de encaje en el servidor; decisión de producto previa |
| 684 | P3 | Añade una barra de comandos con atajo Ctrl+K en el panel | Pendiente en la web | Barra de comandos Ctrl+K en el panel para buscar ofertas, abrir preferencias o pausar |
| 685 | P2 | Añade accesos rápidos en el inicio del panel: subir CV, pausar, ver entrevistas | Pendiente en la web | Tres botones grandes en el inicio del panel: subir CV, pausar y ver entrevistas |
| 686 | P1 | Diseña una pantalla de inicio del panel con lo que requiere acción hoy | A medias | Hay contador de nuevas y estado del agente; falta bloque que agrupe lo que requiere acción hoy |
| 687 | P1 | Crea un onboarding del panel con lista de pasos para completar el perfil | Pendiente en la web | Lista de pasos con progreso usando datos del lead (CV, preferencias, canal, consentimiento) |
| 688 | P2 | Muestra estados vacíos útiles en kanban y calendario | A medias | Hay texto de primeras ofertas en menos de una hora; faltan estados vacíos útiles en el tablero por etapas |
| 689 | P1 | Integra un chat de soporte en el panel con contexto de la cuenta | Falta acceso de Carlos | Chat de soporte necesita cuenta de Crisp, Tawk u otro proveedor; luego pasar plan y estado al widget |
| 690 | P2 | Añade un centro de ayuda buscable dentro del panel | A medias | Existe /ayuda con artículos; falta buscador y acceso desde cada pantalla del panel |
| 691 | P1 | Permite reportar un envío erróneo desde la tarjeta de la candidatura | A medias | Reportar con motivo existe en la ficha /oferta; falta en la tarjeta de candidatura del panel |
| 692 | P0 | Marca como caducada una oferta con más de 45 días antes de enviar | Falta servidor | No enviar a ofertas de más de 45 días se decide en el agente; la web ya marca antigüedad |
| 693 | P3 | Muestra una página de estado del servicio enlazada desde el panel | Decisión de Carlos | Página de estado pública: elegir servicio (Instatus, Better Stack); la auditoría lo vio poco útil |
| 694 | P2 | Asegura que el panel cumple WCAG 2.2 AA en contraste, foco y teclado | A medias | Ya hay aria-labels, foco y contraste revisados; falta alternativa de teclado si se añade arrastrar |
| 695 | P3 | Añade modo oscuro en panel, PWA y app | Decisión de Carlos | La auditoría lo descartó por requerir rediseño completo de colores; decidir si compensa |
| 696 | P3 | Muestra un registro de actividad de la cuenta con inicios de sesión y cambios | Falta servidor | Registro de accesos y cambios con IP necesita tabla de auditoría en Supabase |
| 697 | P2 | Permite elegir idioma de la interfaz y país en Ajustes de forma independiente | A medias | El idioma de la interfaz se elige en la cabecera; falta país independiente en ajustes y en el agente |
| 698 | P3 | Permitir compartir el panel con un mentor u orientador en modo lectura | Falta servidor | Enlace temporal de solo lectura requiere tokens con caducidad en el backend |
| 699 | P1 | Enviar recordatorio la víspera de cada entrevista con la preparación lista | Falta servidor | Recordatorio la víspera necesita guardar fecha de entrevista, cron y envío por email o WhatsApp |
| 700 | P1 | Mostrar en el panel qué ha hecho el agente cada noche en una línea de tiempo | Falta servidor | Diario nocturno con revisadas, descartadas y enviadas requiere que el agente registre su actividad |

## Expansión mundial e idiomas

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 701 | P0 | Alinear og:locale, og:title y twitter con el idioma real de cada URL | Hecho | El prerender pone og:locale, og:title y twitter del idioma de cada página; la raíz ya sale en es_ES coherente |
| 702 | P0 | Localizar ciudades en slugs españoles con 301 desde los actuales | A medias | Londres y Lisboa ya tienen slug español con 301; falta mexico a ciudad-de-mexico en ventas y demás landings |
| 703 | P0 | Bloquear Clarity hasta que el visitante de la UE y Reino Unido dé consentimiento | A medias | Clarity solo arranca tras aceptar medición y Rechazar va al mismo nivel; falta el ID de Clarity (sin Zaraz) |
| 704 | P0 | Designar representante en la UE según el artículo 27 del RGPD | Decisión de Carlos | Contratar un representante RGPD en un Estado de la UE y luego publicar sus datos en /privacy |
| 705 | P0 | Informar a los reclutadores contactados según el artículo 14 del RGPD | Falta servidor | Añadir pie art. 14 en los emails que envía el agente desde Supabase, traducido al idioma del reclutador |
| 706 | P0 | Crear lista global de supresión de reclutadores que piden no ser contactados | Falta servidor | Tabla de supresión global de emails y dominios en Supabase consultada antes de cada envío |
| 707 | P0 | Recoger consentimiento explícito para enviar el CV en nombre del usuario | A medias | El alta guarda apply_consent; falta casilla no premarcada y registro de fecha, versión del texto e IP en servidor |
| 708 | P0 | Declarar transferencias internacionales y subencargados en /privacy | A medias | /privacy ya cita Supabase, Cloudflare, Anthropic, Resend y CCT o DPF; faltan Clarity, Google, Meta y WhatsApp |
| 709 | P0 | Aplicar IVA del país del cliente con la ventanilla única OSS de la UE | Decisión de Carlos | Registro de la LLC en OSS no Unión y cobro de IVA por país: trámite fiscal y configuración de Stripe Tax |
| 710 | P0 | Mostrar el precio Pro como IVA incluido para consumidores de la UE | Decisión de Carlos | Decidir si 65 € es IVA incluido en toda la UE; los términos ya dicen impuestos incluidos cuando apliquen |
| 711 | P0 | Publicar aviso legal con datos del prestador exigidos por la LSSI | A medias | Existe aviso legal con razón social y domicilio; faltan registro, número fiscal (EIN) y la ruta /es/aviso-legal |
| 712 | P0 | Revisar la garantía de devolución frente al derecho de desistimiento de 14 días | A medias | Los términos ya informan del desistimiento de 14 días; falta renuncia expresa al pagar y encaje con la garantía |
| 713 | P1 | Separar ley aplicable para consumidores de la UE en los términos | Pendiente en la web | Añadir en /terms cláusula de que el consumidor UE conserva la ley y tribunales de su país; mejor validarlo con abogado |
| 714 | P1 | Añadir portugués de Brasil como tercer idioma completo | Decisión de Carlos | Nuevo idioma pt-BR completo: requiere traducciones revisadas, fuentes de ofertas de Brasil y decisión de mercado |
| 715 | P2 | Crear variante pt-PT para Lisboa y Oporto en lugar de reutilizar pt-BR | Decisión de Carlos | Variante pt-PT separada: decidir lanzar portugués y pagar traducción nativa; luego es trabajo de web |
| 716 | P1 | Lanzar francés con landings /fr/emploi para París, Lyon, Bruselas y Montreal | Decisión de Carlos | Lanzar francés exige traducción nativa, fuente France Travail y textos legales; decisión de mercado |
| 717 | P1 | Lanzar alemán con landings /de/jobs para Berlín, Múnich, Hamburgo, Viena y Zúrich | Decisión de Carlos | Lanzar alemán exige traducción nativa con Sie, fuentes DACH e Impressum; decisión de mercado |
| 718 | P2 | Añadir italiano, neerlandés y polaco en una segunda ola | Decisión de Carlos | Segunda ola it, nl y pl: depende de los resultados de pt, fr y de y de presupuesto de traducción |
| 719 | P2 | Preparar árabe con soporte RTL completo para el Golfo y Egipto | Decisión de Carlos | Árabe RTL para el Golfo: mercado, traducción y fuentes de ofertas por decidir antes de tocar la web |
| 720 | P2 | Migrar todo el CSS a propiedades lógicas antes de abordar RTL | Pendiente en la web | Pasar left/right y margin-left a propiedades lógicas en el CSS y clases Tailwind de la SPA |
| 721 | P2 | Añadir hindi e inglés de India con landings para Bangalore, Delhi y Mumbai | Decisión de Carlos | en-IN e hindi: decidir mercado, precio y fuentes de ofertas de India antes de crear landings |
| 722 | P3 | Añadir japonés con formatos rirekisho y shokumu keirekisho | Decisión de Carlos | Japonés exige generador de rirekisho en servidor y traducción nativa; decisión de mercado |
| 723 | P3 | Lanzar chino simplificado empezando por Singapur y Malasia, no China continental | Decisión de Carlos | Chino para Singapur y Malasia: decisión de mercado, traducción y fuentes; China continental descartada |
| 724 | P1 | Definir estructura de URLs idioma más país solo cuando cambie el contenido | Pendiente en la web | Documentar en el repo la regla idioma más país y aplicarla en rutas y prerender cuando haya variantes |
| 725 | P1 | Crear variante es-MX con precios en MXN y vocabulario mexicano | Decisión de Carlos | es-MX con precios en MXN requiere fijar precio local y textos revisados; luego es trabajo de web |
| 726 | P1 | Añadir hreflang al sitemap con x-default en todas las URLs | A medias | sitemap-pages ya lleva xhtml:link con x-default; x-default apunta al español y faltan URLs sin par y ofertas |
| 727 | P1 | Detectar país con la cabecera CF-IPCountry y sugerir, nunca redirigir a la fuerza | Pendiente en la web | Leer CF-IPCountry en el Worker y pasarlo a la SPA para preseleccionar país y mostrar aviso sin redirigir |
| 728 | P1 | Separar selector de idioma y selector de país en el footer y la cabecera | A medias | Hay selector de idioma y buscador de ciudad; falta un selector de país independiente con cookie y perfil |
| 729 | P1 | Usar Accept-Language para elegir idioma en la raíz cuando no hay preferencia guardada | Pendiente en la web | En la raíz usar Accept-Language (ya leído en el Worker para /oferta) para destacar el idioma; x-default en inglés |
| 730 | P1 | Extraer todos los textos de la SPA a ficheros de mensajes ICU por idioma | Pendiente en la web | Extraer las cadenas de i18n.ts y páginas a /locales/<idioma>.json con ICU MessageFormat |
| 731 | P1 | Conectar el repo a una plataforma de traducción como Weblate, Crowdin o Tolgee | Falta acceso de Carlos | Conectar Weblate, Crowdin o Tolgee requiere crear la cuenta y dar acceso al repo; antes hacer el 730 |
| 732 | P1 | Exigir revisión humana nativa antes de publicar cada idioma | Decisión de Carlos | Contratar revisores nativos por mercado; el bloqueo de despliegue por estado revisado es fácil en el build |
| 733 | P1 | Crear glosario terminológico multilingüe de Jobersity | Decisión de Carlos | Fijar el glosario por idioma con criterio de negocio y revisores; luego usarlo en web, emails y prompts |
| 734 | P1 | Poner atributo lang correcto en html y en descripciones de ofertas | A medias | El html raíz ya lleva el idioma de la interfaz; falta lang propio en la descripción de cada oferta |
| 735 | P1 | Formatear fechas con Intl.DateTimeFormat según el locale | A medias | Hay toLocaleDateString fijo es-ES o en-GB; falta Intl.DateTimeFormat por locale real y RelativeTimeFormat |
| 736 | P1 | Formatear sueldos con Intl.NumberFormat y la moneda original de la oferta | A medias | Sueldos con toLocaleString es-ES/en-GB y la moneda en texto; falta Intl.NumberFormat con style currency |
| 737 | P1 | Normalizar el periodo salarial al uso de cada país | Falta servidor | Normalizar periodo por país y guardar un valor anual comparable en la base de ofertas de Supabase |
| 738 | P2 | Convertir sueldos a la moneda del usuario con tipo de cambio diario indicado | Pendiente en la web | Mostrar aproximado en la moneda del usuario con el tipo del BCE (feed público) junto al sueldo original |
| 739 | P1 | Validar rangos salariales por país y moneda para descartar outliers | A medias | clean.ts descarta rangos imposibles por ratio y topes; faltan percentiles por país, ocupación y moneda |
| 740 | P1 | Validar teléfonos de WhatsApp con libphonenumber y prefijo por país | A medias | El prefijo se preselecciona por país; falta validar con libphonenumber y guardar en E.164 |
| 741 | P2 | Mostrar husos horarios locales en el panel y en avisos de entrevista | A medias | El panel genera .ics de la entrevista; falta mostrar la hora en la zona del usuario y la de la empresa |
| 742 | P1 | Generar el CV en A4 o Letter según el país de la oferta | Falta servidor | El PDF del CV a medida se genera en el servidor; elegir Letter en EE. UU. y Canadá y A4 en el resto |
| 743 | P1 | Quitar foto, edad y estado civil del CV en ofertas de EE. UU., Reino Unido y Canadá | Falta servidor | Plantilla sin foto, edad ni estado civil para EE. UU., Reino Unido y Canadá en el generador de CV del servidor |
| 744 | P2 | Incluir foto profesional opcional en CV para Alemania, Austria y Suiza | Falta servidor | Subida de foto opcional y su inserción en el CV para DACH en el generador del servidor |
| 745 | P1 | Crear plantilla résumé de una página para EE. UU. con logros cuantificados | Falta servidor | Nueva plantilla résumé de una página con logros cuantificados en el generador y prompts del servidor |
| 746 | P3 | Ofrecer exportación en formato Europass para ofertas públicas y de la UE | Falta servidor | Exportar CV en formato Europass y su XML desde el generador del servidor |
| 747 | P3 | Adaptar el CV de Golfo con nacionalidad, estado de visado y disponibilidad | Falta servidor | Campos de nacionalidad, visado y preaviso en el perfil y su uso en CV para ofertas del Golfo |
| 748 | P1 | Generar el CV y el email en el idioma de la oferta, no en el de la interfaz | Falta servidor | Detectar idioma de la oferta y generar CV, carta y email en ese idioma; está en BACKEND.md |
| 749 | P2 | Adaptar la carta de presentación a la convención de cada país | Falta servidor | Prompts y plantillas de carta por país (Anschreiben, lettre de motivation, cover letter) en el servidor |
| 750 | P2 | Usar fórmulas de cortesía locales en el email al reclutador | Falta servidor | Fórmulas de cortesía por idioma y país en el prompt del email al reclutador |
| 751 | P2 | Programar envíos al reclutador en su horario laboral local | Falta servidor | Cola de envío con zona horaria de la oferta y franjas de 8 a 10 de martes a jueves locales |
| 752 | P1 | Integrar la API de InfoJobs para ofertas de España | Falta acceso de Carlos | La API de partners de InfoJobs exige alta y credenciales de Carlos; luego integrarla en la ingesta |
| 753 | P1 | Integrar la API pública de la Bundesagentur für Arbeit para Alemania | Falta servidor | Integrar la API gratuita de la Bundesagentur für Arbeit en la ingesta de ofertas de Supabase |
| 754 | P1 | Integrar la API Offres d'emploi de France Travail | Falta acceso de Carlos | La API de France Travail exige registro gratuito con credenciales; luego integrarla en la ingesta |
| 755 | P2 | Integrar EURES para cubrir ofertas de los 30 países del Espacio Económico Europeo | Falta servidor | Integrar EURES como fuente base en la ingesta de ofertas; revisar condiciones de reutilización |
| 756 | P2 | Integrar USAJOBS y Reed para EE. UU. y Reino Unido | Falta acceso de Carlos | USAJOBS y Reed exigen clave de API a nombre de Carlos; luego integrarlas en la ingesta del servidor |
| 757 | P1 | Leer los tablones públicos de Greenhouse, Lever, Ashby y Workable | Falta servidor | Leer los JSON públicos de Greenhouse, Lever, Ashby y Workable en la ingesta de ofertas |
| 758 | P2 | Buscar acuerdos con fuentes regionales de LATAM, India y Golfo | Decisión de Carlos | Negociar feeds con Computrabajo, Bumeran, Catho, Gupy, Naukri y Bayt: acuerdos comerciales |
| 759 | P1 | Mapear puestos a la clasificación multilingüe ESCO | Falta servidor | Asignar código ESCO a cada oferta en la ingesta; hoy solo hay un diccionario de puestos en clean.ts |
| 760 | P1 | Permitir buscar en un idioma y encontrar ofertas en otro | Falta servidor | Búsqueda multilingüe con sinónimos ESCO en la consulta de ofertas de Supabase |
| 761 | P1 | Autocompletar ciudades con nombres localizados de GeoNames | Pendiente en la web | Autocompletar con nombres alternativos de GeoNames en CitySearch; guardar el id geográfico pediría servidor |
| 762 | P2 | Mostrar chips de puestos populares según el país detectado | Pendiente en la web | Chips de puestos por país detectado en la home y landing por chip con la matriz de 8+ ofertas |
| 763 | P2 | Traducir ofertas bajo demanda marcadas como traducción automática | Falta acceso de Carlos | Botón Traducir con etiqueta y original visible; necesita API de traducción con clave o IA del servidor |
| 764 | P1 | Extraer idiomas exigidos por la oferta y filtrar por los del usuario | Falta servidor | Extraer idiomas exigidos y no enviar si el perfil no los cumple: lógica del agente |
| 765 | P1 | Preguntar permisos de trabajo en el perfil y filtrar por derecho a trabajar | Falta servidor | Campo de permisos de trabajo en el perfil y filtro en el matching; en BACKEND.md |
| 766 | P1 | Etiquetar ofertas con patrocinio de visado cruzando registros oficiales | Falta servidor | Cruzar empresas con registros oficiales de patrocinio UK, H-1B e IND en la base de ofertas |
| 767 | P2 | Crear guías de relocation por país con requisitos de visado actualizados | Pendiente en la web | Guías de relocation por país en el sistema de guías existente, con fuente oficial y fecha de revisión |
| 768 | P2 | Añadir filtro Acepta candidatos de otros países con relocation | A medias | Las landings ya filtran en el navegador; falta detectar relocation o visa support y el filtro |
| 769 | P1 | Clasificar el remoto por países y zonas horarias admitidas | A medias | clean.ts ya distingue remoto mundial y por país; falta zona horaria y no enviar US only en el agente |
| 770 | P1 | Definir tabla de precios por paridad de poder de compra en 4 o 5 niveles | Decisión de Carlos | Fijar precios Pro por nivel PPP y moneda local es decisión de negocio de Carlos |
| 771 | P1 | Validar el país del precio PPP con el país emisor de la tarjeta | Falta acceso de Carlos | Comparar país de facturación y BIN de la tarjeta exige Stripe Radar o webhook con la cuenta de Carlos |
| 772 | P1 | Respetar el Reglamento de geobloqueo al diferenciar precios dentro de la UE | Decisión de Carlos | Si se usa PPP dentro de la UE, decidir y documentar el cumplimiento del Reglamento 2018/302 |
| 773 | P1 | Activar precios en moneda local en el checkout de Stripe | Falta acceso de Carlos | Activar multimoneda o Adaptive Pricing y locale del checkout en la cuenta de Stripe de Carlos |
| 774 | P1 | Valorar un merchant of record como Paddle para delegar IVA global | Decisión de Carlos | Comparar Paddle u otro merchant of record frente a Stripe Tax y OSS: decisión fiscal y de costes |
| 775 | P2 | Registrar GST y consumo para servicios digitales en Reino Unido, Australia, India y Japón | Decisión de Carlos | Registros de GST y consumo en Reino Unido, Australia, India y Japón: trámites fiscales por país |
| 776 | P2 | Calcular sales tax de EE. UU. por estado con Stripe Tax | Falta acceso de Carlos | Activar Stripe Tax y el seguimiento de nexo por estado en la cuenta de Stripe de Carlos |
| 777 | P2 | Validar NIF-IVA con VIES y aplicar inversión del sujeto pasivo en /business | Falta acceso de Carlos | Validar NIF-IVA en VIES y facturar con inversión del sujeto pasivo requiere Stripe Tax y webhook |
| 778 | P1 | Emitir facturas válidas por país con numeración y datos fiscales | Falta acceso de Carlos | Facturas correlativas con datos fiscales: activar facturación de Stripe y webhook; falta el EIN de la LLC |
| 779 | P2 | Añadir Bizum y SEPA para España | Falta acceso de Carlos | Bizum no está en Stripe (pide TPV de banco o Redsys); SEPA se activa en la cuenta de Stripe de Carlos |
| 780 | P1 | Añadir Pix y boleto para Brasil y MB Way y Multibanco para Portugal | Falta acceso de Carlos | Activar Pix, boleto, MB Way y Multibanco en Stripe; Pix requiere entidad en Brasil o socio local |
| 781 | P2 | Añadir iDEAL o Wero, Bancontact, BLIK y Przelewy24 para Benelux y Polonia | Falta acceso de Carlos | Activar iDEAL o Wero, Bancontact, BLIK y Przelewy24 en la cuenta de Stripe de Carlos |
| 782 | P2 | Añadir UPI para India, OXXO para México y PSE para Colombia | Falta acceso de Carlos | UPI, OXXO y PSE dependen de Stripe o de pasarelas locales (dLocal, Razorpay) con cuenta de Carlos |
| 783 | P1 | Cumplir CCPA y CPRA con aviso en la recogida y enlace de no venta ni compartición | Pendiente en la web | Aviso de categorías al subir CV, enlace Do Not Sell or Share y respeto de la señal GPC en el banner |
| 784 | P1 | Cumplir LGPD antes de lanzar pt-BR con encarregado y base legal por tratamiento | Decisión de Carlos | Nombrar encarregado LGPD y revisar la política en portugués con abogado antes de lanzar pt-BR |
| 785 | P1 | Pagar la tasa de protección de datos del ICO para el Reino Unido | Decisión de Carlos | Pagar la data protection fee del ICO y nombrar representante en Reino Unido |
| 786 | P1 | Hacer una evaluación de impacto EIPD por perfilado con IA de CVs | Decisión de Carlos | Encargar la EIPD y el registro de actividades de tratamiento, con revisión legal |
| 787 | P1 | Cumplir la transparencia del Reglamento europeo de IA en asistente y documentos | A medias | Privacidad y términos ya dicen que los textos son de IA y revisables; falta aviso en el asistente y límites del % |
| 788 | P1 | Evaluar si /empresas entra como IA de alto riesgo del anexo III del AI Act | Decisión de Carlos | Delimitar con abogado si /empresas filtra candidatos y entra en alto riesgo del anexo III |
| 789 | P1 | Cumplir normas de email comercial por país en avisos y newsletters | Falta servidor | Separar emails transaccionales y comerciales con consentimiento previo, dirección postal y baja traducida |
| 790 | P1 | Añadir List-Unsubscribe de un clic y plantillas de email traducidas | Falta servidor | List-Unsubscribe-Post de un clic y plantillas traducidas en el envío de emails del servidor |
| 791 | P1 | Aprobar plantillas de WhatsApp Business por idioma con opt-in explícito | Falta acceso de Carlos | Plantillas de WhatsApp aprobadas por idioma en la cuenta de WhatsApp Business de Carlos, con opt-in |
| 792 | P1 | Definir plazos de conservación de CVs y borrado automático por inactividad | A medias | Ya hay borrar cuenta y exportar datos en el panel; falta borrado automático a 12 meses con aviso previo |
| 793 | P1 | Publicar Impressum y mentions légales antes de lanzar alemán y francés | Decisión de Carlos | Impressum y mentions légales solo al lanzar alemán y francés; requieren datos fiscales completos de la LLC |
| 794 | P1 | Cumplir la Ley Europea de Accesibilidad en la compra del plan Pro | A medias | Hay declaración de accesibilidad y aria-labels; falta auditoría WCAG 2.2 AA de alta, subida de CV y checkout |
| 795 | P1 | Traducir términos y privacidad con revisión de abogado local por mercado | Decisión de Carlos | Encargar revisión de términos y privacidad a abogados locales de BR, FR y DE y versionarlos |
| 796 | P2 | Ofrecer soporte en varios idiomas con alias de email y respuesta en el idioma del usuario | Falta acceso de Carlos | Alias por idioma y autorrespuesta traducida se configuran en el proveedor de correo de hello@ |
| 797 | P2 | Forzar que el asistente IA responda en el idioma del usuario | Falta servidor | Pasar el locale del perfil en el prompt del asistente IA del servidor; el aviso de 12 usos ya se traduce en web |
| 798 | P2 | Escribir textos únicos con datos locales en cada landing traducida | A medias | Las landings ya muestran sueldo habitual y ofertas reales; faltan empresas que más contratan y normas de CV |
| 799 | P2 | Crear landings de trabajos para nómadas digitales con visados de nómada por país | Pendiente en la web | Landings de nómadas digitales cruzando ofertas remotas con guías de visado y enlace a la fuente oficial |
| 800 | P1 | Lanzar primero en mercados hispanohablantes con alta búsqueda de empleo | Decisión de Carlos | Priorizar México, Colombia, Argentina, Chile y Perú con fuentes locales es decisión de negocio |

## Datos, rendimiento y seguridad

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 801 | P0 | Descarta sueldos con max/min mayor de 4 como el 1349-934000 EUR/año | A medias | La web oculta horquillas con ratio >3,5 en landing; falta marcarlo en la ingesta y que la ficha del Worker no muestre el sueldo crudo |
| 802 | P0 | Detecta sueldos mensuales u horarios mal anualizados por umbral por país | A medias | clean.ts descarta mezclas mensual/anual y anualiza al mostrar; falta reinterpretar por umbral por país y guardar el periodo en la base |
| 803 | P1 | Oculta el bloque de sueldo cuando haya menos de 5 ofertas con sueldo válido | Pendiente en la web | salaryRange en Jobs.tsx exige solo 3 ofertas con sueldo; subir a 5 y mostrar texto de muestra insuficiente |
| 804 | P1 | Guarda divisa y periodo del sueldo como campos separados y normalizados | Falta servidor | Hoy salary es un texto libre; hay que añadir salary_min, salary_max, currency, period y source_raw en Supabase e ingesta |
| 805 | P1 | Distingue sueldos estimados por Adzuna de los publicados por la empresa | Falta servidor | La API pública no trae salary_is_predicted; hay que guardarlo en la ingesta de Adzuna y exponerlo para etiquetarlo en la web |
| 806 | P0 | Quita prefijos numéricos y sufijos redundantes en nombres de empresa | Hecho | cleanCompany en clean.ts y en el Worker quita números iniciales y 'Company'; el nombre legal aparte iría en el servidor |
| 807 | P1 | Crea una tabla de empresas canónicas con alias y dominio web | Falta servidor | Tabla de empresas canónicas con alias, dominio, logo y LinkedIn en Supabase; no existe |
| 808 | P2 | Resuelve el dominio de cada empresa para obtener su logo de forma fiable | Falta servidor | Resolver dominio desde email u URL de oferta y cachear logos en R2 requiere job de servidor y bucket |
| 809 | P0 | Aplica trim y colapso de espacios a títulos antes de guardar y en JSON-LD | Hecho | cleanTitle recorta y colapsa espacios en web, prerender y JSON-LD del Worker |
| 810 | P1 | Normaliza títulos en mayúsculas y elimina ruido como (m/f/d) o URGENTE | A medias | Hecho MAYÚSCULAS, (m/f/d) y URGENTE; faltan emojis y códigos de referencia, y guardarlos como metadatos en el servidor |
| 811 | P2 | Extrae seniority del título a un campo propio (junior, senior, lead, head) | A medias | levelOf deduce el nivel en la web y hay filtro por nivel; falta guardarlo como campo en la base para el encaje del agente |
| 812 | P0 | Clasifica cada oferta con un código ESCO de ocupación | Falta servidor | Clasificación ESCO con embeddings en la ingesta; no existe |
| 813 | P2 | Mapea ESCO a O*NET SOC para las ofertas de EE. UU. y Reino Unido | Falta servidor | Depende de tener ESCO; mapeo a O*NET SOC en la base |
| 814 | P1 | Guarda una confianza de clasificación y revisa a mano las de baja confianza | Falta servidor | Guardar score del clasificador y cola de revisión manual; requiere tabla y panel de servidor |
| 815 | P2 | Construye un set de 500 ofertas etiquetadas para medir precisión por categoría | Decisión de Carlos | Etiquetar a mano 500 ofertas reales exige tiempo de una persona y decidir quién lo hace |
| 816 | P1 | Extrae habilidades ESCO de cada descripción para el encaje con el CV | Falta servidor | Extracción de skills ESCO en oferta y CV y encaje ponderado en el agente |
| 817 | P0 | Deja de mostrar % de encaje a visitantes sin CV en landings | Hecho | Quitado el % de encaje a visitantes sin CV |
| 818 | P0 | Deduplica ofertas por hash de empresa canónica, título normalizado y ciudad | Falta servidor | Clave company_id + título + ciudad + semana en la ingesta; necesita empresas canónicas |
| 819 | P1 | Detecta casi duplicados con MinHash sobre la descripción | Falta servidor | MinHash/LSH sobre descripciones en la ingesta |
| 820 | P1 | Elige una oferta maestra por grupo priorizando la fuente directa del ATS | Falta servidor | Elegir oferta maestra por grupo de duplicados en la base |
| 821 | P0 | Bloquea envíos duplicados de CV al mismo reclutador para la misma vacante | Falta servidor | Comprobación antes del envío en el agente; ya listado en BACKEND.md (no dos veces a la misma empresa) |
| 822 | P0 | Puntúa cada oferta con un riesgo de estafa basado en señales conocidas | Falta servidor | Score de riesgo de estafa en la ingesta |
| 823 | P0 | Verifica que el dominio del email del reclutador coincide con la empresa | Falta servidor | Comparar dominio del reclutador y MX antes de enviar; lógica del agente |
| 824 | P2 | Comprueba la antigüedad del dominio del reclutador vía WHOIS o RDAP | Falta servidor | Consulta RDAP de antigüedad del dominio en la ingesta o antes del envío |
| 825 | P1 | Añade un botón Reportar oferta en cada ficha con motivos tipificados | A medias | Botón Reportar con motivos hecho, solo envía un evento; falta tabla en Supabase y ocultar tras 3 reportes |
| 826 | P1 | Mantén una lista negra de empresas y dominios fraudulentos compartida por fuentes | Falta servidor | Tabla de lista negra de empresas y dominios filtrada en la ingesta |
| 827 | P0 | Ordena por defecto por fecha de publicación y relevancia, no por antigüedad | Hecho | rankJobs ordena por frescura (7 y 21 días) y luego relevancia; las más recientes primero |
| 828 | P0 | Caduca ofertas a los 30 días salvo que la fuente confirme que siguen vivas | Falta servidor | valid_through y renovación según la fuente en la base; la web solo filtra 45 días en prerender |
| 829 | P1 | Revalida diariamente la URL de origen y marca 404 o redirect como cerrada | Falta servidor | Cron que hace HEAD a URLs de origen y cierra ofertas en la base; no existe |
| 830 | P1 | Devuelve 410 Gone en fichas /oferta/<id> caducadas con ofertas similares | A medias | El Worker devuelve 410 y noindex (pendiente de publicar); falta el bloque de ofertas similares |
| 831 | P1 | Incluye validThrough y datePosted reales en el JSON-LD JobPosting | A medias | datePosted real en el JSON-LD del Worker; validThrough es fecha + 60 días fija, falta caducidad real del servidor |
| 832 | P2 | Muestra 'Publicada hace X días' y 'Verificada hace X horas' en cada oferta | A medias | Ya se muestra 'hace X días'; 'Verificada hace X horas' necesita la fecha de última comprobación del servidor |
| 833 | P1 | Ingesta ofertas desde la API pública de Greenhouse job boards | Falta servidor | Ya llegan ofertas con fuente greenhouse; ampliar la lista de tokens y la frecuencia en la ingesta |
| 834 | P1 | Ingesta ofertas desde la API pública de postings de Lever | Falta servidor | Conector de Lever en la ingesta; no aparece como fuente |
| 835 | P1 | Ingesta ofertas desde la API pública de Ashby job board | Falta servidor | Ya hay fuente ashby; falta aprovechar la compensación y ampliar empresas en la ingesta |
| 836 | P2 | Ingesta ofertas de portales Workday de grandes empresas | Falta servidor | Conector Workday cxs con paginación en la ingesta |
| 837 | P2 | Añade conectores para SmartRecruiters, Recruitee, Personio y Teamtailor | Falta servidor | Conectores SmartRecruiters, Recruitee, Personio y Teamtailor en la ingesta |
| 838 | P2 | Descubre automáticamente qué ATS usa cada empresa canónica | Falta servidor | Rastreador que detecta el ATS de cada empresa canónica |
| 839 | P2 | Lee JobPosting schema.org de páginas de empleo de empresas | Falta servidor | Rastreador de JobPosting en webs de empleo respetando robots.txt |
| 840 | P1 | Registra por oferta la fuente, el ID externo y la licencia de uso | A medias | Se guarda la fuente y se muestra 'Jobs by Adzuna'; faltan external_id y licencia por oferta en la base |
| 841 | P1 | Crea un panel de salud de fuentes con volumen diario y tasa de error | Falta servidor | Panel de salud por fuente con métricas de ingesta; los datos están en el servidor |
| 842 | P0 | Calcula el contador del hero desde la base de datos con ofertas deduplicadas | A medias | El contador ya sale de la base (publicStats); falta excluir duplicados, caducadas y fraude en el servidor |
| 843 | P1 | Muestra junto al contador la fecha de actualización y qué cuenta | A medias | Ya dice 'actualizado hoy'; falta hora, ventana de días y enlace a metodología en la web |
| 844 | P1 | Haz que el texto 'N ofertas en los últimos 60 días' cuadre con la lista visible | Pendiente en la web | Añadir a check-seo un test que compare el número del texto con las ofertas listadas y el filtro de fecha |
| 845 | P0 | Prerenderiza cada landing y ficha con su propio title, canonical y description | Hecho | Prerender con title, canonical y description propios en todas las URLs públicas; fichas vía Worker |
| 846 | P0 | Sirve fichas /oferta/<id> con un Worker que inyecte head y contenido en el edge | Hecho | El Worker inyecta head, JSON-LD y contenido en /oferta/<id>; falta publicarlo con el OK de Carlos |
| 847 | P1 | Cachea en el edge las fichas de oferta con stale-while-revalidate | A medias | Ficha con max-age=600; faltan s-maxage y stale-while-revalidate, y la purga por etiqueta necesita token de Cloudflare |
| 848 | P0 | Añade un test en CI que falle si dos URLs comparten title o canonical | Hecho | check-seo en el build falla si hay title, canonical o description duplicados |
| 849 | P0 | Elimina la animación de opacidad de la caja de subir CV en móvil | Hecho | Caja de subir CV sin animación de entrada |
| 850 | P1 | Fija un presupuesto de 150 KB de JS comprimido por página y falla el build si se supera | Pendiente en la web | Añadir size-limit o script en el build que mida el JS por ruta y falle por encima de 150 KB |
| 851 | P2 | Divide el bundle por rutas y carga el asistente IA y el subidor bajo demanda | A medias | Rutas con lazy y el asistente solo en el panel; falta sacar el subidor y parser de CV del bundle de la portada |
| 852 | P0 | Carga Microsoft Clarity solo tras consentimiento y después de la interacción | Falta acceso de Carlos | Clarity ya solo carga con consentimiento en analytics.ts; falta el ID de Clarity de Carlos (o configurarlo en Zaraz) |
| 853 | P2 | Reserva espacio fijo para las tarjetas de oferta y el contador mientras cargan | A medias | Skeletons en el panel hechos; falta reservar altura al contador de la portada y a las tarjetas de landing |
| 854 | P2 | Sirve imágenes de logos y casas en AVIF/WebP con tamaños explícitos y lazy | Hecho | Imágenes en WebP y sin imágenes bajo el pliegue; aplicar width, height y lazy cuando haya logos |
| 855 | P1 | Precalcula en KV los listados de cada landing en lugar de consultarlos en cliente | A medias | El listado va en el HTML prerenderizado; falta un rebuild diario programado para que no envejezca |
| 856 | P1 | Pasa Lighthouse CI en cada pull request con umbrales mínimos | Pendiente en la web | Workflow de GitHub Actions con Lighthouse CI sobre home, landing y ficha |
| 857 | P3 | Añade speculation rules para precargar la ficha al pasar el ratón por una oferta | Pendiente en la web | Añadir script speculationrules con prefetch moderado para /oferta/ en el HTML |
| 858 | P1 | Configura monitores de disponibilidad cada minuto en home, API y envío de CV | Falta acceso de Carlos | Necesita cuenta en un servicio de uptime y destino de alertas de Carlos |
| 859 | P1 | Alerta si la ingesta diaria de ofertas cae más de un 30% frente a la media | Falta servidor | Comparar ingesta diaria por fuente con la media de 7 días y alertar; datos en el servidor |
| 860 | P0 | Monitoriza la tasa de rebote y entrega de los emails a reclutadores | Falta servidor | Webhooks de bounce y spam de Resend y pausa automática del envío en el backend |
| 861 | P1 | Captura errores de JavaScript del cliente con Sentry y source maps | Falta acceso de Carlos | Integración trivial; falta el DSN de Sentry de Carlos |
| 862 | P1 | Escribe tests E2E con Playwright del flujo subir CV hasta ver ofertas | Pendiente en la web | Tests Playwright en CI del flujo subir CV hasta ver ofertas; no existen |
| 863 | P1 | Añade tests E2E del buscador sin registro y de cada chip de la home | Pendiente en la web | Tests E2E del buscador y de los chips de la home; no existen |
| 864 | P2 | Ejecuta un smoke test sintético en producción cada 15 minutos | Pendiente en la web | Workflow programado cada 15 min con Playwright contra producción; las alertas usan avisos de GitHub |
| 865 | P1 | Valida el JSON-LD JobPosting de las fichas en CI contra los requisitos de Google | Pendiente en la web | check-seo no valida el JobPosting; añadir test de campos obligatorios sobre la salida del Worker |
| 866 | P1 | Publica una Content-Security-Policy estricta con nonces vía _headers | Pendiente en la web | No hay CSP; añadirla en SEC del Worker en modo report-only con Supabase, Google y Clarity |
| 867 | P1 | Añade HSTS con preload, X-Content-Type-Options y Referrer-Policy | A medias | nosniff y Referrer-Policy hechos; HSTS sin preload y con 1 año; el alta en la lista preload la decide Carlos |
| 868 | P2 | Restringe con Permissions-Policy cámara, micro, geolocalización y pagos | A medias | Permissions-Policy sin payment=() y micro en self; falta frame-ancestors 'none' (hoy X-Frame-Options SAMEORIGIN) |
| 869 | P0 | Aplica rate limiting por IP a búsqueda, subida de CV y asistente IA | Falta acceso de Carlos | Reglas de rate limiting en el panel de Cloudflare de Carlos; el límite de usos del plan va en el servidor |
| 870 | P1 | Añade Turnstile al envío de CV y a la activación del agente gratis | Falta acceso de Carlos | Necesita site key y secret de Turnstile y verificación en el servidor |
| 871 | P0 | Valida el CV por tipo real (magic bytes), tamaño máximo 10 MB y número de páginas | Falta servidor | La web limita tipos al elegir; la comprobación por magic bytes, tamaño y páginas debe hacerse en el servidor |
| 872 | P1 | Escanea con antivirus cada CV subido antes de procesarlo | Falta servidor | Escaneo antivirus de CV en el pipeline de subida |
| 873 | P0 | Sube los CV con URL firmada a un bucket privado, nunca público | Falta servidor | URLs firmadas y bucket privado en Supabase Storage; revisar configuración del bucket |
| 874 | P0 | Activa Row Level Security en todas las tablas de Supabase con datos de usuario | Falta servidor | Revisión de RLS pendiente; ya listada en BACKEND.md |
| 875 | P2 | Cifra en reposo los CV y los teléfonos de WhatsApp con claves por usuario | Falta servidor | Cifrado a nivel de aplicación con claves por usuario en el backend |
| 876 | P1 | Implementa borrado total de cuenta y CV en autoservicio con confirmación | A medias | Botón de borrar cuenta con confirmación por email escrito ya existe; falta borrado completo y aviso por email en servidor |
| 877 | P1 | Borra automáticamente CV de visitantes sin registro a las 24 horas | Falta servidor | Cron de purga de CV sin alta a las 24 h en Supabase |
| 878 | P2 | Permite exportar todos los datos del usuario en un ZIP con JSON y PDFs | Hecho | Exportación de datos en JSON y PDF desde el panel ya existe; un ZIP con los CV originales sería extra |
| 879 | P1 | Registra en un log auditable cada envío de CV a un reclutador | Falta servidor | Log de cada envío con versión del CV y resultado de entrega en la base; el panel ya lista candidaturas |
| 880 | P0 | Mueve las claves de Adzuna, IA y email a secretos de Workers y rótalas | Falta acceso de Carlos | No hay claves privadas en el JS ni en el Worker; la rotación cada 90 días necesita las cuentas de Adzuna, IA y Resend |
| 881 | P1 | Activa escaneo de secretos y Dependabot en el repositorio | Falta acceso de Carlos | Activar secret scanning, push protection y Dependabot en los ajustes de GitHub de Carlos |
| 882 | P1 | Protege el asistente IA frente a inyección de prompt desde CV y ofertas | Falta servidor | Delimitar datos y validar el email destino en el prompt y herramientas del agente |
| 883 | P1 | Corrige el contraste de textos grises y de la caja de CV a ratio 4,5:1 | Pendiente en la web | Auditar con axe los grises y placeholders y subir el contraste a 4,5:1 |
| 884 | P1 | Haz accesible por teclado y lector de pantalla la zona de subir CV | Hecho | Zona de subida accesible por teclado y con aria-live (auditoría 431 y 432) |
| 885 | P1 | Añade foco visible de al menos 2 px y que no quede tapado por cabeceras fijas | A medias | :focus-visible de 2 px hecho; falta scroll-padding-top igual a la cabecera fija |
| 886 | P2 | Garantiza objetivos táctiles de 24x24 px en chips, filtros y paginación | Pendiente en la web | Revisar chips, selector ES/EN, paginación y footer para objetivos de 24x24 px |
| 887 | P1 | Declara lang correcto en html y en fragmentos en otro idioma | A medias | html lang correcto por ruta hecho; falta lang=en en textos de oferta en inglés |
| 888 | P2 | Anuncia a lectores de pantalla los cambios de ruta de la SPA y el número de resultados | A medias | aria-live en resultados de landing; falta mover el foco al H1 al cambiar de ruta |
| 889 | P1 | Ejecuta axe-core en los tests E2E y bloquea merges con violaciones serias | Pendiente en la web | Integrar @axe-core/playwright en los tests E2E y bloquear con serious o critical |
| 890 | P2 | Publica una declaración de accesibilidad con canal de contacto | Hecho | Declaración de accesibilidad publicada con contacto |
| 891 | P2 | Centraliza logs de Workers y Supabase con retención de 30 días y trazas por petición | Falta servidor | Logpush de Workers y logs de Supabase a un destino común con request_id |
| 892 | P1 | Define métricas de negocio observables: CV enviados, entregados, respuestas, entrevistas | Falta servidor | Eventos del embudo de envío, entrega, respuesta y entrevista en el backend |
| 893 | P1 | Activa backups diarios con point-in-time recovery en Supabase y prueba restauraciones | Decisión de Carlos | PITR es un extra de pago de Supabase y pide entorno de prueba; Carlos debe decidir el gasto |
| 894 | P2 | Versiona y respalda el bucket de CV con retención alineada con el borrado RGPD | Falta servidor | Versionado o copia del bucket de CV con caducidad de 35 días |
| 895 | P2 | Escribe un runbook de incidentes con contactos, pasos de rollback y comunicación | Decisión de Carlos | El runbook necesita contactos, responsables y decisiones de comunicación de Carlos |
| 896 | P1 | Detectar ofertas de pirámide, MLM y comisión pura | Falta servidor | Clasificador de MLM y comisión pura en la ingesta |
| 897 | P2 | Guardar el historial de cambios de cada oferta | Falta servidor | Tabla de historial de cambios por oferta entre rastreos |
| 898 | P1 | Probar la restauración de backups una vez al mes | Falta servidor | Restauración mensual en entorno aparte; depende de backups y de un proyecto de prueba en Supabase |
| 899 | P1 | Comprobar a diario que el enlace original de cada oferta sigue vivo | Falta servidor | Igual que 829: cron de comprobación de URLs que cierra ofertas en la base |
| 900 | P1 | Medir la tasa de respuesta por fuente de ofertas y retirar las que no rinden | Falta servidor | Medir respuestas por fuente y ajustar pesos en el agente |

## Empresas, crecimiento y negocio

| # | Prioridad | Mejora | Estado | Nota |
|---|---|---|---|---|
| 901 | P0 | Unifica /empresas y /business en una sola URL por idioma con redirección 301 | Hecho | /empresas (ES) y /business (EN) ya son una URL por idioma con hreflang cruzado y x-default en el prerender. |
| 902 | P0 | Sirve title, canonical y description propios en el HTML de /empresas y /business | Hecho | El prerender sirve en /empresas y /business title, description, canonical y og propios sin JS. |
| 903 | P1 | Publica las cifras de entrevistas conseguidas con la metodología de recuento al lado | Decisión de Carlos | Faltan datos reales de entrevistas validadas y decidir la metodología; la web solo mostraría lo que dé el servidor. |
| 904 | P0 | Explica cómo se calcula la garantía de 1 entrevista al mes antes de cobrar | Hecho | /precios ya define qué cuenta como entrevista, cómo se reclama (15 días) y plazo de devolución (10 días laborables). |
| 905 | P2 | Publica un registro trimestral de devoluciones por garantía con número y porcentaje | Decisión de Carlos | Necesita cifras reales de devoluciones Pro y decidir publicarlas cada trimestre. |
| 906 | P1 | Crea el formulario Publicar oferta gratis en /empresas con alta en menos de 2 minutos | Falta servidor | /empresas es outplacement; publicar ofertas exige tabla, función de alta y moderación en Supabase. |
| 907 | P1 | Haz obligatorio el rango salarial en toda oferta publicada por empresas | Falta servidor | Depende del formulario de ofertas de empresa; la validación del rango debe vivir también en la BD. |
| 908 | P1 | Verifica empresas por dominio de email corporativo y muestra la insignia Verificada | Falta servidor | Verificar dominio con enlace por email requiere Resend, tabla de empresas y función en Supabase. |
| 909 | P1 | Crea perfiles públicos de empresa en /empresa/<slug> con ofertas activas y sueldos | Pendiente en la web | Se pueden prerenderizar fichas /empresa/<slug> con las ofertas y sueldos ya leídos en el build, con JSON-LD. |
| 910 | P0 | Normaliza nombres de empresa antes de crear perfiles para evitar casos como 6000 Accenture | A medias | cleanCompany en src/lib/clean.ts limpia prefijos y sufijos; falta diccionario de alias para unificar perfiles. |
| 911 | P2 | Permite a la empresa reclamar su perfil con verificación de dominio | Falta servidor | Reclamar perfil requiere cuentas de empresa, verificación de dominio y emails desde Supabase. |
| 912 | P2 | Lanza opiniones de empleados moderadas con verificación por email corporativo | Falta servidor | Opiniones con verificación por email corporativo y moderación necesitan BD, emails y panel de moderación. |
| 913 | P2 | Publica una política de moderación de opiniones con criterios y plazos de revisión | Decisión de Carlos | Hay que decidir criterios y plazos de moderación; publicar solo tiene sentido si se lanzan opiniones. |
| 914 | P3 | Permite a la empresa verificada responder públicamente a cada opinión | Falta servidor | Respuestas públicas de empresa dependen de opiniones y cuentas de empresa verificadas en Supabase. |
| 915 | P1 | Muestra al reclutador candidatos ya filtrados con nota de encaje y motivo explicado | Falta servidor | No existe panel de empresa; la nota de encaje con requisitos sale del agente en el servidor. |
| 916 | P1 | Añade en cada email del agente al reclutador un enlace para marcar Entrevista o Descarte | Falta servidor | Los emails al reclutador los envía el agente en Supabase; el enlace y su registro van allí. |
| 917 | P0 | Incluye en los envíos al reclutador un enlace visible para dejar de recibir candidatos | Falta servidor | Previsto en BACKEND.md: enlace de baja para empresas en los envíos del agente. |
| 918 | P1 | Limita los envíos por reclutador y semana y publica ese límite en /empresas | Falta servidor | El límite se aplica en la cola de envíos del agente; luego se publica en /empresas. |
| 919 | P2 | Crea un plan Empresa con precio público por oferta destacada | Decisión de Carlos | Falta decidir precio y producto de oferta destacada; hoy /empresas solo vende outplacement a 99 €. |
| 920 | P3 | Añade en /empresas una calculadora de coste por contratación frente a portales | Pendiente en la web | Calculadora en cliente con cifras que mete el reclutador; no necesita backend. |
| 921 | P2 | Publica un feed XML de ofertas compatible con agregadores para empresas que publiquen | Falta servidor | Sin ofertas publicadas por empresas no hay feed propio; requiere inventario y endpoint en Supabase. |
| 922 | P2 | Integra la publicación de ofertas con ATS populares como Greenhouse, Lever y Workable | A medias | Ya se leen job boards de Greenhouse y Ashby; faltan Lever y Workable en el importador del servidor. |
| 923 | P3 | Solicita entrar en los marketplaces de partners de Teamtailor y Personio | Decisión de Carlos | Solicitud comercial a Teamtailor y Personio y desarrollo de integración: decisión y contacto de Carlos. |
| 924 | P2 | Publica una API pública de solo lectura de ofertas con clave gratuita y límites claros | Falta servidor | API con claves y límites requiere función o Worker con BD de claves y rate limit. |
| 925 | P3 | Documenta la API con OpenAPI y ejemplos en curl, Python y JavaScript | Falta servidor | Depende de que exista la API; la documentación OpenAPI se escribe después. |
| 926 | P1 | Revisa los términos de Adzuna sobre atribución y reutilización antes de abrir la API | Decisión de Carlos | Revisión legal de la licencia de Adzuna y autorización escrita antes de abrir API. |
| 927 | P0 | Depura outliers salariales antes de publicar cualquier informe o rango en landings | A medias | cleanSalary descarta rangos imposibles y landings usan p25 a p75; falta recorte p5 a p95 y aviso de pocas ofertas. |
| 928 | P1 | Publica una página de metodología de datos enlazada desde cada informe y landing | Pendiente en la web | Página estática de metodología enlazada desde landings; /como-aplicamos ya explica parte de las fuentes. |
| 929 | P2 | Descarga en CSV los datos agregados de cada informe con licencia CC BY | Pendiente en la web | Se puede generar CSV agregado en el build con licencia CC BY; no hay informes aún. |
| 930 | P2 | Crea una sala de prensa en /prensa con logos, datos clave y contacto de prensa | A medias | La página /prensa es solo web, pero falta crear el buzón prensa@jobersity.com y cifras verificadas. |
| 931 | P2 | Envía cada informe mensual a una lista de 50 periodistas de empleo y economía | Decisión de Carlos | Construir lista de 50 periodistas y enviar notas es trabajo comercial de Carlos. |
| 932 | P1 | Publica rankings de sueldo por puesto y ciudad como páginas indexables | Pendiente en la web | Las landings /empleo ya calculan rango; faltan páginas /sueldos/<puesto>-<ciudad> prerenderizadas. |
| 933 | P2 | Muestra el tamaño de muestra junto a cada dato salarial publicado | Hecho | Las landings muestran el rango con según N ofertas con sueldo publicado. |
| 934 | P1 | Lanza un programa de referidos: un mes Pro gratis por cada amigo que active Pro | A medias | Existe enlace de referido en el panel (3 amigos, 1 mes); la recompensa por pago del referido va en servidor. |
| 935 | P2 | Da al referido gratuito 10 candidaturas extra en su primer mes | Decisión de Carlos | La auditoría lo deja pendiente de decidir; luego el cupo extra se aplica en el servidor. |
| 936 | P2 | Pide el referido justo cuando el usuario marca una entrevista conseguida | Pendiente en la web | Al marcar entrevista en Panel.tsx se puede mostrar el enlace de referido con mensaje para WhatsApp y LinkedIn. |
| 937 | P2 | Crea un programa de afiliados con comisión recurrente y panel propio | Falta acceso de Carlos | Requiere cuenta en Rewardful o similar conectada a Stripe y decidir comisiones. |
| 938 | P1 | Prohíbe a los afiliados prometer empleo o entrevistas seguras en sus contenidos | Decisión de Carlos | Redactar términos de afiliado con reclamos vetados; depende de lanzar el programa. |
| 939 | P1 | Ofrece licencias gratuitas o con descuento a servicios de empleo de universidades | Decisión de Carlos | Acuerdos con universidades y política de licencias son decisión comercial de Carlos. |
| 940 | P2 | Crea un panel para universidades con métricas agregadas y anónimas de sus alumnos | Falta servidor | Panel de universidad con métricas agregadas por cohorte requiere códigos y consultas en Supabase. |
| 941 | P2 | Acuerda con bootcamps tecnológicos un plan Pro para sus graduados | Decisión de Carlos | Acuerdos con Ironhack o The Bridge son negociación comercial de Carlos. |
| 942 | P1 | Crea un plan gratuito Pro para desempleados de larga duración con verificación sencilla | Decisión de Carlos | Plan social gratuito y verificación de paro es decisión de negocio; luego servidor. |
| 943 | P1 | Borra el justificante de desempleo tras verificarlo y explícalo en la solicitud | Falta servidor | Borrar el justificante tras verificar y guardar solo la fecha se hace en Supabase Storage. |
| 944 | P2 | Propón un piloto a servicios públicos de empleo autonómicos con licencias gestionadas | Decisión de Carlos | Piloto con SEPE o servicios autonómicos es contratación pública y negociación de Carlos. |
| 945 | P2 | Ofrece cuentas para ONGs de inserción laboral con varios usuarios por técnico | Decisión de Carlos | Requiere acuerdos con ONGs y desarrollo de panel multiusuario en servidor. |
| 946 | P3 | Publica una página de impacto social con licencias donadas y entrevistas confirmadas | Decisión de Carlos | Sin programa social ni cifras reales no hay datos para /impacto. |
| 947 | P1 | Lanza una newsletter semanal por puesto y ciudad con ofertas nuevas y sueldos | A medias | Las landings ya captan email con source seo_alert; falta el envío semanal desde el servidor. |
| 948 | P0 | Usa doble opt-in y baja en un clic en todas las listas de email | Falta servidor | Doble opt-in y List-Unsubscribe se implementan en los envíos de Supabase y Resend. |
| 949 | P2 | Envía una newsletter mensual para reclutadores con el informe de mercado | Falta servidor | Lista B2B separada y envío mensual requieren BD y emails; además no existe informe aún. |
| 950 | P3 | Crea una comunidad gratuita de búsqueda de empleo con canales por profesión | Decisión de Carlos | Abrir y moderar comunidad en Discord o Circle es decisión y trabajo de Carlos. |
| 951 | P3 | Organiza revisiones de CV en directo mensuales con la nota de CV como gancho | Decisión de Carlos | Organizar sesiones en directo requiere persona, fechas y voluntarios. |
| 952 | P1 | Separa las campañas de Google Ads por idioma, país y profesión | Falta acceso de Carlos | Se hace en la cuenta de Google Ads de Carlos; las landings por puesto y ciudad ya existen. |
| 953 | P0 | Corrige title y canonical de las landings antes de escalar inversión en Google Ads | Hecho | El prerender sirve title y canonical propios en todas las landings; check-seo lo valida. |
| 954 | P1 | Importa en Google Ads la conversión de alta con CV y la de pago Pro | Falta acceso de Carlos | El código de conversiones está listo; falta el ID de Google Ads en src/config.ts. |
| 955 | P0 | Activa Consent Mode v2 en Zaraz para campañas en el Espacio Económico Europeo | Falta acceso de Carlos | Consent Mode v2 ya está en analytics.ts con banner; faltan IDs y configurar Zaraz en Cloudflare. |
| 956 | P2 | Crea una lista de palabras clave negativas compartida para las campañas | Falta acceso de Carlos | Lista de negativas se crea en la cuenta de Google Ads de Carlos. |
| 957 | P2 | Lanza una campaña de búsqueda B2B para /empresas con términos de reclutamiento | Decisión de Carlos | /empresas es outplacement, no portal de ofertas; antes hay que decidir producto B2B. |
| 958 | P1 | Revisa que todos los anuncios eviten promesas como entrevistas garantizadas | Falta acceso de Carlos | Revisión de textos en la cuenta de Google Ads; la web ya evita promesas absolutas. |
| 959 | P3 | Prueba campañas Performance Max con feed de ofertas solo tras tener conversiones fiables | Decisión de Carlos | Condicionado a tener 30 conversiones Pro mensuales medidas; decisión de inversión. |
| 960 | P1 | Añade parámetros UTM normalizados en todos los enlaces de campañas y newsletters | A medias | La web captura utm_ y gclid en el alta; falta fijar la convención en campañas y newsletters. |
| 961 | P0 | Define y mide el embudo completo desde visita hasta entrevista confirmada | A medias | La web envía eventos con track(); faltan eventos del servidor (respuesta, entrevista, pago) y el embudo. |
| 962 | P1 | Guarda la fuente UTM del primer contacto en el registro de cada usuario | A medias | El alta manda utm() con el lead; falta que el servidor guarde el primer contacto sin sobrescribir. |
| 963 | P1 | Crea un panel interno de cohortes semanales de activación y retención | Falta servidor | Cohortes de activación y retención son consultas en Supabase; Admin podría mostrarlas después. |
| 964 | P2 | Mide el tiempo hasta la primera respuesta de reclutador por usuario | Falta servidor | Requiere detectar respuestas de reclutador y alertas en el servidor. |
| 965 | P2 | Envía una encuesta NPS a los 30 días de alta y tras cada entrevista confirmada | Falta servidor | Encuesta NPS por email a los 30 días y tras entrevista requiere cron y Resend. |
| 966 | P1 | Pregunta el motivo de baja al cancelar el plan Pro con opciones cerradas | Falta servidor | La auditoría lo marca necesita servidor: registrar motivo al no renovar. |
| 967 | P2 | Cuenta como éxito y no como churn a quien deja Pro porque encontró trabajo | Falta servidor | Separar éxito de churn depende del motivo de baja guardado en Supabase. |
| 968 | P1 | Recuerda la renovación del Pro por email 3 días antes de que caduque el mes | Falta servidor | Aviso 3 días antes requiere cron y email; auditoría lo deja pendiente de cuenta Stripe. |
| 969 | P2 | Añade un plan trimestral y otro anual con descuento sobre los 65 € mensuales | Falta acceso de Carlos | Crear precios trimestral y anual en Stripe; la web solo enlaza los Payment Links. |
| 970 | P2 | Prueba precios locales por paridad de poder adquisitivo en México, Colombia y Argentina | Decisión de Carlos | Precios por paridad son decisión de negocio y luego precios en Stripe por moneda. |
| 971 | P2 | Prueba un plan intermedio entre Gratis y Pro con 50 candidaturas al mes | Decisión de Carlos | Plan intermedio pendiente de decisión de precio y cupo; luego Stripe y servidor. |
| 972 | P3 | Haz un test A/B de precio Pro con grupos aleatorios y periodo mínimo de 4 semanas | Falta acceso de Carlos | Necesita herramienta de A/B y precios en Stripe; la auditoría lo marca falta cuenta. |
| 973 | P2 | Añade una tabla comparativa clara de Gratis, Pro y Empresa en /precios | A medias | /precios indexable con tabla Gratis y Pro y garantía ya existe; falta columna Empresa. |
| 974 | P1 | Emite facturas con NIF del cliente y descarga desde el panel | Falta acceso de Carlos | Hoy se pide por email; facturas con NIF automáticas desde Stripe Invoicing o webhook. |
| 975 | P2 | Ofrece Jobersity Pro como beneficio para empresas en procesos de despido | Hecho | /empresas ya ofrece outplacement a 99 € por persona y mes, incluido ERE. |
| 976 | P3 | Crea un programa de partners con consultoras de outplacement y coaches de carrera | Decisión de Carlos | Programa de partners con coaches y precio por asiento es decisión comercial. |
| 977 | P1 | Elimina la sección de casas de RealHunt de la home y muévela a un enlace secundario | Hecho | RealHunt ya no aparece en la home, según el trabajo del 23-oct. |
| 978 | P2 | Publica en /empresas el número real de candidatos activos por profesión y país | Falta servidor | Contar usuarios con agente activo por categoría requiere función agregada nueva en Supabase. |
| 979 | P1 | Muestra logos de empresas solo con su permiso o si han publicado en Jobersity | Hecho | La home no muestra franja de logos de empresas. |
| 980 | P0 | Revisa que la cifra de 70.590 ofertas activas excluya duplicados y caducadas | Falta servidor | La cifra sale de jb_public_stats en Supabase; deduplicar y excluir >60 días se hace allí. |
| 981 | P1 | Publica un informe trimestral de transparencia con usuarios, envíos y entrevistas | Decisión de Carlos | Necesita datos reales de envíos y entrevistas y decidir publicarlos con método. |
| 982 | P3 | Encarga una revisión externa anual de las métricas de entrevistas publicadas | Decisión de Carlos | Contratar auditor o universidad para revisión externa es decisión y gasto de Carlos. |
| 983 | P1 | Crea una página de confianza para reclutadores sobre cómo se generan los CV a medida | A medias | /como-aplicamos explica que no se inventa nada; falta página para reclutadores y vía de reporte. |
| 984 | P2 | Añade un botón Reportar candidatura inadecuada en cada email al reclutador | Falta servidor | El botón va en los emails que envía el agente y el reporte se guarda en Supabase. |
| 985 | P2 | Publica casos de empresa con datos de candidatos recibidos y contratados | Decisión de Carlos | Requiere casos reales de empresas con permiso y cifras. |
| 986 | P3 | Lanza versiones en portugués, francés y alemán de /empresas antes que del candidato | Pendiente en la web | Se puede traducir /empresas a PT, FR y DE en React y prerender sin backend. |
| 987 | P2 | Crea una página de comparativa honesta frente a LinkedIn, Indeed e InfoJobs | Pendiente en la web | Página estática de comparativa honesta frente a LinkedIn, Indeed e InfoJobs. |
| 988 | P3 | Abre un canal de WhatsApp de ofertas por ciudad con alta voluntaria | Falta acceso de Carlos | Requiere crear canales de WhatsApp por ciudad con la cuenta de Carlos y publicar a diario. |
| 989 | P3 | Publica un calendario editorial en LinkedIn con un dato del informe por semana | Decisión de Carlos | Calendario editorial en LinkedIn es trabajo de contenido de Carlos. |
| 990 | P2 | Activa una secuencia de bienvenida de 4 emails para usuarios gratuitos | Falta servidor | Secuencia de 4 emails requiere crons y plantillas en Resend desde Supabase. |
| 991 | P1 | Envía un resumen semanal al usuario con candidaturas, respuestas y entrevistas | Falta servidor | Resumen semanal pendiente en BACKEND.md, sección avisos. |
| 992 | P2 | Documenta el cálculo de LTV y CAC por canal en una hoja compartida del equipo | Decisión de Carlos | Hoja de LTV y CAC depende de datos reales de pagos y gasto por canal. |
| 993 | P0 | Revisa el contrato de encargado de tratamiento con reclutadores que reciben CV | Decisión de Carlos | Revisión legal del papel de Jobersity y reclutador; luego actualizar /privacy. |
| 994 | P2 | Solicita reseñas en Trustpilot o Google a usuarios tras entrevista, sin filtrar negativas | Falta acceso de Carlos | Requiere cuenta de Trustpilot o Google Business y envío tras entrevista desde servidor. |
| 995 | P3 | Crea alertas de candidatos para reclutadores por puesto y ciudad | Falta servidor | Alertas de candidatos con consentimiento requieren cuentas de empresa y emails en servidor. |
| 996 | P2 | Crear un programa de embajadores en universidades | Decisión de Carlos | Programa de embajadores en campus es decisión comercial y de recompensas. |
| 997 | P1 | Permitir a empresas responder al candidato desde el propio email con un clic | Falta servidor | Botones en el email al reclutador y registro de respuesta van en el agente de Supabase. |
| 998 | P2 | Lanzar un plan de outplacement para empresas que despiden | Hecho | /empresas ya vende outplacement con mínimo 3 meses y plan de salida para ERE. |
| 999 | P3 | Crear un plugin de ofertas para WordPress y Shopify | Falta servidor | Plugin de WordPress y Shopify necesita API de publicación de ofertas que no existe. |
| 1000 | P1 | Firmar acuerdos con agencias de recolocación y ETTs para recibir ofertas directas | Decisión de Carlos | Acuerdos con ETTs y agencias son negociación comercial; luego importador en servidor. |
