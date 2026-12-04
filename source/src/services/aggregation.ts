import { jobSchema, type Job } from "./schema";
import { normalize } from "./scoring";
export function aggregateJobs(sources: Job[][]): Job[] {
  const jobs = new Map<string, Job>();
  for (const list of sources)
    for (const raw of list) {
      const job = jobSchema.parse(raw),
        key = normalize(job.title) + "|" + normalize(job.company);
      const existing = jobs.get(key);
      if (existing)
        jobs.set(key, {
          ...existing,
          sources: [...new Set([...existing.sources, ...job.sources])],
        });
      else jobs.set(key, { ...job, sources: [...job.sources] });
    }
  return [...jobs.values()];
}
export async function loadSources() {
  const names = ["Launchpad", "DevBoard", "CareerCloud"];
  const results = await Promise.allSettled(
    names.map(async (name) => {
      const response = await fetch(
        `${import.meta.env.BASE_URL}data/${name.toLowerCase()}.json`,
        { signal: AbortSignal.timeout(8000) },
      );
      if (!response.ok) throw new Error(name);
      return jobSchema.array().parse(await response.json());
    }),
  );
  return {
    jobs: aggregateJobs(
      results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : [])),
    ),
    failed: names.filter((_, i) => results[i].status === "rejected"),
  };
}
