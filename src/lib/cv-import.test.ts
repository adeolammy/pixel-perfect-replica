import { describe, expect, it } from "vitest";
import { emptyProfile } from "./candidate-profile";
import { mergeCvIntoProfile } from "./cv-import";

const cv = {
  skills: [{ name: "SQL", level: "Advanced" as const }, { name: "Excel", level: "Intermediate" as const }],
  experience: [{ role: "Analyst", company: "GCC", start: "2021-03", end: "", achievements: "Built reports" }],
  education: [{ qualification: "BSc", school: "Strathclyde", field: "Maths", year: "2019" }],
  certifications: [{ name: "PL-300", issuer: "Microsoft", start: "2023-01", end: "" }],
};

describe("CV import", () => {
  it("never changes job targeting", () => {
    const p = { ...emptyProfile(), target_roles: ["Data Analyst"], locations: ["Glasgow"], work_styles: ["hybrid" as const], salary_min: 30000, salary_max: 40000 };
    const m = mergeCvIntoProfile(p, cv);
    expect([m.target_roles, m.locations, m.work_styles, m.salary_min, m.salary_max]).toEqual([["Data Analyst"], ["Glasgow"], ["hybrid"], 30000, 40000]);
  });
  it("fills background and keeps existing entries without duplicates", () => {
    const p = { ...emptyProfile(), skills: [{ name: "sql", level: "Expert" as const }] };
    const m = mergeCvIntoProfile(p, cv);
    expect(m.skills).toEqual([{ name: "sql", level: "Expert" }, { name: "Excel", level: "Intermediate" }]);
    expect(m.experience).toHaveLength(1);
    expect(m.education).toHaveLength(1);
    expect(m.certifications).toHaveLength(1);
  });
});
