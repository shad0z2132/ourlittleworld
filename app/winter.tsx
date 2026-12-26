"use client";
import { type CSSProperties } from "react";
import { Heart, Star } from "lucide-react";
import { Sky } from "./sky";
import { Photo } from "./common";

// Placement is relative to the table, so the edges stay full when the book opens.
const prints = [
  // slot, x, y, angle, width multiplier
  ["frame10", 19, 17, -12, 1.06],
  ["frame28", 79, 14, 12, 1.1],
  ["frame11", 34, 3, 10, 0.96],
  ["frame27", 66, 4, -14, 0.93],
  ["frame4", 19, 84, 11, 1.09],
  ["frame20", 80, 84, -9, 1.09],
  ["frame8", 35, 97, -14, 1],
  ["frame2", 66, 97, 16, 1],
  ["frame17", 4, 8, 8, 0.97],
  ["frame16", 96, 7, -5, 0.99],
  ["paw1", 4, 38, -9, 0.92],
  ["frame26", 96, 37, 8, 0.96],
  ["frame0", 3, 68, 13, 1.04],
  ["frame14", 97, 66, -14, 1.03],
  ["frame21", 4, 97, -14, 1],
  ["frame5", 95, 98, 9, 1],
  ["frame12", 21, 46, 9, 1.11],
  ["frame1", 79, 45, -8, 1.14],
  ["paw4", 29, 66, -15, 0.81],
  ["frame13", 72, 65, 17, 0.85],
  ["frame18", 51, 1, -8, 0.95],
  ["frame24", 51, 101, 9, 1],
] as const;

export function Starlight() {
  return (
    <span aria-hidden className="starlight">
      {Array.from({ length: 22 }, (_, i) => (
        <i
          key={i}
          style={
            {
              "--theta": i * 137 + "deg",
              "--reach": 66 + (i % 7) * 17 + "px",
              animationDelay: (i % 4) * 0.08 + "s",
            } as CSSProperties
          }
        >
          {i % 3 === 0 ? "♥" : "✦"}
        </i>
      ))}
    </span>
  );
}

function WinterHorizon() {
  return (
    <svg className="winterHorizon" aria-hidden="true" viewBox="0 0 1200 110" preserveAspectRatio="none">
      <defs>
        <linearGradient id="snowBank" x2="0" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#faf4ff" /><stop offset="1" stopColor="#c9bbdc" />
        </linearGradient>
        <g id="horizonFir" fill="#65587d">
          <path d="M0 -43l-8 15 4-1-9 13 6-2-12 15 16-2v7h6v-7l16 2-12-15 6 2-9-13 4 1Z" />
          <path d="m0-41-6 12 6-3 5 3Z" fill="#e1d6ec" />
        </g>
      </defs>
      <path fill="#9784bd" d="M0 29Q115 7 246 65T514 82Q650 55 819 74T1060 38Q1140 18 1200 24V110H0Z" />
      {[[26,48,.85],[55,52,1.15],[82,51,.7],[157,59,.55],[989,73,.64],[1086,54,.9],[1111,52,.65],[1162,51,1.06]].map(([x,y,scale]) => (
        <use key={x} href="#horizonFir" transform={`translate(${x} ${y}) scale(${scale})`} />
      ))}
      <g transform="translate(99 34)" stroke="#51445e" strokeLinejoin="round">
        <path fill="#78617e" d="M0 13 15 2l18 11v17H0Z" />
        <path fill="#f3edfa" d="M-4 14 15-2l22 16-4 2L15 4 0 17Z" />
        <path fill="#ffdda5" d="M6 17h7v7H6zm14 0h7v7h-7z" />
      </g>
      <path fill="#d2c3e3" d="M0 53Q130 30 277 83T620 91Q745 72 884 82T1110 55Q1160 40 1200 42V110H0Z" />
      <path fill="url(#snowBank)" d="M0 77Q94 55 205 79T465 102Q612 93 800 99T1060 81Q1160 55 1200 68V110H0Z" />
    </svg>
  );
}

