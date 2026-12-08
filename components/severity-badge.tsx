import { Badge } from "@/components/ui/badge"
import type { Severity } from "@/lib/contract"
import { Info, OctagonX, TriangleAlert } from "lucide-react"

const styles: Record<Severity, string> = {
  blocker: "bg-blocker/15 text-blocker",
  warning: "bg-warning/15 text-warning",
  info: "bg-info/15 text-info",
}

const labels: Record<Severity, string> = {
  blocker: "Blocker",
  warning: "Warning",
  info: "Info",
}

const icons = {
  blocker: OctagonX,
  warning: TriangleAlert,
  info: Info,
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  const Icon = icons[severity]
  return (
    <Badge className={styles[severity]}>
      <Icon aria-hidden />
      {labels[severity]}
    </Badge>
  )
}
