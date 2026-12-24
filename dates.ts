import type { Repeat, Task } from "./types";
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const parse = (s: string) => new Date(s + "T00:00:00");
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const BUCKETS = ["Overdue", "Today", "Tomorrow", "This week", "Next week", "This month", "Later", "No date"] as const;
export function bucket(t: Task, weekStart: number): (typeof BUCKETS)[number] {
  if (!t.date) return "No date";
  const now = new Date(), today = iso(now);
  const end = addDays(now, 6 - ((now.getDay() - weekStart + 7) % 7));
  if (t.date < today || (t.date === today && t.time && t.time < now.toTimeString().slice(0, 5))) return "Overdue";
  if (t.date === today) return "Today";
  if (t.date === iso(addDays(now, 1))) return "Tomorrow";
  if (t.date <= iso(end)) return "This week";
  if (t.date <= iso(addDays(end, 7))) return "Next week";
  return t.date.slice(0, 7) === today.slice(0, 7) ? "This month" : "Later";
}
export function nextDate(date: string, repeat: Repeat, anchor?: number) {
  let d = parse(date);
  if (repeat === "daily") d = addDays(d, 1);
  if (repeat === "weekly") d = addDays(d, 7);
  if (repeat === "weekdays") do d = addDays(d, 1); while (d.getDay() % 6 === 0);
  if (repeat === "monthly" || repeat === "yearly") {
    const m = d.getMonth() + (repeat === "monthly" ? 1 : 12);
    const last = new Date(d.getFullYear(), m + 1, 0).getDate();
    d = new Date(d.getFullYear(), m, Math.min(anchor ?? d.getDate(), last));
  }
  return iso(d);
}
