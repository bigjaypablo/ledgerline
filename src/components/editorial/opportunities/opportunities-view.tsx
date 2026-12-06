import { DEMO_PROJECTS } from "./demo-projects";
import { Link } from "@tanstack/react-router";
import { PublicShell } from "@/components/editorial/shell";
import type { ListItem } from "@/lib/editorial/opportunities";
import { OpportunityList } from "./opportunity-list";
import { OpportunityNotice } from "./opportunity-notice";

export type OpportunitiesData = {
  items: ListItem[];
  kind: string;
  rewardStatus: string;
  capital: string;
};

export function OpportunitiesView({ data }: { data: OpportunitiesData }) {
  return (
    <PublicShell>
      <main className="sheet py-6">
        <h1 className="font-serif text-3xl font-semibold sm:text-4xl">Crypto projects</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Find projects and the opportunities they offer. Listings not re-verified within 14 days are removed.
          Nothing here is a recommendation.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <Link to="/advertise" className="inline-flex min-h-11 items-center bg-ink px-4 text-sm font-semibold text-inverse-fg">
            Get listed
          </Link>
          <Link to="/standards" className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
            How we verify
          </Link>
        </div>
        <OpportunityList items={import.meta.env.DEV ? [...data.items, ...DEMO_PROJECTS] : data.items} />
        <OpportunityNotice />
      </main>
    </PublicShell>
  );
}
