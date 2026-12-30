import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import type { IconType } from "react-icons";
import { HiBriefcase, HiEnvelope, HiHome, HiOutlineBriefcase, HiOutlineEnvelope, HiOutlineHome, HiOutlineSquares2X2, HiOutlineWrench, HiSquares2X2, HiWrench } from "react-icons/hi2";
import { tabs, type Route, type Tab } from "./route";
import { Contact, Experience, Home, Projects, ProjectScreen, Skills } from "./screens";

const nav: Record<Tab, [label: string, off: IconType, on: IconType]> = {
  home: ["Home", HiOutlineHome, HiHome],
  projects: ["Projects", HiOutlineSquares2X2, HiSquares2X2],
  experience: ["Work", HiOutlineBriefcase, HiBriefcase],
  skills: ["Skills", HiOutlineWrench, HiWrench],
  contact: ["Contact", HiOutlineEnvelope, HiEnvelope],
};

/** Opening a project slides it over the list, going back slides it away. Tabs switch at once: a fade lets the background flash through. */
const move = {
  enter: (way: number) => (way ? { x: way > 0 ? "100%" : "-25%", zIndex: way > 0 ? 1 : 0 } : { x: 0, zIndex: 1 }),
  show: { x: 0 },
  exit: (way: number) => (way ? { x: way > 0 ? "-25%" : "100%", zIndex: way > 0 ? 0 : 1 } : { x: 0, zIndex: 0 }),
};

export default function Phone({ route, way = 0, editor = false, className = "" }: { route: Route; way?: number; editor?: boolean; className?: string }) {
  const { tab, slug } = route;
  const key = slug ? `${tab}/${slug}` : tab;
  const screens = useRef<HTMLDivElement>(null);
  const shown = useRef(key);
  useEffect(() => {
    if (shown.current === key) return;
    shown.current = key;
    screens.current?.querySelector<HTMLElement>(`[data-screen="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
  }, [key]);

  return (
    <div className={`phone ${className}`}>
      <div ref={screens} className="relative min-h-0 flex-1 overflow-hidden">
        <AnimatePresence initial={false} custom={way}>
          <motion.main
            key={key}
            data-screen={key}
            tabIndex={-1}
            custom={way}
            variants={move}
            initial="enter"
            animate="show"
            exit="exit"
            transition={way ? { type: "spring", stiffness: 420, damping: 42 } : { duration: 0 }}
            className="no-scrollbar absolute inset-0 overflow-y-auto overscroll-contain bg-white outline-none [container-type:size]"
          >
            {slug ? (
              <ProjectScreen slug={slug} />
            ) : (
              { home: <Home />, projects: <Projects />, experience: <Experience />, skills: <Skills />, contact: <Contact editor={editor} /> }[tab]
            )}
          </motion.main>
        </AnimatePresence>
      </div>
      <nav aria-label="Main" className="z-10 border-t border-edge bg-white px-2 pb-[max(10px,env(safe-area-inset-bottom))] pt-2">
        <ul className="mx-auto grid max-w-[520px] grid-cols-5">
          {tabs.map((id) => {
            const [label, Off, On] = nav[id];
            const active = id === tab;
            const Icon = active ? On : Off;
            return (
              <li key={id}>
                <a href={`#${id}`} aria-current={active ? "page" : undefined} className="flex min-h-14 flex-col items-center gap-0.5 text-[13px] font-medium">
                  <span className={`grid h-8 w-[58px] place-items-center rounded-full text-[23px] transition-colors ${active ? "bg-mint" : ""}`}>
                    <Icon aria-hidden />
                  </span>
                  {label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
