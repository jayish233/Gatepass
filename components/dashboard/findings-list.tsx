"use client"

import { announce } from "@/components/dashboard/pending"
import { SeverityBadge } from "@/components/severity-badge"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import { requestDismiss, requestFixPr } from "@/lib/actions"
import type { Finding, Severity } from "@/lib/contract"
import { useRouter } from "next/navigation"

const order: Severity[] = ["blocker", "warning", "info"]
const headings: Record<Severity, string> = {
  blocker: "Blockers",
  warning: "Warnings",
  info: "Info",
}

export function FindingsList({ findings }: { findings: Finding[] }) {
  const router = useRouter()
  if (findings.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">This scan has no open findings.</p>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      {order.map((severity) => {
        const group = findings.filter((finding) => finding.severity === severity)
        if (group.length === 0) return null
        return (
          <section key={severity} className="flex flex-col gap-3">
            <h2 className="text-base font-semibold">
              {headings[severity]}
              <span className="ml-2 font-mono text-[13px] font-normal text-muted-foreground">
                {group.length}
              </span>
            </h2>
            <Accordion type="multiple">
              {group.map((finding) => (
                <AccordionItem key={finding.id} value={finding.id}>
                  <AccordionTrigger>
                    <span className="flex flex-1 flex-wrap items-center gap-2 text-left">
                      <SeverityBadge severity={finding.severity} />
                      <span className="font-mono text-[13px]">{finding.ruleId}</span>
                      <span>{finding.message}</span>
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="flex flex-col gap-4">
                      <p className="font-mono text-[13px] text-muted-foreground">
                        {finding.file}:{finding.line}
                      </p>
                      <pre className="overflow-x-auto rounded-lg bg-muted p-3 font-mono text-[13px] leading-5">
                        {finding.snippet}
                      </pre>
                      <div className="flex flex-wrap items-center gap-3">
                        <HoverCard>
                          <HoverCardTrigger asChild>
                            <a
                              href={finding.guideline.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-sm underline-offset-4 hover:underline"
                            >
                              {finding.guideline.name}
                            </a>
                          </HoverCardTrigger>
                          <HoverCardContent>
                            {finding.guideline.name}. Opens the store guideline.
                          </HoverCardContent>
                        </HoverCard>
                        {finding.fixAvailable ? (
                          <Button
                            onClick={() => {
                              void announce(requestFixPr(finding.id))
                            }}
                          >
                            Open fix PR
                          </Button>
                        ) : null}
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline">Dismiss</Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Dismiss this finding?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Marks {finding.ruleId} in {finding.file} as not an issue.
                                Later scans keep it dismissed.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => {
                                  void announce(requestDismiss(finding.id)).then((ok) => ok && router.refresh())
                                }}
                              >
                                Dismiss
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        )
      })}
    </div>
  )
}
