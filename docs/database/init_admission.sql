-- MFQI admission system: first migration.
-- Becomes supabase/migrations/<timestamp>_init_admission.sql (docs/08-SETUP.md, step 10).
-- Rules behind it: docs/05-DATABASE.md. Never edit this file after it is applied; add a new migration.

create schema if not exists private;
revoke all on schema private from public;

-- ---------------------------------------------------------------------------
-- 1. Types
-- ---------------------------------------------------------------------------
create type public.staff_role as enum ('super_admin', 'admin', 'examiner');
create type public.application_status as enum
  ('pending', 'exam_scheduled', 'absent', 'passed', 'failed', 'admitted', 'cancelled');
create type public.admission_type as enum ('new', 'old');
create type public.residency_type as enum ('residential', 'non_residential');
create type public.email_kind as enum
  ('registration', 'exam_schedule', 'absent_cancelled', 'result_passed', 'result_failed',
   'admission_confirmed', 'cancelled');
create type public.email_status as enum ('sent', 'failed', 'skipped');

-- ---------------------------------------------------------------------------
-- 2. Tables
-- ---------------------------------------------------------------------------
create table public.staff (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  full_name  text not null check (char_length(full_name) between 1 and 100),
  role       public.staff_role not null default 'examiner',
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  added_by   uuid references auth.users (id) on delete set null
);

create table public.settings (
  id                      boolean primary key default true check (id),
  registration_open       boolean not null default false,
  closed_message          text not null default 'অনলাইন ভর্তি রেজিস্ট্রেশন বর্তমানে বন্ধ আছে। ভর্তির সময় জানতে মাদরাসা কর্তৃপক্ষের নম্বরে যোগাযোগ করুন।'
                            check (char_length(closed_message) <= 500),
  contact_phones          text[] not null default '{}',
  session_label           text not null check (char_length(session_label) between 1 and 60),
  exam_venue              text not null default '' check (char_length(exam_venue) <= 200),
  exam_time               time not null default '09:00',
  total_marks             numeric(6, 2) not null default 100 check (total_marks > 0),
  admission_deadline_days smallint not null default 7 check (admission_deadline_days between 1 and 90),
  mfa_required            boolean not null default true,
  updated_at              timestamptz not null default now(),
  updated_by              uuid references auth.users (id) on delete set null
);

