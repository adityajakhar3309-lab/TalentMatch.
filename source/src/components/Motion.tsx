import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useApp } from "../state/AppState";
const MotionContext = createContext({
  enabled: false,
  reduced: false,
  toggle: () => {},
});
export const useMotion = () => useContext(MotionContext);
export function Motion({ children }: { children: ReactNode }) {
  const { page } = useApp();
  const [reduced, setReduced] = useState(
    () =>
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
  );
  const [paused, setPaused] = useState(false);
  const enabled = !reduced && !paused;
  useEffect(() => {
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!media) return;
    const change = () => setReduced(media.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.motion = enabled ? "on" : "off";
    if (!enabled) return;
    let frame = 0;
    let target: HTMLElement | null = null;
    const root = document.documentElement;
    const progress = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = root.scrollHeight - window.innerHeight;
        root.style.setProperty(
          "--reading",
          String(max > 0 ? window.scrollY / max : 0),
        );
      });
    };
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.08 },
    );
    const register = () =>
      document
        .querySelectorAll("[data-reveal]:not([data-observed])")
        .forEach((element, i) => {
          element.setAttribute("data-observed", "true");
          (element as HTMLElement).style.setProperty(
            "--stagger",
            `${Math.min(i % 5, 4) * 75}ms`,
          );
          observer.observe(element);
        });
    register();
    const mutations = new MutationObserver(register);
    mutations.observe(document.getElementById("main") || document.body, {
      childList: true,
      subtree: true,
    });
    const clear = () => {
      if (target) {
        target.style.setProperty("--mx", "0px");
        target.style.setProperty("--my", "0px");
        target = null;
      }
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const next = (event.target as Element).closest<HTMLElement>(
        "[data-magnetic]",
      );
      if (next !== target) clear();
      if (!next) return;
      target = next;
      const rect = next.getBoundingClientRect();
      next.style.setProperty(
        "--mx",
        `${(event.clientX - rect.left - rect.width / 2) * 0.1}px`,
      );
      next.style.setProperty(
        "--my",
        `${(event.clientY - rect.top - rect.height / 2) * 0.14}px`,
      );
    };
    window.addEventListener("scroll", progress, { passive: true });
    window.addEventListener("resize", progress);
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", clear);
    progress();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      mutations.disconnect();
      window.removeEventListener("scroll", progress);
      window.removeEventListener("resize", progress);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", clear);
      clear();
      document
        .querySelectorAll("[data-observed]")
        .forEach((e) => e.removeAttribute("data-observed"));
    };
  }, [enabled, page]);
  return (
    <MotionContext.Provider
      value={{ enabled, reduced, toggle: () => setPaused((p) => !p) }}
    >
      {children}
    </MotionContext.Provider>
  );
}
