"use client";
import { createContext, useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Pause, Play } from "lucide-react";
import Liftoff from "../home/Liftoff";
import Navbar from "./Navbar";

export const MotionContext = createContext({ paused: false, launch: () => {} });
export default function MotionShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const path = usePathname();
  const [paused, pause] = useState(false);
  const [intro, setIntro] = useState(false);
  const finish = useCallback(() => {
    try {
      sessionStorage.setItem("fc_intro_seen", "1");
    } catch {
      // Ignore storage errors in restricted contexts
    }
    setIntro(false);
  }, []);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      pause(media.matches);
      if (media.matches) setIntro(false);
    };
    const frame = requestAnimationFrame(() => {
      update();
      let seenInSession = false;
      try {
        seenInSession = sessionStorage.getItem("fc_intro_seen") === "1";
      } catch {
        seenInSession = false;
      }
      if (
        location.pathname === "/" &&
        !media.matches &&
        !seenInSession &&
        (
          performance.getEntriesByType(
            "navigation",
          )[0] as PerformanceNavigationTiming
        )?.type !== "back_forward"
      ) {
        try {
          sessionStorage.setItem("fc_intro_seen", "1");
        } catch {
          // Ignore storage errors
        }
        setIntro(true);
      }
    });
    media.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("change", update);
    };
  }, []);
  function launch() {
    window.scrollTo(0, 0);
    setIntro(true);
  }
  const playing = intro && !paused && path === "/";
  return (
    <MotionContext.Provider value={{ paused, launch }}>
      {playing && <Liftoff finish={finish} />}
      <div
        inert={playing}
        className={
          "studio v3 Alpine theme1 flex flex-col min-h-screen" +
          (paused ? " paused" : "")
        }
      >
        <Navbar
          motion={
            <button
              className="motionButton"
              aria-label={paused ? "Resume motion" : "Pause motion"}
              title={paused ? "Resume motion" : "Pause motion"}
              onClick={() => pause(!paused)}
            >
              {paused ? <Play size={15} /> : <Pause size={15} />}
            </button>
          }
        />
        {children}
      </div>
    </MotionContext.Provider>
  );
}
