"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Loading from "./loading";

export default function BookEntrance({ children }: { children: ReactNode }) {
  const cover = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    const finish = () => { if (active) setReady(true); };
    const timeout = window.setTimeout(finish, 6000);
    let minimum: number;
    const readingTime = new Promise<void>(resolve => {
      minimum = window.setTimeout(resolve, 4500);
    });
    const photos = Array.from(cover.current?.querySelectorAll<HTMLImageElement>(".keepsake img") ?? []);
    Promise.allSettled([readingTime, ...photos.map(photo => photo.decode())]).then(() => {
      clearTimeout(timeout);
      finish();
    });
    return () => { active = false; clearTimeout(timeout); clearTimeout(minimum); };
  }, []);
  return (
    <>
      {!ready && <Loading />}
      <div ref={cover} inert={!ready}>{children}</div>
    </>
  );
}
