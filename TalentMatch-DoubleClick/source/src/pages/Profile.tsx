import { useState, type FormEvent } from "react";
import { Check, ShieldCheck, Sparkles, Plus } from "lucide-react";
import { useApp } from "../state/AppState";
import { demoProfile } from "../data/fixtures";
import { parseSkills, profileSchema } from "../services/schema";
import { scoreMatch } from "../services/scoring";
export default function Profile() {
  const { jobs, profile, saveProfile } = useApp();
  const [name, setName] = useState(profile?.name || ""),
    [skills, setSkills] = useState(profile?.skills.join(", ") || ""),
    [draft, setDraft] = useState(""),
    [years, setYears] = useState(String(profile?.yearsExperience ?? "")),
    [location, setLocation] = useState(profile?.location || ""),
    [remote, setRemote] = useState(profile?.remoteOk ?? true),
    [errors, setErrors] = useState<Record<string, string>>({});
  const tokens = parseSkills(skills);
  const allSkills = parseSkills([skills, draft].join(","));
  const preview = { ...demoProfile, name: name.trim(), skills: allSkills, location: location.trim(), yearsExperience: Math.max(0, Number(years) || 0), remoteOk: remote };
  const complete = [preview.name, allSkills.length, years !== "" && Number(years) >= 0 && Number(years) <= 60, preview.location].filter(Boolean).length;
  const best = allSkills.length ? jobs.map(job => ({ job, result: scoreMatch(preview, job) })).sort((a,b) => b.result.score - a.result.score)[0] : undefined;
  function add(value: string) {
    setSkills(parseSkills([skills, value.replace(/[;\r\n]+/g, ",")].join(",")).join(", "));
    setDraft("");
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = profileSchema.safeParse({
      candidateId: "you",
      name,
      skills: allSkills,
      yearsExperience: years === "" ? NaN : Number(years),
      location,
      remoteOk: remote,
      updatedAt: new Date().toISOString(),
    });
    if (!parsed.success) {
      setErrors(
        Object.fromEntries(
          parsed.error.issues.map((i) => [String(i.path[0]), i.message]),
        ),
      );
      return;
    }
    setErrors({});
    add(draft);
    saveProfile(parsed.data);
  }
  function sample() {
    setDraft("");
    setName(demoProfile.name);
    setSkills(demoProfile.skills.join(", "));
    setYears(String(demoProfile.yearsExperience));
    setLocation(demoProfile.location);
    setRemote(true);
    setErrors({});
  }
  return (
    <div className="page-wrap narrow-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">START WITH WHAT MAKES YOU, YOU</span>
          <h1>Your skills tell a story.</h1>
          <p>Give your next opportunity a little context.</p>
        </div>
      </div>
      <div className="form-layout">
        <form className="surface form-card" onSubmit={submit} noValidate>
          <div className="split">
            <h2>Your skills profile</h2>
            <button type="button" className="text-button" onClick={sample}>
              Use sample profile
            </button>
          </div>
          <p>These details power your transparent match scores.</p>
          <label htmlFor="name">
            Full name
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={120}
              autoComplete="name"
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "name-error" : undefined}
            />
          </label>
          {errors.name && (
            <p id="name-error" className="field-error" role="alert">
              {errors.name}
            </p>
          )}
          <fieldset className="profile-group"><legend>Skills</legend>
          <label htmlFor="skills">
            Your skills
            <input id="skills" value={draft} placeholder="Add a skill…" onChange={e => setDraft(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(draft); } }}
              onPaste={e => { const value = e.clipboardData.getData("text"); if (/[;,\n]/.test(value)) { e.preventDefault(); add(draft + value); } }}
              aria-invalid={!!errors.skills} aria-describedby="skills-help skills-error" />
          </label>
          <div className="skill-suggestions profile-tokens">{tokens.map(skill => <button key={skill} type="button" aria-label={`Remove ${skill}`} onClick={() => setSkills(tokens.filter(v => v !== skill).join(", "))}>{skill} ×</button>)}</div>
          <p id="skills-help" className="fine-print">
            Press Enter or separate skills with commas. Matching ignores capitalization and
            extra spaces.
          </p>
          <p
            id="skills-error"
            className="field-error"
            role={errors.skills ? "alert" : undefined}
          >
            {errors.skills}
          </p>
          <div className="skill-suggestions">
            {["React", "TypeScript", "Python", "SQL", "Git", "CSS"]
              .filter(
                (s) =>
                  !parseSkills(skills).some(
                    (x) => x.toLowerCase() === s.toLowerCase(),
                  ),
              )
              .map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() =>
                    setSkills([...parseSkills(skills), s].join(", "))
                  }
                >
                  <Plus size={12} />
                  {s}
                </button>
              ))}
          </div>
          </fieldset><fieldset className="profile-group"><legend>Experience &amp; preferences</legend>
          <div className="row g-3">
            <div className="col-sm-6">
              <label htmlFor="years">
                Years of experience
                <input
                  id="years"
                  type="number"
                  min="0"
                  max="60"
                  step="0.5"
                  value={years}
                  onChange={(e) => setYears(e.target.value)}
                  aria-invalid={!!errors.yearsExperience}
                  aria-describedby="years-error"
                />
              </label>
              <p
                id="years-error"
                className="field-error"
                role={errors.yearsExperience ? "alert" : undefined}
              >
                {errors.yearsExperience}
              </p>
            </div>
            <div className="col-sm-6">
              <label htmlFor="location">
                Preferred location
                <input
                  id="location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Bengaluru"
                  maxLength={120}
                  aria-invalid={!!errors.location}
                  aria-describedby="location-error"
                />
              </label>
              <p
                id="location-error"
                className="field-error"
                role={errors.location ? "alert" : undefined}
              >
                {errors.location}
              </p>
            </div>
          </div>
          <label className="check-label">
            <input
              type="checkbox"
              checked={remote}
              onChange={(e) => setRemote(e.target.checked)}
            />{" "}
            I’m open to remote roles
          </label>
          </fieldset><div className="form-footer">
            <span>
              <ShieldCheck size={16} /> Stays in this browser
            </span>
            <button type="submit" className="btn-primary-custom">
              <Check size={16} />
              Save profile
            </button>
          </div>
        </form>
        <aside className="profile-aside">
          <section className="profile-preview">
            <span className="eyebrow">PROFILE PREVIEW</span>
            <h2>{preview.name || "Your profile"}</h2>
            <p>{[preview.location, years && preview.yearsExperience + " years", remote && "Open to remote"].filter(Boolean).join(" · ")}</p>
            <div className="tag-list">{allSkills.map(skill => <span className="tag" key={skill}>{skill}</span>)}</div>
            <strong>{complete * 25}% complete</strong>
            <progress aria-label="Profile completion" max={4} value={complete}/>
            {best && <><span className="eyebrow">STRONGEST CURRENT MATCH</span><h3>{best.job.title}</h3><p>{best.job.company} · {best.result.score}% illustrative match</p></>}
          </section>
          <span className="feature-icon">
            <Sparkles />
          </span>
          <h2>Potential isn’t a percentage.</h2>
          <p>
            Your match helps you understand a role. It doesn’t define what you
            can do.
          </p>
          <ul>
            <li>Required skills carry 60 points.</li>
            <li>Nice-to-haves add up to 20.</li>
            <li>Experience and location add 10 each.</li>
          </ul>
          <a href="#help">See the full scoring guide</a>
          <hr />
          <p className="fine-print">
            This is an educational demo. Use sample details, not sensitive
            personal information.
          </p>
        </aside>
      </div>
    </div>
  );
}
