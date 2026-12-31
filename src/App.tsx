import { MotionConfig } from "framer-motion";
import { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import About from "./content/About";
import Contact from "./content/Contact";
import Experience from "./content/Experience";
import Projects from "./content/Projects";
import Skills from "./content/Skills";
import { canEdit } from "./dashboard/host";
import { places, useContent } from "./data/portfolio";
import { useActiveSection } from "./hooks/useActiveSection";
import { px, tile } from "./world/art";
import Climber from "./world/Climber";
import Floor from "./world/Floor";
import HeroTravel, { type HeroPlace } from "./world/HeroTravel";
import Panel from "./world/Panel";
import Room, { type Target } from "./world/Room";
import Prop from "./world/Prop";
import Station from "./world/Station";
import Sprite from "./world/Sprite";
import Terminal from "./world/Terminal";
import { cairoTime, TIMES } from "./world/time";

const ids = ["home", ...places.map((p) => p.id)];
const content = { about: <About />, experience: <Experience />, projects: <Projects />, skills: <Skills />, contact: <Contact /> };

export default function App() {
  const { profile } = useContent();
  const [editor, setEditor] = useState(false);
  useEffect(() => {
    void canEdit().then(setEditor);
  }, []);
  const [open, setOpen] = useState<Target | null>(null);
  const [time, setTime] = useState(cairoTime);
  const active = useActiveSection(ids);
  const [hero, setHero] = useState<HeroPlace>("home");
  const close = () => setOpen(null);

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="fixed left-4 top-4 z-60 -translate-y-24 bg-pink px-4 py-2 font-bold text-ink focus:translate-y-0">
        Skip to content
      </a>
      <Navbar active={active} onTerminal={() => setOpen("terminal")} />

      <HeroTravel at={hero} onAt={setHero} />

      <main id="main">
        <Room
          onOpen={setOpen}
          paused={open !== null}
          away={hero !== "home"}
          time={time}
          onTime={() => setTime(TIMES[(TIMES.indexOf(time) + 1) % TIMES.length])}
        />

        <div className="relative">
          <Climber shown={hero === "ladder"} paused={open !== null} />
          <Floor
            id="projects"
            title="Projects"
            wall="concrete"
            tall={90}
            beside={["flow", "neon"]}
            deal={10}
            corner="monstera"
            onTerminal={() => setOpen("terminal")}
            props={
              <>
                <Station name="computer">
                  <Sprite name="computer" w={56} h={40} frames={10} fps={2.5} style={{ marginLeft: px(14) }} />
                  <Sprite name="desk" w={84} h={44} />
                </Station>
                <Station name="kiosk" />
                <Station name="phones" />
                <Station name="cabinet" />
                <Station name="alarm" />
                <Station name="launch" />
                <Station name="easel" />
                <Station name="robot" />
                <Sprite name="plant" w={30} h={52} />
                <Prop name="floorlamp" />
              </>
            }
          >
            <Projects />
          </Floor>
          <Floor
            id="about"
            title="About me"
            wall="slats"
            tall={118}
            beside={["wall-art-19", "ledge-9"]}
            deal={0}
            corner="rucksack"
            onTerminal={() => setOpen("terminal")}
            props={
              <>
                <Station name="bookshelf">
                  <Sprite name="bookshelf" w={48} h={118} frames={2} />
                </Station>
                <Station name="cat">
                  <Sprite name="cat-sleep" w={34} h={18} frames={2} fps={1} />
                </Station>
                <Station name="branches" />
                <Prop name="sofa" />
                <Station name="coffee" />
                <Prop name="floorlamp" />
                <Prop name="armchair" />
                <Prop name="monstera" />
                <Sprite name="plant" w={30} h={52} />
              </>
            }
          >
            <About />
          </Floor>
          <Floor
            id="experience"
            title="Experience"
            wall="panel"
            tall={112}
            beside={["calendar", "cork"]}
            deal={5}
            corner="bin"
            onTerminal={() => setOpen("terminal")}
            props={
              <>
                <Station name="workspace">
                  <Sprite name="workspace" w={54} h={112} frames={2} />
                </Station>
                <Station name="kanban" />
                <Station name="pipeline" />
                <Station name="meeting" />
                <Station name="rack" />
                <Prop name="monstera" />
                <Prop name="floorlamp" />
                <Sprite name="plant" w={30} h={52} />
              </>
            }
          >
            <Experience />
          </Floor>
          <Floor
            id="skills"
            title="Technical skills"
            wall="tiles"
            tall={92}
            beside={["pegs", "chalk"]}
            deal={18}
            corner="coffee"
            onTerminal={() => setOpen("terminal")}
            props={
              <>
                <Station name="toolbox">
                  <Sprite name="toolbox" w={42} h={34} frames={2} frame={1} />
                </Station>
                <Station name="terminal">
                  <Sprite name="terminal" w={36} h={48} frames={2} fps={2} />
                </Station>
                <Station name="blocs" />
                <Station name="layers" />
                <Station name="api" />
                <Station name="signpost" />
                <Station name="globe" />
                <Prop name="monstera" />
                <Station name="bin" />
                <Sprite name="plant" w={30} h={52} />
              </>
            }
          >
            <Skills />
          </Floor>

        <section
          id="contact"
          aria-labelledby="contact-title"
          className="tile relative bg-deep"
          style={{
            ...tile(`garden-${time}`, 320, 110),
            backgroundRepeat: "repeat-x",
            backgroundPosition: `calc(50% + ${px(107)}) bottom`,
            backgroundColor: { day: "#5aa5e6", dusk: "#40306e", night: "#0f1230" }[time],
          }}
        >
          <div className="tile" style={{ ...tile("beam", 48, 20), height: px(20) }} />
          <Sprite name={`sun-${time}`} w={19} h={19} className="absolute right-[9%] top-28" />
          <div aria-hidden className="absolute inset-0 hidden lg:block">
            <Prop name="balloon" className="absolute left-[6%] top-[22%]" style={{ animation: "bob 5s steps(4) infinite" }} />
            <Prop name="balloon" className="absolute right-[13%] top-[38%] min-[2500px]:right-[20%] [--s:2px]" style={{ animation: "bob 7s steps(4) infinite" }} />
            {[
              "left-[3%] top-[12%]",
              "left-[17%] top-[15%]",
              "left-[14%] top-[44%]",
              "left-[31%] top-[9%]",
              "right-[27%] top-[11%]",
              "right-[17%] top-[27%]",
              "right-[3%] top-[30%]",
            ].map((at) => (
              <Sprite key={at} name="cloud" w={24} h={8} className={`absolute ${at}`} />
            ))}
          </div>
          <div className="relative px-5 pt-14 sm:px-8">
            <h2
              id="contact-title"
              className="pixel-box mx-auto mb-10 w-fit bg-frame px-8 pb-3 pt-2 text-[clamp(2.1rem,5vw,3.2rem)] text-snow [--hi:var(--color-steel)] [--lo:var(--color-line)] [text-shadow:0_3px_0_var(--color-ink)]"
            >
              Contact
            </h2>
            <Contact />
            <div aria-hidden className="grid items-end justify-center gap-6 pb-1 pt-40 lg:grid-cols-[1fr_auto_1fr]">
              <div
                className="hidden flex-wrap-reverse content-start items-start justify-around self-end overflow-hidden lg:flex"
                style={{ height: px(96), columnGap: px(6) }}
              >
                <Prop name="tree" />
                <Prop name="bench" />
                <Prop name="bush" />
                <Prop name="lamppost" />
              </div>
              <div className="flex items-end gap-6">
                <Sprite name="mailbox" w={32} h={50} frames={2} frame={1} />
                {/* Where there is a ladder, he shows here only once he has climbed down it. */}
                <div data-hero="garden" className={hero === "garden" ? "" : "min-[1330px]:invisible"}>
                  <Sprite name="hero-wave" w={24} h={42} frames={2} fps={3} />
                </div>
                <Sprite name="cat-awake" w={34} h={18} frames={2} fps={1} />
              </div>
              <div
                className="hidden flex-wrap-reverse content-start items-start justify-around self-end overflow-hidden lg:flex min-[1330px]:mr-[max(66px,calc((100vw-1120px)/4+15px))]"
                style={{ height: px(92), columnGap: px(6) }}
              >
                <Prop name="lamppost" />
                <Prop name="picnic" />
                <Prop name="barbecue" />
                <Prop name="birdhouse" />
                <Prop name="fence" />
                <Prop name="bush" />
              </div>
            </div>
          </div>
        </section>
        </div>
      </main>

      <footer className="bg-night text-snow">
        <div
          className="tile"
          style={{ ...tile("grass", 64, 24), height: px(24), backgroundColor: { day: "#4a9164", dusk: "#1d403d", night: "#12262c" }[time] }}
        />
        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-x-8 [zoom:var(--z)] gap-y-2 px-5 pb-8 pt-4 sm:px-8">
          <p>
            <span className="font-pixel text-xl">{profile.name}</span>, {profile.title}
          </p>
          <p>
            © {new Date().getFullYear()} {profile.name}
          </p>
          <p className="flex gap-6 font-bold">
            {editor && (
              <a href="#dashboard" className="inline-flex min-h-11 items-center hover:text-cyan">
                Edit site
              </a>
            )}
            <a href={profile.github} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center hover:text-cyan">
              GitHub
            </a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center hover:text-cyan">
              LinkedIn
            </a>
          </p>
        </div>
      </footer>

      {open === "terminal" && (
        <Panel label="Terminal" onClose={close} header={<p className="py-1 font-term text-2xl text-cyan">&gt;_ terminal</p>}>
          <Terminal />
        </Panel>
      )}
      {open && open !== "terminal" && (
        <Panel
          label={places.find((p) => p.id === open)!.label}
          onClose={close}
          header={
            <div role="group" aria-label="Sections" className="flex flex-wrap gap-1 sm:gap-2">
              {places.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={id === open}
                  onClick={() => setOpen(id)}
                  className={`pbtn pixel-box px-2.5 text-[15px] sm:px-4 sm:text-base ${id === open ? "" : "pbtn-plain"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          }
        >
          <div
            key={open}
            tabIndex={0}
            role="region"
            aria-label="Section content"
            className="min-h-0 flex-1 overflow-y-auto border-[6px] border-ink bg-deep p-2 min-[390px]:p-4 sm:p-6"
          >
            {content[open]}
          </div>
        </Panel>
      )}
    </MotionConfig>
  );
}
