import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, ExternalLink, Check, FileText, Download, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ApplicationTracker, StageBadge, STAGE_CARD } from "@/components/ApplicationTracker";
import { applicationStage } from "@/lib/application-tracking";
import { InterviewCoach } from "@/components/InterviewCoach";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { deleteJob, downloadText, isManual, markApplied, requestApply, scoreTone, slugify, type Job, daysSince, ageLevel, formatAdded, STALE_AFTER_DAYS, daysUntilClosing, closingLevel, closingLabel } from "@/lib/jobs";


export function ScorePill({ score }: { score: number | null }) {
  const tone = scoreTone(score);
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded border px-1.5 py-0.5 font-mono text-xs tabular-nums",
        tone === "high" && "border-success/40 text-success",
        tone === "mid" && "border-warning/40 text-warning",
        tone === "low" && "border-border text-muted-foreground",
      )}
    >
      <ScoreDot score={score} />
      {score ?? 0}
    </span>
  );
}

export function ScoreDot({ score }: { score: number | null }) {
  const tone = scoreTone(score);
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-2 rounded-full",
        tone === "high" && "bg-success",
        tone === "mid" && "bg-warning",
        tone === "low" && "bg-muted-foreground/40",
      )}
    />
  );
}

function Chips({ items, tone }: { items: string[] | null; tone: "match" | "miss" }) {
  if (!items?.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <span
          key={item}
          className={cn(
            "rounded border px-1.5 py-0.5 text-[11px]",
            tone === "match"
              ? "border-success/30 text-success"
              : "border-border text-muted-foreground",
          )}
        >
          {item}
        </span>
      ))}
    </div>
  );
}

function DocBlock({
  label,
  text,
  filename,
}: {
  label: string;
  text: string;
  filename: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className={cn("rounded-md border transition-colors hover:border-primary/40", open ? "border-primary/40 bg-primary/5" : "border-border/60 bg-background/40")}>
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 text-sm font-medium"
        >
          <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
          {label}
        </button>
        <Button size="sm" variant="outline" onClick={() => downloadText(filename, text)}>
          <Download className="size-3.5" /> Download
        </Button>
      </div>
      {open && (
        <pre className="max-h-96 overflow-auto whitespace-pre-wrap border-t border-border/60 px-3 py-3 font-mono text-xs leading-relaxed">
          {text}
        </pre>
      )}
    </div>
  );
}

