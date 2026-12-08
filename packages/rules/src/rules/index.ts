import type { Rule } from "../types.ts"
import { rule as andExactAlarm } from "./android/AND-EXACT-ALARM.ts"
import { rule as andFgsType } from "./android/AND-FGS-TYPE.ts"
import { rule as andSensitivePerm } from "./android/AND-SENSITIVE-PERM.ts"
import { rule as andTargetSdk } from "./android/AND-TARGET-SDK.ts"
import { rule as xDebugFlags } from "./common/X-DEBUG-FLAGS.ts"
import { rule as iosPrivacyManifest } from "./ios/IOS-PRIVACY-MANIFEST.ts"
import { rule as iosPurpose } from "./ios/IOS-PURPOSE-001.ts"

export const allRules: readonly Rule[] = [
  iosPurpose,
  iosPrivacyManifest,
  andTargetSdk,
  andSensitivePerm,
  andFgsType,
  andExactAlarm,
  xDebugFlags,
]
