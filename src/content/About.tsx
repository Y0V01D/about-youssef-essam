import { useState, type CSSProperties } from "react";
import TechLogo from "../components/TechLogo";
import { firstName, useContent } from "../data/portfolio";
import { px, tile } from "../world/art";
import Sprite from "../world/Sprite";
import { cairoTime, SKY } from "../world/time";

/** Laid out like the character screen of a game: who he is on the left, his numbers, story and skills on the right. */
export default function About() {
  const { about, profile, experience, projects } = useContent();
  const [time] = useState(cairoTime);
  const known = projects.find((p) => p.stat);
  const facts = [
    ["Experience", profile.experience, ""],
    ["Works at", experience.company, experience.duration],
    ["Home", profile.location, ""],
    known && [known.name, known.stat, known.statLabel],
  ].filter((f) => f && f[1]) as string[][];
  const [lead, ...rest] = about;
  return (
    <div className="paper pixel-box grid grid-cols-1 lg:grid-cols-[minmax(0,4fr)_minmax(0,9fr)]">
      <div className="p-3 lg:p-4 lg:pr-0">
        <div
          role="img"
          aria-label={`Pixel art character of ${firstName(profile.name)} in a pink hoodie, waving by the Nile in Cairo`}
          className="tile relative h-full overflow-hidden border-[6px] border-ink"
          style={{
            ...tile(`garden-${time}`, 320, 110),
            minHeight: px(118),
            backgroundRepeat: "repeat-x",
            backgroundPosition: `calc(50% + ${px(100)}) bottom`,
            backgroundColor: SKY[time],
          }}
        >
          <Sprite name={`sun-${time}`} w={19} h={19} className="absolute right-[10%] top-[8%]" />
          <div className="absolute inset-0 hidden lg:block">
            {["left-[8%] top-[7%]", "left-[34%] top-[20%]", "right-[4%] top-[29%]"].map((at) => (
              <Sprite key={at} name="cloud" w={24} h={8} className={`absolute ${at}`} />
            ))}
          </div>
          <span className="absolute left-1/2 -translate-x-1/2" style={{ bottom: px(7), "--big": px(2) } as CSSProperties}>
            <span className="block" style={{ "--s": "var(--big)" } as CSSProperties}>
              <Sprite name="hero-wave" w={24} h={42} frames={2} fps={3} />
            </span>
          </span>
        </div>
      </div>
      <div className="flex flex-col justify-between gap-5 p-5 sm:p-7 lg:py-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h3 className="text-5xl text-cyan">{profile.name}</h3>
          <p className="font-pixel text-2xl text-pink">{profile.title}</p>
        </div>
        <dl className="grid grid-cols-2 gap-3 sm:gap-4 xl:auto-cols-fr xl:grid-flow-col xl:grid-cols-none">
          {facts.map(([term, value, note]) => (
            <div key={term} className="pixel-box flex min-w-0 flex-col bg-chip px-2.5 py-3 sm:px-3.5 leading-tight [--hi:var(--color-line)]">
              <dt className="text-[15px] text-mute">{term}</dt>
              <dd>
                <span className="mt-1 block font-pixel text-xl text-snow [overflow-wrap:anywhere] sm:text-2xl">{value}</span>
                {note && <span className="text-[15px]">{note}</span>}
              </dd>
            </div>
          ))}
        </dl>
        <div>
          <p className="text-xl font-bold leading-snug">{lead}</p>
          {rest.length > 0 && (
            <div className="mt-4 grid gap-x-8 gap-y-4 border-t-[3px] border-dotted border-line pt-4 md:grid-cols-2">
              {rest.map((text, i) => (
                <p key={i}>{text}</p>
              ))}
            </div>
          )}
        </div>
        {profile.focus.length > 0 && (
          <div>
            <h4 className="text-xl">Focus</h4>
            <ul className="mt-2 flex flex-wrap gap-3">
              {profile.focus.map((item) => (
                <li key={item} className="pixel-box flex items-center gap-2 bg-chip px-3 py-0.5 font-bold [--hi:var(--color-line)]">
                  <TechLogo name={item} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
