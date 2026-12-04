import { Link } from "@tanstack/react-router";
import type { AnalysisItem } from "@/lib/editorial/types";

export function AnalysisList({ items }: { items: AnalysisItem[] }) {
  if (items.length < 2) return null;
  return (
    <section className="sheet border-t border-ink py-6" aria-label="Analysis">
      <div className="mb-2 flex items-end justify-between border-b border-line pb-2">
        <h2 className="text-sm font-bold tracking-widest uppercase">Analysis</h2>
      </div>
      <ul>
        {items.map(({ card, author, avatar }) => (
          <li key={card.id} className="border-t border-line first:border-t-0">
            <Link to="/article/$slug" params={{ slug: card.slug }} className="flex items-center gap-3 py-3">
              <span className="min-w-0 flex-1">
                <span className="block text-xs tracking-wide text-muted uppercase">{author}</span>
                <span className="mt-0.5 block font-serif text-lg leading-snug">{card.title}</span>
              </span>
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-card text-sm font-bold">
                {avatar ? <img src={avatar} alt="" className="h-full w-full object-cover" loading="lazy" /> : author.slice(0, 1).toUpperCase()}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