create table public.departments (
  id         uuid primary key default gen_random_uuid(),
  name       text not null unique check (char_length(name) between 1 and 80),
  sort_order smallint not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.class_levels (
  id            uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.departments (id) on delete cascade,
  name          text not null check (char_length(name) between 1 and 80),
  sort_order    smallint not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  unique (department_id, name)
);

create table public.reg_counters (
  yy      smallint primary key,
  last_no integer not null
);

create table public.applications (
  id            uuid primary key default gen_random_uuid(),
  reg_no        text not null unique,
  -- 64 random hex characters; opens the applicant's own PDFs without a login
  access_token  text not null unique
                  default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  session_label text not null,

  admission_type public.admission_type not null,
  residency      public.residency_type not null,

  student_name      text not null check (char_length(student_name) between 1 and 120),
  date_of_birth     date not null,
  birth_reg_no      text check (birth_reg_no ~ '^[0-9]{10,20}$'),
  father_name       text not null check (char_length(father_name) between 1 and 120),
  father_occupation text check (char_length(father_occupation) <= 80),
  mother_name       text not null check (char_length(mother_name) between 1 and 120),
  mother_occupation text check (char_length(mother_occupation) <= 80),

  guardian_name     text not null check (char_length(guardian_name) between 1 and 120),
  guardian_relation text not null check (char_length(guardian_relation) between 1 and 40),
  guardian_mobile   text not null check (guardian_mobile ~ '^01[3-9][0-9]{8}$'),
  whatsapp          text not null check (whatsapp ~ '^01[3-9][0-9]{8}$'),
  email             text not null check (char_length(email) <= 160 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'),

  perm_address     text not null check (char_length(perm_address) between 1 and 200),
  perm_post_office text not null check (char_length(perm_post_office) between 1 and 80),
  perm_upazila     text not null check (char_length(perm_upazila) between 1 and 80),
  perm_district    text not null check (char_length(perm_district) between 1 and 60),
  perm_division    text not null check (char_length(perm_division) between 1 and 40),

  pres_address     text not null check (char_length(pres_address) between 1 and 200),
  pres_post_office text not null check (char_length(pres_post_office) between 1 and 80),
  pres_upazila     text not null check (char_length(pres_upazila) between 1 and 80),
  pres_district    text not null check (char_length(pres_district) between 1 and 60),
  pres_division    text not null check (char_length(pres_division) between 1 and 40),

  prev_institution         text check (char_length(prev_institution) <= 200),
  prev_institution_address text check (char_length(prev_institution_address) <= 200),
  last_class_studied       text check (char_length(last_class_studied) <= 80),
  last_exam_result         text check (char_length(last_exam_result) <= 160),

  department_id  uuid not null references public.departments (id),
  class_level_id uuid not null references public.class_levels (id),

  photo_path text check (char_length(photo_path) <= 200),

  student_pledge     boolean not null check (student_pledge),
  guardian_pledge    boolean not null check (guardian_pledge),
  pledge_accepted_at timestamptz not null default now(),

  status public.application_status not null default 'pending',

  exam_at          timestamptz,
  exam_venue       text check (char_length(exam_venue) <= 200),
  exam_notified_at timestamptz,

  marks_obtained      numeric(6, 2),
  total_marks         numeric(6, 2),
  examiner_remark     text check (char_length(examiner_remark) <= 500),
  examined_by         uuid references auth.users (id) on delete set null,
  examined_at         timestamptz,
  assigned_class_id   uuid references public.class_levels (id),
  result_published_at timestamptz,

  admission_deadline date,
  admitted_at        timestamptz,
  admission_no       text check (char_length(admission_no) <= 40),
  receipt_no         text check (char_length(receipt_no) <= 40),

  cancel_reason text check (char_length(cancel_reason) <= 300),
  staff_note    text check (char_length(staff_note) <= 2000),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint applications_marks_range
    check (marks_obtained is null or (total_marks is not null and marks_obtained between 0 and total_marks)),
  constraint applications_exam_needs_date
    check (status <> 'exam_scheduled' or exam_at is not null),
  constraint applications_result_needs_marks
    check (status not in ('passed', 'failed') or marks_obtained is not null),
  constraint applications_passed_needs_deadline
    check (status <> 'passed' or admission_deadline is not null),
  constraint applications_admitted_needs_no
    check (status <> 'admitted' or admission_no is not null)
);

-- One live application per student per session (a cancelled or absent one may apply again).
create unique index applications_one_per_student
  on public.applications (session_label, student_name, date_of_birth, guardian_mobile)
  where status not in ('cancelled', 'absent');
create index applications_list on public.applications (status, created_at desc, id desc);
create index applications_created on public.applications (created_at desc, id desc);
create index applications_department on public.applications (department_id, status);
create index applications_exam on public.applications (exam_at) where exam_at is not null;
create index applications_session on public.applications (session_label, created_at desc);
create index applications_mobile on public.applications (guardian_mobile);

create table public.email_log (
  id             bigint generated always as identity primary key,
  at             timestamptz not null default now(),
  application_id uuid references public.applications (id) on delete set null,
  to_email       text not null,
  kind           public.email_kind not null,
  status         public.email_status not null,
  error          text check (char_length(error) <= 500),
  sent_by        uuid references auth.users (id) on delete set null
);
create index email_log_application on public.email_log (application_id, at desc);
create index email_log_at on public.email_log (at desc, id desc);

-- Add-only record of who did what. No foreign key to applications or users on purpose:
-- a row must outlive the application and the staff account it speaks about.
create table public.audit_log (
  id             bigint generated always as identity primary key,
  at             timestamptz not null default now(),
  user_id        uuid,
  actor_name     text not null,
  action         text not null check (char_length(action) <= 60),
  application_id uuid,
  detail         jsonb
);
create index audit_log_at on public.audit_log (at desc, id desc);
create index audit_log_application on public.audit_log (application_id, at desc);
create index audit_log_user on public.audit_log (user_id, at desc, id desc);

-- ---------------------------------------------------------------------------
-- 3. Helper functions (private schema: not reachable through the API)
-- ---------------------------------------------------------------------------
create function private.staff_role() returns public.staff_role
language sql stable security definer set search_path = '' as $$
  select s.role from public.staff s where s.user_id = (select auth.uid()) and s.is_active;
$$;

create function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff s where s.user_id = (select auth.uid()) and s.is_active);
$$;

create function private.is_manager() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(private.staff_role() in ('super_admin', 'admin'), false);
$$;

create function private.actor_name() returns text
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select s.full_name from public.staff s where s.user_id = (select auth.uid())),
    case when (select auth.uid()) is null then 'system' else 'unknown user' end);
