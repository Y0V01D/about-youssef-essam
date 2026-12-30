const files = import.meta.glob<string>("../assets/pixel/*.png", { eager: true, import: "default" });

export const art = (name: string) => `url("${files[`../assets/pixel/${name}.png`]}")`;

/** Repeating surface: `w` and `h` are the tile size in art pixels. */
export const tile = (name: string, w: number, h: number) => ({ backgroundImage: art(name), backgroundSize: `calc(${w} * var(--s)) calc(${h} * var(--s))` });

export const px = (n: number) => `calc(${n} * var(--s))`;
