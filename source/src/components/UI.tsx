import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import {
  Check,
  Bookmark,
  MapPin,
  Briefcase,
  Clock,
  X,

} from "lucide-react";
import type { Job } from "../services/schema";
import type { MatchResult } from "../services/scoring";
import { useApp } from "../state/AppState";
export function Logo({ small = false }: { small?: boolean }) {
  return (
    <span className="brand">
      <span className="brand-mark">
        t<span />
      </span>
      {!small && (
        <>
          talent<span className="brand-light">match</span>
          <span className="brand-period">.</span>
        </>
      )}
    </span>
  );
}
export function CompanyIcon({ job }: { job: Job }) {
  return (
    <span
      className="company-icon"
      style={{ background: job.color }}
      aria-hidden="true"
    >
      {job.company.slice(0, 1)}
    </span>
  );
}
export function ScoreBadge({ score }: { score: number }) {
  return (
    <span
      className={`score-badge ${score >= 75 ? "high" : score >= 50 ? "medium" : "low"}`}
    >
      <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" opacity=".2" strokeWidth="2.5"/><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="2.5" pathLength="100" strokeDasharray={`${score} 100`} transform="rotate(-90 10 10)"/></svg>
      {score}% match
    </span>
  );
}
export function Tags({ items, kind = "" }: { items: string[]; kind?: string }) {
  return (
    <div className="tags">
      {items.map((s) => (
        <span key={s} className={`tag ${kind}`}>
          {kind === "matched" && <Check size={12} />} {s}
        </span>
      ))}
    </div>
  );
}
export function Empty({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <span className="empty-icon">
        <Briefcase size={28} />
      </span>
      <h3>{title}</h3>
      <p>{children}</p>
      {action}
    </div>
  );
}
export function ScoreBreakdown({ result }: { result: MatchResult }) {
  return (
    <div className="score-breakdown">
      {result.parts.map((part) => (
        <div key={part.label}>
          <div className="split">
            <span>{part.label}</span>
            <strong>
              {Math.round(part.points * 10) / 10}
              <small> / {part.max}</small>
            </strong>
          </div>
          <div
            className="meter"
            role="meter"
            aria-label={part.label}
            aria-valuenow={part.points}
            aria-valuemin={0}
            aria-valuemax={part.max}
          >
            <span style={{ transform: `scaleX(${part.points / part.max})` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
export function JobCard({
  job,
  result,
  selected,
  onSelect,
}: {
  job: Job;
  result?: MatchResult;
  selected?: boolean;
  onSelect: () => void;
}) {
  const { prefs, toggleSaved } = useApp();
  const saved = prefs.saved.includes(job.jobId);
  return (
    <article data-job-id={job.jobId} className={`job-card ${selected ? "selected" : ""}`}>
      <div className="split">
        <div className="company-row">
          <CompanyIcon job={job} />
          <span>
            {job.company}
            <small>Sample company</small>
          </span>
        </div>
        <button
          className={`icon-button ${saved ? "saved" : ""}`}
          aria-label={`${saved ? "Unsave" : "Save"} ${job.title} at ${job.company}`}
          aria-pressed={saved}
          onClick={() => toggleSaved(job.jobId)}
        >
          <Bookmark size={19} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <button className="job-title" onClick={onSelect} aria-expanded={selected}>
        {job.title}
      </button>
      <div className="job-meta">
        <span>
          <MapPin size={13} />
          {job.remote ? "Remote" : job.location}
        </span>
        <span>
          <Briefcase size={13} />
          {job.jobType}
        </span>
        <span>
          <Clock size={13} />
          {job.minYears}+ yrs
        </span>
      </div>
      <Tags items={job.requiredSkills.slice(0, 4)} />
      {result && result.missingSkills.length > 0 && <small className="skill-gap">To develop · {result.missingSkills.slice(0,2).join(", ")}</small>}
      <div className="card-footer">
        <strong>{job.salary}</strong>
        {result ? (
          <ScoreBadge score={result.score} />
        ) : (
          <span className="subtle">Add skills to see match</span>
        )}
      </div>
    </article>
  );
}
export function JobDetail({
  job,
  result,
  onClose,
}: {
  job: Job;
  result?: MatchResult;
  onClose: () => void;
}) {
  const drawer = useRef<HTMLDialogElement>(null);
  const [narrow, setNarrow] = useState(() => window.matchMedia?.("(max-width: 1199px)").matches ?? false);
  useEffect(() => {
    const media = window.matchMedia?.("(max-width: 1199px)");
    if (!media) return;
    const change = () => setNarrow(media.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    const dialog = drawer.current;
    if (!dialog || !narrow) return;
    dialog.showModal();
    return () => dialog.close();
  }, [narrow]);
  const { prefs, toggleSaved, apply, applications, profile, go } = useApp();
  const applied = applications.some(
      (a) => a.jobId === job.jobId && a.candidateId === profile?.candidateId,
    ),
    saved = prefs.saved.includes(job.jobId);
  const content = (
    <section
      className="detail-panel"
      tabIndex={-1}
      aria-label="Job details"
    >
      <div className="split">
        <span className="eyebrow">THE OPPORTUNITY</span>
        <button
          className="icon-button"
          aria-label="Close job details"
          onClick={onClose}
        >
          <X size={18} />
        </button>
      </div>
      <CompanyIcon job={job} />
      <h2>{job.title}</h2>
      <p className="detail-company">
        {job.company} <span>· Sample company</span>
      </p>
      <div className="job-meta">
        <span>
          <MapPin size={14} />
          {job.location}
          {job.remote && " · Remote friendly"}
        </span>
      </div>
      <div className="detail-facts">
        <div>
          <span>Compensation</span>
          <strong>{job.salary}</strong>
        </div>
        <div>
          <span>Experience</span>
          <strong>{job.minYears}+ years</strong>
        </div>
      </div>
      {result ? (
        <div className="match-box">
          <div className="split">
            <div>
              <strong>Your match</strong>
              <small>Transparent, rule-based score</small>
            </div>
            <span className="large-score">
              {result.score}
              <small>%</small>
            </span>
          </div>
          <details open><summary>How your score adds up</summary><ScoreBreakdown result={result} /></details>
        </div>
      ) : (
        <button
          className="btn-primary-custom w-100"
          onClick={() => go("profile")}
        >
          Build your skills profile
        </button>
      )}
      <h3>About the role</h3>
      <p>{job.description}</p>
      <h3>{result ? "Skills you bring" : "Required skills"}</h3>
      <Tags
        items={result ? result.matchedSkills : job.requiredSkills}
        kind={result ? "matched" : ""}
      />
      {result && result.matchedSkills.length === 0 && (
        <p>No required skills matched yet.</p>
      )}
      {result && result.missingSkills.length > 0 && (
        <>
          <h3>Room to grow</h3>
          <Tags items={result.missingSkills} kind="missing" />
        </>
      )}
      {job.niceSkills.length > 0 && (
        <>
          <h3>Nice to have</h3>
          <Tags items={job.niceSkills} />
        </>
      )}
      <p className="source-note">
        Listed on {job.sources.join(" + ")}
        <br />
        Posted{" "}
        {new Date(job.postedAt).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })}
      </p>
      <div className="detail-actions">
        <button
          className="btn-primary-custom"
          onClick={() => apply(job)}
          disabled={applied}
        >
          {applied ? (
            <>
              <Check size={16} /> Applied
            </>
          ) : (
            "Apply to this role"
          )}
        </button>
        <button
          className="btn-secondary-custom"
          aria-pressed={saved}
          onClick={() => toggleSaved(job.jobId)}
        >
          {saved ? "Saved" : "Save"}
        </button>
      </div>
      <p className="fine-print">
        Demo only. Applications stay in this browser.
      </p>
    </section>
  );
  return narrow ? <dialog className="role-drawer" aria-label="Opportunity details" ref={drawer} onCancel={onClose} onClick={e => { if (e.target === drawer.current) onClose(); }}>{content}</dialog> : content;
}
export class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main className="error-screen">
        <h1>Something didn’t load correctly.</h1>
        <p>Your saved browser data is still available. Reload to try again.</p>
        <button onClick={() => location.reload()}>Reload TalentMatch</button>
      </main>
    ) : (
      this.props.children
    );
  }
}
