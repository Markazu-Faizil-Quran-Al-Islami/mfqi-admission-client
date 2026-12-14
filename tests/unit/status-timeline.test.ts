import { describe, expect, it } from "vitest";

import { timeline } from "@/lib/status-timeline";

describe("timeline", () => {
  it("has five steps for every status", () => {
    for (const s of ["pending", "exam_scheduled", "exam_done", "passed", "failed", "absent", "admitted", "cancelled"] as const) {
      expect(timeline(s, true)).toHaveLength(5);
      expect(timeline(s, false)).toHaveLength(5);
    }
  });

  it("moves the current step forward through the workflow", () => {
    expect(timeline("pending", false)).toEqual(["done", "current", "upcoming", "upcoming", "upcoming"]);
    expect(timeline("exam_scheduled", true)).toEqual(["done", "done", "current", "upcoming", "upcoming"]);
    expect(timeline("exam_done", true)).toEqual(["done", "done", "done", "current", "upcoming"]);
    expect(timeline("passed", true)).toEqual(["done", "done", "done", "done", "current"]);
  });

  it("stops where the application ended", () => {
    expect(timeline("failed", true)).toEqual(["done", "done", "done", "done", "stopped"]);
    expect(timeline("absent", true)).toEqual(["done", "done", "stopped", "upcoming", "upcoming"]);
    expect(timeline("cancelled", false)).toEqual(["done", "stopped", "upcoming", "upcoming", "upcoming"]);
    expect(timeline("cancelled", true)).toEqual(["done", "done", "stopped", "upcoming", "upcoming"]);
  });

  it("marks the exam steps as skipped for an old student enrolled without the exam", () => {
    expect(timeline("admitted", false)).toEqual(["done", "skipped", "skipped", "skipped", "done"]);
    expect(timeline("admitted", true)).toEqual(["done", "done", "done", "done", "done"]);
  });
});
