import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ChoiceField, Field, type FieldWords } from "@/components/forms/field";
import { FormSection } from "@/components/forms/form-section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { STATUS_LOOK, StatusBadge, type DisplayStatus } from "@/components/ui/status-badge";
import messages from "../../content/messages.json";
import ui from "../../content/ui.json";

const words: FieldWords = { required: ui.required, optional: ui.optional, errorPrefix: ui.error_prefix };
const labels = messages.status_labels as Record<DisplayStatus, string>;

describe("StatusBadge (DESIGN.md §7)", () => {
  const statuses = Object.keys(STATUS_LOOK) as DisplayStatus[];

  it("covers the seven application statuses and exam_done", () => {
    expect(statuses.sort()).toEqual(Object.keys(labels).sort());
  });

  it.each(statuses)("shows an icon and the label for %s, never color alone", (status) => {
    const { container } = render(<StatusBadge status={status} label={labels[status]} />);
    const badge = container.firstElementChild!;
    expect(badge).toHaveTextContent(labels[status]);
    const icon = badge.querySelector("svg");
    expect(icon).not.toBeNull();
    expect(icon).toHaveAttribute("aria-hidden", "true");
  });

  it("maps each status to the look DESIGN.md gives it", () => {
    const look = Object.fromEntries(statuses.map((s) => [s, STATUS_LOOK[s].variant]));
    expect(look).toEqual({
      pending: "info",
      exam_scheduled: "warning",
      exam_done: "info",
      passed: "success",
      failed: "error",
      absent: "error",
      admitted: "primary",
      cancelled: "muted",
    });
  });

  it("shows failed as neutral where a family reads it, with the same icon and label", () => {
    const staff = render(<StatusBadge status="failed" label={labels.failed} />).container.firstElementChild!;
    const family = render(<StatusBadge status="failed" audience="family" label={labels.failed} />).container
      .firstElementChild!;
    expect(staff.className.split(" ")).toContain("text-error");
    expect(family.className.split(" ")).toContain("text-muted");
    expect(family.className.split(" ")).toContain("bg-surface-muted");
    expect(family.className.split(" ")).not.toContain("text-error");
    expect(family).toHaveTextContent(labels.failed);
    expect(family.querySelector("svg")?.outerHTML).toBe(staff.querySelector("svg")?.outerHTML);
  });

  it("keeps every other status as in the admin on family pages", () => {
    for (const status of statuses.filter((s) => s !== "failed")) {
      const staff = render(<StatusBadge status={status} label={labels[status]} />).container.firstElementChild!;
      const family = render(<StatusBadge status={status} audience="family" label={labels[status]} />).container
        .firstElementChild!;
      expect(family.className, status).toBe(staff.className);
    }
  });
});

describe("Field", () => {
  it("ties the label, hint and control together", () => {
    render(
      <Field label="ছাত্রের নাম" labelAr="اسم الطالب" hint="জন্ম নিবন্ধন অনুযায়ী পূর্ণ নাম" required words={words}>
        {(p) => <Input {...p} />}
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: /ছাত্রের নাম/ });
    expect(input).toBeRequired();
    expect(input).toHaveAttribute("aria-required", "true");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).toHaveAccessibleDescription("জন্ম নিবন্ধন অনুযায়ী পূর্ণ নাম");
    // The visible * is hidden from screen readers; they hear the word instead.
    // A no-break space keeps the mark on the label's last line.
    expect(input).toHaveAccessibleName(`ছাত্রের নাম (${ui.required})`);
    expect(input).not.toHaveAttribute("required");
  });

  it("hides the Arabic word from screen readers and marks it as Arabic", () => {
    const { container } = render(
      <Field label="ছাত্রের নাম" labelAr="اسم الطالب" words={words}>
        {(p) => <Input {...p} />}
      </Field>,
    );
    const arabic = container.querySelector('[lang="ar"]')!;
    expect(arabic).toHaveTextContent("اسم الطالب");
    expect(arabic).toHaveAttribute("dir", "rtl");
    expect(arabic.closest("[aria-hidden]")).not.toBeNull();
  });

  it("marks an optional field in words", () => {
    render(
      <Field label="জন্ম নিবন্ধন নম্বর" words={words}>
        {(p) => <Input {...p} />}
      </Field>,
    );
    const input = screen.getByRole("textbox");
    expect(input).not.toBeRequired();
    expect(input).toHaveAccessibleName(`জন্ম নিবন্ধন নম্বর (${ui.optional})`);
  });

  it("shows an error with an icon, and describes the control with the hint and the error", () => {
    const { container } = render(
      <Field label="মোবাইল" hint="০১XXXXXXXXX" error="সঠিক মোবাইল নম্বর লিখুন" required words={words}>
        {(p) => <Input {...p} />}
      </Field>,
    );
    const input = screen.getByRole("textbox");
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription(`০১XXXXXXXXX ${ui.error_prefix}: সঠিক মোবাইল নম্বর লিখুন`);
    expect(container.querySelector('[id$="-error"] svg')).toHaveAttribute("aria-hidden", "true");
    expect(input.className).toContain("aria-invalid:border-error");
  });

  it("groups choices in a fieldset named by its legend", () => {
    render(
      <ChoiceField legend="ছাত্রের ধরন" error="একটি বেছে নিন" required words={words}>
        {(g) => (
          <div role="radiogroup" {...g}>
            <label>
              <input type="radio" name="t" /> নতুন
            </label>
          </div>
        )}
      </ChoiceField>,
    );
    expect(screen.getByRole("group", { name: /ছাত্রের ধরন/ })).toBeInTheDocument();
    expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("radiogroup")).toHaveAccessibleDescription(`${ui.error_prefix}: একটি বেছে নিন`);
  });
});

