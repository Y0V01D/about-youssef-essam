import { useState } from "react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import ResumeLink from "../components/ResumeLink";
import { useContent } from "../data/portfolio";
import Sprite from "../world/Sprite";

export default function Contact() {
  const { profile, contact } = useContent();
  const [status, setStatus] = useState("");
  const copy = () =>
    navigator.clipboard.writeText(profile.email).then(
      () => setStatus("Email copied."),
      () => setStatus("Copying was blocked. Select the address instead."),
    );
  return (
    <div className="paper pixel-box relative mx-auto max-w-[760px] p-5 [container-type:inline-size] min-[390px]:p-7 sm:p-10">
      <span aria-hidden className="absolute right-6 top-6 hidden border-[3px] border-dashed border-line p-1 [--s:2px] sm:block">
        <Sprite name="picture" w={30} h={24} />
      </span>
      <h3 className="max-w-[16ch] text-4xl text-cyan">{contact.heading}</h3>
      <p className="mt-4 max-w-[48ch] text-lg">{contact.text}</p>
      <a
        href={`mailto:${profile.email}`}
        className="mt-6 inline-block border-b-[3px] border-pink text-[clamp(0.7rem,6cqw,1.85rem)] font-extrabold [overflow-wrap:anywhere] hover:text-pink"
      >
        {profile.email}
      </a>
      <div className="-ml-[3px] mt-6 flex flex-wrap gap-3">
        <a href={`mailto:${profile.email}`} className="pbtn pixel-box">
          Write an email
        </a>
        <button type="button" onClick={copy} className="pbtn pbtn-plain pixel-box">
          Copy address
        </button>
        <ResumeLink>Download resume</ResumeLink>
      </div>
      <div className="-ml-[3px] mt-3 flex flex-wrap gap-3">
        <a href={profile.github} target="_blank" rel="noreferrer" className="pbtn pbtn-plain pixel-box">
          <FaGithub aria-hidden /> GitHub
        </a>
        <a href={profile.linkedin} target="_blank" rel="noreferrer" className="pbtn pbtn-plain pixel-box">
          <FaLinkedinIn aria-hidden /> LinkedIn
        </a>
      </div>
      <p role="status" className="mt-3 min-h-7">
        {status}
      </p>
    </div>
  );
}
