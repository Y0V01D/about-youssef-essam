import { useState, type ReactNode } from "react";
import { HiArrowLeft, HiCheck, HiChevronRight, HiEnvelope, HiMapPin, HiPencilSquare, HiSquare2Stack } from "react-icons/hi2";
import { SiGithub } from "react-icons/si";
import { FaLinkedinIn } from "react-icons/fa6";
import mwsla from "../assets/mwsla.webp";
import TechLogo from "../components/TechLogo";
import { firstName, useContent, type Project } from "../data/portfolio";
import { slugOf } from "./route";

const icons: Record<string, string> = { mwsla };
/** Mwsla has its own brand colour. The others take turns. */
const look = (project: Project, i: number) => (project.art === "mwsla" ? "bg-navy text-white" : ["bg-leaf", "bg-peach"][(i + 1) % 2]);

function AppIcon({ project, className }: { project: Project; className: string }) {
  const src = project.art && icons[project.art];
  return src ? (
    <img src={src} alt="" className={`shrink-0 rounded-[24%] border border-white/20 ${className}`} />
  ) : (
    <span aria-hidden className={`grid shrink-0 place-items-center rounded-[24%] bg-forest font-extrabold text-white ${className}`}>
      {project.name.trim().charAt(0).toUpperCase()}
    </span>
  );
}

const Title = ({ children }: { children: ReactNode }) => <h1 className="text-[36px] font-bold leading-[1.1] tracking-[-0.02em]">{children}</h1>;
const Heading = ({ children }: { children: ReactNode }) => <h2 className="mb-3 mt-8 text-[22px] font-bold leading-tight">{children}</h2>;
const Page = ({ children }: { children: ReactNode }) => <div className="px-6 pb-8 pt-[calc(2.5rem+env(safe-area-inset-top))]">{children}</div>;

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item} className="flex items-center gap-2 rounded-full bg-leaf py-1 pl-1 pr-4 font-medium">
          <span className="grid size-9 place-items-center rounded-full bg-forest text-[17px]">
            <TechLogo name={item} />
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}

