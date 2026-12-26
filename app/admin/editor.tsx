"use client";
import { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import { type Book, type Session } from "@/lib/types";
import { Exit, Upload, Photo, save, upload, src, useSession } from "../common";
import { saveBook } from "../actions";
const audio = [
  "voice",
  "music",
  "ambient",
  "paper",
  "turn",
  "fire",
  "purr",
  "magic",
];
const label: Record<string, string> = {
  left: "Coperta din stânga",
  right: "Coperta din dreapta",
  boy: "Gabriel",
  girl: "Paula",
  room: "Familie",
  writing: "Scrisoare",
  clock: "Ceas",
  garden: "Grădină",
  desk: "Plicuri",
  player: "Casetofon",
  map: "Hartă",
  finale: "Final",
  poster: "Partners in Crime",
  secretPhoto: "Fotografie ascunsă",
  couple: "Noi doi",
  voice: "Vocea lui Gabriel",
  music: "Muzică",
  ambient: "Ambianță",
  paper: "Plic",
  turn: "Pagină",
  fire: "Foc",
  purr: "Tors",
  magic: "Surpriză",
  title: "Titlu",
  description: "Poveste",
  date: "Data",
  location: "Loc",
  message: "Mesaj",
  photo: "Fotografie",
  video: "Video",
  name: "Nume",
  personality: "Personalitate",
  habit: "Obiceiuri",
};
async function backup(s: Session, b: Book) {
  const Zip = (await import("jszip")).default,
    z = new Zip();
  const json = JSON.stringify({ book: b, adventures: s.adventures }, null, 2);
  const files = new Set([
    ...Object.values(b.media),
    ...b.cats.map((c) => c.photo),
    ...b.memories.flatMap((m) => [m.photo, m.video]),
    ...s.adventures.map((a) => a.photo),
  ]);
  z.file("album.json", json);
  for (const v of files)
    if (
      v &&
      !v.startsWith("data:") &&
      /^[\da-f-]+\/[\da-f-]+\.\w+$|^local\/\d+\.jpg$/.test(v)
    ) {
      const r = await fetch(src(v));
      if (!r.ok) throw Error();
      z.file(v, await r.blob());
    }
  const link = document.createElement("a");
  link.download = "album-privat.zip";
  link.href = URL.createObjectURL(await z.generateAsync({ type: "blob" }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
export default function Editor({ initial }: { initial: Session }) {
  const s = useSession(initial)!;
  const [b, set] = useState(s.book),
    [msg, status] = useState(""),
    [reason, pick] = useState(0),
    [url, address] = useState(s.url);
  useEffect(() => set(s.book), [s.book]);
  function edit(group: keyof Book, key: string, value: string, index?: number) {
    set((old) => {
      const next = structuredClone(old);
      const obj =
        index === undefined ? next[group] : (next[group] as object[])[index];
      Object.assign(obj, { [key]: value });
      return next;
    });
    status("Modificări nesalvate");
  }
  function field(
    group: keyof Book,
    key: string,
    val: string,
    index?: number,
    name?: string,
  ) {
    const change = (v: string) => edit(group, key, v, index);
    return (
      <div key={key}>
        {group === "media" || ["photo", "video"].includes(key) ? (
          <fieldset>
            <legend>{label[key] || key}</legend>
            {val &&
              (audio.includes(key) ? (
                <audio controls src={src(val)} />
              ) : key === "video" ? (
                <video controls src={src(val)} />
              ) : (
                <Photo value={val} />
              ))}
            <Upload
              demo={s.demo}
              accept={
                audio.includes(key)
                  ? "audio/*"
                  : key === "video"
                    ? "video/*"
                    : "image/*"
              }
              onChange={change}
            />
            {val && (
              <button onClick={() => change("")}>Elimină din album</button>
            )}
          </fieldset>
        ) : (
          <label>
            {name || label[key] || key}
            {key === "date" ? (
              <input
                type="date"
                value={val}
                onChange={(e) => change(e.target.value)}
              />
            ) : (
              <textarea
                rows={val.length > 500 ? 10 : 2}
                value={val}
                onChange={(e) => change(e.target.value)}
              />
            )}
          </label>
        )}
      </div>
    );
  }
  async function importLocal(file: File) {
    try {
      const Zip = (await import("jszip")).default,
        z = await Zip.loadAsync(file);
      const incoming = JSON.parse(await z.file("album.json")!.async("string"))
        .book as Book;
      if (
        incoming.letters.length !== 15 ||
        incoming.reasons.length !== 365 ||
        !incoming.media ||
        !incoming.memories
      )
        throw Error();
      const paths = new Map<string, string>();
      const transfer = async (v: string) => {
        if (!v) return "";
        if (!/^local\/\d+\.jpg$/.test(v)) throw Error();
        if (!paths.has(v)) {
          status("Se transferă fotografia " + (paths.size + 1));
          const bytes = await z.file(v)!.async("blob");
          paths.set(
            v,
            await upload(new File([bytes], v.slice(6), { type: "image/jpeg" })),
          );
        }
        return paths.get(v)!;
      };
      for (const k of Object.keys(incoming.media))
        incoming.media[k] = await transfer(incoming.media[k]);
      for (const x of [...incoming.memories, ...incoming.cats])
        x.photo = await transfer(x.photo);
      for (const x of incoming.memories) x.video = await transfer(x.video);
      set(incoming);
      status(
        "Fotografiile sunt în spațiul privat. Verifică și salvează albumul.",
      );
    } catch {
      status(
        "Import nereușit. Folosește arhiva inițială cu fotografii locale JPG. Fișierele transferate pot rămâne în spațiul privat.",
      );
    }
  }
  async function persist() {
    try {
      if (s.demo) save(s.uid + "book", b);
      else if (!(await saveBook(b))) throw Error();
      status("Salvat.");
    } catch {
      status("Nu s-a salvat. Verifică spațiul sau conexiunea.");
    }
  }
  return (
    <main className="editor paper">
      <h2>Atelierul poveștii</h2>
      {s.demo && (
        <p>
          {s.uid === "album" ? "Previzualizare privată" : "Demo local"} ·
          Modificările rămân în acest browser. Folosește doar fișiere de test
          aici.
        </p>
      )}
      <div className="row">
        <button className="primary" onClick={persist}>
          Salvează
        </button>
        <a href="/" target="_blank">
          Vezi albumul salvat
        </a>
        <small role="status">{msg}</small>
      </div>
      <details>
        <summary>Poveste și dată</summary>
        <label>
          Începutul relației · București
          <input
            type="datetime-local"
            value={b.start}
            onChange={(e) => set({ ...b, start: e.target.value })}
          />
        </label>
        {b.titles.map((v, i) =>
          field("titles", String(i), v, undefined, "Capitolul " + (i + 1)),
        )}
        {Object.entries(b.text).map(([k, v]) => field("text", k, v))}
      </details>
      {(["memories", "cats"] as const).map((g) => (
        <details key={g}>
          <summary>{g === "cats" ? "Pisici" : "Amintiri"}</summary>
          {b[g].map((obj, i) => (
            <fieldset key={i}>
              <legend>{i + 1}</legend>
              {Object.entries(obj).map(([k, v]) => field(g, k, v, i))}
              {g === "memories" && (
                <button
                  onClick={() =>
                    set({
                      ...b,
                      memories: b.memories.filter((_, j) => i !== j),
                    })
                  }
                >
                  Elimină pagina
                </button>
              )}
            </fieldset>
          ))}
          {g === "memories" && (
            <button
              onClick={() =>
                set({
                  ...b,
                  memories: [
                    ...b.memories,
                    {
                      title: "O amintire",
                      description: "",
                      photo: "",
                      date: "",
                      video: "",
                      location: "",
                      message: "",
                    },
                  ],
                })
              }
            >
              Adaugă o amintire
            </button>
          )}
        </details>
      ))}
      <details>
        <summary>365 de motive</summary>
        <label>
          Motiv
          <select value={reason} onChange={(e) => pick(+e.target.value)}>
            {b.reasons.map((v, i) => (
              <option key={i} value={i}>
                {i + 1}. {v.slice(0, 30)}
              </option>
            ))}
          </select>
        </label>
        {field(
          "reasons",
          String(reason),
          b.reasons[reason],
          undefined,
          "Mesaj",
        )}
      </details>
      <details>
        <summary>Scrisori</summary>
        {b.letters.map((v, i) => (
          <details key={i}>
            <summary>{b.letterTitles[i]}</summary>
            {field(
              "letterTitles",
              String(i),
              b.letterTitles[i],
              undefined,
              "Titlu",
            )}
            {field("letters", String(i), v, undefined, "Text")}
          </details>
        ))}
      </details>
      {(["secrets", "suggestions", "media"] as const).map((g, i) => (
        <details key={g}>
          <summary>
            {["Secrete", "Aventuri", "Fotografii, decorațiuni și sunet"][i]}
          </summary>
          {Object.entries(b[g])
            .filter(([k]) => !["cats", "walk", "trail", "couple"].includes(k))
            .map(([k, v]) => field(g, k, v))}
        </details>
      ))}
      <button
        className="line"
        onClick={() => {
          const media = { ...b.media };
          let i = 0;
          while ("frame" + i in media) i++;
          media["frame" + i] = "";
          set({ ...b, media });
          status("Încarcă în Fotografii → frame" + i);
        }}
      >
        Adaugă o fotografie în galerie
      </button>
      {!s.demo && (
        <details>
          <summary>Importă albumul local</summary>
          <p>
            Alegerea arhivei ZIP trimite fotografiile în spațiul privat comun.
            Conținutul poveștii este înlocuit doar după salvare. Aventurile și
            dorințele rămân separate.
          </p>
          <input
            type="file"
            accept=".zip"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void importLocal(f);
            }}
          />
        </details>
      )}
      <details>
        <summary>Cod QR și NFC</summary>
        <label>
          Adresa permanentă HTTPS
          <input value={url} onChange={(e) => address(e.target.value)} />
        </label>
        {/^https:\/\/[a-z0-9.-]+\/?$/i.test(url) &&
        new TextEncoder().encode(url).length <= 120 ? (
          <QRCodeSVG value={url} size={220} marginSize={4} />
        ) : (
          <p>Introdu domeniul HTTPS scurt al albumului.</p>
        )}
      </details>
      <button
        onClick={() => {
          status("Se pregătește arhiva…");
          backup(s, b)
            .then(() => status("Arhivă pregătită."))
            .catch(() => status("Arhivă incompletă. Verifică fișierele."));
        }}
      >
        Descarcă albumul ca arhivă ZIP
      </button>{" "}
      {!s.demo && <Exit />}
    </main>
  );
}
