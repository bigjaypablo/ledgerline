import { Link } from "@tanstack/react-router";
import { Cover } from "@/components/editorial/cards";
import { formatDate } from "@/lib/editorial/text";
import type { HomeData } from "@/lib/editorial/types";

const TOPICS = [
  { key: "crypto", title: "Crypto", href: "/crypto" },
  { key: "ai", title: "AI", href: "/ai" },
  { key: "saas", title: "SaaS", href: "/saas" },
  { key: "guides", title: "Guides", href: "/guides" },
] as const;

export function TopicSections({ data, skip }: { data: HomeData; skip: string[] }) {
  const taken = new Set(skip);
  const sections = [];
  for (const t of TOPICS) {
    const cards = data[t.key].filter((c) => !taken.has(c.id));
    if (cards.length < 2) continue;
    const [first, ...rest] = cards;
    const side = rest.slice(0, 3);
    taken.add(first.id);
    side.forEach((c) => taken.add(c.id));
    sections.push(
      <section key={t.key} className="sheet border-t border-ink py-6">
        <div className="mb-4 flex items-end justify-between border-b border-line pb-2">
          <h2 className="text-sm font-bold tracking-widest uppercase">{t.title}</h2>
          <Link to={t.href} className="text-xs font-bold tracking-widest text-accent uppercase">
            View all
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2 md:gap-8">
          <article className="topic-lead">
            <Link to="/article/$slug" params={{ slug: first.slug }} className="block" draggable={false}>
              <Cover card={first} />
            </Link>
            <h3 className="mt-3 font-serif text-2xl leading-tight">
              <Link to="/article/$slug" params={{ slug: first.slug }}>
                {first.title}
              </Link>
            </h3>
            <p className="mt-1 text-xs tracking-wide text-muted uppercase">
              {first.categoryName} · {formatDate(first.publishedAt)}
            </p>
          </article>
          <ul>
            {side.map((c) => (
              <li key={c.id} className="border-t border-line py-3 first:border-t-0 first:pt-0">
                <Link to="/article/$slug" params={{ slug: c.slug }} className="block text-base leading-snug">
                  {c.title}
                </Link>
                <p className="mt-1 text-xs tracking-wide text-muted uppercase">
                  {c.categoryName} · {formatDate(c.publishedAt)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>,
    );
  }
  return <>{sections}</>;
}
