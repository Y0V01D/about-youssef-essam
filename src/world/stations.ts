import type { Content } from "../data/portfolio";

export type StationInfo = { title: string; text: string | ((c: Content) => string); open?: "terminal" };

const project = (c: Content, art: string) => c.projects.find((p) => p.art === art);

/** What an object on the floors says when a visitor clicks it. Only things that are also true in content.json. */
export const stations = {
  computer: { title: "My desk", text: "Flutter and Dart, written in Android Studio and VS Code." },
  kiosk: { title: "Map kiosk", text: "I put Google Maps into Mwsla, the bus and shuttle booking app I developed and shipped." },
  cabinet: { title: "Document cabinet", text: "XAM keeps passports, licenses, visas and warranties in one place." },
  phones: { title: "Test phones", text: "One Flutter codebase runs on all of them." },
  launch: {
    title: "Release button",
    text: (c) => {
      const { stat, statLabel } = project(c, "mwsla") ?? {};
      return stat ? `Mwsla: ${stat} ${statLabel}.` : "Production releases are part of my job.";
    },
  },
  alarm: { title: "Reminder bell", text: "XAM warns people before a document expires. I built those notifications." },
  easel: { title: "App sketches", text: "Every screen starts as a few simple boxes." },
  robot: { title: "Robot", text: "Beep. This site has a real terminal. Try it.", open: "terminal" },
  bookshelf: { title: "Bookshelf", text: (c) => `Experience: ${c.profile.experience}. The open book above has the rest.` },
  cat: { title: "Code reviewer", text: "Sleeps through every review. Approves everything." },
  branches: { title: "Git board", text: "Git and GitHub: every change has a history, and a way back." },
  coffee: { title: "Coffee machine", text: "The one dependency I never inject." },
  workspace: { title: "Work desk", text: ({ experience: e }) => `${e.position} at ${e.company}, ${e.duration}.` },
  kanban: {
    title: "Sprint board",
    text: ({ experience }) => experience.work.find((w) => w.current)?.text ?? "The next release.",
  },
  pipeline: { title: "Build line", text: "Codemagic turns code into an app. Production releases are part of my job." },
  meeting: { title: "Team table", text: (c) => project(c, "xam")?.status || "Two laptops, one cup of coffee." },
  rack: { title: "Servers", text: "Apps talk to servers through REST APIs. I connect them with Dio." },
  toolbox: { title: "Toolbox", text: "Everything in it is on the wall above." },
  terminal: { title: "Old terminal", text: "It still works. Type help and see.", open: "terminal" },
  blocs: { title: "BLoC machine", text: "An event goes in, a new state comes out. I helped rewrite XAM this way." },
  layers: { title: "App in layers", text: "Clean Architecture: screens, rules and data each stay in their own layer." },
  api: { title: "Switchboard", text: "GetIt and dependency injection: every part gets exactly what it needs plugged in." },
  signpost: { title: "Signpost", text: "GoRouter: every screen has its own address." },
  globe: { title: "Globe", text: "Easy Localization: one app, many languages." },
  bin: { title: "Bin", text: "Dead code goes here." },
} satisfies Record<string, StationInfo>;

export type StationName = keyof typeof stations;
