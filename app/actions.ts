"use server";
import { connect, member } from "@/lib/server";
import type { Adventure, Book } from "@/lib/types";
export async function login(form: FormData) {
  const db = await connect();
  if (!db) return false;
  const { error } = await db.auth.signInWithPassword({
    email: String(form.get("email")),
    password: String(form.get("password")),
  });
  if (error) return false;
  if (!(await member())) {
    await db.auth.signOut({ scope: "local" });
    return false;
  }
  return true;
}
export async function logout() {
  const db = await connect();
  await db?.auth.signOut({ scope: "local" });
}
export async function saveBook(book: Book) {
  const m = await member();
  if (!m?.admin || book.reasons.length !== 365 || book.letters.length !== 15)
    return false;
  return !(await m.db.from("story").upsert({ id: 1, body: book })).error;
}
export async function saveWish(body: string) {
  const m = await member();
  return (
    !!m && !(await m.db.from("wishes").upsert({ owner: m.uid, body })).error
  );
}
export async function contribute(item: Adventure) {
  const m = await member();
  if (!m || m.uid !== item.owner || !item.title.trim()) return false;
  const { id, title, photo, done, memory, date, idea } = item;
  if (photo && !photo.startsWith(m.uid + "/")) return false;
  return !(
    await m.db
      .from("adventures")
      .upsert({ id, owner: m.uid, title, photo, done, memory, date, idea })
  ).error;
}
export async function complete(id: string, done: boolean) {
  const m = await member();
  return !!m && !(await m.db.rpc("set_done", { entry: id, value: done })).error;
}
export async function uploadTicket(ext: string) {
  const m = await member();
  if (
    !m ||
    !/^(jpg|jpeg|png|webp|avif|mp4|mov|webm|mp3|wav|m4a|ogg|aac)$/i.test(ext)
  )
    return null;
  const path = m.uid + "/" + crypto.randomUUID() + "." + ext.toLowerCase();
  const { data } = await m.db.storage
    .from("keepsakes")
    .createSignedUploadUrl(path);
  return data ? { path, url: data.signedUrl } : null;
}
