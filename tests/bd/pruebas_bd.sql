-- PBD-01 a PBD-08. Solo para PostgreSQL local (usar después de 00_auth_simulada.sql, schema.sql,
-- habilitar_encargado.sql y datos_demo.sql). Cada ERROR de abajo es el resultado ESPERADO.
set role authenticated; set test.uid='00000000-0000-0000-0000-000000000001';
\echo PBD-01 RU repetido
insert into estudiantes(ru,ci,nombres,apellidos,correo) values ('1700001','7777777','Otro','Nombre','o@umsa.bo');
\echo PBD-02 numero de casillero repetido
insert into casilleros(numero,ubicacion,cuota_mensual) values (1,'Bloque Z',10);
\echo PBD-03 casillero ocupado
insert into alquileres(estudiante_id,casillero_id,fecha_inicio,cuota_mensual) values (3,1,current_date,20);
\echo PBD-04 segundo casillero del mismo estudiante
insert into alquileres(estudiante_id,casillero_id,fecha_inicio,cuota_mensual) values (1,4,current_date,20);
\echo PBD-05 insertar o borrar pagos directamente
insert into pagos(alquiler_id,monto,metodo,fecha_pago,registrado_por) values (1,1,'QR',current_date,auth.uid());
delete from pagos;
\echo PBD-08 rechazos de registrar_pago
select registrar_pago(1, 999, 'EFECTIVO', hoy_bolivia());
select registrar_pago(1, 0, 'EFECTIVO', hoy_bolivia());
select registrar_pago(1, 1.005, 'EFECTIVO', hoy_bolivia());
select registrar_pago(1, 5, 'CHEQUE', hoy_bolivia());
select registrar_pago(1, 5, 'QR', hoy_bolivia()+1);
select registrar_pago(99, 5, 'QR', hoy_bolivia());
\echo PBD-06 usuario no habilitado (esperado: 0 filas y error)
set test.uid='00000000-0000-0000-0000-000000000002';
select count(*) from estudiantes;
select registrar_pago(1, 5, 'QR', hoy_bolivia());
\echo PBD-07 anonimo
reset role; set role anon;
select * from estudiantes;
