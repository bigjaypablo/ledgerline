import { Link } from "@tanstack/react-router";
import { Cover } from "@/components/editorial/cards";
import { PreferredSource, ShareButton } from "@/components/editorial/share-links";
import { Standfirst } from "@/components/editorial/standfirst";
import { formatDate } from "@/lib/editorial/text";
import type { ArticlePage } from "@/lib/editorial/types";
import { SaveButton } from "./save-button";

function sectionHref(slug: string): "/crypto" | "/ai" | "/saas" | "/guides" | "/comparisons" | "/research" {
  if (slug === "crypto" || slug === "ai" || slug === "saas" || slug === "guides" || slug === "comparisons" || slug === "research") {
    return `/${slug}`;
  }
  return "/research";
}

export function ArticleHeader({ data, canonical }: { data: ArticlePage; canonical: string }) {
  const { article } = data;
  return (
    <>
      <p className="text-sm text-muted">
        <Link to="/" className="hover:text-accent">
          Home
        </Link>
        <span aria-hidden> / </span>
        <Link to={sectionHref(article.categorySlug)} className="hover:text-accent">
          {article.categoryName}
        </Link>
      </p>
      <p className="mt-4 text-xs font-bold tracking-widest text-accent uppercase">{article.label}</p>
      <h1 className="mt-2 font-sans text-[1.75rem] font-normal leading-[1.2] tracking-[-0.01em] sm:text-4xl">{article.title}</h1>
      <Standfirst className="mt-4 font-sans text-lg leading-7 text-ink" text={article.summary} />
      <p className="mt-4 text-sm text-muted">
        <span className="mr-2 inline-flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-line bg-card align-middle text-xs font-bold text-ink">
          {data.author.avatarUrl ? (
            <img src={data.author.avatarUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            data.author.name.slice(0, 1).toUpperCase()
          )}
        </span>
        <span className="font-semibold text-ink">{data.author.name}</span>
        {data.author.xUrl ? (
          <>
            <span aria-hidden> · </span>
            <a href={data.author.xUrl} rel="noopener noreferrer" className="hover:text-accent">
              Follow 𝕏
            </a>
          </>
        ) : null}
      </p>
      <p className="mt-1 text-xs tracking-wide text-muted uppercase">
        {formatDate(article.publishedAt)}
        {article.updatedAt && formatDate(article.updatedAt) !== formatDate(article.publishedAt) ? ` · Updated ${formatDate(article.updatedAt)}` : ""}
        <span aria-hidden> · </span>
        {article.readingMinutes} min read
      </p>
      {article.lastChecked ? (
        <p className="mt-2 text-sm font-semibold">Last checked {formatDate(article.lastChecked)}</p>
      ) : (
        <p className="mt-2 border border-accent bg-card px-3 py-2 text-sm">
          This research article is missing a last-checked date. Treat it as unverified until an editor confirms it.
        </p>
      )}
      <div className="act-row mt-4">
        <div className="act-left">
          <ShareButton title={article.title} url={canonical.startsWith("http") ? canonical : ""} />
          <SaveButton articleId={article.id} />
        </div>
        <PreferredSource />
      </div>
      <figure className="mx-auto mt-6 max-w-3xl">
        <Cover card={article} eager />
        {article.coverCaption ? (
          <figcaption className="mt-2 px-4 text-sm text-muted sm:px-0">
            {article.coverCaption.split(/\s*Photo:\s*/i)[0]}
            {/Photo:/i.test(article.coverCaption) ? (
              <span className="block text-xs">Photo: {article.coverCaption.split(/Photo:\s*/i)[1]}</span>
            ) : null}
          </figcaption>
        ) : null}
      </figure>
    </>
  );
}
