"use client"

import { announce } from "@/components/dashboard/pending"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { requestSaveSettings, uninstallUrl } from "@/lib/actions"
import type { SettingsResponse } from "@/lib/contract"
import { TriangleAlert } from "lucide-react"
import { useState } from "react"

export function SettingsForm({ settings }: { settings: SettingsResponse }) {
  const [email, setEmail] = useState(settings.notificationEmail)
  const [prComments, setPrComments] = useState(settings.prComments)
  const { installation } = settings

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Installation</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-sm">
          <p>
            GitHub account{" "}
            <span className="font-mono">{installation.accountLogin}</span>
          </p>
          <p className="text-muted-foreground">
            {installation.accountType} · installed {installation.createdAt.slice(0, 10)}
            {installation.suspendedAt ? " · suspended" : ""}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Notification email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="pr-comments">PR comments</Label>
            <Switch
              id="pr-comments"
              checked={prComments}
              onCheckedChange={setPrComments}
            />
          </div>
          <Button
            onClick={() => {
              void announce(
                requestSaveSettings({
                  installationId: installation.id,
                  notificationEmail: email.trim(),
                  prComments,
                }),
              )
            }}
          >
            Save settings
          </Button>
        </CardContent>
      </Card>
      <Alert variant="destructive">
        <TriangleAlert />
        <AlertTitle>Danger zone</AlertTitle>
        <AlertDescription>
          Uninstalling happens on GitHub. It stops checks on every repository in this account.
        </AlertDescription>
        <div className="pt-3">
          <Button variant="destructive" asChild>
            <a href={uninstallUrl(installation)} target="_blank" rel="noreferrer">
              Uninstall on GitHub
            </a>
          </Button>
        </div>
      </Alert>
    </div>
  )
}
