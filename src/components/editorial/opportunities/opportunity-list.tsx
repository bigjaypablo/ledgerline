import { Link } from "@tanstack/react-router";
import { Filter, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { ListItem } from "@/lib/editorial/opportunities";
import { projectTasks, type TaskType } from "@/lib/editorial/opportunity-types";
import { formatDate } from "@/lib/editorial/text";
import { activeCount, chainsOf, daysAgo, EMPTY, endKey, matches, sortItems, type Filters, type Sort } from "./filter-state";
import { CAPITAL_LABEL, STATUS_HELP, STATUS_TAG, TASK_LABEL } from "./labels";
import { OpportunityLogo } from "./logo";
import { FilterSheet } from "./opportunity-sheets";

const TABS: TaskType[] = ["airdrop", "testnet", "ambassador", "ico"];
const STATUSES = ["potential", "confirmed", "rewards_available", "distributed"] as const;
const SORTS: Array<[Sort, string]> = [["updated", "Updated"], ["new", "New"], ["deadline", "Deadline"]];

const chip = (on: boolean) =>
  "min-h-10 shrink-0 rounded-full px-4 text-sm " + (on ? "bg-ink font-semibold text-inverse-fg" : "text-muted");
const row = "flex gap-1 overflow-x-auto [scrollbar-width:none]";

function Card({ item }: { item: ListItem }) {
  const tasks = projectTasks(item.campaigns);
  const end = endKey(item);
  return (
    <li>
      <Link to="/opportunities/$slug" params={{ slug: item.slug }} className="block h-full rounded-xl border border-line bg-card p-4">
        <div className="flex items-center justify-between gap-2 border-b border-line pb-2 text-xs font-semibold tracking-wide text-muted uppercase">
          <span className="truncate">{item.category || (tasks[0] ? TASK_LABEL[tasks[0]] : "Project")}</span>
          {item.sponsored ? <span className="text-accent">Sponsored</span> : daysAgo(item.createdOn) <= 7 ? <span className="text-accent">New</span> : null}
        </div>
        <div className="mt-3 flex items-center gap-3">
          <OpportunityLogo name={item.name} url={item.logoUrl} size={48} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg leading-tight font-semibold">{item.name}</p>
            <p className="truncate text-xs text-muted">{item.chain}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-sm font-semibold text-accent">{STATUS_TAG[item.projectStatus]}</p>
            <p className="text-xs text-muted">Checked {formatDate(item.verifiedOn)}</p>
          </div>
        </div>
        {item.summary ? <p className="mt-3 line-clamp-2 text-sm leading-5 text-muted">{item.summary}</p> : null}
        <div className="mt-3 rounded-lg bg-paper p-3">
          <div className="flex justify-between gap-3 text-xs">
            <span>{CAPITAL_LABEL[item.capital]}</span>
            <span>{item.timeMinutes ? `Time: ${item.timeMinutes} min` : "Time not stated"}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {tasks.slice(0, 2).map((t) => (
              <span key={t} className="rounded-full border border-line bg-card px-3 py-1 text-xs">{TASK_LABEL[t]}</span>
            ))}
            {tasks.length > 2 ? <span className="py-1 text-xs font-semibold text-accent">+{tasks.length - 2}</span> : null}
          </div>
        </div>
        {end ? <p className="mt-2 text-xs text-muted">Next deadline {formatDate(end)}</p> : null}
      </Link>
    </li>
  );
}

function Grid({ items }: { items: ListItem[] }) {
  return (
    <ul className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
      {items.map((i) => <Card key={i.id} item={i} />)}
    </ul>
  );
}

export function OpportunityList({ items }: { items: ListItem[] }) {
  const [q, setQ] = useState("");
  const [f, setF] = useState<Filters>(EMPTY);
  const [sort, setSort] = useState<Sort>("updated");
  const [open, setOpen] = useState(false);
  const needle = q.trim().toLowerCase();

  const shown = useMemo(() => {
    const hit = (i: ListItem) =>
      !needle || (i.name + " " + i.chain + " " + i.summary + " " + i.tags.join(" ")).toLowerCase().includes(needle);
    return sortItems(items.filter((i) => matches(i, f) && hit(i)), sort);
  }, [items, f, needle, sort]);

  const opts = useMemo(() => {
    const uniq = (l: string[]) => Array.from(new Set(l.filter(Boolean))).sort();
    return {
      categories: uniq(items.map((i) => i.category)),
      tags: uniq(items.flatMap((i) => i.tags)),
      chains: uniq(items.flatMap(chainsOf)),
    };
  }, [items]);

  const split = f.statuses.length === 0;
  const main = split ? shown.filter((i) => i.projectStatus !== "distributed") : shown;
  const ended = split ? shown.filter((i) => i.projectStatus === "distributed") : [];
  const n = activeCount(f);
  const one = (list: string[], v: string) => list.length === 1 && list[0] === v;

  return (
    <div className="mt-5 font-sans">
      <div className="flex gap-2">
        <label className="flex min-h-12 flex-1 items-center gap-3 rounded-full bg-card px-4">
          <Search className="size-4 shrink-0 text-muted" aria-hidden />
          <span className="sr-only">Search projects</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects, tags or chains" className="w-full bg-transparent text-sm outline-none" />
        </label>
        <button type="button" onClick={() => setOpen(true)} className="relative grid size-12 place-items-center rounded-full bg-card" aria-label="More filters">
          <Filter className="size-5" aria-hidden />
          {n > 0 ? <span className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-accent text-[10px] font-bold text-white">{n}</span> : null}
        </button>
      </div>

      <div className={row + " mt-3 border-b border-line"}>
        {[null, ...TABS].map((t) => {
          const on = t ? one(f.tasks, t) : f.tasks.length === 0;
          return (
            <button key={t ?? "all"} type="button" aria-pressed={on} onClick={() => setF({ ...f, tasks: t ? [t] : [] })}
              className={"min-h-12 shrink-0 border-b-2 px-3 text-base font-semibold " + (on ? "border-accent text-accent" : "border-transparent text-muted")}>
              {t ? (t === "ico" ? "ICO" : t === "ambassador" ? "Ambassador" : TASK_LABEL[t]) : "All"}
            </button>
          );
        })}
      </div>

      <div className={row + " mt-2"}>
        {["", ...opts.chains].map((c) => (
          <button key={c || "all"} type="button" className={chip(c ? one(f.chains, c) : f.chains.length === 0)} onClick={() => setF({ ...f, chains: c ? [c] : [] })}>
            {c || "All chains"}
          </button>
        ))}
      </div>
      <div className={row + " mt-1"}>
        {["", ...STATUSES].map((s) => (
          <button key={s || "all"} type="button" className={chip(s ? one(f.statuses, s) : f.statuses.length === 0)} onClick={() => setF({ ...f, statuses: s ? [s] : [] })}>
            {s ? STATUS_TAG[s as (typeof STATUSES)[number]] : "All statuses"}
          </button>
        ))}
      </div>
      <div className={row + " mt-1"}>
        {SORTS.map(([v, label]) => (
          <button key={v} type="button" className={chip(sort === v)} onClick={() => setSort(v)}>{label}</button>
        ))}
      </div>

      {main.length > 0 ? (
        <Grid items={main} />
      ) : (
        <p className="mt-6 text-muted">{items.length === 0 ? "No projects listed right now." : "No open projects match."}</p>
      )}
      {ended.length > 0 ? (
        <details className="mt-6 border-t border-line pt-3">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold">Ended ({ended.length})</summary>
          <Grid items={ended} />
        </details>
      ) : null}

      <details className="mt-6 border-t border-line text-sm">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold">What do the statuses mean?</summary>
        <dl className="pb-3">
          {Object.entries(STATUS_TAG).map(([k, label]) => (
            <div key={k} className="mt-2">
              <dt className="font-semibold">{label}</dt>
              <dd className="text-muted">{STATUS_HELP[k as keyof typeof STATUS_HELP]}</dd>
            </div>
          ))}
        </dl>
      </details>
      <FilterSheet open={open} onOpenChange={setOpen} f={f} setF={setF} opts={opts} shown={shown.length} />
    </div>
  );
}
