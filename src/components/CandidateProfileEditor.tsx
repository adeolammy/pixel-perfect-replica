import { useEffect, useId, useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { BriefcaseBusiness, GraduationCap, Award, Plus, X, Save, RotateCcw, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { addUniqueTag, profileSchema, WORK_STYLES, type CandidateProfile } from "@/lib/candidate-profile";
import { candidateProfileQuery, saveCandidateProfile } from "@/lib/candidate-profile.functions";
import { mergeCvIntoProfile } from "@/lib/cv-import";
import { CvImport } from "@/components/CvImport";

function Field({ label, value, onChange, type = "text", placeholder }: { label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string }) {
  const id = useId();
  return <div className="min-w-0 space-y-1.5"><Label htmlFor={id} className="text-xs text-muted-foreground">{label}</Label><Input id={id} type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder ?? ""} /></div>;
}

function TagEditor({ label, tags, onChange, placeholder }: { label: string; tags: string[]; onChange: (tags: string[]) => void; placeholder: string }) {
  const [value, setValue] = useState("");
  const id = useId();
  const add = () => { onChange(addUniqueTag(tags, value)); setValue(""); };
  return <div className="space-y-3"><Label htmlFor={id}>{label}</Label><div className="flex gap-2"><Input id={id} value={value} maxLength={200} placeholder={placeholder} onChange={e => setValue(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); add(); } }} /><Button type="button" variant="outline" size="icon" title={`Add ${label.toLowerCase()}`} aria-label={`Add ${label.toLowerCase()}`} onClick={add} disabled={!value.trim()}><Plus /></Button></div><div className="flex flex-wrap gap-2">{tags.map(tag => <span key={tag} className="inline-flex max-w-full items-center gap-1 rounded-md border bg-surface pl-2.5 text-sm"><span className="min-w-0 break-words">{tag}</span><Button type="button" variant="ghost" size="icon" className="size-7 shrink-0" title={`Remove ${tag}`} aria-label={`Remove ${tag}`} onClick={() => onChange(tags.filter(t => t !== tag))}><X className="size-3" /></Button></span>)}</div></div>;
}

function HistorySection({ title, icon, onAdd, children }: { title: string; icon: ReactNode; onAdd: () => void; children: ReactNode }) {
  return <section className="space-y-4 border-t pt-6"><div className="flex items-center justify-between"><h2 className="flex items-center gap-2 font-medium">{icon}{title}</h2><Button type="button" variant="outline" size="sm" onClick={onAdd}><Plus />Add {title === "Work experience" ? "experience" : title === "Education" ? "education" : "certification"}</Button></div>{children}</section>;
}

function Remove({ label, onClick }: { label: string; onClick: () => void }) {
  return <Button type="button" variant="ghost" size="icon" className="text-destructive" title={label} aria-label={label} onClick={onClick}><X /></Button>;
}

