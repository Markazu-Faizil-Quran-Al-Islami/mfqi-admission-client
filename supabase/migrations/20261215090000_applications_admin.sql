-- Phase 6: the applications list, one application, the email log (docs/plans/phase-6.md).
--
-- The list needs the department and class names and a search across four columns; these
-- functions keep that query in one tested place. All but application_history() run as the
-- caller (security invoker), so RLS decides exactly as it does for a direct read: a non-member or
-- an aal1 token gets nothing. No table, policy or grant on a table changes.
--
-- 1. private.application_matches(): the list's filter.
-- 2. public.admin_applications(): one page, the total, and the count per status tab.
-- 3. public.admin_application_rows(): full rows with names, by ids or by the filter (≤ 5000).
-- 4. public.admin_application_ids(): the ids matching the filter (≤ 5000).
-- 5. public.application_history(): one application's audit and email rows, for managers.
-- 6. public.admin_email_log(): the email log page, with the registration number and the sender.
-- Every new function: execute revoked from public and granted on purpose (docs/05).

-- 1 -------------------------------------------------------------------------------------------
-- Keys of p (all optional; the server validates them before the call):
--   status, department, class (uuids), type (new|old), residency, from, to (applied, dates in
--   Asia/Dhaka), exam_date, published (yes|no), q (already escaped for ilike), q_digits (Latin
--   digits of q, for the mobile), ids (array of uuids).
create function private.application_matches(a public.applications, p jsonb) returns boolean
language sql stable set search_path = '' as $$
  select (p ->> 'status' is null or a.status::text = p ->> 'status')
     and (p ->> 'department' is null or a.department_id = (p ->> 'department')::uuid)
     and (p ->> 'class' is null or a.class_level_id = (p ->> 'class')::uuid)
     and (p ->> 'type' is null or a.admission_type::text = p ->> 'type')
     and (p ->> 'residency' is null or a.residency::text = p ->> 'residency')
     and (p ->> 'from' is null or (a.created_at at time zone 'Asia/Dhaka')::date >= (p ->> 'from')::date)
     and (p ->> 'to' is null or (a.created_at at time zone 'Asia/Dhaka')::date <= (p ->> 'to')::date)
     and (p ->> 'exam_date' is null or (a.exam_at at time zone 'Asia/Dhaka')::date = (p ->> 'exam_date')::date)
     and (p ->> 'published' is null or (p ->> 'published' = 'yes') = (a.result_published_at is not null))
     and (p -> 'ids' is null
          or a.id = any (array(select jsonb_array_elements_text(p -> 'ids'))::uuid[]))
     and (p ->> 'q' is null
          or a.reg_no ilike '%' || (p ->> 'q') || '%'
          or a.student_name ilike '%' || (p ->> 'q') || '%'
          or a.email ilike '%' || (p ->> 'q') || '%'
          or (p ->> 'q_digits' is not null and a.guardian_mobile like '%' || (p ->> 'q_digits') || '%'));
$$;

-- 2 -------------------------------------------------------------------------------------------
create function public.admin_applications(p jsonb) returns jsonb
language sql stable security invoker set search_path = '' as $$
  with f as (
    -- Every filter but the tab: the tab counts are counted on this.
    select a.* from public.applications a where private.application_matches(a, p - 'status')
  ), size as (
    select least(greatest(coalesce((p ->> 'size')::int, 25), 1), 100) as n
  ), page as (
    select f.* from f
    where p ->> 'status' is null or f.status::text = p ->> 'status'
    order by f.created_at desc, f.id desc
    limit (select n from size)
    offset greatest(coalesce((p ->> 'page')::int, 1) - 1, 0) * (select n from size)
  )
  select jsonb_build_object(
    'total', (select count(*) from f where p ->> 'status' is null or f.status::text = p ->> 'status'),
    'all', (select count(*) from f),
    'tabs', coalesce((select jsonb_object_agg(t.status, t.n)
                        from (select f.status, count(*) as n from f group by f.status) t), '{}'::jsonb),
    'rows', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', g.id, 'reg_no', g.reg_no, 'student_name', g.student_name, 'photo_path', g.photo_path,
               'department', d.name, 'class_level', c.name, 'guardian_mobile', g.guardian_mobile,
               'whatsapp', g.whatsapp, 'email', g.email, 'created_at', g.created_at, 'status', g.status,
               'exam_at', g.exam_at, 'exam_venue', g.exam_venue, 'exam_notified_at', g.exam_notified_at,
               'result_published_at', g.result_published_at, 'admission_type', g.admission_type,
               'residency', g.residency, 'marks_obtained', g.marks_obtained, 'total_marks', g.total_marks,
               'assigned_class', ac.name, 'admission_deadline', g.admission_deadline,
               'admission_no', g.admission_no)
             order by g.created_at desc, g.id desc)
      from page g
      join public.departments d on d.id = g.department_id
      left join public.class_levels c on c.id = g.class_level_id
      left join public.class_levels ac on ac.id = g.assigned_class_id), '[]'::jsonb));
