import { CommentThread } from "@/components/editorial/comment-thread";
import { ActionBar } from "@/components/editorial/end-blocks";
import { NewsletterBand } from "@/components/editorial/newsletter-band";
import { ReadingProgress } from "@/components/editorial/reading-progress";
import { TocSidebar } from "@/components/editorial/toc-sidebar";
import { MoreList } from "@/components/editorial/more-list";
import { MarkdownBody, TableOfContents } from "@/components/editorial/markdown-body";
import { PublicShell } from "@/components/editorial/shell";
import { absoluteUrl } from "@/lib/editorial/text";
import type { ArticlePage } from "@/lib/editorial/types";
import { ArticleEnd } from "./article/article-end";
import { ArticleHeader } from "./article/article-header";
import { ArticleNotice } from "./article/article-notice";
import { ArticleSources } from "./article/article-sources";
import { ArticleTools } from "./article/article-tools";
import { ReactionButtons } from "./article/reaction-buttons";

export function ArticleView({ data }: { data: ArticlePage }) {
  const { article, settings } = data;
  const canonical = absoluteUrl(settings.publicUrl, `/article/${article.slug}`);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.summary,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    author: { "@type": "Person", name: data.author.name },
    ...(article.coverImage.startsWith("https://") ? { image: [article.coverImage] } : {}),
    ...(canonical.startsWith("http") ? { mainEntityOfPage: canonical } : {}),
    publisher: { "@type": "Organization", name: "Ledgerline" },
    articleSection: article.categoryName,
  };

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ReadingProgress />
      <article className="sheet py-6">
        <div className="mx-auto max-w-6xl md:grid md:grid-cols-[minmax(0,1fr)_15rem] md:gap-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-10">
          <div className="min-w-0">
            <ArticleHeader data={data} canonical={canonical} />
            <div className="md:hidden">
              <TableOfContents markdown={article.body} />
            </div>
            <MarkdownBody markdown={article.body} />
            <ReactionButtons articleId={article.id} />
            <ArticleNotice showAffiliate={Boolean(article.affiliateDisclosure) || data.tools.length > 0} />
            <ArticleSources sources={data.sources} />
            <ArticleTools tools={data.tools} articleId={article.id} />
            <ArticleEnd data={data} />
            {settings.commentsEnabled ? <CommentThread slug={article.slug} comments={data.comments} /> : null}
          </div>
          <aside className="hidden min-w-0 break-words md:sticky md:top-28 md:block md:max-h-[calc(100vh-8rem)] md:self-start md:overflow-y-auto" aria-label="Sidebar">
            <TocSidebar body={article.body} />
            {data.related.length > 0 ? (
              <div className="mt-8 border-t border-ink pt-3">
                <h2 className="text-xs font-bold tracking-widest uppercase">More from Ledgerline</h2>
                <MoreList cards={data.related} />
              </div>
            ) : null}
          </aside>
        </div>
      </article>
      <ActionBar articleId={article.id} title={article.title} commentCount={data.comments.length} />
      <NewsletterBand xUrl={data.settings.xUrl} />
    </PublicShell>
  );
}
