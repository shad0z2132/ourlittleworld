"use client";
import {
  useState,
  useEffect,
  useCallback,
  useRef,
  useEffectEvent,
} from "react";
import { flushSync } from "react-dom";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import {
  TreePine,
  Bookmark,
  Book,
  Sun,
  Moon,
  Images,
  Maximize2,
  Orbit,
  ChevronDown,
  VolumeX,
  Volume2,
  BookOpen,
  Pause,
  Play,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { Crest, HeartTree, WinterTable } from "./winter";
import { PhotoAlbum } from "./photo-album";
import { Constellation } from "./sky";
import { roman, type Session } from "@/lib/types";
import { saveWish } from "./actions";
import {
  Modal,
  Login,
  read,
  save,
  Photo,
  src,
  useSession,
  Exit,
} from "./common";
import { Cover, Heart, Spark, Kitty } from "./cover";
import {
  Timeline,
  Clock,
  Family,
  Garden,
  Letters,
  LetterText,
  Trips,
  Portrait,
} from "./chapters";
// Preserve the writer's paragraph breaks when the letter spans several leaves.
function letterLeaves(text: string) {
  const sheets: string[][] = [[]];
  for (const paragraph of text.split("\n\n")) {
    const current = sheets[sheets.length - 1];
    if (current.length && current.join("\n\n").length + paragraph.length > 330)
      sheets.push([]);
    sheets[sheets.length - 1].push(paragraph);
  }
  return sheets;
}
function activeSheet() {
  return document.querySelector<HTMLElement>(".readingArea, .insideCoverLetter");
}
const frontPhotos = [
  "boy",
  "couple",
  "frame4",
  "frame20",
  "frame10",
  "desk",
  "writing",
  "player",
  "frame2",
  "finale",
  "frame28",
];
const pagePhotos: Record<number, string> = {
  6: "snapshot46",
  10: "frame12",
  11: "frame13",
  12: "snapshot40",
  13: "frame5",
  14: "snapshot50",
};
const captions = [
  "Gabriel",
  "Noi doi",
  "O clipă cu tine",
  "Cu lăbuțe și mustăți",
  "Lumina mea",
  "Pentru tine",
  "Din inimă",
  "Vocea mea",
  "La drum, împreună",
  "Crăciun fericit",
  "Paula, sub brad",
];
type Destination = { page: number; leaf: number };

export default function Story({ initial }: { initial: Session | null }) {
  const reduced = useReducedMotion(),
    s = useSession(initial),
    b = s?.book,
    m = b?.media,
    key = s?.uid || "anon";
  const [page, set] = useState(-1),
    [resume, mark] = useState(-1),
    [savedLeaf, bookmark] = useState(0),
    [menu, toc] = useState(false),
    [automatic, auto] = useState(false),
    [found, discover] = useState<number[]>([]),
    [egg, show] = useState(-1),
    [audio, panel] = useState(false),
    [volume, level] = useState(0.2),
    [mute, silence] = useState(false),
    [talk, talking] = useState(false),
    [wish, write] = useState(""),
    [msg, status] = useState(""),
    [leaf, turn] = useState(0),
    [backward, reverse] = useState(false),
    [tree, decorate] = useState(false),
    [lit, setLit] = useState<number[]>([]);
  const [opening, ...extraPages] = (b?.text.scrisoare || "").split("\f");
  const letter = [...letterLeaves(opening), ...extraPages.map(text => text.split("\n\n"))];
  function leavesIn(chapter: number) {
    if (chapter === 0) return 2;
    if (chapter === 5)
      return Math.max(1, Math.ceil((b?.letterTitles.length || 0) / 6));
    if (chapter === 6) return letter.length + (m?.promiseRing ? 2 : 1);
    return 1;
  }
  const leafCount = leavesIn(page);

  const [night, theme] = useState(true),
    [joining, join] = useState(false);
  const [album, setAlbum] = useState<{ index: number; grid: boolean } | null>(null);
  useEffect(() => theme(read("night", true)), []);
  const photos = [
    m?.left,
    m?.right,
    ...Object.entries(m || {})
      .filter(([k, v]) => v && /^(frame|paw|snapshot)/.test(k))
      .sort(([k], [l]) => k.localeCompare(l, "ro", { numeric: true }))
      .map(([, v]) => v),
  ].filter((v, i, arr): v is string => !!v && arr.indexOf(v) === i);
  const pages = roman.map((_, i) => i).filter((i) => (i !== 7 || m?.voice) && (i !== 10 || b?.titles[10]));
  const chapterStarts: Record<number, number> = {};
  let totalPages = 0;
  for (const chapter of pages) {
    chapterStarts[chapter] = totalPages + 1;
    totalPages += leavesIn(chapter);
  }
  const resumeLeaf = Math.max(0, Math.min(savedLeaf, leavesIn(resume) - 1));
  const canResume = pages.includes(resume) && (resume > 0 || resumeLeaf > 0);
  useEffect(() => {
    mark(read(key + "page", -1));
    bookmark(read(key + "leaf", 0));
    discover(read(key + "found", []));
    write(s?.wish || "");
  }, [key, s?.wish]);
  useEffect(() => {
    for (const p of document.querySelectorAll<HTMLAudioElement>(
      "audio[data-track]",
    )) {
      const id = p.dataset.track!;
      p.volume = volume;
      p.muted = mute;
      if (["music", "ambient", "fire"].includes(id)) {
        if (
          !mute &&
          !talk &&
          (id === "music" || (id === "fire" ? page === 9 : page !== 9))
        )
          p.play().catch(() => {});
        else p.pause();
      }
    }
  }, [mute, volume, page, talk, m]);
  useEffect(() => {
    if (mute || talk || !m?.music) return;
    const player = document.querySelector<HTMLAudioElement>('audio[data-track="music"]');
    if (!player) return;
    const retry = () => {
      if (player.paused) void player.play().catch(() => {});
    };
    document.addEventListener("click", retry, true);
    document.addEventListener("keydown", retry, true);
    return () => {
      document.removeEventListener("click", retry, true);
      document.removeEventListener("keydown", retry, true);
    };
  }, [mute, talk, m?.music]);
  const fx = useCallback(
    (k: string) => {
      const a = document.querySelector<HTMLAudioElement>(
        'audio[data-track="' + k + '"]',
      );
      if (a && !mute) {
        a.currentTime = 0;
        a.play().catch(() => {});
      }
    },
    [mute],
  );
  const [moreBelow, setMoreBelow] = useState(false);
  useEffect(() => {
    const area = activeSheet();
    if (!area) return;
    const measure = () =>
      setMoreBelow(
        area.clientHeight > 0 &&
          area.scrollHeight - area.scrollTop - area.clientHeight > 6,
      );
    const observer = new ResizeObserver(measure);
    observer.observe(area);
    for (const child of area.children) observer.observe(child);
    area.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      area.removeEventListener("scroll", measure);
    };
  }, [page, leaf, s]);
  function scrollPage() {
    const area = activeSheet();
    if (area)
      area.scrollBy({
        top: area.clientHeight * 0.72,
        behavior: reduced ? "instant" : "smooth",
      });
  }

  const [peek, setPeek] = useState<Destination | null>(null);
  const touch = useRef<{
    x: number;
    y: number;
    dx: number;
    direction: number;
    time: number;
    velocity: number;
    target: Destination | null;
  } | null>(null);
  const settling = useRef<Animation | null>(null);
  const reader = useRef<HTMLElement>(null);
  const lastTurn = useRef<ViewTransition | null>(null);
  const go = useCallback(
    (n: number, sheet = 0, skipAnimation = false) => {
      settling.current?.cancel();
      settling.current = null;
      touch.current = null;
      setPeek(null);
      if (!skipAnimation) lastTurn.current?.skipTransition();
      const back = n < page || (n === page && sheet < leaf);
      const change = () => {
        reverse(back);
        turn(sheet);
        set(n);
        toc(false);
        talking(false);
        panel(false);
        window.scrollTo(0, 0);
        if (n === page && sheet === leaf) activeSheet()?.scrollTo(0, 0);
      };
      if (
        s &&
        n >= 0 &&
        !skipAnimation &&
        !reduced &&
        !document.querySelector("dialog[open]") &&
        typeof document.startViewTransition === "function"
      ) {
        const transition = document.startViewTransition(() =>
          flushSync(change),
        );
        lastTurn.current = transition;
        transition.finished.finally(() => {
          if (lastTurn.current === transition) lastTurn.current = null;
        });
      } else change();
      if (n >= 0) {
        mark(n);
        bookmark(sheet);
        save(key + "page", n);
        save(key + "leaf", sheet);
        fx(n ? "turn" : "paper");
      }
      if (n < 0 || n >= 6) auto(false);
    },
    [key, fx, page, leaf, reduced, s, setPeek],
  );
  useEffect(() => {
    if (!automatic || menu || egg >= 0 || audio) return;
    const timer = setInterval(() => {
      if (document.hidden || document.querySelector("dialog")) return;
      const area = activeSheet();
      const scrolling = area?.clientHeight ? area : document.documentElement;
      if (
        scrolling.clientHeight + scrolling.scrollTop <
        scrolling.scrollHeight - 4
      )
        scrolling.scrollBy({
          top: scrolling.clientHeight * 0.72,
          behavior: reduced ? "instant" : "smooth",
        });
      else if (leaf + 1 < leafCount) go(page, leaf + 1);
      else if (page < 9 || (page === 9 && b?.titles[10])) go(page === 6 && !m?.voice ? 8 : page + 1);
      else auto(false);
    }, 14000);
    return () => clearInterval(timer);
  }, [automatic, menu, egg, audio, page, leaf, leafCount, go, m, b, reduced]);
  function secret(i: number) {
    if (!s) {
      go(0);
      return;
    }
    show(i);
    status("");
    fx("magic");
    if (!found.includes(i)) {
      const list = [...found, i];
      discover(list);
      save(key + "found", list);
    }
  }
  const pos = pages.indexOf(page);
  useEffect(
    () => () => {
      settling.current?.cancel();
    },
    [],
  );
  function destination(direction: number): Destination | null {
    const sheet = leaf + direction;
    if (sheet >= 0 && sheet < leafCount) return { page, leaf: sheet };
    const chapter = pages[pos + direction];
    return chapter === undefined
      ? null
      : { page: chapter, leaf: direction > 0 ? 0 : leavesIn(chapter) - 1 };
  }
  function cardPose(offset: number, width: number) {
    return (
      "translate3d(" +
      offset +
      "px,0,0) rotate(" +
      Math.max(-5, Math.min(5, (offset / width) * 5)) +
      "deg)"
    );
  }
  function drag(e: React.TouchEvent) {
    const g = touch.current,
      root = reader.current;
    if (!g || !root) return;
    const dx = e.touches[0].clientX - g.x,
      dy = e.touches[0].clientY - g.y;
    if (!g.direction) {
      if (Math.abs(dy) > 9 && Math.abs(dy) >= Math.abs(dx)) {
        touch.current = null;
        return;
      }
      if (Math.abs(dx) < 9 || Math.abs(dx) < 1.4 * Math.abs(dy)) return;
      g.direction = dx < 0 ? 1 : -1;
      g.target = destination(g.direction);
      if (!g.target) return;
      flushSync(() => setPeek(g.target));
    }
    if (!g.target) return;
    const current = root.querySelector<HTMLElement>(".chapter:not([inert])")!;
    const preview = root.querySelector<HTMLElement>(".chapter[inert]")!;
    Object.assign(preview.style, {
      width: current.offsetWidth + "px",
      height: current.offsetHeight + "px",
      top: current.offsetTop + "px",
      left: current.offsetLeft + "px",
    });
    const width = current.offsetWidth;
    const delta = Math.min(width, Math.max(0, -dx * g.direction));
    const now = performance.now();
    g.velocity = (delta - g.dx) / Math.max(1, now - g.time);
    g.time = now;
    g.dx = delta;
    const front = g.direction > 0 ? current : preview;
    front.style.zIndex = "3";
    front.style.transform = cardPose(
      g.direction > 0 ? -delta : delta - width,
      width,
    );
  }
  function release(cancel = false) {
    const g = touch.current;
    touch.current = null;
    const root = reader.current;
    if (!g?.target || !root) return;
    const current = root.querySelector<HTMLElement>(".chapter:not([inert])")!;
    const preview = root.querySelector<HTMLElement>(".chapter[inert]")!;
    const width = current.offsetWidth;
    const finish =
      !cancel &&
      (g.dx > width * 0.32 ||
        (g.dx > 36 && performance.now() - g.time < 100 && g.velocity > 0.6));
    const front = g.direction > 0 ? current : preview;
    const end = g.direction > 0 === finish ? -width * 1.14 : 0;
    const animation = front.animate(
      [
        { transform: front.style.transform },
        { transform: cardPose(end, width) },
      ],
      {
        duration: reduced ? 0 : 220,
        easing: "cubic-bezier(.18,.75,.22,1)",
        fill: "forwards",
      },
    );
    settling.current = animation;
    animation.onfinish = () => {
      settling.current = null;
      front.style.removeProperty("transform");
      front.style.removeProperty("z-index");
      preview.removeAttribute("style");
      flushSync(() => {
        setPeek(null);
        if (finish) go(g.target!.page, g.target!.leaf, true);
      });
      animation.cancel();
    };
  }
  function stepMemory(direction: number) {
    if (settling.current || touch.current?.target) return;
    const target = destination(direction);
    if (!target) {
      if (direction < 0) go(-2);
      return;
    }
    const root = reader.current;
    if (reduced || !root) {
      go(target.page, target.leaf, true);
      return;
    }
    if (window.matchMedia("(min-width: 941px)").matches && document.startViewTransition) {
      if (lastTurn.current) return;
      root.dataset.desktopTurn = direction > 0 ? "next" : "back";
      const transition = document.startViewTransition(() =>
        flushSync(() => go(target.page, target.leaf, true)),
      );
      lastTurn.current = transition;
      void transition.finished.finally(() => {
        delete root.dataset.desktopTurn;
        if (lastTurn.current === transition) lastTurn.current = null;
      });
      return;
    }
    flushSync(() => go(target.page, target.leaf, true));
    const area = root.querySelector<HTMLElement>(".readingArea");
    if (!area) return;
    const panels = getComputedStyle(area).display === "contents" ? Array.from(area.children) : [area];
    for (const panel of panels) {
      panel.animate([
        {opacity: .65, transform: "translateX(" + direction * 8 + "px)"},
        {opacity: 1, transform: "translateX(0)"}
      ], {duration: 210, easing:"cubic-bezier(.2,.7,.25,1)"});
    }
  }
  function nextPage() {
    stepMemory(1);
  }
  function backPage() {
    stepMemory(-1);
  }
  const browse = useEffectEvent((event: KeyboardEvent) => {
    if (
      !s ||
      page < 0 ||
      event.defaultPrevented ||
      event.repeat ||
      event.altKey ||
      event.metaKey ||
      event.ctrlKey ||
      document.querySelector("dialog[open]") ||
      (event.target as Element)?.closest?.("input,textarea,video,audio,select")
    )
      return;
    if (event.key === "ArrowLeft") backPage();
    if (event.key === "ArrowRight") nextPage();
  });
  useEffect(() => {
    function navigate(event: KeyboardEvent) {
      browse(event);
    }
    document.addEventListener("keydown", navigate);
    return () => document.removeEventListener("keydown", navigate);
  }, []);
  function viewPhoto(photo: string) {
    const index = photos.indexOf(photo);
    if (index >= 0) setAlbum({ index, grid: false });
  }
  function swipe(e: React.TouchEvent) {
    if (touch.current?.target) {
      release();
      return;
    }
    const start = touch.current;
    touch.current = null;
    if (!start || e.touches.length) return;
    const dx = e.changedTouches[0].clientX - start.x,
      dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2.1) {
      if (dx < 0) nextPage();
      else backPage();
    }
  }
  const heartTree = (
    <HeartTree media={m || {}} open={viewPhoto} lit={lit} setLit={setLit} />
  );
  return (
    <MotionConfig reducedMotion="user">
      <div className={night ? "winter night" : "winter day"}>
        <WinterTable
          night={night}
          media={m || {}}
          reading={page >= 0}
          open={viewPhoto}
        />
        {m &&
          ["music", "paper", "turn", "ambient", "fire", "purr", "magic"].map(
            (id) =>
              m[id] ? (
                <audio
                  key={id}
                  data-track={id}
                  loop={["music", "ambient", "fire"].includes(id)}
                  autoPlay={id === "music" && !mute}
                  preload={id === "music" ? "auto" : "none"}
                  src={src(m[id])}
                />
              ) : null,
          )}
        {(page < 0 || photos.length > 0) && (
          <div className="corner">
            {photos.length ? (
              <button
                onClick={() => setAlbum({ index: 0, grid: true })}
              >
                <Images size={19} /> Album
              </button>
            ) : (
              <span>G & P</span>
            )}
          </div>
        )}
        <div className="controls" role="group" aria-label="Opțiunile poveștii">
          {page < 0 && s && (
            <button
              aria-label="Bradul nostru"
              title="Bradul nostru"
              onClick={() => decorate(true)}
            >
              <TreePine />
            </button>
          )}
          <button
            aria-label={night ? "Mod de zi" : "Mod de noapte"}
            title={night ? "Mod de zi" : "Mod de noapte"}
            onClick={() => {
              save("night", !night);
              theme(!night);
            }}
          >
            {night ? <Sun /> : <Moon />}
          </button>
          {page >= 0 && s && (
            <>
              <button aria-label="Cuprins" title="Cuprins" onClick={() => toc(true)}>
                <BookOpen />
              </button>
              <button
                aria-label={automatic ? "Pauză" : "Lectură automată"}
                title={automatic ? "Pauză" : "Lectură automată"}
                aria-pressed={automatic}
                onClick={() => auto(!automatic)}
              >
                {automatic ? <Pause /> : <Play />}
              </button>
            </>
          )}
          <button aria-label="Sunet" title="Sunet" onClick={() => panel(true)}>
            {mute ? <VolumeX /> : <Volume2 />}
          </button>
        </div>
        {page === -2 ? (
          <main className="insideCoverLetter">
            <article aria-labelledby="inside-letter-title">
              <h1 id="inside-letter-title" tabIndex={-1} ref={(node) => node?.focus({ preventScroll: true })}>De ce am creat această poveste</h1>
              <button lang="en" className="letterHint" onClick={scrollPage} hidden={!moreBelow}>
                Scroll down to keep reading
                <ChevronDown size={18} aria-hidden />
              </button>
              <p>Paula, mi-am dorit să creez ceva special pentru tine. Ceva care să nu își piardă frumusețea odată cu trecerea timpului.</p>
              <p>Am vrut să adun într-un singur loc amintirile noastre, sentimentele mele și toate acele cuvinte pe care, de multe ori, nu am știut să ți le spun.</p>
              <p>Mi-am dorit să ai ceva la care să te poți întoarce oricând. Atunci când îți este dor de mine, când ai o zi mai grea sau când pur și simplu vrei să îți amintești de momentele frumoase pe care le-am trăit împreună.</p>
              <p>Poate că peste zece, douăzeci sau chiar cincizeci de ani vom deschide din nou această carte și vom zâmbi, amintindu-ne cât de tineri eram, cum gândeam, ce simțeam și câte visuri aveam.</p>
              <p>Viața trece atât de repede, iar uneori uităm chiar și cele mai frumoase momente. De aceea, am vrut să păstrez aici o mică parte din noi, așa cum suntem astăzi.</p>
              <p><strong>Am creat această poveste pentru ca, indiferent câți ani vor trece, o parte din iubirea noastră să rămână mereu aici.</strong></p>
              <p><em>Pentru tine. Pentru noi. Pentru totdeauna.</em></p>
              <p className="letterSignature">Cu toată dragostea,<br />Gabriel ❤️</p>
              <button className="primary" onClick={() => go(0, 0, true)}>Începe povestea noastră</button>
            </article>
          </main>
        ) : page < 0 ? (
          <Cover
            key="cover"
            join={() => join(true)}
            date={
              b?.start
                ? b.start.slice(0, 10).split("-").reverse().join(" · ")
                : "04 · 07 · 2021"
            }
            media={m || {}}
            album={(side) => viewPhoto(m?.[side] || "")}
            open={() => go(-2, 0, true)}
            secret={secret}
            resume={
              canResume
                ? { number: chapterStarts[resume] + resumeLeaf, open: () => go(resume, resumeLeaf) }
                : undefined
            }
          />
        ) : s && b && m ? (
          <main
            className={"reader scene" + page}
            ref={reader}
            onTouchMove={(e) => {
              if (e.touches.length === 1) drag(e);
              else release(true);
            }}
            onTouchStart={(e) => {
              if (settling.current) return;
              if (e.touches.length > 1) {
                release(true);
                return;
              }
              const p = e.touches[0];
              touch.current =
                e.touches.length === 1 &&
                p.clientX > 24 &&
                p.clientX < innerWidth - 24 &&
                !(e.target as Element).closest(
                  "input,textarea,video,audio,.lights,select,dialog,.bookmarks",
                )
                  ? {
                      x: p.clientX,
                      y: p.clientY,
                      dx: 0,
                      direction: 0,
                      time: performance.now(),
                      velocity: 0,
                      target: null,
                    }
                  : null;
            }}
            onTouchEnd={swipe}
            onTouchCancel={() => release(true)}
          >
            {[{ page, leaf }, ...(peek ? [peek] : [])].map(
              ({ page, leaf }, index) => {
                const girl = page === 0 && leaf === 1;
                const leafCount = leavesIn(page);

                const pageNumber = chapterStarts[page] + leaf;
                const ringPage = page === 6 && leaf === letter.length && !!m.promiseRing;
                const dedicationPage = page === 6 && leaf === leafCount - 1;
                const pagePhoto = ringPage ? m.promiseRing : dedicationPage ? m.frame12 : m[pagePhotos[pageNumber]];
                const illustration = pagePhoto || m[girl ? "girl" : frontPhotos[page]] || "";
                const marginPhoto = page !== 0 && page !== 7 && page !== 9 && pagePhoto;
                return (
                  <article
                    inert={index === 1}
                    aria-hidden={index === 1 || undefined}
                    key={page + "-" + leaf}
                    className={
                      "paper chapter " + (backward ? "rewind" : "forward")
                    }
                    data-leaf={leaf}
                  >
                    <div
                      className="edgeProgress"
                      role="progressbar"
                      aria-label="Pagina din poveste"
                      aria-valuemin={1}
                      aria-valuenow={pageNumber}
                      aria-valuemax={totalPages}
                    >
                      <span
                        style={{ width: (100 * pageNumber) / totalPages + "%" }}
                      />
                    </div>
                    <nav className="bookmarks" aria-label="Capitole">
                      {pages.map((p) => (
                        <button
                          key={p}
                          aria-label={"Capitolul " + roman[p] + " · " + b.titles[p]}
                          title={b.titles[p]}
                          aria-current={page === p}
                          onClick={() => go(p)}
                        >
                          {roman[p]}
                        </button>
                      ))}
                    </nav>
                    <div className="readingArea">
                      <div className="verso">
                        <div className="plate">
                          <Crest />
                          {page === 9 ? (
                            <>
                              {heartTree}
                              <button
                                className="toGreeting"
                                onClick={() =>
                                  document
                                    .querySelector(".scene9 .recto")
                                    ?.scrollIntoView({
                                      block: "start",
                                      behavior: reduced ? "instant" : "smooth",
                                    })
                                }
                              >
                                Citește urarea <ChevronDown size={18} />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                className="plaque"
                                disabled={
                                  page !== 0 && !photos.includes(illustration)
                                }
                                aria-label={
                                  page === 0
                                    ? girl
                                      ? "Gabriel"
                                      : "Paula"
                                    : "Mărește fotografia"
                                }
                                onClick={() =>
                                  page === 0
                                    ? go(0, girl ? 0 : 1)
                                    : viewPhoto(illustration)
                                }
                              >
                                <Portrait
                                  value={illustration}
                                  n={girl ? 1 : page % 3}
                                />
                                <Heart className="heartDecal" />
                              </button>
                              <div className="caption">
                                {dedicationPage ? "Umăr lângă umăr, chiar și în lift" : ringPage ? "Promisiunea mea" : girl ? "Paula" : captions[page]}
                              </div>
                            </>
                          )}
                          <span className="folio">G & P</span>
                        </div>
                      </div>
                      <div className="recto">
                        <header className={"chapterHeading" + (marginPhoto ? " withPrint" : "")}>
                          <div>
                            <small aria-live="polite">
                              Capitolul {roman[page]}
                              {leafCount > 1 && "  ·  " + (leaf + 1) + " / " + leafCount}
                            </small>
                            {page !== 9 && <h2>{dedicationPage ? "Tot ce n-am știut să îți spun" : ringPage ? "Inelul nostru de promisiune" : b.titles[page]}</h2>}
                          </div>
                          {marginPhoto && (
                            <button
                              className="marginPrint"
                              aria-label={"Mărește fotografia de la pagina " + pageNumber}
                              onClick={() => viewPhoto(marginPhoto)}
                            >
                              <Photo value={marginPhoto} />
                              <Maximize2 size={12} aria-hidden />
                            </button>
                          )}
                        </header>
                        {page === 0 && (
                          <div className="firstPage">
                            {(girl ? b.text.paula : b.text.inceput).split("\n\n").map((paragraph, i, paragraphs) => (
                              <p key={i} className={i === 0 ? "drop" : undefined}>
                                {i > 0 && i === paragraphs.length - 1 ? <strong>{paragraph}</strong> : paragraph}
                              </p>
                            ))}
                            <button
                              aria-label="Calculator"
                              onClick={() => secret(5)}
                            >
                              <Spark />
                            </button>
                          </div>
                        )}
                        {page === 1 && (
                          <>
                            <Timeline b={b} secret={secret} />
                            {photos.length > 0 && (
                              <button
                                className="hand mt-6"
                                onClick={() => setAlbum({ index: 0, grid: true })}
                              >
                                Toate fotografiile →
                              </button>
                            )}
                          </>
                        )}
                        {page === 2 && <Clock b={b} secret={secret} />}
                        {page === 3 && (
                          <Family b={b} secret={secret} purr={() => fx("purr")} />
                        )}
                        {page === 4 && <Garden s={s} />}
                        {page === 5 && <Letters b={b} secret={secret} leaf={leaf} />}
                        {page === 6 && leaf < letter.length && (
                          <>
                            {letter[leaf].map((p, i) => (
                              <motion.p
                                className="text-left"
                                key={i}
                                initial={
                                  reduced ? false : { opacity: 0, y: 15 }
                                }
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.65 }}
                              >
                                {p.split(/\*\*(.+?)\*\*/g).map((part, index) =>
                                  index % 2 ? <strong key={index}>{part}</strong> : part,
                                )}
                              </motion.p>
                            ))}
                            {leaf === letter.length - 1 && (
                              <p className="sign">{b.text.salut}</p>
                            )}
                          </>
                        )}
                        {page === 7 && m.voice && (
                          <>
                            <p>{b.text.voce}</p>
                            <div className={"bars " + (talk ? "playing" : "")}>
                              {Array.from({ length: 36 }, (_, i) => (
                                <i
                                  key={i}
                                  style={{
                                    animationDelay: -i * 0.12 + "s",
                                    height:
                                      10 +
                                      Math.abs(Math.sin(i * 3.4)) * 34 +
                                      "px",
                                  }}
                                />
                              ))}
                            </div>
                            <audio
                              controls
                              src={src(m.voice)}
                              onPlay={() => {
                                talking(true);
                                auto(false);
                              }}
                              onPause={() => talking(false)}
                              onEnded={() => talking(false)}
                            />
                          </>
                        )}
                        {ringPage && (
                          <div className="promisePage">
                            <p>Paula, când ți-am dat inelul, ți-am făcut o promisiune pe care vreau s-o țin toată viața. Peste ani, când o să te uiți la el, îmi doresc să-ți vină în minte toate clipele în care ai simțit că te poți baza pe mine.</p>
                            <p>O să te ascult și când o să-mi fie greu să aud ce ai de spus. Când o să greșesc, o să-mi cer iertare și o să fac ce ține de mine ca să îndrept lucrurile. Iar dacă într-o zi n-o să ai cuvinte pentru ce te doare, o să mă așez lângă tine și o să-ți țin mâna. Așa am de gând să-mi țin promisiunea.</p>
                            <p className="hand">Te iubesc, Paula.</p>
                          </div>
                        )}
                        {dedicationPage && (
                          <div className="text-left">
                            <p>Paula, știu că de multe ori ai avut nevoie să auzi de la mine cât de mult te iubesc, cât de importantă ești pentru mine și cât de mult îmi pasă de tine.</p>
                            <p>Adevărul este că, de multe ori, nu am știut cum să îmi exprim sentimentele. Nu găseam cuvintele potrivite și nici nu știam cum să îți arăt ceea ce simțeam.</p>
                            <p>Am crezut că anumite lucruri se înțeleg de la sine. Acum realizez că aveai nevoie să le auzi, să le simți și să le vezi în gesturile mele de zi cu zi.</p>
                            <p>Îmi pare rău pentru toate momentele în care te-ai simțit singură, chiar dacă eram lângă tine. Pentru toate îmbrățișările pe care puteam să ți le ofer, pentru toate cuvintele frumoase pe care puteam să ți le spun și pentru momentele în care puteam să fiu mai prezent în viața ta.</p>
                            <p>În ultima vreme, am început să descopăr în mine sentimente pe care nu am știut niciodată să le exprim atât de profund. Simt că am atât de multe să îți spun și, pentru prima dată, îmi doresc să îți arăt toate aceste lucruri fără să le mai țin în mine.</p>
                            <p><strong>Vreau să simți cât de mult te iubesc, fără să mai fii nevoită să te întrebi.</strong></p>
                            <p><em>Iar de acum înainte, vreau să îți arăt asta și prin faptele mele, în fiecare zi.</em> ❤️</p>
                          </div>
                        )}
                        {page === 8 && leaf === 0 && (
                          <>
                            <Trips s={s} />
                            <button
                              className="partner"
                              aria-label="Complici"
                              onClick={() => secret(7)}
                            >
                              <Kitty n={2} />
                            </button>
                          </>
                        )}
                        {page === 10 && (
                          <div className="giftLetter">
                            <button onClick={() => viewPhoto(illustration)} aria-label="Mărește fotografia cu Paula sub brad">
                              <Photo value={illustration} alt="Paula cu căciulă de Moș Crăciun, învelită în hârtie de cadou, lângă brad." />
                            </button>
                            <p>Paula, de fiecare dată când mă uit la poza asta, îmi vine să zâmbesc. Cu căciula de Moș Crăciun și funda aia, chiar arătai ca un cadou. Și sincer, nici nu cred că mi-aș fi dorit altul.</p>
                            <p>Îmi sunt dragi momentele astea în care putem să fim noi înșine, să facem prostioare, să râdem și să ne bucurăm de lucruri simple împreună.</p>
                            <p>Mi-ar plăcea să mai avem cât mai multe astfel de momente, de care să ne amintim peste ani cu același zâmbet.</p>
                            <p><strong>Dacă ar fi să aleg din nou un cadou de sub brad, tot pe tine te-aș alege.</strong> ❤️</p>
                          </div>
                        )}
                        {page === 9 && (
                          <>
                            <button
                              aria-label="Cadou"
                              onClick={() => secret(6)}
                            >
                              <Portrait value={illustration} />
                            </button>
                            <button
                              className="stars"
                              aria-label="Unește stelele"
                              onClick={() => join(true)}
                            >
                              <Spark />G & P<Spark />
                            </button>
                            {[
                              ...b.text.final.split("\n\n"),
                              b.titles[9],
                              b.text.iubire,
                              b.text.semnatura,
                            ].map((p, i) => (
                              <motion.p
                                key={i}
                                className={i > 2 ? "sign" : ""}
                                initial={reduced ? false : { opacity: 0 }}
                                whileInView={{ opacity: 1 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.7, delay: 0.13 * i }}
                              >
                                {p}
                              </motion.p>
                            ))}
                            <Heart className="endheart" />
                            <div className="row endLinks">
                              {pages.includes(10) && <button onClick={nextPage}>Cadoul de sub brad <ArrowRight size={18} /></button>}
                              <button onClick={backPage}>
                                <ArrowLeft size={18} /> Înapoi
                              </button>
                              <button onClick={() => go(-1)}>
                                Mai citește o dată povestea
                              </button>
                              <button onClick={() => go(1)}>
                                Înapoi la amintirile noastre
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                    {page !== 9 && (
                      <div className="row foot">
                        <button onClick={backPage}>
                          <ArrowLeft /> Înapoi
                        </button>
                        {moreBelow ? (
                          <button
                            className="scrollCue"
                            aria-label={"Citește mai jos, pagina " + pageNumber + " din " + totalPages}
                            title="Citește mai jos"
                            onClick={scrollPage}
                          >
                            <span>{pageNumber} / {totalPages}</span>
                            <ChevronDown aria-hidden size={14} />
                          </button>
                        ) : (
                          <span className="swipeCue" aria-label={"Pagina " + pageNumber + " din " + totalPages}>
                            {pageNumber} / {totalPages}
                          </span>
                        )}
                        <button className="primary" onClick={page === 10 ? () => go(-1) : nextPage}>
                          {page === 10 ? "Înapoi la copertă" : page === 0 && !girl ? "Paula" : "Mai departe"}{" "}
                          <ArrowRight />
                        </button>
                      </div>
                    )}
                  </article>
                );
              },
            )}
          </main>
        ) : (
          <main className="center">
            <Login />
            <button onClick={() => go(-1)}>Înapoi</button>
          </main>
        )}
        {tree && (
          <Modal close={() => decorate(false)}>
            <h3>Bradul nostru</h3>
            {heartTree}
          </Modal>
        )}
        {joining && (
          <Modal close={() => join(false)}>
            <Constellation
              photo={m?.secretPhoto || m?.right || ""}
              words={b?.text.iubire || "Pentru Paula"}
            />
          </Modal>
        )}
        {album && b && photos.length > 0 && (
          <PhotoAlbum
            photos={photos}
            book={b}
            initialIndex={album.index}
            startInGrid={album.grid}
            close={() => setAlbum(null)}
          />
        )}
        {menu && s && b && (
          <Modal close={() => toc(false)} label="Cuprins" variant="contents">
            <header className="dialogHeading">
              <h3>Cuprins</h3>
              <p><Bookmark size={14} /> Pagina {chapterStarts[page] + leaf} din {totalPages}</p>
            </header>
            <div className="contentsBody">
              <div className="indexShortcuts">
                <button className="line" onClick={() => go(-1)}>
                  <Book size={17} /> Coperta
                </button>
                {photos.length > 0 && (
                  <button
                    className="line"
                    onClick={() => {
                      toc(false);
                      setAlbum({ index: 0, grid: true });
                    }}
                  >
                    <Images size={17} /> Albumul nostru
                  </button>
                )}
              </div>
              <nav className="chapterIndex" aria-label="Capitolele poveștii">
                {pages.map((chapter) => (
                  <button
                    className="line"
                    key={chapter}
                    onClick={() => go(chapter)}
                    aria-current={page === chapter ? "location" : undefined}
                    aria-label={b.titles[chapter] + ", pagina " + chapterStarts[chapter]}
                  >
                    <span className="indexNumeral">{roman[chapter]} · </span>
                    <span className="indexTitle">{b.titles[chapter]}</span>
                    <span className="indexLeader" aria-hidden />
                    <span className="indexPage">{chapterStarts[chapter]}</span>
                  </button>
                ))}
              </nav>
              <div className="indexExtras">
                <button
                  className="line"
                  onClick={() => {
                    toc(false);
                    decorate(true);
                  }}
                >
                  <TreePine size={17} /> Bradul nostru
                </button>
                {night && (
                  <button
                    className="line"
                    onClick={() => {
                      toc(false);
                      join(true);
                    }}
                  >
                    <Orbit size={17} /> Unește stelele
                  </button>
                )}
              </div>
              <p className="touchHint">Glisează la stânga sau la dreapta ca să întorci pagina.</p>
              <footer className="indexFooter">
                <span>{found.length} din 8 secrete descoperite</span>
                {s.admin && <a href="/admin">Editează albumul</a>}
                {!s.demo && <Exit />}
              </footer>
            </div>
          </Modal>
        )}
        {audio && (
          <Modal close={() => panel(false)}>
            <h3>Sunet</h3>
            <p>
              {m &&
              [
                "music",
                "ambient",
                "paper",
                "turn",
                "magic",
                "purr",
                "fire",
              ].some((k) => m[k])
                ? "Muzică și sunete de fundal"
                : "Povestea se citește în liniște. Nu sunt înregistrări de fundal."}
            </p>
            <button onClick={() => silence(!mute)}>
              {mute ? "Activează sunetul" : "Oprește sunetul"}
            </button>
            <label>
              Volum
              <input
                type="range"
                min="0"
                max="1"
                step=".05"
                value={volume}
                onChange={(e) => level(+e.target.value)}
              />
            </label>
          </Modal>
        )}
        {egg >= 0 && b && s && m && (
          <Modal close={() => show(-1)}>
            <p className="hand">{b.secrets[egg]}</p>
            {egg === 3 && <Photo value={m.secretPhoto || m.left} />}{" "}
            {egg === 7 && <Photo value={m.poster || m.right} />}{" "}
            {egg === 6 && (
              <LetterText text={b.letters[13]} signature={b.text.salut} />
            )}
            {egg === 1 && (
              <>
                <textarea
                  aria-label="Dorința mea"
                  value={wish}
                  onChange={(e) => write(e.target.value)}
                />
                <button
                  onClick={async () => {
                    if (s.demo) save(key + "wish", wish);
                    status(
                      s.demo || (await saveWish(wish))
                        ? "Dorință păstrată."
                        : "Nu s-a salvat.",
                    );
                  }}
                >
                  Păstrează dorința
                </button>
                <p>{msg}</p>
              </>
            )}
            <small>{found.length} din 8 secrete descoperite</small>
          </Modal>
        )}
      </div>
    </MotionConfig>
  );
}
