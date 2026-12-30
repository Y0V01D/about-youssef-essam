import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import About from "../content/About";
import Contact from "../content/Contact";
import Experience from "../content/Experience";
import Projects from "../content/Projects";
import Skills from "../content/Skills";
import { problems, setContent, useContent, type Content, type Project } from "../data/portfolio";
import { Board } from "../world/Room";
import { Field, Lines, Pictures, Resume, Rows } from "./fields";
import { canEdit, checkServer, downloadContent, getPublished, hosted, keepDraft, publishContent, signIn } from "./host";

const blankProject: Project = { name: "", description: "", technologies: [], contributions: [], status: "", images: [], stat: "", statLabel: "" };

const tabs = {
  profile: { label: "Profile", preview: <Board onOpen={() => {}} className="p-8" /> },
  projects: { label: "Projects", preview: <Projects /> },
  about: { label: "About", preview: <About /> },
  experience: { label: "Experience", preview: <Experience /> },
  skills: { label: "Skills", preview: <Skills /> },
  contact: { label: "Contact", preview: <Contact /> },
};
type Tab = keyof typeof tabs;

function Login({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage("Checking…");
    const error = await signIn(password);
    if (error) setMessage(error);
    else onDone();
  };
  return (
    <main className="grid min-h-dvh place-items-center bg-night p-4 text-snow">
      <form onSubmit={submit} className="paper pixel-box grid w-full max-w-[420px] gap-4 p-7">
        <h1 className="text-3xl text-cyan">Edit site</h1>
        <input type="text" name="username" autoComplete="username" defaultValue="editor" hidden />
        <Field label="Password" type="password" value={password} onChange={setPassword} />
        <div className="flex flex-wrap gap-2">
          <button type="submit" className="pbtn pixel-box" disabled={!password || message === "Checking…"}>
            Sign in
          </button>
          <a href="#home" className="pbtn pbtn-plain pixel-box">
            Back to site
          </a>
        </div>
        <p role="status" className="min-h-7">
          {message}
        </p>
      </form>
    </main>
  );
}

export default function Dashboard() {
  // On claude.ai the viewer is already known. Elsewhere, ask the site's own server first.
  const [server, setServer] = useState(hosted ? "open" : "checking");
  useEffect(() => {
    if (!hosted) void checkServer().then(setServer);
  }, []);
  if (server === "checking") return <p className="min-h-dvh bg-night p-8 text-snow">Loading…</p>;
  if (server === "login") return <Login onDone={() => setServer("open")} />;
  return <Editor canSave={server === "open"} notice={server === "open" || server === "none" ? "" : server} />;
}