describe("Button", () => {
  it("is 48px tall on phones and 44px above", () => {
    render(<Button>আবেদন জমা দিন</Button>);
    expect(screen.getByRole("button").className).toMatch(/\bmin-h-12\b.*\bmd:min-h-11\b/);
  });

  it("loading: shows a spinner before the label, keeps the label and is disabled", () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        আবেদন জমা দিন
      </Button>,
    );
    const button = screen.getByRole("button", { name: "আবেদন জমা দিন" });
    // Disabled for clicks and for assistive technology, but it keeps keyboard focus, so focus
    // is not dropped to <body> while the request runs.
    expect(button).toHaveAttribute("aria-disabled", "true");
    button.focus();
    expect(button).toHaveFocus();
    button.click();
    expect(onClick).not.toHaveBeenCalled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("data-loading");
    const spinner = button.querySelector('[data-slot="spinner"]');
    expect(spinner).not.toBeNull();
    expect(spinner).toHaveAttribute("aria-hidden", "true");
    expect(button.firstElementChild).toBe(spinner);
  });

  it("tells screen readers the pending words from a status region; the visible label stays", () => {
    const { rerender } = render(<Button loadingLabel="জমা হচ্ছে…">আবেদন জমা দিন</Button>);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("");
    rerender(
      <Button loading loadingLabel="জমা হচ্ছে…">
        আবেদন জমা দিন
      </Button>,
    );
    expect(screen.getByRole("status")).toBe(status);
    expect(status).toHaveTextContent("জমা হচ্ছে…");
    expect(status).toHaveClass("sr-only");
    expect(screen.getByRole("button")).toHaveAccessibleName("আবেদন জমা দিন");
  });

  it("is not busy when not loading", () => {
    render(<Button>আবেদন জমা দিন</Button>);
    expect(screen.getByRole("button")).toBeEnabled();
    expect(screen.getByRole("button")).not.toHaveAttribute("aria-busy");
  });
});

describe("Spinner", () => {
  it("is a labelled status on its own", () => {
    render(<Spinner label={ui.loading} />);
    expect(screen.getByRole("status")).toHaveTextContent(ui.loading);
  });
});

describe("FormSection", () => {
  it("is a section headed by its title, with the Arabic title hidden from screen readers", () => {
    const { container } = render(
      <FormSection title="ভর্তিচ্ছু শিক্ষার্থীর সংক্ষিপ্ত বিবরণ" titleAr="بيانات الطالب">
        <p>…</p>
      </FormSection>,
    );
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("ভর্তিচ্ছু শিক্ষার্থীর সংক্ষিপ্ত বিবরণ");
    expect(container.querySelector('[lang="ar"]')!.closest("[aria-hidden]")).not.toBeNull();
  });
});
