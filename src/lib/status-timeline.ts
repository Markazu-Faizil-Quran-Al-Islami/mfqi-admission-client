// The five steps a family sees on /status (docs/02 → "Status"): আবেদন গৃহীত → পরীক্ষার তারিখ →
// ভর্তি পরীক্ষা → ফলাফল → ভর্তি, each done, current, upcoming, stopped (the application ended
// there) or skipped (an old student enrolled without the exam, docs/05). Pure, for the page and
// the unit tests.
export type StepState = "done" | "current" | "upcoming" | "stopped" | "skipped";

/** The status as application_status_lookup gives it (exam_done while a result is unpublished). */
export type LookupStatus = "pending" | "exam_scheduled" | "exam_done" | "passed" | "failed" | "absent" | "admitted" | "cancelled";

export function timeline(status: LookupStatus, hadExam: boolean): StepState[] {
  const done = (n: number, rest: StepState[]): StepState[] => [...Array<StepState>(n).fill("done"), ...rest];
  switch (status) {
    case "pending":
      return done(1, ["current", "upcoming", "upcoming", "upcoming"]);
    case "exam_scheduled":
      return done(2, ["current", "upcoming", "upcoming"]);
    case "exam_done":
      return done(3, ["current", "upcoming"]);
    case "passed":
      return done(4, ["current"]);
    case "failed":
      return done(4, ["stopped"]);
    case "absent":
      return done(2, ["stopped", "upcoming", "upcoming"]);
    case "admitted":
      return hadExam ? done(5, []) : ["done", "skipped", "skipped", "skipped", "done"];
    case "cancelled":
      return hadExam ? done(2, ["stopped", "upcoming", "upcoming"]) : done(1, ["stopped", "upcoming", "upcoming", "upcoming"]);
  }
}
