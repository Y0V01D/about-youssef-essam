import { useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";
import { px, tile } from "./art";
import Sprite from "./Sprite";
import { useLayout } from "./useLayout";

/** On wide screens a ladder joins the floors, from the workspace down. Youssef climbs it as the page scrolls. */
export default function Climber({ shown, below }: { shown: boolean; below: boolean }) {
  const room = useLayout();
  const { scrollY } = useScroll();
  const [frame, setFrame] = useState(0);
  useMotionValueEvent(scrollY, "change", (y) => setFrame(Math.floor(y / 34) % 2));
  return (
    <div
      aria-hidden
      className="tile pointer-events-none absolute right-[max(12px,calc((100vw-1120px)/4-39px))] z-10 hidden overflow-clip min-[1330px]:block"
      style={{ ...tile("ladder", 26, 10), width: px(26), bottom: px(10), top: -(room.h - room.base - 13) * room.scale }}
    >
      <div data-hero="ladder" className="sticky top-[46vh]" style={{ marginLeft: px(1), width: px(24), visibility: shown ? undefined : "hidden" }}>
        {/* In the garden he steps off: the ladder clips him as he goes down. */}
        <div style={{ translate: below ? `0 ${px(46)}` : "0 0px", transition: "translate .7s steps(14)" }}>
          <Sprite name="hero-climb" w={24} h={42} frames={2} frame={frame} />
        </div>
      </div>
    </div>
  );
}