$$;

create function private.write_audit(p_action text, p_application_id uuid, p_detail jsonb) returns void
language sql security definer set search_path = '' as $$
  insert into public.audit_log (user_id, actor_name, action, application_id, detail)
  values ((select auth.uid()), private.actor_name(), p_action, p_application_id, p_detail);
$$;

-- ---------------------------------------------------------------------------
-- 4. Triggers
-- ---------------------------------------------------------------------------

-- 4.1 audit_log is add-only, for every role.
create function private.audit_log_is_add_only() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'audit_log is add-only' using errcode = '42501';
end;
$$;
create trigger audit_log_no_change before update or delete on public.audit_log
  for each row execute function private.audit_log_is_add_only();
create trigger audit_log_no_truncate before truncate on public.audit_log
  for each statement execute function private.audit_log_is_add_only();

-- 4.2 applications: which status may follow which, and what an examiner may touch.
create function private.guard_application_update() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_role public.staff_role := private.staff_role();
  v_ok   boolean;
begin
  new.updated_at := now();

  -- Columns nobody changes after submission.
  if new.id is distinct from old.id or new.reg_no is distinct from old.reg_no
     or new.access_token is distinct from old.access_token
     or new.created_at is distinct from old.created_at
     or new.session_label is distinct from old.session_label then
    raise exception 'this column cannot be changed' using errcode = '42501';
  end if;

  -- A change with no staff session (a migration, the SQL editor) is not checked further.
  if (select auth.uid()) is null then
    return new;
  end if;
  if v_role is null then
    raise exception 'not a staff member' using errcode = '42501';
  end if;

  if new.status is distinct from old.status then
    v_ok := case old.status
      when 'pending'        then new.status in ('exam_scheduled', 'cancelled')
                                 or (new.status = 'admitted' and old.admission_type = 'old')
      when 'exam_scheduled' then new.status in ('absent', 'passed', 'failed', 'cancelled')
                                 or (new.status = 'admitted' and old.admission_type = 'old')
      when 'passed'         then new.status in ('failed', 'admitted', 'cancelled')
      when 'failed'         then new.status in ('passed', 'cancelled')
      when 'absent'         then new.status = 'pending'
      when 'cancelled'      then new.status = 'pending'
      when 'admitted'       then new.status = 'cancelled' and v_role = 'super_admin'
    end;
    if not v_ok then
      raise exception 'status cannot go from % to %', old.status, new.status using errcode = '23514';
    end if;
  end if;

  -- An examiner records attendance and results, nothing else.
  if v_role = 'examiner' then
    if new.status not in ('exam_scheduled', 'absent', 'passed', 'failed')
       or old.status not in ('exam_scheduled', 'passed', 'failed')
       or new.result_published_at is distinct from old.result_published_at
       or (to_jsonb(new) - array['status', 'marks_obtained', 'total_marks', 'examiner_remark',
                                 'examined_by', 'examined_at', 'assigned_class_id',
                                 'admission_deadline', 'cancel_reason', 'updated_at'])
          is distinct from
          (to_jsonb(old) - array['status', 'marks_obtained', 'total_marks', 'examiner_remark',
                                 'examined_by', 'examined_at', 'assigned_class_id',
                                 'admission_deadline', 'cancel_reason', 'updated_at']) then
      raise exception 'an examiner may only record attendance and results' using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;
