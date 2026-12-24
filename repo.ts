import type { Data } from "./types";
import { addDays, iso } from "./dates";
/** Backend jodne ke liye isi interface ko API se implement karein. */
export interface Repo { load(): Promise<Data>; save(d: Data): Promise<void> }
export function seed(): Data {
  const day = (n: number) => iso(addDays(new Date(), n));
  const row = (title: string, list: string, n?: number, time?: string) =>
    ({ id: crypto.randomUUID(), title, list, date: n === undefined ? undefined : day(n), time, repeat: "none" as const, done: false });
  return {
    lists: ["Personal", "Work", "Shopping", "Wishlist"],
    settings: { dark: false, weekStart: 1, hour12: true, startList: "All Lists", sort: "date", summaryHour: 8 },
    tasks: [row("Pay the electricity bill", "Personal", -1), row("Call a friend", "Personal", 0, "18:00"),
      row("Send the project report", "Work", 1, "10:00"), row("Buy milk and fruit", "Shopping", 3),
      row("Plan the team meeting", "Work", 9), row("New headphones", "Wishlist")],
  };
}
export const localRepo: Repo = {
  async load() { const raw = localStorage.getItem("friendly"); return raw ? JSON.parse(raw) : seed(); },
  async save(d) { localStorage.setItem("friendly", JSON.stringify(d)); },
};
