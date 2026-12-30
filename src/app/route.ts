import type { Project } from "../data/portfolio";

export const tabs = ["home", "projects", "experience", "skills", "contact"] as const;
export type Tab = (typeof tabs)[number];
/** A tab, or a project opened from the Projects tab. */
export type Route = { tab: Tab; slug?: string };

export const slugOf = ({ name }: Pick<Project, "name">) =>
  name
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

/** Reads the address, such as #projects/mwsla. Anything unknown opens Home, so old links still work. */
export function parse(hash: string): Route {
  let path = hash.replace(/^#/, "");
  try {
    path = decodeURIComponent(path);
  } catch {
    // A broken address is read as it is.
  }
  const [id, slug] = path.split("/");
  const tab = tabs.find((t) => t === id) ?? "home";
  return tab === "projects" && slug ? { tab, slug } : { tab };
}

/** Which way the next screen moves: 1 opens a project, -1 goes back to the list, 0 switches tab. */
export const direction = (from: Route, to: Route) => (from.tab === to.tab ? Number(!!to.slug) - Number(!!from.slug) : 0);
