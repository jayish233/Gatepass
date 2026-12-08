export function scoreClass(score: number) {
  if (score >= 85) return "score-pass"
  if (score >= 65) return "score-mid"
  return "score-low"
}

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
