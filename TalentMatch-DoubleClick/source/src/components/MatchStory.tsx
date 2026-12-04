import { useEffect, useRef, useState } from "react";
import { Check, Layers, ScanLine, Bookmark } from "lucide-react";
import { useApp } from "../state/AppState";
import { useMotion } from "./Motion";
const chapters = [
  {
    title: "Find your signal.",
    copy: "Three sample sources. One clean feed. Duplicate listings disappear, so the opportunities stand out.",
    action: "Explore the feed",
    page: "search" as const,
    word: "DISCOVER",
    icon: Layers,
  },
  {
    title: "Know your strengths.",
    copy: "No mystery scores. See the skills you bring, the gaps you could close, and the reason behind every point.",
    action: "Build your profile",
    page: "profile" as const,
    word: "CONNECT",
    icon: ScanLine,
  },
  {
    title: "Make your move.",
    copy: "Keep the roles that feel right. Apply in the demo and follow every step in your own workspace.",
    action: "See saved roles",
    page: "saved" as const,
    word: "BELONG",
    icon: Bookmark,
  },
];
export function MatchStory() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { go } = useApp();
  const { enabled } = useMotion();
  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const section = root.current;
        if (!section || window.innerWidth <= 767) return;
        const rect = section.getBoundingClientRect(),
          travel = rect.height - window.innerHeight;
        const progress = Math.max(
          0,
          Math.min(1, -rect.top / Math.max(1, travel)),
        );
        section.style.setProperty("--story-progress", String(progress));
        setActive(Math.min(2, Math.floor(progress * 3)));
      });
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [enabled]);
  function jump(index: number) {
    setActive(index);
    if (enabled && root.current && window.innerWidth > 767) {
      const top = window.scrollY + root.current.getBoundingClientRect().top;
      window.scrollTo({
        top:
          top +
          ((root.current.offsetHeight - window.innerHeight) * (index + 0.2)) /
            3,
        behavior: "smooth",
      });
    }
  }
  const chapter = chapters[active];
  const Icon = chapter.icon;
  return (
    <section ref={root} className="match-story" aria-label="How matching works">
      <div className="story-pin">
        <div className="story-heading" data-reveal>
          <span className="eyebrow">FROM POSSIBILITY TO PROGRESS</span>
          <h2>
            A little less noise.
            <br />
            <em>A lot more you.</em>
          </h2>
        </div>
        <div className="story-layout">
          <div className={`story-visual chapter-${active}`} aria-hidden="true">
            <span className="story-cross cross-one">+</span>
            <span className="story-cross cross-two">+</span>
            <div className="signal-ring ring-one" />
            <div className="signal-ring ring-two" />
            <div className="signal-ring ring-three" />
            <div className="story-core" key={active}>
              <Icon size={52} strokeWidth={1} />
            </div>
            <span className="story-word" key={chapter.word}>
              {chapter.word}
            </span>
            <span className="story-stamp">
              <Check size={13} /> EVERY STEP, EXPLAINED
            </span>
          </div>
          <div className="story-copy">
            <div
              className="chapter-tabs"
              role="tablist"
              aria-label="Explore the matching steps"
            >
              {chapters.map((c, i) => (
                <button
                  role="tab"
                  key={c.word}
                  id={`step-tab-${i}`}
                  aria-controls="step-panel"
                  aria-selected={active === i}
                  tabIndex={active === i ? 0 : -1}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                      e.preventDefault();
                      const next =
                        (active + (e.key === "ArrowRight" ? 1 : 2)) % 3;
                      jump(next);
                      document.getElementById(`step-tab-${next}`)?.focus();
                    }
                  }}
                  onClick={() => jump(i)}
                >
                  {c.word.toLowerCase()}
                </button>
              ))}
            </div>
            <div
              key={active}
              className="chapter-content"
              id="step-panel"
              role="tabpanel"
              aria-labelledby={`step-tab-${active}`}
            >
              <span className="chapter-number">0{active + 1} / 03</span>
              <h3>{chapter.title}</h3>
              <p>{chapter.copy}</p>
              <button
                className="btn-primary-custom"
                data-magnetic
                onClick={() => go(chapter.page)}
              >
                {chapter.action}
              </button>
            </div>
            <div className="story-track" aria-hidden="true">
              <span />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
