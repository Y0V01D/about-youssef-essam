import { useEffect, useState } from "react";

/** Id of the last section whose top has passed 40% of the viewport. */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join();

  useEffect(() => {
    const list = key.split(",");
    const update = () => {
      const passed = list.filter((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= innerHeight * 0.4);
      setActive(passed.at(-1) ?? list[0]);
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, [key]);

  return active;
}