export function JobCard({ job, defaultOpen = false }: { job: Job; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const queryClient = useQueryClient();

  const apply = useMutation({
    mutationFn: () => markApplied(job.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      toast.success("Marked as applied");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const queueApply = useMutation({
    mutationFn: () => requestApply(job.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      toast.success("Queued — the local assistant will open this application shortly");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: () => deleteJob(job.id),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["jobs"] });
      const previous = queryClient.getQueryData<Job[]>(["jobs"]);
      queryClient.setQueryData<Job[]>(["jobs"], (old) => (old ?? []).filter((j) => j.id !== job.id));
      return { previous };
    },
    onError: (e: Error, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(["jobs"], ctx.previous);
      toast.error(e.message);
    },
    onSuccess: () => toast.success("Job deleted"),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["jobs"] }),
  });

  const hasDocs = Boolean(job.tailored_cv_markdown);
  const slug = slugify(`${job.title}-${job.company ?? ""}`) || "job";

  return (
    <article
      className={cn(
        "rounded-lg border border-l-4 border-border/60 bg-card transition-all duration-150 hover:-translate-y-px hover:bg-card-hover",
        job.applied ? STAGE_CARD[applicationStage(job.status)] : "border-l-primary/40 hover:border-primary/50 hover:shadow-[0_0_0_1px_var(--primary)]",
        open && "bg-card-hover shadow-lg",
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start gap-3 px-4 py-3 text-left"
      >
        <ChevronDown
          className={cn("mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")}
        />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold">
            {job.title}
            {job.company ? <span className="font-normal text-muted-foreground"> — {job.company}</span> : null}
          </h3>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {[job.source, job.location, job.salary].filter(Boolean).join(" · ") || "No details"}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <ClosingBadge closingDate={job.closing_date} />
            <AgeBadge collectedAt={job.collected_at} applied={!!job.applied} />
          </div>
        </div>
        {job.applied ? (
          <StageBadge status={job.status} />
        ) : null}
        {isManual(job) ? (
          <span className="shrink-0 rounded border px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
            Manually added
          </span>
        ) : (
          <ScorePill score={job.match_score} />
        )}
      </button>

      {open && (
        <div className="space-y-4 rounded-b-lg border-t border-border/60 bg-background/40 px-4 py-4">
          {job.matched_requirements?.length ? (
            <div className="space-y-1.5">
              <p className="text-[11px] uppercase tracking-[0.08em] text-muted-foreground">Matched requirements</p>
              <Chips items={job.matched_requirements} tone="match" />
            </div>
          ) : null}

          {job.missing_requirements?.length ? (
            <div className="space-y-1.5">
              <p className="text-[11px] uppercase tracking-[0.08em] text-muted-foreground">Missing requirements</p>
              <Chips items={job.missing_requirements} tone="miss" />
            </div>
          ) : null}

          {job.applied ? <ApplicationTracker job={job} /> : null}
          {job.applied ? <InterviewCoach job={job} /> : null}

          {job.description ? (
            <p className="line-clamp-6 whitespace-pre-wrap text-sm text-muted-foreground">{job.description}</p>
          ) : null}

          <Separator />

          {hasDocs ? (
            <div className="space-y-2">
              <p className="font-mono text-xs text-success">● Documents ready</p>
              <DocBlock
                label="Tailored CV"
                text={job.tailored_cv_markdown!}
                filename={`cv-${slug}.md`}
              />
              {job.cover_letter_text ? (
                <DocBlock
                  label="Cover letter"
                  text={job.cover_letter_text}
                  filename={`cover-letter-${slug}.txt`}
                />
              ) : null}
            </div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => toast.info("Run the local generator, then refresh.")}
            >
              <FileText className="size-3.5" /> Generate CV &amp; Cover Letter
            </Button>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            {job.url ? (
              <Button asChild size="sm" variant="secondary">
                <a href={job.url} target="_blank" rel="noreferrer">
                  <ExternalLink className="size-3.5" /> View Original Job
                </a>
              </Button>
            ) : null}
            <Button
              size="sm"
              disabled={Boolean(job.applied) || apply.isPending}
              onClick={() => apply.mutate()}
            >
              <Check className="size-3.5" />
              {job.applied ? "Applied" : "Mark as Applied"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={Boolean(job.applied) || Boolean(job.apply_requested) || queueApply.isPending}
              onClick={() => queueApply.mutate()}
            >
              <Send className="size-3.5" />
              {job.apply_requested ? "Queued" : "Apply Now"}
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={remove.isPending}
                  className="ml-auto text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" /> Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this job?</AlertDialogTitle>
                  <AlertDialogDescription>This can't be undone.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => remove.mutate()}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      )}
    </article>
  );
}


export function AgeBadge({ collectedAt, applied }: { collectedAt: string | null; applied: boolean }) {
  const days = daysSince(collectedAt);
  if (days === null) return null;
  const level = ageLevel(days);
  const left = Math.max(0, STALE_AFTER_DAYS - days);
  const tone =
    level === "expiring"
      ? "border-destructive/40 text-destructive"
      : level === "aging"
        ? "border-warning/40 text-warning"
        : "border-border text-muted-foreground";
  return (
    <span className={cn("inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[11px]", tone)}>
      Added {formatAdded(collectedAt)}
      {!applied && level === "expiring" ? ` · removed in ${left}d` : null}
    </span>
  );
}

export function ClosingBadge({ closingDate }: { closingDate: string | null }) {
  const days = daysUntilClosing(closingDate);
  if (days === null || !closingDate) return null;
  const level = closingLevel(days);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[11px]",
        level === "urgent" && "border-destructive/50 bg-destructive/10 text-destructive",
        level === "soon" && "border-warning/50 text-warning",
        level === "later" && "border-border text-foreground/80",
        level === "passed" && "border-border text-muted-foreground line-through",
      )}
    >
      {closingLabel(closingDate, days)}
    </span>
  );
}
