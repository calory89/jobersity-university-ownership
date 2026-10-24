# Servidor de Jobersity (Supabase oykcsmextclpdnugixqz, esquema `jobersity`)

La lógica del servidor son funciones SQL `jb_*` y tareas `pg_cron` (`jobersity-*`) dentro del esquema `jobersity`.
La web llega por el proxy `https://jobersity.com/__sb/jobersity` (Worker de Cloudflare en webs-estaticas).
Desde el 20-21 de octubre de 2026 ya no hay nada en Lovable ni en el proyecto antiguo.

`schema/` es un volcado de solo lectura (sin datos) para tener el código versionado:

- `functions.sql`: todas las funciones
- `tables.sql`: tablas, restricciones e índices
- `policies.json`: RLS y políticas (también las del bucket `jobersity-cvs`)
- `anon-functions.txt`: qué funciones puede llamar la clave pública
- `cron.json`: tareas programadas

Los cambios se aplican con trabajos en `calory89/claude-ops` (jobs/jb_*.py) y luego se vuelve a volcar con `jobs/jb_dump.py`.

Las funciones internas (workers, IA, envío de emails, claves) no son ejecutables por la clave pública desde el 24-oct-2026.
