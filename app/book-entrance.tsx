"use client";
import { useEffect, useState, type ReactNode } from "react";
import Loading from "./loading";

export default function BookEntrance({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 2000);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <>
      {!ready && <Loading />}
      <div inert={!ready}>{children}</div>
    </>
  );
}