create trigger applications_guard before update on public.applications
  for each row execute function private.guard_application_update();

-- 4.3 applications: every change and every delete goes to the audit log (no personal data in detail).
create function private.log_application_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    perform private.write_audit('application_deleted', old.id,
      jsonb_build_object('reg_no', old.reg_no, 'status', old.status));
    return old;
  end if;

  if new.status is distinct from old.status then
    perform private.write_audit('status_changed', new.id,
      jsonb_build_object('reg_no', new.reg_no, 'from', old.status, 'to', new.status));
  end if;
  if new.exam_at is distinct from old.exam_at and new.exam_at is not null then
    perform private.write_audit('exam_scheduled', new.id,
      jsonb_build_object('reg_no', new.reg_no, 'exam_at', new.exam_at));
  end if;
  if new.marks_obtained is distinct from old.marks_obtained and new.marks_obtained is not null then
    perform private.write_audit('result_saved', new.id,
      jsonb_build_object('reg_no', new.reg_no, 'marks', new.marks_obtained, 'total', new.total_marks));
  end if;
  if new.result_published_at is distinct from old.result_published_at and new.result_published_at is not null then
    perform private.write_audit('result_published', new.id, jsonb_build_object('reg_no', new.reg_no));
  end if;
  if new.staff_note is distinct from old.staff_note then
    perform private.write_audit('note_changed', new.id, jsonb_build_object('reg_no', new.reg_no));
  end if;
  return new;
end;
$$;
create trigger applications_audit after update or delete on public.applications
  for each row execute function private.log_application_change();

-- 4.4 staff: at least one active super admin always remains; membership changes are logged.
create function private.guard_staff() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op in ('UPDATE', 'DELETE') and old.role = 'super_admin' and old.is_active
     and (tg_op = 'DELETE' or new.role <> 'super_admin' or not new.is_active) then
    perform 1 from public.staff where role = 'super_admin' and is_active for update;
    if (select count(*) from public.staff
        where role = 'super_admin' and is_active and user_id <> old.user_id) = 0 then
      raise exception 'at least one active super admin must remain' using errcode = '23514';
    end if;
  end if;

  if tg_op = 'INSERT' then
    perform private.write_audit('member_added', null,
      jsonb_build_object('member', new.user_id, 'name', new.full_name, 'role', new.role));
    return new;
  elsif tg_op = 'DELETE' then
    perform private.write_audit('member_removed', null,
      jsonb_build_object('member', old.user_id, 'name', old.full_name, 'role', old.role));
    return old;
  end if;

  if new.role is distinct from old.role then
    perform private.write_audit('role_changed', null,
      jsonb_build_object('member', new.user_id, 'name', new.full_name, 'from', old.role, 'to', new.role));
  end if;
  if new.is_active is distinct from old.is_active then
    perform private.write_audit(case when new.is_active then 'member_enabled' else 'member_disabled' end, null,
      jsonb_build_object('member', new.user_id, 'name', new.full_name));
  end if;
  return new;
end;
$$;
create trigger staff_guard before insert or update or delete on public.staff
  for each row execute function private.guard_staff();

