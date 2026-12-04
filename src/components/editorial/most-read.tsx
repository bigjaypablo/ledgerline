import { Link } from "@tanstack/react-router";
import { Cover } from "@/components/editorial/cards";
import type { Card } from "@/lib/editorial/types";

export function MostRead({ cards }: { cards: Card[] }) {
  if (cards.length < 3) return null;
  const [first, ...rest] = cards;
  return (
    <section className="sheet border-t border-ink py-6" aria-label="Most read">
      <div className="mb-4 flex items-end justify-between border-b border-line pb-2">
        <h2 className="text-sm font-bold tracking-widest uppercase">Most read</h2>
        <span className="text-xs tracking-wide text-muted uppercase">This week</span>
      </div>
      <div className="grid gap-5 md:grid-cols-2 md:gap-8">
        <article className="topic-lead">
          <Link to="/article/$slug" params={{ slug: first.slug }} className="block" draggable={false}>
            <Cover card={first} />
          </Link>
          <h3 className="mt-3 flex gap-3 font-serif text-2xl leading-tight">
            <span className="news-num mt-1" aria-hidden="true">
              1
            </span>
            <Link to="/article/$slug" params={{ slug: first.slug }}>
              {first.title}
            </Link>
          </h3>
        </article>
        <ol>
          {rest.slice(0, 5).map((c, i) => (
            <li key={c.id} className="border-t border-line first:border-t-0">
              <Link to="/article/$slug" params={{ slug: c.slug }} className="flex gap-3 py-3">
                <span className="news-num" aria-hidden="true">
                  {i + 2}
                </span>
                <span className="block min-w-0 text-base leading-snug">{c.title}</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
