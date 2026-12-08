"use client"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { repoName, shortSha } from "@/lib/format"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Fragment } from "react"

const labels: Record<string, string> = {
  overview: "Overview",
  repos: "Repositories",
  scans: "Scans",
  "fix-prs": "Fix PRs",
  rules: "Rules",
  settings: "Settings",
}

export function DashboardBreadcrumbs({ scanLabels }: { scanLabels: Record<string, string> }) {
  const pathname = usePathname()
  const parts = pathname.split("/").filter(Boolean)
  const crumbs = parts.map((part, index) => {
    const href = `/${parts.slice(0, index + 1).join("/")}`
    let label = labels[part] ?? part
    if (parts[0] === "scans" && index === 1) {
      label = scanLabels[part] ? shortSha(scanLabels[part]) : "Scan"
    }
    if (parts[0] === "repos" && index === 2) {
      label = repoName(`${parts[1]}/${part}`)
    }
    if (parts[0] === "repos" && index === 1) return null
    return { href, label }
  }).filter((crumb): crumb is { href: string; label: string } => crumb !== null)

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1
          return (
            <Fragment key={crumb.href}>
              <BreadcrumbItem>
                {last ? (
                  <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link href={crumb.href}>{crumb.label}</Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {last ? null : <BreadcrumbSeparator />}
            </Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
