type Level = "debug" | "info" | "warn" | "error"
type Fields = Record<string, string | number | boolean | null | undefined>

/** One JSON line per event. Never pass tokens, keys or file contents in `fields`. */
export function log(level: Level, msg: string, fields: Fields = {}): void {
  const line = JSON.stringify({ level, time: new Date().toISOString(), msg, ...fields })
  if (level === "error" || level === "warn") console.error(line)
  else console.log(line)
}
