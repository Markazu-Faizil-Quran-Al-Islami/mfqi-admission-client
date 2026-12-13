-- The madrasa's departments and classes, and a class that may be empty (owner, 2026-12-13;
-- docs/handoff/registration-form-2027.md, docs/05-DATABASE.md).
--
-- 1. applications.class_level_id may be empty: only a department with active classes needs one.
-- 2. submit_application() refuses a missing class only when the department has active classes,
--    and refuses a class that is inactive or belongs to another department (also a class sent
--    with a department that has none).
-- 3. application_status_lookup() and application_by_token() join the class with a left join, so
--    an application without a class still appears on /status and behind its PDF token.
-- 4. Seeds the six departments and the ten classes of কিতাব বিভাগ, in the madrasa's order.
-- 5. The closed message is the owner's text of 2026-12-13, shown under the closed notice's title
--    ("অনলাইন ভর্তি পরীক্ষার নিবন্ধন আপাতত বন্ধ রয়েছে", content/form.json) and above the phones:
--    the column's default, and the stored row while it still holds an earlier default (a message
--    the madrasa wrote itself is kept).
--
-- Safe to run twice: every statement is idempotent, and the seed adds only what is missing.

-- 1 -------------------------------------------------------------------------------------------
alter table public.applications alter column class_level_id drop not null;

-- 2 -------------------------------------------------------------------------------------------
create or replace function public.submit_application(p jsonb)
returns table (id uuid, reg_no text, access_token text)
language plpgsql security definer set search_path = '' as $$
declare
  r         public.applications;
  v_set     public.settings;
  v_yy      smallint := (to_char(now() at time zone 'Asia/Dhaka', 'YY'))::smallint;
  v_no      integer;
  v_reg     text;
begin
  select * into v_set from public.settings s where s.id;
  if v_set is null or not v_set.registration_open then
    raise exception 'registration_closed' using errcode = 'P0001';
  end if;

  r := jsonb_populate_record(null::public.applications, p);

  -- The department must be one the form offers.
  if not exists (select 1 from public.departments d where d.id = r.department_id and d.is_active) then
    raise exception 'invalid_class' using errcode = 'P0001';
  end if;

  if exists (select 1 from public.class_levels c where c.department_id = r.department_id and c.is_active) then
    -- A department with classes: one of its own active classes is required.
    if r.class_level_id is null then
      raise exception 'class_required' using errcode = 'P0001';
    end if;
    if not exists (
      select 1 from public.class_levels c
      where c.id = r.class_level_id and c.department_id = r.department_id and c.is_active
    ) then
      raise exception 'invalid_class' using errcode = 'P0001';
    end if;
  elsif r.class_level_id is not null then
    -- A department without classes takes none (a class of another department is refused).
    raise exception 'invalid_class' using errcode = 'P0001';
  end if;

  insert into public.reg_counters as c (yy, last_no) values (v_yy, 1)
    on conflict (yy) do update set last_no = c.last_no + 1
    returning c.last_no into v_no;
  v_reg := 'MFQ-' || lpad(v_yy::text, 2, '0') || '-' || lpad(v_no::text, 4, '0');

  return query
  insert into public.applications as a (
    reg_no, session_label, admission_type, residency,
    student_name, date_of_birth, birth_reg_no, father_name, father_occupation, mother_name, mother_occupation,
    guardian_name, guardian_relation, guardian_mobile, whatsapp, email,
    perm_address, perm_post_office, perm_upazila, perm_district, perm_division,
    pres_address, pres_post_office, pres_upazila, pres_district, pres_division,
    prev_institution, prev_institution_address, last_class_studied, last_exam_result,
    department_id, class_level_id, photo_path, student_pledge, guardian_pledge
  ) values (
    v_reg, v_set.session_label, r.admission_type, r.residency,
    r.student_name, r.date_of_birth, r.birth_reg_no, r.father_name, r.father_occupation, r.mother_name, r.mother_occupation,
    r.guardian_name, r.guardian_relation, r.guardian_mobile, r.whatsapp, lower(r.email),
    r.perm_address, r.perm_post_office, r.perm_upazila, r.perm_district, r.perm_division,
    r.pres_address, r.pres_post_office, r.pres_upazila, r.pres_district, r.pres_division,
    r.prev_institution, r.prev_institution_address, r.last_class_studied, r.last_exam_result,
    r.department_id, r.class_level_id, r.photo_path, r.student_pledge, r.guardian_pledge
  )
  returning a.id, a.reg_no, a.access_token;

  insert into public.audit_log (user_id, actor_name, action, application_id, detail)
  select null, 'applicant', 'application_submitted', a.id, jsonb_build_object('reg_no', a.reg_no)
  from public.applications a where a.reg_no = v_reg;
