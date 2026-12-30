import type { CSSProperties } from "react";
import { art } from "./art";

type Props = { name: string; w: number; h: number; frames?: number; frame?: number; fps?: number; className?: string; style?: CSSProperties };

/** Decorative by default. Give the parent the accessible name. */
export default function Sprite({ name, w, h, frames = 1, frame = 0, fps, className = "", style }: Props) {
  const vars = {
    "--w": w,
    "--h": h,
    "--n": frames,
    "--f": frame,
    "--t": fps ? `${frames / fps}s` : undefined,
    backgroundImage: art(name),
    ...style,
  } as CSSProperties;
  return <span aria-hidden className={`sprite ${fps ? "sprite-run" : ""} ${className}`} style={vars} />;
}
