import type defaults from "./defaults.json";
export type Book = Omit<typeof defaults, "media"> & {
  media: Record<string, string>;
  letters: string[];
  reasons: string[];
};
export type Adventure = {
  id: string;
  owner: string;
  title: string;
  date: string;
  memory: string;
  photo: string;
  done: boolean;
  idea: number | null;
};
export type Session = {
  demo: boolean;
  uid: string;
  admin: boolean;
  book: Book;
  adventures: Adventure[];
  wish: string;
  url: string;
};
export const emptyAdventure = {
  title: "",
  date: "",
  memory: "",
  photo: "",
  done: false,
  idea: null,
};
export const roman = "I II III IV V VI VII VIII IX X XI".split(" ");
export const zone = "Europe/Bucharest";
