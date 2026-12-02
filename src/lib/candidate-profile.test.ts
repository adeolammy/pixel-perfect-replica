import { describe, expect, it } from "vitest";
import { addUniqueTag, emptyProfile, profileCoachContext, profileSchema } from "./candidate-profile";

describe("candidate profile rules", () => {
  it("allows an unspecified salary range", () => expect(profileSchema.parse(emptyProfile()).salary_min).toBeNull());
  it("accepts £35,000–£50,000", () => expect(profileSchema.parse({ ...emptyProfile(), salary_min: 35000, salary_max: 50000 }).salary_max).toBe(50000));
  it("rejects maximum below minimum", () => expect(profileSchema.safeParse({ ...emptyProfile(), salary_min: 50000, salary_max: 35000 }).success).toBe(false));
  it("rejects negative salary", () => expect(profileSchema.safeParse({ ...emptyProfile(), salary_min: -1 }).success).toBe(false));
  it("does not accept caller-supplied ownership", () => expect(profileSchema.parse({ ...emptyProfile(), user_id: "00000000-0000-0000-0000-000000000002" })).not.toHaveProperty("user_id"));
  it("allows remote and hybrid work", () => expect(profileSchema.parse({ ...emptyProfile(), work_styles: ["remote", "hybrid"] }).work_styles).toEqual(["remote", "hybrid"]));
  it("rejects unknown work styles", () => expect(profileSchema.safeParse({ ...emptyProfile(), work_styles: ["anywhere"] }).success).toBe(false));
  it("retains multiple professions and locations", () => {
    const p = profileSchema.parse({ ...emptyProfile(), target_roles: ["Data Analyst", "Housing Officer"], locations: ["Glasgow", "Edinburgh"] });
    expect(p.target_roles).toEqual(["Data Analyst", "Housing Officer"]);
    expect(p.locations).toEqual(["Glasgow", "Edinburgh"]);
  });
  it("does not duplicate tags", () => expect(addUniqueTag(["SQL"], " sql ")).toEqual(["SQL"]));
  it("rejects certification expiry before issue", () => expect(profileSchema.safeParse({ ...emptyProfile(), certifications: [{ name: "AWS", issuer: "Amazon", start: "2026-12", end: "2026-01" }] }).success).toBe(false));
  it("includes actual background in interview context", () => expect(profileCoachContext({ ...emptyProfile(), skills: [{ name: "SQL", level: "Advanced" }] })).toContain('"name":"SQL"'));
});