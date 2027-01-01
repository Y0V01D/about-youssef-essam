import { motion } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";
import { HiXMark } from "react-icons/hi2";

/** Game-style menu window. Native <dialog> gives focus trapping, Escape and an inert page behind. */
export default function Panel({
  label,
  header,
  onClose,
  children,
  className = "",
}: {
  label: string;
  header: ReactNode;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const opener = document.activeElement as HTMLElement | null;
    el.showModal();
    // showModal focuses the first button, which is Close. Let the content claim focus instead.
    el.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    return () => {
      el.close();
      opener?.focus({ preventScroll: true });
    };
  }, []);
  // On phones the section buttons are one row that scrolls sideways. Keep the open one in sight.
  useEffect(() => {
    ref.current!.querySelector("[aria-pressed=true]")?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [label]);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto h-[min(860px,100dvh/var(--z))] w-[min(1080px,100vw)] max-w-none max-h-none overflow-visible bg-transparent p-2 text-snow sm:p-5"
    >
      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.18 }}
        className={`pixel-box flex h-full flex-col bg-frame p-2 [--hi:var(--color-steel)] [--lo:var(--color-line)] sm:p-3 ${className}`}
      >
        <div className="flex items-start justify-between gap-3 pb-3 sm:pl-1">
          {header}
          <button type="button" aria-label="Close" onClick={onClose} className="pbtn pixel-box shrink-0 px-3 text-2xl">
            <HiXMark aria-hidden />
          </button>
        </div>
        {children}
      </motion.div>
    </dialog>
  );
}
