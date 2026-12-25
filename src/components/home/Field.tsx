import { useContext, useEffect, useRef } from "react";
import { MotionContext } from "../layout/MotionShell";
import QuickIntakeBar from "./QuickIntakeBar";
import { ArrowDown, RotateCcw } from "lucide-react";
export default function Field() {
  const { paused, launch } = useContext(MotionContext);
  const cancel = useRef(() => {});
  function explore() {
    cancel.current();
    const world = document.getElementById("world")!;
    if (paused) {
      world.scrollIntoView({ behavior: "instant" });
      return;
    }
    const start = performance.now(),
      base = window.scrollY,
      distance = world.getBoundingClientRect().top;
    let id = 0;
    function stop() {
      cancelAnimationFrame(id);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
      window.removeEventListener("pointerdown", stop);
    }
    function move(now: number) {
      const p = Math.min(1, (now - start) / 2650);
      window.scrollTo({
        top: base + (distance * (1 - Math.cos(Math.PI * p))) / 2,
        behavior: "instant",
      });
      if (p < 1) id = requestAnimationFrame(move);
      else stop();
    }
    cancel.current = stop;
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("keydown", stop);
    window.addEventListener("pointerdown", stop);
    id = requestAnimationFrame(move);
  }
  const scene = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scene.current!;
    let frame = 0;
    function paint() {
      frame = 0;
      const p = paused
        ? 0
        : Math.min(
            1,
            Math.max(0, -el.getBoundingClientRect().top / el.offsetHeight),
          );
      el.style.setProperty("--flight", String(p));
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    paint();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancel.current();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [paused]);
  return (
    <div className="launch" ref={scene}>
      <div className="sky" aria-hidden="true">
        <div className="dusk" />
        <div className="haze" />
      </div>
      <div className="mission">
        <h1>
          Stress-test your
          <br />
          startup idea.
        </h1>
        <p>
          Find competitors, uncover risks, and decide what to test before you
          build.
        </p>
        <QuickIntakeBar />
      </div>
      {!paused && (
        <button
          className="replay"
          onClick={launch}
          aria-label="Replay launch"
          title="Replay launch"
        >
          <RotateCcw size={16} />
        </button>
      )}
      <button className="discover" onClick={explore}>
        Explore the sample report <ArrowDown size={15} />
      </button>
    </div>
  );
}
