import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CandidateProfileEditor } from "@/components/CandidateProfileEditor";
import { candidateProfileQuery } from "@/lib/candidate-profile.functions";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [
    { title: "Profile & Targeting — ApplyFlow" },
    { name: "description", content: "Manage your skills, experience, education, certifications and preferred roles, locations and salary range." },
    { property: "og:title", content: "Profile & Targeting — ApplyFlow" },
    { property: "og:description", content: "Your private candidate background and job-search preferences." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(candidateProfileQuery),
  pendingComponent: () => <p className="p-6 text-sm text-muted-foreground">Loading profile…</p>,
  component: ProfilePage,
});

function ProfilePage() {
  const { data } = useSuspenseQuery(candidateProfileQuery);
  return <div className="min-h-screen bg-profile"><header className="border-b border-primary/20 bg-primary/5"><div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-4"><span className="flex items-center gap-2 text-sm font-medium"><UserRound className="size-4 text-primary" />Profile & Targeting</span><Button asChild variant="ghost" size="sm"><Link to="/"><ArrowLeft />Dashboard</Link></Button></div></header><main className="mx-auto max-w-4xl px-4 py-8"><div className="mb-6"><p className="mb-2 font-mono text-xs uppercase text-muted-foreground">ApplyFlow · Career workspace</p><h1 className="text-2xl font-semibold">Profile & Targeting</h1></div><CandidateProfileEditor initial={data.profile} updatedAt={data.updatedAt} /></main></div>;
}