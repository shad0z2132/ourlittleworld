"use client";
import { useEffect, useRef, useState } from "react";
import { DateTime } from "luxon";
import { motion, useReducedMotion } from "motion/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  zone,
  emptyAdventure,
  type Adventure,
  type Session,
  type Book,
} from "@/lib/types";
import { Photo, Upload, Modal, src, read, save } from "./common";
import { Kitty, Petals, Envelope, Flower, Spark, Heart } from "./cover";
import { Sky } from "./sky";
import { complete, contribute } from "./actions";
import {
  ArrowLeft,
  ArrowRight,
  Heart as Like,
  Shuffle,
  Sun,
  BookOpen,
  MapPin,
  Camera,
  Plus,
  Check,
  PenLine,
  Mail,
  Home,
  Images,
} from "lucide-react";
type Props = { b: Book; secret: (i: number) => void };
export function Portrait({ value, n = 0 }: { value: string; n?: number }) {
  return (
    <div className="portrait">
      <span className="tape" />
      {value ? <Photo value={value} /> : <Kitty n={n} />}
    </div>
  );
}
export function Timeline({ b }: Props) {
  const [selected, set] = useState(-1),
    m = b.memories[selected],
    root = useRef<HTMLDivElement>(null),
    reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current!;
    const ctx = gsap.context(() => {
      gsap.to(".traveller", {
        top: "96%",
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top center",
          end: "bottom center",
          scrub: 0.35,
        },
      });
    }, el);
    return () => ctx.revert();
  }, [reduce]);
  return (
    <>
      <p>Atinge o fotografie de pe drum.</p>
      <div className="trail" ref={root}>
        <svg viewBox="0 0 300 600" preserveAspectRatio="none" className="route">
          <path
            d="M150 0Q35 50 150 100T150 200T150 300T150 400T150 500T150 600"
            stroke="#d7c6ec"
            fill="none"
            strokeWidth="2"
            strokeDasharray="4 5"
          />
        </svg>
        <span className="traveller">G & P</span>
        {b.memories.map((a, i) => {
          const Icon = [Camera, Mail, Images, Camera, Home, BookOpen][i % 6];
          return (
            <button key={i} onClick={() => set(i)}>
              <span>
                {a.photo ? <Photo value={a.photo} /> : <Icon size={48} />}
              </span>
              {a.title}
            </button>
          );
        })}
      </div>
      {m && (
        <Modal close={() => set(-1)}>
          <h3>{m.title}</h3>
          <Photo value={m.photo} />
          {m.video && <video controls playsInline src={src(m.video)} />}
          <small>{[m.date, m.location].filter(Boolean).join(" · ")}</small>
          <p>{m.description}</p>
          <p className="hand">{m.message}</p>
          <button onClick={() => set((selected + 1) % b.memories.length)}>
            Următoarea amintire →
          </button>
        </Modal>
      )}
    </>
  );
}
const elapsedUnits = [
  ["years", "an", "ani"],
  ["months", "lună", "luni"],
  ["days", "zi", "zile"],
  ["hours", "oră", "ore"],
  ["minutes", "minut", "minute"],
  ["seconds", "secundă", "secunde"],
] as const;

