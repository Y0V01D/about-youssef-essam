import type { ReactNode } from "react";
import { px, tile } from "./art";

type Props = { id: string; title: string; wall: "slats" | "concrete" | "panel" | "tiles"; children: ReactNode };

/** One storey of the apartment: ceiling beam, wall and hanging sign, with the content filling the rest. */
export default function Floor({ id, title, wall, children }: Props) {
  const size = wall === "slats" || wall === "tiles" ? 32 : 48;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="floor tile relative" style={tile(`wall-${wall}`, size, size)}>
      <div className="tile" style={{ ...tile("beam", 48, 20), height: px(20) }} />
      <div className="px-5 pb-8 sm:px-8">
        <div className="relative mx-auto w-fit" style={{ paddingTop: px(12) }}>
          <span aria-hidden className="absolute left-8 top-0 bg-steel" style={{ width: px(1), height: px(12) }} />
          <span aria-hidden className="absolute right-8 top-0 bg-steel" style={{ width: px(1), height: px(12) }} />
          <h2
            id={`${id}-title`}
            className="pixel-box bg-frame px-8 pb-3 pt-2 text-snow [--hi:var(--color-steel)] [--lo:var(--color-line)] [text-shadow:0_3px_0_var(--color-ink)]"
          >
            {title}
          </h2>
        </div>
        <div className="floor-content">{children}</div>
      </div>
    </section>
  );
}
