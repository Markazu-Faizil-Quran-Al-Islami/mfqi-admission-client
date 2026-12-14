-- Phase 7: the dashboard, the exam-day dates, the audit log screen (docs/plans/phase-7.md).
--
-- All three run as the caller (security invoker), so RLS decides as for a direct read: a
-- non-member or an aal1 token gets nothing, and audit rows reach only the super admin (the
-- dashboard's "recent activity" is empty for everyone else). No table, policy or grant on a table
-- changes. The exam-day rows themselves come from admin_application_rows (Phase 6).
--
-- 1. public.admin_dashboard(p): tiles, the five charts' numbers, today's exams, the latest rows.
-- 2. public.admin_exam_dates(): each exam date with its counts, for the exam-day picker.
-- 3. public.admin_audit_log(p): the audit log page with names and registration numbers.
-- Every new function: execute revoked from public and granted on purpose (docs/05).

-- 1 -------------------------------------------------------------------------------------------
-- p.session: the session label (default: the current one in settings).
-- Weeks run Saturday to Friday in Asia/Dhaka (docs/02). "Exam taken" = passed or failed, plus
-- admitted or cancelled rows that have marks (docs/02); "passed the exam" = passed, plus admitted
-- rows that have marks.
create function public.admin_dashboard(p jsonb) returns jsonb
language sql stable security invoker set search_path = '' as $$
  with cur as (
    select coalesce(nullif(p ->> 'session', ''), (select s.session_label from public.settings s)) as session,
           (now() at time zone 'Asia/Dhaka')::date as today
  ), a as (
    select x.*,
           (x.created_at at time zone 'Asia/Dhaka')::date as day,
           x.status in ('passed', 'failed') or (x.status in ('admitted', 'cancelled') and x.marks_obtained is not null) as examined,
           x.status = 'passed' or (x.status = 'admitted' and x.marks_obtained is not null) as passed_exam
    from public.applications x, cur
    where x.session_label = cur.session
  ), wk as (
    -- Saturday of the week: dow is 0 on Sunday, 6 on Saturday.
    select a.day - ((extract(dow from a.day)::int + 1) % 7) as week from a
  ), this_week as (
    select cur.today - ((extract(dow from cur.today)::int + 1) % 7) as start from cur
  ), weeks as (
    select g::date as week
    from generate_series(
      coalesce((select min(week) from wk), (select start from this_week)),
      (select start from this_week), interval '7 days') g
  )
  select jsonb_build_object(
    'session', (select session from cur),
    'sessions', coalesce((select jsonb_agg(s order by s desc)
                            from (select distinct x.session_label as s from public.applications x
                                  union select session from cur) t), '[]'::jsonb),
    'today', (select today from cur),
    'tiles', jsonb_build_object(
      'total', (select count(*) from a),
      'this_week', (select count(*) from wk where week = (select start from this_week)),
      'last_week', (select count(*) from wk where week = (select start from this_week) - 7),
      'pending', (select count(*) from a where status = 'pending'),
      'examined', (select count(*) from a where examined),
      'passed', (select count(*) from a where status = 'passed'),
      'failed', (select count(*) from a where status = 'failed'),
      'absent', (select count(*) from a where status = 'absent'),
      'admitted', (select count(*) from a where status = 'admitted')),
    'by_status', coalesce((select jsonb_object_agg(t.status, t.n)
                             from (select status, count(*) as n from a group by status) t), '{}'::jsonb),
    'weekly', coalesce((select jsonb_agg(jsonb_build_object('week', w.week, 'count',
                                  (select count(*) from wk where wk.week = w.week)) order by w.week)
                          from weeks w), '[]'::jsonb),
    'departments', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', d.id, 'name', d.name, 'is_active', d.is_active,
               'total', (select count(*) from a where a.department_id = d.id),
               'examined', (select count(*) from a where a.department_id = d.id and a.examined),
               'passed', (select count(*) from a where a.department_id = d.id and a.passed_exam),
               'failed', (select count(*) from a where a.department_id = d.id and a.status = 'failed'),
               'absent', (select count(*) from a where a.department_id = d.id and a.status = 'absent'))
             order by d.sort_order, d.name)
      from public.departments d
      where d.is_active or exists (select 1 from a where a.department_id = d.id)), '[]'::jsonb),
    'divisions', coalesce((select jsonb_agg(jsonb_build_object('name', t.name, 'count', t.n) order by t.n desc, t.name)
                             from (select perm_division as name, count(*) as n from a group by perm_division) t), '[]'::jsonb),
    'funnel', jsonb_build_object(
      'applied', (select count(*) from a),
      'scheduled', (select count(*) from a where exam_at is not null),
      'examined', (select count(*) from a where examined),
      'passed', (select count(*) from a where passed_exam),
      'admitted', (select count(*) from a where status = 'admitted')),
    'today_exams', jsonb_build_object(
      'total', (select count(*) from a, cur where (a.exam_at at time zone 'Asia/Dhaka')::date = cur.today),
      'waiting', (select count(*) from a, cur where (a.exam_at at time zone 'Asia/Dhaka')::date = cur.today
                                              and a.status = 'exam_scheduled')),
    'recent', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', r.id, 'reg_no', r.reg_no, 'student_name', r.student_name, 'department', d.name,
               'class_level', c.name, 'status', r.status, 'created_at', r.created_at)
             order by r.created_at desc, r.id desc)
      from (select * from a order by created_at desc, id desc limit 10) r
      join public.departments d on d.id = r.department_id
      left join public.class_levels c on c.id = r.class_level_id), '[]'::jsonb),
    -- audit_log is readable by the super admin only (RLS): empty for everyone else.
    'activity', coalesce((
      select jsonb_agg(jsonb_build_object(
               'at', l.at, 'actor_name', l.actor_name, 'action', l.action, 'application_id', l.application_id,
               'reg_no', coalesce(x.reg_no, l.detail ->> 'reg_no'), 'detail', l.detail)
             order by l.at desc, l.id desc)
      from (select * from public.audit_log order by at desc, id desc limit 10) l
      left join public.applications x on x.id = l.application_id), '[]'::jsonb));
