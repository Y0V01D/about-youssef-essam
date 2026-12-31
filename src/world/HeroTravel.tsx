import { useEffect, useRef } from "react";
import { places } from "../data/portfolio";
import Sprite from "./Sprite";

export type HeroPlace = "home" | "ladder" | "garden" | "move";

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const spot = (name: "home" | "ladder" | "garden") => document.querySelector(`[data-hero="${name}"]`)!.getBoundingClientRect();

/**
 * Carries Youssef between the room, the ladder and the garden. `step` runs 0 (room), 1 (at the ladder), 2 (climbing with the page),
 * 3 (foot of the ladder), 4 (by the mailbox): he walks 0 to 1 and 3 to 4, climbs 1 to 3, and goes back when the page scrolls up.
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
    const goal = () => {
      if (!spot("ladder").width) return 0;
      if (spot("garden").bottom <= innerHeight) return 4;
      return document.getElementById(places[0].id)!.getBoundingClientRect().top <= innerHeight * 0.6 ? 2 : 0;
    };
    const stops: Record<number, HeroPlace> = { 0: "home", 2: "ladder", 4: "garden" };

    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(now - last, 50)) / 1000;
      last = now;
      const home = spot("home");
      const ladder = spot("ladder");
      const garden = spot("garden");
      const end = goal();
      const dir = end > step ? 1 : -1;
      if (!ladder.width) step = 0;
      // Nobody sees a walk that is off screen, so skip it.
      const unseen = (r: DOMRect) => r.bottom < 64 || r.top > innerHeight;
      if (step < 1 && unseen(home)) step = dir > 0 ? 1 : 0;
      if (step > 3 && unseen(garden)) step = dir > 0 ? 4 : 3;

      const leg = clamp(dir > 0 ? Math.floor(step) : Math.ceil(step) - 1, 0, 3);
      const walking = leg === 0 || leg === 3;
      const [a, b] = [
        [home, ladder],
        [home, ladder],
        [ladder, garden],
        [ladder, garden],
      ][leg];
      // Climbing starts and ends no further than the edge of the screen.
      const edge = (r: DOMRect) => (r === ladder ? r.top : clamp(r.top, 64 - r.height, innerHeight));
      const seconds = walking
        ? clamp(Math.abs(b.left - a.left) / ((a.width / 24) * 260), 0.25, 1.6)
        : clamp(Math.abs(b.top - edge(a)) / 300, 0.3, 0.9);
      if (step !== end) step = clamp(step + (dir * dt) / seconds, leg, leg + 1);

      const box = ref.current!;
      const [walk, climb] = box.children as unknown as HTMLElement[];
      if (ladder.width) {
        const t = step - leg;
        const x = walking ? mix(a.left, b.left, t) : ladder.left;
        const y = walking ? (leg ? garden.top : home.top) : mix(edge(a), edge(b), t);
        const width = walking ? (leg ? garden.width : home.width) : mix(a.width, b.width, t);
        box.style.setProperty("--s", `${width / 24}px`);
        box.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
        walk.style.display = walking ? "block" : "none";
        walk.style.scale = `${(b.left < a.left ? -1 : 1) * dir} 1`;
        climb.style.display = walking ? "none" : "block";
        (climb.firstElementChild as HTMLElement).style.setProperty("--f", String(Math.floor(now / 130) % 2));
      }
      if (step === end) {
        frame = 0;
        show(stops[step]);
        return;
      }
      show("move");
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (frame || goal() === step) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        step = goal();
        show(stops[step]);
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
