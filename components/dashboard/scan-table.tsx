"use client"

import { DataTable } from "@/components/dashboard/data-table"
import { CheckStatusBadge } from "@/components/status-badge"
import type { Scan } from "@/lib/contract"
import { formatWhen, shortSha } from "@/lib/format"
import type { LegacyColumnDef } from "@tanstack/react-table/legacy"
import Link from "next/link"

const columns: LegacyColumnDef<Scan>[] = [
  {
    accessorKey: "repoFullName",
    header: "Repository",
    cell: ({ row }) => (
      <Link
        href={`/scans/${row.original.id}`}
        className="font-medium underline-offset-4 hover:underline"
      >
        {row.original.repoFullName}
      </Link>
    ),
  },
  {
    accessorKey: "sha",
    header: "Commit",
    cell: ({ row }) => (
      <span className="font-mono text-[13px]">{shortSha(row.original.sha)}</span>
    ),
  },
  {
    accessorKey: "ref",
    header: "Ref",
    cell: ({ row }) => <span className="font-mono text-[13px]">{row.original.ref}</span>,
  },
  {
    accessorKey: "trigger",
    header: "Trigger",
    cell: ({ row }) => <span className="capitalize">{row.original.trigger.replace("_", " ")}</span>,
  },
  {
    accessorKey: "startedAt",
    header: "Started",
    cell: ({ row }) => (
      <span className="text-muted-foreground">{formatWhen(row.original.startedAt)}</span>
    ),
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => (
      <CheckStatusBadge
        status={row.original.status}
        failing={row.original.status === "done" && row.original.blockerCount > 0}
      />
    ),
  },
]

export function ScanTable({
  scans,
  empty,
}: {
  scans: Scan[]
  empty: React.ReactNode
}) {
  return <DataTable columns={columns} data={scans} empty={empty} />
}
