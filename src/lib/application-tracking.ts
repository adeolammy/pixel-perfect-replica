import { z } from "zod";

export const APPLICATION_STAGES = ["applied", "screening", "interview", "offer", "rejected", "archived"] as const;
export type ApplicationStage = (typeof APPLICATION_STAGES)[number];
export const STAGE_LABELS: Record<ApplicationStage, string> = {
  applied: "Applied", screening: "Screening", interview: "Interview", offer: "Offer", rejected: "Rejected", archived: "Archived",
};
export const PIPELINE_STAGES = ["applied", "screening", "interview", "offer"] as const;
export type ApplicationFilter = "all" | "closed" | (typeof PIPELINE_STAGES)[number];

export const trackingPatchSchema = z.object({
  status: z.enum(APPLICATION_STAGES).optional(),
  interview_date: z.string().datetime({ offset: true }).nullable().optional(),
  notes: z.string().nullable().optional(),
}).strict().refine((patch) => Object.keys(patch).length > 0, "No changes to save");
export const trackingInputSchema = z.object({ id: z.string().uuid(), patch: trackingPatchSchema });
export type TrackingPatch = z.infer<typeof trackingPatchSchema>;

export function applicationStage(status: string | null | undefined): ApplicationStage {
  return APPLICATION_STAGES.find((stage) => stage === status) ?? "applied";
}

export function matchesApplicationFilter(job: { applied: boolean | null; status?: string | null }, filter: ApplicationFilter) {
  if (!job.applied) return false;
  const stage = applicationStage(job.status);
  if (filter === "all") return true;
  if (filter === "closed") return stage === "rejected" || stage === "archived";
  return stage === filter;
}

/** datetime-local is a local wall-clock time; persistence is a UTC instant. */
export function interviewToUtc(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error("Enter a valid interview date and time.");
  return date.toISOString();
}

export function interviewToLocal(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function interviewSummary(value: string | null, now = new Date()): { label: string; upcoming: boolean } | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const time = date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const full = date.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  if (date < now) return { label: `Interview passed · ${full}`, upcoming: false };
  const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((start(date) - start(now)) / 86_400_000);
  const relative = days === 0 ? "Interview today" : days === 1 ? "Interview tomorrow" : `Interview in ${days} days`;
  return { label: `${relative} · ${time}`, upcoming: true };
}