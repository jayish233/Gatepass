"use client"

import { announce } from "@/components/dashboard/pending"
import { SeverityBadge } from "@/components/severity-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { requestSaveRules } from "@/lib/actions"
import type { ConfiguredRule, FailThreshold, Repo, RulePlatform, Severity } from "@/lib/contract"
import { useRouter } from "next/navigation"
import { useState } from "react"

const platforms: { id: RulePlatform; label: string }[] = [
  { id: "ios", label: "iOS" },
  { id: "android", label: "Android" },
  { id: "common", label: "Common" },
]

export function RulesEditor({
  repo,
  repos,
  failThreshold,
  rules,
}: {
  repo: Repo
  repos: Repo[]
  failThreshold: FailThreshold
  rules: ConfiguredRule[]
}) {
  const router = useRouter()
  const [threshold, setThreshold] = useState<FailThreshold>(failThreshold)
  const [rows, setRows] = useState(rules)

  function update(id: string, patch: Partial<ConfiguredRule>) {
    setRows((current) =>
      current.map((rule) => (rule.id === id ? { ...rule, ...patch } : rule)),
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap gap-4">
          <label className="flex flex-col gap-2 text-sm">
            Repository
            <Select value={repo.id} onValueChange={(id) => router.push(`/rules?repo=${id}`)}>
              <SelectTrigger className="w-64">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {repos.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.fullName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <label className="flex flex-col gap-2 text-sm">
            Fail the check at
            <Select
              value={threshold}
              onValueChange={(value) => setThreshold(value as FailThreshold)}
            >
              <SelectTrigger className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="blocker">Blocker</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
                <SelectItem value="info">Info</SelectItem>
              </SelectContent>
            </Select>
          </label>
        </div>
        <Button
          onClick={() => {
            void announce(
              requestSaveRules({
                repoId: repo.id,
                failThreshold: threshold,
                rules: rows.map(({ id, enabled, severityOverride }) => ({
                  ruleId: id,
                  enabled,
                  severityOverride,
                })),
              }),
            )
          }}
        >
          Save rules
        </Button>
      </div>
      <Tabs defaultValue="ios">
        <TabsList>
          {platforms.map((platform) => (
            <TabsTrigger key={platform.id} value={platform.id}>
              {platform.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {platforms.map((platform) => (
          <TabsContent key={platform.id} value={platform.id}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Enabled</TableHead>
                  <TableHead>Rule</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Guideline</TableHead>
                  <TableHead>Auto-fix</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows
                  .filter((rule) => rule.platform === platform.id)
                  .map((rule) => (
                    <TableRow key={rule.id}>
                      <TableCell>
                        <Switch
                          checked={rule.enabled}
                          aria-label={`Enable ${rule.id}`}
                          onCheckedChange={(enabled) => update(rule.id, { enabled })}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <span className="font-mono text-[13px]">{rule.id}</span>
                          <span>{rule.title}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-2">
                          <SeverityBadge severity={rule.severityOverride ?? rule.severity} />
                          <Select
                            value={rule.severityOverride ?? "default"}
                            onValueChange={(value) =>
                              update(rule.id, {
                                severityOverride:
                                  value === "default" ? null : (value as Severity),
                              })
                            }
                          >
                            <SelectTrigger className="w-36" aria-label={`Severity for ${rule.id}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="default">Default</SelectItem>
                              <SelectItem value="blocker">Blocker</SelectItem>
                              <SelectItem value="warning">Warning</SelectItem>
                              <SelectItem value="info">Info</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </TableCell>
                      <TableCell>
                        <a
                          href={rule.guideline.url}
                          target="_blank"
                          rel="noreferrer"
                          className="underline-offset-4 hover:underline"
                        >
                          {rule.guideline.name}
                        </a>
                      </TableCell>
                      <TableCell>
                        {rule.autoFix ? (
                          <Badge variant="outline">Auto-fix</Badge>
                        ) : (
                          <span className="text-muted-foreground">Manual</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
