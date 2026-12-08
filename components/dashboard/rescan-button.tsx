"use client"

import { announce } from "@/components/dashboard/pending"
import { Button } from "@/components/ui/button"
import { requestRescan } from "@/lib/actions"
import { RefreshCw } from "lucide-react"

export function RescanButton({ repoId, label = "Re-scan" }: { repoId: string; label?: string }) {
  return (
    <Button
      onClick={() => {
        void announce(requestRescan(repoId))
      }}
    >
      <RefreshCw />
      {label}
    </Button>
  )
}