function Editor({ canSave, notice }: { canSave: boolean; notice: string }) {
  const content = useContent();
  const [tab, setTab] = useState<Tab>("profile");
  const [message, setMessage] = useState(notice);
  const [saving, setSaving] = useState(false);
  const [asking, setAsking] = useState(false);
  const [owner, setOwner] = useState(true);
  const dirty = JSON.stringify(content) !== JSON.stringify(getPublished());
  const wrong = problems(content);

  useEffect(() => {
    if (hosted) void canEdit().then(setOwner);
  }, []);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  const update = (patch: Partial<Content>) => {
    const next = { ...content, ...patch };
    setContent(next);
    keepDraft(next);
    setMessage("");
    setAsking(false);
  };
  const profile = (patch: Partial<Content["profile"]>) => update({ profile: { ...content.profile, ...patch } });
  const job = (patch: Partial<Content["experience"]>) => update({ experience: { ...content.experience, ...patch } });

  const save = async () => {
    setSaving(true);
    setMessage("Saving…");
    const error = await publishContent(content);
    setSaving(false);
    setMessage(error ?? (hosted ? "Saved. Visitors see it now." : "Saved. The site is rebuilding. Visitors see it in about a minute."));
  };
  const download = async () =>
    setMessage((await downloadContent(content)) ?? "Downloaded content.json. For your Vercel site, put it in src/data/ of the project and push.");
  const discard = () => {
    if (!asking) return setAsking(true);
    setContent(getPublished());
    keepDraft(null);
    setAsking(false);
    setMessage("Edits discarded.");
  };

  const p = content.profile;
  const forms: Record<Tab, ReactNode> = {
    profile: (
      <>
        <Field label="Name" value={p.name} onChange={(name) => profile({ name })} />
        <Field label="Job title" value={p.title} onChange={(title) => profile({ title })} />
        <Field label="Intro" rows={4} value={p.intro} onChange={(intro) => profile({ intro })} />
        <Field label="Email" value={p.email} onChange={(email) => profile({ email })} />
        <Field label="GitHub link" value={p.github} onChange={(github) => profile({ github })} />
        <Field label="LinkedIn link" value={p.linkedin} onChange={(linkedin) => profile({ linkedin })} />
        <Resume value={p.resume} onChange={(resume) => profile({ resume })} />
      </>
    ),
    projects: (
      <Rows name="project" items={content.projects} onChange={(projects) => update({ projects })} title={(x) => x.name} blank={blankProject}>
        {(x, set) => (
          <>
            <Field label="Name" value={x.name} onChange={(name) => set({ name })} />
            <Field label="Description" rows={3} value={x.description} onChange={(description) => set({ description })} />
            <Pictures label="Screenshots" value={x.images} onChange={(images) => set({ images })} />
            <Lines label="My contributions" value={x.contributions} onChange={(contributions) => set({ contributions })} />
            <Lines label="Built with" value={x.technologies} onChange={(technologies) => set({ technologies })} />
            <Field label="Status note" rows={2} value={x.status} onChange={(status) => set({ status })} />
            {(x.images.length > 0 || x.art) && (
              <>
                <Field label="Number on the picture" hint="Leave empty for none." value={x.stat} onChange={(stat) => set({ stat })} />
                {x.stat && <Field label="Text under the number" value={x.statLabel} onChange={(statLabel) => set({ statLabel })} />}
              </>
            )}
          </>
        )}
      </Rows>
    ),
    about: (
      <>
        <Lines label="Text" hint="Each line is one paragraph." rows={12} value={content.about} onChange={(about) => update({ about })} />
        <Field label="Experience" value={p.experience} onChange={(experience) => profile({ experience })} />
        <Field label="Home" value={p.location} onChange={(location) => profile({ location })} />
        <Lines label="Focus" value={p.focus} onChange={(focus) => profile({ focus })} />
      </>
    ),
    experience: (
      <>
        <Field label="Company" value={content.experience.company} onChange={(company) => job({ company })} />
        <Field label="Position" value={content.experience.position} onChange={(position) => job({ position })} />
        <Field label="Dates" value={content.experience.duration} onChange={(duration) => job({ duration })} />
        <h3 className="text-2xl">What I did</h3>
        <Rows name="line" items={content.experience.work} onChange={(work) => job({ work })} title={(w) => w.text} blank={{ text: "" }}>
          {(w, set) => (
            <>
              <Field label="Text" rows={2} value={w.text} onChange={(text) => set({ text })} />
              <label className="flex min-h-11 items-center gap-3 font-bold">
                <input type="checkbox" className="size-5 accent-pink" checked={!!w.current} onChange={(e) => set({ current: e.target.checked })} />
                In progress now
              </label>
            </>
          )}
        </Rows>
      </>
    ),
    skills: (
      <Rows name="group" items={content.skills} onChange={(skills) => update({ skills })} title={(s) => s.name} blank={{ name: "", items: [] }}>
        {(s, set) => (
          <>
            <Field label="Group name" value={s.name} onChange={(name) => set({ name })} />
            <Lines label="Skills" hint="One per line. Known tools get their logo by themselves." value={s.items} onChange={(items) => set({ items })} />
          </>
        )}
      </Rows>
    ),
    contact: (
      <>
        <Field label="Heading" value={content.contact.heading} onChange={(heading) => update({ contact: { ...content.contact, heading } })} />
        <Field label="Text" rows={3} value={content.contact.text} onChange={(text) => update({ contact: { ...content.contact, text } })} />
        <p className="text-mute">Email, GitHub and LinkedIn are in Profile.</p>
      </>
    ),
  };

  const status =
    message || (wrong.length ? wrong.join(" ") : !owner ? "Only the owner of this page can save." : dirty ? "You have unsaved edits." : "No unsaved edits.");

  return (
    <div className="min-h-dvh bg-night text-snow">
      <header className="sticky top-0 z-10 border-b-[3px] border-line bg-night px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="mr-auto text-3xl">Edit site</h1>
          <a href="#home" className="pbtn pbtn-plain pixel-box">
            View site
          </a>
          <button type="button" className="pbtn pbtn-plain pixel-box" onClick={download} disabled={wrong.length > 0}>
            Download
          </button>
          <button type="button" className="pbtn pbtn-plain pixel-box disabled:opacity-40" onClick={discard} disabled={!dirty || saving}>
            {asking ? "Yes, discard" : "Discard"}
          </button>
          {canSave && (
            <button type="button" className="pbtn pixel-box disabled:opacity-40" onClick={save} disabled={!dirty || saving || wrong.length > 0 || !owner}>
              Save
            </button>
          )}
        </div>
        <p role="status" className={`mt-1 ${wrong.length && !message ? "font-bold text-pink" : "text-mute"}`}>
          {status}
        </p>
      </header>
      <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-[170px_minmax(0,1fr)] xl:grid-cols-[170px_440px_minmax(0,1fr)]">
        <nav aria-label="Parts of the site" className="flex flex-wrap gap-1 self-start lg:sticky lg:top-32 lg:flex-col">
          {(Object.keys(tabs) as Tab[]).map((id) => (
            <button
              key={id}
              type="button"
              aria-current={id === tab ? "page" : undefined}
              onClick={() => setTab(id)}
              className={`pbtn pixel-box px-4 lg:justify-start ${id === tab ? "" : "pbtn-plain"}`}
            >
              {tabs[id].label}
            </button>
          ))}
        </nav>
        <main key={tab} className="grid max-w-[640px] content-start gap-5">
          <h2 className="text-3xl text-cyan">{tabs[tab].label}</h2>
          {forms[tab]}
        </main>
        <aside aria-label="Preview" className="hidden self-start xl:sticky xl:top-32 xl:block xl:max-h-[calc(100dvh-150px)] xl:overflow-y-auto">
          <h2 className="mb-3 text-xl text-mute">Preview</h2>
          <div inert className="p-3 [--s:3px] [zoom:0.52] min-[1440px]:[zoom:0.66] min-[1700px]:[zoom:0.85]">
            {tabs[tab].preview}
          </div>
        </aside>
      </div>
    </div>
  );
}
