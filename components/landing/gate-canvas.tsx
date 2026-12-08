"use client"

import { useEffect, useRef, useState } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { Float, OrbitControls } from "@react-three/drei"
import type { Group } from "three"

type GateColors = {
  pillar: string
  beam: string
  gem: string
  ground: string
}

function readColors(): GateColors {
  const style = getComputedStyle(document.documentElement)
  const token = (name: string) => style.getPropertyValue(name).trim()
  return {
    pillar: token("--foreground"),
    beam: token("--muted-foreground"),
    gem: token("--pass"),
    ground: token("--border"),
  }
}

function Gate({ colors }: { colors: GateColors }) {
  const group = useRef<Group>(null)
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.18
  })

  return (
    <group ref={group} position={[0, -0.15, 0]}>
      <mesh position={[-1.25, 0.35, 0]}>
        <boxGeometry args={[0.28, 2.5, 0.28]} />
        <meshStandardMaterial color={colors.pillar} />
      </mesh>
      <mesh position={[1.25, 0.35, 0]}>
        <boxGeometry args={[0.28, 2.5, 0.28]} />
        <meshStandardMaterial color={colors.pillar} />
      </mesh>
      <mesh position={[0, 1.55, 0]}>
        <boxGeometry args={[2.8, 0.22, 0.32]} />
        <meshStandardMaterial color={colors.beam} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.9, 0]}>
        <ringGeometry args={[1.5, 1.62, 48]} />
        <meshStandardMaterial color={colors.ground} />
      </mesh>
      <Float speed={1.4} rotationIntensity={0.4} floatIntensity={0.6}>
        <mesh position={[0, 0.35, 0]}>
          <octahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial color={colors.gem} metalness={0.2} roughness={0.35} />
        </mesh>
      </Float>
    </group>
  )
}

function Scene({ colors }: { colors: GateColors }) {
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 5, 3]} intensity={1.5} />
      <directionalLight position={[-3, 2, -2]} intensity={0.35} />
      <Gate colors={colors} />
      <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={0.45} />
    </>
  )
}

export function GateCanvas() {
  const [colors, setColors] = useState<GateColors | null>(null)

  useEffect(() => {
    const apply = () => setColors(readColors())
    apply()
    const observer = new MutationObserver(apply)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })
    return () => observer.disconnect()
  }, [])

  if (!colors) return <div className="h-full w-full" aria-hidden />

  return (
    <Canvas
      aria-hidden
      camera={{ position: [0, 0.7, 5.4], fov: 36 }}
      gl={{ antialias: true, alpha: true }}
    >
      <Scene colors={colors} />
    </Canvas>
  )
}