export function Home() {
  const { profile, about, experience } = useContent();
  return (
    <>
      <div className="bg-orange px-6 pb-14 pt-[calc(4.5rem+env(safe-area-inset-top))]">
        <h1 className="text-[clamp(46px,16cqw,62px)] font-extrabold leading-[0.98] tracking-[-0.035em] [overflow-wrap:anywhere]">
          Hi, I'm {firstName(profile.name)}
        </h1>
        <p className="mt-4 text-[21px] font-medium">{profile.title}</p>
      </div>
      <div className="-mt-7 rounded-t-[32px] bg-white px-6 pb-8 pt-7">
        <p>{profile.intro}</p>
        <dl className="mt-5 grid grid-cols-2 gap-3">
          <div className="flex flex-col-reverse justify-end rounded-[22px] bg-leaf p-4">
            <dt>experience</dt>
            <dd className="text-[clamp(17px,6.1cqw,24px)] font-bold leading-tight">{profile.experience}</dd>
          </div>
          <a href="#experience" className="flex flex-col rounded-[22px] bg-peach p-4">
            <dt className="sr-only">Company</dt>
            <dd className="text-[clamp(17px,6.1cqw,24px)] font-bold leading-tight [overflow-wrap:anywhere]">{experience.company.replace(/ LLC$/, "")}</dd>
            <dd>{experience.duration}</dd>
          </a>
        </dl>
        <Heading>About me</Heading>
        <div className="grid gap-3">
          {about.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
        </div>
        <Heading>Focus</Heading>
        <Chips items={profile.focus} />
      </div>
    </>
  );
}

export function Projects() {
  const { projects } = useContent();
  return (
    <Page>
      <Title>Projects</Title>
      <ul className="mt-6 grid gap-4">
        {projects.map((project, i) => (
          <li key={i}>
            <a
              href={`#projects/${encodeURIComponent(slugOf(project))}`}
              className={`block rounded-[28px] p-5 transition-transform active:scale-[0.97] motion-reduce:transition-none ${look(project, i)}`}
            >
              <span className="flex items-center gap-4">
                <AppIcon project={project} className="size-16 text-[30px]" />
                <span className="min-w-0 flex-1 text-[26px] font-bold leading-tight [overflow-wrap:anywhere]">{project.name}</span>
                <HiChevronRight aria-hidden className="shrink-0 text-2xl" />
              </span>
              <span className="mt-4 block">{project.description}</span>
              {project.stat && (
                <span className="mt-3 block font-bold">
                  {project.stat} {project.statLabel}
                </span>
              )}
            </a>
          </li>
        ))}
      </ul>
    </Page>
  );
}

export function ProjectScreen({ slug }: { slug: string }) {
  const { projects } = useContent();
  const i = projects.findIndex((p) => slugOf(p) === slug);
  if (i < 0) return <Projects />;
  const project = projects[i];
  return (
    <>
      <div className={`rounded-b-[32px] px-6 pb-7 pt-[calc(1.5rem+env(safe-area-inset-top))] ${look(project, i)}`}>
        <a href="#projects" className="-ml-2 inline-flex min-h-11 items-center gap-2 px-2 font-semibold">
          <HiArrowLeft aria-hidden className="text-xl" /> Projects
        </a>
        <div className="mt-4 flex items-center gap-4">
          <AppIcon project={project} className="size-20 text-[38px]" />
          <Title>{project.name}</Title>
        </div>
        <p className="mt-5">{project.description}</p>
        {project.stat && (
          <p className="mt-5 flex flex-wrap items-baseline gap-x-3">
            <span className="text-[44px] font-extrabold leading-none tracking-[-0.03em]">{project.stat}</span>
            {project.statLabel}
          </p>
        )}
      </div>
      {project.images.length > 0 && (
        <ul tabIndex={0} aria-label="Screenshots" className="no-scrollbar mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 [scroll-padding-inline:24px]">
          {project.images.map((src, n) => (
            <li key={n} className="shrink-0 snap-start">
              <img src={src} alt={`${project.name} screenshot ${n + 1}`} className="max-h-[440px] w-auto max-w-[290px] rounded-[20px] border border-edge" />
            </li>
          ))}
        </ul>
      )}
      <div className="px-6 pb-8">
        <Heading>What I did</Heading>
        <ul className="grid gap-3">
          {project.contributions.map((text, n) => (
            <li key={n} className="flex gap-3">
              <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-orange text-forest">
                <HiCheck className="[stroke-width:1.5] stroke-current" />
              </span>
              {text}
            </li>
          ))}
        </ul>
        <Heading>Built with</Heading>
        <Chips items={project.technologies} />
        {project.status && <p className="mt-8 rounded-[20px] bg-leaf p-4">{project.status}</p>}
      </div>
    </>
  );
}

export function Experience() {
  const { experience } = useContent();
  const now = experience.work.filter((w) => w.current);
  return (
    <Page>
      <Title>Experience</Title>
      <div className="mt-6 rounded-[28px] bg-forest p-6 text-white">
        <h2 className="text-[26px] font-bold leading-tight">{experience.company}</h2>
        <p className="mt-1">{experience.position}</p>
        <p>{experience.duration}</p>
      </div>
      {now.map(({ text }, i) => (
        <p key={i} className="mt-3 rounded-[28px] bg-orange p-6">
          <strong className="block">Now</strong>
          {text}
        </p>
      ))}
      <Heading>What I've done</Heading>
      <ul className="divide-y divide-edge">
        {experience.work
          .filter((w) => !w.current)
          .map(({ text }, i) => (
            <li key={i} className="py-3.5">
              {text}
            </li>
          ))}
      </ul>
    </Page>
  );
}

export function Skills() {
  const { skills } = useContent();
  return (
    <Page>
      <Title>Skills</Title>
      {skills.map(({ name, items }, i) => (
        <section key={i}>
          <Heading>{name}</Heading>
          <Chips items={items} />
        </section>
      ))}
    </Page>
  );
}

const row = "flex min-h-[60px] w-full items-center gap-3 rounded-[22px] bg-leaf px-4 text-left font-semibold";

export function Contact({ editor }: { editor: boolean }) {
  const { profile, contact } = useContent();
  const [copied, setCopied] = useState("");
  const copy = () =>
    navigator.clipboard.writeText(profile.email).then(
      () => setCopied("Copied"),
      () => setCopied("Couldn't copy. Press and hold the address."),
    );
  return (
    <Page>
      <Title>{contact.heading}</Title>
      <p className="mt-4">{contact.text}</p>
      <div className="mt-7 grid gap-3">
        <a href={`mailto:${profile.email}`} className={`${row} bg-forest! text-white`}>
          <HiEnvelope aria-hidden className="text-2xl" /> Write an email
        </a>
        <button type="button" onClick={copy} className={row}>
          <HiSquare2Stack aria-hidden className="shrink-0 text-2xl" />
          <span className="min-w-0 py-2 text-[clamp(14px,4.1cqw,17px)] [overflow-wrap:anywhere]">
            <span className="sr-only">Copy </span>
            {profile.email}
            <span role="status" className="block font-medium text-rust empty:hidden">
              {copied}
            </span>
          </span>
        </button>
        <a href={profile.github} target="_blank" rel="noreferrer" className={row}>
          <SiGithub aria-hidden className="text-2xl" /> GitHub
        </a>
        <a href={profile.linkedin} target="_blank" rel="noreferrer" className={row}>
          <FaLinkedinIn aria-hidden className="text-2xl" /> LinkedIn
        </a>
        {editor && (
          <a href="#dashboard" className={row}>
            <HiPencilSquare aria-hidden className="text-2xl" /> Edit site
          </a>
        )}
      </div>
      <p className="mt-6 flex items-center gap-2">
        <HiMapPin aria-hidden className="text-xl" /> {profile.location}
      </p>
    </Page>
  );
}
