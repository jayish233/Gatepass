"use client"

import { CommandMenu } from "@/components/dashboard/command-menu"
import { announce } from "@/components/dashboard/pending"
import { Mark } from "@/components/gatepass/mark"
import { installUrl, requestRescan, requestSignOut } from "@/lib/actions"
import type { Repo } from "@/lib/contract"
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
import { toast } from "sonner"

const nav = [
  { href: "/overview", label: "Overview", icon: LayoutDashboard },
  { href: "/repos", label: "Repositories", icon: BookOpen },
  { href: "/scans", label: "Scans", icon: ScanSearch },
  { href: "/fix-prs", label: "Fix PRs", icon: GitPullRequest },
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

export function GateShell({
  accountLogin,
  repos,
  children,
}: {
  accountLogin: string | null
  repos: Repo[]
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [open, setOpen] = useState(false)
  const parts = pathname.split("/").filter(Boolean)
  const section = crumbs[parts[0]] ?? "Overview"

  return (
    <div className={collapsed ? "gp collapsed" : "gp"}>
      <aside className="gp-side">
        <div className="gp-brand">
          <Mark />
          <span>
            <strong>Gatepass</strong>
            <small>{accountLogin ?? "Not installed"}</small>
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
              </Link>
            )
          })}
        </nav>
        <button
          type="button"
          className="gp-user"
          onClick={() => {
            void requestSignOut().catch((error: Error) => toast.error(error.message))
          }}
        >
          <span className="gp-avatar">{(accountLogin ?? "?").slice(0, 2).toUpperCase()}</span>
          <span>
            <strong>{accountLogin ? `@${accountLogin}` : "Signed in"}</strong>
            <small>Sign out</small>
          </span>
        </button>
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
                void announce(
                  Promise.all(repos.map((repo) => requestRescan(repo.id))).then(() => ({
                    state: "pending" as const,
                    message: `Re-scan queued for ${repos.length} ${repos.length === 1 ? "repository" : "repositories"}.`,
                  })),
                )
              }}
            >
              Re-scan all
            </button>
            <a href={installUrl} className="gp-btn-solid">
              Add repository
            </a>
          </div>
        </header>
        <div className="gp-body">{children}</div>
      </div>
      <CommandMenu open={open} onOpenChange={setOpen} repos={repos} />
    </div>
  )
}
