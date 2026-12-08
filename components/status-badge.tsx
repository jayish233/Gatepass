import { Badge } from "@/components/ui/badge"
import type { CiStatus, ScanStatus } from "@/lib/contract"
import { CircleCheck, CircleDashed, Loader, OctagonX } from "lucide-react"

export function CheckStatusBadge({
  status,
  failing,
}: {
  status: ScanStatus
  failing?: boolean
}) {
  if (status === "running" || status === "queued") {
    const label = status === "running" ? "Running" : "Queued"
    return (
      <Badge variant="secondary">
        <Loader aria-hidden />
        {label}
      </Badge>
    )
  }

  if (status === "failed" || failing) {
    return (
      <Badge className="bg-blocker/15 text-blocker">
        <OctagonX aria-hidden />
        {status === "failed" ? "Failed" : "Blocked"}
      </Badge>
    )
  }

  return (
    <Badge className="bg-pass/15 text-pass">
      <CircleCheck aria-hidden />
      Passed
    </Badge>
  )
}

const ciLabels: Record<CiStatus, string> = {
  pending: "Pending",
  verified: "Verified",
  failed: "Failed",
}

export function CiStatusBadge({ status }: { status: CiStatus }) {
  if (status === "verified") {
    return (
      <Badge className="bg-pass/15 text-pass">
        <CircleCheck aria-hidden />
        {ciLabels[status]}
      </Badge>
    )
  }
  if (status === "failed") {
    return (
      <Badge className="bg-blocker/15 text-blocker">
        <OctagonX aria-hidden />
        {ciLabels[status]}
      </Badge>
    )
  }
  return (
    <Badge variant="secondary">
      <CircleDashed aria-hidden />
      {ciLabels[status]}
    </Badge>
  )
}
