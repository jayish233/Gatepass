import { Progress } from "@/components/ui/progress"
import { scoreIsPassing } from "@/lib/score"
import { cn } from "@/lib/utils"

export function ScoreMeter({ score }: { score: number }) {
  const passing = scoreIsPassing(score)
  return (
    <div className="flex min-w-36 items-center gap-3">
      <span
        className={cn(
          "w-8 font-mono text-[13px] tabular-nums",
          passing ? "text-pass" : "text-foreground",
        )}
      >
        {score}
      </span>
      <Progress
        value={score}
        aria-label={`Readiness score ${score}`}
        className={cn(passing && "**:data-[slot=progress-indicator]:bg-pass")}
      />
    </div>
  )
}