-- 4.5 settings: stamp the change, log it; only a super admin switches MFA.
create function private.guard_settings() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.updated_at := now();
  new.updated_by := (select auth.uid());
  if new.mfa_required is distinct from old.mfa_required
     and (select auth.uid()) is not null and private.staff_role() is distinct from 'super_admin' then
    raise exception 'only a super admin can change the MFA rule' using errcode = '42501';
  end if;
  if new.registration_open is distinct from old.registration_open then
    perform private.write_audit(
      case when new.registration_open then 'registration_opened' else 'registration_closed' end, null, null);
  else
    perform private.write_audit('settings_changed', null, null);
  end if;
  return new;
end;
$$;
create trigger settings_guard before update on public.settings
  for each row execute function private.guard_settings();

-- ---------------------------------------------------------------------------
-- 5. API functions
-- ---------------------------------------------------------------------------

-- 5.1 The public form. Called by the server only (secret key). Gives the registration number.
create function public.submit_application(p jsonb)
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

  if not exists (
    select 1 from public.class_levels c
    join public.departments d on d.id = c.department_id
    where c.id = r.class_level_id and c.department_id = r.department_id and c.is_active and d.is_active
  ) then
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

-- 5.2 What the public pages need: is the form open, and which departments and classes to offer.
create function public.public_config() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'registration_open', s.registration_open,
    'closed_message', s.closed_message,
    'contact_phones', s.contact_phones,
    'session_label', s.session_label,
    'departments', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', d.id, 'name', d.name,
        'classes', coalesce((
          select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name) order by c.sort_order, c.name)
          from public.class_levels c where c.department_id = d.id and c.is_active), '[]'::jsonb)
      ) order by d.sort_order, d.name)
      from public.departments d where d.is_active), '[]'::jsonb))
  from public.settings s where s.id;
$$;

-- 5.3 The applicant's own status page: registration number + the mobile number given in the form.
-- The result is hidden until it is published.
create function public.application_status_lookup(p_reg_no text, p_mobile text) returns jsonb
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
  join public.class_levels c on c.id = a.class_level_id
  left join public.class_levels ac on ac.id = a.assigned_class_id
  where a.reg_no = upper(p_reg_no) and p_mobile in (a.guardian_mobile, a.whatsapp);
$$;

