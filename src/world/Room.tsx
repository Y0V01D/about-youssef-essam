import { animate, motion, useAnimationFrame, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { firstName, places, useContent, type PlaceId } from "../data/portfolio";
import ResumeLink from "../components/ResumeLink";
import { px, tile } from "./art";
import { SIZE, type Item, type Layout } from "./layout";
import Prop from "./Prop";
import Sprite from "./Sprite";
import type { Time } from "./time";
import { useLayout } from "./useLayout";

export type Target = PlaceId | "terminal";
const HERO_W = 24;

const spots: { item: Item; target: Target; object: string; label: string }[] = [
  { item: "toolbox", target: "skills", object: "Toolbox", label: "Technical skills" },
  { item: "terminal", target: "terminal", object: "Old terminal", label: "Type commands" },
  { item: "bookshelf", target: "about", object: "Bookshelf", label: "About me" },
  { item: "computer", target: "projects", object: "Computer", label: "Projects" },
  { item: "workspace", target: "experience", object: "Workspace", label: "Experience" },
  { item: "mailbox", target: "contact", object: "Mailbox", label: "Contact" },
];

const drawing: Record<Item, (on: boolean) => ReactNode> = {
  toolbox: (on) => <Sprite name="toolbox" w={42} h={34} frames={2} frame={+on} />,
  terminal: () => <Sprite name="terminal" w={36} h={48} frames={2} fps={2} />,
  bookshelf: (on) => <Sprite name="bookshelf" w={48} h={118} frames={2} frame={+on} />,
  computer: (on) => (
    <>
      <Sprite name="computer" w={56} h={40} frames={10} fps={on ? 7 : 2.5} style={{ marginLeft: px(17) }} />
      <Sprite name="desk" w={84} h={44} />
    </>
  ),
  workspace: (on) => <Sprite name="workspace" w={54} h={112} frames={2} frame={+on} />,
  mailbox: (on) => <Sprite name="door" w={54} h={112} frames={2} frame={+on} />,
};

function Backdrop({ room, time, onTime }: { room: Layout; time: Time; onTime: () => void }) {
  const desk = room.x.computer!;
  const windowTop = room.base - 152;
  const shelf = room.x.bookshelf;
  return (
    <>
      <div className="tile absolute inset-0" style={tile("wall-panel", 48, 48)} />
      <div className="tile absolute inset-x-0" style={{ ...tile("wainscot", 32, 26), top: px(room.base - 26), height: px(26) }} />
      <div className="tile floor3d absolute inset-x-0" style={{ ...tile("floor", 96, 32), top: px(room.base), height: px(2 * (room.h - room.base)) }} />
      <button
        type="button"
        onClick={onTime}
        aria-label={`Window: it is ${time} outside. Change the time of day`}
        title="Change the time of day"
        className="absolute overflow-hidden"
        style={{ left: px(desk + 2), top: px(windowTop), width: px(80), height: px(58) }}
      >
        <Sprite name={`view-${time}`} w={72} h={50} className="absolute" style={{ left: px(4), top: px(4) }} />
        <Sprite
          name="cloud"
          w={24}
          h={8}
          className="absolute"
          style={{ left: 0, top: px(8), animation: "drift 60s steps(306) infinite", animationDelay: "-22s" }}
        />
        <Sprite
          name="cloud"
          w={24}
          h={8}
          className="absolute"
          style={{ left: 0, top: px(18), animation: "drift 90s steps(306) infinite", animationDelay: "-60s" }}
        />
        <Sprite
          name="felucca"
          w={12}
          h={13}
          className="absolute"
          style={{ left: 0, top: px(28), animation: "drift 44s steps(204) infinite", animationDelay: "-19s" }}
        />
        <Sprite name="window" w={80} h={58} className="absolute inset-0" />
      </button>
      <Sprite name="curtains" w={100} h={60} className="pointer-events-none absolute" style={{ left: px(desk - 8), top: px(windowTop - 5) }} />

      {shelf !== undefined && room.gap >= 12 && (
        <Sprite name="pendant" w={38} h={40} className="absolute top-0" style={{ left: px(shelf + 47 + room.gap / 2 - 19) }} />
      )}
      {room.board && room.base >= 205 && (
        <Sprite name="clock" w={18} h={18} className="absolute" style={{ left: px(room.x.mailbox! + 18), top: px(room.base - 140) }} />
      )}
      {room.board && room.board.logo && (
        <span role="img" aria-label="Youssef Essam logo" className="absolute" style={{ left: px(room.board.x + room.board.w / 2 - 56), top: px(6) }}>
          <Sprite name="logo-sign" w={112} h={58} />
        </span>
      )}
      {shelf !== undefined && room.h > 235 && room.board && (
        <Sprite name="picture" w={30} h={24} className="absolute" style={{ left: px(shelf + 9), top: px(room.base - 118 - 34) }} />
      )}
      {room.x.workspace !== undefined && room.base >= 205 && (
        <Sprite name="aircon" w={52} h={20} className="absolute" style={{ left: px(room.x.workspace + 1), top: px(room.base - 140) }} />
      )}
      {windowTop >= 30 && (
        <div
          className="tile absolute right-0 top-0"
          style={{ ...tile("lights", 64, 22), height: px(22), left: px(room.board?.logo ? room.board.x + room.board.w + 6 : 0) }}
        />
      )}
      {windowTop >= 64 && <Prop name="longshelf" className="absolute" style={{ left: px(desk + 4), top: px(windowTop - 38) }} />}
      {room.board &&
        room.h - room.base >= 36 &&
        (
          [
            ["cables", 0.05],
            ["keyboard", 0.25],
            ["headset", 0.44],
            ["rucksack", 0.8],
          ] as const
        ).map(([name, at]) => <Prop key={name} name={name} className="absolute" style={{ left: px(Math.round(room.w * at)), bottom: px(3) }} />)}
      <Sprite name="rug" w={120} h={14} className="absolute" style={{ left: px(desk - 18), top: px(room.base + 3) }} />
    </>
  );
}

function Cat({ left, bottom }: { left: number; bottom: number }) {
  const [awake, setAwake] = useState(0);
  useEffect(() => {
    if (!awake) return;
    const t = setTimeout(() => setAwake(0), 3200);
    return () => clearTimeout(t);
  }, [awake]);
  return (
    <button type="button" aria-label="Pet the cat" onClick={() => setAwake((n) => n + 1)} className="absolute" style={{ left: px(left), bottom: px(bottom) }}>
      {awake > 0 && (
        <Sprite key={awake} name="heart" w={9} h={8} className="absolute" style={{ left: px(6), top: px(-8), animation: "heart 1.2s steps(12) forwards" }} />
      )}
      <Sprite name={awake ? "cat-awake" : "cat-sleep"} w={34} h={18} frames={2} fps={awake ? 3 : 1} />
    </button>
  );
}

export function Board({ onOpen, className, style }: { onOpen: (t: Target) => void; className: string; style?: CSSProperties }) {
  const { profile } = useContent();
  return (
    <div className={`paper pixel-box flex flex-col justify-center ${className}`} style={style}>
      <h1 className="text-[clamp(2.5rem,11.5vw,3.75rem)] text-cyan lg:text-[3.6rem]">{profile.name}</h1>
      <p className="font-pixel text-2xl text-pink">{profile.title}</p>
      <p className="mt-3 max-w-[46ch] leading-normal">{profile.intro}</p>
      <div className="-ml-[3px] mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
        <button type="button" className="pbtn pixel-box" onClick={() => onOpen("projects")}>
          View Projects
        </button>
        <button type="button" className="pbtn pbtn-plain pixel-box" onClick={() => onOpen("contact")}>
          Contact Me
        </button>
        <ResumeLink>Resume</ResumeLink>
      </div>
      <div className="mt-1 flex gap-6 font-bold">
        <a href={profile.github} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 hover:text-pink">
          <FaGithub aria-hidden /> GitHub
        </a>
        <a href={profile.linkedin} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 hover:text-pink">
          <FaLinkedinIn aria-hidden /> LinkedIn
        </a>
      </div>
    </div>
  );
}

type Props = { onOpen: (t: Target) => void; paused: boolean; away: boolean; time: Time; onTime: () => void };

export default function Room({ onOpen, paused, away, time, onTime }: Props) {
  const { profile } = useContent();
  const room = useLayout();
  const reduced = useReducedMotion();
  const x = useMotionValue(room.start);
  const y = useMotionValue(0);
  const left = useTransform(x, (v) => `calc(${Math.round(v)} * var(--s))`);
  const [pose, setPose] = useState<"wave" | "idle" | "walk">("wave");
  const [facing, setFacing] = useState(1);
  const [hover, setHover] = useState<Item | null>(null);
  const [near, setNear] = useState<Item | null>(null);
  const [visited, setVisited] = useState<Item[]>([]);
  const held = useRef(0);
  const trip = useRef<{ stop: () => void } | null>(null);
  const visible = spots.filter((s) => room.x[s.item] !== undefined);
  const active = hover ?? near;
  // Text on the wall grows with the room, in quarter steps, once its panel is clearly wider than the text needs.
  const grow = room.board ? Math.max(1, Math.floor((room.board.w * room.scale) / 160) / 4) : 1;

  useEffect(() => {
    trip.current?.stop();
    x.set(room.start);
  }, [room, x]);

  useEffect(() => {
    const t = setTimeout(() => setPose((p) => (p === "wave" ? "idle" : p)), 2600);
    return () => clearTimeout(t);
  }, []);

  const visit = (item: Item, target: Target) => {
    trip.current?.stop();
    const to = room.x[item]! + SIZE[item][0] / 2 - HERO_W / 2;
    const distance = to - x.get();
    const arrive = () => {
      setPose("idle");
      setVisited((v) => [...v, item]);
      onOpen(target);
    };
    if (reduced || Math.abs(distance) < 6) return arrive();
    setFacing(Math.sign(distance));
    setPose("walk");
    trip.current = animate(x, to, { duration: Math.min(0.9, Math.max(0.2, Math.abs(distance) / 260)), ease: "linear", onComplete: arrive });
  };

  // The buttons on the sign and under the room use the same walk when the object is on screen.
  const go = (target: Target) => {
    const spot = visible.find((s) => s.target === target);
    if (spot) visit(spot.item, target);
    else onOpen(target);
  };

  const visitNear = useRef(() => {});
  useEffect(() => {
    visitNear.current = () => {
      const spot = spots.find((s) => s.item === near);
      if (spot) visit(spot.item, spot.target);
    };
  });

  useEffect(() => {
    held.current = 0;
    if (paused) return;
    // Codes are places on the keyboard, so these work with an Arabic layout too.
    const dir: Record<string, number> = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 };
    const down = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || scrollY > innerHeight * 0.4) return;
      if (dir[e.code]) {
        e.preventDefault();
        // A focused button would take Space for itself, so walking lets go of it.
        (document.activeElement as HTMLElement | null)?.blur();
        trip.current?.stop();
        held.current = dir[e.code];
        setFacing(dir[e.code]);
        setPose("walk");
      } else if (e.code === "Space" && e.target === document.body && !reduced) {
        e.preventDefault();
        if (!y.isAnimating()) animate(y, [0, -20 * room.scale, 0], { duration: 0.5, ease: ["easeOut", "easeIn"] });
      } else if (e.repeat) return;
      else if (e.code === "KeyW" || e.code === "KeyE") visitNear.current();
      else if (e.code === "KeyS") document.getElementById("projects")?.scrollIntoView();
    };
    const halt = () => {
      if (!held.current) return;
      held.current = 0;
      setPose("idle");
    };
    const up = (e: KeyboardEvent) => dir[e.code] === held.current && halt();
    addEventListener("keydown", down);
    addEventListener("keyup", up);
    addEventListener("blur", halt);
    return () => {
      removeEventListener("keydown", down);
      removeEventListener("keyup", up);
      removeEventListener("blur", halt);
    };
  }, [paused, reduced, room.scale, y]);

  useAnimationFrame((_, delta) => {
    if (!held.current) return;
    const ends = visible.map((s) => [room.x[s.item]!, room.x[s.item]! + SIZE[s.item][0] - HERO_W]).flat();
    const next = Math.min(Math.max(...ends), Math.max(Math.min(...ends), x.get() + held.current * Math.min(delta, 50) * 0.12));
    x.set(next);
    const middle = next + HERO_W / 2;
    const spot = visible.find((s) => Math.abs(room.x[s.item]! + SIZE[s.item][0] / 2 - middle) < SIZE[s.item][0] / 2);
    setNear(spot?.item ?? null);
  });

  return (
    <section id="home" aria-label={`${firstName(profile.name)}'s workspace`} className="bg-deep" style={{ "--s": `${room.scale}px`, "--z": grow } as CSSProperties}>
      {!room.board && (
        <div className="tile px-5 pb-8 pt-7" style={tile("wall-panel", 48, 48)}>
          <Board onOpen={go} className="mx-auto max-w-[560px] p-6" />
        </div>
      )}

      <div className="relative overflow-hidden" style={{ height: px(room.h) }}>
        <Backdrop room={room} time={time} onTime={onTime} />

        {room.board && (
          <Board
            onOpen={go}
            className="absolute px-8 py-5"
            style={{
              left: px(room.board.x),
              width: px(room.board.w),
              top: `calc(${(room.board.bottom + (room.board.logo ? 62 : 6)) / 2} * var(--s))`,
              transform: "translateY(-50%)",
              maxHeight: px(room.board.bottom - (room.board.logo ? 62 : 4)),
            }}
          />
        )}

        {visible.map(({ item, target, object, label }) => {
          const [w, h] = SIZE[item];
          const on = active === item;
          return (
            <motion.button
              key={item}
              type="button"
              aria-label={`${object}: ${label}`}
              onClick={() => visit(item, target)}
              onHoverStart={() => setHover(item)}
              onHoverEnd={() => setHover((h) => (h === item ? null : h))}
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && setHover(item)}
              onBlur={() => setHover(null)}
              className="absolute text-left focus-visible:outline-offset-2"
              style={{ left: px(room.x[item]!), top: px(room.base - h), width: px(w), height: px(h) }}
            >
              {drawing[item](on)}
              {!visited.includes(item) && !on && (
                <Sprite
                  name="marker"
                  w={9}
                  h={6}
                  className="absolute"
                  style={{
                    left: px(w / 2 - 4),
                    top: px(item === "mailbox" ? 46 : item === "workspace" ? 50 : item === "bookshelf" ? 8 : -9),
                    animation: "bob 1.6s steps(3) infinite",
                  }}
                />
              )}
            </motion.button>
          );
        })}

        {room.board && room.x.workspace !== undefined && (
          <div className="absolute" style={{ left: px(room.x.workspace + 2), top: 0, width: px(106 + room.gap) }}>
            <span aria-hidden className="absolute left-6 top-0 bg-steel" style={{ width: px(1), height: px(14) }} />
            <span aria-hidden className="absolute right-6 top-0 bg-steel" style={{ width: px(1), height: px(14) }} />
            <p
              className="pixel-box bg-frame px-4 py-2 text-balance text-center text-[calc(16px*var(--z))] font-bold leading-snug text-snow [--hi:var(--color-steel)] [--lo:var(--color-line)]"
              style={{ marginTop: px(14) }}
            >
              Click anything, or walk with <kbd className="whitespace-nowrap font-sans">A D</kbd>, jump with <kbd className="font-sans">Space</kbd> and press{" "}
              <kbd className="font-sans">E</kbd>
            </p>
          </div>
        )}

        <Cat left={room.x.computer! + 66} bottom={room.board ? room.h - room.base - 17 : 2} />

        <motion.div
          data-hero="home"
          aria-hidden
          className="pointer-events-none absolute left-0"
          style={{ x: left, y, bottom: px(room.board ? room.h - room.base - 13 : 5), visibility: away ? "hidden" : undefined }}
        >
          <span className="block" style={{ scale: `${pose === "walk" ? facing : 1} 1` }}>
            {pose === "walk" && <Sprite name="hero-walk" w={24} h={42} frames={4} fps={9} />}
            {pose === "wave" && <Sprite name="hero-wave" w={24} h={42} frames={2} fps={4} />}
            {pose === "idle" && <Sprite name="hero-idle" w={24} h={42} frames={8} fps={3} />}
          </span>
        </motion.div>

        {visible
          .filter((s) => s.item === active)
          .map(({ item, object, label }) => {
            const [w, h] = SIZE[item];
            return (
              <motion.div
                key={item}
                aria-hidden
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.12 }}
                className="paper pixel-box pointer-events-none absolute z-10 w-max px-4 py-1.5 leading-tight"
                style={{
                  left: `clamp(8px, calc(${room.x[item]! + w / 2} * var(--s) - 76px), 100% - 170px)`,
                  top: `calc(${room.base - Math.min(h, 88)} * var(--s) - 62px)`,
                }}
              >
                <span className="block font-pixel text-xl">{label}</span>
                <span className="text-[15px] text-mute">{near === item && !hover ? "Press E to open" : object}</span>
              </motion.div>
            );
          })}
      </div>

      {!room.board && (
        <ul className="grid grid-cols-2 gap-3 bg-night p-5 min-[480px]:grid-cols-3 md:grid-cols-5" aria-label="Things in this room">
          {places.map(({ id, label, object }) => (
            <li key={id} className="last:col-span-2 md:last:col-span-1">
              <button type="button" onClick={() => onOpen(id)} className="pixel-box paper w-full px-3 py-2 text-left leading-tight">
                <span className="block font-pixel text-xl">{label}</span>
                <span className="text-[15px] text-mute">{object}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
