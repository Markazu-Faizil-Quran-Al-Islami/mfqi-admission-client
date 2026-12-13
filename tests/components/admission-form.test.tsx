import { act, fireEvent, render } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { AdmissionForm, type AdmissionFormText } from "@/components/apply/admission-form";
import { ClosedNotice } from "@/components/apply/apply-intro";
import { form, home, homeData, locations, pledges, sampleDepartments, ui } from "@/lib/content";

// The form's Server Action never runs here.
vi.mock("@/actions/submit-application", () => ({ submitApplication: vi.fn() }));

beforeAll(() => {
  // jsdom has neither; the form uses them for the section strip, Turnstile and jumping to a field.
  globalThis.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  } as unknown as typeof IntersectionObserver;
  Element.prototype.scrollIntoView = () => {};
});

type ContentField = { column: string; type: string; placeholder?: string; confirm?: { placeholder: string } };
const fields = form.sections.flatMap((s) => s.fields as ContentField[]);
const textFields = fields.filter((f) => ["text", "tel", "email"].includes(f.type));

function renderForm() {
  const text: AdmissionFormText = {
    sections: form.sections as AdmissionFormText["sections"],
    messages: form.messages,
    ui: form.ui,
    submit_button: form.submit_button,
    submit_pending: form.submit_pending,
    error_summary: form.error_summary,
    closed_title: form.closed.title,
  };
  const departments = sampleDepartments.departments.map((d, i) => ({
    id: String(i + 1),
    name: d.name,
    classes: d.classes.map((c, j) => ({ id: `${i + 1}-${j + 1}`, name: c })),
  }));
  return render(
    <AdmissionForm
      text={text}
      fieldWords={{ required: ui.required, optional: ui.optional, errorPrefix: ui.error_prefix }}
      choose={ui.choose}
      close={ui.close}
      departments={departments}
      divisions={locations.divisions.map((d) => ({ name: d.name, districts: [...d.districts] }))}
      pledge={{
        link: pledges.read_link_label,
        titles: { student: pledges.student.title, guardian: pledges.guardian.title },
        consent: { student: pledges.student.consent_checkbox, guardian: pledges.guardian.consent_checkbox },
        lists: { student: null, guardian: null },
      }}
      turnstileSiteKey=""
      closed={{ message: form.closed.message, notice: null }}
    />,
  );
}

describe("AdmissionForm placeholders (owner, 2026-12-13)", () => {
  it("gives every text field of content/form.json its placeholder, and only those", () => {
    expect(textFields.map((f) => f.column)).toHaveLength(20);
    const { container } = renderForm();
    for (const f of textFields) {
      expect(f.placeholder, f.column).toBeTruthy();
      expect(container.querySelector(`input[name="${f.column}"]`), f.column).toHaveAttribute("placeholder", f.placeholder);
    }
    const mobile = fields.find((f) => f.column === "guardian_mobile")!;
    expect(container.querySelector('input[name="guardian_mobile_confirm"]')).toHaveAttribute("placeholder", mobile.confirm!.placeholder);
    // 20 fields and the confirm-mobile field; the selects and the date of birth have none.
    expect(container.querySelectorAll("[placeholder]")).toHaveLength(21);
  });

  it("keeps the label: a placeholder never replaces it", () => {
    const { container } = renderForm();
    for (const f of textFields) {
      const input = container.querySelector<HTMLInputElement>(`input[name="${f.column}"]`)!;
      expect(input.labels?.[0]?.textContent, f.column).toBeTruthy();
      expect(input.labels?.[0]?.textContent).not.toContain(f.placeholder);
    }
  });

  it("treats a field showing only its placeholder as empty: it fails required and is not in the draft", async () => {
    vi.useFakeTimers();
    sessionStorage.clear();
    const { container, getByRole } = renderForm();
    const name = container.querySelector<HTMLInputElement>('input[name="student_name"]')!;
    expect(name.value).toBe("");
    expect(new FormData(container.querySelector("form")!).get("student_name")).toBe("");

    fireEvent.click(getByRole("button", { name: form.submit_button }));
    expect(name).toHaveAttribute("aria-invalid", "true");

    // A change elsewhere saves the draft after 300 ms: no placeholder text is in it.
    fireEvent.change(container.querySelector('select[name="guardian_relation"]')!, { target: { value: "পিতা" } });
    await act(async () => {
      vi.advanceTimersByTime(400);
    });
    const draft = sessionStorage.getItem("mfqi-apply-draft") ?? "";
    expect(draft).toContain("পিতা");
    for (const f of textFields) expect(draft).not.toContain(f.placeholder);
    expect(draft).not.toContain("01XXXXXXXXX");
    vi.useRealTimers();
  });
});

describe("ClosedNotice (owner, 2026-12-13)", () => {
  it("shows the title, the message and the home page's department rows with their call links", () => {
    const { container, getByRole } = render(<ClosedNotice message={form.closed.message} />);
    expect(getByRole("heading", { level: 2 })).toHaveTextContent(form.closed.title);
    expect(container).toHaveTextContent(form.closed.message);
    const rows = home.bn.admission.phones.rows;
    const groups = [...container.querySelectorAll("dl > div")];
    expect(groups).toHaveLength(rows.length);
    rows.forEach((row, i) => {
      expect(groups[i].querySelector("dt")).toHaveTextContent(row.label);
      const links = [...groups[i].querySelectorAll("dd a")];
      expect(links.map((a) => a.textContent)).toEqual(row.numbers);
      expect(links.map((a) => a.getAttribute("href"))).toEqual(homeData.admission.phones[i].map((p) => `tel:+88${p}`));
    });
  });
});