-- 5.4 One application with its department and class names, by its access token (PDF links in emails).
create function public.application_by_token(p_token text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select to_jsonb(a) || jsonb_build_object(
    'department', d.name, 'class_level', c.name, 'assigned_class', ac.name)
  from public.applications a
  join public.departments d on d.id = a.department_id
  join public.class_levels c on c.id = a.class_level_id
  left join public.class_levels ac on ac.id = a.assigned_class_id
  where a.access_token = p_token and char_length(p_token) = 64;
$$;

-- 5.5 Staff actions the tables cannot see by themselves (a list viewed, an export, an email, a WhatsApp click).
create function public.log_event(p_action text, p_application_id uuid default null, p_detail jsonb default null)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_staff() then
    raise exception 'not a staff member' using errcode = '42501';
  end if;
  if p_action not in ('view_list', 'view_application', 'view_audit', 'export', 'email_sent',
                      'whatsapp_opened', 'pdf_downloaded', 'login', 'logout',
                      'mfa_enrolled', 'mfa_removed', 'password_changed', 'member_invited') then
    raise exception 'unknown action %', p_action using errcode = '22023';
  end if;
  perform private.write_audit(p_action, p_application_id, p_detail);
end;
$$;

-- ---------------------------------------------------------------------------
-- 6. Row-level security and grants
-- ---------------------------------------------------------------------------
alter table public.staff         enable row level security;
alter table public.settings      enable row level security;
alter table public.departments   enable row level security;
alter table public.class_levels  enable row level security;
alter table public.reg_counters  enable row level security;
alter table public.applications  enable row level security;
alter table public.email_log     enable row level security;
alter table public.audit_log     enable row level security;

-- The API roles start with nothing on these tables; each right below is given on purpose.
revoke all on all tables in schema public from anon, authenticated, service_role;
revoke all on all sequences in schema public from anon, authenticated, service_role;
revoke execute on all functions in schema public from public, anon, authenticated, service_role;
revoke execute on all functions in schema private from public, anon, authenticated, service_role;
alter default privileges in schema public revoke all on tables from anon, authenticated, service_role;
alter default privileges in schema public revoke all on sequences from anon, authenticated, service_role;

-- The policy helpers run as the querying role, so that role needs to reach them.
grant usage on schema private to authenticated;
grant execute on function private.staff_role(), private.is_staff(), private.is_manager() to authenticated;

-- staff: every active member sees the team; only a super admin changes it.
grant select, insert, update, delete on public.staff to authenticated;
create policy staff_read on public.staff for select to authenticated
  using ((select private.is_staff()));
create policy staff_insert on public.staff for insert to authenticated
  with check ((select private.staff_role()) = 'super_admin');
create policy staff_update on public.staff for update to authenticated
  using ((select private.staff_role()) = 'super_admin')
  with check ((select private.staff_role()) = 'super_admin');
create policy staff_delete on public.staff for delete to authenticated
  using ((select private.staff_role()) = 'super_admin');

-- settings: staff read, managers change.
grant select, update on public.settings to authenticated;
create policy settings_read on public.settings for select to authenticated
  using ((select private.is_staff()));
create policy settings_update on public.settings for update to authenticated
  using ((select private.is_manager())) with check ((select private.is_manager()));

-- departments and classes: staff read, managers change.
grant select, insert, update, delete on public.departments, public.class_levels to authenticated;
create policy departments_read on public.departments for select to authenticated
  using ((select private.is_staff()));
create policy departments_write on public.departments for all to authenticated
  using ((select private.is_manager())) with check ((select private.is_manager()));
create policy class_levels_read on public.class_levels for select to authenticated
  using ((select private.is_staff()));
create policy class_levels_write on public.class_levels for all to authenticated
  using ((select private.is_manager())) with check ((select private.is_manager()));

-- applications: staff read and update (the trigger in 4.2 limits what and when); a super admin deletes.
-- Nobody inserts directly: an application is born only through submit_application().
grant select, update, delete on public.applications to authenticated;
create policy applications_read on public.applications for select to authenticated
  using ((select private.is_staff()));
create policy applications_update on public.applications for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy applications_delete on public.applications for delete to authenticated
  using ((select private.staff_role()) = 'super_admin');

-- email_log: managers read; a staff member adds rows in their own name; the server adds the
-- registration email's row.
grant select, insert on public.email_log to authenticated;
grant insert on public.email_log to service_role;
create policy email_log_read on public.email_log for select to authenticated
  using ((select private.is_manager()));
create policy email_log_insert on public.email_log for insert to authenticated
  with check ((select private.is_staff()) and sent_by = (select auth.uid()));

-- audit_log: a super admin reads. Rows are written only by the triggers and log_event().
grant select on public.audit_log to authenticated;
create policy audit_log_read on public.audit_log for select to authenticated
  using ((select private.staff_role()) = 'super_admin');

-- Functions.
grant execute on function public.submit_application(jsonb) to service_role;
grant execute on function public.public_config() to service_role;
grant execute on function public.application_status_lookup(text, text) to service_role;
grant execute on function public.application_by_token(text) to service_role;
grant execute on function public.log_event(text, uuid, jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- 7. First rows
-- ---------------------------------------------------------------------------
-- Registration starts closed. Set the real session label in the admin (docs/10-OPEN-ITEMS.md).
insert into public.settings (session_label, contact_phones)
values ('{{TODO: academic year}}', array['01777754011', '01612222026']);

-- Private bucket for the applicants' photos. Only the server (secret key) reads or writes it.
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('applicant-photos', 'applicant-photos', false, 409600, array['image/jpeg'])
    on conflict (id) do nothing;
  end if;
end;
$$;
