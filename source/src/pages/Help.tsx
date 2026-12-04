import { useState } from "react";
import { Download, RefreshCw, ShieldCheck } from "lucide-react";
import { useApp } from "../state/AppState";
import { downloadFile } from "../services/csv";
export default function Help() {
  const { jobs, profiles, applications, prefs, reset, notify, reloadSources } =
    useApp();
  const [confirm, setConfirm] = useState(false);
  const [retrying, setRetrying] = useState(false);
  return (
    <div className="page-wrap narrow-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">CLARITY, BY DESIGN</span>
          <h1>No mystery behind your match.</h1>
          <p>Understand the rules, the data, and what this demo can do.</p>
        </div>
      </div>
      <section className="surface help-section">
        <h2>Four signals. One explainable score.</h2>
        <p>
          The score adds the following components and rounds the total to the
          nearest whole number.
        </p>
        <div className="formula-grid">
          {[
            [
              "60",
              "Required skills",
              "Matched unique required skills ÷ total unique required skills × 60.",
            ],
            [
              "20",
              "Nice-to-have skills",
              "Matched nice-to-have skills ÷ total nice-to-have skills × 20. No nice-to-haves? Full credit.",
            ],
            [
              "10",
              "Experience",
              "Years of experience ÷ minimum years, capped at 1, × 10. No minimum? Full credit.",
            ],
            [
              "10",
              "Location or remote",
              "Full credit for the same location, or a remote-friendly role when you are open to remote. Otherwise zero.",
            ],
          ].map(([n, title, copy]) => (
            <article key={title}>
              <strong className="formula-number">
                {n}
                <small>points</small>
              </strong>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
        <div className="example-box">
          <strong>A hand-checked example</strong>
          <p>
            3 of 4 required skills (45) + 1 of 2 nice-to-haves (10) + 1 of 2
            years (5) + matching location (10) = <strong>70% match</strong>.
          </p>
        </div>
        <p>
          Skills and locations are compared without case or extra whitespace.
          Synonyms such as “JS” and “JavaScript” are not automatically equated.
          Extra skills never reduce a score. All missing requirements remain
          visible.
        </p>
      </section>
      <section className="surface help-section">
        <h2>One feed, without the repeats.</h2>
        <p>
          Launchpad, DevBoard, and CareerCloud are three fictional JSON sources.
          Jobs with the same normalized title and company merge into a single
          listing with all source labels preserved. The first listing supplies
          its details. If a source fails, available listings stay usable and a
          retry option appears.
        </p>
        <p>
          Application scores are snapshots. Recruiter rankings use the current
          profile and job requirements, so a later edit may change the current
          match.
        </p>
      </section>
      <section className="surface help-section">
        <h2>
          <ShieldCheck size={22} /> Your local workspace
        </h2>
        <p>
          Profiles, jobs, applications, saved roles, and preferences are stored
          in this browser’s localStorage. There are no server accounts, live job
          APIs, résumé uploads, emails, or external application submissions.
        </p>
        <p>
          The role switch changes demo permissions; it is not an authentication
          boundary. This app is an educational prototype, not a tool for real
          hiring decisions. Use fictional data.
        </p>
        <div className="settings-actions">
          <button
            className="btn-secondary-custom"
            onClick={() => {
              downloadFile(
                "talentmatch-workspace.json",
                JSON.stringify(
                  {
                    version: 1,
                    exportedAt: new Date().toISOString(),
                    jobs,
                    profiles,
                    applications,
                    prefs,
                  },
                  null,
                  2,
                ),
                "application/json",
              );
              notify("Workspace backup exported.");
            }}
          >
            <Download size={16} />
            Export workspace
          </button>
          <button
            className="btn-secondary-custom"
            disabled={retrying}
            onClick={async () => {
              setRetrying(true);
              await reloadSources();
              setRetrying(false);
              notify(
                "Source refresh finished. Any unavailable sources are listed above.",
              );
            }}
          >
            <RefreshCw size={16} />
            {retrying ? "Refreshing…" : "Refresh sample sources"}
          </button>
          <button
            className="text-button danger"
            onClick={() => setConfirm(true)}
          >
            Reset sample workspace
          </button>
        </div>
        {confirm && (
          <div className="confirmation" role="alert">
            <strong>Replace your local changes with sample data?</strong>
            <p>
              This clears saved jobs, profile changes, custom roles, and
              application updates in this browser. Export a backup first if you
              need a copy.
            </p>
            <button
              className="btn-secondary-custom"
              onClick={() => setConfirm(false)}
            >
              Keep my workspace
            </button>{" "}
            <button
              className="btn-primary-custom"
              onClick={() => {
                reset();
                setConfirm(false);
              }}
            >
              Reset workspace
            </button>
          </div>
        )}
      </section>
      <section className="surface help-section">
        <h2>Quick answers</h2>
        {[
          [
            "Why do I see a low score?",
            "The model only checks listed skills, years, and location. It cannot measure learning ability, creativity, transferable experience, or future performance.",
          ],
          [
            "Does Apply send my application?",
            "No. Apply creates a demo record in this browser. Switch to the recruiter workspace to review it and update its status.",
          ],
          [
            "Can I use it offline?",
            "Saved browser records remain local, but the app assets and sample JSON need to be available from the local development server or your static host. There is no service worker or guaranteed offline mode.",
          ],
          [
            "What happens if storage is blocked?",
            "Changes stay in memory for the current tab and an error appears. Export your workspace before closing the tab. Corrupted saved data is not silently overwritten on startup.",
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
