-- Stand-ins for what a Supabase project has before the first migration runs, so the real
-- migrations can run in PGlite. Only what the migrations and docs/05-DATABASE.md rely on.

-- The three API roles. As in Supabase, service_role bypasses RLS: it is held back by grants alone.
create role anon nologin noinherit;
create role authenticated nologin noinherit;
create role service_role nologin noinherit bypassrls;

-- auth.users and auth.uid(), with Supabase's own definition of auth.uid().
create schema auth;
create table auth.users (
  id    uuid primary key,
  email text
);
create function auth.uid() returns uuid
language sql stable as $$
  select coalesce(
    nullif(current_setting('request.jwt.claim.sub', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')
  )::uuid;
$$;
-- auth.jwt(), with Supabase's own definition: the request's claims (the MFA level is in "aal").
create function auth.jwt() returns jsonb
language sql stable as $$
  select coalesce(
    nullif(current_setting('request.jwt.claim', true), ''),
    nullif(current_setting('request.jwt.claims', true), '')
  )::jsonb;
$$;
grant usage on schema auth to anon, authenticated, service_role;
grant execute on function auth.uid(), auth.jwt() to anon, authenticated, service_role;

-- Supabase gives the API roles everything in public by default; the migration takes it back.
-- Reproducing this is what makes the migration's revokes meaningful in these tests.
grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
