-- Phase 5: staff sign-in and the admin (docs/plans/phase-5.md).
--
-- 1. A member counts as staff only at aal2 while settings.mfa_required is on. The policy helpers
--    are the single place RLS asks "is this a staff member, and which role"; teaching them the
--    MFA rule means an aal1 token used directly against the API sees and changes nothing, not
--    only the admin pages (docs/06-SECURITY.md → "Staff access").
-- 2. public.my_access(): the caller's own role, state, name and the MFA rule, which the server
--    needs before the second factor (requireStaff, the MFA screens).
-- 3. public.update_my_name(): a member renames themself; the staff policies let only the super
--    admin change rows. Logged.
-- 4. public.application_counts(): totals by department and status for the sidebar and the
--    dashboard, under RLS (security invoker).
-- Every new function: execute revoked from public and granted on purpose (docs/05).

-- 1 -------------------------------------------------------------------------------------------
create function private.aal_ok() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select auth.jwt() ->> 'aal'), 'aal1') = 'aal2'
      or not coalesce((select s.mfa_required from public.settings s limit 1), true);
$$;

create or replace function private.staff_role() returns public.staff_role
language sql stable security definer set search_path = '' as $$
  select s.role from public.staff s
  where s.user_id = (select auth.uid()) and s.is_active and (select private.aal_ok());
$$;

create or replace function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff s where s.user_id = (select auth.uid()) and s.is_active)
     and (select private.aal_ok());
$$;

revoke execute on function private.aal_ok() from public, anon, authenticated, service_role;
grant execute on function private.aal_ok() to authenticated;
-- create or replace keeps the rights of the two helpers; stated again on purpose.
revoke execute on function private.staff_role(), private.is_staff() from public, anon, service_role;
grant execute on function private.staff_role(), private.is_staff() to authenticated;

-- 2 -------------------------------------------------------------------------------------------
create function public.my_access() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'role', s.role,
    'is_active', s.is_active,
    'full_name', s.full_name,
    'mfa_required', coalesce((select st.mfa_required from public.settings st limit 1), true))
  from public.staff s
  where s.user_id = (select auth.uid());
$$;

-- 3 -------------------------------------------------------------------------------------------
create function public.update_my_name(p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_old  text;
begin
  if not private.is_staff() then
    raise exception 'not a staff member' using errcode = '42501';
  end if;
  if char_length(v_name) < 2 or char_length(v_name) > 100 then
    raise exception 'name must be 2 to 100 characters' using errcode = '22023';
  end if;
  select full_name into v_old from public.staff where user_id = (select auth.uid()) for update;
  if v_old is distinct from v_name then
    update public.staff set full_name = v_name where user_id = (select auth.uid());
    perform private.write_audit('member_renamed', null,
      jsonb_build_object('member', (select auth.uid()), 'from', v_old, 'to', v_name));
  end if;
end;
$$;

-- 4 -------------------------------------------------------------------------------------------
-- Runs as the caller, so RLS decides what is counted: a non-member counts zero.
create function public.application_counts() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'total', (select count(*) from public.applications),
    'by_status', coalesce((
      select jsonb_object_agg(status, n) from (
        select a.status, count(*) as n from public.applications a group by a.status) t), '{}'::jsonb),
    'by_department', coalesce((
      select jsonb_agg(jsonb_build_object('id', d.id, 'name', d.name, 'is_active', d.is_active, 'count', coalesce(c.n, 0),
                                          'pending', coalesce(c.pending, 0))
                       order by d.sort_order, d.name)
      from public.departments d
      left join (
        select a.department_id, count(*) as n, count(*) filter (where a.status = 'pending') as pending
        from public.applications a group by a.department_id) c on c.department_id = d.id), '[]'::jsonb));
$$;

revoke execute on function public.my_access(), public.update_my_name(text), public.application_counts()
  from public, anon, authenticated, service_role;
grant execute on function public.my_access(), public.update_my_name(text), public.application_counts()
  to authenticated;
