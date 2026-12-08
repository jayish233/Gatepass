"use client"

import { Mark } from "@/components/gatepass/mark"
import { landing } from "@/lib/showcase"
import Link from "next/link"
import { useLayoutEffect, useRef } from "react"

export function Landing() {
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    const stage = stageRef.current
    if (!root || !stage) return

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const cards = root.querySelectorAll<HTMLElement>(".lp-risk, .lp-window")
    if (motion.matches) {
      cards.forEach((card) => card.classList.add("is-in"))
      return
    }

    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in")
            seen.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.25 },
    )
    cards.forEach((card) => seen.observe(card))

    let mx = 0
    let my = 0
    let tx = 0
    let ty = 0
    let hot = 0
    let hovering = false
    let frame = 0

    const onMove = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect()
      mx = ((event.clientX - rect.left) / rect.width - 0.5) * 2
      my = ((event.clientY - rect.top) / rect.height - 0.5) * 2
      hovering = true
    }
    const onLeave = () => {
      mx = 0
      my = 0
      hovering = false
    }

    const tick = () => {
      tx += (mx - tx) * 0.08
      ty += (my - ty) * 0.08
      hot += ((hovering ? 1 : 0) - hot) * 0.08
      const rect = stage.getBoundingClientRect()
      const center = rect.top + rect.height * 0.35
      const progress = Math.min(1, Math.max(0, 1 - center / window.innerHeight))
      stage.style.setProperty("--mx", tx.toFixed(3))
      stage.style.setProperty("--my", ty.toFixed(3))
      stage.style.setProperty("--pop", progress.toFixed(3))
      stage.style.setProperty("--hot", hot.toFixed(3))
      frame = requestAnimationFrame(tick)
    }

    stage.addEventListener("pointermove", onMove)
    stage.addEventListener("pointerleave", onLeave)
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      stage.removeEventListener("pointermove", onMove)
      stage.removeEventListener("pointerleave", onLeave)
      seen.disconnect()
    }
  }, [])

  return (
    <div className="lp" ref={rootRef}>
      <header className="lp-nav">
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 600 }}>
          <Mark />
          Gatepass
        </Link>
        <nav>
          <a href="#rules">Rules</a>
          <a href="#product">Product</a>
          <a href="#pricing">Pricing</a>
          <a href="#docs">Docs</a>
        </nav>
        <div className="lp-actions">
          <Link href="/login" className="gp-btn">
            Log in
          </Link>
          <Link href="/overview" className="lp-primary" style={{ height: 36 }}>
            Install free
          </Link>
        </div>
      </header>

      <section className="lp-hero">
        <div className="lp-glow" aria-hidden />
        <div className="lp-chip">
          <i />
          Rule set 2026.12 · 24 checks for iOS and Android
        </div>
        <h1>
          Ship apps the stores <span>approve.</span>
        </h1>
        <p>
          Gatepass checks every commit for App Store and Google Play rejection risks, explains the
          guideline, and opens a fix PR you can review.
        </p>
        <div className="lp-ctas">
          <Link href="/overview" className="lp-primary">
            Install free on GitHub
          </Link>
          <a href="#rules" className="lp-secondary">
            Browse the rules
          </a>
        </div>

        <div className="lp-stage" ref={stageRef}>
          <div className="lp-floor" aria-hidden />
          <div className="lp-rig">
            <div className="lp-panel">
              <div style={{ width: 180, borderRight: "1px solid rgba(255,255,255,.08)", padding: 16, color: "#a1a1aa", fontSize: 13 }}>
                <strong style={{ color: "#fafafa" }}>Gatepass</strong>
                <p style={{ margin: "12px 0", padding: "6px 8px", borderRadius: 6, background: "#27272a", color: "#fafafa" }}>Overview</p>
                {["Repositories", "Scans", "Fix PRs", "Rules"].map((item) => (
                  <p key={item} style={{ margin: "10px 8px" }}>
                    {item}
                  </p>
                ))}
              </div>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14, padding: 20 }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 }}>
                  {[
                    ["Readiness", "75", "#fafafa"],
                    ["Open blockers", "3", "#f87171"],
                    ["Fix PRs merged", "9", "#fafafa"],
                  ].map(([label, value, color]) => (
                    <div key={label} style={{ border: "1px solid rgba(255,255,255,.08)", borderRadius: 10, padding: 14 }}>
                      <div style={{ fontSize: 12, color: "#a1a1aa" }}>{label}</div>
                      <div className="mono" style={{ fontSize: 26, fontWeight: 600, color }}>
                        {value}
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ flex: 1, display: "flex", alignItems: "flex-end", gap: 6, border: "1px solid rgba(255,255,255,.08)", borderRadius: 10, padding: 16 }}>
                  {landing.bars.map((height, index) => (
                    <span
                      key={index}
                      style={{
                        flex: 1,
                        height,
                        borderRadius: 3,
                        background: "linear-gradient(180deg, #818cf8, #4f46e5)",
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
            <aside className="lp-float" style={{ left: -90, top: 250, width: 360, border: "1px solid rgba(248,113,113,.35)", boxShadow: "0 30px 60px rgba(0,0,0,.7), 0 0 40px rgba(248,113,113,.15)", ["--z" as string]: "120px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span className="gp-pill fail">Blocker</span>
                <span className="mono" style={{ fontSize: 12, color: "#a1a1aa" }}>
                  IOS-PURPOSE-001
                </span>
              </div>
              <strong style={{ display: "block", marginTop: 8 }}>Location used without a purpose string</strong>
              <span className="mono" style={{ fontSize: 12, color: "#a1a1aa" }}>
                ios/Runner/Info.plist · Guideline 5.1.1
              </span>
            </aside>
            <aside className="lp-float" style={{ right: -70, top: 70, width: 320, border: "1px solid rgba(74,222,128,.35)", boxShadow: "0 30px 60px rgba(0,0,0,.7), 0 0 40px rgba(74,222,128,.15)", ["--z" as string]: "170px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <strong>Fix PR #42</strong>
                <span className="gp-pill pass" style={{ marginLeft: "auto" }}>
                  Verified
                </span>
              </div>
              <pre className="mono" style={{ margin: "10px 0 0", borderRadius: 8, background: "#09090b", padding: "8px 10px", color: "#86efac", fontSize: 12 }}>
                {`+ NSLocationAlwaysAndWhenInUse…
+ <string>Track your ride…</string>`}
              </pre>
            </aside>
            <aside className="lp-float" style={{ right: 120, bottom: -60, display: "flex", alignItems: "center", gap: 14, width: 200, ["--z" as string]: "90px" }}>
              <svg width="56" height="56" viewBox="0 0 36 36" aria-hidden>
                <circle cx="18" cy="18" r="15" fill="none" stroke="#27272a" strokeWidth="4" />
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="#818cf8"
                  strokeWidth="4"
                  strokeDasharray="86 95"
                  strokeLinecap="round"
                  transform="rotate(-90 18 18)"
                />
              </svg>
              <div>
                <strong className="mono" style={{ fontSize: 24 }}>
                  92
                </strong>
                <p style={{ margin: 0, color: "#a1a1aa", fontSize: 12 }}>Ready to submit</p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <div className="lp-cats" id="rules">
        {landing.cats.map(([label, count]) => (
          <a key={label} href="#risks">
            {label}
            <span className="mono" style={{ color: "#a1a1aa" }}>
              {count}
            </span>
          </a>
        ))}
      </div>

      <section className="lp-section" id="risks">
        <h2>Top rejection risks</h2>
        <p style={{ color: "#a1a1aa" }}>
          The issues that most often send a build back. Gatepass catches each one on the commit that adds it.
        </p>
        <div className="lp-grid" style={{ marginTop: 24 }}>
          {landing.top.map(([index, title, platform, fix, snippet, glow], item) => (
            <article key={index} className="lp-risk" style={{ transitionDelay: `${item * 50}ms` }}>
              <header style={{ background: `radial-gradient(circle at 30% 20%, ${glow}, rgba(0,0,0,0) 65%)` }}>
                <span className="mono" style={{ color: "#a1a1aa" }}>
                  {index}
                </span>
                <code>{snippet}</code>
              </header>
              <div>
                <strong>{title}</strong>
                <span style={{ color: "#a1a1aa", fontSize: 13 }}>
                  {platform} · {fix}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="lp-section" id="product">
        <h2 style={{ textAlign: "center" }}>Lives where you already work</h2>
        <p style={{ margin: "10px auto 0", maxWidth: 560, textAlign: "center", color: "#a1a1aa" }}>
          A check on every pull request, and a fix PR when the change is safe to automate.
        </p>
        <div className="lp-windows" style={{ marginTop: 40 }}>
          <article className="lp-window tilt-left">
            <header>
              <span className="lp-dots" aria-hidden>
                <i />
                <i />
                <i />
              </span>
              Pull request #57 · Checks
            </header>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: 18 }}>
              <div style={{ display: "flex", gap: 10 }}>
                <strong>Gatepass — 2 blockers</strong>
                <span style={{ marginLeft: "auto", color: "#a1a1aa" }}>34 s</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, border: "1px solid rgba(255,255,255,.08)", borderRadius: 10, padding: 12 }}>
                <span><span style={{ color: "#fca5a5" }}>Blocker</span> Missing location purpose string</span>
                <span><span style={{ color: "#fca5a5" }}>Blocker</span> Background location needs Play declaration</span>
                <span><span style={{ color: "#fcd34d" }}>Warning</span> Foreground service has no type</span>
              </div>
            </div>
          </article>
          <article className="lp-window tilt-right">
            <header>
              <span className="lp-dots" aria-hidden>
                <i />
                <i />
                <i />
              </span>
              <span className="mono">gatepass/fix-fgs-type · AndroidManifest.xml</span>
            </header>
            <pre className="mono" style={{ margin: 0, padding: "14px 16px", whiteSpace: "pre-wrap" }}>{`  <service
      android:name=".RideTrackingService"
-     android:exported="false" />
+     android:exported="false"
+     android:foregroundServiceType="location" />`}</pre>
          </article>
        </div>
        <div className="lp-stack" style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 28, marginTop: 48, color: "#71717a", fontSize: 22, fontWeight: 600 }}>
          {["Flutter", "React Native", "Expo", "Swift", "Kotlin", "Capacitor"].map((name) => (
            <span key={name}>{name}</span>
          ))}
        </div>
      </section>

      <section className="lp-section" id="pricing">
        <h2>More than a checker</h2>
        <div className="lp-grid" style={{ marginTop: 24 }}>
          {landing.features.map(([stat, title, copy]) => (
            <article key={title} className="gp-stat">
              <b className="mono">{stat}</b>
              <strong>{title}</strong>
              <span className="gp-note">{copy}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="lp-section" id="docs">
        <h2>Questions</h2>
        <div className="lp-faq">
          {landing.faq.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="lp-close">
        <h2>Get ready for review today.</h2>
        <p style={{ color: "#a1a1aa" }}>Free for public repos and one private repo. Takes about a minute to install.</p>
        <div className="lp-ctas">
          <Link href="/overview" className="lp-primary">
            Install free on GitHub
          </Link>
        </div>
      </section>

      <footer className="lp-footer">
        <div>
          <Mark />
          <p>© 2026 Gatepass. Not affiliated with Apple or Google.</p>
        </div>
        <div>
          <strong>Product</strong>
          <p>Checks</p>
          <p>Fix PRs</p>
          <p>Dashboard</p>
        </div>
        <div>
          <strong>Rules</strong>
          <p>iOS</p>
          <p>Android</p>
        </div>
        <div>
          <strong>Resources</strong>
          <p>Docs</p>
          <p>Guides</p>
        </div>
        <div>
          <strong>Company</strong>
          <p>About</p>
          <p>Privacy</p>
        </div>
      </footer>
    </div>
  )
}
