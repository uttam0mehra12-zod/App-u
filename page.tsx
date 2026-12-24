"use client";
import { useEffect, useRef, useState } from "react";
import Sidebar from "@/components/Sidebar";
import TaskModal from "@/components/TaskModal";
import SettingsPanel from "@/components/SettingsPanel";
import { useStore } from "@/state/useStore";
import { BUCKETS, bucket, iso, parse } from "@/lib/dates";
import type { Task } from "@/lib/types";
export default function Home() {
  const { data, error, change, upsert, act, undo, revert, dismiss } = useStore();
  const [view, setView] = useState("All Lists");
  const [menu, setMenu] = useState(false);
  const [edit, setEdit] = useState<Task | null>(null);
  const [query, setQuery] = useState("");
  const [quick, setQuick] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const started = useRef(false);
  useEffect(() => { if (data && !started.current) { started.current = true; setView(data.settings.startList); } }, [data]);
  if (!data) return <p className="p-6">{error || "Opening Friendly…"}</p>;
  const { settings: s, lists } = data;
  const special = ["All Lists", "Finished", "Settings"].includes(view);
  const blank = (title = ""): Task => ({ id: crypto.randomUUID(), title, list: special ? lists[0] : view, date: title ? iso(new Date()) : undefined, repeat: "none", done: false });
  const shown = data.tasks
    .filter(t => (view === "Finished" ? t.done : !t.done && (view === "All Lists" || t.list === view)) && t.title.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => s.sort === "az" ? a.title.localeCompare(b.title) : `${a.date}${a.time ?? ""}`.localeCompare(`${b.date}${b.time ?? ""}`));
  const chosen = picked.filter(id => shown.some(t => t.id === id));
  const when = (t: Task) => [t.date && parse(t.date).toLocaleDateString("en", { day: "numeric", month: "short" }),
    t.time && new Date(`${t.date}T${t.time}`).toLocaleTimeString("en", { hour: "numeric", minute: "2-digit", hour12: s.hour12 }),
    t.repeat !== "none" && `repeats ${t.repeat}`, t.list].filter(Boolean).join(", ");
  const groups = view === "Finished" ? [["Finished", shown] as const] : BUCKETS.map(b => [b, shown.filter(t => bucket(t, s.weekStart) === b)] as const);
  return (
    <div className="flex h-dvh">
      <Sidebar data={data} view={view} open={menu} pick={v => { setView(v); setMenu(false); setPicked([]); }}
        addList={n => n && !["All Lists", "Finished", "Settings", ...lists].includes(n) && change(d => ({ ...d, lists: [...d.lists, n] }))} />
      {menu && <button aria-label="Close menu" className="fixed inset-0 z-10 bg-black/40 md:hidden" onClick={() => setMenu(false)} />}
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-2 bg-white p-3 dark:bg-slate-800">
          <button className="btn md:hidden" aria-label="Open menu" onClick={() => setMenu(true)}>☰</button>
          <h2 className="flex-1 truncate text-xl font-bold">{view}</h2>
          {view !== "Settings" && <>
            <input type="search" className="field !w-32 sm:!w-56" placeholder="Search" aria-label="Search tasks" value={query} onChange={e => setQuery(e.target.value)} />
            <button className="btn" onClick={() => change(d => ({ ...d, settings: { ...s, sort: s.sort === "az" ? "date" : "az" } }))}>{s.sort === "az" ? "A–Z" : "Date"}</button>
          </>}
        </header>
        {error && <p role="alert" className="bg-red-700 p-2 text-white">{error}</p>}
        <section className="flex-1 overflow-y-auto p-4">
          {view === "Settings" ? <SettingsPanel data={data} change={change} /> : <div className="mx-auto max-w-2xl">
            {!shown.length && <p className="py-12 text-center">{view === "Finished" ? "Finished tasks will show up here." : "Nothing here yet. Add your first task below."}</p>}
            {groups.filter(([, g]) => g.length).map(([name, g]) => <div key={name} className="mb-5">
              <h3 className={`mb-2 font-bold ${name === "Overdue" ? "text-red-600" : ""}`}>{name}</h3>
              <ul className="divide-y divide-ink/10 rounded-xl bg-white dark:bg-slate-800">
                {g.map(t => <li key={t.id} className="flex items-center gap-3 p-3">
                  <input type="checkbox" className="h-5 w-5 accent-sun" aria-label={`${t.done ? "Restore" : "Finish"} ${t.title}`} checked={t.done} onChange={() => act([t.id], t.done ? "restore" : "finish")} />
                  <button className="min-w-0 flex-1 text-left" onClick={() => setEdit(t)}><span className="block break-words">{t.title}</span><small className="opacity-70">{when(t)}</small></button>
                  <button className="btn" aria-pressed={chosen.includes(t.id)} onClick={() => setPicked(p => p.includes(t.id) ? p.filter(x => x !== t.id) : [...p, t.id])}>{chosen.includes(t.id) ? "Selected" : "Select"}</button>
                </li>)}
              </ul>
            </div>)}
          </div>}
        </section>
        {chosen.length > 0 && <div className="flex gap-2 bg-sun p-3 text-ink">
          <span className="btn flex-1">{chosen.length} selected</span>
          <button className="btn" onClick={() => { act(chosen, view === "Finished" ? "restore" : "finish"); setPicked([]); }}>{view === "Finished" ? "Restore" : "Finish"}</button>
          <button className="btn" onClick={() => { act(chosen, "delete"); setPicked([]); }}>Delete</button>
        </div>}
        {undo && <div role="status" className="flex justify-between bg-ink p-2 text-white"><span className="btn">Tasks updated</span><span><button className="btn text-sun" onClick={revert}>Undo</button><button className="btn" onClick={dismiss}>Close</button></span></div>}
        {view !== "Settings" && view !== "Finished" && <form className="flex gap-2 bg-white p-3 dark:bg-slate-800" onSubmit={e => { e.preventDefault(); if (quick.trim()) upsert(blank(quick.trim())); setQuick(""); }}>
          <input className="field" placeholder="Quick task for today" aria-label="Quick task" value={quick} onChange={e => setQuick(e.target.value)} />
          <button type="button" className="btn bg-sun text-ink" onClick={() => setEdit(blank())}>New task</button>
        </form>}
      </main>
      {edit && <TaskModal task={edit} lists={lists} close={() => setEdit(null)} save={ts => { ts.forEach(upsert); setEdit(null); }} />}
    </div>
  );
}
