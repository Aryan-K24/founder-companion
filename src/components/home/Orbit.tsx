import { useEffect, useRef, useContext } from "react";
import { MotionContext } from "../layout/MotionShell";
import { RotateCcw } from "lucide-react";
const rad = Math.PI / 180;
export default function Orbit() {
  const ref = useRef<HTMLCanvasElement>(null),
    reset = useRef(() => {}),
    { paused } = useContext(MotionContext);
  const stopped = useRef(paused);
  useEffect(() => {
    stopped.current = paused;
  }, [paused]);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d")!;
    const img = new Image();
    let closed = false,
      visible = false,
      dragging = false,
      x0 = 0,
      lon = 78,
      wait = 0,
      frame = 0,
      last = 0;
    let w = 0,
      h = 0,
      R = 0,
      cy = 0,
      texture: Uint32Array,
      lookup: Int32Array,
      out: Uint32Array,
      buffer: ImageData;
    const d = 6.5,
      f = Math.sqrt(d * d - 1),
      a = 1 * rad,
      C = Math.cos(a),
      S = Math.sin(a);
    // Cache inverse perspective ray/sphere intersections. Rotation only shifts longitude.
    function resize() {
      if (!texture || closed) return;
      const box = canvas.getBoundingClientRect();
      if (box.width <= 0 || box.height <= 0) return;
      const scale = Math.min(devicePixelRatio, 1500 / box.width, 1.7);
      const nextW = Math.round(box.width * scale);
      const nextH = Math.round(box.height * scale);
      if (nextW <= 0 || nextH <= 0) return;
      if (w === nextW && h === nextH) return;
      w = canvas.width = nextW;
      h = canvas.height = nextH;
      R = Math.min(0.48 * w, h * 0.74);
      cy = R + h * 0.09;
      buffer = ctx.createImageData(w, h);
      out = new Uint32Array(buffer.data.buffer);
      lookup = new Int32Array(w * h).fill(-1);
      for (let j = 0; j < h; j++) {
        const v = (cy - j) / R;
        for (let i = 0; i < w; i++) {
          const u = (i - w / 2) / R,
            delta = 1 - u * u - v * v;
          if (delta < 0) continue;
          const k = f / (d + Math.sqrt(delta)),
            z = d - k * f,
            y = k * v;
          const lat = Math.asin(y * C + z * S) / rad,
            angle = Math.atan2(k * u, z * C - y * S) / rad;
          const row = Math.round(((90 - lat) * 4096) / 360);
          if (row >= 0 && row < 2048)
            lookup[j * w + i] =
              (row << 12) | (Math.round(((angle + 180) * 4096) / 360) & 4095);
        }
      }
      draw();
    }
    function draw() {
      if (!lookup) return;
      const shift = (lon * 4096) / 360,
        off = Math.floor(shift) & 4095,
        blend = Math.round((shift - Math.floor(shift)) * 256);
      for (let i = 0; i < lookup.length; i++) {
        const p = lookup[i];
        if (p >= 0) {
          const row = p & ~4095,
            idx = p + off,
            l = texture[row | (idx & 4095)],
            r = texture[row | ((idx + 1) & 4095)];
          out[i] =
            0xff000000 |
            ((((l & 0xff00ff) * (256 - blend) + (r & 0xff00ff) * blend) >>> 8) &
              0xff00ff) |
            ((((l & 0xff00) * (256 - blend) + (r & 0xff00) * blend) >>> 8) &
              0xff00);
        }
      }
      ctx.putImageData(buffer, 0, 0);
      const grad = ctx.createRadialGradient(w / 2, cy, R * 0.36, w / 2, cy, R);
      [
        [0, "#c53f2400"],
        [0.65, "#f5584020"],
        [0.9, "#ff6f5245"],
        [0.98, "#ff715589"],
        [1, "#ffd3ba"],
      ].forEach(([v, col]) => grad.addColorStop(+v, String(col)));
      ctx.beginPath();
      ctx.arc(w / 2, cy, R, 0, 2 * Math.PI);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = "#ffb79b";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    function tick(t: number) {
      frame = 0;
      if (!visible || closed || document.hidden) return;
      if (!stopped.current && !dragging && t > wait && t - last >= 32) {
        lon = (lon + Math.min(66, t - last) * 0.003) % 360;
        draw();
        last = t;
      }
      if (!stopped.current && !dragging) frame = requestAnimationFrame(tick);
    }
    function start() {
      if (!frame && !closed) frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) wait = performance.now() + 1600;
      start();
    });
    const sizing = new ResizeObserver(resize);
    img.onload = () => {
      if (closed) return;
      const src = document.createElement("canvas");
      src.width = 4096;
      src.height = 2048;
      const c = src.getContext("2d")!;
      c.drawImage(img, 0, 0);
      texture = new Uint32Array(c.getImageData(0, 0, 4096, 2048).data.buffer);
      src.width = 0;
      resize();
      wait = performance.now() + 1800;
      observer.observe(canvas);
      sizing.observe(canvas);
    };
    img.src = "/earth-map.webp";
    reset.current = () => {
      lon = 78;
      wait = performance.now() + 2400;
      draw();
      start();
    };
    canvas.onpointerdown = (e) => {
      dragging = true;
      x0 = e.clientX;
      canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove = (e) => {
      if (dragging) {
        lon += ((x0 - e.clientX) * 90) / canvas.clientWidth;
        x0 = e.clientX;
        draw();
      }
    };
    canvas.onlostpointercapture = () => {
      dragging = false;
      wait = performance.now() + 1400;
      start();
    };
    canvas.onkeydown = (e) => {
      if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        lon += e.key === "ArrowLeft" ? -10 : 10;
        wait = performance.now() + 1500;
        draw();
      }
    };
    document.addEventListener("visibilitychange", start);
    canvas.addEventListener("resume", start);
    return () => {
      closed = true;
      observer.disconnect();
      sizing.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", start);
      canvas.removeEventListener("resume", start);
    };
  }, []);
  useEffect(() => {
    if (!paused) ref.current?.dispatchEvent(new Event("resume"));
  }, [paused]);
  return (
    <>
      <canvas
        ref={ref}
        className="planet"
        tabIndex={0}
        aria-label="Rotating globe. Drag or use left and right arrows to rotate."
      />
      <button
        className="india"
        title="Recenter the globe on India"
        onClick={() => reset.current()}
      >
        <RotateCcw size={13} />
        Back to India
      </button>
    </>
  );
}
