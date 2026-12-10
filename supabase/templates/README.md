# Correo de acceso

En Supabase, abre Authentication → Email Templates → Magic Link.

- **Asunto:** Entra a Chispas para aprender
- **Cuerpo:** copia `magic-link.es.html` sin cambiar `{{ .ConfirmationURL }}`.

En proyectos alojados, guardar aquí la plantilla no la activa en Supabase. Aplícala desde el panel del proyecto, sin tocar SMTP ni OAuth, y verifica el mensaje de prueba.
