import type { IconType } from "react-icons";
import {
  SiAndroidstudio,
  SiCodemagic,
  SiDart,
  SiFirebase,
  SiFlutter,
  SiGetx,
  SiGit,
  SiGithub,
  SiGooglemaps,
  SiGoogleplay,
  SiPython,
  SiReact,
} from "react-icons/si";
import { VscVscode } from "react-icons/vsc";

import { GenIcon } from "react-icons/lib";

/** Tools with no brand icon in the library get a hand-drawn one. */
const drawn = (d: string) => GenIcon({ tag: "svg", attr: { viewBox: "0 0 24 24" }, child: [{ tag: "path", attr: { fillRule: "evenodd", d }, child: [] }] });

const logos: Record<string, [Icon: IconType, color: string]> = {
  BLoC: [drawn("M12 1.2l9 5-9 5-9-5zM2.4 8l8.8 4.9v10L2.4 18zM21.6 8v10l-8.8 4.9v-10z"), "#4fd8c4"],
  Cubit: [
    drawn(
      "M2.9 6.3L12 1l9.1 5.3-3.4 1.9L12 5 6.3 8.2zM2.4 7.3l3.4 1.9v6.2l5.7 3.3v4l-9.1-5.2zM21.6 7.3v10.2l-9.1 5.2v-4l5.7-3.3V9.2zM12 7.2l3.7 2.2-3.7 2.1-3.7-2.1zM7.8 10.2l3.7 2.1v4.2l-3.7-2.1zM16.2 10.2v4.2l-3.7 2.1v-4.2z",
    ),
    "#4fd8c4",
  ],
  "Clean Architecture": [
    drawn(
      "M12 1a11 11 0 1 0 0 22a11 11 0 1 0 0-22zM12 3.2a8.8 8.8 0 1 1 0 17.6a8.8 8.8 0 1 1 0-17.6zM12 5.4a6.6 6.6 0 1 0 0 13.2a6.6 6.6 0 1 0 0-13.2zM12 7.6a4.4 4.4 0 1 1 0 8.8a4.4 4.4 0 1 1 0-8.8zM12 9.7a2.3 2.3 0 1 0 0 4.6a2.3 2.3 0 1 0 0-4.6z",
    ),
    "#f5b95c",
  ],
  GetIt: [
    drawn(
      "M10 1.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17zM10 4.1a5.9 5.9 0 1 1 0 11.8a5.9 5.9 0 1 1 0-11.8zM10 7.4a2.6 2.6 0 1 0 0 5.2a2.6 2.6 0 1 0 0-5.2zM17.6 15.6l5.4 5.4-2 2-5.4-5.4z",
    ),
    "#ff8fb0",
  ],
  "Dependency Injection": [drawn("M9 2h13v20H9v-4h2.5v1.5h8v-15h-8V6H9zM1 10.7h9V7l6 5-6 5v-3.7H1z"), "#b98aff"],
  "REST APIs": [drawn("M2 5.5h13V2l7 5-7 5V8.5H2zM22 15.5v3H9V22l-7-5 7-5v3.5z"), "#8fd14f"],
  Dio: [drawn("M7 20a6 6 0 0 1-.9-11.9 7 7 0 0 1 13.2 1.3A5.4 5.4 0 0 1 18.5 20zM10.8 8.5h2.4v4.5H16l-4 4-4-4h2.8z"), "#4db2ff"],
  GoRouter: [drawn("M10.9 1h2.2v2H19l3.5 3L19 9h-5.9v2H20v6h-6.9v6h-2.2v-6H5l-3.5-3L5 11h5.9V9H4V3h6.9z"), "#54c5f8"],
  "Easy Localization": [drawn("M2 2h20v15h-9l-6 5.5V17H2zM12 4.5l4.5 10h-2.4l-.9-2.1h-2.4l-.9 2.1H7.5zM12 8.2l-.9 2.3h1.8z"), "#ffb52e"],
  Flutter: [SiFlutter, "#54c5f8"],
  Dart: [SiDart, "#40c4ff"],
  GetX: [SiGetx, "#b98aff"],
  Firebase: [SiFirebase, "#ffb52e"],
  "Firebase Cloud Messaging": [SiFirebase, "#ffb52e"],
  "Google Maps": [SiGooglemaps, "#4ddb7a"],
  Git: [SiGit, "#ff6a4d"],
  GitHub: [SiGithub, "#eef0ff"],
  "Android Studio": [SiAndroidstudio, "#3ddc84"],
  "VS Code": [VscVscode, "#4db2ff"],
  "Flutter DevTools": [SiFlutter, "#54c5f8"],
  Codemagic: [SiCodemagic, "#ff7a5c"],
  "Google Play Console": [SiGoogleplay, "#4ddb9a"],
  React: [SiReact, "#61dafb"],
  Python: [SiPython, "#ffd43b"],
};

/** For a skill typed in the dashboard that has no logo here. */
const other: [IconType, string] = [drawn("M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"), "#9485dd"];

export default function TechLogo({ name }: { name: string }) {
  const known = Object.keys(logos).find((key) => key.toLowerCase() === name.trim().toLowerCase());
  const [Icon, color] = known ? logos[known] : other;
  return <Icon aria-hidden className="shrink-0 text-[1.15em]" style={{ color }} />;
}
