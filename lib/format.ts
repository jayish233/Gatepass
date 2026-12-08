export function shortSha(sha: string): string {
  return sha.slice(0, 7)
}

export function formatWhen(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
  }).format(new Date(iso))
}

export function repoName(fullName: string): string {
  return fullName.split("/")[1] ?? fullName
}
