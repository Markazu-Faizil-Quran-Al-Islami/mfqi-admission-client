// The admission form's schema and mobile field (src/lib/forms; docs/02-SITE-STRUCTURE.md →
// "Admission form"; docs/handoff/registration-form-2027.md).
import { describe, expect, it } from "vitest";

import { form, locations } from "@/lib/content";
import { dateFromParts, fieldErrors, makeApplicationSchema, ageOn } from "@/lib/forms/schema";
import { mobileCounter, mobileError, typeMobile } from "@/lib/forms/mobile";

const m = form.messages;
const words = {
  required: m.required, date_invalid: m.date_invalid, age_range: m.age_range, birth_reg_no: m.birth_reg_no,
  too_long: m.too_long, email: m.email, pledge: m.pledge, mobile: m.mobile,
};
const relations = (form.sections.flatMap((s) => s.fields).find((f) => f.column === "guardian_relation")!.options as string[]);
const KITAB = "kitab-id";
const schema = makeApplicationSchema({
  words, divisions: locations.divisions, relations, departmentsWithClasses: new Set([KITAB]), today: "2026-12-13",
});

const valid = {
  admission_type: "new", residency: "residential", department_id: KITAB, class_level_id: "class-id",
  student_name: "মুহাম্মাদ আব্দুল্লাহ", dob_day: "5", dob_month: "3", dob_year: "2014", birth_reg_no: "২০১৪২৬৯২৫০১২৩৪৫৬৭",
  father_name: "আব্দুর রহমান", father_occupation: "", mother_name: "ফাতিমা খাতুন", mother_occupation: "",
  guardian_name: "আব্দুর রহমান", guardian_relation: "পিতা",
  guardian_mobile: "০১৭১২-৩৪৫৬৭৮", guardian_mobile_confirm: "+8801712345678", whatsapp: "", same_as_mobile: "on",
  email: "Family@Example.com",
  perm_division: "ঢাকা", perm_district: "ঢাকা", perm_upazila: "মিরপুর", perm_post_office: "মিরপুর", perm_address: "৬৭/১ হরিরামপুর",
  same_as_permanent: "on",
  prev_institution: "", prev_institution_address: "", last_class_studied: "", last_exam_result: "",
  student_pledge: "on", guardian_pledge: "on",
};

describe("the mobile field (the present online form's behaviour)", () => {
  it("turns Bengali digits Latin, drops everything else, cuts a leading 88 and stops at 11", () => {
    expect(typeMobile("০১৭১২-৩৪৫৬৭৮")).toBe("01712345678");
    expect(typeMobile("+880 1712 345678")).toBe("01712345678");
    expect(typeMobile("017123456789999")).toBe("01712345678");
  });

  it("counts in Bengali out of 11", () => {
    expect(mobileCounter("")).toBe("০/১১");
    expect(mobileCounter("0171")).toBe("৪/১১");
  });

  it("gives the form's own messages", () => {
    expect(mobileError("", m.mobile)).toBe("মোবাইল নম্বর দিন");
    expect(mobileError("1712345678", m.mobile)).toBe("০১ দিয়ে শুরু হবে");
    expect(mobileError("02", m.mobile)).toBe("০১ দিয়ে শুরু হবে");
    expect(mobileError("0121", m.mobile)).toBe("অপারেটর কোড ভুল (০১৩–০১৯)");
    expect(mobileError("01712", m.mobile)).toBe("আরও ৬টি সংখ্যা বাকি");
    expect(mobileError("01712345678", m.mobile)).toBeNull();
  });
});

describe("the application schema", () => {
  it("accepts a whole form and gives the database's columns", () => {
    const out = schema.parse(valid);
    expect(out).toMatchObject({
      date_of_birth: "2014-03-05",
      birth_reg_no: "20142692501234567",
      guardian_mobile: "01712345678",
      whatsapp: "01712345678",
      email: "family@example.com",
      pres_address: "৬৭/১ হরিরামপুর",
      father_occupation: null,
      student_pledge: true,
    });
    expect(out).not.toHaveProperty("guardian_mobile_confirm");
  });

  it("shows every wrong field at once, with the form's words", () => {
    const r = schema.safeParse({});
    expect(r.success).toBe(false);
    const e = fieldErrors(r.error!);
    expect(e).toMatchObject({
      admission_type: "এই ঘরটি পূরণ করুন",
      student_name: "এই ঘরটি পূরণ করুন",
      date_of_birth: "এই ঘরটি পূরণ করুন",
      guardian_mobile: "মোবাইল নম্বর দিন",
      whatsapp: "মোবাইল নম্বর দিন",
      email: "এই ঘরটি পূরণ করুন",
      perm_division: "এই ঘরটি পূরণ করুন",
      pres_division: "এই ঘরটি পূরণ করুন",
      student_pledge: "অঙ্গীকারে সম্মতি দিতে টিক দিন",
    });
  });

  it("asks for the class only where the department has classes", () => {
    expect(fieldErrors(schema.safeParse({ ...valid, class_level_id: "" }).error!)).toEqual({ class_level_id: m.required });
    expect(schema.parse({ ...valid, department_id: "nazera-id", class_level_id: "" }).class_level_id).toBeNull();
  });

  it("refuses a second mobile that differs", () => {
    expect(fieldErrors(schema.safeParse({ ...valid, guardian_mobile_confirm: "01812345678" }).error!)).toEqual({
      guardian_mobile_confirm: "দুটো নম্বর মিলছে না",
    });
  });

  it("checks the date and the age (3 to 45 years)", () => {
    expect(dateFromParts("31", "2", "2014")).toBeNull();
    expect(ageOn("2014-12-14", "2026-12-13")).toBe(11);
    expect(fieldErrors(schema.safeParse({ ...valid, dob_day: "31", dob_month: "2" }).error!).date_of_birth).toBe(m.date_invalid);
    expect(fieldErrors(schema.safeParse({ ...valid, dob_year: "2025" }).error!).date_of_birth).toBe(m.age_range);
  });

  it("checks the district against the division, and the lengths", () => {
    const e = fieldErrors(schema.safeParse({ ...valid, perm_district: "চট্টগ্রাম", student_name: "ক".repeat(121) }).error!);
    expect(e.perm_district).toBe(m.required);
    expect(e.student_name).toBe("সর্বোচ্চ ১২০ অক্ষর লেখা যাবে");
  });

  it("checks the present address when it is not the same, and the birth registration number", () => {
    const e = fieldErrors(schema.safeParse({ ...valid, same_as_permanent: undefined, birth_reg_no: "১২৩" }).error!);
    expect(e.pres_address).toBe(m.required);
    expect(e.birth_reg_no).toBe(m.birth_reg_no);
  });
});
