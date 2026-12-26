"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Grid2X2, Pause, Play } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { Book } from "@/lib/types";
import { Modal, Photo } from "./common";

const slideDuration = 4400;

export function PhotoAlbum({
  photos,
  book,
  initialIndex,
  startInGrid,
  close,
}: {
  photos: string[];
  book: Book;
  initialIndex: number;
  startInGrid: boolean;
  close: () => void;
}) {
  const [selectedIndex, setFrame] = useState(initialIndex);
  const [grid, setGrid] = useState(startInGrid);
  const [playing, setPlaying] = useState(false);
  const selectedThumb = useRef<HTMLButtonElement>(null);
  const gridButton = useRef<HTMLButtonElement>(null);
  const changedView = useRef(false);
  const reduced = useReducedMotion();
  const count = photos.length;
  const frame = Math.min(selectedIndex, count - 1);
  const photo = photos[frame];
  const ringIndex = photos.indexOf(book.media.promiseRing);
  const caption = frame === ringIndex ? "Inelul nostru de promisiune" :
    book.memories.find((memory) => memory.photo === photo)?.title ||
    book.cats.find((cat) => cat.photo === photo)?.name;
  const thumbCount = Math.min(5, count);
  const firstThumb = count > thumbCount ? frame - 2 : 0;

  function choose(index: number) {
    setPlaying(false);
    setFrame((index + count) % count);
  }

  function switchView(toGrid: boolean) {
    changedView.current = true;
    setPlaying(false);
    setGrid(toGrid);
  }

  useLayoutEffect(() => {
    if (!changedView.current) return;
    changedView.current = false;
    const target = grid ? selectedThumb.current : gridButton.current;
    target?.focus({ preventScroll: true });
    if (grid) target?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [grid]);

  useEffect(() => {
    if (grid || count < 2) return;
    function onKey(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const step = event.key === "ArrowRight" ? 1 : -1;
      setPlaying(false);
      setFrame((index) => (index + step + count) % count);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [count, grid]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (frame === count - 1 || document.hidden) setPlaying(false);
      else setFrame(frame + 1);
    }, slideDuration);
    function pauseWhenHidden() {
      if (document.hidden) setPlaying(false);
    }
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", pauseWhenHidden);
    };
  }, [count, frame, playing]);

  return (
    <Modal close={close} label="Albumul nostru" variant="album">
      {grid ? (
        <>
          <header className="dialogHeading">
            <h3>Albumul nostru</h3>
            <p>
              {count === 1
                ? "O fotografie"
                : count +
                  (count % 100 > 0 && count % 100 < 20
                    ? " fotografii"
                    : " de fotografii")}
            </p>
          </header>
          <div className="albumCollection">
            {ringIndex >= 0 && (
              <button type="button" className="promiseKeepsake" onClick={() => {
                setFrame(ringIndex);
                switchView(false);
              }}>
                <Photo value={photos[ringIndex]} alt="" />
                <span><strong>Inelul nostru de promisiune</strong>
                  Îți amintești ce ți-am spus despre inelul ăsta? Promisiunea mea e aceeași și azi.
                </span>
                <ArrowRight size={18} aria-hidden />
              </button>
            )}
            <div className="mosaic">
              {photos.map((value, i) => (
                <button
                  key={i}
                  ref={i === frame ? selectedThumb : undefined}
                  aria-current={i === frame ? "true" : undefined}
                  aria-label={"Deschide fotografia " + (i + 1)}
                  onClick={() => {
                    setFrame(i);
                    switchView(false);
                  }}
                >
                  <Photo value={value} loading={i < 9 ? "eager" : "lazy"} />
                  <span aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          <header className="albumTools">
            <button
              ref={gridButton}
              className="gridToggle"
              onClick={() => switchView(true)}
            >
              <Grid2X2 size={18} /> Toate fotografiile
            </button>
            {count > 1 && (
              <button
                className="playSlides"
                aria-label={playing ? "Pauză foto" : "Redă fotografiile"}
                title={playing ? "Pauză foto" : "Redă fotografiile"}
                onClick={() => {
                  if (!playing && frame === count - 1) setFrame(0);
                  setPlaying(!playing);
                }}
              >
                {playing ? <Pause size={17} /> : <Play size={17} />}
              </button>
            )}
          </header>
          <div className="albumMat">
            <motion.div
              key={photo}
              className="swipePhoto"
              drag={count > 1 ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.22}
              onDragStart={() => setPlaying(false)}
              onDragEnd={(_, info) => {
                if (Math.abs(info.offset.x) > 45)
                  choose(frame + (info.offset.x < 0 ? 1 : -1));
              }}
              initial={reduced ? false : { opacity: 0.75 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.18 }}
            >
              <Photo
                value={photo}
                fetchPriority="high"
                alt={
                  caption || "Fotografia " + (frame + 1) + " din albumul nostru"
                }
              />
            </motion.div>
            {playing && (
              <div
                className="slideTime"
                aria-hidden
                key={frame}
                style={{ animationDuration: slideDuration + "ms" }}
              />
            )}
          </div>
          <div className="albumNavigation">
            <button
              aria-label="Fotografia precedentă"
              disabled={count < 2}
              onClick={() => choose(frame - 1)}
            >
              <ArrowLeft size={20} />
            </button>
            <div
              className="albumLegend"
              aria-live={playing ? "off" : "polite"}
              aria-atomic="true"
            >
              {caption && <span title={caption}>{caption}</span>}
              <small>
                {frame + 1} / {count}
              </small>
            </div>
            <button
              aria-label="Fotografia următoare"
              disabled={count < 2}
              onClick={() => choose(frame + 1)}
            >
              <ArrowRight size={20} />
            </button>
          </div>
          {count > 1 && (
            <div
              className="negatives"
              role="group"
              aria-label="Miniaturi din album"
            >
              {Array.from({ length: thumbCount }, (_, offset) => {
                const index = (firstThumb + offset + count) % count;
                return (
                  <button
                    key={index}
                    aria-label={"Foto " + (index + 1)}
                    aria-pressed={index === frame}
                    onClick={() => choose(index)}
                  >
                    <Photo value={photos[index]} />
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}
    </Modal>
  );
}
