import { firstName, useContent } from "../data/portfolio";
import { tile } from "../world/art";
import Prop from "../world/Prop";
import Sprite from "../world/Sprite";

export default function About() {
  const { about, profile } = useContent();
  return (
    <div className="paper pixel-box relative grid md:grid-cols-2">
      <span aria-hidden className="absolute inset-y-0 left-1/2 hidden w-3 -translate-x-1/2 border-x-[3px] border-line bg-line md:block" />
      <div className="flex flex-col gap-5 p-4 text-lg min-[390px]:p-7 sm:p-10">
        {about.map((text, i) => (
          <p key={i}>{text}</p>
        ))}
        <span className="mx-auto mt-auto hidden lg:block">
          <Prop name="desktop" />
        </span>
      </div>
      <div className="border-t-[3px] border-line p-4 min-[390px]:p-7 sm:p-10 md:border-0">
        <div className="flex items-end gap-4 min-[390px]:gap-6">
          <div
            role="img"
            aria-label={`Pixel art character of ${firstName(profile.name)} in a pink hoodie`}
            className="tile pixel-box shrink-0 px-6 pt-4"
            style={tile("wall-slats", 32, 32)}
          >
            <Sprite name="hero-idle" w={24} h={42} frames={8} fps={3} />
          </div>
          <div>
            <h3 className="text-3xl text-cyan">{profile.name}</h3>
            <p className="font-bold text-pink">{profile.title}</p>
          </div>
        </div>
        <dl className="mt-7 grid gap-3">
          {[
            ["Experience", profile.experience],
            ["Home", profile.location],
            ["Focus", profile.focus.join(", ")],
          ].map(([term, value]) => (
            <div key={term} className="grid grid-cols-[104px_1fr] border-t-[3px] border-dotted border-line pt-3">
              <dt className="text-mute">{term}</dt>
              <dd className="font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
