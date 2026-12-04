import { Counter } from "../components/Counter";
import { useMotion } from "../components/Motion";
import { useState, type FormEvent } from "react";
import {
  Plus,
  Download,
  Pencil,
  Check,
  X,
  Users,
  Briefcase,
} from "lucide-react";
import { useApp } from "../state/AppState";
import { type Job, jobSchema, parseSkills } from "../services/schema";
import { scoreMatch } from "../services/scoring";
import { toCsv, downloadFile } from "../services/csv";
import { Empty, ScoreBadge, ScoreBreakdown, Tags } from "../components/UI";
function JobForm({ job, onClose }: { job?: Job; onClose: () => void }) {
  const { saveJob } = useApp();
  const [error, setError] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (key: string) => String(data.get(key) || "");
    const raw = {
      jobId: job?.jobId || crypto.randomUUID(),
      title: get("title"),
      company: get("company"),
      location: get("location"),
      remote: data.has("remote"),
      jobType: get("type"),
      requiredSkills: parseSkills(get("required")),
      niceSkills: parseSkills(get("nice")),
      minYears: get("years") === "" ? NaN : Number(get("years")),
      salary: get("salary"),
      description: get("description"),
      sources: job?.sources || ["Your workspace"],
      postedAt: job?.postedAt || new Date().toISOString(),
      color: job?.color || "#4338CA",
    };
    const result = jobSchema.safeParse(raw);
    if (!result.success) {
      setError(
        result.error.issues
          .map((i) => `${String(i.path[0])}: ${i.message}`)
          .join(" "),
      );
      return;
    }
    if (saveJob(result.data)) onClose();
    else
      setError(
        "This posting was not saved. Check the notification and use a unique title and company.",
      );
  }
  return (
    <section className="surface form-card job-form">
      <div className="split">
        <h2>{job ? "Edit job posting" : "Create an opportunity"}</h2>
        <button
          className="icon-button"
          onClick={onClose}
          aria-label="Close job form"
        >
          <X size={20} />
        </button>
      </div>
      <form onSubmit={submit} noValidate>
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <div className="row g-3">
          {[
            { key: "title", label: "Job title", value: job?.title },
            { key: "company", label: "Company", value: job?.company },
            { key: "location", label: "Location", value: job?.location },
            { key: "salary", label: "Salary range", value: job?.salary },
          ].map((f) => (
            <div className="col-sm-6" key={f.key}>
              <label>
                {f.label}
                <input
                  name={f.key}
                  defaultValue={f.value}
                  maxLength={120}
                  required
                />
              </label>
            </div>
          ))}
          <div className="col-sm-6">
            <label>
              Employment type
              <select name="type" defaultValue={job?.jobType || "Full-time"}>
                {["Full-time", "Contract", "Internship"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="col-sm-6">
            <label>
              Minimum years of experience
              <input
                type="number"
                name="years"
                min="0"
                max="60"
                step="0.5"
                defaultValue={job?.minYears ?? 0}
              />
            </label>
          </div>
        </div>
        <label>
          Required skills
          <input
            name="required"
            defaultValue={job?.requiredSkills.join(", ")}
            placeholder="React, TypeScript, CSS"
          />
        </label>
        <label>
          Nice-to-have skills
          <input
            name="nice"
            defaultValue={job?.niceSkills.join(", ")}
            placeholder="Optional, separated by commas"
          />
        </label>
        <label>
          Role description
          <textarea
            name="description"
            defaultValue={job?.description}
            rows={4}
            minLength={20}
            maxLength={4000}
          />
        </label>
        <label className="check-label">
          <input
            name="remote"
            type="checkbox"
            defaultChecked={job?.remote ?? false}
          />
          Remote friendly
        </label>
        <button className="btn-primary-custom" type="submit">
          {job ? "Save changes" : "Publish demo role"}
        </button>
      </form>
    </section>
  );
}
export default function Recruiter() {
  const { enabled } = useMotion();
  const {
    prefs,
    updatePrefs,
    jobs,
    applications,
    profiles,
    changeStatus,
    notify,
  } = useApp();
  const [selected, setSelected] = useState("j1"),
    [status, setStatus] = useState("All statuses"),
    [expanded, setExpanded] = useState<string | null>(null),
    [form, setForm] = useState<"new" | "edit" | null>(null);
  const job = jobs.find((j) => j.jobId === selected) || jobs[0];
  if (prefs.role !== "recruiter")
    return (
      <div className="page-wrap">
        <Empty
          title="This is the recruiter workspace."
          action={
            <button
              className="btn-primary-custom"
              onClick={() => updatePrefs({ role: "recruiter" })}
            >
              Switch to recruiter
            </button>
          }
        >
          Switch roles to manage postings and review sample applicants.
        </Empty>
      </div>
    );
  const ranked = job
    ? applications
        .filter((a) => a.jobId === job.jobId)
        .flatMap((a) => {
          const candidate = profiles.find(
            (p) => p.candidateId === a.candidateId,
          );
          return candidate
            ? [
                {
                  application: a,
                  candidate,
                  result: scoreMatch(candidate, job),
                },
              ]
            : [];
        })
        .sort((a, b) => b.result.score - a.result.score)
    : [];
  const visible = ranked.filter(
    (r) => status === "All statuses" || r.application.status === status,
  );
  function exportRows() {
    downloadFile(
      "talentmatch-candidates.csv",
      toCsv([
        [
          "Candidate",
          "Role",
          "Current match",
          "Status",
          "Matched skills",
          "Missing skills",
        ],
        ...visible.map((r) => [
          r.candidate.name,
          job.title,
          r.result.score,
          r.application.status,
          r.result.matchedSkills.join("; "),
          r.result.missingSkills.join("; "),
        ]),
      ]),
    );
    notify(
      "Visible candidates exported. Filter to Shortlisted to export only your shortlist.",
    );
  }
  return (
    <div className="page-wrap">
      <div className="page-heading">
        <div>
          <span className="eyebrow">SEE THE PERSON BEHIND THE SKILLS</span>
          <h1>Great teams start with a match.</h1>
          <p>
            Post clear opportunities. Review transparent, explainable rankings.
          </p>
        </div>
        <button className="btn-primary-custom" onClick={() => setForm("new")}>
          <Plus size={18} />
          Post a role
        </button>
      </div>
      <div className="stats-row">
        <div className="stat-card">
          <span>
            <Briefcase size={20} />
            Open roles
          </span>
          <strong><Counter value={jobs.length} animate={enabled}/></strong>
        </div>
        <div className="stat-card">
          <span>
            <Users size={20} />
            Demo applications
          </span>
          <strong><Counter value={applications.length} animate={enabled}/></strong>
        </div>
        <div className="stat-card">
          <span>
            <Check size={20} />
            Shortlisted
          </span>
          <strong>
            {applications.filter((a) => a.status === "Shortlisted").length}
          </strong>
        </div>
      </div>
      {form && (
        <JobForm
          key={form + (form === "edit" ? job?.jobId : "")}
          job={form === "edit" ? job : undefined}
          onClose={() => setForm(null)}
        />
      )}
      <section className="surface table-card">
        <div className="recruiter-toolbar">
          <label>
            Review applicants for
            <select
              value={job?.jobId || ""}
              onChange={(e) => {
                setSelected(e.target.value);
                setExpanded(null);
              }}
            >
              {jobs.map((j) => (
                <option key={j.jobId} value={j.jobId}>
                  {j.title} · {j.company}
                </option>
              ))}
            </select>
          </label>
          <button
            className="btn-secondary-custom"
            disabled={!job}
            onClick={() => setForm("edit")}
          >
            <Pencil size={15} />
            Edit role
          </button>
        </div>
        <div className="split ranking-heading">
          <div>
            <h2>
              Ranked applicants{" "}
              <span className="count-bubble">{visible.length}</span>
            </h2>
            <p>Sorted by current match. Every score has a story.</p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <label>
              <span className="visually-hidden">Candidate status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                {["All statuses", "Applied", "Shortlisted", "Rejected"].map(
                  (s) => (
                    <option key={s}>{s}</option>
                  ),
                )}
              </select>
            </label>
            <button
              className="btn-secondary-custom"
              onClick={exportRows}
              disabled={!visible.length}
            >
              <Download size={16} />
              Export CSV
            </button>
          </div>
        </div>
        {visible.length ? (
          <div className="candidate-list">
            {visible.map(({ application: a, candidate: c, result }, i) => (
              <article className="candidate-card" key={a.applicationId}>
                <div className="candidate-main">
                  <span className="rank">{i + 1}</span>
                  <span className="avatar">
                    {c.name
                      .split(" ")
                      .map((s) => s[0])
                      .join("")}
                  </span>
                  <div className="candidate-name">
                    <h3>{c.name}</h3>
                    <p>
                      {c.yearsExperience} years · {c.location}
                    </p>
                  </div>
                  <ScoreBadge score={result.score} />
                  <span className={`status ${a.status.toLowerCase()}`}>
                    {a.status}
                  </span>
                  <button
                    className="text-button"
                    aria-expanded={expanded === a.applicationId}
                    onClick={() =>
                      setExpanded(
                        expanded === a.applicationId ? null : a.applicationId,
                      )
                    }
                  >
                    {expanded === a.applicationId
                      ? "Hide details"
                      : "Review profile"}
                  </button>
                </div>
                {expanded === a.applicationId && (
                  <div className="candidate-details">
                    <div>
                      <h3>Match breakdown</h3>
                      <ScoreBreakdown result={result} />
                    </div>
                    <div>
                      <h3>Matched requirements</h3>
                      {result.matchedSkills.length ? (
                        <Tags items={result.matchedSkills} kind="matched" />
                      ) : (
                        <p>No required skills matched.</p>
                      )}
                      <h3>Missing requirements</h3>
                      {result.missingSkills.length ? (
                        <Tags items={result.missingSkills} kind="missing" />
                      ) : (
                        <p>All required skills matched.</p>
                      )}
                      <p className="fine-print">
                        Score at application: {a.score}%. Current score:{" "}
                        {result.score}%.
                      </p>
                      <div className="d-flex flex-wrap gap-2">
                        <button
                          className="btn-primary-custom"
                          disabled={a.status === "Shortlisted"}
                          onClick={() =>
                            changeStatus(a.applicationId, "Shortlisted")
                          }
                        >
                          <Check size={15} />
                          Shortlist
                        </button>
                        <button
                          className="btn-secondary-custom danger"
                          disabled={a.status === "Rejected"}
                          onClick={() =>
                            changeStatus(a.applicationId, "Rejected")
                          }
                        >
                          Reject
                        </button>
                        {a.status !== "Applied" && (
                          <button
                            className="text-button"
                            onClick={() =>
                              changeStatus(a.applicationId, "Applied")
                            }
                          >
                            Reset to applied
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <Empty title="No applicants in this view.">
            {ranked.length
              ? "Choose another status to see candidates."
              : "Apply to this role from the applicant workspace to see a new candidate here."}
          </Empty>
        )}
      </section>
      <div className="learning-note">
        <Sparkle /> Educational demo only. Sample candidates and rule-based
        scores must not be used to screen real people.
      </div>
    </div>
  );
}
function Sparkle() {
  return <span aria-hidden="true">✦</span>;
}
