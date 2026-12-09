-- Opcional: datos de ejemplo para la presentación.
insert into public.estudiantes (ru, ci, nombres, apellidos, correo) values
  ('1700001','9000001','Ana','Quispe Mamani','ana.demo@example.com'),
  ('1700002','9000002','Carlos','Rojas Flores','carlos.demo@example.com'),
  ('1700003','9000003','María','Choque Vargas','maria.demo@example.com')
on conflict do nothing;

insert into public.casilleros (numero, ubicacion, cuota_mensual) values
  (1,'Planta baja, bloque A',20.00),
  (2,'Planta baja, bloque A',20.00),
  (3,'Primer piso, bloque B',25.00),
  (4,'Primer piso, bloque B',25.00)
on conflict do nothing;

insert into public.alquileres (estudiante_id, casillero_id, fecha_inicio, cuota_mensual)
select e.id, c.id, public.hoy_bolivia() - v.dias, c.cuota_mensual
from (values ('1700001',1,70), ('1700002',3,40)) as v(ru, numero, dias)
join public.estudiantes e on e.ru = v.ru
join public.casilleros c on c.numero = v.numero
on conflict do nothing;
