import { useState } from "react";
import type { Project } from "./content";

export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  let drawing;
  switch (name) {
    case "up-right":
      drawing = <path d="M6 18 18 6M7 6h11v11" />;
      break;
    case "right":
      drawing = <path d="M3.5 12h16m-6-6 6 6-6 6" />;
      break;
    case "left":
      drawing = <path d="M20.5 12h-16m6 6-6-6 6-6" />;
      break;
    case "down":
      drawing = <path d="M12 3.5v16m-6-6 6 6 6-6" />;
      break;
    case "spark":
      drawing = <path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19" />;
      break;
    case "trend":
      drawing = <path d="m3 19 6-6 4 2 7-10m-6 0h6v6" />;
      break;
    case "code":
      drawing = <path d="m8 5-6 7 6 7m8-14 6 7-6 7m-2-17-4 20" />;
      break;
    case "nodes":
      drawing = (
        <>
          <path d="m10 7-5 9m9-9 5 9M8 19h8" />
          <circle cx="12" cy="5" r="3" />
          <circle cx="5" cy="19" r="3" />
          <circle cx="19" cy="19" r="3" />
        </>
      );
      break;
    case "plus":
      drawing = <path d="M12 5v14M5 12h14" />;
      break;
    case "menu":
      drawing = <path d="M3 8h18M3 16h18" />;
      break;
    case "close":
      drawing = <path d="m5 5 14 14M19 5 5 19" />;
      break;
    default:
      return null;
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {drawing}
    </svg>
  );
}

export function Portrait({
  variant = "hero",
  src = "/images/portrait.webp",
  loading = false,
}: {
  variant?: "hero" | "about";
  src?: string;
  loading?: boolean;
}) {
  return (
    <figure className={`portrait portrait--${variant}`}>
      <div className="portrait-frame" aria-busy={loading}>
        {loading ? (
          <div className="portrait-image-loading" aria-hidden="true" />
        ) : src ? (
          <img
            src={src}
            alt="Profile photograph"
            width="960"
            height="1200"
            loading={variant === "hero" ? "eager" : "lazy"}
            fetchPriority={variant === "hero" ? "high" : "auto"}
          />
        ) : (
          <div className="portrait-image-loading" aria-hidden="true" />
        )}
        <div className="portrait-grid" />
        <svg
          className="portrait-orbit"
          viewBox="0 0 500 490"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M64 356C24 303 96 200 219 125C342 50 474 34 507 91"
            stroke="#5275FF"
            strokeOpacity=".6"
            strokeWidth="1"
            strokeDasharray="3 5"
          />
          <path
            d="M507 91C540 148 462 252 339 327C216 402 97 413 64 356"
            stroke="#5275FF"
            strokeWidth="1.25"
          />
          <path d="M23 47h12m-6-6v12m414 370h12m-6-6v12" stroke="var(--text)" strokeOpacity=".65" />
          <circle cx="64" cy="356" r="3.5" fill="#5275FF" />
          <circle cx="339" cy="327" r="3" fill="#5275FF" />
        </svg>
        <span className="corner corner-tl" />
        <span className="corner corner-tr" />
        <span className="corner corner-bl" />
        <span className="corner corner-br" />
      </div>
    </figure>
  );
}

export function ProjectArtwork({ project }: { project: Project }) {
  return (
    <div className={`project-art project-art--${project.artwork}`}>
      {project.image ? (
        <img src={project.image} alt={project.imageAlt} width="1120" height="840" loading="lazy" />
      ) : (
        <div className="graphic-cover" aria-hidden="true">
          <div className="graphic-lines" />
          <Icon
            name={
              project.artwork === "common"
                ? "nodes"
                : project.artwork === "bridge"
                  ? "trend"
                  : "spark"
            }
            size={76}
          />
        </div>
      )}
    </div>
  );
}

export function OrbitStudy({ interactive = false }: { interactive?: boolean }) {
  const [phase, setPhase] = useState(38);
  return (
    <div className={`orbit-study${interactive ? " orbit-study--interactive" : ""}`}>
      <svg viewBox="0 0 480 290" fill="none" aria-hidden="true">
        <path
          d="M25 145h430M240 16v258"
          stroke="currentColor"
          strokeOpacity=".22"
          strokeDasharray="3 5"
        />
        <g className={interactive ? undefined : "orbit-motion"}>
          {Array.from({ length: 12 }, (_, index) => (
            <ellipse
              key={index}
              cx="240"
              cy="145"
              rx={145 - phase * 0.24}
              ry={32 + index * 3}
              transform={`rotate(${index * (10 + phase * 0.14)} 240 145)`}
              stroke="currentColor"
              strokeOpacity={0.34 + index * 0.045}
            />
          ))}
        </g>
        <circle cx="240" cy="145" r="3" fill="currentColor" />
      </svg>
      {interactive ? (
        <label className="orbit-control mono">
          <span>PHASE</span>
          <input
            type="range"
            aria-label="Orbit phase"
            min="0"
            max="100"
            value={phase}
            onChange={(event) => setPhase(event.currentTarget.valueAsNumber)}
          />
          <output>{String(phase).padStart(2, "0")}</output>
        </label>
      ) : (
        <span className="orbit-coordinate mono">A / 02</span>
      )}
    </div>
  );
}
