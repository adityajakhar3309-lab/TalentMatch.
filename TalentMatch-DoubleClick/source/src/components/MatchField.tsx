import { useEffect, useRef, useState } from "react";
import { Activity, Pause, Play, Radio } from "lucide-react";
import { useMotion } from "./Motion";
export function MatchField({ score }: { score: number }) {
  const canvas = useRef<HTMLCanvasElement>(null),
    scoreRef = useRef(score),
    pulse = useRef(0);
  const { enabled, reduced, toggle } = useMotion();
  const [pulses, setPulses] = useState(0);
  useEffect(() => {
    scoreRef.current = score;
    pulse.current = 1;
  }, [score]);
  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    const ctx = surface.getContext("2d");
    if (!ctx) return;
    let frame = 0,
      width = 500,
      height = 500,
      time = 0,
      last = 0,
      visible = true,
      inView = true;
    const pointer = { x: -999, y: -999 };
    const points = Array.from({ length: 54 }, (_, i) => ({
      angle: i * 2.39996,
      radius: 0.14 + (i % 9) * 0.033,
      speed: 0.08 + (i % 5) * 0.015,
    }));
    const draw = (stamp: number) => {
      const elapsed = Math.min((stamp - last) / 1000, 0.035);
      last = stamp;
      if (enabled) time += elapsed;
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2,
        cy = height / 2,
        unit = Math.min(width, height);
      pulse.current = Math.max(0, pulse.current - 0.015);
      const coords = points.map((point, i) => {
        const a = point.angle + time * point.speed;
        let x =
            cx + Math.cos(a) * point.radius * unit * (1 + pulse.current * 0.2),
          y = cy + Math.sin(a) * point.radius * unit;
        const dx = x - pointer.x,
          dy = y - pointer.y,
          d = Math.hypot(dx, dy);
        if (d < 110 && enabled) {
          x += (dx / Math.max(1, d)) * (110 - d) * 0.3;
          y += (dy / Math.max(1, d)) * (110 - d) * 0.3;
        }
        return { x, y, i };
      });
      for (const a of coords) {
        for (const b of coords) {
          if (b.i <= a.i) continue;
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          if (distance < unit * 0.18) {
            ctx.strokeStyle = `rgba(180,154,255,${(1 - distance / (unit * 0.18)) * 0.26})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        ctx.fillStyle = a.i % 4 === 0 ? "#dcff83" : "#b8a0ff";
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.i % 4 === 0 ? 2.8 : 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = "rgba(211,200,255,.12)";
      ctx.lineWidth = 1;
      for (const radius of [0.22, 0.34, 0.44]) {
        ctx.beginPath();
        ctx.ellipse(
          cx,
          cy,
          unit * radius,
          unit * radius * 0.85,
          -0.3,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      }
      ctx.strokeStyle = "#dcff83";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(
        cx,
        cy,
        unit * 0.19,
        -Math.PI / 2,
        -Math.PI / 2 + (Math.PI * 2 * scoreRef.current) / 100,
      );
      ctx.stroke();
      if (enabled && visible) frame = requestAnimationFrame(draw);
    };
    const resize = () => {
      const rect = surface.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      surface.width = width * dpr;
      surface.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!enabled) draw(0);
    };
    const move = (e: PointerEvent) => {
      const rect = surface.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };
    const leave = () => {
      pointer.x = -999;
      pointer.y = -999;
    };
    const visibility = () => {
      visible = !document.hidden && inView;
      cancelAnimationFrame(frame);
      if (visible) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };
    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0].isIntersecting;
        visible = inView && !document.hidden;
        cancelAnimationFrame(frame);
        if (visible) {
          last = performance.now();
          frame = requestAnimationFrame(draw);
        }
      },
      { threshold: 0 },
    );
    const size = new ResizeObserver(resize);
    size.observe(surface);
    observer.observe(surface);
    resize();
    surface.addEventListener("pointermove", move);
    surface.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      observer.disconnect();
      surface.removeEventListener("pointermove", move);
      surface.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [enabled, score]);
  return (
    <div className="match-field">
      <div className="field-top">
        <span>
          <Radio size={13} /> MATCH SIGNAL
        </span>
        <span>LIVE / INTERACTIVE</span>
      </div>
      <canvas
        ref={canvas}
        aria-hidden="true"
        onPointerDown={() => {
          pulse.current = 1;
        }}
      />
      <div className="field-center">
        <span className="field-score" key={score}>
          {score}
          <small>%</small>
        </span>
        <span>YOUR ALIGNMENT</span>
      </div>
      <span className="orbit-label label-react">
        React <i />
      </span>
      <span className="orbit-label label-type">
        TypeScript <i />
      </span>
      <span className="orbit-label label-next">
        Your next move <i />
      </span>
      <div className="field-bottom">
        <button
          onClick={() => {
            pulse.current = 1;
            setPulses((p) => p + 1);
          }}
          disabled={!enabled}
          aria-label={`Pulse constellation${pulses ? `, activated ${pulses} times` : ""}`}
        >
          <Activity size={15} />
          Pulse signal
        </button>
        <button
          disabled={reduced}
          onClick={toggle}
          aria-label={
            reduced
              ? "Reduced motion enabled"
              : enabled
                ? "Pause animations"
                : "Resume animations"
          }
        >
          {enabled ? <Pause size={15} /> : <Play size={15} />}{" "}
          {reduced
            ? "Reduced motion"
            : enabled
              ? "Pause motion"
              : "Resume motion"}
        </button>
      </div>
    </div>
  );
}
