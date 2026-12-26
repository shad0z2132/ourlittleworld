import { cookies, headers } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import defaults from "./defaults.json";
import letters from "./letters.json";
import reasons from "./reasons.json";
import type { Session } from "./types";
export async function connect() {
  const jar = await cookies();
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createServerClient(url, key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (values) => {
        try {
          values.forEach(({ name, value, options }) =>
            jar.set(name, value, {
              ...options,
              httpOnly: true,
              secure: url.startsWith("https:"),
              sameSite: "lax",
            }),
          );
        } catch {
          /* read-only server component */
        }
      },
    },
  });
}
export async function member() {
  const db = await connect();
  if (!db) return null;
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return null;
  const { data } = await db
    .from("members")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  return data ? { db, uid: user.id, admin: data.role === "gabriel" } : null;
}
export async function preview() {
  const h = await headers(),
    key = process.env.LOCAL_PREVIEW_KEY;
  return (
    !!key &&
    !process.env.SUPABASE_URL &&
    !process.env.SUPABASE_PUBLISHABLE_KEY &&
    !process.env.SITE_URL &&
    /^127\.0\.0\.1(:\d+)?$/.test(h.get("host") || "") &&
    (await cookies()).get("album")?.value === key
  );
}
function populateAlbum(book: Session["book"], folder: "photos" | "local") {
  const photo = (id: number) => folder + "/" + id + ".jpg";
  [27, 28, 29, 30, 31, 32, 33, 23, 26, 4, 3, 20, 24, 22, 25, 34].forEach(
    (n, i) => (book.media["frame" + i] = photo(n)),
  );
  [1, 2, 5, 13, 17, 6, 8, 10, 11, 12, 16, 19, 21, 35].forEach(
    (n, i) => (book.media["frame" + (16 + i)] = photo(n)),
  );
  [7, 9, 14, 15, 18].forEach((n, i) => (book.media["paw" + i] = photo(n)));
  // Photos 36 and 47 are identical uploads.
  for (const id of [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 48, 49, 50]) {
    book.media["snapshot" + id] = photo(id);
  }
  Object.assign(book.media, {
    promiseRing: photo(41),
    snapshot51: "photos/51.jpg",
    left: photo(42),
    right: photo(30),
    boy: photo(1),
    girl: photo(2),
    room: photo(18),
    secretPhoto: photo(31),
    couple: photo(26),
    finale: photo(45),
    poster: photo(33),
    writing: photo(20),
    desk: photo(26),
  });
  [
    ["Noi doi", 24],
    ["Sub cupolă", 22],
    ["Ochelarii de soare", 29],
    ["Cu ochii închiși", 32],
    ["Un sărut", 34],
    ["Luminițe", 3],
  ].forEach(([title, n], i) =>
    Object.assign(book.memories[i], {
      title,
      photo: photo(Number(n)),
      description: "",
    }),
  );
  [
    ["Kindred", "Un pui de somn chiar lângă microfon.", 5],
    ["Dino", "Un loc perfect, chiar pe cutia de carton.", 13],
    [
      "Tomi",
      "Două priviri curioase la geam. Eu sunt în dreapta.",
      17,
    ],
  ].forEach(([name, personality, n], i) =>
    Object.assign(book.cats[i], {
      name,
      personality,
      photo: photo(Number(n)),
    }),
  );
}
export async function session(adminOnly = false): Promise<Session | null> {
  const h = await headers(),
    url = process.env.SITE_URL || "";
  const host = h.get("host") || "";
  const demo =
    !process.env.SUPABASE_URL &&
    !process.env.SUPABASE_PUBLISHABLE_KEY &&
    !url &&
    /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) &&
    (!h.has("x-forwarded-host") || h.get("x-forwarded-host") === host);
  const book: Session["book"] = structuredClone({
    ...defaults,
    letters,
    reasons,
  });
  if (await preview()) {
    populateAlbum(book, "local");
    return {
      demo: true,
      admin: true,
      uid: "album",
      book,
      adventures: [],
      wish: "",
      url,
    };
  }
  const m = demo ? null : await member();
  if (!m) {
    if (adminOnly && !demo) return null;
    populateAlbum(book, "photos");
    return {
      demo: true,
      admin: adminOnly && demo,
      uid: adminOnly ? "demo" : "public",
      book,
      adventures: [],
      wish: "",
      url,
    };
  }
  if (adminOnly && !m.admin) return null;
  const [story, items, wish] = await Promise.all([
    m.db.from("story").select("body").eq("id", 1).maybeSingle(),
    m.db.from("adventures").select("*").order("created_at"),
    m.db.from("wishes").select("body").eq("owner", m.uid).maybeSingle(),
  ]);
  if (story.error || items.error || wish.error)
    throw Error("Nu am putut deschide povestea.");
  return {
    demo: false,
    uid: m.uid,
    admin: m.admin,
    book: story.data?.body || book,
    adventures: items.data || [],
    wish: wish.data?.body || "",
    url,
  };
}
