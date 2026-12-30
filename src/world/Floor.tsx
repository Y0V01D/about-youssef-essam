import type { ReactNode } from "react";
import { px, tile } from "./art";
import { pile } from "./pile";
import Prop, { type PropName } from "./Prop";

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
export default function Floor({ id, title, wall, children, props, tall, beside, deal, corner }: Props) {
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
      <div className="relative mx-auto w-full max-w-[1120px] px-5 pb-12 sm:px-8">
        <div aria-hidden className="absolute inset-y-0 left-[calc(50%-50vw)] hidden w-[calc(50vw-528px)] justify-evenly min-[1360px]:flex">
          <Hung from={deal} />
        </div>
        <div aria-hidden className="absolute inset-y-0 left-[calc(50%+536px)] hidden min-[1800px]:block">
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
          aria-hidden
          className="relative flex flex-wrap-reverse content-start items-start justify-between overflow-hidden px-5 min-[1330px]:pr-[calc(max(12px,25vw-319px)+96px)]"
          style={{ height: px(tall + 10), paddingBottom: px(10), columnGap: px(9) }}
        >
          {props}
        </div>
        <span className="absolute right-8 hidden min-[1880px]:block" style={{ bottom: px(10) }}>
          <Prop name={corner} />
        </span>
      </div>
    </section>
  );
}
