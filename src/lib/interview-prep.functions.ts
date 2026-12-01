import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const generateInterviewPrep = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: job, error } = await context.supabase.from("jobs")
      .select("id,title,company,location,description,matched_requirements,missing_requirements")
      .eq("id", data.id).single();
    if (error || !job) throw new Error("Couldn't find this job.");
    if (!job.description?.trim()) throw new Error("This job has no description to prepare from.");

    const { streamResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    let text = "";
    try {
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        instructions:
          "You are an expert UK interview coach. Write concise, practical interview preparation in Markdown using these sections: " +
          "## Likely questions (8-10, mixing role-specific, competency and motivation questions), " +
          "## STAR examples to prepare (4-5 prompts tied to the job's requirements), " +
          "## Gaps to address (how to talk about missing requirements honestly), " +
          "## Questions to ask the interviewer (4-5), ## Quick tips (3-5 bullets). Do not invent facts about the candidate.",
        input: [
          `Job title: ${job.title ?? ""}`,
          `Company: ${job.company ?? ""}`,
          `Location: ${job.location ?? ""}`,
          `Matched requirements: ${(job.matched_requirements ?? []).join("; ") || "—"}`,
          `Missing requirements: ${(job.missing_requirements ?? []).join("; ") || "—"}`,
          `Job description:\n${job.description.slice(0, 12000)}`,
        ].join("\n"),
      });
      for await (const event of stream) {
        if (event.type === "response.output_text.delta") text += event.delta;
      }
    } catch (e) {
      console.error("interview prep failed", e);
      if (e instanceof GatewayError && e.code === "payment_required") throw new Error("AI credits have run out. Top up and try again.");
      if (e instanceof GatewayError && e.code === "rate_limited") throw new Error("Too many requests right now — try again in a minute.");
      throw new Error("Couldn't generate interview prep. Try again shortly.");
    }
    if (!text.trim()) throw new Error("The AI returned no preparation. Try again.");

    const { error: saveError } = await context.supabase.from("jobs")
      .update({ interview_prep: text, interview_prep_at: new Date().toISOString() }).eq("id", job.id);
    if (saveError) throw new Error("Prep was generated but couldn't be saved.");
    return { text };
  });
