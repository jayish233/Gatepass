"use client"

import { DataTable } from "@/components/dashboard/data-table"
import { PlatformBadge } from "@/components/platform-badge"
import { ScoreMeter } from "@/components/score-meter"
import { CheckStatusBadge } from "@/components/status-badge"
import type { Repo, ScanStatus } from "@/lib/contract"
import { formatWhen } from "@/lib/format"
import type { LegacyColumnDef } from "@tanstack/react-table/legacy"
import Link from "next/link"

const columns: LegacyColumnDef<Repo>[] = [
  {
    accessorKey: "fullName",
    header: "Repository",
    cell: ({ row }) => (
      <Link
        href={`/repos/${row.original.fullName}`}
        className="font-medium underline-offset-4 hover:underline"
      >
        {row.original.fullName}
      </Link>
    ),
  },
  {
    id: "platforms",
    header: "Platforms",
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-1">
        {row.original.platforms.map((platform) => (
          <PlatformBadge key={platform} platform={platform} />
        ))}
      </div>
    ),
  },
  {
    accessorKey: "score",
    header: "Score",
    cell: ({ row }) => <ScoreMeter score={row.original.score} />,
  },
  {
    accessorKey: "lastScanAt",
    header: "Last scan",
    cell: ({ row }) => (
      <span className="font-mono text-[13px] text-muted-foreground">
        {row.original.lastScanAt ? formatWhen(row.original.lastScanAt) : "—"}
      </span>
    ),
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.lastScanStatus
      if (!status) return <span className="text-muted-foreground">No scan</span>
      const failing =
        status === "done" &&
        row.original.openBlockers > 0 &&
        row.original.failThreshold === "blocker"
      return <CheckStatusBadge status={status as ScanStatus} failing={failing} />
    },
  },
]

export function RepoTable({
  repos,
  empty,
}: {
  repos: Repo[]
  empty: React.ReactNode
}) {
  return <DataTable columns={columns} data={repos} empty={empty} />
}
