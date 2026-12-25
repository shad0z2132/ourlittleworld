import { session } from "@/lib/server";
import Editor from "./editor";
import { Login } from "../common";
export default async function Page() {
  const s = await session(true);
  return s ? (
    <Editor initial={s} />
  ) : (
    <main className="center">
      <Login />
    </main>
  );
}
