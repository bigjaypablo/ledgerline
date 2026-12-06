import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronLeft, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Pager } from "@/components/editorial/pager";
import { PublicShell } from "@/components/editorial/shell";
import { getHome } from "@/lib/editorial/public";
import { formatDate, safeImageSrc } from "@/lib/editorial/text";
import type { Card, Settings } from "@/lib/editorial/types";

const KEY = "ledgerline:recent-searches";
const TOPICS = ["Airdrop", "Bitcoin", "Stablecoin", "Wallet", "Exchange"];
const pill = "min-h-10 shrink-0 rounded-full bg-card px-4 text-sm";

function save(list: string[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage blocked */
  }
}

function read(): string[] {
  try {
    const v: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.map(String).slice(0, 6) : [];
  } catch {
    return [];
  }
}

function Rows({ cards, ranked = false }: { cards: Card[]; ranked?: boolean }) {
  return (
    <ol className="mt-2 md:grid md:grid-cols-2 md:gap-x-8">
      {cards.map((c, i) => {
        const src = safeImageSrc(c.coverImage);
        return (
          <li key={c.id}>
            <Link to="/article/$slug" params={{ slug: c.slug }} className="flex gap-4 py-3">
              <span className="relative block size-24 shrink-0 overflow-hidden rounded-lg bg-line">
                {src ? <img src={src} alt="" loading="lazy" className="size-full object-cover" /> : null}
                {ranked ? <span className="absolute top-0 left-0 rounded-br-lg bg-accent px-2 py-0.5 text-sm font-bold text-white">{i + 1}</span> : null}
              </span>
              <span className="min-w-0">
                <span className="line-clamp-3 font-serif text-lg leading-snug font-semibold">{c.title}</span>
                <span className="mt-2 block text-xs tracking-wide text-muted uppercase">
                  {c.categoryName} · {formatDate(c.publishedAt)}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

export function SearchView({
  data,
}: {
  data: { q: string; articles: Card[]; total: number; page: number; pages: number; settings: Settings };
}) {
  const navigate = useNavigate();
  const [q, setQ] = useState(data.q);
  const [recent, setRecent] = useState<string[]>([]);
  const [popular, setPopular] = useState<{ title: string; cards: Card[] }>({ title: "", cards: [] });
  const searching = data.q.trim().length >= 2;

  useEffect(() => {
    setQ(data.q);
    const term = data.q.trim();
    const old = read();
    const next = term.length >= 2 ? [term, ...old.filter((x) => x !== term)].slice(0, 6) : old;
    save(next);
    setRecent(next);
  }, [data.q]);

  useEffect(() => {
    let live = true;
    getHome()
      .then((h) => {
        if (!live) return;
        const read7 = h.mostRead ?? [];
        setPopular(read7.length ? { title: "Trending this week", cards: read7 } : { title: "Latest", cards: h.latest.slice(0, 6) });
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  const go = (term: string) => void navigate({ to: "/search", search: { q: term } });

  return (
    <PublicShell>
      <main className="sheet py-4 font-sans">
        <h1 className="sr-only">Search</h1>
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            go(q);
          }}
        >
          <Link to="/" aria-label="Back to homepage" className="grid size-11 shrink-0 place-items-center">
            <ChevronLeft className="size-6" aria-hidden />
          </Link>
          <label className="flex min-h-12 flex-1 items-center gap-3 rounded-full bg-card px-4">
            <Search className="size-4 shrink-0 text-muted" aria-hidden />
            <span className="sr-only">Search articles</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search articles and topics" className="w-full bg-transparent outline-none" />
          </label>
        </form>

        {recent.length > 0 ? (
          <section className="mt-5">
            <div className="flex items-center justify-between text-sm text-muted">
              <h2>Recent searches</h2>
              <button type="button" aria-label="Clear recent searches" className="grid size-10 place-items-center" onClick={() => { save([]); setRecent([]); }}>
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
            <div className="flex gap-2 overflow-x-auto">
              {recent.map((t) => <button key={t} type="button" className={pill} onClick={() => go(t)}>{t}</button>)}
            </div>
          </section>
        ) : null}

        <div className="mt-5 flex gap-6 border-b border-line">
          <span className="border-b-2 border-accent py-3 font-semibold text-accent">Articles</span>
          <Link to="/opportunities" className="py-3 font-semibold text-muted">Projects</Link>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {TOPICS.map((t) => <button key={t} type="button" className={pill} onClick={() => go(t)}>{t}</button>)}
        </div>

        {!searching ? (
          <section className="mt-5">
            <h2 className="text-sm font-bold tracking-widest uppercase">{popular.title}</h2>
            <Rows cards={popular.cards} ranked />
          </section>
        ) : data.articles.length === 0 ? (
          <p className="mt-6 text-muted">No published articles matched “{data.q}”.</p>
        ) : (
          <section className="mt-5">
            <p className="text-sm text-muted">{data.total} {data.total === 1 ? "result" : "results"} for “{data.q}”</p>
            <Rows cards={data.articles} />
            <Pager
              page={data.page}
              pages={data.pages}
              makeHref={(page) => {
                const params = new URLSearchParams({ q: data.q });
                if (page > 1) params.set("page", String(page));
                return `/search?${params.toString()}`;
              }}
            />
          </section>
        )}
      </main>
    </PublicShell>
  );
}