end;
$$;

-- 3 -------------------------------------------------------------------------------------------
create or replace function public.application_status_lookup(p_reg_no text, p_mobile text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'reg_no', a.reg_no,
    'student_name', a.student_name,
    'status', case when a.status in ('passed', 'failed') and a.result_published_at is null
                   then 'exam_done' else a.status::text end,
    'department', d.name,
    'class_level', c.name,
    'applied_at', a.created_at,
    'exam_at', a.exam_at,
    'exam_venue', a.exam_venue,
    'result_published', a.result_published_at is not null,
    'marks_obtained', case when a.result_published_at is not null then a.marks_obtained end,
    'total_marks', case when a.result_published_at is not null then a.total_marks end,
    'assigned_class', case when a.result_published_at is not null then ac.name end,
    'admission_deadline', case when a.result_published_at is not null then a.admission_deadline end,
    'admission_no', a.admission_no,
    'cancel_reason', a.cancel_reason,
    'access_token', a.access_token)
  from public.applications a
  join public.departments d on d.id = a.department_id
  left join public.class_levels c on c.id = a.class_level_id
  left join public.class_levels ac on ac.id = a.assigned_class_id
  where a.reg_no = upper(p_reg_no) and p_mobile in (a.guardian_mobile, a.whatsapp);
$$;

create or replace function public.application_by_token(p_token text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select to_jsonb(a) || jsonb_build_object(
    'department', d.name, 'class_level', c.name, 'assigned_class', ac.name)
  from public.applications a
  join public.departments d on d.id = a.department_id
  left join public.class_levels c on c.id = a.class_level_id
  left join public.class_levels ac on ac.id = a.assigned_class_id
  where a.access_token = p_token and char_length(p_token) = 64;
$$;

-- The rights stay as the first migration set them (create or replace keeps a function's
-- rights); stated again on purpose, as docs/05-DATABASE.md asks of every migration.
revoke execute on function public.submit_application(jsonb) from public, anon, authenticated;
revoke execute on function public.application_status_lookup(text, text) from public, anon, authenticated;
revoke execute on function public.application_by_token(text) from public, anon, authenticated;
grant execute on function public.submit_application(jsonb) to service_role;
grant execute on function public.application_status_lookup(text, text) to service_role;
grant execute on function public.application_by_token(text) to service_role;

-- 4 -------------------------------------------------------------------------------------------
insert into public.departments (name, sort_order, is_active) values
  ('নাজেরা বিভাগ', 1, true),
  ('হিফজ সবকী বিভাগ', 2, true),
  ('হিফজ শোনানী বিভাগ', 3, true),
  ('প্রতিযোগিতা বিভাগ', 4, true),
  ('কিতাব বিভাগ', 5, true),
  ('ইফতা বিভাগ', 6, true)
on conflict (name) do nothing;

insert into public.class_levels (department_id, name, sort_order, is_active)
select d.id, v.name, v.sort_order, true
from public.departments d
cross join (values
  ('ইবতেদায়ী', 1),
  ('মিজান', 2),
  ('নাহবেমীর', 3),
  ('হেদায়াতুন্নাহু', 4),
  ('কাফিয়া', 5),
  ('শরহে বেকায়া', 6),
  ('জালালাইন', 7),
  ('মেশকাত', 8),
  ('তাকমীল', 9),
  ('আদব', 10)
) as v (name, sort_order)
where d.name = 'কিতাব বিভাগ'
on conflict (department_id, name) do nothing;

-- 5 -------------------------------------------------------------------------------------------
alter table public.settings alter column closed_message set default 'যেকোনো প্রয়োজনে মাদরাসার নিচের নম্বরে যোগাযোগ করুন।';

update public.settings
set closed_message = 'যেকোনো প্রয়োজনে মাদরাসার নিচের নম্বরে যোগাযোগ করুন।'
where closed_message in (
  'অনলাইন ভর্তি রেজিস্ট্রেশন বর্তমানে বন্ধ আছে। ভর্তির সময় জানতে মাদরাসা কর্তৃপক্ষের নম্বরে যোগাযোগ করুন।',
  'অনলাইন ভর্তি পরীক্ষার নিবন্ধন বর্তমানে বন্ধ আছে। ভর্তির সময় জানতে মাদরাসা কর্তৃপক্ষের নম্বরে যোগাযোগ করুন।'
);
