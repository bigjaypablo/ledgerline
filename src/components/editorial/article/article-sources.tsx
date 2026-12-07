import { formatDate } from "@/lib/editorial/text";
import type { ArticlePage } from "@/lib/editorial/types";

function linkAttrs(url: string) {
  if (url.startsWith("/")) return {};
  return { target: "_blank", rel: "noopener noreferrer" };
}

export function ArticleSources({ sources }: { sources: ArticlePage["sources"] }) {
  return (
    <section id="sources" className="mx-auto mt-10 max-w-3xl">
      <details className="group border-y border-line">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-sans text-xl font-medium [&::-webkit-details-marker]:hidden">
          <span>Sources <span className="text-base font-normal text-muted">({sources.length})</span></span>
          <span aria-hidden className="text-2xl text-muted transition-transform group-open:rotate-45">+</span>
        </summary>
        <div className="pb-4">
          {sources.length === 0 ? (
            <p className="mt-3 border border-accent bg-card px-3 py-2 text-sm">
              This research article has no source list. Do not treat its claims as checked.
            </p>
          ) : (
            <ol className="mt-4 space-y-4">
              {sources.map((source) => (
                <li key={source.id} className="border-t border-line pt-3">
                  <a href={source.url} className="font-sans font-semibold text-accent" {...linkAttrs(source.url)}>
                    {source.title}
                  </a>
                  <p className="text-sm text-muted">
                    {source.publisher} · {source.sourceType} · Accessed {formatDate(source.accessedOn)}
                  </p>
                  <p className="mt-1 text-sm leading-6">{source.claim}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </details>
    </section>
  );
}
