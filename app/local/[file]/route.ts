import { preview } from "@/lib/server";
import { readFile } from "node:fs/promises";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  if (!/^\d+\.jpg$/.test(file) || !(await preview()))
    return new Response(null, { status: 404 });
  try {
    return new Response(
      new Uint8Array(await readFile(process.cwd() + "/.private/" + file)),
      {
        headers: {
          "Content-Type": "image/jpeg",
          "Cache-Control": "private, no-store",
          "Cross-Origin-Resource-Policy": "same-origin",
        },
      },
    );
  } catch {
    return new Response(null, { status: 404 });
  }
}
