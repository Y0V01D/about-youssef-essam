import type { CSSProperties } from "react";
import sizes from "./props.json";
import Sprite from "./Sprite";

export type PropName = keyof typeof sizes;

/** A decoration drawn by tools/make_art.py, which also writes its size to props.json. */
export default function Prop({ name, className, style }: { name: PropName; className?: string; style?: CSSProperties }) {
  const [w, h, frames] = sizes[name];
  return <Sprite name={name} w={w} h={h} frames={frames} fps={frames > 1 ? 3 : undefined} className={className} style={style} />;
}
