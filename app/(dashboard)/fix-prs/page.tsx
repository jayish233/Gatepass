import { EmptyState } from "@/components/dashboard/empty-state";
import { FixPrTable } from "@/components/dashboard/fix-pr-table";
import { PageSkeleton } from "@/components/dashboard/page-skeleton";
import { Button } from "@/components/ui/button";
import { getFixPrs } from "@/lib/api";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = { title: "Fix PRs" };

export default function FixPrsRoute() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <FixPrsPage />
    </Suspense>
  );
}

async function FixPrsPage() {
  const pulls = await getFixPrs();
  const merged = pulls.filter((pull) => pull.state === "merged").length;
  const open = pulls.filter((pull) => pull.state === "open").length;

  return (
    <>
      <div>
        <h1>Fix PRs</h1>
        <p className="gp-lead">
          {merged} of {pulls.length} merged. {open} open. Nothing is pushed to the default branch.
        </p>
      </div>
      <FixPrTable
        pulls={pulls}
        empty={
          <EmptyState
            message="No fix PRs yet. Open one from a finding on a scan."
            action={
              <Button asChild variant="outline">
                <Link href="/scans">View scans</Link>
              </Button>
            }
          />
        }
      />
    </>
  );
}
