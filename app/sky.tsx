"use client";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion, motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { Photo } from "./common";

type Brush = CanvasRenderingContext2D;
function halo(c: Brush, x: number, y: number, r: number, color: string) {
  const paint = c.createRadialGradient(x, y, 0, x, y, r);
  paint.addColorStop(0, color);
  paint.addColorStop(1, color.slice(0, 7) + "00");
  c.fillStyle = paint;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
function star(c: Brush, x: number, y: number, r: number) {
  c.beginPath();
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x + 0.09 * r, y - 0.12 * r, x + 0.72 * r, y);
  c.quadraticCurveTo(x + 0.08 * r, y + 0.13 * r, x, y + r);
  c.quadraticCurveTo(x - 0.08 * r, y + 0.13 * r, x - 0.72 * r, y);
  c.quadraticCurveTo(x - 0.09 * r, y - 0.12 * r, x, y - r);
  c.fill();
}
function pine(
  c: Brush,
  x: number,
  y: number,
  size: number,
  random: () => number,
) {
  c.beginPath();
  c.moveTo(x, y - size);
  for (const dir of [-1, 1]) {
    for (let i = 1; i <= 38; i++) {
      const k = dir === -1 ? i / 38 : (39 - i) / 38;
      const width = (0.02 + k * 0.16) * (0.4 + random() * 0.6);
      c.lineTo(x + dir * size * width, y + size * (k - 1));
      c.lineTo(x + dir * size * width * 0.42, y + size * (k - 1.05));
    }
    c.lineTo(x, dir === -1 ? y : y - size);
  }
  c.fill();
}
// Render the still scenery only when the viewport changes.
function landscape(c: Brush, w: number, h: number) {
  let seed = 421;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const short = Math.min(w, h);
  const gradient = (start: number, end: number, ...colors: string[]) => {
    const g = c.createLinearGradient(0, start, 0, end);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  };
  c.fillStyle = gradient(
    0,
    0.745 * h,
    "#0b102b",
    "#201d4c",
    "#4a387b",
    "#9664a0",
    "#ffae9d",
  );
  c.fillRect(0, 0, w, h);
  halo(c, 0.5 * w, 0.69 * h, 0.52 * w, "#ffbba095");
  halo(c, 0.05 * w, 0.28 * h, 0.34 * w, "#5864ad69");
  // Fine streaks of mist lit from below.
  for (let i = 0; i < 180; i++) {
    const x = random(),
      y = 0.46 + 0.2 * random() + 0.055 * Math.cos(x * 7);
    c.save();
    c.translate(x * w, y * h);
    c.rotate(0.06 * Math.sin(x * 9));
    c.scale(1, 0.03 + random() * 0.08);
    halo(
      c,
      0,
      0,
      w * (0.03 + 0.23 * random()),
      i % 2 ? "#ffc3b729" : "#8c81e42e",
    );
    c.restore();
  }
  for (let i = 0; i < (w * h) / 860; i++) {
    const x = random() * w,
      y = random() * 0.71 * h;
    c.globalAlpha = 0.16 + random() * 0.73;
    c.fillStyle = i % 4 ? "#fff6d8" : "#ffd6ff";
    c.beginPath();
    c.arc(x, y, 0.27 + random() ** 3 * 1.05, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
  const shore = 0.743 * h;
  for (let j = 0; j < 4; j++) {
    const color = ["#9c6398", "#6b4d8c", "#43376c", "#292952"][j];
    c.fillStyle = gradient(
      h * 0.51,
      shore,
      color,
      ["#db8da8", "#96578a", "#664174", "#403467"][j],
    );
    const ridge = (x: number) =>
      shore -
      h *
        ((0.04 + 0.21 * Math.pow(Math.abs(x - 0.5) * 2, 1.9)) * (1 - j * 0.21) +
          0.026 * Math.sin(x * 19 + j * 8) +
          0.012 * Math.cos(x * 34 + j * 3) +
          0.006 * Math.sin(x * 83 + j));
    c.beginPath();
    c.moveTo(0, shore);
    for (let i = 0; i <= w + 2; i += 2)
      c.lineTo(i, Math.min(shore, ridge(i / w) + random() * 2));
    c.lineTo(w, shore);
    c.fill();
    if (j >= 2)
      for (let i = 0; i < w; i += 2)
        pine(c, i, ridge(i / w) + 3, 2 + random() * short * 0.02, random);
  }
  c.fillStyle = gradient(shore, h, "#db8fa1", "#674475", "#28264e", "#0c122e");
  c.fillRect(0, shore, w, h - shore);
  for (let i = 0; i < 900; i++) {
    const x = random(),
      y = random() ** 1.6;
    c.fillStyle = random() > 0.65 ? "#37295752" : "#f6b6d24a";
    c.fillRect(
      x * w,
      shore + y * 0.25 * h,
      random() * w * 0.035,
      0.4 + y * 1.6,
    );
  }
  for (let i = 0; i < Math.min(210, w * 0.23); i++) {
    const x = random() * w,
      y = shore - random() ** 3 * h * 0.04;
    if (Math.sin(x * 0.04) < -0.4) continue;
    halo(c, x, y, 6, "#ffab5e98");
    c.fillStyle = "#ffdfa1";
    c.fillRect(x, y, random() * 2.2 + 1, 1.8);
    c.fillStyle = "#ffcb993d";
    c.fillRect(x, shore + random() * 19, 6, 1);
  }
  for (const flip of [false, true]) {
    c.save();
    if (flip) {
      c.translate(w, 0);
      c.scale(-1, 1);
    }
    for (let j = 0; j < 3; j++) {
      c.fillStyle = ["#2a2450", "#191d41", "#0c122c"][j];
      const edge = (0.36 - j * 0.06) * w;
      for (let x = 0; x < edge; x += 2) {
        const k = x / edge,
          y = shore + (0.026 + j * 0.079 - 0.12 * (1 - k) ** 2) * h;
        const bank = shore + h * (0.029 + j * 0.081 + 0.055 * (1 - k) ** 1.5);
        c.fillRect(x, y, 3, Math.max(1, bank - y));
        c.fillRect(x - random() * 3, bank + random() * 3, random() * 7, 0.7);
        pine(
          c,
          x,
          y + 4,
          short * (0.014 + (0.21 - j * 0.024) * (1 - k) ** 3 * random()),
          random,
        );
      }
    }
    c.fillStyle = "#0a112a";
    c.beginPath();
    c.moveTo(0, h * 0.82);
    c.quadraticCurveTo(0.23 * w, 0.97 * h, 0.55 * w, 0.95 * h);
    c.lineTo(w * 0.55, h);
    c.lineTo(0, h);
    c.fill();
    for (let i = 0; i < Math.min(390, w * 0.54); i++) {
      const x = random() * 0.52 * w,
        k = 1 - x / (w * 0.52);
      const y = h * (0.98 - 0.13 * k * k + random() * 0.1),
        length = (0.02 + random() * 0.13) * short * (0.3 + k);
      c.save();
      c.translate(x, y);
      c.rotate(random() - 0.48);
      c.fillStyle = ["#171937", "#090f25", "#302451", "#463066"][i % 4];
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(-3, -length * 0.5, 5, -length);
      c.quadraticCurveTo(4, -length * 0.5, 2, 0);
      c.fill();
      if (i % 6 === 0) {
        c.translate(5, -length);
        const s = short * (0.002 + random() * 0.006);
        c.fillStyle = ["#bf7099", "#8065b2", "#f7a297", "#ce95c6"][
          Math.floor(random() * 4)
        ];
        for (let j = 0; j < 5; j++) {
          c.rotate(1.2566);
          c.beginPath();
          c.ellipse(0, -s, s * 0.55, s, 0, 0, 7);
          c.fill();
        }
        c.fillStyle = "#ffd187";
        c.beginPath();
        c.arc(0, 0, s * 0.45, 0, 7);
        c.fill();
      }
      c.restore();
    }
    c.restore();
  }
}
export function Sky({ quiet = false }: { quiet?: boolean }) {
  const still = useRef<HTMLCanvasElement>(null),
    air = useRef<HTMLCanvasElement>(null),
    reduced = useReducedMotion();
  useEffect(() => {
    const base = still.current!,
      surface = air.current!,
      c = surface.getContext("2d")!;
    let w = 0,
      h = 0,
      frame = 0,
      x = -500,
      y = -500,
      dx = 0,
      dy = 0;
    const dots = Array.from({ length: 185 }, (_, i) => ({
      x: Math.random(),
      y: i < 140 ? Math.random() * 0.73 : 0.79 + 0.21 * Math.random(),
      r: 1 + Math.random() ** 3 * 7,
    }));
    let sparks: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      birth: number;
    }[] = [];
    function draw(t: number) {
      c.clearRect(0, 0, w, h);
      dx += (x - dx) * 0.044;
      dy += (y - dy) * 0.044;
      const touch = x >= 0 && !reduced;
      for (const [i, d] of dots.entries()) {
        const fire = i >= 140;
        if (w < 700 && i % 3 === 0) continue;
        const px = w * d.x + (fire ? 10 : 1) * Math.cos(i + t * 0.00074),
          py = h * d.y + (fire ? 14 : 1) * Math.sin(i + t * 0.00067);
        const a = 0.62 + 0.35 * Math.sin(t * 0.0016 + i * 45);
        const dist = touch ? Math.hypot(dx - px, dy - py) : 500;
        if (dist < 115) {
          c.strokeStyle = "rgba(255,230,180," + (0.55 - dist / 210) + ")";
          c.lineWidth = 0.85;
          c.beginPath();
          c.moveTo(dx, dy);
          c.lineTo(px, py);
          c.stroke();
        }
        const overTitle =
          d.y > 0.105 && d.y < 0.267 && d.x > 0.108 && d.x < 0.892;
        c.globalAlpha = overTitle && dist >= 115 ? a * 0.26 : a;
        const r =
          d.r * (dist < 115 ? 1.6 : overTitle ? 0.5 : w < 700 ? 0.73 : 1);
        if (r > 3 || fire) halo(c, px, py, fire ? 10 : r * 2.35, "#ffca7875");
        c.fillStyle = fire ? "#ffdb85" : "#fff7dd";
        if (fire) {
          c.beginPath();
          c.arc(px, py, 1 + d.r * 0.21, 0, 7);
          c.fill();
        } else star(c, px, py, r);
      }
      c.globalAlpha = 1;
      if (touch) halo(c, dx, dy, 105, "#ffd3a531");
      sparks = sparks.filter((p) => t - p.birth < 880);
      for (const p of sparks) {
        const k = Math.max(0, (t - p.birth) / 880);
        c.globalAlpha = 1 - k;
        c.fillStyle = "#ffe5aa";
        star(c, p.x + p.vx * k, p.y + p.vy * k + 32 * k * k, 7 * (1 - k));
      }
      c.globalAlpha = 1;
      if (!reduced) frame = requestAnimationFrame(draw);
    }
    function size() {
      const ratio = Math.min(devicePixelRatio, 2);
      w = base.clientWidth;
      h = base.clientHeight;
      for (const el of [base, surface]) {
        el.width = w * ratio;
        el.height = h * ratio;
        el.getContext("2d")!.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
      landscape(base.getContext("2d")!, w, h);
      if (reduced && !quiet) draw(0);
    }
    function move(e: PointerEvent) {
      const rect = surface.getBoundingClientRect();
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
      const burst = e.type === "pointerdown";
      if (burst || dx < 0) {
        dx = x;
        dy = y;
      }
      for (let i = 0; i < (burst ? 24 : 1); i++) {
        const v = burst ? 170 : 36;
        sparks.push({
          x,
          y,
          vx: (Math.random() - 0.5) * v,
          vy: (Math.random() - 0.65) * v,
          birth: performance.now(),
        });
      }
      sparks = sparks.slice(-90);
    }
    function leave() {
      x = -500;
    }
    const ro = new ResizeObserver(size);
    ro.observe(base);
    size();
    if (!reduced && !quiet) {
      draw(0);
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerdown", move);
      document.addEventListener("pointerleave", leave);
    }
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, [reduced, quiet]);
  return (
    <div className="sky" aria-hidden>
      <canvas ref={still} />
      <canvas ref={air} />
    </div>
  );
}

const points = [
  [50, 84],
  [18, 51],
  [14, 27],
  [32, 14],
  [50, 29],
  [68, 14],
  [86, 27],
  [82, 51],
];
export function Constellation({
  photo,
  words,
}: {
  photo: string;
  words: string;
}) {
  const [step, set] = useState(0);
  const done = step === points.length;
  const reduced = useReducedMotion();
  const board = useRef<HTMLDivElement>(null);
  function trace(e: React.PointerEvent<HTMLDivElement>) {
    if (!e.buttons || done) return;
    const box = e.currentTarget.getBoundingClientRect();
    const [x, y] = points[step];
    if (
      Math.hypot(
        e.clientX - box.left - (x * box.width) / 100,
        e.clientY - box.top - (y * box.height) / 100,
      ) < 24
    )
      set(step + 1);
  }
  return (
    <section className="join">
      <p aria-live="polite">
        {done
          ? "Constelația noastră"
          : step === 7
            ? "Mai e o singură stea."
            : step
              ? "Mai sunt " + (points.length - step) + " stele"
              : "Atinge fiecare stea care se aprinde sau trasează drumul cu degetul."}
      </p>
      <div
        className="heartSky"
        ref={board}
        onPointerMove={trace}
        onPointerDown={trace}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          {points.map(([x, y], i) => {
            const [a, b] = points[(i + 1) % points.length];
            return (
              <motion.line
                key={i}
                x1={x}
                y1={y}
                x2={a}
                y2={b}
                initial={false}
                transition={{ duration: reduced ? 0 : 0.32 }}
                animate={{ pathLength: i < step - 1 || done ? 1 : 0 }}
                stroke="#ffdb9c"
                strokeWidth=".55"
              />
            );
          })}
        </svg>
        {points.map(([x, y], i) => (
          <button
            key={i}
            aria-label={"Steaua " + (i + 1)}
            disabled={step !== i}
            className={i === step ? "nextStar" : i < step ? "litStar" : ""}
            style={{ left: x + "%", top: y + "%" }}
            onClick={() => {
              if (step === i) {
                set(i + 1);
                requestAnimationFrame(() =>
                  board.current
                    ?.querySelector<HTMLButtonElement>(".nextStar")
                    ?.focus({ preventScroll: true }),
                );
              }
            }}
          >
            ✦
          </button>
        ))}
        {done && (
          <motion.span initial={{ scale: 0.2 }} animate={{ scale: 1 }}>
            G & P
          </motion.span>
        )}
      </div>
      {done && (
        <motion.div
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <Photo value={photo} alt="Noi doi" />
          <p className="sign">{words}</p>
        </motion.div>
      )}
      {step > 0 && (
        <button className="retry" onClick={() => set(0)}>
          <RotateCcw size={18} /> De la început
        </button>
      )}
    </section>
  );
}
