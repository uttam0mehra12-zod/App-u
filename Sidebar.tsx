import type { Data } from "@/lib/types";
export default function Sidebar({ data, view, pick, open, addList }: { data: Data; view: string; pick: (v: string) => void; open: boolean; addList: (n: string) => void }) {
  return (
    <nav aria-label="Task lists" className={`${open ? "block" : "hidden"} fixed inset-y-0 left-0 z-20 w-64 overflow-y-auto bg-ink p-4 text-white md:static md:block`}>
      <h1 className="mb-4 text-2xl font-bold text-sun">Friendly</h1>
      {["All Lists", ...data.lists, "Finished", "Settings"].map(n => (
        <button key={n} onClick={() => pick(n)} aria-current={view === n} className={`btn flex w-full justify-between text-left ${view === n ? "bg-white/15" : ""}`}>
          <span>{n}</span><span>{data.tasks.filter(t => !t.done && (n === "All Lists" || t.list === n)).length || ""}</span>
        </button>
      ))}
      <form className="mt-4" onSubmit={e => { e.preventDefault(); const input = e.currentTarget.elements.namedItem("list") as HTMLInputElement; addList(input.value.trim()); input.value = ""; }}>
        <input name="list" className="field" placeholder="New list, then Enter" aria-label="New list name" />
      </form>
    </nav>
  );
}