export function Clock({ b, secret }: Props) {
  const [now, set] = useState<DateTime | null>(null);
  useEffect(() => {
    function tick() {
      set(DateTime.now().setZone(zone));
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const start = DateTime.fromISO(b.start, { zone }),
    d =
      now && start.isValid && start <= now
        ? now.diff(start, [
            "years",
            "months",
            "days",
            "hours",
            "minutes",
            "seconds",
          ])
        : null;
  return (
    <>
      <div className="clock">
        <button aria-label="Floare" onClick={() => secret(2)}>
          <Flower />
        </button>
        <Spark />
        {b.media.clock && <Photo value={b.media.clock} />}
        {Array.from({ length: 12 }, (_, i) => {
          const angle = (i * Math.PI) / 6;
          return (
            <span
              key={i}
              aria-hidden
              style={{ left: 50 + 39 * Math.sin(angle) + "%", top: 50 - 39 * Math.cos(angle) + "%" }}
            >
              {i || 12}
            </span>
          );
        })}
        {now &&
          [
            now.hour * 30 + now.minute / 2,
            now.minute * 6 + now.second / 10,
            now.second * 6,
          ].map((deg, i) => (
            <i key={i} style={{ transform: "rotate(" + deg + "deg)" }} />
          ))}
      </div>
      {d && (
        <p className="hand">
          Din {start.setLocale("ro").toFormat("d LLLL yyyy")}
        </p>
      )}
      <div className="counter" role="group" aria-label="Timp împreună">
        {elapsedUnits.map(([unit, singular, plural]) => {
          const value = d ? Math.floor(d.get(unit)) : null;
          return (
            <div key={unit}>
              <strong>{value ?? "—"}</strong>
              {value === 1 ? singular : plural}
            </div>
          );
        })}
      </div>
      {!d && <small>Încă nu am ales data de început.</small>}
      <p>{b.text.timp}</p>
    </>
  );
}
function Dony() {
  return (
    <svg className="kitty" aria-hidden="true" viewBox="0 0 210 184"
      fill="#b5c78c" stroke="#512e3a" strokeWidth="4.3" strokeLinejoin="round" strokeLinecap="round">
      <path d="M37 134q-13 12-29 5l27-19M44 132q-12 30 3 31 16 1 23-25m39-3q-2 29 13 27 13-2 13-28" />
      <path fill="#8a986e" d="M22 129c3-51 26-78 64-78s64 34 66 78q-66 37-130 0Z" />
      <path fill="#bda577" d="m60 76 25-13 26 15-2 26-28 11-27-15Z" />
      <path fill="none" stroke="#706852" strokeWidth="3" d="m60 76-16-5m10 29-20 11m47 4-5 24m33-35 22 17m-20-43 11-8" />
      <path fill="#ead1a0" d="M21 127q63 24 129-2l3 10q-68 29-131 1Z" />
      <path d="M126 124q14-14 17-44c1-21 17-33 34-28 19 5 26 20 24 33-2 16-14 24-32 25l-14 26q-17 10-29-12Z" />
      <circle cx="179" cy="72" r="4" fill="#512e3a" stroke="none" />
      <ellipse cx="169" cy="88" rx="8" ry="4" fill="#efa6aa" stroke="none" />
      <path d="M181 89q7 5 14-1" fill="none" strokeWidth="2.8" />
    </svg>
  );
}

export function Family({ b, secret, purr }: Props & { purr: () => void }) {
  const [id, set] = useState(-1),
    c = b.cats[id];
  return (
    <>
      <div className="family">
        <div className="familyPrints">
        <Portrait value={b.media.room} n={2} />
        {b.cats.filter(pet => pet.photo && (pet.name === "Kindred" || pet.species === "turtle")).map(pet => (
          <figure key={pet.name}>
            <Photo value={pet.photo} alt={pet.name} />
            <figcaption>{pet.name}</figcaption>
          </figure>
        ))}
        </div>
        <button aria-label="Fotografie ascunsă" onClick={() => secret(3)}>
          <Heart />
        </button>
        <button aria-label="Floare" onClick={() => secret(2)}>
          <Flower />
        </button>
      </div>
      <p className="hand">Alege pe cine vrei să cunoști…</p>
      <div className="cats">
        {b.cats.map((a, i) => (
          <button
            key={i}
            onClick={() => {
              if (a.species !== "turtle") purr();
              set(i);
            }}
          >
            {a.species === "turtle" ? <Dony /> : <Kitty n={i} />}
            {a.name}
          </button>
        ))}
      </div>
      <button onClick={() => secret(4)}>Cine a ascuns mingea?</button>
      {c && (
        <Modal close={() => set(-1)}>
          <h3>{c.name}</h3>
          <motion.div
            className="pet"
            animate={
              [
                { rotate: [0, 12, -10, 0] },
                { scaleY: [1, 0.7, 1.1, 1] },
                { rotate: [0, 360] },
              ][id]
            }
            transition={{ duration: 1 }}
          >
            {c.species === "turtle" ? <Dony /> : <Kitty n={id} />}
          </motion.div>
          <Photo value={c.photo} />
          <p>{c.personality}</p>
          <p>{c.habit}</p>
        </Modal>
      )}
    </>
  );
}
export function Garden({ s }: { s: Session }) {
  const key = s.uid + "garden",
    list = s.book.reasons;
  const [data, set] = useState(() =>
      read<{ seen: number[]; fav: number[] }>(key, { seen: [], fav: [] }),
    ),
    [index, show] = useState(-1),
    [tab, view] = useState<"seen" | "fav" | null>(null);
  function update(next: typeof data) {
    set(next);
    save(key, next);
  }
  function pick(i: number) {
    show(i);
    if (!data.seen.includes(i)) update({ ...data, seen: [i, ...data.seen] });
  }
  const liked = data.fav.includes(index);
  return (
    <>
      <p className="fireflyHint">Atinge un licurici și vei descoperi un motiv pentru care te iubesc.</p>
      <div
        className="garden"
        style={
          s.book.media.garden
            ? { backgroundImage: "url(" + src(s.book.media.garden) + ")" }
            : {}
        }
      >
        {!s.book.media.garden && <Sky quiet />}
        <Petals lights pick={pick} seen={data.seen} />
      </div>
      <progress
        aria-label="Motive descoperite"
        value={data.seen.length}
        max={365}
      />
      <div className="row">
        <button
          onClick={() =>
            pick(
              Math.floor(
                DateTime.now()
                  .setZone(zone)
                  .startOf("day")
                  .diff(DateTime.fromISO("2020-01-01", { zone }), "days").days,
              ) % 365,
            )
          }
        >
          <Sun />
          Astăzi
        </button>
        <button
          onClick={() => {
            const options = list
              .map((_, i) => i)
              .filter((i) => !data.seen.includes(i));
            pick(
              options.length
                ? options[Math.floor(Math.random() * options.length)]
                : Math.floor(Math.random() * 365),
            );
          }}
        >
          <Shuffle />
          La întâmplare
        </button>
        <button onClick={() => view("fav")}>
          <Like />
          Favorite ({data.fav.length})
        </button>
        <button onClick={() => view("seen")}>
          <BookOpen />
          {data.seen.length} din 365
        </button>
      </div>
      {tab && (
        <Modal close={() => view(null)}>
          <h3>{tab === "fav" ? "Favorite" : "Descoperite"}</h3>
          {!data[tab].length && <p>Încă nu ai ales niciun motiv.</p>}
          {data[tab].map((n) => (
            <button
              className="line"
              key={n}
              onClick={() => {
                view(null);
                pick(n);
              }}
            >
              {list[n]}
            </button>
          ))}
        </Modal>
      )}
      {index >= 0 && (
        <Modal close={() => show(-1)}>
          <small>Motivul {index + 1}</small>
          <motion.p
            className="hand"
            initial={{ scale: 0.6, y: 50 }}
            animate={{ scale: 1, y: 0 }}
          >
            {list[index]}
          </motion.p>
          <button
            onClick={() =>
              update({
                ...data,
                fav: liked
                  ? data.fav.filter((i) => i !== index)
                  : [...data.fav, index],
              })
            }
          >
            <Like className="mx-auto" fill={liked ? "currentColor" : "none"} />
            {liked ? "Scoate de la favorite" : "Adaugă la favorite"}
          </button>
        </Modal>
      )}
    </>
  );
}
export function LetterText({ text, signature }: { text: string; signature: string }) {
  const closing = text.match(/\n\n([^\n]+\nGabriel\.?(?: ❤️)?)$/);
  const body = closing ? text.slice(0, closing.index) : text;
  return (
    <>
      <p className="text-left">
        {body.split(/\*\*(.+?)\*\*/g).map((part, i) =>
          i % 2 ? <strong key={i}>{part}</strong> : part,
        )}
      </p>
      <p className="sign">{closing?.[1] ?? signature}</p>
    </>
  );
}

export function Letters({ b, leaf }: Props & { leaf: number }) {
  const [id, set] = useState(-1);
  return (
    <>
      <div className="letters">
        {b.letterTitles.slice(leaf * 6, leaf * 6 + 6).map((t, i) => (
          <button key={t + i} aria-label={t} onClick={() => set(i + leaf * 6)}>
            <Envelope />
            {t}
          </button>
        ))}
      </div>
      {id >= 0 && (
        <Modal close={() => set(-1)} label={b.letterTitles[id]} variant="letter">
          <div className="letterBody" key={id} tabIndex={0} role="region" aria-label="Textul scrisorii">
            <h3>{b.letterTitles[id]}</h3>
            <LetterText text={b.letters[id]} signature={b.text.salut} />
          </div>
          <nav className="letterNav" aria-label="Alte scrisori">
            <button disabled={id === 0} onClick={() => set(id - 1)} aria-label="Scrisoarea precedentă">
              <ArrowLeft size={19} />
            </button>
            <span aria-live="polite">Scrisoarea {id + 1} din {b.letterTitles.length}</span>
            <button disabled={id + 1 === b.letterTitles.length} onClick={() => set(id + 1)} aria-label="Scrisoarea următoare">
              <ArrowRight size={19} />
            </button>
          </nav>
        </Modal>
      )}
    </>
  );
}
export function Trips({ s }: { s: Session }) {
  const [items, update] = useState(s.adventures),
    [draft, set] = useState<Adventure | null>(null),
    [msg, status] = useState("");
  function start(idea: number | null) {
    status("");
    set({
      ...emptyAdventure,
      id: crypto.randomUUID(),
      idea,
      owner: s.uid,
      title: idea === null ? "" : s.book.suggestions[idea],
    });
  }
  async function commit(a: Adventure, toggle = false) {
    try {
      const next = [...items.filter((x) => x.id !== a.id), a];
      if (s.demo) save(s.uid + "items", next);
      else if (!(await (toggle ? complete(a.id, a.done) : contribute(a))))
        throw Error();
      update(next);
      set(null);
      status("");
    } catch {
      status("Nu s-a salvat. Reîncearcă sau alege o fotografie mai mică.");
    }
  }
  return (
    <>
      <p>Idei pentru când avem amândoi chef de o aventură.</p>
      <div className="map">
        {s.book.media.map && <Photo value={s.book.media.map} />}
        {s.book.suggestions.map((t, i) => (
          <button key={i} onClick={() => start(i)}>
            <MapPin size={20} />
            {t}
          </button>
        ))}
      </div>
      <button className="primary" onClick={() => start(null)}>
        <Plus />
        Adaugă o aventură
      </button>
      {items.map((a) => (
        <div className="trip" key={a.id}>
          <button
            aria-pressed={a.done}
            onClick={() => commit({ ...a, done: !a.done }, true)}
          >
            {a.done ? <Check /> : "○"} {a.title}
          </button>
          <Photo value={a.photo} />
          <small>{a.date}</small>
          <p>{a.memory}</p>
          {a.owner === s.uid && (
            <button onClick={() => set(a)}>
              <PenLine size={17} /> Editează
            </button>
          )}
        </div>
      ))}
      {draft ? (
        <Modal close={() => set(null)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              commit(draft);
            }}
          >
            <h3>O aventură în doi</h3>
            <label>
              Titlu
              <input
                required
                value={draft.title}
                onChange={(e) => set({ ...draft, title: e.target.value })}
              />
            </label>
            <label>
              Data
              <input
                type="date"
                value={draft.date}
                onChange={(e) => set({ ...draft, date: e.target.value })}
              />
            </label>
            <label>
              Amintire
              <textarea
                value={draft.memory}
                onChange={(e) => set({ ...draft, memory: e.target.value })}
              />
            </label>
            <Upload
              demo={s.demo}
              onChange={(photo) => set((old) => old && { ...old, photo })}
            />
            <label>
              <input
                type="checkbox"
                checked={draft.done}
                onChange={(e) => set({ ...draft, done: e.target.checked })}
              />{" "}
              Am făcut asta
            </label>
            <button className="primary">Salvează</button>
            <p>{msg}</p>
          </form>
        </Modal>
      ) : (
        <p>{msg}</p>
      )}
    </>
  );
}
