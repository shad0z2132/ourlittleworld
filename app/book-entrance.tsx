"use client";
import { useEffect, useState, type ReactNode } from "react";
import BookLoader from "./book-loader";

const durationMs = 4000;
const progressMs = durationMs * 0.8;

export default function BookEntrance({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(0);
  const [needsTap, setNeedsTap] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const player = document.querySelector<HTMLAudioElement>('audio[data-track="music"]');
    let active = true;
    const playing = () => setNeedsTap(false);
    player?.addEventListener("playing", playing);
    player?.play().catch(error => {
      if (active && error.name === "NotAllowedError") setNeedsTap(true);
    });
    const start = performance.now();
    let frame: number;
    function tick(now: number) {
      const elapsed = now - start;
      setProgress(Math.min(100, Math.floor(100 * elapsed / progressMs)));
      if (elapsed < durationMs) frame = requestAnimationFrame(tick);
      else setReady(true);
    }
    frame = requestAnimationFrame(tick);
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      player?.removeEventListener("playing", playing);
    };
  }, []);
  return (
    <>
      {!ready && <BookLoader progress={progress} startMusic={needsTap ? () => {
        void document.querySelector<HTMLAudioElement>('audio[data-track="music"]')?.play().catch(() => {});
      } : undefined} />}
      <div inert={!ready}>{children}</div>
    </>
  );
}
