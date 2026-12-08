"use client"

import { GateCanvas } from "@/components/landing/gate-canvas"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useTheme } from "next-themes"
import Link from "next/link"
import { Moon, Sun } from "lucide-react"
import { useEffect, useState } from "react"

const steps = [
  {
    title: "Install",
    body: "Add Gatepass to the repos you ship to the App Store or Google Play.",
  },
  {
    title: "Scan",
    body: "Every push runs the rule engine over plists, manifests, and Gradle.",
  },
  {
    title: "Fix",
    body: "Open a fix pull request, then let your own CI mark it verified.",
  },
]

export function LandingPage() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const isLight = mounted && theme === "light"

  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-[1280px] items-center justify-between px-6 py-5">
        <Link href="/" className="text-sm font-semibold tracking-tight">
          Gatepass
        </Link>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            aria-label={isLight ? "Use dark theme" : "Use light theme"}
            onClick={() => setTheme(isLight ? "dark" : "light")}
          >
            {isLight ? <Moon /> : <Sun />}
          </Button>
          <Button variant="outline" asChild>
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild>
            <Link href="/overview">Open dashboard</Link>
          </Button>
        </div>
      </header>
      <section className="relative mx-auto grid min-h-[70vh] w-full max-w-[1280px] items-center gap-8 px-6 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <p className="text-sm text-muted-foreground">App Store and Play checks</p>
          <h1 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Catch store rejections before you submit.
          </h1>
          <p className="max-w-lg text-base leading-7 text-muted-foreground">
            Gatepass scans Flutter, React Native, Expo, and native iOS and Android
            repos on every commit. Each finding names the guideline it breaks.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/overview">See a sample scan</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/login">Sign in with GitHub</Link>
            </Button>
          </div>
        </div>
        <div className="h-[420px] w-full">
          <GateCanvas />
        </div>
      </section>
      <section className="mx-auto grid w-full max-w-[1280px] gap-4 px-6 pb-16 md:grid-cols-3">
        {steps.map((step, index) => (
          <Card key={step.title}>
            <CardHeader>
              <CardTitle>
                <span className="mr-2 font-mono text-[13px] text-muted-foreground">
                  0{index + 1}
                </span>
                {step.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">{step.body}</CardContent>
          </Card>
        ))}
      </section>
      <section className="mx-auto grid w-full max-w-[1280px] gap-4 px-6 pb-20 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Free</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm text-muted-foreground">
            <p>1 private repo.</p>
            <p>Unlimited public repos.</p>
            <p>Check runs and deterministic fix PRs.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Pro</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm text-muted-foreground">
            <p>More private repos.</p>
            <p>Assisted fixes, later.</p>
            <p>Slack alerts, later.</p>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