function Garland() {
  return (
    <div className="garland" aria-hidden>
      {[0, 1, 2].map((n) => (
        <div key={n} className="strand">
          <svg viewBox="0 0 200 100" preserveAspectRatio="none">
            <path
              d="M0 0 Q100 192 200 0"
              fill="none"
              stroke="#b09ab8"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
            <path d="M0 0 Q100 160 200 0" fill="none" stroke="#efd6ed" strokeOpacity=".78"
              strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {Array.from({ length: 13 }, (_, i) => {
            const x = (i + 0.5) / 13;
            return (
              <i
                key={i}
                style={{
                  left: x * 100 + "%",
                  top: (384 * x * (1 - x)).toFixed(2) + "%",
                  animationDelay: -i * 0.61 + "s",
                  rotate: (x - 0.5) * 68 + "deg",
                }}
              />
            );
          })}
          <div className="hanging">
            <Heart fill="currentColor" />
            <b />
          </div>
          <div className="hanging pendant">
            <Star fill="currentColor" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function WinterTable({
  media,
  open,
  reading,
  night,
}: {
  night: boolean;
  media: Record<string, string>;
  open: (photo: string) => void;
  reading: boolean;
}) {
  const recent = Object.entries(media)
    .filter(([key]) => /^snapshot\d+$/.test(key))
    .sort(([a], [b]) => a.localeCompare(b, "ro", { numeric: true }))
    .map(([, photo]) => photo);
  let nextRecent = 0;
  const background = prints.map(([slot], i) =>
    i % 3 !== 2 && nextRecent < recent.length ? recent[nextRecent++] : media[slot]
  );
  return (
    <>
      <div className={"tabletop" + (reading ? " reading" : "")}>
        {!reading && (night ? <Sky quiet /> : <div className="leafpaper" />)}
        <div className="scattered">
          {prints.map(([slot, x, y, angle, size], i) =>
            background[i] ? (
              <button
                key={slot}
                tabIndex={-1}
                className="snapshot"
                aria-label={"Fotografie de pe masă " + (i + 1)}
                onClick={() => open(background[i])}
                style={
                  {
                    "--x": x + "%",
                    "--y": y + "%",
                    "--tilt": angle + "deg",
                    "--size": size,
                  } as CSSProperties
                }
              >
                <Photo value={background[i]} fetchPriority="low" />
                {i % 3 === 0 && <Heart fill="currentColor" aria-hidden />}
              </button>
            ) : null,
          )}
        </div>
        <div className="winterLight" />
        <WinterHorizon />
        <div className="snowfall" aria-hidden>
          {Array.from({ length: 88 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 37) % 100) + "%",
                top: ((i * 61) % 100) + "%",
                fontSize: i % 6 === 0 ? 17 : 10 + i % 9,
                animationDuration: 10 + (i % 6) * 2 + "s",
                animationDelay: -i * 0.81 + "s",
              }}
            >
              {i % 6 === 0 ? "♥" : <span className="snowCrystal">❄︎</span>}
            </i>
          ))}
        </div>
      </div>
      <div className="pageSnow" aria-hidden="true">
        {Array.from({ length: 18 }, (_, i) => (
          <span key={i} style={{
            left: ((i * 37 + 3) % 98) + "%",
            fontSize: 13 + i % 10,
            animationDuration: 10 + i % 7 + "s",
            animationDelay: -(i * 2.71) + "s",
          }}>❄︎</span>
        ))}
      </div>
      <Garland />
    </>
  );
}

// The two embossed branches are mirrored around a small enamel heart.
export function Crest() {
  return (
    <svg className="crest" viewBox="0 0 320 60" aria-hidden fill="currentColor">
      {[0, 1].map((n) => (
        <g key={n} transform={n ? "translate(320 0) scale(-1 1)" : ""}>
          <path
            d="M22 30 Q80 19 141 44"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              transform={`translate(${130 - 16 * i} ${40 - i * 5 + i * i * 0.49}) rotate(${20 - 5 * i})`}
              d="M0 0q-16 -3 -20 -15Q-7 -14 0 0q-9 13 -25 10Q-16 0 0 0Z"
            />
          ))}
          <path d="M12 19Q13 28 22 30Q13 31 12 41Q10 32 2 30Q11 28 12 19M102 1Q103 10 111 11Q103 13 102 21Q100 12 93 11Q101 9 102 1" />
          <circle cx="53" cy="27" r="3" />
          <circle cx="131" cy="15" r="2" />
          <circle cx="82" cy="47" r="2" />
        </g>
      ))}
      <path
        d="M160 46C106 14 150 1 160 19C172 0 210 16 160 46Z"
        stroke="currentColor"
        strokeWidth="2"
        fill="#e2474f"
      />
      <path
        d="M146 23q1-7 7-5"
        fill="none"
        stroke="#fff1db"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

