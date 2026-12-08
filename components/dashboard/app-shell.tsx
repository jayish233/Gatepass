"use client"

import { AppSidebar } from "@/components/dashboard/app-sidebar"
import { DashboardBreadcrumbs } from "@/components/dashboard/breadcrumbs"
import { CommandMenu, useCommandMenu } from "@/components/dashboard/command-menu"
import { RescanButton } from "@/components/dashboard/rescan-button"
import { Button } from "@/components/ui/button"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import type { Repo } from "@/lib/contract"
import { Search } from "lucide-react"
import { usePathname } from "next/navigation"

export function AppShell({
  children,
  repos,
  accountLogin,
  scanLabels,
}: {
  children: React.ReactNode
  repos: Repo[]
  accountLogin: string
  scanLabels: Record<string, string>
}) {
  const { open, setOpen } = useCommandMenu()
  const pathname = usePathname()
  const repoFromPath = repos.find((repo) => pathname.includes(repo.fullName))
  const repoFullName = repoFromPath?.fullName ?? repos[0]?.fullName ?? "your repository"

  return (
    <SidebarProvider>
      <AppSidebar accountLogin={accountLogin} />
      <SidebarInset>
        <header className="flex h-14 items-center gap-2 border-b px-4">
          <SidebarTrigger />
          <DashboardBreadcrumbs scanLabels={scanLabels} />
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" onClick={() => setOpen(true)}>
              <Search />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
                ⌘K
              </kbd>
            </Button>
            <RescanButton repoFullName={repoFullName} />
          </div>
        </header>
        <div className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-6 p-6">
          {children}
        </div>
      </SidebarInset>
      <CommandMenu open={open} onOpenChange={setOpen} repos={repos} />
    </SidebarProvider>
  )
}
