"use client"

import { DataTable } from "@/components/dashboard/data-table"
import { CiStatusBadge } from "@/components/status-badge"
import { Badge } from "@/components/ui/badge"
import type { FixPr } from "@/lib/contract"
import { formatWhen } from "@/lib/format"
import type { LegacyColumnDef } from "@tanstack/react-table/legacy"
import Link from "next/link"

const columns: LegacyColumnDef<FixPr>[] = [
  {
    accessorKey: "prNumber",
    header: "Pull request",
    cell: ({ row }) => (
      <div className="flex flex-col gap-0.5">
        <span className="font-medium">
          #{row.original.prNumber} {row.original.title}
        </span>
        <span className="font-mono text-[13px] text-muted-foreground">
          {row.original.branch}
        </span>
      </div>
    ),
  },
  {
    accessorKey: "repoFullName",
    header: "Repository",
    cell: ({ row }) => (
      <Link
        href={`/repos/${row.original.repoFullName}`}
        className="underline-offset-4 hover:underline"
      >
        {row.original.repoFullName}
      </Link>
    ),
  },
  {
    accessorKey: "ruleId",
    header: "Rule",
    cell: ({ row }) => <span className="font-mono text-[13px]">{row.original.ruleId}</span>,
  },
  {
    accessorKey: "state",
    header: "State",
    cell: ({ row }) => <Badge variant="outline">{row.original.state}</Badge>,
  },
  {
    accessorKey: "ciStatus",
    header: "CI",
    cell: ({ row }) => <CiStatusBadge status={row.original.ciStatus} />,
  },
  {
    accessorKey: "createdAt",
    header: "Opened",
    cell: ({ row }) => (
      <span className="text-muted-foreground">{formatWhen(row.original.createdAt)}</span>
    ),
  },
]

export function FixPrTable({
  pulls,
  empty,
}: {
  pulls: FixPr[]
  empty: React.ReactNode
}) {
  return <DataTable columns={columns} data={pulls} empty={empty} />
}
