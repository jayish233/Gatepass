"use client"

import type { ActionResult } from "@/lib/contract"
import { toast } from "sonner"

/** Toast the outcome of an API action. Resolves true when the action was accepted. */
export function announce(action: Promise<ActionResult>): Promise<boolean> {
  return action.then(
    (result) => {
      if (result.state === "done") toast.success(result.message)
      else toast.info(result.message)
      return true
    },
    (error: unknown) => {
      toast.error(error instanceof Error ? error.message : "Something went wrong. Retry the request.")
      return false
    },
  )
}