$$;

-- 2 -------------------------------------------------------------------------------------------
create function public.admin_exam_dates() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'date', t.day, 'total', t.total, 'waiting', t.waiting, 'done', t.done, 'published', t.published)
         order by t.day desc), '[]'::jsonb)
  from (
    select (a.exam_at at time zone 'Asia/Dhaka')::date as day,
           count(*) as total,
           count(*) filter (where a.status = 'exam_scheduled') as waiting,
           count(*) filter (where a.status in ('passed', 'failed', 'absent')) as done,
           count(*) filter (where a.result_published_at is not null) as published
    from public.applications a
    where a.exam_at is not null
    group by 1
  ) t;
$$;

-- 3 -------------------------------------------------------------------------------------------
-- Keys of p: actor (a user id), action, from, to (dates in Asia/Dhaka), page, size (1-100).
create function public.admin_audit_log(p jsonb) returns jsonb
language sql stable security invoker set search_path = '' as $$
  with f as (
    select l.* from public.audit_log l
    where (p ->> 'actor' is null or l.user_id = (p ->> 'actor')::uuid)
      and (p ->> 'action' is null or l.action = p ->> 'action')
      and (p ->> 'from' is null or (l.at at time zone 'Asia/Dhaka')::date >= (p ->> 'from')::date)
      and (p ->> 'to' is null or (l.at at time zone 'Asia/Dhaka')::date <= (p ->> 'to')::date)
  ), size as (
    select least(greatest(coalesce((p ->> 'size')::int, 50), 1), 100) as n
  ), page as (
    select f.* from f
    order by f.at desc, f.id desc
    limit (select n from size)
    offset greatest(coalesce((p ->> 'page')::int, 1) - 1, 0) * (select n from size)
  )
  select jsonb_build_object(
    'total', (select count(*) from f),
    -- Everyone who appears in the log, for the person filter (the system as user id null).
    'actors', coalesce((select jsonb_agg(jsonb_build_object('user_id', t.user_id, 'name', t.name) order by t.name)
                          from (select distinct on (l.user_id) l.user_id, l.actor_name as name
                                  from public.audit_log l where l.user_id is not null
                                  order by l.user_id, l.at desc) t), '[]'::jsonb),
    'rows', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', g.id, 'at', g.at, 'actor_name', g.actor_name, 'user_id', g.user_id, 'action', g.action,
               'application_id', case when x.id is not null then g.application_id end,
               'reg_no', coalesce(x.reg_no, g.detail ->> 'reg_no'), 'detail', g.detail)
             order by g.at desc, g.id desc)
      from page g left join public.applications x on x.id = g.application_id), '[]'::jsonb));
$$;

-- Rights --------------------------------------------------------------------------------------
revoke execute on function public.admin_dashboard(jsonb), public.admin_exam_dates(), public.admin_audit_log(jsonb)
  from public, anon, authenticated, service_role;
grant execute on function public.admin_dashboard(jsonb), public.admin_exam_dates(), public.admin_audit_log(jsonb)
  to authenticated;