const surprises = [
  ["frame17", "Luminițe peste tot. Eu tot la tine mă uit."],
  ["frame21", "Cineva a încercat să ajute la împachetat."],
  ["frame10", "Un pupic de la noi doi."],
  ["frame26", "Sub brad, cel mai pufos glob."],
  ["frame28", "Cadoul meu preferat. ♡"],
];
const spots = [
  [50, 26],
  [37, 46],
  [62, 50],
  [28, 69],
  [56, 74],
];

export function HeartTree({
  media,
  open,
  lit,
  setLit,
}: {
  media: Record<string, string>;
  open: (photo: string) => void;
  lit: number[];
  setLit: (lit: number[]) => void;
}) {
  const last = lit.at(-1),
    active = last === undefined ? null : surprises[last];
  const photo = active && media[active[0]];
  return (
    <div className="treeGame">
      <div className={"heartTree" + (lit.length === 5 ? " complete" : "")}>
        <svg aria-hidden viewBox="0 0 300 308">
          <path d="M136 245h28v50h-28z" fill="#774332" />
          <ellipse
            cx="150"
            cy="293"
            rx="122"
            ry="12"
            fill="#d7bb8e"
            opacity=".35"
          />
          {[2, 1, 0].map((i) => (
            <g
              key={i}
              transform={`translate(150 ${21 + i * 56}) scale(${0.55 + i * 0.22} 1)`}
            >
              <path
                d="M0 0Q-42 85-130 123L-86 129L-101 143Q-13 134 0 145Q42 132 105 145L86 129L130 123Q55 83 0 0"
                fill={["#37765c", "#235849", "#153e36"][i]}
              />
              <path
                d="M-98 116Q-30 85 0 12Q33 74 105 115M-110 126L-52 113L-61 126L-8 117L-17 127L19 123L72 130L62 116L108 127"
                fill="none"
                stroke="#91be94"
                opacity=".38"
                strokeWidth="3"
              />
              <path
                d="M-87 101Q-6 153 94 105"
                stroke="#fddc86"
                strokeWidth="2"
                fill="none"
              />
              <path
                d="M-87 101Q-6 153 94 105"
                stroke="#ffedac"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray=".5 19"
                fill="none"
              />
            </g>
          ))}
          <path
            className="treeStar"
            fill="#ffca54"
            stroke="#b37c28"
            strokeWidth="1.5"
            d="M150 2L158 18L176 20L162 34L166 51L150 42L134 51L138 33L125 20L142 18Z"
          />
        </svg>
        {lit.length === 5 && <Starlight />}
        {spots.map(([x, y], i) => (
          <button
            key={i}
            aria-label={"Inimioara " + (i + 1)}
            aria-pressed={lit.includes(i)}
            style={{ left: x + "%", top: y + "%" }}
            onClick={() => setLit([...lit.filter((n) => n !== i), i])}
          >
            <Heart fill="currentColor" />
          </button>
        ))}
      </div>
      <div className="treeWish" aria-live="polite">
        {photo && (
          <button
            aria-label="Mărește fotografia din brad"
            onClick={() => open(photo)}
          >
            <Photo value={photo} />
          </button>
        )}
        <div>
          {photo
            ? active?.[1]
            : last === undefined
              ? "Aprinde inimioarele din brad."
              : [
                  "Zâmbetul tău.",
                  "Felul în care mă faci să râd.",
                  "Îmbrățișările tale.",
                  "Noi doi.",
                  "Te iubesc.",
                ][last]}
          <small>
            {lit.length === 5
              ? "Crăciun fericit, Paula!"
              : lit.length + " din 5 inimioare aprinse"}
          </small>
        </div>
      </div>
    </div>
  );
}
