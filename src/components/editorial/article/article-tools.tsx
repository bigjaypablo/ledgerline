import { trackAffiliateClick } from "@/lib/editorial/public";
import type { ArticlePage } from "@/lib/editorial/types";

export function ArticleTools({ tools, articleId }: { tools: ArticlePage["tools"]; articleId: string }) {
  if (tools.length === 0) return null;
  return (
    <section className="mt-10 mx-auto max-w-3xl">
      <h2 className="font-serif text-3xl font-semibold">Related links</h2>
      <ul className="mt-4 space-y-4">
        {tools.map((tool) => (
          <li key={tool.id} className="border border-line bg-card p-4">
            <h3 className="font-serif text-2xl font-semibold">{tool.name}</h3>
            <p className="mt-1 text-sm text-muted">{tool.programName || tool.category}</p>
            {tool.commissionType === "undocumented" ? (
              <p className="mt-2 text-sm">Commission terms are not documented here.</p>
            ) : (
              <p className="mt-2 text-sm">
                Commission type on file: {tool.commissionType}. {tool.commissionNotes}
              </p>
            )}
            <a
              href={tool.affiliateUrl}
              rel="sponsored nofollow noopener"
              target="_blank"
              className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent"
              onClick={() => void trackAffiliateClick({ data: { id: tool.id, articleId } })}
            >
              Affiliate link
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
