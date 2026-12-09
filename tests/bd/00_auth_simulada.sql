create role anon; create role authenticated;
create schema auth;
create table auth.users(id uuid primary key default gen_random_uuid(), email text);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true),'')::uuid $$;
grant usage on schema auth to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
grant usage on schema public to anon, authenticated;
insert into auth.users(id,email) values ('00000000-0000-0000-0000-000000000001','CAMBIAR@ejemplo.com'),('00000000-0000-0000-0000-000000000002','intruso@x.com');
