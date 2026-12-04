import { Counter } from "./Counter";
import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  type RefObject,
} from "react";
import { Check, Plus, Pause, Play } from "lucide-react";
import { useMotion } from "./Motion";
import { scoreMatch } from "../services/scoring";
import { demoProfile } from "../data/fixtures";
import { SkillTelemetry } from "./SkillTelemetry";
import type { Job } from "../services/schema";
import "../styles/phase-two.css";

function useVisible(ref: RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let inside = false;
    const sync = () => setVisible(inside && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        inside = entry.isIntersecting;
        sync();
      },
      { threshold: 0.08 },
    );
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [ref]);
  return visible;
}
export function TypographyField() {
  const root = useRef<HTMLDivElement>(null),
    active = useVisible(root);
  const { enabled } = useMotion();
  useEffect(() => {
    if (!active || !enabled || !root.current) return;
    const rows = Array.from(
      root.current.querySelectorAll<HTMLElement>(".type-track"),
    );
    let frame = 0,
      last = performance.now(),
      prev = window.scrollY,
      velocity = 0;
    if (!rows.every((row) => typeof row.animate === "function")) return;
    const animations = rows.map((row, i) =>
      row.animate(
        [{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }],
        {
          duration: [76000, 55000, 42000][i],
          iterations: Infinity,
          direction: i === 0 ? "normal" : "reverse",
        },
      ),
    );
    function tick(now: number) {
      const dt = Math.max(1, Math.min(100, now - last)),
        y = window.scrollY;
      velocity +=
        (Math.max(-4, Math.min(4, (y - prev) / dt)) - velocity) *
        (1 - Math.exp(-dt / 180));
      animations.forEach(
        (a, i) => (a.playbackRate = 1 + velocity * (i === 1 ? -0.42 : 0.4)),
      );
      last = now;
      prev = y;
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      animations.forEach((a) => a.cancel());
    };
  }, [active, enabled]);
  return (
    <div className="type-field" ref={root} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className={"type-plane plane-" + i}>
          <div className="type-track">
            {[0, 1].map((n) => (
              <span key={n}>TALENT MATCH　 TALENT MATCH　</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
const roles = [
  [
    "Frontend Engineer",
    2,
    4,
    ["React", "TypeScript", "CSS", "Next.js"],
    ["Testing", "Figma"],
  ],
  [
    "ML Engineer",
    3,
    5,
    ["Python", "PyTorch", "TensorFlow", "Machine Learning"],
    ["Docker", "SQL"],
  ],
  [
    "Backend Engineer",
    2,
    5,
    ["Node.js", "PostgreSQL", "APIs", "Docker"],
    ["Testing", "TypeScript"],
  ],
  [
    "DevOps Engineer",
    3,
    5,
    ["Docker", "Kubernetes", "AWS", "Terraform"],
    ["Python", "Git"],
  ],
  [
    "Full Stack Engineer",
    3,
    6,
    ["React", "TypeScript", "Node.js", "SQL"],
    ["Docker", "CSS"],
  ],
] as const;
export function LiveRoles({
  job,
  skills,
  onSkills,
}: {
  job: Job;
  skills: string[];
  onSkills: (s: string[]) => void;
}) {
  const panel = useRef<HTMLDivElement>(null),
    tagBox = useRef<HTMLDivElement>(null);
  const { enabled } = useMotion(),
    visible = useVisible(panel);
  const [index, setIndex] = useState(0),
    [paused, setPaused] = useState(false),
    [out, setOut] = useState(false);
  const elapsed = useRef(0);
  const positions = useRef(new Map<string, DOMRect>());
  const change = (next: number) => {
    const map = new Map<string, DOMRect>();
    tagBox.current
      ?.querySelectorAll("button")
      .forEach((b) =>
        map.set(b.textContent!.trim(), b.getBoundingClientRect()),
      );
    positions.current = map;
    setIndex(next);
    setOut(false);
  };
  const [title, min, max, required, nice] = roles[index],
    score = scoreMatch(
      { ...demoProfile, skills },
      {
        ...job,
        title,
        minYears: min,
        requiredSkills: [...required],
        niceSkills: [...nice],
      },
    );
  useEffect(() => {
    if (!enabled || !visible || paused) return;
    const start = performance.now();
    const progress = panel.current
      ?.querySelector(".role-clock")
      ?.animate?.([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
        duration: 5000,
        iterations: Infinity,
      });
    if (progress) progress.currentTime = elapsed.current % 5000;
    let lastRole = Math.floor(elapsed.current / 5000);
    let timer: ReturnType<typeof setTimeout>;
    function advance() {
      const time = elapsed.current + performance.now() - start;
      const slot = Math.floor(time / 5000);
      if (slot !== lastRole) {
        change(slot % roles.length);
        lastRole = slot;
      }
      const phase = time % 5000;
      setOut(phase >= 4810);
      timer = setTimeout(
        advance,
        Math.max(1, (phase < 4810 ? 4810 : 5000) - phase),
      );
    }
    advance();
    return () => {
      progress?.cancel();
      elapsed.current += performance.now() - start;
      clearTimeout(timer);
      setOut(false);
    };
  }, [enabled, visible, paused]);
  useLayoutEffect(() => {
    if (!enabled) return;
    const animations: Animation[] = [];
    tagBox.current?.querySelectorAll("button").forEach((b, i) => {
      const before = positions.current.get(b.textContent!.trim()),
        after = b.getBoundingClientRect();
      if (typeof b.animate === "function")
        animations.push(
          b.animate(
            [
              {
                transform: before
                  ? "translate(" +
                    (before.x - after.x) +
                    "px," +
                    (before.y - after.y) +
                    "px)"
                  : "scale(.7)",
                opacity: before ? 1 : 0,
              },
              { transform: "none", opacity: 1 },
            ],
            {
              duration: 350,
              delay: before ? 0 : i * 25,
              easing: "cubic-bezier(.2,.8,.25,1)",
            },
          ),
        );
    });
    return () => animations.forEach((a) => a.cancel());
  }, [index, enabled]);
  return (
    <div
      ref={panel}
      className={"ref-live-panel role-stage " + (out ? "role-exit" : "")}
    >
      <div className="ref-live-top" style={{ position: "relative" }}>
        <i
          className="role-clock"
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: -1,
            left: 0,
            width: "100%",
            height: 1,
            background: "#91dcf9",
            opacity: 0.45,
            transform: "scaleX(0)",
            transformOrigin: "left",
          }}
        />
        <span>
          <i /> LIVE MATCH EXPLORER
        </span>
        <span>SIMULATED ANALYTICS</span>
      </div>
      <div className="role-controls">
        <label>
          Sample role
          <select
            value={index}
            onChange={(e) => {
              setPaused(true);
              change(Number(e.target.value));
            }}
          >
            {roles.map(([name], i) => (
              <option value={i} key={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <button
          disabled={!enabled}
          aria-label={paused ? "Resume role rotation" : "Pause role rotation"}
          onClick={() => {
            if (paused) elapsed.current = index * 5000;
            setPaused(!paused);
          }}
        >
          {paused ? <Play size={16} /> : <Pause size={16} />}
        </button>
      </div>
      <div className="ref-live-title">
        <div>
          <div className="role-mask">
            <h3 key={title}>{title}</h3>
          </div>
          <p>
            Required experience ·{" "}
            <Counter value={min} animate={enabled && visible} />–
            <Counter value={max} animate={enabled && visible} /> years
          </p>
        </div>
        <span className="ref-live-score">
          <Counter value={score.score} animate={enabled && visible} />
          <small>%</small>
        </span>
      </div>
      <p className="ref-skill-label">
        <Counter value={required.length} animate={enabled && visible} />{" "}
        required skills · choose the skills you bring
      </p>
      <div className="ref-skills" ref={tagBox}>
        {[...required, ...nice].map((skill) => (
          <button
            key={skill}
            data-leaving={
              out &&
              !(
                roles[(index + 1) % roles.length][3] as readonly string[]
              ).includes(skill) &&
              !(
                roles[(index + 1) % roles.length][4] as readonly string[]
              ).includes(skill)
            }
            aria-pressed={skills.includes(skill)}
            className={skills.includes(skill) ? "selected" : ""}
            onClick={() => {
              setPaused(true);
              onSkills(
                skills.includes(skill)
                  ? skills.filter((s) => s !== skill)
                  : [...skills, skill],
              );
            }}
          >
            {skills.includes(skill) ? <Check size={13} /> : <Plus size={13} />}{" "}
            {skill}
          </button>
        ))}
      </div>
      <SkillTelemetry
        skills={required}
        role={index}
        running={enabled && visible && !paused}
      />
      <p className="ref-live-status" aria-live={paused ? "polite" : "off"}>
        {score.score}% illustrative match
      </p>
      <button className="ref-glass-button" onClick={() => window.location.assign("./profile-workspace/index.html")}>
        Build my own profile
      </button>
      <small className="ref-live-caption">
        Illustrative profile · 2 years’ experience · Bengaluru
      </small>
    </div>
  );
}
export function useClosingScene(ref: RefObject<HTMLElement | null>) {
  const { enabled } = useMotion();
  useEffect(() => {
    const footer = ref.current;
    if (!footer || !enabled) return;
    const home = footer.closest<HTMLElement>(".reference-home");
    if (!home) return;
    let frame = 0,
      top = 0;
    const draw = () => {
      frame = 0;
      const p = Math.max(
        0,
        Math.min(
          1,
          (window.scrollY + window.innerHeight - top) /
            Math.min(window.innerHeight, footer.offsetHeight),
        ),
      );
      home.style.setProperty("--closing", String(p));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const measure = () => {
      top = footer.getBoundingClientRect().top + window.scrollY;
      schedule();
    };
    const ro = new ResizeObserver(measure);
    ro.observe(home);
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      home.style.removeProperty("--closing");
    };
  }, [ref, enabled]);
}
