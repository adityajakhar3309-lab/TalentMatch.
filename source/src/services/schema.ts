import { z } from "zod";
const text = z
  .string()
  .trim()
  .min(1, "This field is required.")
  .max(120, "Use 120 characters or fewer.");
export const skillsSchema = z
  .array(text)
  .min(1, "Add at least one skill.")
  .max(30, "Use no more than 30 skills.");
export const profileSchema = z.object({
  candidateId: text,
  name: text,
  skills: skillsSchema,
  yearsExperience: z
    .number()
    .min(0, "Experience cannot be negative.")
    .max(60, "Experience must be 60 years or fewer."),
  location: text,
  remoteOk: z.boolean(),
  updatedAt: z.string(),
});
export const jobSchema = z.object({
  jobId: text,
  title: text,
  company: text,
  sources: z.array(text).min(1),
  location: text,
  remote: z.boolean(),
  jobType: z.enum(["Full-time", "Contract", "Internship"]),
  requiredSkills: skillsSchema,
  niceSkills: z.array(text).max(30),
  minYears: z.number().min(0).max(60),
  postedAt: z.string(),
  description: z
    .string()
    .trim()
    .min(20, "Describe the role in at least 20 characters.")
    .max(4000),
  salary: text,
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});
export const statusSchema = z.enum(["Applied", "Shortlisted", "Rejected"]);
export const applicationSchema = z.object({
  applicationId: text,
  jobId: text,
  candidateId: text,
  score: z.number().min(0).max(100),
  status: statusSchema,
  appliedAt: z.string(),
});
export const prefsSchema = z.object({
  role: z.enum(["applicant", "recruiter"]),
  theme: z.enum(["light", "dark"]),
  lastSearch: z.string().max(200),
  sortOrder: z.enum(["match", "newest"]),
  saved: z.array(z.string()),
  onboarded: z.boolean(),
});
export type Profile = z.infer<typeof profileSchema>;
export type Job = z.infer<typeof jobSchema>;
export type Application = z.infer<typeof applicationSchema>;
export type Preferences = z.infer<typeof prefsSchema>;
export type Status = z.infer<typeof statusSchema>;
export type Page =
  | "home"
  | "search"
  | "saved"
  | "profile"
  | "applications"
  | "recruiter"
  | "help";
export const parseSkills = (value: string) =>
  Array.from(
    new Map(
      value
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => [s.toLowerCase(), s]),
    ).values(),
  );
