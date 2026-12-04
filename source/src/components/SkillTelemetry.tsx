import { useLayoutEffect, useRef } from "react";

const initial = [65, 90, 55, 84];
const periods = [847, 1043, 1171, 937];
export function SkillTelemetry({
  skills,
  role,
  running,
}: {
  skills: readonly string[];
  role: number;
  running: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const values = useRef([...initial]);
  useLayoutEffect(() => {
    const rows = Array.from(root.current!.children);
    const controls = rows.map((row) => ({
      number: row.querySelector("strong")!,
      fill: row.querySelector<HTMLElement>(".meter span")!,
      meter: row.querySelector(".meter")!,
    }));
    const lanes = values.current.map((from, i) => ({
      from,
      target: i % 2 === 0 ? 94 - role : 54 + role,
      start: 0,
      step: 0,
    }));
    let frame = 0;
    const start = performance.now();
    function draw(stamp: number) {
      const time = stamp - start;
      lanes.forEach((lane, i) => {
        const period = periods[i];
        if (time - lane.start >= period) {
          lane.from = values.current[i];
          lane.start = time;
          lane.step++;
          const offset = (role * 7 + i * 3 + lane.step * 5) % 13;
          lane.target = (i + lane.step) % 2 === 0 ? 83 + offset : 53 + offset;
        }
        const t = Math.min(1, Math.max(0, (time - lane.start) / period)),
          v = lane.from + (lane.target - lane.from) * t * t * (3 - 2 * t);
        values.current[i] = v;
        const { number, fill, meter } = controls[i];
        const display = String(Math.round(v));
        if (number.textContent !== display + "%") {
          number.textContent = display + "%";
          meter.setAttribute("aria-valuenow", display);
        }
        fill.style.transform = "scaleX(" + v / 100 + ")";
      });
      if (running) frame = requestAnimationFrame(draw);
    }
    draw(start);
    return () => cancelAnimationFrame(frame);
  }, [running, role]);
  return (
    <div
      ref={root}
      className="score-breakdown"
      role="group"
      aria-label="Simulated skill requirements"
    >
      {skills.map((skill, i) => (
        <div key={i}>
          <div className="split">
            <span>{skill}</span>
            <strong style={{ fontVariantNumeric: "tabular-nums" }}>
              {initial[i]}%
            </strong>
          </div>
          <div
            className="meter"
            role="meter"
            aria-label={skill + " simulated requirement"}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={initial[i]}
          >
            <span
              style={{
                transformOrigin: "left",
                transition: "none",
                transform: "scaleX(" + initial[i] / 100 + ")",
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
