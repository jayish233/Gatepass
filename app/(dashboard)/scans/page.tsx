import { EmptyState } from "@/components/dashboard/empty-state";
import { InstallButton } from "@/components/dashboard/install-button";
import { PageSkeleton } from "@/components/dashboard/page-skeleton";
import { overviewRepos, statusLabel } from "@/lib/showcase";
import { assertReady, readView } from "@/lib/view";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = { title: "Scans" };

export default function ScansRoute({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ScansPage searchParams={searchParams} />
    </Suspense>
  );
}

async function ScansPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  const view = await readView(searchParams);
  assertReady(view);
  if (view === "empty") {
    return <EmptyState message="No scans have run yet." action={<InstallButton />} />;
  }

  return (
    <>
      <div>
        <h1>Scans</h1>
        <p className="gp-lead">Latest check on each connected repository.</p>
      </div>
      <section className="gp-card" style={{ overflow: "auto" }}>
        <table className="gp-table">
          <thead>
            <tr>
              <th>Repository</th>
              <th>Commit</th>
              <th>When</th>
              <th>Check</th>
            </tr>
          </thead>
          <tbody>
            {overviewRepos.map((repo) => (
              <tr key={repo.sha}>
                <td>
                  <Link href={repo.name === "flokpath" ? "/scans/scan_flok" : repo.href}>{repo.name}</Link>
                </td>
                <td className="mono">{repo.sha}</td>
                <td className="gp-note">{repo.when}</td>
                <td>
                  <span className={`gp-pill ${repo.status}`}>{statusLabel[repo.status]}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
