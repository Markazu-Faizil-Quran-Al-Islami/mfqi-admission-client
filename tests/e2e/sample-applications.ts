// Sample applications for the local stand-in only (docs/07 → Phase 6: "Seed 200 realistic Bengali
// sample applications locally with a script, never in the remote database"). Only
// tests/e2e/supabase-stand-in.ts imports this, when started with STAND_IN_SAMPLES=<n>; it writes
// into that process's in-memory PGlite and has no way to reach any other database.
//
// The people are made up: common Bengali names put together at random, mobile numbers in the
// valid 01X format, addresses from content/locations.json, emails at example.com. The same seed
// gives the same rows, so screenshots stay comparable. Every status appears, with the columns
// the table's checks ask for (docs/05 → "Checks tied to status").
import { readFileSync } from "node:fs";
import path from "node:path";

import type { PGlite } from "@electric-sql/pglite";

import { toBn } from "../../src/lib/digits";

const FIRST = ["মুহাম্মাদ", "আব্দুল্লাহ", "আব্দুর", "হাসান", "হুসাইন", "ইবরাহীম", "ইউসুফ", "উমর", "উসমান", "আলী", "যুবায়ের", "সাঈদ", "তামীম", "নাঈম", "আরিফ", "রাকিব", "সাকিব", "মাহমুদ", "আহমাদ", "খালিদ"];
const LAST = ["রহমান", "করীম", "হাসান", "আলম", "উদ্দীন", "ইসলাম", "হোসাইন", "আমীন", "ফারুক", "কাসেম", "জাফর", "মাহদী", "সালেহ", "নূর", "হক"];
const MOTHER = ["ফাতেমা", "আয়েশা", "খাদিজা", "মারইয়াম", "যাইনাব", "রুকাইয়া", "সুমাইয়া", "হাফসা", "আসমা", "উম্মে কুলসুম"];
const JOBS = ["কৃষক", "ব্যবসায়ী", "শিক্ষক", "চাকরিজীবী", "ইমাম", "প্রবাসী", "দোকানদার", null];
const PLACES = ["উত্তরপাড়া", "দক্ষিণপাড়া", "মধ্যপাড়া", "পূর্বপাড়া", "বাজার রোড", "মসজিদ গলি", "স্কুল রোড"];
const REMARKS = ["তিলাওয়াত সুন্দর", "মুখস্থ ভালো", "আরও অনুশীলন প্রয়োজন", null];

/** Each status, how many of 200, and what it needs. */
const MIX: [status: string, share: number][] = [
  ["pending", 70],
  ["exam_scheduled", 50],
  ["passed", 25],
  ["failed", 10],
  ["absent", 10],
  ["admitted", 20],
  ["cancelled", 15],
];

