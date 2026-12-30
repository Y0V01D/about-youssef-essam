import { getContent, places, type Content } from "../data/portfolio.ts";

export type Line = { text: string; href?: string };
const lines = (...text: string[]): Line[] => text.map((t) => ({ text: t }));

const commands: Record<string, { hint: string; run: (content: Content) => Line[] }> = {
  help: {
    hint: "list the commands",
    run: () => lines(...Object.entries(commands).map(([name, c]) => `${name.padEnd(12)}${c.hint}`), `${"clear".padEnd(12)}empty the screen`),
  },
  about: {
    hint: "who I am",
    run: ({ profile, about }) =>
      lines(`${profile.name}, ${profile.title}, ${profile.location}`, `${profile.experience} building and maintaining mobile apps`, about.at(-1) ?? ""),
  },
  projects: {
    hint: "what I have worked on",
    run: ({ projects }) => projects.flatMap((p) => lines(p.name, `  ${p.description}`, `  ${p.technologies.join(", ")}`, `  ${p.status}`)),
  },
  skills: { hint: "my toolbox", run: ({ skills }) => lines(...skills.map((s) => `${s.name.padEnd(14)}${s.items.join(", ")}`)) },
  experience: {
    hint: "where I work",
    run: ({ experience }) =>
      lines(`${experience.company}, ${experience.position}, ${experience.duration}`, ...experience.work.map((w) => `  ${w.current ? ">" : "-"} ${w.text}`)),
  },
  contact: {
    hint: "how to reach me",
    run: ({ profile }) => [
      { text: profile.email, href: `mailto:${profile.email}` },
      { text: profile.linkedin, href: profile.linkedin },
    ],
  },
  github: { hint: "my code", run: ({ profile }) => [{ text: profile.github, href: profile.github }] },
};

/** Returns null when the screen should be cleared. */
export function runCommand(input: string): Line[] | null {
  const name = input.trim().toLowerCase();
  if (!name) return [];
  if (name === "clear") return null;
  if (Object.hasOwn(commands, name)) return commands[name].run(getContent());
  const close = [...Object.keys(commands), ...places.map((p) => p.id)].find((c) => c.startsWith(name.slice(0, 3)));
  return lines(`"${name}" is not a command. ${close ? `Did you mean ${close}?` : "Type help to see the list."}`);
}
