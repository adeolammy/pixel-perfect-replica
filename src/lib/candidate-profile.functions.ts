import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { emptyProfile, profileSchema } from "./candidate-profile";

export const getCandidateProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: owner, error: ownerError } = await context.supabase.from("dashboard_owners").select("user_id").eq("user_id", context.userId).maybeSingle();
    if (ownerError || !owner) throw new Error("Only the dashboard owner can manage this profile.");
    const { data, error } = await context.supabase.from("candidate_profiles").select("*").eq("user_id", context.userId).maybeSingle();
    if (error) throw new Error("Couldn't load your profile. Please try again.");
    return { profile: data ? profileSchema.parse(data) : emptyProfile(), updatedAt: data?.updated_at ?? null };
  });

export const saveCandidateProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => profileSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: saved, error } = await context.supabase.from("candidate_profiles")
      .upsert({ ...data, user_id: context.userId }, { onConflict: "user_id" }).select("*").single();
    if (error || !saved) throw new Error("Couldn't save your profile. Check your connection and owner access.");
    return { profile: profileSchema.parse(saved), updatedAt: saved.updated_at };
  });

export const candidateProfileQuery = queryOptions({ queryKey: ["candidate-profile"], queryFn: () => getCandidateProfile() });