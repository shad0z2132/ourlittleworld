"use client";
import { useEffect, useState, type ReactNode } from "react";
import BookLoader from "./book-loader";

const durationMs = 4000;
const progressMs = durationMs * 0.8;

export default function BookEntrance({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const start = performance.now();
    let frame: number;
    function tick(now: number) {
      const elapsed = now - start;
      setProgress(Math.min(100, Math.floor(100 * elapsed / progressMs)));
      if (elapsed < durationMs) frame = requestAnimationFrame(tick);
      else setReady(true);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <>
      {!ready && <BookLoader progress={progress} />}
      <div inert={!ready}>{children}</div>
    </>
  );
}
