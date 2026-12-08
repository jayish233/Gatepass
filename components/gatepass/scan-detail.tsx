"use client"

import { announcePending } from "@/components/dashboard/pending"
import { requestDismiss, requestFixPr, requestRescan } from "@/lib/api"

const findings = [
  {
    id: "IOS-PURPOSE-001",
    title: "Protected API used without a purpose string",
    severity: "fail" as const,
    label: "Blocker",
    file: "ios/Runner/Info.plist",
    lines: "13–15",
    body: "NSLocationAlwaysAndWhenInUseUsageDescription is missing. Background location for live ride tracking needs a purpose string before review.",
    diff: `+ <key>NSLocationAlwaysAndWhenInUseUsageDescription</key>
+ <string>Flokpath uses your location to track a live ride.</string>`,
  },
  {
    id: "AND-SENSITIVE-PERM",
    title: "Sensitive permission needs a Play declaration",
    severity: "fail" as const,
    label: "Blocker",
    file: "android/app/src/main/AndroidManifest.xml",
    lines: "22",
    body: "ACCESS_BACKGROUND_LOCATION is declared. Play Console needs a permission declaration before this build can ship.",
    diff: `  <uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION" />
+ <!-- Declare this permission in Play Console before release. -->`,
  },
]

const rest = [
  ["IOS-PRIVACY-MANIFEST", "Required-reason API without privacy manifest", "warn", "Warning"],
  ["AND-TARGET-SDK", "targetSdk below Play target API requirement", "warn", "Warning"],
  ["AND-FGS-TYPE", "Foreground service missing a type", "warn", "Warning"],
  ["IOS-LOGIN-SERVICES", "Social login without an equivalent private option", "info", "Info"],
] as const

export function FlokScan() {
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <div>
          <p className="gp-crumb">
            flokpath <span>/</span> Scans <span>/</span> <strong>a3f9c21</strong>
          </p>
          <h1 style={{ marginTop: 8 }}>flokpath</h1>
          <p className="gp-lead">
            <span className="gp-pill fail">Check failing</span> Flutter · main · a3f9c21 · feat: background
            location for live ride tracking · 4 min ago · 34 s
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <a className="gp-btn" href="https://github.com/jayish/flokpath/commit/a3f9c21" target="_blank" rel="noreferrer">
            View on GitHub
          </a>
          <button
            type="button"
            className="gp-btn-solid"
            onClick={() => {
              void requestRescan("jayish/flokpath").then(announcePending)
            }}
          >
            Re-scan
          </button>
        </div>
      </div>

      <div className="gp-card" style={{ padding: 16, borderColor: "rgba(248,113,113,.4)" }}>
        <strong>2 blockers fail this check</strong>
        <p className="gp-lead">
          Background location is a protected capability. The purpose string and the Play declaration
          both have to be present before this commit can pass.
        </p>
      </div>

      <div className="gp-split">
        <section>
          <div style={{ display: "flex", gap: 8 }}>
            <span className="gp-pill run">Findings 6</span>
            <span className="gp-pill">Files</span>
            <span className="gp-pill">Log</span>
          </div>
          {findings.map((finding) => (
            <article key={finding.id} className="gp-finding">
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <div>
                  <span className={`gp-pill ${finding.severity}`}>{finding.label}</span>
                  <h2 style={{ margin: "8px 0 0", fontSize: 16 }}>{finding.title}</h2>
                  <p className="mono gp-note">
                    {finding.id} · {finding.file}:{finding.lines}
                  </p>
                </div>
              </div>
              <p style={{ margin: 0 }}>{finding.body}</p>
              <pre className="gp-code mono">
                {finding.diff.split("\n").map((line) => (
                  <div key={line} className={line.startsWith("+") ? "add" : undefined}>
                    {line}
                  </div>
                ))}
              </pre>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="gp-btn-solid"
                  onClick={() => {
                    void requestFixPr(finding.id).then(announcePending)
                  }}
                >
                  Open fix PR
                </button>
                <button
                  type="button"
                  className="gp-btn"
                  onClick={() => {
                    void requestDismiss(finding.id).then(announcePending)
                  }}
                >
                  Not an issue
                </button>
                <button type="button" className="gp-btn">
                  Copy checklist
                </button>
                <button type="button" className="gp-btn">
                  Mark as declared
                </button>
              </div>
            </article>
          ))}
          {rest.map(([id, title, tone, label]) => (
            <article key={id} className="gp-finding">
              <span className={`gp-pill ${tone}`}>{label}</span>
              <strong>{title}</strong>
              <span className="mono gp-note">{id}</span>
            </article>
          ))}
        </section>
        <aside className="gp-rail">
          <section>
            <span className="gp-note">Readiness</span>
            <b className="mono score-low" style={{ fontSize: 36 }}>
              61<span className="gp-note">/100</span>
            </b>
            <span className="gp-note">−22 from the previous scan</span>
            <div className="gp-findings">
              <span className="score-low">2 blockers</span>
              <span className="score-mid">3 warnings</span>
              <span>1 info</span>
            </div>
          </section>
          <section>
            <strong>Fix PRs</strong>
            <p style={{ margin: 0 }}>
              #42 <span className="gp-pill run">CI running</span>
            </p>
            <p style={{ margin: 0 }}>
              #39 <span className="gp-pill pass">Verified</span>
            </p>
          </section>
          <section>
            <strong>Scan info</strong>
            <p className="gp-note" style={{ margin: 0 }}>
              24 rules · 212 files · rule set 2026.12
            </p>
          </section>
        </aside>
      </div>
    </>
  )
}
