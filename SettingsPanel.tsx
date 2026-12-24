import type { Data, Settings } from "@/lib/types";
export default function SettingsPanel({ data, change }: { data: Data; change: (fn: (d: Data) => Data) => void }) {
  const s = data.settings;
  const set = (p: Partial<Settings>) => change(d => ({ ...d, settings: { ...d.settings, ...p } }));
  const backup = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
    a.download = "friendly-backup.json"; a.click(); URL.revokeObjectURL(a.href);
  };
  const restore = async (f?: File) => {
    if (!f) return;
    try {
      const d = JSON.parse(await f.text()) as Data;
      if (!Array.isArray(d.lists) || !d.settings || !d.tasks.every(t => t.id && t.title && t.list)) throw new Error();
      if (confirm("Replace all current tasks with this backup?")) change(() => d);
    } catch { alert("This is not a Friendly backup file."); }
  };
  return (
    <div className="grid max-w-md gap-3">
      <label><input type="checkbox" checked={s.dark} onChange={e => set({ dark: e.target.checked })} /> Dark theme</label>
      <label><input type="checkbox" checked={s.hour12} onChange={e => set({ hour12: e.target.checked })} /> 12-hour time</label>
      <label>First day of week<select className="field" value={s.weekStart} onChange={e => set({ weekStart: Number(e.target.value) as 0 | 1 })}><option value={1}>Monday</option><option value={0}>Sunday</option></select></label>
      <label>List to show at startup<select className="field" value={s.startList} onChange={e => set({ startList: e.target.value })}>{["All Lists", ...data.lists].map(l => <option key={l}>{l}</option>)}</select></label>
      <label>Daily summary hour (0–23)<input type="number" min={0} max={23} className="field" value={s.summaryHour} onChange={e => set({ summaryHour: Number(e.target.value) })} /></label>
      <button className="btn bg-ink text-white" onClick={() => typeof Notification !== "undefined" && Notification.requestPermission()}>Turn on reminders</button>
      <button className="btn bg-ink text-white" onClick={backup}>Back up tasks</button>
      <label>Restore tasks<input type="file" accept=".json" className="field" onChange={e => restore(e.target.files?.[0])} /></label>
    </div>
  );
}
