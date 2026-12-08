"use client"

import { CommandMenu } from "@/components/dashboard/command-menu"
import { announcePending } from "@/components/dashboard/pending"
import { Mark } from "@/components/gatepass/mark"
import { requestRescan } from "@/lib/api"
import { overviewRepos } from "@/lib/showcase"
import {
  BookOpen,
  GitPullRequest,
  LayoutDashboard,
  ScanSearch,
  Settings,
  SlidersHorizontal,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"

const nav = [
  { href: "/overview", label: "Overview", icon: LayoutDashboard },
  { href: "/repos", label: "Repositories", icon: BookOpen },
  { href: "/scans", label: "Scans", icon: ScanSearch },
  { href: "/fix-prs", label: "Fix PRs", icon: GitPullRequest, count: "3" },
  { href: "/rules", label: "Rules", icon: SlidersHorizontal },
  { href: "/settings", label: "Settings", icon: Settings },
]

const crumbs: Record<string, string> = {
  overview: "Overview",
  repos: "Repositories",
  scans: "Scans",
  "fix-prs": "Fix PRs",
  rules: "Rules",
  settings: "Settings",
}

export function GateShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [open, setOpen] = useState(false)
  const parts = pathname.split("/").filter(Boolean)
  const section = crumbs[parts[0]] ?? "Overview"
  const repos = overviewRepos.map((repo) => ({
    id: repo.name,
    installationId: "1",
    fullName: `${repo.owner}/${repo.name}`,
    defaultBranch: "main",
    platforms: ["flutter" as const],
    enabled: true,
    failThreshold: "blocker" as const,
    score: repo.score,
    openBlockers: repo.blockers,
    lastScanAt: null,
    lastScanId: null,
    lastScanStatus: null,
  }))

  return (
    <div className={collapsed ? "gp collapsed" : "gp"}>
      <aside className="gp-side">
        <div className="gp-brand">
          <Mark />
          <span>
            <strong>Gatepass</strong>
            <small>jayish · Personal</small>
          </span>
        </div>
        <nav className="gp-nav">
          <span className="gp-kicker" style={{ padding: "6px 8px" }}>
            Platform
          </span>
          {nav.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
            const Icon = item.icon
            return (
              <Link key={item.href} href={item.href} className={active ? "active" : undefined}>
                <Icon size={16} aria-hidden />
                {item.label}
                {item.count ? <span className="gp-count">{item.count}</span> : null}
              </Link>
            )
          })}
        </nav>
        <div className="gp-plan">
          <strong>Free plan</strong>
          <small className="gp-kicker">1 of 1 private repo used</small>
          <div className="gp-meter" aria-hidden>
            <span style={{ width: "100%" }} />
          </div>
        </div>
        <Link href="/login" className="gp-user">
          <span className="gp-avatar">JS</span>
          <span>
            <strong>Jayish S.</strong>
            <small>@jayish</small>
          </span>
        </Link>
      </aside>
      <div className="gp-main">
        <header className="gp-top">
          <button
            type="button"
            className="gp-icon"
            aria-label="Toggle sidebar"
            onClick={() => setCollapsed((value) => !value)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M9 3v18" />
            </svg>
          </button>
          <div className="gp-crumb">
            <span>Gatepass</span>
            <span>/</span>
            <strong>{section}</strong>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
            <label className="gp-search">
              <span className="sr-only">Search</span>
              <input
                placeholder="Search repos, scans, rules…"
                onFocus={() => setOpen(true)}
                readOnly
              />
              <span className="mono gp-kbd">⌘K</span>
            </label>
            <button
              type="button"
              className="gp-btn"
              onClick={() => {
                void requestRescan("all repositories").then(announcePending)
              }}
            >
              Re-scan all
            </button>
            <Link href="/repos" className="gp-btn-solid">
              Add repository
            </Link>
          </div>
        </header>
        <div className="gp-body">{children}</div>
      </div>
      <CommandMenu open={open} onOpenChange={setOpen} repos={repos} />
    </div>
  )
}
