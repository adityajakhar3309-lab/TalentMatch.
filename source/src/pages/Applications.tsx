import { Counter } from "../components/Counter";
import { useMotion } from "../components/Motion";
import { useState } from "react";
import { Download, Briefcase, Check, Clock } from "lucide-react";
import { useApp } from "../state/AppState";
import { downloadFile, toCsv } from "../services/csv";
import { Empty, ScoreBadge, CompanyIcon } from "../components/UI";
export default function Applications() {
  const { enabled } = useMotion();
  const { applications, jobs, go, notify } = useApp();
  const [status, setStatus] = useState("All statuses");
  const mine = applications.filter((a) => a.candidateId === "you");
  const rows = mine.filter(
    (a) => status === "All statuses" || a.status === status,
  );
  function exportRows() {
    downloadFile(
      "talentmatch-applications.csv",
      toCsv([
        ["Role", "Company", "Score at application", "Status", "Applied at"],
        ...rows.map((a) => {
          const j = jobs.find((j) => j.jobId === a.jobId);
          return [
            j?.title || "Unavailable role",
            j?.company || "",
            a.score,
            a.status,
            a.appliedAt,
          ];
        }),
      ]),
    );
    notify("Visible applications exported.");
  }
  return (
    <div className="page-wrap applications-workspace">
      <div className="page-heading">
        <div>
          <span className="eyebrow">EVERY STEP COUNTS</span>
          <h1>Your next chapter, in progress.</h1>
          <p>Keep your applications and their latest status in one place.</p>
        </div>
        <button
          className="btn-secondary-custom"
          onClick={exportRows}
          disabled={!rows.length}
        >
          <Download size={16} />
          Export CSV
        </button>
      </div>
      <div className="stats-row">
        {[
          { label: "Applications", count: mine.length, icon: Briefcase },
          {
            label: "In review",
            count: mine.filter((a) => a.status === "Applied").length,
            icon: Clock,
          },
          {
            label: "Shortlisted",
            count: mine.filter((a) => a.status === "Shortlisted").length,
            icon: Check,
          },
        ].map(({ label, count, icon: Icon }) => (
          <div className="stat-card" key={label}>
            <span>
              <Icon size={20} />
              {label}
            </span>
            <strong><Counter value={count} animate={enabled}/></strong>
          </div>
        ))}
      </div>
      <section className="surface table-card">
        <div className="split">
          <h2>My applications</h2>
          <label className="inline-filter">
            <span className="visually-hidden">Filter application status</span>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              {["All statuses", "Applied", "Shortlisted", "Rejected"].map(
                (s) => (
                  <option key={s}>{s}</option>
                ),
              )}
            </select>
          </label>
        </div>
        {rows.length ? (
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th scope="col">Opportunity</th>
                  <th scope="col">Match at application</th>
                  <th scope="col">Status</th>
                  <th scope="col">Date applied</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => {
                  const job = jobs.find((j) => j.jobId === a.jobId);
                  return (
                    <tr key={a.applicationId}>
                      <td>
                        <div className="company-row">
                          {job && <CompanyIcon job={job} />}
                          <div>
                            <strong>{job?.title || "Role unavailable"}</strong>
                            <small>
                              {job?.company ||
                                "The source for this role has not loaded."}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <ScoreBadge score={a.score} />
                      </td>
                      <td>
                        <span className={`status ${a.status.toLowerCase()}`}>
                          {a.status}
                        </span>
                      </td>
                      <td>
                        {new Date(a.appliedAt).toLocaleDateString("en-GB")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <><svg className="application-art" aria-hidden="true" width="104" height="66" viewBox="0 0 104 66"><g fill="var(--surface)" stroke="var(--line)" strokeWidth="2"><rect x="12" y="18" width="56" height="39" rx="5" transform="rotate(-10 40 37)"/><rect x="31" y="8" width="57" height="42" rx="5"/></g><path d="M40 19h22m-22 7h33m-33 7h17" stroke="var(--muted)" strokeLinecap="round"/><circle cx="82" cy="48" r="11" fill="var(--primary-soft)"/><path d="M77 48l3 3 7-7" fill="none" stroke="var(--primary)" strokeWidth="2"/></svg><Empty
            title={
              mine.length
                ? "No applications with this status."
                : "Your next move is out there."
            }
            action={
              <button
                className="btn-primary-custom"
                onClick={
                  mine.length
                    ? () => setStatus("All statuses")
                    : () => go("search")
                }
              >
                {mine.length ? "Show all statuses" : "Discover jobs"}
              </button>
            }
          >
            {mine.length
              ? "Choose another status to see your applications."
              : "Explore a role and apply to start tracking it here."}
          </Empty></>
        )}
      </section>
      <p className="results-footnote">
        Applications are local demo records. No application is sent to a
        company. Scores are saved at the time you apply.
      </p>
    </div>
  );
}