$$;

-- 3 -------------------------------------------------------------------------------------------
create function public.admin_application_rows(p jsonb) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(r.row order by r.created_at desc, r.id desc), '[]'::jsonb)
  from (
    select a.created_at, a.id,
           to_jsonb(a) || jsonb_build_object(
             'department', d.name, 'class_level', c.name, 'assigned_class', ac.name,
             'examined_by_name', s.full_name) as row
    from public.applications a
    join public.departments d on d.id = a.department_id
    left join public.class_levels c on c.id = a.class_level_id
    left join public.class_levels ac on ac.id = a.assigned_class_id
    left join public.staff s on s.user_id = a.examined_by
    where private.application_matches(a, p)
    order by a.created_at desc, a.id desc
    limit 5000
  ) r;
$$;

-- 4 -------------------------------------------------------------------------------------------
create function public.admin_application_ids(p jsonb) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(t.id order by t.created_at desc, t.id desc), '[]'::jsonb)
  from (
    select a.id, a.created_at from public.applications a
    where private.application_matches(a, p)
    order by a.created_at desc, a.id desc
    limit 5000
  ) t;
$$;

-- 5 -------------------------------------------------------------------------------------------
-- The audit log is readable only by the super admin and the email log only by managers; one
-- application's own history is shown to managers on its page (docs/02 → "One application",
-- DECISIONS D4-3). The detail jsonb never holds a name, phone, address or note text (docs/05).
-- Views of the page (view_application) and email_sent are left out: the email rows show those.
create function public.application_history(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_manager() then
    raise exception 'managers only' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(e.item order by e.at desc, e.ord desc)
    from (
      select l.at, l.id as ord,
             jsonb_build_object('type', 'audit', 'at', l.at, 'actor', l.actor_name,
                                'action', l.action, 'detail', l.detail) as item
      from public.audit_log l
      where l.application_id = p_id and l.action not in ('view_application', 'email_sent')
      union all
      select m.at, m.id as ord,
             jsonb_build_object('type', 'email', 'at', m.at, 'actor', s.full_name,
                                'kind', m.kind, 'status', m.status, 'error', m.error) as item
      from public.email_log m
      left join public.staff s on s.user_id = m.sent_by
      where m.application_id = p_id
      order by 1 desc
      limit 300
    ) e), '[]'::jsonb);
end;
$$;

-- 6 -------------------------------------------------------------------------------------------
create function public.admin_email_log(p jsonb) returns jsonb
language sql stable security invoker set search_path = '' as $$
  with f as (
    select m.* from public.email_log m
    where (p ->> 'kind' is null or m.kind::text = p ->> 'kind')
      and (p ->> 'status' is null or m.status::text = p ->> 'status')
  ), size as (
    select least(greatest(coalesce((p ->> 'size')::int, 25), 1), 100) as n
  ), page as (
    select f.* from f order by f.at desc, f.id desc
    limit (select n from size)
    offset greatest(coalesce((p ->> 'page')::int, 1) - 1, 0) * (select n from size)
  )
  select jsonb_build_object(
    'total', (select count(*) from f),
    'rows', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', g.id, 'at', g.at, 'to_email', g.to_email, 'kind', g.kind, 'status', g.status,
               'error', g.error, 'application_id', g.application_id, 'reg_no', a.reg_no,
               'application_status', a.status, 'sent_by', s.full_name)
             order by g.at desc, g.id desc)
      from page g
      left join public.applications a on a.id = g.application_id
      left join public.staff s on s.user_id = g.sent_by), '[]'::jsonb));
$$;

-- Rights ----------------------------------------------------------------------------------------
revoke execute on function private.application_matches(public.applications, jsonb)
  from public, anon, authenticated, service_role;
grant execute on function private.application_matches(public.applications, jsonb) to authenticated;

revoke execute on function public.admin_applications(jsonb), public.admin_application_rows(jsonb),
  public.admin_application_ids(jsonb), public.application_history(uuid), public.admin_email_log(jsonb)
  from public, anon, authenticated, service_role;
grant execute on function public.admin_applications(jsonb), public.admin_application_rows(jsonb),
  public.admin_application_ids(jsonb), public.application_history(uuid), public.admin_email_log(jsonb)
  to authenticated;