/** A small seeded generator (mulberry32), so every run gives the same rows. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export async function seedSampleApplications(db: PGlite, count = 200, seed = 2027): Promise<number> {
  const rand = rng(seed);
  const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
  const digits = (n: number) => Array.from({ length: n }, () => Math.floor(rand() * 10)).join("");

  const locations = JSON.parse(readFileSync(path.join(process.cwd(), "content/locations.json"), "utf8")) as { divisions: { name: string; districts: string[] }[] };
  const departments = (await db.query<{ id: string; name: string }>("select id, name from public.departments where is_active order by sort_order")).rows;
  const classes = (await db.query<{ id: string; department_id: string }>("select id, department_id from public.class_levels where is_active order by sort_order")).rows;
  const session = (await db.query<{ session_label: string }>("select session_label from public.settings")).rows[0].session_label;
  if (!departments.length) throw new Error("no departments to seed into");

  const statuses = MIX.flatMap(([s, share]) => Array.from({ length: Math.round((share * count) / 200) }, () => s)).slice(0, count);
  while (statuses.length < count) statuses.push("pending");

  const now = Date.now();
  const day = 86_400_000;
  let made = 0;
  for (let i = 0; i < count; i++) {
    const status = statuses[(i * 37) % statuses.length]; // spread the statuses over the dates
    const dept = pick(departments);
    const deptClasses = classes.filter((c) => c.department_id === dept.id);
    const cls = deptClasses.length ? pick(deptClasses) : null;
    const division = pick(locations.divisions);
    const district = pick(division.districts);
    const presDivision = rand() < 0.6 ? locations.divisions[0] : division;
    const presDistrict = presDivision === division ? district : pick(presDivision.districts);
    const father = `${pick(FIRST)} ${pick(LAST)}`;
    const mobile = `01${pick(["3", "5", "6", "7", "8", "9"])}${digits(8)}`;
    const createdAt = new Date(now - Math.floor(rand() * 70 * day) - Math.floor(rand() * day));
    const birth = new Date(Date.UTC(2009 + Math.floor(rand() * 9), Math.floor(rand() * 12), 1 + Math.floor(rand() * 28)));

    const row: Record<string, unknown> = {
      reg_no: `MFQ-26-${String(i + 1).padStart(4, "0")}`,
      session_label: session,
      admission_type: rand() < 0.8 ? "new" : "old",
      residency: rand() < 0.7 ? "residential" : "non_residential",
      department_id: dept.id,
      class_level_id: cls?.id ?? null,
      student_name: `${pick(FIRST)} ${pick(LAST)}`,
      date_of_birth: birth.toISOString().slice(0, 10),
      birth_reg_no: rand() < 0.8 ? `${birth.getUTCFullYear()}${digits(13)}` : null,
      father_name: father,
      father_occupation: pick(JOBS),
      mother_name: `${pick(MOTHER)} বেগম`,
      mother_occupation: rand() < 0.7 ? "গৃহিণী" : null,
      guardian_name: father,
      guardian_relation: "পিতা",
      guardian_mobile: mobile,
      whatsapp: rand() < 0.7 ? mobile : `01${pick(["7", "8", "9"])}${digits(8)}`,
      email: `guardian${String(i + 1).padStart(3, "0")}@example.com`,
      perm_address: `গ্রাম: ${pick(PLACES)}`,
      perm_post_office: pick(PLACES),
      perm_upazila: `${district} সদর`,
      perm_district: district,
      perm_division: division.name,
      pres_address: `বাসা ${toBn(digits(2))}, ${pick(PLACES)}`,
      pres_post_office: presDistrict === "ঢাকা" ? "মিরপুর" : pick(PLACES),
      pres_upazila: presDistrict === "ঢাকা" ? "মিরপুর" : `${presDistrict} সদর`,
      pres_district: presDistrict,
      pres_division: presDivision.name,
      prev_institution: rand() < 0.6 ? `${pick(PLACES)} নূরানী মাদরাসা` : null,
      prev_institution_address: null,
      last_class_studied: null,
      last_exam_result: null,
      photo_path: null,
      student_pledge: true,
      guardian_pledge: true,
      pledge_accepted_at: createdAt.toISOString(),
      status,
      created_at: createdAt.toISOString(),
      updated_at: createdAt.toISOString(),
    };

    // An exam a few days after applying (scheduled ones in the coming two weeks), at 09:00 Dhaka.
    const examDay = status === "exam_scheduled" ? new Date(now + (1 + Math.floor(rand() * 14)) * day) : new Date(createdAt.getTime() + (5 + Math.floor(rand() * 10)) * day);
    const examAt = `${examDay.toISOString().slice(0, 10)}T03:00:00Z`;
    if (["exam_scheduled", "absent", "passed", "failed", "admitted"].includes(status) && !(status === "admitted" && row.admission_type === "old" && rand() < 0.5)) {
      Object.assign(row, { exam_at: examAt, exam_venue: "মাদরাসা ভবন, মিরপুর-১", exam_notified_at: createdAt.toISOString() });
    }
    if (status === "passed" || status === "failed" || (status === "admitted" && row.exam_at)) {
      const passed = status !== "failed";
      Object.assign(row, {
        marks_obtained: passed ? 60 + Math.floor(rand() * 36) : 20 + Math.floor(rand() * 26),
        total_marks: 100,
        examiner_remark: pick(REMARKS),
        examined_at: examAt,
        assigned_class_id: passed ? (cls?.id ?? null) : null,
        admission_deadline: passed ? new Date(examDay.getTime() + 7 * day).toISOString().slice(0, 10) : null,
        result_published_at: status === "admitted" || rand() < 0.5 ? new Date(examDay.getTime() + day).toISOString() : null,
      });
    }
    if (status === "admitted") Object.assign(row, { admission_no: `D-27-${String(i + 1).padStart(3, "0")}`, receipt_no: `R-${digits(4)}`, admitted_at: new Date().toISOString() });
    if (status === "cancelled") Object.assign(row, { cancel_reason: pick(["অভিভাবকের অনুরোধে", "একই ছাত্রের দুটি আবেদন", "তথ্য অসম্পূর্ণ"]) });

    const keys = Object.keys(row);
    const { rows } = await db.query<{ id: string }>(
      `insert into public.applications (${keys.join(", ")})
       select ${keys.join(", ")} from json_populate_record(null::public.applications, $1::json) returning id`,
      [JSON.stringify(row)],
    );
    await db.query("select private.write_audit('application_submitted', $1, jsonb_build_object('reg_no', $2::text))", [rows[0].id, row.reg_no]);
    made++;
  }
  await db.query("insert into public.reg_counters (yy, last_no) values (26, $1) on conflict (yy) do update set last_no = greatest(public.reg_counters.last_no, excluded.last_no)", [count]);
  return made;
}
