import type { Job } from "./jobs";

export type RecommendedSort = "score" | "closing" | "newest";

/** Largest pound figure in a salary string ("£28,000 - £32,500" → 32500, "£30k" → 30000). Hourly/daily rates return null. */
export function parseSalaryMax(salary: string | null): number | null {
  if (!salary) return null;
  if (/per\s*(hour|day)|\/\s*(hr|hour|day)|hourly|daily/i.test(salary)) return null;
  const nums = [...salary.replace(/,/g, "").matchAll(/(\d+(?:\.\d+)?)\s*(k)?/gi)]
    .map((m) => Number(m[1]) * (m[2] ? 1000 : 1))
    .filter((n) => n >= 1000);
  return nums.length ? Math.max(...nums) : null;
}

/** Keeps jobs whose top advertised salary reaches the minimum. Jobs without a readable salary stay visible. */
export function meetsSalaryMin(job: Pick<Job, "salary">, min: number | null): boolean {
  if (!min) return true;
  const max = parseSalaryMax(job.salary);
  return max === null || max >= min;
}

export function sortRecommended<T extends Pick<Job, "match_score" | "closing_date" | "collected_at">>(jobs: T[], sort: RecommendedSort): T[] {
  return [...jobs].sort((a, b) => {
    if (sort === "closing") {
      if (!a.closing_date !== !b.closing_date) return a.closing_date ? -1 : 1;
      return (a.closing_date ?? "").localeCompare(b.closing_date ?? "");
    }
    if (sort === "newest") return (b.collected_at ?? "").localeCompare(a.collected_at ?? "");
    return (b.match_score ?? -1) - (a.match_score ?? -1);
  });
}
