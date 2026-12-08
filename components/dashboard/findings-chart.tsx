"use client"

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import type { FindingsPoint } from "@/lib/contract"
import { useEffect, useState } from "react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

const chartConfig = {
  blockers: { label: "Blockers", color: "var(--blocker)" },
  warnings: { label: "Warnings", color: "var(--warning)" },
  info: { label: "Info", color: "var(--info)" },
} satisfies ChartConfig

export function FindingsChart({ series }: { series: FindingsPoint[] }) {
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  if (!ready) return <div className="h-64 w-full" />

  return (
    <ChartContainer config={chartConfig} className="aspect-auto h-64 w-full">
      <AreaChart data={series} margin={{ left: 8, right: 8, top: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="date" tickLine={false} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Area
          dataKey="blockers"
          type="monotone"
          fill="var(--color-blockers)"
          stroke="var(--color-blockers)"
          fillOpacity={0.15}
        />
        <Area
          dataKey="warnings"
          type="monotone"
          fill="var(--color-warnings)"
          stroke="var(--color-warnings)"
          fillOpacity={0.15}
        />
        <Area
          dataKey="info"
          type="monotone"
          fill="var(--color-info)"
          stroke="var(--color-info)"
          fillOpacity={0.15}
        />
      </AreaChart>
    </ChartContainer>
  )
}
