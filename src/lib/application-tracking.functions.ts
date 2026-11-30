import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { trackingInputSchema } from "./application-tracking";

export const updateApplicationTracking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => trackingInputSchema.parse(input))
  .handler(async ({ data, context }) => {
    const patch = {
      ...(data.patch.status !== undefined ? { status: data.patch.status } : {}),
      ...(data.patch.interview_date !== undefined ? { interview_date: data.patch.interview_date } : {}),
      ...(data.patch.notes !== undefined ? { notes: data.patch.notes } : {}),
    };
    const { data: job, error } = await context.supabase.from("jobs")
      .update(patch).eq("id", data.id).eq("applied", true).select("*").single();
    if (error || !job) throw new Error("Couldn't save this application. Check your connection and try again.");
    return job;
  });