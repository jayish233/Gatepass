import { Button } from "@/components/ui/button"
import { installUrl } from "@/lib/actions"

export function InstallButton() {
  return (
    <Button asChild>
      <a href={installUrl}>Install on a repository</a>
    </Button>
  )
}
