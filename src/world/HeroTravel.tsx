import { useEffect, useRef } from "react";
import { places } from "../data/portfolio";
import Sprite from "./Sprite";

export type HeroPlace = "home" | "ladder" | "move";

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const spot = (name: "home" | "ladder") => document.querySelector(`[data-hero="${name}"]`)!.getBoundingClientRect();

/**
 * Carries Youssef between the room and the ladder. `step` runs 0 (room), 1 (foot of the ladder), 2 (climbing with the page):
 * he walks from 0 to 1 and climbs from 1 to 2, and back again when the page scrolls up.
 */
export default function HeroTravel({ at, onAt }: { at: HeroPlace; onAt: (place: HeroPlace) => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let step = 0;
    let shown: HeroPlace = "home";
    let frame = 0;
    let last = 0;

    const show = (place: HeroPlace) => {
      if (place === shown) return;
      shown = place;
      onAt(place);
    };
    // The ladder has no width on small screens, so he stays in the room there.
    const goal = () => (spot("ladder").width > 0 && document.getElementById(places[0].id)!.getBoundingClientRect().top <= innerHeight * 0.6 ? 2 : 0);

    const tick = (now: number) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      const home = spot("home");
      const ladder = spot("ladder");
      const dir = goal() ? 1 : -1;
      if (!ladder.width) step = 0;
      // Nobody sees the walk once the room is off screen: start at the ladder instead.
      if (step < 1 && (home.bottom < 64 || home.top > innerHeight)) step = dir > 0 ? 1 : 0;

      const walking = step < 1 || (step === 1 && dir < 0);
      const from = clamp(home.top, 64 - home.height, innerHeight);
      const seconds = walking
        ? clamp(Math.abs(ladder.left - home.left) / ((home.width / 24) * 260), 0.25, 1.1)
        : clamp(Math.abs(ladder.top - from) / 300, 0.3, 0.7);
      let next = step + (dir * Math.max(dt, 0)) / seconds;
      if ((step - 1) * (next - 1) < 0) next = 1;
      step = clamp(next, 0, 2);

      const box = ref.current!;
      const [walk, climb] = box.children as unknown as HTMLElement[];
      if (ladder.width) {
        const up = Math.max(0, step - 1);
        const x = walking ? mix(home.left, ladder.left, Math.min(step, 1)) : ladder.left;
        const y = walking ? home.top : mix(from, ladder.top, up);
        box.style.setProperty("--s", `${mix(home.width, ladder.width, up) / 24}px`);
        box.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
        walk.style.display = walking ? "block" : "none";
        walk.style.scale = `${(ladder.left < home.left ? -1 : 1) * dir} 1`;
        climb.style.display = walking ? "none" : "block";
        (climb.firstElementChild as HTMLElement).style.setProperty("--f", String(Math.floor(now / 130) % 2));
      }
      if (step === (dir > 0 ? 2 : 0)) {
        frame = 0;
        show(step ? "ladder" : "home");
        return;
      }
      show("move");
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (frame || goal() === step) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        step = goal();
        show(step ? "ladder" : "home");
        return;
      }
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    start();
    addEventListener("scroll", start, { passive: true });
    addEventListener("resize", start);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", start);
      removeEventListener("resize", start);
    };
  }, [onAt]);

  return (
    <div ref={ref} aria-hidden className="pointer-events-none fixed left-0 top-0 z-40" style={{ visibility: at === "move" ? undefined : "hidden" }}>
      <span className="block">
        <Sprite name="hero-walk" w={24} h={42} frames={4} fps={9} />
      </span>
      <span style={{ display: "none" }}>
        <Sprite name="hero-climb" w={24} h={42} frames={2} />
      </span>
    </div>
  );
}
