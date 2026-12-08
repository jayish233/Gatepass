import { EmptyState } from "@/components/dashboard/empty-state";
import { InstallButton } from "@/components/dashboard/install-button";
import { PageSkeleton } from "@/components/dashboard/page-skeleton";
import { OverviewBoard } from "@/components/gatepass/overview";
import { assertReady, readView } from "@/lib/view";
import { Suspense } from "react";

export const metadata = { title: "Overview" };

export default function OverviewRoute({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <OverviewPage searchParams={searchParams} />
    </Suspense>
  );
}

async function OverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  const view = await readView(searchParams);
  assertReady(view);

  if (view === "empty") {
    return (
      <EmptyState
        message="No repositories are installed yet."
        action={<InstallButton />}
      />
    );
  }

  return <OverviewBoard />;
}
