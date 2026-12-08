import { EmptyState } from "@/components/dashboard/empty-state";
import { InstallButton } from "@/components/dashboard/install-button";
import { PageSkeleton } from "@/components/dashboard/page-skeleton";
import { ScanTable } from "@/components/dashboard/scan-table";
import { getScans } from "@/lib/api";
import { Suspense } from "react";

export const metadata = { title: "Scans" };

export default function ScansRoute() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ScansPage />
    </Suspense>
  );
}

async function ScansPage() {
  const scans = await getScans();
  return (
    <>
      <div>
        <h1>Scans</h1>
        <p className="gp-lead">Every scan across your connected repositories, newest first.</p>
      </div>
      <ScanTable
        scans={scans}
        empty={<EmptyState message="No scans have run yet." action={<InstallButton />} />}
      />
    </>
  );
}
