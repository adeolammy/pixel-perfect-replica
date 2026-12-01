import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles, Loader2, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Job } from "@/lib/jobs";
import { generateInterviewPrep } from "@/lib/interview-prep.functions";

function renderLine(line: string, i: number) {
  if (line.startsWith("## ")) return <p key={i} className="pt-2 text-xs font-semibold uppercase tracking-[0.08em] text-foreground">{line.slice(3)}</p>;
  if (line.startsWith("# ")) return <p key={i} className="pt-2 font-semibold text-foreground">{line.slice(2)}</p>;
  const clean = line.replace(/\*\*(.+?)\*\*/g, "$1");
  if (/^\s*([-*]|\d+\.)\s/.test(clean)) return <p key={i} className="pl-3 -indent-3">• {clean.replace(/^\s*([-*]|\d+\.)\s/, "")}</p>;
  return clean.trim() ? <p key={i}>{clean}</p> : null;
}

export function InterviewCoach({ job }: { job: Job }) {
  const queryClient = useQueryClient();
  const generate = useServerFn(generateInterviewPrep);
  const mutation = useMutation({
    mutationFn: () => generate({ data: { id: job.id } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      toast.success("Interview prep ready");
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const prep = job.interview_prep;

  return (
    <div className="space-y-2 rounded-md border border-primary/30 bg-primary/5 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.08em] text-primary">
          <Sparkles className="size-3.5" /> AI interview coach
        </p>
        <div className="flex gap-2">
          {prep ? (
            <Button size="sm" variant="ghost" onClick={() => { navigator.clipboard.writeText(prep); toast.success("Copied"); }}>
              <Copy className="size-3.5" /> Copy
            </Button>
          ) : null}
          <Button size="sm" variant="secondary" disabled={mutation.isPending || !job.description} onClick={() => mutation.mutate()}>
            {mutation.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
            {mutation.isPending ? "Preparing…" : prep ? "Regenerate" : "Generate interview prep"}
          </Button>
        </div>
      </div>
      {mutation.isPending ? <p className="text-xs text-muted-foreground">Reading the job description and writing questions — this can take up to a minute.</p> : null}
      {prep ? (
        <div className="max-h-96 space-y-1 overflow-y-auto text-sm text-muted-foreground">
          {prep.split("\n").map(renderLine)}
          {job.interview_prep_at ? (
            <p className="pt-2 font-mono text-[10px] opacity-70">Generated {new Date(job.interview_prep_at).toLocaleString("en-GB")}</p>
          ) : null}
        </div>
      ) : !mutation.isPending ? (
        <p className="text-xs text-muted-foreground">
          {job.description ? "Get likely questions, STAR prompts, gap answers and questions to ask — tailored to this job." : "This job has no description to prepare from."}
        </p>
      ) : null}
    </div>
  );
}
