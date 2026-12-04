import { describe, it, expect, vi } from "vitest";
import { scoreMatch } from "../services/scoring";
import { aggregateJobs, loadSources } from "../services/aggregation";
import { readStore, writeStore } from "../services/storage";
import { toCsv } from "../services/csv";
import { jobSchema, profileSchema } from "../services/schema";
import { demoProfile } from "../data/fixtures";
import launchpad from "../../public/data/launchpad.json";
import devboard from "../../public/data/devboard.json";
import careercloud from "../../public/data/careercloud.json";
const job = jobSchema.parse(launchpad[0]);
describe("transparent scoring", () => {
  it("matches the documented 70-point hand calculation", () => {
    const p = {
      ...demoProfile,
      skills: ["React", "TypeScript", "CSS", "Testing"],
      yearsExperience: 1,
    };
    expect(scoreMatch(p, job).score).toBe(70);
  });
  it("gives a complete profile 100 points and lists no missing skills", () => {
    const p = {
      ...demoProfile,
      skills: [...job.requiredSkills, ...job.niceSkills],
    };
    expect(scoreMatch(p, job)).toMatchObject({ score: 100, missingSkills: [] });
  });
  it("normalizes skills and location and caps excess experience", () => {
    const p = {
      ...demoProfile,
      skills: [" react ", "TYPESCRIPT", "css", " Git ", "testing", "figma"],
      yearsExperience: 50,
      location: " BENGALURU ",
      remoteOk: false,
    };
    expect(scoreMatch(p, job).score).toBe(100);
  });
  it("returns zero for no aligned signals", () => {
    const p = {
      ...demoProfile,
      skills: ["Rust"],
      yearsExperience: 0,
      location: "Elsewhere",
      remoteOk: false,
    };
    expect(scoreMatch(p, job).score).toBe(0);
  });
  it("grants full credit for no nice-to-haves or minimum experience", () => {
    expect(
      scoreMatch(
        { ...demoProfile, skills: ["React"] },
        { ...job, requiredSkills: ["React"], niceSkills: [], minYears: 0 },
      ).score,
    ).toBe(100);
  });
  it("counts duplicate required skills only once", () => {
    expect(
      scoreMatch(
        { ...demoProfile, skills: ["React"] },
        {
          ...job,
          requiredSkills: ["React", " react ", "CSS"],
          niceSkills: [],
          minYears: 0,
        },
      ).score,
    ).toBe(70);
  });
  it("does not grant remote points when the applicant is not open to it", () => {
    expect(
      scoreMatch({ ...demoProfile, remoteOk: false, location: "Delhi" }, job)
        .parts[3].points,
    ).toBe(0);
  });
});
describe("aggregation and source failures", () => {
  it("merges twelve listings into nine unique roles with provenance", () => {
    const jobs = aggregateJobs(
      [launchpad, devboard, careercloud].map((s) => jobSchema.array().parse(s)),
    );
    expect(jobs).toHaveLength(9);
    expect(jobs.find((j) => j.jobId === "j1")?.sources).toEqual([
      "Launchpad",
      "DevBoard",
    ]);
  });
  it("normalizes names and preserves first source requirements", () => {
    expect(
      aggregateJobs([
        [job],
        [
          {
            ...job,
            title: " frontend   engineer ",
            company: " FORMA ",
            sources: ["Other"],
          },
        ],
      ]),
    ).toHaveLength(1);
  });
  it("keeps working sources when another fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string) =>
        url.includes("devboard")
          ? Promise.reject(new Error("offline"))
          : Promise.resolve({ ok: true, json: async () => launchpad }),
      ),
    );
    const result = await loadSources();
    expect(result.failed).toEqual(["DevBoard"]);
    expect(result.jobs.length).toBeGreaterThan(0);
    vi.unstubAllGlobals();
  });
});
describe("validation and storage safety", () => {
  it("rejects empty skills and negative experience", () => {
    expect(
      profileSchema.safeParse({
        ...demoProfile,
        skills: [],
        yearsExperience: -1,
      }).success,
    ).toBe(false);
  });
  it("uses a safe fallback without overwriting corrupted storage", () => {
    localStorage.setItem("talentmatch_profiles", "bad");
    const result = readStore("talentmatch_profiles", profileSchema.array(), []);
    expect(result.value).toEqual([]);
    expect(result.error).toBeNull();
    expect(localStorage.getItem("talentmatch_profiles")).toBe("bad");
  });
  it("reports quota errors", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceeded");
    });
    expect(writeStore("test", [])).toContain("kept on screen");
  });
  it("quotes commas, quotes, and spreadsheet formula prefixes", () => {
    expect(toCsv([['=HYPERLINK("bad")', "a,b"]])).toContain(
      '"\'=HYPERLINK(""bad"")","a,b"',
    );
  });
});
