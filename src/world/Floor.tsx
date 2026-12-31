import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { useContent } from "../data/portfolio";
import { px, tile } from "./art";
import { pile } from "./pile";
import Prop, { type PropName } from "./Prop";
import { stations, type StationInfo, type StationName } from "./stations";

type Props = {
  id: string;
  title: string;
  wall: "slats" | "concrete" | "panel" | "tiles";
  children: ReactNode;
  /** Objects on the floor, most important first: the row shows as many as fit. */
  props: ReactNode;
  /** Height of the tallest object, in art pixels. It must be among the first ones. */
  tall: number;
  /** What hangs left and right of the title. */
  beside: [PropName, PropName];
  /** Where this floor starts taking from the shared pile of wall decorations. */
  deal: number;
  /** Object right of the ladder on very wide screens. */
  corner: PropName;
  onTerminal: () => void;
};

/** Column of wall decorations. What does not fit wraps to a hidden second column. */
function Hung({ from }: { from: number }) {
  return (
    <div
      className="flex h-full flex-col flex-wrap content-start items-center justify-evenly overflow-hidden"
      style={{ width: px(48), rowGap: px(44), columnGap: px(48) }}
    >
      {pile.slice(from, from + 8).map((name) => (
        <Prop key={name} name={name} />
      ))}
    </div>
  );
}

/** One storey of the apartment: ceiling beam, wall, hanging sign, furniture on the floor. */
export default function Floor({ id, title, wall, children, props, tall, beside, deal, corner, onTerminal }: Props) {
  const content = useContent();
  const row = useRef<HTMLDivElement>(null);
  const saying = useRef<HTMLDivElement>(null);
  const [said, setSaid] = useState<{ name: StationName; x: number; y: number } | null>(null);
  const info: StationInfo | null = said && stations[said.name];

  // Objects that do not fit wrap to a second row, which is cut off. Hide them, so Tab does not land on something unseen.
  useEffect(() => {
    const el = row.current!;
    const fit = () => {
      const floor = el.getBoundingClientRect().bottom - parseFloat(getComputedStyle(el).paddingBottom);
      for (const child of el.children as unknown as HTMLElement[]) child.style.visibility = child.getBoundingClientRect().bottom < floor - 4 ? "hidden" : "";
      setSaid(null);
    };
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!said) return;
    saying.current!.scrollIntoView({ block: "nearest" });
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : ![row, saying].some((r) => r.current!.contains(e.target as Node))) setSaid(null);
    };
    addEventListener("keydown", close);
    addEventListener("pointerdown", close);
    return () => {
      removeEventListener("keydown", close);
      removeEventListener("pointerdown", close);
    };
  }, [said]);

  const click = (e: MouseEvent) => {
    const button = (e.target as Element).closest<HTMLElement>("[data-station]");
    if (!button) return;
    const name = button.dataset.station as StationName;
    if (said?.name === name) return setSaid(null);
    const box = button.getBoundingClientRect();
    const base = row.current!.getBoundingClientRect();
    setSaid({ name, x: box.left + box.width / 2 - base.left, y: base.bottom - box.top });
  };

  const side = (name: PropName) => (
    <div aria-hidden className="hidden items-center justify-center lg:flex" style={{ height: px(40), marginTop: px(4), marginBottom: px(-8) }}>
      <Prop name={name} />
    </div>
  );
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="tile relative"
      style={tile(`wall-${wall}`, wall === "slats" || wall === "tiles" ? 32 : 48, wall === "slats" || wall === "tiles" ? 32 : 48)}
    >
      <div className="tile" style={{ ...tile("beam", 48, 20), height: px(20) }} />
      <div className="relative mx-auto w-full max-w-[calc(1120px*var(--z))] px-5 pb-12 sm:px-8">
        <div aria-hidden className="absolute inset-y-0 left-[calc(50%-50vw)] hidden w-[calc(50vw-528px*var(--z))] justify-evenly min-[1360px]:flex">
          <Hung from={deal} />
        </div>
        <div aria-hidden className="absolute inset-y-0 left-[calc(50%+536px*var(--z))] hidden min-[1800px]:block">
          <Hung from={deal + 8} />
        </div>
        <div className="grid justify-center lg:grid-cols-[1fr_auto_1fr]">
          {side(beside[0])}
          <div className="relative w-fit" style={{ paddingTop: px(12) }}>
            <span aria-hidden className="absolute left-8 top-0 bg-steel" style={{ width: px(1), height: px(12) }} />
            <span aria-hidden className="absolute right-8 top-0 bg-steel" style={{ width: px(1), height: px(12) }} />
            <h2
              id={`${id}-title`}
              className="pixel-box bg-frame px-8 pb-3 pt-2 text-[clamp(2.1rem,5vw,3.2rem)] text-snow [--hi:var(--color-steel)] [--lo:var(--color-line)] [text-shadow:0_3px_0_var(--color-ink)]"
            >
              {title}
            </h2>
          </div>
          {side(beside[1])}
        </div>
        <div className="mt-10">{children}</div>
      </div>
      <div className="relative">
        <div className="tile absolute inset-x-0" style={{ ...tile("wainscot", 32, 26), bottom: px(18), height: px(26) }} />
        <div aria-hidden className="absolute inset-x-0 bottom-0 overflow-hidden" style={{ height: px(18) }}>
          <div className="tile floor3d" style={{ ...tile("floor", 96, 32), height: px(36) }} />
        </div>
        <div
          ref={row}
          onClick={click}
          className="relative flex flex-wrap-reverse content-start items-start justify-between overflow-hidden px-5 min-[1330px]:pr-[calc(max(12px,25vw-319px)+96px)]"
          style={{ height: px(tall + 20), paddingBottom: px(10), columnGap: px(9) }}
        >
          {props}
        </div>
        {/* Above the tallest object, so it never covers another one, with a line down to the one it is about. */}
        {said && <span aria-hidden className="pointer-events-none absolute top-0 z-20 bg-cyan" style={{ left: said.x - 1.5, width: 3, bottom: said.y + 6 }} />}
        <div role="status">
          {said && info && (
            <div
              ref={saying}
              data-said
              className="paper pixel-box absolute z-20 scroll-mt-20 w-[min(320px*var(--z),100%-24px)] px-5 py-3"
              style={{ left: `clamp(12px, ${said.x}px - 160px * var(--z), max(12px, 100% - 320px * var(--z) - 12px))`, bottom: "100%" }}
            >
              <p className="font-pixel text-2xl text-cyan">{info.title}</p>
              <p className="leading-snug">{typeof info.text === "function" ? info.text(content) : info.text}</p>
              {info.open === "terminal" && (
                <button type="button" onClick={onTerminal} className="min-h-11 font-term text-2xl text-pink hover:text-snow">
                  &gt;_ open terminal
                </button>
              )}
            </div>
          )}
        </div>
        <span className="absolute right-8 hidden min-[1880px]:block" style={{ bottom: px(10) }}>
          <Prop name={corner} />
        </span>
      </div>
    </section>
  );
}
