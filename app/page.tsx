import { session } from "@/lib/server";
import BookEntrance from "./book-entrance";
import Story from "./story";
export default async function Page() {
  return <BookEntrance><Story initial={await session()} /></BookEntrance>;
}
