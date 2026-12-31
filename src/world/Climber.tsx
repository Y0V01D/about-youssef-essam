import { useAnimationFrame, useMotionValueEvent, useScroll } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { px, tile } from "./art";
import Sprite from "./Sprite";
import { useLayout } from "./useLayout";

/** On wide screens a ladder joins the floors, from the workspace down to the garden. Youssef climbs it as the page scrolls, and W and S scroll it. */
export default function Climber({ shown, paused }: { shown: boolean; paused: boolean }) {
  const room = useLayout();
  const { scrollY } = useScroll();
  const [frame, setFrame] = useState(0);
  useMotionValueEvent(scrollY, "change", (y) => setFrame(Math.floor(y / 34) % 2));

  const held = useRef(0);
  useEffect(() => {
    held.current = 0;
    if (paused) return;
    const dir: Record<string, number> = { KeyW: -1, KeyS: 1 };
    const down = (e: KeyboardEvent) => {
      // Nearer the top, the room has these keys.
      if (!dir[e.code] || e.ctrlKey || e.metaKey || e.altKey || window.scrollY <= innerHeight * 0.4) return;
      held.current = dir[e.code];
    };
    const up = (e: KeyboardEvent) => {
      if (dir[e.code] === held.current) held.current = 0;
    };
    const halt = () => (held.current = 0);
    addEventListener("keydown", down);
    addEventListener("keyup", up);
    addEventListener("blur", halt);
    return () => {
      removeEventListener("keydown", down);
      removeEventListener("keyup", up);
      removeEventListener("blur", halt);
    };
  }, [paused]);
  useAnimationFrame((_, delta) => {
    if (held.current) scrollBy({ top: Math.round(held.current * Math.min(delta, 50) * 0.9), behavior: "instant" });
  });

  return (
    <div
      aria-hidden
      className="tile pointer-events-none absolute right-[max(12px,calc((100vw-1120px)/4-39px))] z-10 hidden overflow-clip min-[1330px]:block"
      style={{ ...tile("ladder", 26, 10), width: px(26), bottom: 0, top: -(room.h - room.base - 13) * room.scale }}
    >
      <div data-hero="ladder" className="sticky top-[46vh]" style={{ marginLeft: px(1), width: px(24), visibility: shown ? undefined : "hidden" }}>
        <Sprite name="hero-climb" w={24} h={42} frames={2} frame={frame} />
      </div>
    </div>
  );
}
