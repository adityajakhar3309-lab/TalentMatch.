import { useRef, useLayoutEffect } from "react";
export function Counter({ value, animate }: { value: number; animate: boolean }) {
  const ref = useRef<HTMLSpanElement>(null),
    current = useRef(value);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const from = current.current,
      start = performance.now();
    let frame = 0;
    function tick(t: number) {
      const p = animate ? Math.min(1, (t - start) / 450) : 1;
      current.current = from + (value - from) * (1 - (1 - p) ** 3);
      el!.textContent = String(Math.round(current.current));
      if (p < 1) frame = requestAnimationFrame(tick);
    }
    tick(start);
    return () => cancelAnimationFrame(frame);
  }, [value, animate]);
  return <span ref={ref}>{value}</span>;
}
