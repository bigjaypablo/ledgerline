import { createFileRoute } from "@tanstack/react-router";
import { CategoryView } from "@/components/editorial/category-view";
import { ListSkeleton } from "@/components/editorial/skeletons";
import { getSectionPage } from "@/lib/editorial/public";

export const Route = createFileRoute("/insights")({
  validateSearch: (search: Record<string, unknown>): { page?: number } => {
    const page = Number(search.page);
    if (!Number.isFinite(page) || page <= 1) return {};
    return { page: Math.floor(page) };
  },
  loaderDeps: ({ search }) => ({ page: search.page ?? 1 }),
  loader: ({ deps }) => getSectionPage({ data: { section: "insights", page: deps.page } }),
  head: () => ({ meta: [{ title: "Insights — Ledgerline" }] }),
  pendingComponent: ListSkeleton,
  pendingMs: 200,
  component: InsightsPage,
});

function InsightsPage() {
  return <CategoryView data={Route.useLoaderData()} />;
}
