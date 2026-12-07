import { Link } from "@tanstack/react-router";

export function ArticleNotice({ showAffiliate }: { showAffiliate: boolean }) {
  return (
    <aside className="mt-8 mx-auto max-w-3xl border border-line bg-card p-4 text-sm leading-6">
      <p className="font-semibold">Information only. Not financial advice.</p>
      <p className="mt-2">
        Ledgerline does not provide financial, investment, legal, or tax advice. Cryptocurrency coverage
        describes public documents and risks. It is not a recommendation to buy, sell, or hold any asset.
        Nothing above is a hands-on product test unless the article says a named person performed one.
      </p>
      {showAffiliate ? (
        <p className="mt-2">
          Some links on this page may be affiliate links. If Ledgerline is paid for a visit or a signup, the
          link is marked. Payment is not a test and not an endorsement.{" "}
          <Link to="/disclosure" className="text-accent">
            Affiliate disclosure
          </Link>
          .
        </p>
      ) : null}
    </aside>
  );
}
