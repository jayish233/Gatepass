import { Badge } from "@/components/ui/badge"
import type { Platform } from "@/lib/contract"

const labels: Record<Platform, string> = {
  ios: "iOS",
  android: "Android",
  flutter: "Flutter",
  "react-native": "React Native",
  expo: "Expo",
}

export function PlatformBadge({ platform }: { platform: Platform }) {
  return <Badge variant="outline">{labels[platform]}</Badge>
}
