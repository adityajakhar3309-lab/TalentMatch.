import { useEffect, useRef } from "react";
import { useMotion } from "./Motion";
const orbit =
  "M 50 160 C 50 -5 190 20 300 160 C 410 300 550 325 550 160 C 550 -5 410 20 300 160 C 190 300 50 325 50 160 Z";
export function InfinityLoop() {
  const root = useRef<HTMLDivElement>(null);
  const { enabled } = useMotion();
  useEffect(() => {
    const svg = root.current?.querySelector("svg");
    if (!svg) return;
    if (enabled) svg.unpauseAnimations?.();
    else svg.pauseAnimations?.();
  }, [enabled]);
  return (
    <div
      className="ref-infinity"
      ref={root}
      aria-hidden="true"
      onPointerMove={(e) => {
        if (!enabled) return;
        const rect = e.currentTarget.getBoundingClientRect();
        root.current?.style.setProperty(
          "--orbit-x",
          `${(e.clientX - rect.left - rect.width / 2) * 0.025}px`,
        );
        root.current?.style.setProperty(
          "--orbit-y",
          `${(e.clientY - rect.top - rect.height / 2) * 0.025}px`,
        );
      }}
      onPointerLeave={() => {
        root.current?.style.setProperty("--orbit-x", "0px");
        root.current?.style.setProperty("--orbit-y", "0px");
      }}
    >
      <svg viewBox="0 0 600 320" fill="none">
        <defs>
          <linearGradient
            id="loop-stroke"
            x1="50"
            y1="0"
            x2="550"
            y2="320"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#e1efff" />
            <stop offset=".55" stopColor="#94c6e5" />
            <stop offset="1" stopColor="#d0b9ff" />
          </linearGradient>
          <filter id="loop-glow" x="-50%" y="-70%" width="200%" height="240%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
          <filter
            id="loop-flow"
            x="-4%"
            y="-8%"
            width="108%"
            height="116%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".008 .013"
              numOctaves="1"
              seed="3"
              result="water"
            >
              <animate
                attributeName="baseFrequency"
                values=".008 .013;.014 .009;.008 .013"
                dur="14s"
                calcMode="spline"
                keyTimes="0;0.5;1"
                keySplines=".42 0 .58 1;.42 0 .58 1"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap
              in="SourceGraphic"
              in2="water"
              scale="3.5"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
        <g filter="url(#loop-flow)">
          <path
            d={orbit}
            stroke="url(#loop-stroke)"
            strokeWidth="20"
            opacity=".24"
            filter="url(#loop-glow)"
          />
          <path d={orbit} stroke="#c8dfef" strokeWidth="13" opacity=".1" />
          <path
            d={orbit}
            stroke="url(#loop-stroke)"
            strokeWidth="5"
            opacity=".32"
          />
          <path d={orbit} stroke="#daebf5" strokeWidth="1.4" opacity=".38" />
          <path
            className="ref-orbit-halo"
            d={orbit}
            stroke="#bce6ff"
            strokeWidth="11"
            strokeLinecap="round"
            strokeDasharray="36 1600"
            filter="url(#loop-glow)"
            opacity=".42"
          />
          <path
            className="ref-orbit-tracer"
            d={orbit}
            stroke="#e3f3ff"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="36 1600"
            opacity=".88"
          />
        </g>
      </svg>
    </div>
  );
}
