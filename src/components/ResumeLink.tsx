import { downloadResume, hosted, RESUME } from "../dashboard/host";

export default function ResumeLink({ children }: { children: string }) {
  return (
    <a
      href={RESUME}
      download
      aria-label={`${children} (PDF download)`}
      className="pbtn pbtn-plain pixel-box"
      onClick={(e) => {
        if (!hosted) return;
        e.preventDefault();
        void downloadResume();
      }}
    >
      {children}
    </a>
  );
}
