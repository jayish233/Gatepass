"use client"

import { announcePending } from "@/components/dashboard/pending"
import { Button } from "@/components/ui/button"
import type { ActionResult } from "@/lib/contract"

const pendingInstall: ActionResult = {
  state: "pending",
  message:
    "Install is pending. The backend is not connected, so no GitHub App installation was started.",
}

export function InstallButton() {
  return (
    <Button
      onClick={() => {
        announcePending(pendingInstall)
      }}
    >
      Install on a repository
    </Button>
  )
}
