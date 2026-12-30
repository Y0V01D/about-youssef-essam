import { useEffect, useState } from "react";
import { arrange } from "./layout";

export function useLayout() {
  const [layout, setLayout] = useState(() => arrange(document.documentElement.clientWidth, innerHeight));
  useEffect(() => {
    let width = document.documentElement.clientWidth;
    const onResize = () => {
      const next = document.documentElement.clientWidth;
      // Phones resize the height while scrolling, as their address bar hides. Ignore that.
      if (next === width && next < 1000) return;
      width = next;
      setLayout(arrange(next, innerHeight));
    };
    addEventListener("resize", onResize);
    return () => removeEventListener("resize", onResize);
  }, []);
  return layout;
}
