"use client"

import { announcePending } from "@/components/dashboard/pending"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { requestSaveSettings, requestUninstall } from "@/lib/api"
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
              void requestSaveSettings().then(announcePending)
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
          Uninstall removes Gatepass from this GitHub account after the backend is connected.
        </AlertDescription>
        <div className="pt-3">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">Uninstall</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Uninstall Gatepass?</AlertDialogTitle>
                <AlertDialogDescription>
                  This asks the backend to remove the installation. Nothing is removed until that service is connected.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    void requestUninstall().then(announcePending)
                  }}
                >
                  Uninstall
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </Alert>
    </div>
  )
}
