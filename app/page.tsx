import { session } from "@/lib/server";
import Story from "./story";
export default async function Page() {
  return <Story initial={await session()} />;
}
