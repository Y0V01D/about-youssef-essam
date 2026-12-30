import { useId, useState, type ReactNode } from "react";
import ResumeLink from "../components/ResumeLink";
import { PDF } from "../data/portfolio";

const box = "block w-full border-[3px] border-line bg-deep px-3 py-2 text-[17px] text-snow focus-visible:outline-offset-0";

export function Field({
  type,
  label,
  hint,
  value,
  onChange,
  rows,
}: {
  type?: "password";
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}) {
  const id = useId();
  const shared = { id, value, className: box, "aria-describedby": hint ? `${id}-hint` : undefined };
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-bold">
        {label}
      </label>
      {rows ? (
        <textarea {...shared} rows={rows} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input {...shared} type={type} autoComplete={type && "current-password"} onChange={(e) => onChange(e.target.value)} />
      )}
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-[15px] text-mute">
          {hint}
        </p>
      )}
    </div>
  );
}

const split = (text: string) =>
  text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

/** A list edited as text, one entry per line. */
export function Lines({
  label,
  hint = "One per line.",
  value,
  onChange,
  rows,
}: {
  label: string;
  hint?: string;
  value: string[];
  onChange: (v: string[]) => void;
  rows?: number;
}) {
  // Keeps the empty line being typed, until the list changes from outside.
  const [typed, setTyped] = useState(value.join("\n"));
  const text = split(typed).join("\n") === value.join("\n") ? typed : value.join("\n");
  return (
    <Field
      label={label}
      hint={hint}
      value={text}
      rows={rows ?? Math.max(3, value.length + 1)}
      onChange={(v) => {
        setTyped(v);
        onChange(split(v));
      }}
    />
  );
}

const small = "pbtn pbtn-plain pixel-box min-h-11 px-3 py-1 text-base disabled:opacity-40";

/** Repeating entries with add, remove and reorder. */
export function Rows<T>({
  items,
  onChange,
  name,
  title,
  blank,
  children,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  name: string;
  title: (item: T) => string;
  blank: T;
  children: (item: T, set: (patch: Partial<T>) => void) => ReactNode;
}) {
  const move = (i: number, to: number) => {
    const next = [...items];
    next.splice(to, 0, ...next.splice(i, 1));
    onChange(next);
  };
  return (
    <div className="grid gap-5">
      {items.map((item, i) => {
        const label = title(item) || `New ${name}`;
        return (
          <fieldset key={i} className="grid min-w-0 gap-4 border-[3px] border-line p-4">
            <legend className="max-w-full truncate px-2 font-pixel text-xl text-cyan">{label}</legend>
            {children(item, (patch) => onChange(items.map((it, n) => (n === i ? { ...it, ...patch } : it))))}
            <div className="flex flex-wrap gap-1">
              <button type="button" className={small} disabled={i === 0} aria-label={`Move ${label} up`} onClick={() => move(i, i - 1)}>
                Up
              </button>
              <button type="button" className={small} disabled={i === items.length - 1} aria-label={`Move ${label} down`} onClick={() => move(i, i + 1)}>
                Down
              </button>
              <button type="button" className={small} aria-label={`Remove ${label}`} onClick={() => onChange(items.filter((_, n) => n !== i))}>
                Remove
              </button>
            </div>
          </fieldset>
        );
      })}
      <button type="button" className={`${small} w-fit`} onClick={() => onChange([...items, blank])}>
        Add {name}
      </button>
    </div>
  );
}

/** Shrinks a screenshot so that the content file stays small. */
async function toDataUrl(file: File) {
  const bitmap = await createImageBitmap(file);
  const k = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * k);
  canvas.height = Math.round(bitmap.height * k);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const webp = canvas.toDataURL("image/webp", 0.85);
  // Safari cannot write WebP and answers with a large PNG.
  return webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", 0.85);
}

export function Pictures({ label, value, onChange }: { label: string; value: string[]; onChange: (v: string[]) => void }) {
  const id = useId();
  const [error, setError] = useState("");
  const add = async (files: File[]) => {
    try {
      const urls = await Promise.all(files.map(toDataUrl));
      setError("");
      onChange([...value, ...urls]);
    } catch {
      setError("One of these files is not a picture this browser can read. Use PNG, JPG or WebP.");
    }
  };
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-bold">
        {label}
      </label>
      <input
        id={id}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        className={box}
        onChange={(e) => {
          void add([...(e.target.files ?? [])]);
          e.target.value = "";
        }}
      />
      <p className="mt-1 text-[15px] text-mute">Real screenshots replace the pixel drawing. Two or three look best.</p>
      <p role="alert" className="font-bold text-pink">
        {error}
      </p>
      {value.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-3">
          {value.map((src, i) => (
            <li key={i} className="grid justify-items-center gap-1">
              <img src={src} alt={`Screenshot ${i + 1}`} className="h-28 w-auto border-[3px] border-line" />
              <button type="button" className={small} aria-label={`Remove screenshot ${i + 1}`} onClick={() => onChange(value.filter((_, n) => n !== i))}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const MAX_PDF = 2_000_000; // Vercel takes 4.5 MB per save, and the PDF grows by a third in the content file.

export function Resume({ value, onChange }: { value?: string; onChange: (v?: string) => void }) {
  const id = useId();
  const [error, setError] = useState("");
  const pick = async (file: File) => {
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") return setError("This file is not a PDF.");
    if (bytes.length > MAX_PDF) return setError("This PDF is too large. Use one under 2 MB.");
    let binary = "";
    for (const b of bytes) binary += String.fromCharCode(b);
    setError("");
    onChange(PDF + btoa(binary));
  };
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-bold">
        Resume (PDF)
      </label>
      <input
        id={id}
        type="file"
        accept="application/pdf"
        className={box}
        aria-describedby={`${id}-hint`}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) pick(file).catch(() => setError("This file could not be read. Try again."));
          e.target.value = "";
        }}
      />
      <p id={`${id}-hint`} className="mt-1 text-[15px] text-mute">
        {value ? `Your uploaded PDF is in use, ${Math.ceil(((value.length - PDF.length) * 0.75) / 1000)} KB.` : "The PDF that came with the site is in use."} Pick a file to
        replace it.
      </p>
      <p role="alert" className="font-bold text-pink">
        {error}
      </p>
      <div className="mt-1 flex flex-wrap gap-1">
        <ResumeLink>Check resume</ResumeLink>
        {value && (
          <button type="button" className="pbtn pbtn-plain pixel-box" onClick={() => onChange(undefined)}>
            Use the first PDF
          </button>
        )}
      </div>
    </div>
  );
}
