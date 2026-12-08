import { EmptyState } from "@/components/dashboard/empty-state";
import { InstallButton } from "@/components/dashboard/install-button";
import { PageSkeleton } from "@/components/dashboard/page-skeleton";
import { OverviewBoard } from "@/components/gatepass/overview";
import { getOverview } from "@/lib/api";
import { Suspense } from "react";

export const metadata = { title: "Overview" };

export default function OverviewRoute() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <OverviewPage />
    </Suspense>
  );
}

async function OverviewPage() {
  const overview = await getOverview();
  if (!overview || overview.repos.length === 0) {
    return (
      <EmptyState
        message="No repositories are installed yet."
        action={<InstallButton />}
      />
    );
  }

  return <OverviewBoard overview={overview} />;
}
