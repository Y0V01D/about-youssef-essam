import { downloadResume, hosted, RESUME } from "../dashboard/host";
import { useContent } from "../data/portfolio";

export default function ResumeLink({ children }: { children: string }) {
  const { resume } = useContent().profile;
  return (
    <a
      href={RESUME}
      download
      aria-label={`${children} (PDF download)`}
      className="pbtn pbtn-plain pixel-box"
      onClick={(e) => {
        if (!hosted && !resume) return;
        e.preventDefault();
        void downloadResume(resume);
      }}
    >
      {children}
    </a>
  );
}
