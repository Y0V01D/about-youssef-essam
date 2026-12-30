/** All numbers are art pixels. `scale` is how many screen pixels one art pixel takes, always whole so edges stay crisp. */
export type Item = "terminal" | "toolbox" | "bookshelf" | "computer" | "workspace" | "mailbox";

export const SIZE: Record<Item, [w: number, h: number]> = {
  terminal: [36, 48],
  toolbox: [42, 34],
  bookshelf: [48, 118],
  computer: [84, 84],
  workspace: [54, 112],
  mailbox: [42, 112],
};

const NAV = 64;
const WALL: Item[] = ["bookshelf", "computer", "workspace", "mailbox"];
const width = (items: Item[]) => items.reduce((sum, i) => sum + SIZE[i][0], 0);

export function arrange(vw: number, vh: number) {
  const x: Partial<Record<Item, number>> = {};
  const place = (items: Item[], from: number, gap: number) => {
    for (const item of items) {
      x[item] = Math.round(from);
      from += SIZE[item][0] + gap;
    }
  };

  if (vw < 1000) {
    const scale = 2;
    const w = Math.floor(vw / scale);
    // Small screens keep the objects that fit. The buttons under the room always list all five.
    const kept: Item[] = [];
    for (const item of ["computer", "mailbox", "bookshelf", "toolbox", "workspace", "terminal"] as Item[]) if (width([...kept, item]) + 4 <= w) kept.push(item);
    const items = (Object.keys(SIZE) as Item[]).filter((i) => kept.includes(i));
    const gap = Math.min(26, (w - 4 - width(items)) / (items.length + 1));
    place(items, (w - width(items) - gap * (items.length - 1)) / 2, gap);
    return { scale, w, h: 176, base: 156, x, gap, board: null, start: x.computer! + 30 };
  }

  const scale = Math.max(2, Math.min(Math.floor(vw / 420), Math.floor((vh - NAV) / 190)));
  const w = Math.floor(vw / scale);
  const h = Math.max(215, Math.ceil((vh - NAV) / scale));
  // Extra height goes partly to the floor, so the furniture sits near the middle of tall screens.
  const base = h - 20 - Math.round((h - 215) * 0.45);
  const boardW = Math.max(165, Math.ceil(500 / scale));
  const spare = w - 16 - boardW - width(WALL);
  const gap = Math.min(22, spare / 4);
  const left = Math.round(8 + (spare - gap * 4) / 2);
  place(WALL, left + boardW + gap, gap);
  x.terminal = left + 8;
  x.toolbox = left + boardW - 50;
  return {
    scale,
    w,
    h,
    base,
    x,
    gap,
    board: { x: left, w: boardW, bottom: base - 54, logo: base - 54 - 64 >= 330 / scale },
    start: left + boardW / 2 - 8,
  };
}

export type Layout = ReturnType<typeof arrange>;
