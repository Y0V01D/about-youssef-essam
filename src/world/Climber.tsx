import { useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";
import { px, tile } from "./art";
import Sprite from "./Sprite";
import { useLayout } from "./useLayout";

/** On wide screens a ladder joins the floors, from the workspace down to the garden. Youssef climbs it as the page scrolls. */
export default function Climber({ shown }: { shown: boolean }) {
  const room = useLayout();
  const { scrollY } = useScroll();
  const [frame, setFrame] = useState(0);
  useMotionValueEvent(scrollY, "change", (y) => setFrame(Math.floor(y / 34) % 2));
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
