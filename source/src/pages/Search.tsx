import { ResultGrid } from "../components/ResultGrid";
import { useMemo, useState } from "react";
import {
  Search as SearchIcon,
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  Check,
  Layers,
} from "lucide-react";
import { useApp } from "../state/AppState";
import { scoreMatch } from "../services/scoring";
import { JobCard, JobDetail, Empty } from "../components/UI";
export default function Search() {
  const { jobs, profile, prefs, updatePrefs, loading, go } = useApp();
  const [query, setQuery] = useState(prefs.lastSearch),
    [location, setLocation] = useState("All locations"),
    [type, setType] = useState("All types"),
    [source, setSource] = useState("All sources"),
    [remote, setRemote] = useState(false),
    [minimum, setMinimum] = useState(0),
    [selected, setSelected] = useState<string | null>(null),
    [filtersOpen, setFiltersOpen] = useState(false);
  const scored = useMemo(
    () =>
      jobs.map((job) => ({
        job,
        result: profile ? scoreMatch(profile, job) : undefined,
      })),
    [jobs, profile],
  );
  const filtered = scored
    .filter(
      ({ job, result }) =>
        (!query ||
          [
            job.title,
            job.company,
            ...job.requiredSkills,
            ...job.niceSkills,
          ].some((s) => s.toLowerCase().includes(query.toLowerCase()))) &&
        (location === "All locations" || job.location === location) &&
        (type === "All types" || job.jobType === type) &&
        (source === "All sources" || job.sources.includes(source)) &&
        (!remote || job.remote) &&
        (!minimum || (result?.score ?? 0) >= minimum),
    )
    .sort((a, b) =>
      prefs.sortOrder === "match"
        ? (b.result?.score ?? 0) - (a.result?.score ?? 0) ||
          a.job.title.localeCompare(b.job.title)
        : b.job.postedAt.localeCompare(a.job.postedAt),
    );
  const current = filtered.find(({ job }) => job.jobId === selected);
  const clear = () => {
    setQuery("");
    updatePrefs({ lastSearch: "" });
    setLocation("All locations");
    setType("All types");
    setSource("All sources");
    setRemote(false);
    setMinimum(0);
  };
  return (
    <div className="page-wrap">
      <section className="page-heading">
        <div>
          <span className="eyebrow">A LITTLE CLARITY. A BIG NEXT STEP.</span>
          <h1>
            Find where you belong.
          </h1>
          <p>
            Good opportunities. Clearer matches. One place to find your next chapter.
          </p>
        </div>
        <button className="btn-secondary-custom" onClick={() => go("profile")}>
          Edit skills profile
        </button>
      </section>
      <section className="search-banner">
        <div className="completion-mark" aria-hidden="true">{profile ? [profile.name.trim(), profile.skills.length, Number.isFinite(profile.yearsExperience), profile.location.trim()].filter(Boolean).length * 25 : 0}%</div>
        <div><span className="eyebrow">PROFILE COMPLETION</span><h2>{profile ? profile.name + "’s skills profile" : "A better match starts with your skills."}</h2>
        <p>{profile ? profile.skills.length + " skills · " + profile.yearsExperience + " years of experience · " + profile.location : "Add your skills to compare them with each role’s requirements."}</p></div>
        <button className="banner-button" onClick={() => go("profile")}>
          {profile ? "View my profile" : "Build my profile"}{" "}
          <Sparkles size={16} />
        </button>
      </section>
      <div className="summary-row">
        <span>
          <Layers size={16} />
          <strong>3</strong> sample job sources
        </span>
        <span>
          <Check size={16} />
          Duplicates, taken care of
        </span>
        <span>
          <Sparkles size={16} />
          Every match, explained
        </span>
      </div>
      <div className="search-toolbar">
        <label className="search-input">
          <SearchIcon size={20} />
          <span className="visually-hidden">
            Search title, company, or skill
          </span>
          <input
            placeholder="Job title, company, or a skill you love…"
            value={query}
            maxLength={200}
            onChange={(e) => {
              setQuery(e.target.value);
              updatePrefs({ lastSearch: e.target.value });
            }}
          />
          {query && (
            <button
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                updatePrefs({ lastSearch: "" });
              }}
            >
              ×
            </button>
          )}
        </label>
        <button
          className="btn-secondary-custom filter-toggle"
          aria-expanded={filtersOpen}
          onClick={() => setFiltersOpen(!filtersOpen)}
        >
          <SlidersHorizontal size={17} />
          Filters
        </button>
      </div>
      <div className={`discovery-grid ${current ? "has-detail" : ""}`}>
        <aside
          className={`filters-panel ${filtersOpen ? "filters-open" : ""}`}
          aria-label="Job filters"
        >
          <div className="split">
            <h2>
              <SlidersHorizontal size={16} /> Filters
            </h2>
            <button className="text-button" onClick={clear}>
              Reset
            </button>
          </div>
          <label>
            Location
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            >
              <option>All locations</option>
              {[...new Set(jobs.map((j) => j.location))].sort().map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
          <label>
            Job type
            <select value={type} onChange={(e) => setType(e.target.value)}>
              {["All types", "Full-time", "Contract", "Internship"].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Source
            <select value={source} onChange={(e) => setSource(e.target.value)}>
              <option>All sources</option>
              {[...new Set(jobs.flatMap((j) => j.sources))].sort().map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="check-label">
            <input
              type="checkbox"
              checked={remote}
              onChange={(e) => setRemote(e.target.checked)}
            />{" "}
            Remote friendly only
          </label>
          <hr />
          <label>
            Minimum match <span className="range-number">{minimum}%</span>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={minimum}
              disabled={!profile}
              onChange={(e) => setMinimum(Number(e.target.value))}
            />
          </label>
          <p className="fine-print">
            {profile
              ? "Find roles that fit your current strengths."
              : "Create a profile to filter by match."}
          </p>
          <div className="filter-note">
            <Sparkles size={20} />
            <strong>More than a number.</strong>
            <p>Your score shows skill alignment, not your potential.</p>
            <a href="#help">How matching works</a>
          </div>
        </aside>
        <section className="results-panel" aria-label="Job results">
          <div className="results-header">
            <h2 aria-live="polite">
              {loading
                ? "Finding opportunities…"
                : `${filtered.length} opportunities`}
              <span> curated for your next step</span>
            </h2>
            <label className="sort-label">
              <span>Sort by</span>
              <select
                value={prefs.sortOrder}
                onChange={(e) =>
                  updatePrefs({
                    sortOrder: e.target.value as "match" | "newest",
                  })
                }
              >
                <option value="match">Best match</option>
                <option value="newest">Newest first</option>
              </select>
            </label>
          </div>
          <div className="filter-chips">{[
            { name: location, show: location !== "All locations", clear: () => setLocation("All locations") },
            { name: type, show: type !== "All types", clear: () => setType("All types") },
            { name: source, show: source !== "All sources", clear: () => setSource("All sources") },
            { name: "Remote", show: remote, clear: () => setRemote(false) },
            { name: minimum + "% minimum", show: minimum > 0, clear: () => setMinimum(0) }
          ].filter(item => item.show).map(item => <button key={item.name} onClick={item.clear} aria-label={`Remove ${item.name} filter`}>{item.name} ×</button>)}</div>
          {loading ? (
            <div className="jobs-grid" role="status" aria-label="Loading jobs">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="skeleton-card">
                  <i />
                  <i />
                  <i />
                </div>
              ))}
            </div>
          ) : filtered.length ? (
            <ResultGrid>
              {filtered.map(({ job, result }) => (
                <JobCard
                  key={job.jobId}
                  job={job}
                  result={result}
                  selected={selected === job.jobId}
                  onSelect={() => setSelected(job.jobId)}
                />
              ))}
            </ResultGrid>
          ) : (
            <Empty
              title="No matches just yet."
              action={
                <button
                  className="btn-secondary-custom"
                  onClick={clear}
                >
                  <RotateCcw size={16} />
                  Reset filters
                </button>
              }
            >
              Try another skill or clear a filter to discover more opportunities.
            </Empty>
          )}
          <p className="results-footnote">
            All listings are fictional sample data. Salaries are illustrative.
          </p>
        </section>
        {current && (
          <JobDetail
            job={current.job}
            result={current.result}
            onClose={() => setSelected(null)}
          />
        )}
      </div>
    </div>
  );
}
