import { cookies } from "next/headers";
export async function POST(req: Request) {
  const key = process.env.LOCAL_PREVIEW_KEY;
  if (
    !key ||
    process.env.SUPABASE_URL ||
    process.env.SITE_URL ||
    !/^127\.0\.0\.1(:\d+)?$/.test(req.headers.get("host") || "") ||
    (await req.formData()).get("key") !== key
  )
    return new Response(null, { status: 403 });
  (await cookies()).set("album", key, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
  return new Response(null, { status: 303, headers: { Location: "/" } });
}
