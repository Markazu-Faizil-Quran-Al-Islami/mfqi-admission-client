// Bengali digits, dates and mobile numbers: the one place these are formatted
// (docs/03-CONTENT.md, "Digits and dates"). Safe in Server and Client Components.
//
// Shown to people: Bengali digits, Bengali month and weekday names, Asia/Dhaka time.
// Stored: Latin digits, mobile numbers as 01XXXXXXXXX, dates as ISO strings.
import site from "../../content/site.json";

export const TIME_ZONE = "Asia/Dhaka";
// Bangladesh has kept UTC+6 with no daylight saving since 2010.
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const DAY_PERIODS: readonly { from_hour: number; label: string }[] = site.datetime.day_periods;

/** Latin digits to Bengali digits. Nothing else changes, and no thousands separators are added. */
export function toBn(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

/** Bengali (and Arabic-Indic) digits to Latin digits, for what people type into the form. */
export function toEn(value: string): string {
  return value
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

type DateInput = Date | string;

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * A calendar date (a `date` column such as date_of_birth, "2026-12-12") is a day, not a
 * moment: it is shown as written, never moved by a time zone. Anything else is a moment and
 * is shown in Asia/Dhaka time.
 */
function resolve(value: DateInput): { instant: Date; timeZone: string } {
  if (typeof value === "string") {
    const m = DATE_ONLY.exec(value);
    if (m) {
      const instant = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
      if (instant.getUTCDate() !== Number(m[3])) throw new RangeError(`Invalid date: ${value}`);
      return { instant, timeZone: "UTC" };
    }
  }
  const instant = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(instant.getTime())) throw new RangeError(`Invalid date: ${String(value)}`);
  return { instant, timeZone: TIME_ZONE };
}

const formatters = new Map<string, Intl.DateTimeFormat>();
function formatter(key: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat("bn-BD", options);
    formatters.set(key, f);
  }
  return f;
}

function datePart(instant: Date, timeZone: string, weekday: boolean): string {
  const key = `${timeZone}|${weekday}`;
  return formatter(key, {
    timeZone,
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(weekday ? { weekday: "long" } : {}),
  }).format(instant);
}

/** Hour (0-23) and minute of a moment in Asia/Dhaka. */
function dhakaClock(instant: Date): { hour: number; minute: number } {
  const local = new Date(instant.getTime() + DHAKA_OFFSET_MS);
  return { hour: local.getUTCHours(), minute: local.getUTCMinutes() };
}

/** "সকাল ৯:০০": the part of the day from content/site.json, then a 12-hour clock. */
function timePart(instant: Date): string {
  const { hour, minute } = dhakaClock(instant);
  let label = DAY_PERIODS[0].label;
  for (const p of DAY_PERIODS) if (hour >= p.from_hour) label = p.label;
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${label} ${toBn(h12)}:${toBn(String(minute).padStart(2, "0"))}`;
}

/** "১২ ডিসেম্বর, ২০২৬" */
export function formatDate(value: DateInput): string {
  const { instant, timeZone } = resolve(value);
  return datePart(instant, timeZone, false);
}

/** A time needs a moment; a calendar date alone has no time of day to show. */
function resolveMoment(value: DateInput): Date {
  if (typeof value === "string" && DATE_ONLY.test(value)) {
    throw new RangeError(`A date without a time cannot be shown with a time: ${value}`);
  }
  return resolve(value).instant;
}

/** "১২ ডিসেম্বর, ২০২৬, সকাল ৯:০০" (Asia/Dhaka) */
export function formatDateTime(value: DateInput): string {
  const instant = resolveMoment(value);
  return `${datePart(instant, TIME_ZONE, false)}, ${timePart(instant)}`;
}

/** "শনিবার, ১২ ডিসেম্বর, ২০২৬, সকাল ৯:০০" (Asia/Dhaka): exam dates in emails, PDFs, /status */
export function formatExamDate(value: DateInput): string {
  const instant = resolveMoment(value);
  return `${datePart(instant, TIME_ZONE, true)}, ${timePart(instant)}`;
}

const MOBILE = /^01[3-9][0-9]{8}$/;

/**
 * A Bangladeshi mobile number as typed (Bengali digits, spaces, dashes, +880 or 880 in front,
 * or the leading 0 left out) to the stored form 01XXXXXXXXX, the same rule as the database's
 * check. null when it is not a valid mobile number.
 */
export function normalizeMobile(input: string): string | null {
  let digits = toEn(input).replace(/[\s\-().]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  if (!/^[0-9]+$/.test(digits)) return null;
  if (digits.length === 13 && digits.startsWith("880")) digits = digits.slice(2);
  else if (digits.length === 10 && digits.startsWith("1")) digits = `0${digits}`;
  return MOBILE.test(digits) ? digits : null;
}

/**
 * The moment the week containing `value` began: Saturday 00:00 in Asia/Dhaka.
 * Weeks run Saturday to Friday (content/site.json → admin.week_starts_on).
 */
export function weekStart(value: Date = new Date()): Date {
  if (Number.isNaN(value.getTime())) throw new RangeError("Invalid date");
  const local = new Date(value.getTime() + DHAKA_OFFSET_MS);
  const localMidnight = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
  const daysSinceSaturday = (local.getUTCDay() + 1) % 7;
  return new Date(localMidnight - daysSinceSaturday * DAY_MS - DHAKA_OFFSET_MS);
}
