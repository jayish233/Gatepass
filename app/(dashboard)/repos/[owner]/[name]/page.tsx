import { PageSkeleton } from "@/components/dashboard/page-skeleton";
import { RescanButton } from "@/components/dashboard/rescan-button";
import { overviewRepos, scoreClass, statusLabel } from "@/lib/showcase";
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
  const repo = overviewRepos.find((item) => item.owner === owner && item.name === name);
  if (!repo) notFound();

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <div>
          <h1>{repo.name}</h1>
          <p className="gp-lead">
            {repo.owner} · {repo.stack} · main · {repo.sha} · {repo.when}
          </p>
        </div>
        <RescanButton repoFullName={`${repo.owner}/${repo.name}`} />
      </div>
      <section className="gp-stats">
        <article className="gp-stat">
          <header>Readiness</header>
          <b className={`mono ${scoreClass(repo.score)}`}>{repo.score}</b>
        </article>
        <article className="gp-stat">
          <header>Open findings</header>
          <b className="mono">
            {repo.blockers}
            <span> blockers</span>
          </b>
          <span className="gp-note">{repo.warnings} warnings</span>
        </article>
        <article className="gp-stat">
          <header>Check</header>
          <span className={`gp-pill ${repo.status}`}>{statusLabel[repo.status]}</span>
        </article>
      </section>
      {repo.name === "flokpath" ? (
        <Link href="/scans/scan_flok" className="gp-btn-solid" style={{ width: "fit-content" }}>
          Open latest scan
        </Link>
      ) : null}
    </>
  );
}
