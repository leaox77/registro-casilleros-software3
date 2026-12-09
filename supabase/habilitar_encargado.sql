-- Ejecutar DESPUÉS de crear el usuario en Authentication > Users.
-- Cambia el correo por el del usuario que creaste.
insert into public.encargados (user_id, nombre)
select id, 'Leandro Chávez' from auth.users where email = 'CAMBIAR@ejemplo.com'
on conflict (user_id) do nothing;

select * from public.encargados;  -- debe mostrar 1 fila
