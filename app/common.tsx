"use client";
import { useEffect, useRef, useState } from "react";
import { login, logout, uploadTicket } from "./actions";
import { X } from "lucide-react";
import type { Session } from "@/lib/types";
export function read<T>(k: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem("gp-" + k) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}
export function save(k: string, value: unknown) {
  localStorage.setItem("gp-" + k, JSON.stringify(value));
}
export function useSession(initial: Session | null) {
  const [s, set] = useState(initial);
  useEffect(() => {
    if (initial?.demo) {
      const id = initial.uid;
      const book = read(id + "book", initial.book);
      set({
        ...initial,
        book: { ...book, media: { ...initial.book.media, ...book.media } },
        adventures: read(id + "items", []),
        wish: read(id + "wish", ""),
      });
    }
  }, [initial]);
  return s;
}
export function src(v: string) {
  return !v
    ? ""
    : v === "audio/crazy-for-you.mp3" ? "/" + v
    : /^(?:local|photos)\/\d+\.jpg$/.test(v)
      ? "/" + v
      : v.startsWith("data:")
        ? v
        : "/media/" + v;
}
export function Photo({
  value,
  alt = "",
  loading,
  fetchPriority,
}: {
  value: string;
  alt?: string;
  loading?: "eager" | "lazy";
  fetchPriority?: "auto" | "high" | "low";
}) {
  return value ? (
    <img
      src={src(value)}
      alt={alt}
      decoding={fetchPriority === "high" ? "auto" : "async"}
      loading={loading}
      fetchPriority={fetchPriority}
      draggable={false}
      onError={(e) => {
        e.currentTarget.alt = "Fotografie indisponibilă";
      }}
    />
  ) : null;
}
export async function upload(f: File) {
  const t = await uploadTicket(f.name.split(".").pop() || "");
  if (!t) throw Error();
  const body = new FormData();
  body.append("cacheControl", "0");
  body.append("", f);
  const response = await fetch(t.url, { method: "PUT", body });
  if (!response.ok) throw Error();
  return t.path;
}
export function Upload({
  demo,
  onChange,
  accept = "image/*",
}: {
  demo: boolean;
  onChange: (v: string) => void;
  accept?: string;
}) {
  const [msg, set] = useState("");
  return (
    <label className="upload">
      Încarcă fișier
      <input
        type="file"
        accept={accept}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          set("Se încarcă…");
          try {
            if (demo) {
              if (f.size > 2500000) throw Error();
              const v = await new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(String(reader.result));
                reader.onerror = reject;
                reader.readAsDataURL(f);
              });
              onChange(v);
            } else {
              onChange(await upload(f));
            }
            set("Fișierul este gata. Salvează modificările.");
          } catch {
            set(
              demo
                ? "În demo, alege un fișier sub 2,5 MB."
                : "Încărcarea a eșuat. Verifică formatul și conexiunea.",
            );
          }
        }}
      />
      <small role="status">{msg}</small>
    </label>
  );
}
export function Login() {
  const [msg, set] = useState("");
  return (
    <form
      className="paper"
      action={async (f) => {
        set("O clipă…");
        if (await login(f)) location.reload();
        else set("Nu te-ai putut conecta. Verifică adresa de e-mail, parola și invitația.");
      }}
    >
      <h2>Doar pentru noi</h2>
      <label>
        E-mail
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Parolă
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      <button className="primary">Deschide povestea</button>
      <p role="status">{msg}</p>
    </form>
  );
}
export function Exit() {
  return (
    <button
      onClick={async () => {
        await logout();
        location.replace("/");
      }}
    >
      Ieși din cont
    </button>
  );
}
export function Modal({
  close,
  children,
  label = "Pagină din album",
  variant,
}: {
  close: () => void;
  children: React.ReactNode;
  label?: string;
  variant?: "album" | "contents" | "letter";
}) {
  const el = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = el.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={el}
      aria-label={label}
      className={variant && variant + "Dialog"}
      onCancel={close}
      onClick={(e) => {
        if (e.target === el.current) close();
      }}
    >
      <div className="paper">
        <button className="close" aria-label="Închide" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
