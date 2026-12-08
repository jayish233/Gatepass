import { FindingsChart } from "@/components/dashboard/findings-chart"
import { RepoTable } from "@/components/dashboard/repo-table"
import type { OverviewResponse } from "@/lib/contract"
import { scoreClass } from "@/lib/showcase"

export function OverviewBoard({ overview }: { overview: OverviewResponse }) {
  const { stats, series, repos } = overview
  const blockedRepos = repos.filter((repo) => repo.openBlockers > 0).length

  return (
    <>
      <div>
        <h1>Overview</h1>
        <p className="gp-lead">
          Store readiness across your {repos.length} {repos.length === 1 ? "repository" : "repositories"}.
        </p>
      </div>
      <section className="gp-stats">
        <article className="gp-stat">
          <header>Readiness</header>
          <b className={`mono ${scoreClass(stats.readinessScore)}`}>
            {stats.readinessScore}
            <span>/100</span>
          </b>
          <span className="gp-note">Average of the latest scan per repository</span>
        </article>
        <article className="gp-stat">
          <header>Open blockers</header>
          <b className={`mono ${stats.openBlockers > 0 ? "score-low" : "score-pass"}`}>{stats.openBlockers}</b>
          <span className="gp-note">
            Across {blockedRepos} {blockedRepos === 1 ? "repository" : "repositories"}
          </span>
        </article>
        <article className="gp-stat">
          <header>Scans this week</header>
          <b className="mono">{stats.scansThisWeek}</b>
        </article>
        <article className="gp-stat">
          <header>Fix PRs merged</header>
          <b className="mono">{stats.fixPrsMerged}</b>
        </article>
      </section>
      <section className="gp-card" style={{ padding: 20 }}>
        <header className="gp-card-head">
          <div>
            <strong>Findings over time</strong>
            <p className="gp-note">Open findings at the end of each day, last 7 days</p>
          </div>
        </header>
        <FindingsChart series={series} />
      </section>
      <RepoTable repos={repos} empty={<p className="gp-note">No repositories yet.</p>} />
    </>
  )
}
