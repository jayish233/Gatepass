export function Mark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect x="4" y="4" width="56" height="56" rx="16" fill="var(--ink, #fafafa)" />
      <path
        d="M40 20.5A14 14 0 1 0 46 32H36"
        fill="none"
        stroke="#0a0a0a"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="40" cy="20.5" r="4.5" fill="#0a0a0a" />
      <circle cx="36" cy="32" r="4.5" fill="#4ade80" stroke="#0a0a0a" strokeWidth="3" />
    </svg>
  )
}
