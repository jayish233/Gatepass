import { PageSkeleton } from "@/components/dashboard/page-skeleton";
import { RescanButton } from "@/components/dashboard/rescan-button";
import { ScanTable } from "@/components/dashboard/scan-table";
import { getRepo, getScans } from "@/lib/api";
import { formatWhen } from "@/lib/format";
import { scoreClass } from "@/lib/showcase";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ owner: string; name: string }>;
}) {
  const { owner, name } = await params;
  return { title: `${owner}/${name}` };
}

export default function RepoRoute({
  params,
}: {
  params: Promise<{ owner: string; name: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <RepoPage params={params} />
    </Suspense>
  );
}

async function RepoPage({
  params,
}: {
  params: Promise<{ owner: string; name: string }>;
}) {
  const { owner, name } = await params;
  const repo = await getRepo(owner, name);
  if (!repo) notFound();
  const scans = await getScans(repo.id);

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <div>
          <h1>{repo.fullName}</h1>
          <p className="gp-lead">
            {repo.platforms.join(", ") || "No platform detected"} · {repo.defaultBranch} ·{" "}
            {repo.lastScanAt ? `scanned ${formatWhen(repo.lastScanAt)}` : "not scanned yet"}
          </p>
        </div>
        <RescanButton repoId={repo.id} />
      </div>
      <section className="gp-stats">
        <article className="gp-stat">
          <header>Readiness</header>
          <b className={`mono ${scoreClass(repo.score)}`}>{repo.score}</b>
        </article>
        <article className="gp-stat">
          <header>Open blockers</header>
          <b className="mono">{repo.openBlockers}</b>
          <span className="gp-note">Fails the check at {repo.failThreshold}</span>
        </article>
        <article className="gp-stat">
          <header>Latest scan</header>
          {repo.lastScanId ? (
            <Link href={`/scans/${repo.lastScanId}`} className="gp-btn-solid" style={{ width: "fit-content" }}>
              Open latest scan
            </Link>
          ) : (
            <span className="gp-note">Push a commit or re-scan to start one.</span>
          )}
        </article>
      </section>
      <ScanTable scans={scans} empty={<p className="gp-note">No scans for this repository yet.</p>} />
    </>
  );
}
