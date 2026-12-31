import TechLogo from "../components/TechLogo";
import { useState, type ReactNode } from "react";
import { useContent, type Project } from "../data/portfolio";
import { px, tile } from "../world/art";
import Sprite from "../world/Sprite";

function MwslaScene() {
  return (
    <div className="tile relative overflow-hidden" style={{ ...tile("mwsla-street", 192, 108), height: px(108), backgroundPositionX: "center" }}>
      <Sprite name="stop" w={12} h={34} className="absolute" style={{ left: `calc(50% + 24 * var(--s))`, top: px(43) }} />
      <span className="absolute" style={{ top: px(65), left: `calc(50% - 40 * var(--s))`, animation: "ride 11s linear infinite" }}>
        <Sprite name="bus" w={58} h={28} frames={2} fps={5} />
      </span>
    </div>
  );
}

const DOCS = ["Passport", "License", "Visa", "Warranty"];

function XamScene() {
  const [picked, setPicked] = useState(0);
  return (
    <div className="tile relative overflow-hidden" style={{ ...tile("xam-desk", 192, 108), height: px(108), backgroundPositionX: "center" }}>
      <p aria-live="polite" className="paper pixel-box absolute left-4 top-4 max-w-[calc(100%-32px)] px-4 py-1.5 font-bold leading-tight">
        {DOCS[picked]}: reminder set
      </p>
      <div className="absolute left-1/2 grid -translate-x-1/2 grid-cols-4" style={{ bottom: px(4), width: `min(100% - 12px, ${px(166)})` }}>
        {DOCS.map((name, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === picked}
            aria-label={name}
            onClick={() => setPicked(i)}
            className="relative transition-transform duration-200 ease-[steps(4)] hover:-translate-y-1.5"
            style={{ translate: i === picked ? `0 calc(-6 * var(--s))` : undefined }}
          >
            <Sprite name={`doc-${name.toLowerCase()}`} w={38} h={50} />
            {i === picked && <Sprite name="bell" w={18} h={20} className="absolute" style={{ right: px(-5), top: px(-10), animation: "bob .5s steps(2) 3" }} />}
          </button>
        ))}
      </div>
    </div>
  );
}

const scenes: Record<string, ReactNode> = { mwsla: <MwslaScene />, xam: <XamScene /> };

function Entry({ project }: { project: Project }) {
  const scene = project.art && scenes[project.art];
  const { images, stat } = project;
  return (
    <article className="paper pixel-box grid grid-cols-1 lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
      {(images.length > 0 || scene) && (
        <div className="p-3 lg:p-4">
          <div className="relative border-[6px] border-ink">
            {images.length > 0 ? (
              <div className="flex justify-center gap-3 bg-deep p-3">
                {images.map((src, i) => (
                  <img key={i} src={src} alt={`${project.name} screenshot ${i + 1}`} className="max-h-[420px] min-w-0 flex-[0_1_auto] object-contain" />
                ))}
              </div>
            ) : (
              scene
            )}
            {stat && (
              <p className={`paper pixel-box px-4 pb-2 pt-1 leading-tight ${images.length > 0 ? "m-3" : "absolute left-4 top-4"}`}>
                <span className="block font-pixel text-4xl text-pink">{stat}</span>
                {project.statLabel}
              </p>
            )}
          </div>
          {images.length === 0 && <p className="mt-2 text-[15px] text-mute">Pixel illustration, not an app screenshot.</p>}
        </div>
      )}
      <div className="p-4 pt-2 min-[390px]:p-6 min-[390px]:pt-2 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:p-8 lg:pl-4">
        <div className="flex items-center gap-5">
          {project.art && (
            <span className="[--s:2px]">
              <Sprite name={`icon-${project.art}`} w={40} h={40} />
            </span>
          )}
          <h3 className="text-5xl text-cyan">{project.name}</h3>
        </div>
        <p className="mt-5 text-lg">{project.description}</p>
        {project.contributions.length > 0 && (
          <>
            <h4 className="mt-6 text-xl">My contributions</h4>
            <ul className="mt-2">
              {project.contributions.map((c, i) => (
                <li
                  key={i}
                  className="relative border-b-[3px] border-dotted border-line py-2 pl-6 before:absolute before:left-0 before:top-[17px] before:size-[9px] before:bg-pink"
                >
                  {c}
                </li>
              ))}
            </ul>
          </>
        )}
        <p className="mt-5 font-bold text-pink">{project.status}</p>
      </div>
      {project.technologies.length > 0 && (
        <div className="px-4 pb-6 lg:pt-2">
          <h4 className="px-2 text-xl">Built with</h4>
          <ul className="flex flex-wrap gap-3 px-2 pb-3 pt-3">
            {project.technologies.map((t, i) => (
              <li key={i} className="pixel-box bg-chip flex items-center gap-2 px-3 py-0.5 font-bold [--hi:var(--color-line)]">
                <TechLogo name={t} />
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}

export default function Projects() {
  return (
    <div className="grid grid-cols-1 gap-10">
      {useContent().projects.map((p, i) => (
        <Entry key={i} project={p} />
      ))}
    </div>
  );
}
