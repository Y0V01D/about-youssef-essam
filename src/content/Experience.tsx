import { useContent } from "../data/portfolio";

const TICK = ["......#", ".....##", "#...##.", "##.##..", ".###...", "..#...."];

function Tick() {
  return (
    <svg viewBox="0 0 7 6" shapeRendering="crispEdges" className="w-[21px] fill-cyan" role="img" aria-label="Done">
      {TICK.flatMap((row, y) => [...row].map((c, x) => c === "#" && <rect key={`${x},${y}`} x={x} y={y} width="1" height="1" />))}
    </svg>
  );
}

export default function Experience() {
  const { experience } = useContent();
  return (
    <div className="paper pixel-box flex flex-col p-4 min-[390px]:p-7 sm:p-10">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2 border-b-[3px] border-line pb-6">
        <div>
          <h3 className="text-4xl text-cyan">{experience.company}</h3>
          <p className="mt-1 text-lg font-bold">{experience.position}</p>
        </div>
        <p className="font-pixel text-2xl text-pink">{experience.duration}</p>
      </div>
      <ul className="mt-6 grid grow items-center gap-3">
        {experience.work.map(({ text, current }, i) => (
          <li key={i} className={`grid grid-cols-[42px_1fr] items-start gap-4 text-lg ${current ? "pixel-box mb-3 bg-chip p-4 font-bold [--e:3px]" : "px-4 py-1"}`}>
            <span className="grid size-[36px] place-items-center border-[3px] border-line bg-deep">
              {current ? <span aria-hidden className="size-3 animate-[blink_1.4s_steps(2)_infinite] bg-pink" /> : <Tick />}
            </span>
            <span className="pt-1">
              {text}
              {current && <span className="block text-base font-medium text-cyan">In progress</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
