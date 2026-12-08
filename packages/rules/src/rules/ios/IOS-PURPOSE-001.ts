import { addPlistEntries, IOS_SOURCE, lineAt, mainInfoPlist, plistHasKey, snippet } from "../../helpers.ts"
import type { Rule, RuleHit, ScanContext } from "../../types.ts"

type Need = { key: string; what: string; api: RegExp; deps: string[] }

const NEEDS: Need[] = [
  {
    key: "NSCameraUsageDescription",
    what: "the camera",
    api: /AVCaptureDevice|AVCaptureSession|sourceType\s*=\s*\.camera/,
    deps: ["camera", "image_picker", "mobile_scanner", "expo-camera", "react-native-vision-camera", "react-native-camera"],
  },
  {
    key: "NSPhotoLibraryUsageDescription",
    what: "the photo library",
    api: /PHPhotoLibrary|PHAsset\b/,
    deps: ["image_picker", "photo_manager", "expo-image-picker", "expo-media-library", "@react-native-camera-roll/camera-roll"],
  },
  {
    key: "NSLocationWhenInUseUsageDescription",
    what: "location",
    api: /CLLocationManager/,
    deps: ["geolocator", "location", "expo-location", "react-native-geolocation-service", "@react-native-community/geolocation"],
  },
  {
    key: "NSMicrophoneUsageDescription",
    what: "the microphone",
    api: /AVAudioRecorder|requestRecordPermission/,
    deps: ["record", "flutter_sound", "expo-av", "react-native-audio-recorder-player"],
  },
  {
    key: "NSContactsUsageDescription",
    what: "contacts",
    api: /CNContactStore/,
    deps: ["contacts_service", "flutter_contacts", "expo-contacts", "react-native-contacts"],
  },
]

/** First place the app uses the API: a source line, else the manifest that pulls in the plugin. */
function evidence(ctx: ScanContext, need: Need): { file: string; line: number; snippet: string } | null {
  const use = ctx.grep(need.api, IOS_SOURCE)[0]
  if (use) return { file: use.file, line: use.line, snippet: use.text.trim().slice(0, 200) }
  const dep = need.deps.find((d) => ctx.deps.has(d))
  if (!dep) return null
  for (const file of ctx.files.filter((p) => /(^|\/)(pubspec\.yaml|package\.json)$/.test(p))) {
    const text = ctx.read(file) ?? ""
    const i = text.search(new RegExp(`["\\s]${dep.replace(/[/.-]/g, "\\$&")}["]?:`))
    if (i !== -1) {
      const line = lineAt(text, i + 1)
      return { file, line, snippet: snippet(text, line) }
    }
  }
  return null
}

function missing(ctx: ScanContext): { need: Need; hit: RuleHit }[] {
  const plistPath = mainInfoPlist(ctx)
  if (!plistPath) return []
  const plist = ctx.read(plistPath) ?? ""
  return NEEDS.flatMap((need) => {
    if (plistHasKey(plist, need.key)) return []
    const ev = evidence(ctx, need)
    if (!ev) return []
    return [{ need, hit: { ...ev, message: `Uses ${need.what} but ${plistPath} has no ${need.key}.` } }]
  })
}

export const rule: Rule = {
  id: "IOS-PURPOSE-001",
  version: 1,
  platform: "ios",
  severity: "warning",
  title: "Missing purpose string",
  explanation: "The app uses a protected API and Info.plist has no matching NS…UsageDescription.",
  // TODO(guideline): copy name, URL and check date from docs/research/guidelines.md once published.
  guideline: {
    name: "Guideline 5.1.1",
    url: "https://developer.apple.com/app-store/review/guidelines/#data-collection-and-storage",
  },
  detect: (ctx) => missing(ctx).map((m) => m.hit),
  fix(ctx) {
    const plistPath = mainInfoPlist(ctx)
    const found = missing(ctx)
    if (!plistPath || found.length === 0) return []
    const entries = found
      .map(({ need }) => `\t<key>${need.key}</key>\n\t<string>TODO: Explain why this app uses ${need.what}.</string>\n`)
      .join("")
    return [{ path: plistPath, content: addPlistEntries(ctx.read(plistPath) ?? "", entries) }]
  },
}
