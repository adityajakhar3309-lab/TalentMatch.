import { useEffect, useRef } from "react";
import { useMotion } from "./Motion";
import "../styles/cinema.css";

export function Cinema() {
  const root = useRef<HTMLDivElement>(null);
  const { enabled } = useMotion();
  useEffect(() => {
    const stage = root.current;
    if (!stage || !enabled) return;
    let frame = 0;
    const draw = () => {
      frame = 0;
      const bounds = stage.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - bounds.top) / (bounds.height + innerHeight)));
      stage.style.setProperty("--travel", p.toFixed(4));
      stage.style.setProperty("--join", String(Math.max(0, 1 - p * 2)));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { schedule(); window.addEventListener("scroll", schedule, { passive: true }); }
      else window.removeEventListener("scroll", schedule);
    });
    observer.observe(stage);
    window.addEventListener("resize", schedule);
    return () => { observer.disconnect(); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); cancelAnimationFrame(frame); stage.style.removeProperty("--travel"); stage.style.removeProperty("--join"); };
  }, [enabled]);
  return <div className="studio-story" ref={root}>
    <img className="studio-frame" src="/images/studio.jpg" loading="lazy" decoding="async" alt="Two colleagues working together in a sunlit design studio" />
    <div className="studio-caption">
      <h2 id="tb-heading"><span>Experience</span> <em>meets</em><br/><span>opportunity.</span></h2>
      <p>Your skills, in context.</p>
      <a href="#profile">Explore your skills profile <span aria-hidden="true">↗</span></a>
    </div>
  </div>;
}