export function CandidateProfileEditor({ initial, updatedAt }: { initial: CandidateProfile; updatedAt: string | null }) {
  const [draft, setDraft] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [savedAt, setSavedAt] = useState(updatedAt);
  const [busy, setBusy] = useState(false);
  const [skillName, setSkillName] = useState("");
  const [level, setLevel] = useState<CandidateProfile["skills"][number]["level"]>("Intermediate");
  const saveFn = useServerFn(saveCandidateProfile);
  const queryClient = useQueryClient();
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const set = <K extends keyof CandidateProfile>(key: K, value: CandidateProfile[K]) => setDraft(d => ({ ...d, [key]: value }));
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  async function save() {
    const parsed = profileSchema.safeParse(draft);
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Check your profile fields."); return; }
    setBusy(true);
    try {
      const result = await saveFn({ data: parsed.data });
      setDraft(result.profile); setSaved(result.profile); setSavedAt(result.updatedAt);
      queryClient.setQueryData(candidateProfileQuery.queryKey, result);
      toast.success("Profile & targeting saved.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Couldn't save your profile."); }
    finally { setBusy(false); }
  }
  return <form onSubmit={e => { e.preventDefault(); void save(); }} className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4"><p role="status" className="font-mono text-xs text-muted-foreground">{dirty ? "Unsaved changes" : savedAt ? "All changes saved" : "No profile saved yet"}</p><div className="flex gap-2"><Button type="button" variant="ghost" size="icon" disabled={!dirty || busy} aria-label="Discard changes" title="Discard changes" onClick={() => { if (window.confirm("Discard unsaved profile changes?")) setDraft(saved); }}><RotateCcw /></Button><Button type="submit" size="sm" disabled={!dirty || busy}>{busy ? <Loader2 className="animate-spin" /> : <Save />}Save changes</Button></div></div>
    <fieldset disabled={busy} className="min-w-0">
    <Tabs defaultValue="background" className="gap-6">
      <TabsList><TabsTrigger value="background">Your background</TabsTrigger><TabsTrigger value="targeting">Job targeting</TabsTrigger></TabsList>
      <TabsContent value="background" className="space-y-6">
        <CvImport onImport={cv => setDraft(d => mergeCvIntoProfile(d, cv))} />
        <section className="space-y-4"><h2 className="font-medium">Skills</h2><div className="grid gap-2 sm:grid-cols-[1fr_170px_auto]"><Field label="Skill" value={skillName} onChange={setSkillName} placeholder="e.g. SQL" /><div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Proficiency</Label><Select value={level} onValueChange={v => { const parsed = profileSchema.innerType().shape.skills.element.shape.level.safeParse(v); if (parsed.success) setLevel(parsed.data); }}><SelectTrigger aria-label="Skill proficiency" className="w-full"><SelectValue /></SelectTrigger><SelectContent>{["Beginner", "Intermediate", "Advanced", "Expert"].map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent></Select></div><Button type="button" variant="outline" className="self-end" disabled={!skillName.trim()} onClick={() => { const name = skillName.trim(); if (!draft.skills.some(s => s.name.toLowerCase() === name.toLowerCase())) set("skills", [...draft.skills, { name, level }]); setSkillName(""); }}><Plus />Add skill</Button></div><div className="space-y-2">{draft.skills.map((s, i) => <div key={i} className="flex flex-wrap items-center gap-3 rounded-md border px-3 py-2"><span className="min-w-0 flex-1 break-words text-sm">{s.name}</span><Select value={s.level} onValueChange={v => { const parsed = profileSchema.innerType().shape.skills.element.shape.level.safeParse(v); if (parsed.success) set("skills", draft.skills.map((item, n) => n === i ? { ...item, level: parsed.data } : item)); }}><SelectTrigger aria-label={`Proficiency for ${s.name}`} className="w-36"><SelectValue /></SelectTrigger><SelectContent>{["Beginner", "Intermediate", "Advanced", "Expert"].map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent></Select><Remove label={`Remove ${s.name}`} onClick={() => set("skills", draft.skills.filter((_, n) => n !== i))} /></div>)}</div></section>
        <HistorySection title="Work experience" icon={<BriefcaseBusiness className="size-4 text-info" />} onAdd={() => set("experience", [...draft.experience, { role: "", company: "", start: "", end: "", achievements: "" }])}>
          {draft.experience.map((item, i) => { const patch = (p: Partial<typeof item>) => set("experience", draft.experience.map((v, n) => n === i ? { ...v, ...p } : v)); return <div key={i} className="rounded-md border bg-surface p-4"><div className="mb-3 flex items-center justify-between"><span className="text-xs text-muted-foreground">Experience {i + 1}</span><Remove label={`Remove experience ${i + 1}`} onClick={() => set("experience", draft.experience.filter((_, n) => n !== i))} /></div><div className="grid gap-4 sm:grid-cols-2"><Field label="Job title *" value={item.role} onChange={role => patch({ role })} /><Field label="Company *" value={item.company} onChange={company => patch({ company })} /><Field label="Start month" type="month" value={item.start} onChange={start => patch({ start })} /><Field label="End month (blank if current)" type="month" value={item.end} onChange={end => patch({ end })} /></div><div className="mt-4 space-y-1.5"><Label htmlFor={`achievements-${i}`} className="text-xs text-muted-foreground">Responsibilities & achievements</Label><Textarea id={`achievements-${i}`} value={item.achievements} onChange={e => patch({ achievements: e.target.value })} rows={4} maxLength={5000} /></div></div>; })}
        </HistorySection>
        <HistorySection title="Education" icon={<GraduationCap className="size-4 text-success" />} onAdd={() => set("education", [...draft.education, { qualification: "", school: "", field: "", year: "" }])}>
          {draft.education.map((item, i) => { const patch = (p: Partial<typeof item>) => set("education", draft.education.map((v, n) => n === i ? { ...v, ...p } : v)); return <div key={i} className="rounded-md border bg-surface p-4"><div className="mb-3 flex items-center justify-between"><span className="text-xs text-muted-foreground">Education {i + 1}</span><Remove label={`Remove education ${i + 1}`} onClick={() => set("education", draft.education.filter((_, n) => n !== i))} /></div><div className="grid gap-4 sm:grid-cols-2"><Field label="Qualification *" value={item.qualification} onChange={qualification => patch({ qualification })} /><Field label="School / university *" value={item.school} onChange={school => patch({ school })} /><Field label="Field of study" value={item.field} onChange={field => patch({ field })} /><Field label="Completion year" value={item.year} onChange={year => patch({ year })} placeholder="e.g. 2024" /></div></div>; })}
        </HistorySection>
        <HistorySection title="Certifications" icon={<Award className="size-4 text-warning" />} onAdd={() => set("certifications", [...draft.certifications, { name: "", issuer: "", start: "", end: "" }])}>
          {draft.certifications.map((item, i) => { const patch = (p: Partial<typeof item>) => set("certifications", draft.certifications.map((v, n) => n === i ? { ...v, ...p } : v)); return <div key={i} className="rounded-md border bg-surface p-4"><div className="mb-3 flex items-center justify-between"><span className="text-xs text-muted-foreground">Certification {i + 1}</span><Remove label={`Remove certification ${i + 1}`} onClick={() => set("certifications", draft.certifications.filter((_, n) => n !== i))} /></div><div className="grid gap-4 sm:grid-cols-2"><Field label="Certification *" value={item.name} onChange={name => patch({ name })} /><Field label="Issuing organisation" value={item.issuer} onChange={issuer => patch({ issuer })} /><Field label="Issue month" type="month" value={item.start} onChange={start => patch({ start })} /><Field label="Expiry month (optional)" type="month" value={item.end} onChange={end => patch({ end })} /></div></div>; })}
        </HistorySection>
      </TabsContent>
      <TabsContent value="targeting" className="space-y-8">
        <TagEditor label="Target roles & professions" tags={draft.target_roles} onChange={v => set("target_roles", v)} placeholder="e.g. Data Analyst" />
        <TagEditor label="Preferred locations" tags={draft.locations} onChange={v => set("locations", v)} placeholder="e.g. Glasgow" />
        <section className="space-y-3 border-t pt-6"><h2 className="font-medium">Work style</h2><div className="flex flex-wrap gap-6">{WORK_STYLES.map(style => <Label key={style} className="flex items-center gap-2"><Checkbox checked={draft.work_styles.includes(style)} onCheckedChange={checked => set("work_styles", checked === true ? [...draft.work_styles, style] : draft.work_styles.filter(s => s !== style))} />{style === "on-site" ? "On-site" : style === "hybrid" ? "Hybrid" : "Remote"}</Label>)}</div></section>
        <section className="space-y-4 border-t pt-6"><h2 className="font-medium">Annual salary · GBP</h2><div className="grid gap-4 sm:grid-cols-2"><Field label="Minimum (£)" type="number" value={draft.salary_min?.toString() ?? ""} onChange={v => set("salary_min", v === "" ? null : Number(v))} /><Field label="Maximum (£)" type="number" value={draft.salary_max?.toString() ?? ""} onChange={v => set("salary_max", v === "" ? null : Number(v))} /></div></section>
      </TabsContent>
    </Tabs>
    </fieldset>
  </form>;
}