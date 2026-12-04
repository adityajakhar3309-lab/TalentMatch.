import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Menu,
  Pause,
  Play,
  X,
  Layers,
  Code2,
  Cloud,
} from "lucide-react";
import { useApp } from "../state/AppState";
import { useMotion } from "../components/Motion";
import { InfinityLoop } from "../components/InfinityLoop";
import { SearchNarrative } from "../components/SearchNarrative";
import { TalentBlueprint } from "../components/TalentBlueprint";
import {
  LiveRoles,
  TypographyField,
  useClosingScene,
} from "../components/PhaseTwo";
import "../styles/reference.css";
function TalentSymbol() {
  return (
    <svg
      width="24"
      height="20"
      viewBox="0 0 32 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M14 3 3 9 1 16 6 22 14 3Zm1 1L9 23h7V4Zm3 0v19h7L18 4Zm2-1 8 19 3-6-2-7-9-6Z" />
    </svg>
  );
}
function Brand() {
  return (
    <span className="ref-brand">
      <TalentSymbol />
      <strong>
        talent<span>_match</span>
      </strong>
    </span>
  );
}
export default function Home() {
  const {
    go,
    updatePrefs,
    jobs,
    prefs,
    notice,
    dismiss,
    errors,
    failed,
    reloadSources,
    notify,
  } = useApp();
  const { enabled, reduced, toggle } = useMotion();
  const [menu, setMenu] = useState(false),
    [dropdown, setDropdown] = useState<"features" | "architecture" | null>(
      null,
    ),
    [skills, setSkills] = useState(["React", "TypeScript"]),
    [source, setSource] = useState("Launchpad");
  const menuButton = useRef<HTMLButtonElement>(null);
  const job = jobs.find((j) => j.jobId === "j1") || jobs[0];
  const footer = useRef<HTMLElement>(null);
  useClosingScene(footer);
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenu(false);
        setDropdown(null);
        menuButton.current?.focus();
      }
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, []);
  const jump = (id: string) => {
    setMenu(false);
    setDropdown(null);
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: enabled ? "smooth" : "instant" });
  };
  const enter = (role: "applicant" | "recruiter") => {
    updatePrefs({ role });
    go(role === "applicant" ? "search" : "recruiter");
  };
  async function copySkills() {
    try {
      await navigator.clipboard.writeText(skills.join(", "));
      notify("Skills copied. Add them to your profile to see your matches.");
    } catch {
      notify(`Your skills: ${skills.join(", ") || "No skills selected yet"}`);
    }
  }
  return (
    <div className="reference-home">
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Skip to content
      </a>
      <header className="ref-header">
        <div className="ref-nav">
          <button
            className="ref-logo-button"
            aria-label="TalentMatch home"
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: enabled ? "smooth" : "instant",
              })
            }
          >
            <Brand />
          </button>
          <nav className="ref-desktop-nav" aria-label="Landing navigation">
            <div className="ref-nav-item">
              <button
                aria-expanded={dropdown === "features"}
                onClick={() =>
                  setDropdown(dropdown === "features" ? null : "features")
                }
              >
                Features <ChevronDown size={13} />
              </button>
              {dropdown === "features" && (
                <div className="ref-dropdown">
                  <button onClick={() => enter("applicant")}>
                    Discover jobs
                  </button>
                  <button onClick={() => go("saved")}>
                    Saved opportunities
                  </button>
                  <button onClick={() => go("applications")}>
                    My applications
                  </button>
                  <button onClick={() => enter("recruiter")}>
                    Recruiter dashboard
                  </button>
                </div>
              )}
            </div>
            <div className="ref-nav-item">
              <button
                aria-expanded={dropdown === "architecture"}
                onClick={() =>
                  setDropdown(
                    dropdown === "architecture" ? null : "architecture",
                  )
                }
              >
                How it works <ChevronDown size={13} />
              </button>
              {dropdown === "architecture" && (
                <div className="ref-dropdown">
                  <button onClick={() => jump("matching-architecture")}>
                    Matching architecture
                  </button>
                  <button onClick={() => jump("live-match")}>
                    Live match explorer
                  </button>
                  <button onClick={() => go("help")}>
                    Scoring documentation
                  </button>
                </div>
              )}
            </div>
          </nav>
          <div className="ref-nav-right">
            <div className="ref-command">
              <label>
                <span className="visually-hidden">Choose workspace role</span>
                <select
                  value={prefs.role}
                  onChange={(e) =>
                    updatePrefs({
                      role: e.target.value as "applicant" | "recruiter",
                    })
                  }
                >
                  <option value="applicant">Applicant</option>
                  <option value="recruiter">Recruiter</option>
                </select>
              </label>
              <span>React · TypeScript · Git</span>
              <button onClick={copySkills}>Copy</button>
            </div>
            <button className="ref-get-started" onClick={() => go("profile")}>
              Get Started
            </button>
            <button
              ref={menuButton}
              className="ref-menu-button"
              aria-label={
                menu ? "Close Navigation Menu" : "Open Navigation Menu"
              }
              aria-expanded={menu}
              aria-controls="ref-mobile-navigation"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {menu && (
          <nav
            id="ref-mobile-navigation"
            className="ref-mobile-menu"
            aria-label="Mobile navigation"
          >
            <button onClick={() => enter("applicant")}>Discover jobs</button>
            <button onClick={() => jump("matching-architecture")}>
              How matching works
            </button>
            <button onClick={() => go("profile")}>My profile</button>
            <button onClick={() => enter("recruiter")}>
              Recruiter dashboard
            </button>
            <button onClick={() => go("help")}>Help & settings</button>
          </nav>
        )}
      </header>
      <main id="main" tabIndex={-1}>
        <section className="ref-hero" aria-label="Welcome to TalentMatch">
          <div className="ref-stars" aria-hidden="true">
            {Array.from({ length: 11 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: `${(i * 37 + 17) % 97}%`,
                  top: `${(i * 29 + 11) % 90}%`,
                  animationDelay: `${i * 0.7}s`,
                }}
              />
            ))}
          </div>
          <InfinityLoop />
          <div className="ref-hero-grid">
            <div className="ref-headline">
              <button className="ref-eyebrow" onClick={() => go("help")}>
                <i />
                Three sources · One search · Every match explained
              </button>
              <h1>
                <span className="ref-headline-line">A clear match</span>
                <br />
                <span className="ref-headline-line">for your skills</span>
                <br />
                <span>
                  <span className="ref-headline-line">and your</span>
                  <br />
                  <span className="ref-headline-line">next chapter.</span>
                </span>
              </h1>
            </div>
            <div className="ref-hero-description">
              <p>
                A single place for tech opportunities and transparent skill
                matching, built around the strengths you already have and the
                possibilities ahead. Explore sample roles, understand your fit,
                and take your next step.
              </p>
              <div className="ref-hero-actions">
                <button
                  className="ref-solid-button"
                  onClick={() => enter("applicant")}
                >
                  Find opportunities
                </button>
                <button className="ref-glass-button" onClick={() => go("help")}>
                  How matching works
                </button>
              </div>
            </div>
          </div>
          <button className="ref-demo-pill" onClick={() => jump("live-match")}>
            <TalentSymbol />
            <span>Get started with demo</span>
            <span className="ref-pill-icon">
              <ChevronUp size={16} />
            </span>
          </button>
          <button
            className="ref-motion-control"
            disabled={reduced}
            aria-label={
              reduced
                ? "Reduced motion enabled"
                : enabled
                  ? "Pause animations"
                  : "Resume animations"
            }
            onClick={toggle}
          >
            {enabled ? <Pause size={13} /> : <Play size={13} />}
            <span>
              {reduced
                ? "Reduced motion"
                : enabled
                  ? "Pause motion"
                  : "Resume motion"}
            </span>
          </button>
        </section>
        {(errors.length > 0 || failed.length > 0) && (
          <div className="ref-alerts">
            {errors.map((error) => (
              <p role="alert" key={error}>
                {error}
              </p>
            ))}
            {failed.length > 0 && (
              <p role="alert">
                Some sample sources could not load: {failed.join(", ")}.{" "}
                <button onClick={() => void reloadSources()}>
                  Retry sources
                </button>
              </p>
            )}
          </div>
        )}
        <SearchNarrative />
        <TalentBlueprint />
        <section className="ref-updates" id="live-match">
          <TypographyField />
          <div className="ref-section-intro" data-reveal>
            <span className="ref-eyebrow">
              <i />
              Your skills · Your opportunities
            </span>
            <h2>
              One clear connection
              <br />
              for your next chapter.
            </h2>
            <p>
              Combine sample listings from three sources, remove the repeats,
              and see how every role matches your skills—with the reasoning
              visible, every step of the way.
            </p>
            <div className="ref-intro-links">
              <button onClick={() => go("profile")}>
                Build your skills profile
              </button>
              <button onClick={() => go("help")}>
                Explore the scoring guide
              </button>
            </div>
          </div>
          <div className="ref-demo-grid">
            <div className="ref-source-demo" data-reveal>
              <span className="ref-eyebrow">
                <i />
                Connect & discover
              </span>
              <h3>One workspace for every opportunity.</h3>
              <div className="ref-source-network">
                <svg viewBox="0 0 500 260" fill="none" aria-hidden="true">
                  <path
                    d="M70 55 H120 Q145 55 160 100 L170 130 H250 M430 55 H380 Q355 55 340 100 L330 130 H250 M250 220 V130"
                    stroke="#718cab"
                    strokeWidth="1.5"
                  />
                  <path
                    className="ref-network-flow"
                    d="M70 55 H120 Q145 55 160 100 L170 130 H250 M430 55 H380 Q355 55 340 100 L330 130 H250 M250 220 V130"
                    stroke="#b4ddff"
                    strokeWidth="2"
                    strokeDasharray="20 300"
                  />
                </svg>
                {[
                  { name: "Launchpad", icon: Layers },
                  { name: "DevBoard", icon: Code2 },
                  { name: "CareerCloud", icon: Cloud },
                ].map(({ name, icon: Icon }, i) => (
                  <button
                    className={`ref-source-node node-${i} ${source === name ? "active" : ""}`}
                    key={name}
                    aria-pressed={source === name}
                    onClick={() => setSource(name)}
                  >
                    <span>
                      <Icon size={26} />
                    </span>
                    {name}
                  </button>
                ))}
                <span className="ref-network-hub">
                  talent<span>_match</span>
                </span>
              </div>
              <p className="ref-source-description" aria-live="polite">
                {source}:{" "}
                {jobs.filter((j) => j.sources.includes(source)).length} sample
                roles connected to your combined feed.
              </p>
              <div className="ref-skill-command">
                <span>{skills.join(" · ") || "Choose your skills"}</span>
                <button aria-label="Copy selected skills" onClick={copySkills}>
                  <Copy size={13} />
                  Copy
                </button>
              </div>
              <p className="ref-source-hint">
                ✓ Duplicates merged. Original sources preserved.
                <br />
                Your profile. Your saved roles. Your next move.
              </p>
            </div>
            {job ? (
              <LiveRoles
                job={job}
                skills={skills}
                onSkills={setSkills}
              />
            ) : (
              <p role="status">Loading sample opportunities…</p>
            )}
          </div>
        </section>
      </main>
      <footer className="ref-footer" ref={footer}>
        <div className="ref-footer-grid">
          <div className="ref-footer-about">
            <Brand />
            <p>
              TalentMatch brings tech opportunities and clear skill matching
              into one workspace. Find your fit. Understand your strengths. Take
              your next step.
            </p>
          </div>
          <div>
            <h4>HOW IT WORKS</h4>
            <button onClick={() => enter("applicant")}>Discover jobs</button>
            <button onClick={() => go("profile")}>Skills profile</button>
            <button onClick={() => go("help")}>Match scoring</button>
          </div>
          <div>
            <h4>YOUR WORKSPACE</h4>
            <button onClick={() => go("saved")}>Saved jobs</button>
            <button onClick={() => go("applications")}>Applications</button>
            <button onClick={() => enter("recruiter")}>Recruiter view</button>
          </div>
          <div>
            <h4>RESOURCES</h4>
            <button onClick={() => go("help")}>Help & privacy</button>
            <button onClick={() => jump("live-match")}>Live demo</button>
          </div>
        </div>
        <div className="ref-footer-bottom">
          <span>TalentMatch — Educational sample-data application</span>
          <div>
            <button onClick={() => go("help")}>Scoring guide</button>
            <button onClick={() => go("help")}>Data & settings</button>
            <span className="ref-local-badge">
              LOCAL <strong>by design</strong>
            </span>
          </div>
        </div>
        <div className="ref-footer-word" aria-hidden="true">
          TALENT_MATCH
        </div>
      </footer>
      {notice && (
        <div className="toast-message" role="status">
          <Check size={18} />
          <span>{notice}</span>
          <button
            className="icon-button"
            aria-label="Dismiss notification"
            onClick={dismiss}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
