import { describe, expect, it } from "vitest";
import { APPLICATION_STAGES, applicationStage, matchesApplicationFilter, trackingPatchSchema, interviewToUtc, interviewToLocal, interviewSummary } from "./application-tracking";

describe("application stages", () => {
  it.each(APPLICATION_STAGES)("accepts and filters the %s stage", (status) => {
    expect(trackingPatchSchema.parse({ status }).status).toBe(status);
    expect(applicationStage(status)).toBe(status);
    expect(matchesApplicationFilter({ applied: true, status }, status === "rejected" || status === "archived" ? "closed" : status)).toBe(true);
  });
  it("excludes unapplied jobs from Applied even with the default status", () => {
    expect(matchesApplicationFilter({ applied: false, status: "applied" }, "all")).toBe(false);
  });
  it("keeps rejected and archived records in All Applied but not active stages", () => {
    for (const status of ["rejected", "archived"]) {
      expect(matchesApplicationFilter({ applied: true, status }, "all")).toBe(true);
      expect(matchesApplicationFilter({ applied: true, status }, "interview")).toBe(false);
    }
  });
  it("treats legacy applied jobs without status as Applied", () => {
    expect(applicationStage(null)).toBe("applied");
  });
  it("rejects unknown stages and edits to unrelated job fields", () => {
    expect(trackingPatchSchema.safeParse({ status: "deleted" }).success).toBe(false);
    expect(trackingPatchSchema.safeParse({ applied: false }).success).toBe(false);
  });
  it("preserves follow-up notes without changing status", () => {
    expect(trackingPatchSchema.parse({ notes: "Follow up with recruiter on Monday" })).toEqual({ notes: "Follow up with recruiter on Monday" });
  });
});

describe("interview scheduling", () => {
  it("round trips local interview date and time through UTC", () => {
    const local = "2026-12-04T10:30";
    expect(interviewToLocal(interviewToUtc(local))).toBe(local);
  });
  it("allows removing an interview appointment", () => {
    expect(interviewToUtc("")).toBe(null);
    expect(trackingPatchSchema.parse({ interview_date: null })).toEqual({ interview_date: null });
  });
  it("rejects invalid interview dates", () => {
    expect(() => interviewToUtc("not-a-date")).toThrow();
    expect(trackingPatchSchema.safeParse({ interview_date: "tomorrow" }).success).toBe(false);
  });
  it("distinguishes upcoming interviews from passed appointments", () => {
    const now = new Date(2026, 11, 2, 9);
    expect(interviewSummary(new Date(2026, 11, 4, 10).toISOString(), now)?.upcoming).toBe(true);
    expect(interviewSummary(new Date(2026, 11, 1, 10).toISOString(), now)?.upcoming).toBe(false);
  });
});