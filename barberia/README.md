# Barbería · Sistema de citas

Sitio estático (HTML, CSS y JavaScript) con Supabase como base de datos y autenticación, publicado en Netlify.

## Estructura
- `pages/` HTML por rol (cliente, barbero, admin)
- `css/` estilos por capas: base, components, layouts, pages
- `js/` lógica por capas: config, services, guards, components, utils, pages
- `js/services/` única capa que habla con Supabase
- `js/guards/` control de acceso por página
- `database/` SQL en orden numérico (01 a 06)
- `docs/` documentación

## Reglas del proyecto
1. Nunca subir claves `sb_secret_` ni contraseñas. La clave `sb_publishable_` sí es pública.
2. La seguridad real está en las reglas (RLS) de `database/03_seguridad_rls.sql`.
3. Rutas siempre desde la raíz: `/css/...`, `/js/...`.
4. Nada de JavaScript escrito dentro del HTML: todo va en archivos de `js/`.
5. Toda consulta a la base pasa por `js/services/`.

## Roles
- cliente: entra con Google
- barbero y admin: entran con correo y contraseña

## Publicar
Subir la carpeta a Netlify, o conectar el repositorio de GitHub para que se publique solo.