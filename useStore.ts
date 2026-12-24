"use client";
import { useEffect, useRef, useState } from "react";
import { localRepo } from "@/lib/repo";
import { iso, nextDate } from "@/lib/dates";
import type { Data, Task } from "@/lib/types";
export function useStore() {
  const [data, setData] = useState<Data | null>(null);
  const [undo, setUndo] = useState<Task[] | null>(null);
  const [error, setError] = useState("");
  const fired = useRef(new Set<string>());
  useEffect(() => { localRepo.load().then(setData).catch(() => setError("Saved tasks couldn’t be read. They have not been changed.")); }, []);
  useEffect(() => {
    if (!data) return;
    localRepo.save(data).catch(() => setError("Changes couldn’t be saved on this device."));
    document.documentElement.classList.toggle("dark", data.settings.dark);
  }, [data]);
  useEffect(() => {
    const timer = setInterval(() => {
      if (!data || typeof Notification === "undefined" || Notification.permission !== "granted") return;
      const now = new Date(), today = iso(now), hm = now.toTimeString().slice(0, 5);
      const notify = (key: string, body: string) => { if (!fired.current.has(key)) { fired.current.add(key); new Notification("Friendly", { body }); } };
      data.tasks.filter(t => !t.done && t.date === today && t.time === hm).forEach(t => notify(t.id + today + hm, t.title));
      if (now.getHours() === data.settings.summaryHour) notify("sum" + today, `${data.tasks.filter(t => !t.done && t.date === today).length} tasks for today`);
    }, 20000);
    return () => clearInterval(timer);
  }, [data]);
  const change = (fn: (d: Data) => Data) => setData(d => (d ? fn(d) : d));
  const setTasks = (fn: (t: Task[]) => Task[]) => change(d => ({ ...d, tasks: fn(d.tasks) }));
  const upsert = (t: Task) => setTasks(all => all.some(x => x.id === t.id) ? all.map(x => x.id === t.id ? t : x) : [...all, t]);
  const act = (ids: string[], kind: "finish" | "restore" | "delete") => {
    if (!data) return;
    setUndo(data.tasks);
    setTasks(all => kind === "delete" ? all.filter(t => !ids.includes(t.id)) : all.flatMap(t => {
      if (!ids.includes(t.id)) return [t];
      if (kind === "restore") return [{ ...t, done: false }];
      if (t.done || t.repeat === "none" || !t.date) return [{ ...t, done: true }];
      return [{ ...t, done: true, repeat: "none" as const }, { ...t, id: crypto.randomUUID(), date: nextDate(t.date, t.repeat, t.anchor) }];
    }));
  };
  const revert = () => { if (undo) setTasks(() => undo); setUndo(null); };
  return { data, error, change, upsert, act, undo, revert, dismiss: () => setUndo(null) };
}
