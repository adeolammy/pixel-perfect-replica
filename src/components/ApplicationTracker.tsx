import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CalendarClock, StickyNote } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { Job } from "@/lib/jobs";
import {
  APPLICATION_STAGES, STAGE_LABELS, applicationStage, interviewSummary, interviewToLocal, interviewToUtc,
  type ApplicationStage, type TrackingPatch,
} from "@/lib/application-tracking";
import { updateApplicationTracking } from "@/lib/application-tracking.functions";

export const STAGE_TONE: Record<ApplicationStage, string> = {
  applied: "border-stage-applied/50 text-stage-applied",
  screening: "border-stage-screening/50 text-stage-screening",
  interview: "border-stage-interview/50 text-stage-interview",
  offer: "border-stage-offer/50 text-stage-offer",
  rejected: "border-stage-rejected/50 text-stage-rejected",
  archived: "border-stage-archived/60 text-stage-archived",
};

/** Left accent stripe and hover/open glow for a job card at each stage. */
export const STAGE_CARD: Record<ApplicationStage, string> = {
  applied: "border-l-stage-applied hover:shadow-[0_0_0_1px_var(--stage-applied)]",
  screening: "border-l-stage-screening hover:shadow-[0_0_0_1px_var(--stage-screening)]",
  interview: "border-l-stage-interview hover:shadow-[0_0_0_1px_var(--stage-interview)]",
  offer: "border-l-stage-offer hover:shadow-[0_0_0_1px_var(--stage-offer)]",
  rejected: "border-l-stage-rejected hover:shadow-[0_0_0_1px_var(--stage-rejected)]",
  archived: "border-l-stage-archived hover:shadow-[0_0_0_1px_var(--stage-archived)]",
};

export function StageBadge({ status }: { status: string | null | undefined }) {
  const stage = applicationStage(status);
  return (
    <span className={cn("shrink-0 rounded border px-1.5 py-0.5 font-mono text-xs", STAGE_TONE[stage])}>
      {STAGE_LABELS[stage]}
    </span>
  );
}

export function ApplicationTracker({ job }: { job: Job }) {
  const queryClient = useQueryClient();
  const save = useServerFn(updateApplicationTracking);
  const stage = applicationStage(job.status);
  const [interview, setInterview] = useState(interviewToLocal(job.interview_date));
  const [notes, setNotes] = useState(job.notes ?? "");
  useEffect(() => setInterview(interviewToLocal(job.interview_date)), [job.interview_date]);
  useEffect(() => setNotes(job.notes ?? ""), [job.notes]);

  const mutation = useMutation({
    mutationFn: (patch: TrackingPatch) => save({ data: { id: job.id, patch } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      toast.success("Application updated");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function saveInterview() {
    try {
      mutation.mutate({ interview_date: interviewToUtc(interview) });
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  const summary = interviewSummary(job.interview_date);
  const notesDirty = notes !== (job.notes ?? "");
  const interviewDirty = interview !== interviewToLocal(job.interview_date);

  return (
    <div className="space-y-3 rounded-md border border-border/60 bg-muted/20 p-3">
      <p className="text-[11px] uppercase tracking-[0.08em] text-muted-foreground">Application stage</p>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Application stage">
        {APPLICATION_STAGES.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={s === stage}
            disabled={mutation.isPending}
            onClick={() => s !== stage && mutation.mutate({ status: s })}
            className={cn(
              "rounded border px-2 py-1 font-mono text-xs transition-colors",
              s === stage ? cn(STAGE_TONE[s], "bg-background") : "border-border/60 text-muted-foreground hover:text-foreground",
            )}
          >
            {STAGE_LABELS[s]}
          </button>
        ))}
      </div>

      <div className="space-y-1.5">
        <label htmlFor={`interview-${job.id}`} className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarClock className="size-3.5" /> Interview date &amp; time
        </label>
        <div className="flex flex-wrap gap-2">
          <Input id={`interview-${job.id}`} type="datetime-local" value={interview}
            onChange={(e) => setInterview(e.target.value)} className="h-8 w-auto [color-scheme:dark]" />
          <Button size="sm" variant="secondary" disabled={!interviewDirty || mutation.isPending} onClick={saveInterview}>Save</Button>
          {job.interview_date ? (
            <Button size="sm" variant="ghost" disabled={mutation.isPending}
              onClick={() => mutation.mutate({ interview_date: null })}>Clear</Button>
          ) : null}
        </div>
        {summary ? (
          <p className={cn("font-mono text-xs", summary.upcoming ? "text-primary" : "text-muted-foreground")}>{summary.label}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label htmlFor={`notes-${job.id}`} className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <StickyNote className="size-3.5" /> Follow-up notes
        </label>
        <Textarea id={`notes-${job.id}`} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)}
          placeholder="Recruiter name, follow-up date, feedback…" className="text-sm" />
        <Button size="sm" variant="secondary" disabled={!notesDirty || mutation.isPending}
          onClick={() => mutation.mutate({ notes: notes.trim() ? notes : null })}>Save notes</Button>
      </div>
    </div>
  );
}
