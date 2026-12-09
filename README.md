# Control de pagos de alquiler de casilleros (Proyecto 9)

React + Vite + Supabase.

## Puesta en marcha

1. Crear el proyecto en Supabase.
2. SQL Editor: ejecutar `supabase/schema.sql`.
3. Authentication > Users > Add user: crear el usuario del encargado (con "Auto Confirm User").
4. Cambiar el correo en `supabase/habilitar_encargado.sql` y ejecutarlo.
5. (Opcional) ejecutar `supabase/datos_demo.sql`.
6. Copiar `.env.example` a `.env` y completar:

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=clave publishable o anon
```

Nunca usar la clave secreta / service_role en el frontend.

7. `npm install`, `npm test`, `npm run dev`.

## Pruebas

- `npm test`: caja negra, caja blanca y reglas de fechas (39 pruebas).
- `npm run cobertura`: cobertura de `src/modulos`.
- `tests/bd/`: pruebas SQL para un PostgreSQL local (no ejecutar `00_auth_simulada.sql` en Supabase).

## Despliegue (Vercel)

Importar el repositorio con preset Vite y definir las dos variables de entorno.

## Carpetas

- `diagramas/casilleros.drawio`: todos los diagramas (una página por diagrama).
- `docs/`: imágenes de diagramas, capturas y CSV de requerimientos.
