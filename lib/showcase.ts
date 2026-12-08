export const overviewRepos = [
  {
    name: "flokpath",
    owner: "jayish",
    stack: "Flutter",
    score: 61,
    blockers: 2,
    warnings: 3,
    sha: "a3f9c21",
    when: "4 min ago",
    status: "fail" as const,
    href: "/scans/scan_flok",
  },
  {
    name: "client-shop-app",
    owner: "bielco",
    stack: "React Native",
    score: 58,
    blockers: 1,
    warnings: 4,
    sha: "7be2d04",
    when: "2 h ago",
    status: "fail" as const,
    href: "/repos/bielco/client-shop-app",
  },
  {
    name: "nutriscan",
    owner: "jayish",
    stack: "Flutter",
    score: 79,
    blockers: 0,
    warnings: 3,
    sha: "19ac6e2",
    when: "yesterday",
    status: "pass" as const,
    href: "/repos/jayish/nutriscan",
  },
  {
    name: "chat-app",
    owner: "jayish",
    stack: "Expo",
    score: 88,
    blockers: 0,
    warnings: 1,
    sha: "c04d1b9",
    when: "2 days ago",
    status: "pass" as const,
    href: "/repos/jayish/chat-app",
  },
  {
    name: "fuelcrew",
    owner: "jayish",
    stack: "Flutter",
    score: 92,
    blockers: 0,
    warnings: 1,
    sha: "e81f3aa",
    when: "running…",
    status: "run" as const,
    href: "/repos/jayish/fuelcrew",
  },
]

const blockerHeights = [2, 2, 3, 3, 3, 4, 4, 3, 3, 3, 2, 2, 2, 3, 3, 2, 2, 2, 1, 1, 2, 2, 1, 1, 1, 1, 1, 2, 1, 3]
const warningHeights = [14, 15, 15, 16, 17, 16, 18, 17, 15, 14, 14, 13, 13, 12, 12, 11, 11, 10, 10, 9, 9, 9, 8, 8, 8, 7, 7, 7, 6, 7]

export const findingBars = blockerHeights.map((blockers, index) => ({
  blockers: blockers * 14,
  warnings: warningHeights[index] * 6,
}))

export function scoreClass(score: number) {
  if (score >= 85) return "score-pass"
  if (score >= 65) return "score-mid"
  return "score-low"
}

export const statusLabel = {
  fail: "Failing",
  pass: "Passing",
  run: "Running",
} as const

export const rules = [
  ["IOS-PURPOSE-001", "Protected API used without a purpose string", "iOS", "Blocker", "Available", "Guideline 5.1.1", true],
  ["IOS-ACCOUNT-DELETE", "Account creation without in-app deletion", "iOS", "Blocker", "Manual", "Guideline 5.1.1(v)", true],
  ["IOS-PRIVACY-MANIFEST", "Required-reason API without privacy manifest", "iOS", "Warning", "Available", "Privacy manifest", true],
  ["IOS-LOGIN-SERVICES", "Social login without an equivalent private option", "iOS", "Warning", "Manual", "Guideline 4.8", true],
  ["IOS-IAP-EXTERNAL", "External payment link for digital goods", "iOS", "Warning", "Manual", "Guideline 3.1.1", false],
  ["AND-SENSITIVE-PERM", "Sensitive permission needs a Play declaration", "Android", "Blocker", "Manual", "Play permissions policy", true],
  ["AND-TARGET-SDK", "targetSdk below Play target API requirement", "Android", "Warning", "Available", "Target API policy", true],
  ["AND-FGS-TYPE", "Foreground service missing a type", "Android", "Warning", "Available", "Android 14 changes", true],
  ["X-DEBUG-FLAGS", "Debug flags or test keys in release config", "Common", "Info", "Available", "Security best practice", false],
] as const

export const landing = {
  cats: [
    ["Permissions", 9],
    ["Privacy", 6],
    ["Payments", 3],
    ["Accounts", 2],
    ["SDK levels", 2],
    ["Release config", 2],
    ["Auto-fixable", 14],
  ],
  bars: [60, 72, 68, 90, 84, 110, 96, 120, 104, 130, 118, 150, 140, 160, 148, 170, 162, 180, 176, 190, 186, 200, 196, 210],
  top: [
    ["01", "Protected API without a purpose string", "iOS", "Auto-fix", "NSCameraUsageDescription — missing", "rgba(248,113,113,.28)"],
    ["02", "No in-app account deletion", "iOS", "Guide", "signUp() found · deleteAccount() not found", "rgba(248,113,113,.28)"],
    ["03", "Sensitive permission without a declaration", "Android", "Checklist", "ACCESS_BACKGROUND_LOCATION", "rgba(248,113,113,.28)"],
    ["04", "targetSdk below the Play requirement", "Android", "Auto-fix", "targetSdk = [current - 1]", "rgba(251,191,36,.25)"],
    ["05", "Missing privacy manifest", "iOS", "Auto-fix", "PrivacyInfo.xcprivacy — not found", "rgba(251,191,36,.25)"],
    ["06", "Foreground service without a type", "Android", "Auto-fix", "<service … /> no foregroundServiceType", "rgba(251,191,36,.25)"],
    ["07", "Social login without a private option", "iOS", "Guide", "google_sign_in · no equivalent option", "rgba(251,191,36,.25)"],
    ["08", "Debug flags in a release build", "Both", "Auto-fix", 'android:debuggable="true"', "rgba(129,140,248,.3)"],
  ],
  features: [
    ["24", "Rules, versioned", "Each rule links the exact guideline and the date it was last reviewed."],
    ["14", "Auto-fixable", "Plist keys, manifest flags and SDK levels fixed in a PR, never pushed to main."],
    ["0–100", "Readiness score", "One number per repo, so you know when a build is safe to submit."],
    ["1 click", "Required check", "Make Gatepass a required status check, like your tests."],
  ],
  faq: [
    ["Is Gatepass free?", "Yes for public repos and one private repo. Paid plans add more private repos and assisted fixes."],
    ["Does it read or store my code?", "It clones your repo for each scan and deletes the copy when the scan ends. Only the finding snippet is stored."],
    ["Which frameworks are supported?", "Flutter, React Native, Expo, native iOS (Swift/Objective-C) and native Android (Kotlin/Java)."],
    ["Can it guarantee approval?", "No. It catches the common, detectable causes of rejection so fewer builds come back."],
    ["Will it push to my main branch?", "Never. Every change arrives as a pull request on its own branch for you to review."],
  ],
} as const
