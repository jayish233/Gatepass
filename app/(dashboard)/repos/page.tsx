import { EmptyState } from "@/components/dashboard/empty-state";
import { InstallButton } from "@/components/dashboard/install-button";
import { PageSkeleton } from "@/components/dashboard/page-skeleton";
import { RepoBoard } from "@/components/gatepass/overview";
import { assertReady, readView } from "@/lib/view";
import { Suspense } from "react";

export const metadata = { title: "Repositories" };

export default function ReposRoute({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ReposPage searchParams={searchParams} />
    </Suspense>
  );
}

async function ReposPage({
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

  return (
    <>
      <div>
        <h1>Repositories</h1>
        <p className="gp-lead">Five connected repositories. Private repos count against the free plan.</p>
      </div>
      <RepoBoard />
    </>
  );
}
