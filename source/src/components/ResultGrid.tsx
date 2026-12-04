import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useMotion } from "./Motion";

export function ResultGrid({ children, list = false }: { children: ReactNode; list?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const previous = useRef(new Map<string, { x: number; y: number }>());
  const { enabled } = useMotion();
  useLayoutEffect(() => {
    const grid = root.current;
    if (!grid) return;
    const next = new Map<string, { x: number; y: number }>();
    for (const element of Array.from(grid.children) as HTMLElement[]) {
      const key = element.dataset.jobId;
      if (!key) continue;
      const position = { x: element.offsetLeft, y: element.offsetTop };
      const last = previous.current.get(key);
      next.set(key, position);
      if (enabled && last && (last.x !== position.x || last.y !== position.y)) {
        element.animate([{ translate: `${last.x - position.x}px ${last.y - position.y}px` }, { translate: "0 0" }], { duration: 240, easing: "cubic-bezier(.2,.8,.2,1)" });
      }
    }
    previous.current = next;
  });
  return <div className={`jobs-grid ${list ? "collection-list" : ""}`} ref={root}>{children}</div>;
}
