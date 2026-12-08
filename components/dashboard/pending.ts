"use client"

import type { ActionResult } from "@/lib/contract"
import { toast } from "sonner"

export function announcePending(result: ActionResult) {
  toast.info(result.message)
}
