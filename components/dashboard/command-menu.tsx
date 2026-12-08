"use client"

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import type { Repo } from "@/lib/contract"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

const pages = [
  { href: "/overview", label: "Overview" },
  { href: "/repos", label: "Repositories" },
  { href: "/scans", label: "Scans" },
  { href: "/fix-prs", label: "Fix PRs" },
  { href: "/rules", label: "Rules" },
  { href: "/settings", label: "Settings" },
]

export function CommandMenu({
  open,
  onOpenChange,
  repos,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  repos: Repo[]
}) {
  const router = useRouter()

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onOpenChange, open])

  function go(href: string) {
    onOpenChange(false)
    router.push(href)
  }

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Search Gatepass">
      <CommandInput placeholder="Jump to a repo, scan, or rule" />
      <CommandList>
        <CommandEmpty>No matches.</CommandEmpty>
        <CommandGroup heading="Pages">
          {pages.map((page) => (
            <CommandItem key={page.href} onSelect={() => go(page.href)}>
              {page.label}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Repositories">
          {repos.map((repo) => (
            <CommandItem key={repo.id} onSelect={() => go(`/repos/${repo.fullName}`)}>
              {repo.fullName}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Rules">
          <CommandItem onSelect={() => go("/rules")}>Rule settings</CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}

export function useCommandMenu() {
  const [open, setOpen] = useState(false)
  return { open, setOpen }
}
