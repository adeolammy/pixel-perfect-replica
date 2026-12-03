import { z } from "zod";
import type { CandidateProfile } from "./candidate-profile";

const s = z.string().trim();
const month = s.transform(v => (/^\d{4}-(0[1-9]|1[0-2])$/.test(v) ? v : ""));
export const cvBackgroundSchema = z.object({
  skills: z.array(z.object({ name: s.max(200), level: z.enum(["Beginner", "Intermediate", "Advanced", "Expert"]) })).max(100),
  experience: z.array(z.object({ role: s.max(200), company: s.max(200), start: month, end: month, achievements: s.max(5000) })).max(50),
  education: z.array(z.object({ qualification: s.max(200), school: s.max(200), field: s.max(200), year: s.transform(v => (/^\d{4}$/.test(v) ? v : "")) })).max(50),
  certifications: z.array(z.object({ name: s.max(200), issuer: s.max(200), start: month, end: month })).max(50),
});
export type CvBackground = z.infer<typeof cvBackgroundSchema>;

const key = (...parts: string[]) => parts.map(p => p.trim().toLowerCase()).join("|");
function mergeList<T>(current: T[], incoming: T[], id: (v: T) => string, valid: (v: T) => boolean) {
  const seen = new Set(current.map(id));
  return [...current, ...incoming.filter(v => valid(v) && !seen.has(id(v)) && (seen.add(id(v)), true))];
}

/** Adds CV background to the profile draft without touching job targeting or replacing existing entries. */
export function mergeCvIntoProfile(profile: CandidateProfile, cv: CvBackground): CandidateProfile {
  return {
    ...profile,
    skills: mergeList(profile.skills, cv.skills, v => key(v.name), v => !!v.name),
    experience: mergeList(profile.experience, cv.experience.map(e => ({ ...e, end: e.start && e.end && e.end < e.start ? "" : e.end })), v => key(v.role, v.company, v.start), v => !!v.role && !!v.company),
    education: mergeList(profile.education, cv.education, v => key(v.qualification, v.school), v => !!v.qualification && !!v.school),
    certifications: mergeList(profile.certifications, cv.certifications.map(c => ({ ...c, end: c.start && c.end && c.end < c.start ? "" : c.end })), v => key(v.name), v => !!v.name),
  };
}
