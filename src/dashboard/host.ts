import { getContent, isContent, PDF, setContent, type Content } from "../data/portfolio";

/** The part of the claude.ai artifact runtime this site uses. It is missing on Vercel and in local development. */
type Host = {
  use(name: "artifact"): Promise<{ publish(files: Record<string, string>): Promise<unknown> } | null>;
  use(name: "user"): Promise<{ canEdit(): Promise<boolean> } | null>;
  use(name: "downloads"): Promise<{ save(file: { filename: string; data: string | Blob }): Promise<unknown> } | null>;
};
const host = (window as { claude?: Host }).claude;
export const hosted = !!host;

const FILE = "content.json";
const DRAFT = "content-draft";
export const RESUME = "youssef-essam-resume.pdf";
const API = "/api/content";
const toJson = (content: Content) => JSON.stringify(content, null, 2) + "\n";

/** What visitors see now. The dashboard compares the draft with it. */
let published = getContent();
export const getPublished = () => published;

/** Loads the published content, so visitors never see older text first. On Vercel the content is already in the build. */
export async function loadContent() {
  if (!host) return;
  try {
    const res = await fetch(FILE, { cache: "no-cache", signal: AbortSignal.timeout(6000) });
    const saved: unknown = await res.json();
    if (isContent(saved)) {
      published = saved;
      setContent(saved);
    }
  } catch {
    // The content in the build is a complete fallback.
  }
}

/** Unsaved edits survive a reload: the page reloads by itself when a new version is saved elsewhere. */
export function keepDraft(content: Content | null) {
  try {
    if (content) sessionStorage.setItem(DRAFT, toJson(content));
    else sessionStorage.removeItem(DRAFT);
  } catch {
    // Storage can be off or full. The edits stay in the page.
  }
}
export function restoreDraft() {
  try {
    const draft: unknown = JSON.parse(sessionStorage.getItem(DRAFT) ?? "null");
    if (isContent(draft)) setContent(draft);
  } catch {
    keepDraft(null);
  }
}

export const canEdit = async () => (await (await host?.use("user"))?.canEdit()) ?? false;

const reasons: Record<string, string> = {
  conflict: "The content was changed somewhere else. Reload the page, check your edits and press Save again.",
  not_writer: "Only the owner of this page can save.",
  not_granted: "Only the owner of this page can save.",
  password: "That password is not right.",
  setup: "Saving is not set up yet. Add GITHUB_TOKEN and EDIT_PASSWORD (12 characters or more) in the Vercel project settings, then redeploy.",
  token: "GitHub refused the token. Check that GITHUB_TOKEN is still valid and may write to this repository.",
  content: "The server did not accept this content.",
  capability_disabled: "Saving here is off, because the page is shared publicly. Download the file instead.",
  too_large: "The pictures are too large. Remove one and save again.",
  rate_limited: "Too many saves. Wait a minute, then save again.",
};

/** The site's own server on Vercel. The password stays in memory only, so a reload asks for it again. */
let password = "";
let sha = "";
const hasDraft = () => {
  try {
    return !!sessionStorage.getItem(DRAFT);
  } catch {
    return false;
  }
};

async function api(init: RequestInit = {}): Promise<{ sha?: string; content?: unknown; error?: string }> {
  const headers = password ? { Authorization: `Bearer ${encodeURIComponent(password)}` } : undefined;
  const res = await fetch(API, { ...init, headers });
  // Without the function, a static server answers with a page or a 404.
  if (!res.headers.get("content-type")?.includes("json")) return { error: "none" };
  return res.json();
}

/** "login" when this site can save by itself, "none" when it can only download, or a message when the setup is incomplete. */
export async function checkServer(): Promise<string> {
  try {
    const { error } = await api();
    return error === "password" ? "login" : error === "setup" ? reasons.setup : "none";
  } catch {
    return "none";
  }
}

/** Loads the newest content from GitHub, which can be ahead of the build that is online. */
export async function signIn(given: string): Promise<string | undefined> {
  password = given;
  try {
    const { sha: newest, content, error } = await api();
    if (error || !newest) return reasons[error ?? ""] ?? "The server could not load the content. Try again.";
    if (!isContent(content)) return "The content file on GitHub is damaged. Restore an older version of src/data/content.json there.";
    sha = newest;
    published = content;
    if (!hasDraft()) setContent(content);
  } catch {
    return "The server did not answer. Check your connection and try again.";
  }
}

/** Saves for every visitor. Returns an error message, or nothing when it worked. */
export async function publishContent(content: Content): Promise<string | undefined> {
  if (!host) {
    try {
      const saved = await api({ method: "POST", body: JSON.stringify({ sha, content }) });
      if (saved.error || !saved.sha) return reasons[saved.error ?? ""] ?? "The save did not go through. Your edits are still here. Try again.";
      sha = saved.sha;
      published = content;
      keepDraft(null);
    } catch {
      return "The server did not answer. Your edits are still here. Try again.";
    }
    return;
  }
  try {
    const artifact = await host.use("artifact");
    if (!artifact) return "Saving is not available here. Download the file instead.";
    await artifact.publish({ [FILE]: toJson(content) });
    published = content;
    keepDraft(null);
  } catch (e) {
    return reasons[(e as { code?: string }).code ?? ""] ?? "The save did not go through. Your edits are still here. Try again.";
  }
}

export async function downloadContent(content: Content): Promise<string | undefined> {
  const data = toJson(content);
  if (host) {
    try {
      const downloads = await host.use("downloads");
      if (!downloads) return "Downloads are not available here.";
      await downloads.save({ filename: FILE, data });
    } catch {
      return "The download was cancelled.";
    }
    return;
  }
  saveFile(new Blob([data], { type: "application/json" }), FILE);
}

/** Gives the visitor the resume from the dashboard, or the one in public/. Returns an error message, or nothing when it worked. */
export async function downloadResume(resume?: string): Promise<string | undefined> {
  try {
    let data: Blob;
    if (resume) data = new Blob([Uint8Array.from(atob(resume.slice(PDF.length)), (c) => c.charCodeAt(0))], { type: "application/pdf" });
    else {
      const file = await fetch(RESUME);
      if (!file.ok) throw new Error(String(file.status));
      data = await file.blob();
    }
    // claude.ai blocks plain downloads, so there the file goes through its own save prompt.
    if (host) await (await host.use("downloads"))?.save({ filename: RESUME, data });
    else saveFile(data, RESUME);
  } catch {
    return "The download did not go through.";
  }
}

function saveFile(data: Blob, filename: string) {
  const url = URL.createObjectURL(data);
  Object.assign(document.createElement("a"), { href: url, download: filename }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
