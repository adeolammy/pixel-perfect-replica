import { describe, expect, it } from "vitest";
import { meetsSalaryMin, parseSalaryMax, sortRecommended } from "./job-filters";

describe("salary parsing", () => {
  it("takes the top of a range", () => expect(parseSalaryMax("£28,000 - £32,500 per annum")).toBe(32500));
  it("reads k shorthand", () => expect(parseSalaryMax("£30k")).toBe(30000));
  it("ignores hourly rates", () => expect(parseSalaryMax("£14.50 per hour")).toBeNull());
  it("keeps jobs without salary", () => expect(meetsSalaryMin({ salary: null }, 40000)).toBe(true));
  it("drops jobs below minimum", () => expect(meetsSalaryMin({ salary: "£25,000" }, 30000)).toBe(false));
});

describe("recommended sort", () => {
  const jobs = [
    { id: "a", match_score: 60, closing_date: null, collected_at: "2026-12-01" },
    { id: "b", match_score: 90, closing_date: "2026-12-20", collected_at: "2026-11-20" },
    { id: "c", match_score: 70, closing_date: "2026-12-10", collected_at: "2026-12-03" },
  ];
  it("by score", () => expect(sortRecommended(jobs, "score").map((j) => j.id)).toEqual(["b", "c", "a"]));
  it("closing soon, undated last", () => expect(sortRecommended(jobs, "closing").map((j) => j.id)).toEqual(["c", "b", "a"]));
  it("newest", () => expect(sortRecommended(jobs, "newest").map((j) => j.id)).toEqual(["c", "a", "b"]));
});
