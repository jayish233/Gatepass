"use client"

import { announcePending } from "@/components/dashboard/pending"
import { requestSaveRules } from "@/lib/api"
import { rules } from "@/lib/showcase"
import { useMemo, useState } from "react"

const tabs = ["All 24", "iOS 11", "Android 10", "Common 3"] as const

export function RulesBoard() {
  const [enabled, setEnabled] = useState(() => rules.map((rule) => rule[6]))
  const [tab, setTab] = useState<(typeof tabs)[number]>("All 24")
  const [query, setQuery] = useState("")
  const off = enabled.filter((value) => !value).length

  const visible = useMemo(
    () =>
      rules
        .map((rule, index) => ({ rule, index }))
        .filter(({ rule }) => {
          const platform = rule[2]
          const matchesTab =
            tab.startsWith("All") ||
            (tab.startsWith("iOS") && platform === "iOS") ||
            (tab.startsWith("Android") && platform === "Android") ||
            (tab.startsWith("Common") && platform === "Common")
          const haystack = `${rule[0]} ${rule[1]}`.toLowerCase()
          return matchesTab && haystack.includes(query.toLowerCase())
        }),
    [query, tab],
  )

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <div>
          <h1>Rules</h1>
          <p className="gp-lead">
            Choose which checks run on flokpath. Rule set 2026.12, reviewed against store guidelines on
            1 Dec 2026.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            className="gp-btn"
            onClick={() => setEnabled(rules.map((rule) => rule[6]))}
          >
            Reset
          </button>
          <button
            type="button"
            className="gp-btn-solid"
            onClick={() => {
              void requestSaveRules("jayish/flokpath", "blocker").then(announcePending)
            }}
          >
            Save changes
          </button>
        </div>
      </div>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <label className="gp-note">
          Repository
          <select className="gp-btn" defaultValue="flokpath" style={{ marginLeft: 8 }}>
            <option>flokpath</option>
          </select>
        </label>
        <label className="gp-note">
          Fail check on
          <select className="gp-btn" defaultValue="Blockers only" style={{ marginLeft: 8 }}>
            <option>Blockers only</option>
          </select>
        </label>
        <input
          className="gp-btn"
          placeholder="Filter rules"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        {tabs.map((item) => (
          <button
            key={item}
            type="button"
            className={item === tab ? "gp-pill run" : "gp-pill"}
            onClick={() => setTab(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <section className="gp-card" style={{ overflow: "auto" }}>
        <table className="gp-table">
          <thead>
            <tr>
              <th>On</th>
              <th>Rule</th>
              <th>Platform</th>
              <th>Severity</th>
              <th>Auto-fix</th>
              <th>Guideline</th>
            </tr>
          </thead>
          <tbody>
            {visible.map(({ rule, index }) => (
              <tr key={rule[0]}>
                <td>
                  <input
                    type="checkbox"
                    checked={enabled[index]}
                    aria-label={`Enable ${rule[0]}`}
                    onChange={() =>
                      setEnabled((current) => current.map((value, item) => (item === index ? !value : value)))
                    }
                  />
                </td>
                <td>
                  <strong>{rule[1]}</strong>
                  <span className="mono gp-note" style={{ display: "block" }}>
                    {rule[0]}
                  </span>
                </td>
                <td>{rule[2]}</td>
                <td>
                  <span
                    className={`gp-pill ${rule[3] === "Blocker" ? "fail" : rule[3] === "Warning" ? "warn" : "info"}`}
                  >
                    {rule[3]}
                  </span>
                </td>
                <td>{rule[4]}</td>
                <td className="gp-note">{rule[5]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <p className="gp-note">
        {off} rules off · changes apply from the next scan
      </p>
    </>
  )
}
