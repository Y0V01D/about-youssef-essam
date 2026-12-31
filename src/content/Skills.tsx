import TechLogo from "../components/TechLogo";
import { useContent } from "../data/portfolio";

export default function Skills() {
  const { skills } = useContent();
  return (
    <div className="pixel-box grid gap-5 bg-frame p-3 min-[390px]:p-5 [--hi:var(--color-steel)] [--lo:var(--color-line)] sm:p-7">
      {skills.map(({ name, items }, n) => (
        <div
          key={n}
          className="pixel-box grid items-center gap-x-6 gap-y-4 bg-panel px-3 py-5 min-[390px]:px-5 [--hi:var(--color-line)] [--lo:var(--color-night)] md:grid-cols-[190px_1fr]"
        >
          <h3 className="pixel-box paper w-fit px-4 pb-1 text-2xl">{name}</h3>
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-4">
            {items.map((item, i) => (
              <li
                key={i}
                className={`pixel-box flex items-center gap-2.5 ${item === "Flutter" || item === "Dart" ? "bg-deep px-5 pb-2 pt-1 font-pixel text-4xl text-snow [--hi:var(--color-cyan)]" : "bg-chip px-3 py-1 font-bold [--hi:var(--color-line)]"}`}
              >
                <TechLogo name={item} />
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
