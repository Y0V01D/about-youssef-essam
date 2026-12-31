import { useState, type ReactNode } from "react";
import { px } from "./art";
import Prop, { type PropName } from "./Prop";
import Sprite from "./Sprite";
import { stations, type StationName } from "./stations";

type Props = { children: ReactNode; name: StationName } | { children?: undefined; name: StationName & PropName };

/** A clickable object on a floor. Floor listens for the click and shows what it says. */
export default function Station({ name, children }: Props) {
  const [clicks, setClicks] = useState(0);
  return (
    <button type="button" data-station={name} aria-label={stations[name].title} onClick={() => setClicks((n) => n + 1)} className="station relative text-left">
      {!clicks && <Sprite name="marker" w={9} h={6} className="absolute" style={{ left: `calc(50% - ${px(4)})`, top: px(-8), animation: "bob 1.6s steps(3) infinite" }} />}
      <span key={clicks} className={`block ${clicks ? "hop" : ""}`}>
        {children ?? <Prop name={name as PropName} />}
      </span>
    </button>
  );
}
