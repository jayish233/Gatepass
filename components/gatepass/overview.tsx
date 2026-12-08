import { findingBars, overviewRepos, scoreClass, statusLabel } from "@/lib/showcase"
import Link from "next/link"

export function OverviewBoard() {
  return (
    <>
      <div>
        <h1>Overview</h1>
        <p className="gp-lead">Store readiness across your 5 repositories. Last scan 4 minutes ago.</p>
      </div>
      <section className="gp-stats">
        <article className="gp-stat">
          <header>Readiness</header>
          <b className="mono score-mid">
            75<span>/100</span>
          </b>
          <span className="gp-up">+6 since last week</span>
        </article>
        <article className="gp-stat">
          <header>Open blockers</header>
          <b className="mono score-low">3</b>
          <span className="gp-note">Across 2 repositories</span>
        </article>
        <article className="gp-stat">
          <header>Scans this week</header>
          <b className="mono">47</b>
          <span className="gp-note">Avg. 38 s</span>
        </article>
        <article className="gp-stat">
          <header>Fix PRs</header>
          <b className="mono">
            9<span> of 12</span>
          </b>
          <span className="gp-note">3 waiting for review</span>
        </article>
      </section>
      <section className="gp-card" style={{ padding: 20 }}>
        <header className="gp-card-head">
          <div>
            <strong>Findings over time</strong>
            <p className="gp-note">Open findings at the end of each day, last 30 days</p>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <span className="gp-pill">7d</span>
            <span className="gp-pill run">30d</span>
            <span className="gp-pill">90d</span>
          </div>
        </header>
        <div className="gp-bars" style={{ marginTop: 16 }}>
          {findingBars.map((bar, index) => (
            <i key={index}>
              <span style={{ height: bar.blockers }} />
              <span style={{ height: bar.warnings }} />
            </i>
          ))}
        </div>
        <div className="gp-legend" style={{ marginTop: 12 }}>
          <span>
            <i style={{ background: "var(--blocker)" }} />
            Blockers
          </span>
          <span>
            <i style={{ background: "var(--warning)" }} />
            Warnings
          </span>
        </div>
      </section>
      <RepoBoard />
    </>
  )
}

export function RepoBoard() {
  return (
    <section className="gp-card" style={{ overflow: "auto" }}>
      <table className="gp-table">
        <thead>
          <tr>
            <th>Repository</th>
            <th>Platforms</th>
            <th>Readiness</th>
            <th>Open findings</th>
            <th>Last scan</th>
            <th>Check</th>
          </tr>
        </thead>
        <tbody>
          {overviewRepos.map((repo) => (
            <tr key={repo.name}>
              <td className="gp-repo">
                <Link href={repo.href}>{repo.name}</Link>
                <small>
                  {repo.owner} · {repo.sha}
                </small>
              </td>
              <td>{repo.stack}</td>
              <td>
                <div className="gp-score">
                  <span className={`mono ${scoreClass(repo.score)}`}>{repo.score}</span>
                  <span className="gp-track" aria-hidden>
                    <span className={scoreClass(repo.score)} style={{ width: `${repo.score}%`, background: "currentColor" }} />
                  </span>
                </div>
              </td>
              <td>
                <div className="gp-findings">
                  <span className="score-low">{repo.blockers} blockers</span>
                  <span className="score-mid">{repo.warnings} warn</span>
                </div>
              </td>
              <td className="gp-note">{repo.when}</td>
              <td>
                <span className={`gp-pill ${repo.status}`}>{statusLabel[repo.status]}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
