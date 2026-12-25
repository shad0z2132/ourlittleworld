import { member } from "@/lib/server";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ owner: string; file: string }> },
) {
  const { owner, file } = await params,
    m = await member();
  if (
    !m ||
    !/^[-a-f0-9]{36}$/.test(owner) ||
    !/^[-a-f0-9]{36}\.(jpe?g|png|webp|avif|mp4|mov|webm|mp3|wav|m4a|ogg|aac)$/.test(
      file,
    )
  )
    return new Response(null, { status: 404 });
  const { data } = await m.db.storage
    .from("keepsakes")
    .createSignedUrl(owner + "/" + file, 90);
  if (!data) return new Response(null, { status: 404 });
  const range = req.headers.get("range");
  const r = await fetch(data.signedUrl, {
    cache: "no-store",
    headers: range ? { range } : {},
  });
  const headers = new Headers({
    "Cache-Control": "private, no-store",
    "Content-Security-Policy": "default-src 'none'; sandbox",
  });
  for (const k of [
    "content-type",
    "content-length",
    "content-range",
    "accept-ranges",
  ])
    if (r.headers.has(k)) headers.set(k, r.headers.get(k)!);
  return new Response(r.body, { status: r.status, headers });
}
