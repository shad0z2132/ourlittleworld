import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
export async function proxy(req: NextRequest) {
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_PUBLISHABLE_KEY;
  let res = NextResponse.next({ request: req });
  if (url && key) {
    const client = createServerClient(url, key, {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (values) => {
          for (const { name, value } of values) req.cookies.set(name, value);
          res = NextResponse.next({ request: req });
          for (const { name, value, options } of values)
            res.cookies.set(name, value, {
              ...options,
              httpOnly: true,
              secure: url.startsWith("https:"),
              sameSite: "lax",
            });
        },
      },
    });
    await client.auth.getUser();
  }
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}
export const config = { matcher: ["/", "/admin", "/media/:path*"] };
