import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useMotion } from "./Motion";
const heading = "Great talent gets lost in a fragmented job search.";
const description =
  "When every opportunity lives on a different job board, the same listing appears again and again. Requirements are hard to compare. Applications disappear into scattered tabs, while promising candidates struggle to understand where their skills fit.";
const ending =
  "Without a clear view of the match, your next opportunity is harder to find than it should be.";
export function SearchNarrative() {
  const root = useRef<HTMLElement>(null);
  const { enabled } = useMotion();
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = root.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        setProgress(
          Math.round(
            Math.max(
              0,
              Math.min(
                1,
                -rect.top / Math.max(1, rect.height - window.innerHeight),
              ),
            ) * 100,
          ),
        );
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
  const amount = enabled ? progress : 100;
  const reveal = (text: string, start: number, end: number) => {
    const words = text.split(" ");
    const revealed = Math.round(
      Math.max(0, Math.min(1, (amount - start) / (end - start))) * words.length,
    );
    return (
      <>
        {words.map((word, index) => (
          <span
            aria-hidden="true"
            className={
              index === revealed - 1
                ? "lit reading-word"
                : index < revealed
                  ? "lit"
                  : ""
            }
            key={index}
          >
            {word}{" "}
          </span>
        ))}
      </>
    );
  };
  return (
    <section
      className="ref-narrative"
      ref={root}
      id="search-problem"
      aria-label="The job search problem"
    >
      <div className="ref-narrative-pin">
        <div className="ref-narrative-top">
          <span>
            <i /> [01 // THE JOB SEARCH PROBLEM]
          </span>
          <span>SCRUB: {amount}%</span>
        </div>
        <div className="ref-narrative-copy">
          <h2 aria-label={heading}>{reveal(heading, 0, 28)}</h2>
          <p aria-label={description}>{reveal(description, 28, 78)}</p>
          <p className="ref-narrative-end" aria-label={ending}>
            {reveal(ending, 78, 100)}
          </p>
        </div>
        <div className="ref-narrative-bottom">
          <span>SCROLL TO ADVANCE NARRATIVE</span>
          <button
            onClick={() =>
              document
                .getElementById("matching-architecture")
                ?.scrollIntoView({ behavior: enabled ? "smooth" : "instant" })
            }
          >
            NEXT: THE CONNECTION <ChevronDown size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
