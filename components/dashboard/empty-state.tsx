import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function EmptyState({
  message,
  action,
}: {
  message: string
  action: React.ReactNode
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-normal">{message}</CardTitle>
      </CardHeader>
      <CardContent>{action}</CardContent>
    </Card>
  )
}
