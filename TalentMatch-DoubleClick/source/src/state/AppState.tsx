import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  profileSchema,
  jobSchema,
  applicationSchema,
  prefsSchema,
  type Profile,
  type Job,
  type Preferences,
  type Status,
  type Page,
} from "../services/schema";
import { readStore, writeStore } from "../services/storage";
import { loadSources, aggregateJobs } from "../services/aggregation";
import { scoreMatch } from "../services/scoring";
import { candidates, demoApplications, defaultPrefs } from "../data/fixtures";
function initial() {
  const p = readStore(
    "talentmatch_profiles",
    profileSchema.array(),
    candidates,
  );
  const j = readStore("talentmatch_jobs", jobSchema.array(), []);
  const a = readStore(
    "talentmatch_applications",
    applicationSchema.array(),
    demoApplications,
  );
  const pref = readStore("talentmatch_prefs", prefsSchema, defaultPrefs);
  return {
    profiles: p.value,
    jobs: j.value,
    applications: a.value,
    prefs: pref.value,
    errors: [p.error, j.error, a.error, pref.error].filter(Boolean) as string[],
  };
}
type State = ReturnType<typeof initial>;
type Context = State & {
  page: Page;
  go: (page: Page) => void;
  loading: boolean;
  failed: string[];
  notice: string;
  dismiss: () => void;
  notify: (s: string) => void;
  profile: Profile | undefined;
  updatePrefs: (p: Partial<Preferences>) => void;
  saveProfile: (p: Profile) => void;
  toggleSaved: (id: string) => void;
  apply: (job: Job) => void;
  saveJob: (job: Job) => boolean;
  changeStatus: (id: string, status: Status) => void;
  reloadSources: () => Promise<void>;
  reset: () => void;
};
const AppContext = createContext<Context | null>(null);
const pageFromHash = (): Page => {
  const p = location.hash.slice(1);
  return [
    "home",
    "search",
    "saved",
    "profile",
    "applications",
    "recruiter",
    "help",
  ].includes(p)
    ? (p as Page)
    : "home";
};
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(initial),
    [page, setPage] = useState<Page>(pageFromHash),
    [loading, setLoading] = useState(true),
    [failed, setFailed] = useState<string[]>([]),
    [notice, setNotice] = useState("");
  const profile = state.prefs.onboarded
    ? state.profiles.find((p) => p.candidateId === "you")
    : undefined;
  useEffect(() => {
    const listener = () => setPage(pageFromHash());
    window.addEventListener("hashchange", listener);
    return () => window.removeEventListener("hashchange", listener);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = state.prefs.theme;
  }, [state.prefs.theme]);
  async function reloadSources() {
    setLoading(true);
    try {
      const result = await loadSources();
      setFailed(result.failed);
      setState((s) => ({ ...s, jobs: aggregateJobs([s.jobs, result.jobs]) }));
    } catch {
      setFailed(["All sources"]);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void reloadSources();
  }, []);
  function commit<K extends "profiles" | "jobs" | "applications" | "prefs">(
    key: K,
    value: State[K],
  ) {
    const error = writeStore("talentmatch_" + key, value);
    setState((s) => ({
      ...s,
      [key]: value,
      errors: error ? [...new Set([...s.errors, error])] : s.errors,
    }));
  }
  const go = (p: Page) => {
    location.hash = p;
    setPage(p);
    window.scrollTo({ top: 0 });
  };
  function updatePrefs(p: Partial<Preferences>) {
    commit("prefs", { ...state.prefs, ...p });
  }
  function saveProfile(p: Profile) {
    const valid = profileSchema.parse(p);
    commit("profiles", [
      valid,
      ...state.profiles.filter((x) => x.candidateId !== valid.candidateId),
    ]);
    updatePrefs({ onboarded: true });
    setNotice("Profile saved. Your match scores are up to date.");
    go("search");
  }
  function apply(job: Job) {
    if (!profile) {
      go("profile");
      setNotice("Add your skills profile before applying.");
      return;
    }
    if (
      state.applications.some(
        (a) => a.jobId === job.jobId && a.candidateId === profile.candidateId,
      )
    )
      return;
    commit("applications", [
      ...state.applications,
      {
        applicationId: crypto.randomUUID(),
        jobId: job.jobId,
        candidateId: profile.candidateId,
        score: scoreMatch(profile, job).score,
        status: "Applied",
        appliedAt: new Date().toISOString(),
      },
    ]);
    setNotice(
      "Demo application saved. Track it in My applications. Nothing was sent externally.",
    );
  }
  function saveJob(job: Job) {
    if (state.prefs.role !== "recruiter") {
      setNotice("Switch to Recruiter to manage job postings.");
      return false;
    }
    const valid = jobSchema.parse(job);
    const duplicate = aggregateJobs([
      state.jobs.filter((j) => j.jobId !== job.jobId),
      [valid],
    ]);
    if (
      duplicate.length <
      state.jobs.filter((j) => j.jobId !== job.jobId).length + 1
    ) {
      setNotice(
        "A role with that title and company already exists. Edit the existing role instead.",
      );
      return false;
    }
    commit(
      "jobs",
      state.jobs.some((j) => j.jobId === job.jobId)
        ? state.jobs.map((j) => (j.jobId === job.jobId ? valid : j))
        : [valid, ...state.jobs],
    );
    setNotice("Job posting saved.");
    return true;
  }
  function changeStatus(id: string, status: Status) {
    if (state.prefs.role !== "recruiter") {
      setNotice("Switch to Recruiter to update candidate statuses.");
      return;
    }
    commit(
      "applications",
      state.applications.map((a) =>
        a.applicationId === id ? { ...a, status } : a,
      ),
    );
    setNotice(`Candidate marked ${status.toLowerCase()}.`);
  }
  function reset() {
    const next = {
      profiles: candidates,
      jobs: [],
      applications: demoApplications,
      prefs: defaultPrefs,
      errors: [],
    };
    setState(next);
    for (const key of ["profiles", "jobs", "applications", "prefs"] as const) {
      const error = writeStore("talentmatch_" + key, next[key]);
      if (error) setState((s) => ({ ...s, errors: [error] }));
    }
    void reloadSources();
    setNotice("Sample workspace reset.");
    go("home");
  }
  return (
    <AppContext.Provider
      value={{
        ...state,
        page,
        go,
        profile,
        loading,
        failed,
        notice,
        notify: setNotice,
        dismiss: () => setNotice(""),
        updatePrefs,
        saveProfile,
        toggleSaved: (id) =>
          updatePrefs({
            saved: state.prefs.saved.includes(id)
              ? state.prefs.saved.filter((x) => x !== id)
              : [...state.prefs.saved, id],
          }),
        apply,
        saveJob,
        changeStatus,
        reloadSources,
        reset,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error("AppProvider is required.");
  return value;
}
