/** Mouse depth: the room shifts a little with the pointer, and project cards tilt toward it. The CSS reads --px, --py, --rx and --ry. */
export function startDepth() {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let tx = 0;
  let ty = 0;
  let x = 0;
  let y = 0;
  let frame = 0;
  let card: HTMLElement | null = null;

  const step = () => {
    x += (tx - x) * 0.12;
    y += (ty - y) * 0.12;
    const done = Math.abs(tx - x) + Math.abs(ty - y) < 0.004;
    if (done) {
      x = tx;
      y = ty;
    }
    const home = document.getElementById("home");
    home?.style.setProperty("--px", x.toFixed(3));
    home?.style.setProperty("--py", y.toFixed(3));
    frame = done ? 0 : requestAnimationFrame(step);
  };
  const go = (a: number, b: number) => {
    tx = a;
    ty = b;
    if (!frame) frame = requestAnimationFrame(step);
  };
  let settling = 0;
  const flat = () => {
    const last = card;
    if (!last) return;
    card = null;
    last.style.setProperty("--rx", "0deg");
    last.style.setProperty("--ry", "0deg");
    // Keep the 3D transform until the card has turned back.
    clearTimeout(settling);
    settling = setTimeout(() => {
      for (const el of document.querySelectorAll(".tilt3d")) if (el !== card) el.classList.remove("tilt3d");
    }, 450);
  };

  document.addEventListener(
    "pointermove",
    (e) => {
      if (calm.matches) {
        flat();
        go(0, 0);
        return;
      }
      if (scrollY < innerHeight) go((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
      const next = e.target instanceof Element ? e.target.closest<HTMLElement>("#projects article") : null;
      if (next !== card) flat();
      if (!next) return;
      card = next;
      const r = next.getBoundingClientRect();
      next.classList.add("tilt3d");
      next.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width) * 2 - 1) * 3}deg`);
      next.style.setProperty("--rx", `${(((e.clientY - r.top) / r.height) * 2 - 1) * -2.5}deg`);
    },
    { passive: true },
  );
  document.documentElement.addEventListener("pointerleave", () => {
    flat();
    go(0, 0);
  });
}
