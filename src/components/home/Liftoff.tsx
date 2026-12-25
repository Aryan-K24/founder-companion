import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
export default function Liftoff({ finish }: { finish: () => void }) {
  const skip = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement;
    skip.current?.focus({ preventScroll: true });
    const exit = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };
    window.addEventListener("keydown", exit);
    const timer = window.setTimeout(finish, 3200);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", exit);
      prev?.focus?.({ preventScroll: true });
    };
  }, [finish]);
  return (
    <div
      className="liftoff"
      role="dialog"
      aria-label="Rocket launch"
      aria-modal="true"
      onAnimationEnd={(e) => {
        if (e.animationName === "unveil") finish();
      }}
    >
      <div className="valley" aria-hidden="true" />
      <div className="ignition" aria-hidden="true" />
      <div className="ascent" aria-hidden="true">
        <div className="plume" />
        <div className="exhaust" />
        <svg viewBox="0 0 26 106" fill="none">
          <defs>
            <linearGradient id="hull">
              <stop stopColor="#ab7561" />
              <stop offset=".14" stopColor="#48332c" />
              <stop offset=".52" stopColor="#170f10" />
              <stop offset=".8" stopColor="#36221d" />
              <stop offset="1" stopColor="#ffb98b" />
            </linearGradient>
          </defs>
          <path d="M13 0Q6 12 6 25V94H20V25Q20 12 13 0" fill="url(#hull)" />
          <path d="M6 68L0 96 7 93H19L26 96 20 68V86H6Z" fill="#211513" />
          <path
            stroke="#ffe4c4"
            strokeOpacity=".46"
            d="M6 25H20M6 45H20M6 86H20"
          />
          <path d="M9 93H17L19 99H7Z" fill="#43211a" />
          <path d="M7 99H19L13 106Z" fill="#fffada" />
        </svg>
      </div>
      <button ref={skip} className="skipLaunch" onClick={finish}>
        Skip intro <ArrowRight size={15} />
      </button>
    </div>
  );
}
