import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { firstName, useContent } from "../data/portfolio";
import { runCommand, type Line } from "./commands";

export default function Terminal() {
  const { profile } = useContent();
  const [log, setLog] = useState<Line[]>([{ text: `${firstName(profile.name).toUpperCase()}-OS 1.0` }, { text: "Type help and press Enter." }]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(0);
  const screen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    screen.current!.scrollTop = screen.current!.scrollHeight;
  }, [log]);

  const run = (command: string) => {
    const out = runCommand(command);
    setLog((l) => (out ? [...l, { text: `> ${command}` }, ...out] : []));
    if (command.trim()) {
      setHistory([...history, command]);
      setCursor(history.length + 1);
    }
    setValue("");
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    run(value);
  };
  const recall = (e: KeyboardEvent) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = Math.min(history.length, Math.max(0, cursor + step));
    setCursor(next);
    setValue(history[next] ?? "");
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={screen}
        role="log"
        tabIndex={0}
        aria-label="Terminal output"
        className="min-h-0 flex-1 overflow-y-auto border-[6px] border-ink bg-deep p-4 font-term text-[22px] leading-[1.25] text-snow sm:p-6"
      >
        {log.map(({ text, href }, i) => (
          <p key={i} className={`whitespace-pre-wrap [overflow-wrap:anywhere] ${text.startsWith("> ") ? "mt-3 text-cyan" : ""}`}>
            {href ? (
              <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="underline underline-offset-4 hover:text-snow">
                {text}
              </a>
            ) : (
              text
            )}
          </p>
        ))}
        <form onSubmit={submit} className="mt-3 flex gap-2 text-cyan">
          <label htmlFor="command">&gt;</label>
          <input
            id="command"
            data-autofocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={recall}
            aria-label="Command"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent text-snow caret-cyan outline-none [caret-shape:block]"
          />
        </form>
      </div>
      <div className="flex flex-wrap gap-2 pt-3">
        {["help", "about", "projects", "skills", "experience", "contact", "github"].map((c) => (
          <button key={c} type="button" onClick={() => run(c)} className="pbtn pbtn-plain pixel-box min-h-11 px-3 text-base">
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
