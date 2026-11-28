import { useEffect, useState } from "react";
import { CODE_ZONES, PIPELINE_PATHS } from "../data/profile";

interface BackgroundAnimationProps {
  dimmed: boolean;
}

export function BackgroundAnimation({ dimmed }: BackgroundAnimationProps) {
  const [texts, setTexts] = useState<Record<string, string>>({});

  useEffect(() => {
    const timers: number[] = [];
    const timeouts: number[] = [];
    let active = false;

    const start = () => {
      if (active || window.innerWidth <= 700) return;
      active = true;

      CODE_ZONES.forEach((zone) => {
        let snippetIdx = 0;
        let charIdx = 0;
        let phase: "typing" | "holding" | "erasing" = "typing";

        const tick = () => {
          const full = zone.snippets[snippetIdx % zone.snippets.length].join("\n");
          if (phase === "typing") {
            charIdx += 2;
            if (charIdx >= full.length) {
              charIdx = full.length;
              phase = "holding";
              timeouts.push(
                window.setTimeout(() => {
                  phase = "erasing";
                }, 2600),
              );
            }
          } else if (phase === "erasing") {
            charIdx -= 4;
            if (charIdx <= 0) {
              charIdx = 0;
              phase = "typing";
              snippetIdx++;
            }
          }
          setTexts((prev) => ({ ...prev, [zone.id]: full.slice(0, charIdx) }));
        };

        tick();
        timers.push(window.setInterval(tick, 70));
      });
    };

    const stop = () => {
      active = false;
      timers.splice(0).forEach(window.clearInterval);
      timeouts.splice(0).forEach(window.clearTimeout);
    };

    const handleVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    start();
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <div className={`bg-app-build${dimmed ? " dimmed" : ""}`} id="bgAppBuild" aria-hidden="true">
      <svg className="connector-svg" preserveAspectRatio="none">
        <path d="M 8% 92% L 25% 92% L 42% 92% L 59% 92% L 76% 92% L 93% 92%" />
        {PIPELINE_PATHS.map((path, idx) => (
          <circle key={path} r="3" fill="#3b82f6" opacity="0.85">
            <animateMotion
              dur="3.5s"
              begin={idx === 0 ? undefined : `${(idx * 0.7).toFixed(1)}s`}
              repeatCount="indefinite"
              path={path}
            />
          </circle>
        ))}
      </svg>

      {CODE_ZONES.map((zone) => (
        <div key={zone.id} className={`code-zone ${zone.className}`}>
          <span className="zone-label">{zone.label}</span>
          <span className="zone-text">
            {texts[zone.id] ?? ""}
            <span className="zone-cursor" />
          </span>
        </div>
      ))}
    </div>
  );
}
