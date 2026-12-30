import { MotionConfig } from "framer-motion";
import { useEffect, useState } from "react";
import qr from "./assets/qr.svg?inline";
import Phone from "./app/Phone";
import { direction, parse, type Route } from "./app/route";
import { canEdit } from "./dashboard/host";
import { useContent } from "./data/portfolio";

export default function App() {
  const { profile } = useContent();
  const [editor, setEditor] = useState(false);
  const [{ route, way }, setPlace] = useState<{ route: Route; way: number }>(() => ({ route: parse(location.hash), way: 0 }));
  useEffect(() => {
    void canEdit().then(setEditor);
  }, []);
  useEffect(() => {
    const change = () =>
      setPlace((from) => {
        const route = parse(location.hash);
        return { route, way: direction(from.route, route) };
      });
    addEventListener("hashchange", change);
    return () => removeEventListener("hashchange", change);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="stage">
        <aside className="beside">
          <p className="text-[clamp(60px,7vw,108px)] font-extrabold leading-[0.98] tracking-[-0.035em] text-balance">My portfolio is an app.</p>
          <p className="mt-7 max-w-[24em] text-[clamp(20px,1.7vw,25px)] leading-[1.42]">
            I'm {profile.name}, a {profile.title} in {profile.location.split(",")[0]}. I'd rather show you an app than talk about one, so go ahead and use it.
          </p>
          <div className="mt-9 flex items-center gap-5">
            <img src={qr} alt="QR code that opens this site" className="size-[116px] rounded-[18px] bg-white p-3" />
            <p className="max-w-[13em] font-medium">Scan it to open the app on your own phone.</p>
          </div>
        </aside>
        <Phone route={route} way={way} editor={editor} className="phone-auto" />
      </div>
    </MotionConfig>
  );
}
