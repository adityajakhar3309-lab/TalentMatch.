import type { Job, Profile } from "./schema";
export const normalize = (s: string) =>
  s.trim().toLowerCase().replace(/\s+/g, " ");
export function scoreMatch(profile: Profile, job: Job) {
  const skills = new Set(profile.skills.map(normalize));
  const required = [...new Set(job.requiredSkills.map(normalize))];
  const nice = [...new Set(job.niceSkills.map(normalize))];
  const matchedSkills = job.requiredSkills.filter((s) =>
    skills.has(normalize(s)),
  );
  const missingSkills = job.requiredSkills.filter(
    (s) => !skills.has(normalize(s)),
  );
  const requiredPoints = required.length
    ? (60 * required.filter((s) => skills.has(s)).length) / required.length
    : 60;
  const nicePoints = nice.length
    ? (20 * nice.filter((s) => skills.has(s)).length) / nice.length
    : 20;
  const experiencePoints =
    job.minYears === 0
      ? 10
      : 10 * Math.min(profile.yearsExperience / job.minYears, 1);
  const locationPoints =
    (job.remote && profile.remoteOk) ||
    normalize(job.location) === normalize(profile.location)
      ? 10
      : 0;
  return {
    score: Math.round(
      requiredPoints + nicePoints + experiencePoints + locationPoints,
    ),
    matchedSkills,
    missingSkills,
    parts: [
      { label: "Required skills", points: requiredPoints, max: 60 },
      { label: "Nice-to-have skills", points: nicePoints, max: 20 },
      { label: "Experience", points: experiencePoints, max: 10 },
      { label: "Location preference", points: locationPoints, max: 10 },
    ],
  };
}
export type MatchResult = ReturnType<typeof scoreMatch>;
