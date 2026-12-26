"use client";
import { useEffect, useRef, useState } from "react";
import { Crest, Starlight } from "./winter";
import { ArrowRight, Bookmark, Moon, Orbit, Star } from "lucide-react";
import { Photo } from "./common";
import { useReducedMotion } from "motion/react";
export function Heart({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden className={className} viewBox="0 0 90 83">
      <path
        d="M47 76C38 70 0 42 6 19Q18 -8 42 21C51 -4 88 1 83 30Q79 51 47 76Z"
        stroke="#712936"
        strokeWidth="4"
        fill="#ed5265"
      />
      <path
        d="M14 28q0-12 9-12"
        stroke="white"
        fill="none"
        strokeLinecap="round"
        strokeWidth="5"
      />
    </svg>
  );
}
export function Kitty({ n = 0 }: { n?: number }) {
  const fur = n === 2 ? "#9c949a" : "#fffdf4",
    spot = ["#46404a", "#eda463", "#665f70"][n];
  return (
    <svg
      className="kitty"
      aria-hidden
      viewBox="0 0 210 184"
      stroke="#512e3a"
      strokeWidth="4.3"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path fill={fur} d="M46 164Q44 119 73 97H137Q169 123 164 164Z" />
      <path
        fill={fur}
        d="M28 66Q22 32 32 10Q58 13 77 35Q102 27 131 35Q151 13 178 10Q188 40 181 66C227 156 -18 157 28 66Z"
      />
      <path
        fill={spot}
        stroke="none"
        d={
          n === 2
            ? "M74 38l14 23 1-27 13-1 6 29 7-29 13 3-2 23 13-27Q109 21 74 38"
            : "M30 54L34 13Q56 16 77 37L95 34Q82 59 30 54M121 35L132 37Q153 16 176 13L180 54Q138 56 121 35"
        }
      />
      <path
        fill="#f3a5a8"
        stroke="none"
        d="M39 49L40 25 62 44M149 44L169 25 171 50"
      />
      {[65, 145].map((x) => (
        <g key={x}>
          <ellipse
            cx={x}
            cy="81"
            rx="6"
            ry="8"
            fill="#482931"
            className="eye"
          />
          <ellipse
            cx={x}
            cy="100"
            rx="13"
            ry="7"
            stroke="none"
            fill="#ffa8ac"
          />
        </g>
      ))}
      <path
        fill="none"
        d="M91 93q6 10 14-1 8 11 14 1M105 92v-5M43 90L9 85M44 98L7 104M167 90l33-6M166 98l35 6"
      />
      <path d="M101 86h8l-4 3Z" />
      {[55, 151].map((x) => (
        <g key={x} transform={"translate(" + x + ",0)"}>
          <path fill={fur} d="M-23 155c-1-26 46-26 46 0s-46 26-46 0Z" />
          <path fill="none" d="M-7 173v-10m14 10v-10" />
        </g>
      ))}
    </svg>
  );
}
export function Envelope() {
  return (
    <span className="mail" aria-hidden>
      <span className="inside" />
      <span className="note">
        Pentru Paula,
        <br />
        cu drag, Gabriel
      </span>
      <span className="pocket" />
      <span className="flap" />
      <span className="stitches" />
      <span className="seal">
        <Heart />
        <span>G&P</span>
      </span>
    </span>
  );
}
export function Petals({
  lights = false,
  pick,
  seen = [],
}: {
  seen?: number[];
  lights?: boolean;
  pick?: (n: number) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    reduced = useReducedMotion();
  useEffect(() => {
    const c = ref.current!,
      ctx = c.getContext("2d")!;
    let w = 0,
      h = 0,
      frame = 0,
      x = -300,
      y = -300;
    const visited = new Set(seen);
    // A stable sunflower spiral keeps every light inside the arch.
    const dots = Array.from({ length: lights ? 365 : 28 }, (_, i) => {
      const theta = i * 2.399963,
        rad = Math.sqrt((i + 0.5) / 365) * 0.48;
      const x = lights ? 0.5 + rad * Math.cos(theta) : Math.random(),
        y = lights ? 0.5 + rad * Math.sin(theta) : Math.random();
      return {
        x,
        y,
        px: 0,
        py: 0,
        r: lights
          ? 1.25 + 1.6 * Math.cos(i * 17) ** 6
          : Math.random() * 1.7 + 1,
      };
    });
    let timer: number | undefined;
    function resize() {
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * 2;
      c.height = h * 2;
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      if (reduced) draw(0);
    }
    function draw(t: number) {
      ctx.clearRect(0, 0, w, h);
      for (const [i, d] of dots.entries()) {
        const a = (d.px =
            d.x * w + (lights ? 2.3 * Math.sin(i + t / 1040) : 0)),
          b = (d.py = d.y * h + (lights ? 2.3 * Math.cos(i + t / 1070) : 0));
        if (!lights && !reduced) {
          d.y = (d.y + 0.00021 * d.r) % 1;
          d.x =
            (d.x +
              1 +
              0.00022 * Math.cos(i + t / 1700) +
              (Math.hypot(x - a, y - b) < 80 ? (a - x) * 0.00008 : 0)) %
            1;
        }
        ctx.beginPath();
        ctx.fillStyle = lights
          ? visited.has(i)
            ? "#91eefa"
            : "#fff0a8"
          : "#e86a8059";
        if (lights && d.r > 2.25) {
          ctx.globalAlpha = 0.22;
          ctx.beginPath();
          ctx.arc(a, b, d.r * 2.6, 0, 7);
          ctx.fill();
          ctx.beginPath();
        }
        ctx.globalAlpha = lights ? 0.68 + 0.32 * Math.cos(t / 650 + i) : 1;
        ctx.ellipse(a, b, d.r, lights ? d.r : d.r * 2.3, t / 1200 + i, 0, 7);
        ctx.fill();
      }
      if (!reduced) frame = requestAnimationFrame(draw);
    }
    function move(e: PointerEvent) {
      x = e.clientX;
      y = e.clientY;
    }
    function click(e: MouseEvent) {
      const r = c.getBoundingClientRect();
      const dist = dots.map((d) =>
        Math.hypot(e.clientX - r.left - d.px, e.clientY - r.top - d.py),
      );
      const idx = dist.indexOf(Math.min(...dist));
      if (!pick || timer !== undefined) return;
      if (reduced) {
        pick(idx);
        return;
      }
      const particle = document.createElement("span");
      particle.className = "caught";
      particle.style.left = dots[idx].px + "px";
      particle.style.top = dots[idx].py + "px";
      c.parentElement!.appendChild(particle);
      particle.animate(
        [
          { transform: "scale(.2)" },
          {
            transform:
              "translate(" +
              (w * 0.5 - dots[idx].px) +
              "px," +
              (h * 0.5 - dots[idx].py) +
              "px) scale(3)",
            opacity: 0,
          },
        ],
        { duration: 480, easing: "ease-out" },
      );
      timer = window.setTimeout(() => {
        particle.remove();
        pick(idx);
      }, 420);
    }
    resize();
    if (!reduced) draw(0);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);
    c.addEventListener("click", click);
    return () => {
      clearTimeout(timer);
      c.parentElement?.querySelector(".caught")?.remove();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      c.removeEventListener("click", click);
    };
  }, [lights, pick, reduced, seen]);
  return (
    <canvas ref={ref} className={lights ? "lights" : "petals"} aria-hidden />
  );
}
export function Cover({
  media,
  open,
  secret,
  resume,
  album,
  join,
  date,
}: {
  join: () => void;
  date: string;
  media: Record<string, string>;
  open: () => void;
  secret: (n: number) => void;
  resume?: { number: number; open: () => void };
  album: (side: string) => void;
}) {
  const [opening, start] = useState(false);
  function beginOpening() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) open();
    else start(true);
  }
  useEffect(() => {
    if (!opening) return;
    // Switching to reduced motion cancels the CSS animation before animationend.
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function finishIfReduced() {
      if (preference.matches) open();
    }
    preference.addEventListener("change", finishIfReduced);
    finishIfReduced();
    return () => preference.removeEventListener("change", finishIfReduced);
  }, [opening, open]);
  return (
    <main className={"cover " + (opening ? "opening" : "")}>
      <div
        className="binding"
        inert={opening}
        onAnimationEnd={(event) => {
          if (
            opening &&
            event.target === event.currentTarget &&
            event.animationName === "coverDeparture"
          ) open();
        }}
      >
        <svg className="loveAtlas" viewBox="0 0 400 525" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <g fill="none" stroke="currentColor">
            <ellipse cx="211" cy="266" rx="157" ry="105" transform="rotate(-27 211 266)" strokeDasharray="1 4" />
            <path d="M37 337C50 226 175 161 289 176S398 270 319 331S116 423 63 374" opacity=".55" />
            <path d="m51 156 12 -17 14 3 8 -13 10 5 1 11 -29 21Z M309 380l16 -12 12 6 9 -9 11 8 -3 10 -24 13Z" />
          </g>
          {[[51,156],[63,139],[85,129],[67,166],[325,368],[346,365],[330,396],[122,182],[308,163],[89,390],[360,214],[46,274]].map(([x,y], i) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              {i % 3 === 0 ? <path className="atlasGlint" style={{ animationDelay: `-${i}s` }} d="M0 -5Q.7 -1 4 0Q.7 1 0 5Q-.7 1 -4 0Q-.7 -1 0 -5Z" /> : <circle r="1.5" />}
            </g>
          ))}
        </svg>
        <div className="tooling" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <svg
              key={i}
              viewBox="0 0 90 90"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M1 88V44Q45 45 44 1H88M11 68V12H68M20 53Q22 18 59 20M24 24L3 3" />
              <path
                fill="currentColor"
                d="M18 37Q8 23 11 11Q28 9 37 18Q24 17 20 21ZM53 53Q39 65 34 80Q34 62 53 53Q56 28 79 32Q65 33 53 53"
              />
              <circle cx="23" cy="23" r="4" fill="currentColor" />
            </svg>
          ))}
        </div>
        <header>
          <Crest />
          <div className="edition">Povestea noastră de Crăciun</div>
          <h1>
            Gabriel <em>&</em> Paula
          </h1>
          <div className="since">Din {date}</div>
          <p className="coverDedication">Ce nu știu mereu să-ți spun, ți-am scris aici.</p>
        </header>
        {["left", "right"].map((side, i) => (
          <button
            key={side}
            aria-label={i ? "Paula" : "Gabriel"}
            onClick={() => (media[side] ? album(side) : secret(i ? 7 : 3))}
            className={"keepsake " + side}
          >
            <span className="tape" />

            <span className="print">
              {media[side] ? (
                <Photo value={media[side]} alt="Gabriel și Paula" fetchPriority="high" />
              ) : (
                <>
                  <Heart />
                  <Kitty n={i} />
                </>
              )}
            </span>
            <span>{i ? "noi doi ♡" : "unul lângă celălalt"}</span>
            <Heart className="heartDecal" />
          </button>
        ))}
        <button
          className="invite"
          onClick={beginOpening}
          aria-label="To Paula, with all my love. Deschide plicul"
        >
          <Envelope />
          {opening && <Starlight />}
          <span className="address">Pentru Paula</span>
        </button>
        <div className="hint">
          <button onClick={beginOpening}>
            Deschide povestea <ArrowRight size={20} />
          </button>
          <button className="joinLink" onClick={join}>
            <Orbit size={17} />
            Unește stelele
          </button>
        </div>
        {resume ? (
          <button
            className="silk resume"
            aria-label={"Continuă de unde ai rămas, pagina " + resume.number}
            onClick={resume.open}
          >
            <Bookmark size={14} aria-hidden /> Reia la pagina {resume.number}
          </button>
        ) : (
          <span className="silk" aria-hidden>♡</span>
        )}
        <button
          className="shoot"
          aria-label="Stea căzătoare"
          onClick={() => secret(1)}
        >
          <Star fill="currentColor" />
        </button>
        <button
          className="crescent"
          aria-label="Luna"
          onClick={() => secret(0)}
        >
          <Moon fill="currentColor" />
        </button>
      </div>
      {opening && (
        <button className="skip primary" onClick={open} autoFocus>
          Sari peste animație
        </button>
      )}
    </main>
  );
}
export function Spark() {
  return (
    <svg viewBox="0 0 70 72" aria-hidden>
      <path
        d="M29 6Q31 33 54 37Q32 37 28 65Q25 37 5 36Q26 32 29 6Z M55 3Q56 15 66 16Q57 17 55 27Q53 17 45 16Q54 15 55 3Z"
        fill="#ffda77"
        stroke="#723843"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export function Flower() {
  return (
    <svg
      className="flower"
      aria-hidden
      viewBox="-45 -45 90 90"
      stroke="#763c43"
      strokeWidth="3"
    >
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <ellipse
          key={a}
          transform={"rotate(" + a + ")"}
          cx="0"
          cy="-21"
          rx="13"
          ry="19"
          fill="#fffdf3"
        />
      ))}
      <circle r="14" fill="#ffd66b" />
    </svg>
  );
}
