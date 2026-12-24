"use client";
import { useEffect, useRef, useState } from "react";
import type { Task, Repeat } from "@/lib/types";
import { parse } from "@/lib/dates";
export default function TaskModal({ task, lists, save, close }: { task: Task; lists: string[]; save: (t: Task[]) => void; close: () => void }) {
  const [t, setT] = useState(task);
  const [batch, setBatch] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  const set = (p: Partial<Task>) => setT(x => ({ ...x, ...p }));
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const titles = (batch ? t.title.split("\n") : [t.title]).map(s => s.trim()).filter(Boolean);
    const base = { ...t, time: t.date ? t.time : undefined, repeat: t.date ? t.repeat : "none" as const, anchor: t.date ? parse(t.date).getDate() : undefined };
    if (task.title && t.date === task.date) base.anchor = task.anchor ?? base.anchor;
    save(titles.map((title, i) => ({ ...base, title, id: i ? crypto.randomUUID() : t.id })));
  };
  return (
    <dialog ref={ref} onClose={close} className="w-[92vw] max-w-md rounded-2xl bg-mist p-5 text-ink backdrop:bg-black/50 dark:bg-slate-900 dark:text-slate-100">
      <form onSubmit={submit} className="grid gap-3">
        <h2 className="text-xl font-bold">{task.title ? "Edit task" : "New task"}</h2>
        <textarea autoFocus required rows={batch ? 5 : 2} className="field" aria-label="Task" placeholder={batch ? "One task per line" : "What is to be done?"} value={t.title} onChange={e => set({ title: e.target.value })} />
        {!task.title && <label><input type="checkbox" checked={batch} onChange={e => setBatch(e.target.checked)} /> Batch mode</label>}
        <label>Due date<input type="date" className="field" value={t.date ?? ""} onChange={e => set({ date: e.target.value || undefined })} /></label>
        <label>Time (optional)<input type="time" disabled={!t.date} className="field" value={t.time ?? ""} onChange={e => set({ time: e.target.value || undefined })} /></label>
        <label>Repeat<select disabled={!t.date} className="field" value={t.repeat} onChange={e => set({ repeat: e.target.value as Repeat })}>
          {["none", "daily", "weekdays", "weekly", "monthly", "yearly"].map(r => <option key={r} value={r}>{r}</option>)}</select></label>
        <label>Add to list<select className="field" value={t.list} onChange={e => set({ list: e.target.value })}>{lists.map(l => <option key={l}>{l}</option>)}</select></label>
        <div className="flex justify-end gap-2"><button type="button" className="btn" onClick={close}>Cancel</button><button className="btn bg-sun text-ink">Save task</button></div>
      </form>
    </dialog>
  );
}
