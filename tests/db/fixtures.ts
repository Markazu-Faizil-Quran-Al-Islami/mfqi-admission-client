// Fixed rows every database test starts from: users of each kind, departments and classes.
// Written once into the template by global-setup.ts, as the system (no session).

/** A fixed, readable test id: group 0 = users, 1 = departments, 2 = classes. */
export function testId(group: number, n: number): string {
  return `${group}0000000-0000-4000-8000-${n.toString(16).padStart(12, "0")}`;
}

export const USERS = {
  superAdmin: testId(0, 1),
  admin: testId(0, 2),
  examiner: testId(0, 3),
  /** A staff row with is_active = false. */
  disabled: testId(0, 4),
  /** Signed in to Supabase Auth, but has no staff row. */
  outsider: testId(0, 5),
  /** An Auth user with no staff row yet, for adding members. */
  newcomer: testId(0, 6),
} as const;

export const STAFF_NAMES = {
  superAdmin: "Super Admin One",
  admin: "Admin One",
  examiner: "Examiner One",
  disabled: "Disabled Admin",
} as const;

export const DEPARTMENTS = {
  /** Active, two active classes and one hidden class. */
  kitab: testId(1, 1),
  /** Active, one class. Sorted before kitab. */
  hifz: testId(1, 2),
  /** Hidden department with an active class. */
  hidden: testId(1, 3),
  /** Active, no classes (like নাজেরা বিভাগ): the class stays empty. Sorted after kitab. */
  nazera: testId(1, 4),
} as const;

export const CLASSES = {
  ibtedayi: testId(2, 1),
  kafiya: testId(2, 2),
  /** Hidden class of the kitab department. */
  kitabHidden: testId(2, 3),
  hifz: testId(2, 4),
  /** Active class of the hidden department. */
  inHiddenDept: testId(2, 5),
} as const;

export const SEED_SQL = `
insert into auth.users (id, email) values
  ('${USERS.superAdmin}', 'super@example.test'),
  ('${USERS.admin}', 'admin@example.test'),
  ('${USERS.examiner}', 'examiner@example.test'),
  ('${USERS.disabled}', 'disabled@example.test'),
  ('${USERS.outsider}', 'outsider@example.test'),
  ('${USERS.newcomer}', 'newcomer@example.test');

insert into public.staff (user_id, full_name, role, is_active) values
  ('${USERS.superAdmin}', '${STAFF_NAMES.superAdmin}', 'super_admin', true),
  ('${USERS.admin}', '${STAFF_NAMES.admin}', 'admin', true),
  ('${USERS.examiner}', '${STAFF_NAMES.examiner}', 'examiner', true),
  ('${USERS.disabled}', '${STAFF_NAMES.disabled}', 'admin', false);

-- The migrations seed the madrasa's real list (tests/db/seed.test.ts checks it on a fresh
-- database); these tests use their own fixed departments instead.
delete from public.departments;

insert into public.departments (id, name, sort_order, is_active) values
  ('${DEPARTMENTS.hifz}', 'হিফজ বিভাগ', 1, true),
  ('${DEPARTMENTS.kitab}', 'কিতাব বিভাগ', 2, true),
  ('${DEPARTMENTS.hidden}', 'নূরানী বিভাগ', 3, false),
  ('${DEPARTMENTS.nazera}', 'নাজেরা বিভাগ', 4, true);

insert into public.class_levels (id, department_id, name, sort_order, is_active) values
  ('${CLASSES.kafiya}', '${DEPARTMENTS.kitab}', 'কাফিয়া', 2, true),
  ('${CLASSES.ibtedayi}', '${DEPARTMENTS.kitab}', 'ইবতেদায়ী', 1, true),
  ('${CLASSES.kitabHidden}', '${DEPARTMENTS.kitab}', 'শরহে বেকায়া', 3, false),
  ('${CLASSES.hifz}', '${DEPARTMENTS.hifz}', 'হিফজ', 1, true),
  ('${CLASSES.inHiddenDept}', '${DEPARTMENTS.hidden}', 'নূরানী', 1, true);
`;
