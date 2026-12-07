import { Link } from "@tanstack/react-router";
import { MoreList } from "@/components/editorial/more-list";
import { slugify } from "@/lib/editorial/text";
import type { ArticlePage } from "@/lib/editorial/types";

export function ArticleEnd({ data }: { data: ArticlePage }) {
  const { article } = data;
  return (
    <>
      {article.tags.length > 0 ? (
        <p className="mx-auto mt-6 flex max-w-3xl flex-wrap gap-2 font-sans text-sm">
          {article.tags.map((t) => (
            <Link key={t} to="/tag/$slug" params={{ slug: slugify(t) }}
              className="rounded-full border border-line px-3 py-1 hover:text-accent">
              {t}
            </Link>
          ))}
        </p>
      ) : null}
      <section className="mt-10 mx-auto max-w-3xl border-t border-line pt-6">
        <h2 className="font-serif text-2xl font-semibold">{data.author.name}</h2>
        <p className="mt-2 text-base leading-7">{data.author.bio}</p>
      </section>
      {data.related.length > 0 ? (
        <section className="mx-auto mt-10 max-w-3xl md:hidden">
          <h2 className="text-sm font-bold tracking-widest uppercase">More from Ledgerline</h2>
          <MoreList cards={data.related} />
        </section>
      ) : null}
      <nav className="mt-8 grid mx-auto max-w-3xl gap-4 border-t border-line pt-4 sm:grid-cols-2" aria-label="More articles">
        {data.previous ? (
          <Link to="/article/$slug" params={{ slug: data.previous.slug }} className="text-sm">
            <span className="block text-xs font-bold tracking-widest uppercase text-muted">Previous</span>
            <span className="font-serif text-xl font-semibold">{data.previous.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {data.next ? (
          <Link to="/article/$slug" params={{ slug: data.next.slug }} className="text-sm sm:text-right">
            <span className="block text-xs font-bold tracking-widest uppercase text-muted">Next</span>
            <span className="font-serif text-xl font-semibold">{data.next.title}</span>
          </Link>
        ) : null}
      </nav>
    </>
  );
}
