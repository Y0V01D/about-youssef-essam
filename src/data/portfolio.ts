import { useSyncExternalStore } from "react";
import initial from "./content.json" with { type: "json" };

export type Project = {
  /** Which pixel drawing and icon to show. Projects added in the dashboard have none. */
  art?: string;
  name: string;
  description: string;
  technologies: string[];
  contributions: string[];
  status: string;
  /** Screenshots as data URLs. They replace the drawing. */
  images: string[];
  stat: string;
  statLabel: string;
};
export type Work = { text: string; current?: boolean };
export type Content = {
  profile: Record<"name" | "title" | "location" | "email" | "github" | "linkedin" | "intro" | "experience", string> & {
    focus: string[];
    /** A PDF as a data URL, put here by the dashboard. Without it, visitors get public/youssef-essam-resume.pdf. */
    resume?: string;
  };
  projects: Project[];
  about: string[];
  experience: { company: string; position: string; duration: string; work: Work[] };
  skills: { name: string; items: string[] }[];
  contact: { heading: string; text: string };
};

/** The five places in the apartment. `object` is what stands for the section in the room. The page and the menu follow this order. */
export const places = [
  { id: "projects", label: "Projects", object: "Computer" },
  { id: "about", label: "About", object: "Bookshelf" },
  { id: "experience", label: "Experience", object: "Workspace" },
  { id: "skills", label: "Skills", object: "Toolbox" },
  { id: "contact", label: "Contact", object: "Mailbox" },
] as const;

export type PlaceId = (typeof places)[number]["id"];

export const PDF = "data:application/pdf;base64,";

let content: Content = initial;
const listeners = new Set<() => void>();

export const getContent = () => content;
export function setContent(next: Content) {
  content = next;
  listeners.forEach((l) => l());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export const useContent = () => useSyncExternalStore(subscribe, getContent);

const text = (v: unknown) => typeof v === "string";
const texts = (v: unknown) => Array.isArray(v) && v.every(text);
const list = (v: unknown, ok: (item: never) => boolean) => Array.isArray(v) && v.every((item) => item && ok(item as never));

/** True when the file has every part the site draws. A damaged file must not blank the page. */
export function isContent(v: unknown): v is Content {
  const c = v as Content;
  return !!(
    c?.profile &&
    c.experience &&
    c.contact &&
    [c.profile.name, c.profile.title, c.profile.location, c.profile.email, c.profile.github, c.profile.linkedin, c.profile.intro].every(text) &&
    text(c.profile.experience) &&
    texts(c.profile.focus) &&
    (c.profile.resume === undefined || text(c.profile.resume)) &&
    list(
      c.projects,
      (p: Project) => [p.name, p.description, p.status, p.stat, p.statLabel].every(text) && [p.technologies, p.contributions, p.images].every(texts),
    ) &&
    texts(c.about) &&
    [c.experience.company, c.experience.position, c.experience.duration].every(text) &&
    list(c.experience.work, (w: Work) => text(w.text)) &&
    list(c.skills, (s: Content["skills"][number]) => text(s.name) && texts(s.items)) &&
    text(c.contact.heading) &&
    text(c.contact.text)
  );
}

export const firstName = (name: string) => name.trim().split(/\s+/)[0];

/** What must be fixed before saving, in words for the dashboard. */
export function problems({ profile, projects, skills }: Content): string[] {
  return [
    !profile.name.trim() && "Your name is empty.",
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email) && "The email address is not complete.",
    !/^https:\/\/\S+\.\S+/.test(profile.github) && "The GitHub link must start with https://",
    !/^https:\/\/\S+\.\S+/.test(profile.linkedin) && "The LinkedIn link must start with https://",
    !!profile.resume && !profile.resume.startsWith(PDF) && "The resume is not a PDF.",
    projects.some((p) => !p.name.trim()) && "A project has no name.",
    projects.some((p) => p.images.some((src) => !src.startsWith("data:image/"))) && "A project has a picture that is not an image.",
    skills.some((s) => !s.name.trim()) && "A skill group has no name.",
  ].filter((p) => p !== false);
}
