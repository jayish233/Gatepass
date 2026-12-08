"use client"

import { announcePending } from "@/components/dashboard/pending"
import { Button } from "@/components/ui/button"
import { requestRescan } from "@/lib/api"
import { RefreshCw } from "lucide-react"

export function RescanButton({
  repoFullName,
  label = "Re-scan",
}: {
  repoFullName: string
  label?: string
}) {
  return (
    <Button
      onClick={() => {
        void requestRescan(repoFullName).then(announcePending)
      }}
    >
      <RefreshCw />
      {label}
    </Button>
  )
}
