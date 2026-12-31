import Sprite from "../world/Sprite";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { HiBars2, HiXMark } from "react-icons/hi2";
import { firstName, places, useContent } from "../data/portfolio";

const sections = [{ id: "home", label: "Home" }, ...places];

export default function Navbar({ active, onTerminal }: { active: string; onTerminal: () => void }) {
  const { profile } = useContent();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const wide = matchMedia("(min-width: 1024px)");
    const onWide = () => setOpen(false);
    document.body.style.overflow = "hidden";
    addEventListener("keydown", close);
    wide.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = "";
      removeEventListener("keydown", close);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b-[3px] border-ink bg-night text-snow shadow-[inset_0_3px_var(--color-pink)]">
      <nav aria-label="Main" className="mx-auto flex h-[61px] max-w-[calc(1440px*var(--z))] items-center px-5 sm:px-8 justify-between">
        <a href="#home" className="flex min-h-11 min-w-0 items-center gap-3 font-pixel text-2xl [--s:2px]">
          <Sprite name="logo-mark" w={16} h={26} />
          <span className="max-w-[14ch] truncate uppercase">{firstName(profile.name)}</span>
        </a>

        <ul className="hidden h-full gap-6 lg:flex xl:gap-8">
          {sections.map(({ id, label }) => (
            <li key={id} className="relative">
              <a
                href={`#${id}`}
                aria-current={active === id ? "location" : undefined}
                className={`flex h-full items-center font-bold hover:text-cyan ${active === id ? "text-cyan" : ""}`}
              >
                {label}
              </a>
              {active === id && (
                <motion.span layoutId="active-section" transition={{ duration: 0.35 }} className="absolute inset-x-0 bottom-0 h-[6px] bg-hot" />
              )}
            </li>
          ))}
          <li className="flex items-center">
            <button type="button" onClick={onTerminal} className="min-h-11 font-term text-2xl text-cyan hover:text-snow">
              &gt;_ terminal
            </button>
          </li>
        </ul>

        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
          className="-mr-2.5 grid size-11 place-items-center text-2xl lg:hidden"
        >
          {open ? <HiXMark aria-hidden /> : <HiBars2 aria-hidden />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-x-0 top-full h-[calc(100dvh-64px)] overflow-y-auto bg-night lg:hidden"
          >
            <ul className="px-5 py-5 [@media(max-height:560px)]:grid [@media(max-height:560px)]:grid-cols-2 [@media(max-height:560px)]:gap-x-8">
              {sections.map(({ id, label }, i) => (
                <motion.li
                  key={id}
                  initial={{ x: -16 }}
                  animate={{ x: 0 }}
                  transition={{ delay: i * 0.03, duration: 0.35 }}
                  className="border-b-[3px] border-line"
                >
                  <a
                    href={`#${id}`}
                    onClick={() => setOpen(false)}
                    aria-current={active === id ? "location" : undefined}
                    className={`block py-3 font-pixel text-4xl ${active === id ? "text-cyan" : ""}`}
                  >
                    {label}
                  </a>
                </motion.li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onTerminal();
                  }}
                  className="py-4 font-term text-3xl text-cyan"
                >
                  &gt;_ terminal
                </button>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
