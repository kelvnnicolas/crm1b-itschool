-- For a fresh, disposable PostgreSQL cluster only. No hosted credentials.
create role anon nologin;
create role authenticated nologin;
create role rest_test login noinherit;
grant anon, authenticated to rest_test;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select (nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub')::uuid
$$;
grant usage on schema auth to authenticated;
grant execute on function auth.uid() to authenticated;
