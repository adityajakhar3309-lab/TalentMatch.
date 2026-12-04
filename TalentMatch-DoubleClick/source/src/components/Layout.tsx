import {
  Search,
  Bookmark,
  LayoutDashboard,
  Briefcase,
  UserRound,
  CircleHelp,
  Moon,
  Pause,
  Play,
  Sun,
  ChevronDown,
  Menu,
  X,
  House,
  Check,
  TriangleAlert,
} from "lucide-react";
import { useState, useRef, useLayoutEffect, type ReactNode } from "react";
import { useApp } from "../state/AppState";
import type { Page } from "../services/schema";
import { Logo } from "./UI";
import { useMotion } from "./Motion";
export function Layout({ children }: { children: ReactNode }) {
  const {
    page,
    go,
    prefs,
    updatePrefs,
    profile,
    notice,
    dismiss,
    applications,
    errors,
    failed,
    reloadSources,
  } = useApp();
  const { enabled, reduced, toggle } = useMotion();
  const [mobile, setMobile] = useState(false);
  const [compact, setCompact] = useState(() => { try { return localStorage.getItem("tm-compact") === "yes"; } catch { return false; } });
  function toggleRail() {
    setCompact(!compact);
    try { localStorage.setItem("tm-compact", compact ? "no" : "yes"); } catch { /* Storage may be unavailable. */ }
  }
  const nav = useRef<HTMLElement>(null);
  const account = useRef<HTMLDetailsElement>(null);
  useLayoutEffect(() => {
    if (account.current) account.current.open = false;
    const menu = nav.current;
    const active = menu?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!menu || !active) { menu?.style.setProperty("--active-opacity", "0"); return; }
    const measure = () => {
      menu.style.setProperty("--active-top", active.offsetTop + "px");
      menu.style.setProperty("--active-height", active.offsetHeight + "px");
      menu.style.setProperty("--active-opacity", "1");
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(menu);
    observer.observe(active);
    return () => observer.disconnect();
  }, [page, prefs.role, compact, mobile]);
  const links: {
    id: Page;
    label: string;
    icon: typeof Search;
    count?: number;
  }[] =
    prefs.role === "applicant"
      ? [
          { id: "search", label: "Discover jobs", icon: Search },
          {
            id: "saved",
            label: "Saved jobs",
            icon: Bookmark,
            count: prefs.saved.length,
          },
          { id: "applications", label: "My applications", count: applications.filter(a => a.candidateId === "you").length, icon: Briefcase },
          { id: "profile", label: "My profile", icon: UserRound },
        ]
      : [
          {
            id: "recruiter",
            label: "Recruiter dashboard",
            icon: LayoutDashboard,
          },
          { id: "search", label: "Explore listings", icon: Search },
        ];
  return (
    <>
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
      <aside className={`sidebar ${compact ? "rail" : ""} ${mobile ? "mobile-open" : ""}`}>
        <button
          className="logo-button"
          onClick={() => go("home")}
          aria-label="TalentMatch home"
        >
          <Logo small={compact && !mobile} />
        </button>
        <button
          className="mobile-close icon-button"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        >
          <X />
        </button>
        <div className="workspace-label">YOUR WORKSPACE</div>
        <label className="role-switch">
          <span className="role-icon">
            <UserRound size={17} />
          </span>
          <select
            aria-label="Workspace role"
            value={prefs.role}
            onChange={(e) => {
              const role = e.target.value as "applicant" | "recruiter";
              updatePrefs({ role });
              go(role === "recruiter" ? "recruiter" : "search");
              setMobile(false);
            }}
          >
            <option value="applicant">Job applicant</option>
            <option value="recruiter">Recruiter</option>
          </select>
          <ChevronDown size={15} />
        </label>
        <nav ref={nav} aria-label="Main navigation">
          {links.map(({ id, label, icon: Icon, count }) => (
            <a
              href={`#${id}`}
              title={label} aria-label={label}
              key={id}
              className={page === id ? "active" : ""}
              aria-current={page === id ? "page" : undefined}
              onClick={() => setMobile(false)}
            >
              <Icon size={19} />
              <span className="nav-label">{label}</span>
              {count !== undefined && <span className="nav-count">{count}</span>}
            </a>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-icon">✦</span>
            <strong>
              Your next chapter
              <br />
              starts with your skills.
            </strong>
            <p>A little clarity goes a long way.</p>
            <button onClick={() => go("profile")}>Update your profile</button>
          </div>
          <a href="#home" onClick={() => setMobile(false)}>
            <House size={17} /> Welcome
          </a>
          <a href="#help" onClick={() => setMobile(false)}>
            <CircleHelp size={17} /> How TalentMatch works
          </a>
          <div className="user-row">
            <span className="avatar">
              {profile?.name
                .split(" ")
                .map((s) => s[0])
                .slice(0, 2)
                .join("") || "TM"}
            </span>
            <div>
              <strong>{profile?.name || "Your workspace"}</strong>
              <small>Local demo account</small>
            </div>
          </div>
        </div>
      </aside>
      <div className={`app-shell ${compact ? "with-rail" : ""}`}>
        <div className="reading-progress" aria-hidden="true" />
        <header className="topbar">
          <div className="d-flex align-items-center gap-3">
            <button
              className="mobile-menu icon-button"
              aria-label="Open navigation"
              onClick={() => setMobile(true)}
            >
              <Menu size={21} />
            </button>
            <button className="icon-button rail-toggle" aria-label={compact ? "Expand sidebar" : "Collapse sidebar"} onClick={toggleRail}><Menu size={18}/></button>
            <span className="breadcrumb">
              Workspace <span>/</span>{" "}
              <strong>
                {page === "home"
                  ? "Welcome"
                  : page === "search"
                    ? "Discover jobs"
                    : page === "saved"
                      ? "Saved jobs"
                      : page === "profile"
                        ? "My profile"
                        : page === "applications"
                          ? "My applications"
                          : page === "recruiter"
                            ? "Recruiter dashboard"
                            : "Help & settings"}
              </strong>
            </span>
          </div>
          <div className="topbar-actions">
            <button
              className="icon-button"
              disabled={reduced}
              onClick={toggle}
              aria-label={
                reduced
                  ? "Reduced motion enabled"
                  : enabled
                    ? "Pause all motion"
                    : "Resume motion"
              }
              title={
                reduced
                  ? "System reduced motion is enabled"
                  : enabled
                    ? "Pause all motion"
                    : "Resume motion"
              }
            >
              {enabled ? <Pause size={17} /> : <Play size={17} />}
            </button>
            <span className="demo-label">SAMPLE DATA</span>
            <button
              className="icon-button"
              aria-label={`Switch to ${prefs.theme === "light" ? "dark" : "light"} theme`}
              onClick={() =>
                updatePrefs({
                  theme: prefs.theme === "light" ? "dark" : "light",
                })
              }
            >
              {prefs.theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <details className="account-menu" ref={account} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false; }} onKeyDown={e => { if (e.key === "Escape") { e.currentTarget.open = false; e.currentTarget.querySelector("summary")?.focus(); } }}>
              <summary className="avatar small" aria-label="Account options">{profile?.name.slice(0, 1) || "T"}</summary>
              <div><strong>{profile?.name || "Your workspace"}</strong><a href="#profile">My profile</a><a href="#help">Help &amp; settings</a></div>
            </details>
          </div>
        </header>
        <main id="main" tabIndex={-1}>
          {errors.map((e) => (
            <div key={e} className="alert-bar error" role="alert">
              <TriangleAlert size={18} />
              {e}
            </div>
          ))}
          {failed.length > 0 && (
            <div className="alert-bar" role="alert">
              Some sources could not load: {failed.join(", ")}. Available jobs
              are still shown.
              <button onClick={() => void reloadSources()}>
                Retry sources
              </button>
            </div>
          )}
          {children}
        </main>
        <footer className="app-footer">
          <span>TalentMatch · A clearer path to your next role.</span>
          <span>
            Fictional jobs. Explainable scores.{" "}
            <a href="#help">Know the limits</a>
          </span>
        </footer>
      </div>
      {notice && (
        <div className="toast-message" role="status">
          <Check size={19} />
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
    </>
  );
}
