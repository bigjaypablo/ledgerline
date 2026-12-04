import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { timeAgo } from "@/lib/editorial/text";
import type { Card } from "@/lib/editorial/types";

const TABS = [
  { key: "all", label: "All", href: "/archive" },
  { key: "crypto", label: "Crypto", href: "/crypto" },
  { key: "ai", label: "AI", href: "/ai" },
  { key: "saas", label: "SaaS", href: "/saas" },
  { key: "guides", label: "Guides", href: "/guides" },
] as const;

function inTab(card: Card, key: string): boolean {
  if (key === "all") return true;
  if (key === "guides") return card.categorySlug === "guides" || card.categorySlug === "comparisons";
  return card.categorySlug === key;
}

export function NewsList({ cards, limit = 8 }: { cards: Card[]; limit?: number }) {
  const [tab, setTab] = useState("all");
  if (cards.length === 0) return null;
  const tabs = TABS.filter((t) => t.key === "all" || cards.some((c) => inTab(c, t.key)));
  const active = tabs.find((t) => t.key === tab) ?? tabs[0];
  const items = cards.filter((c) => inTab(c, active.key)).slice(0, limit);
  return (
    <aside className="news-box" aria-label="What's new">
      <div className="flex items-end justify-between border-b border-ink pb-2">
        <h2 className="text-sm font-bold tracking-widest uppercase">What's new</h2>
        <Link to={active.href} className="text-xs font-bold tracking-widest text-accent uppercase">
          View all
        </Link>
      </div>
      <div className="tab-row mt-3" role="tablist" aria-label="Filter stories">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={t.key === active.key}
            className={t.key === active.key ? "tab-pill on" : "tab-pill"}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <ol className="mt-1">
        {items.map((c, i) => (
          <li key={c.id} className="border-t border-line first:border-t-0">
            <Link to="/article/$slug" params={{ slug: c.slug }} className="flex gap-3 py-3">
              <span className="news-num" aria-hidden="true">
                {i + 1}
              </span>
              <span className="min-w-0">
                <span className="block text-base leading-snug">{c.title}</span>
                <span className="mt-1 block text-xs tracking-wide text-muted uppercase">
                  {c.categoryName} · <span suppressHydrationWarning>{timeAgo(c.publishedAt)}</span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </aside>
  );
}
