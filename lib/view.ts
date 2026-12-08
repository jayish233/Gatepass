import type { PageView } from "@/lib/contract"

export async function readView(
  searchParams: Promise<{ view?: string | string[] }>,
): Promise<PageView> {
  const value = await searchParams
  const view = Array.isArray(value.view) ? value.view[0] : value.view
  if (view === "empty" || view === "error") return view
  return "ready"
}

export function assertReady(view: PageView) {
  if (view === "error") {
    throw new Error("The scan service did not respond. Retry the request.")
  }
}
