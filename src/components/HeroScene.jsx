/**
 * HeroScene.jsx  –  Continuous orbital rig around the hero text
 * ─────────────────────────────────────────────────────────────────────────────
 * Elements orbit a common centre (0, 0, 0) which maps to the screen centre
 * (directly behind the hero headline).
 *
 * Orbit maths:
 *   outer group  rotation={[inclination, azimuth, 0]}   — sets the orbit plane
 *   inner group  position.x = cos(t) * radius           — moves along the circle
 *                position.z = sin(t) * radius
 *
 * All inclinations are kept ≤ 0.45 rad (~26°) so objects never stray
 * above/below the visible viewport.  selfRotX is always 0 to prevent tumbling.
 */

import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { TurboVentilator } from './VentilatorScene'
import { Environment } from '@react-three/drei'
import { scrollState } from './Experience'
import * as THREE from 'three'

// ── Material factory ──────────────────────────────────────────────────────────
function useMetal(color = '#c8d4dc', roughness = 0.12) {
  return useMemo(
    () => new THREE.MeshPhysicalMaterial({
      color,
      metalness: 0.94,
      roughness,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 2.6,
    }),
    [color, roughness],
  )
}

// ── Corrugated roofing sheet ──────────────────────────────────────────────────
export function CorrugatedSheet({ width = 1.3, height = 0.55 }) {
  const mat = useMetal('#c5cfd8', 0.14)
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(width, height, 90, 5)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      pos.setZ(i, Math.sin(pos.getX(i) * Math.PI * 7) * 0.044)
    }
    g.computeVertexNormals()
    return g
  }, [width, height])

  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow />
      <mesh geometry={geo} material={mat} rotation={[0, Math.PI, 0]} castShadow />
    </group>
  )
}

// ── C-Purlin ──────────────────────────────────────────────────────────────────
// True C-channel cross-section extruded along Z:
//   Web (H) — vertical face
//   Top flange (B) — extends right from top of web
//   Bottom flange (B) — extends right from bottom of web
//   Lips (lip) — short vertical returns pointing inward (toward each other)
export function CPurlin() {
  const mat = useMetal('#cdd5de', 0.10)
  const geo = useMemo(() => {
    const H = 0.26   // web height
    const B = 0.13   // flange width
    const t = 0.012  // material thickness
    const lip = 0.04 // lip return length
    const L = 1.10   // extrusion length

    // Build cross-section path (outer boundary, clockwise from bottom-left of web)
    const shape = new THREE.Shape()
    // Start at bottom-left of web (outer face)
    shape.moveTo(0, -H / 2)
    // Bottom flange outer edge → right
    shape.lineTo(B, -H / 2)
    // Bottom lip — returns upward (inward)
    shape.lineTo(B, -H / 2 + lip)
    // Bottom flange inner edge → back to web
    shape.lineTo(t, -H / 2 + lip)
    // Inner face of web — travel upward
    shape.lineTo(t,  H / 2 - lip)
    // Top flange inner edge → right
    shape.lineTo(B,  H / 2 - lip)
    // Top lip — returns downward (inward)
    shape.lineTo(B,  H / 2)
    // Top flange outer edge → back to web
    shape.lineTo(0,  H / 2)
    // Outer face of web — back to start
    shape.lineTo(0, -H / 2)

    return new THREE.ExtrudeGeometry(shape, {
      depth: L,
      bevelEnabled: false,
    })
  }, [])

  // Centre the extruded geometry on Z so it sits at origin
  return (
    <group position={[0, 0, -0.55]}>
      <mesh geometry={geo} material={mat} castShadow />
    </group>
  )
}

// ── Z-Purlin ──────────────────────────────────────────────────────────────────
// True Z-section cross-section extruded along Z:
//   Web (H) — central vertical face
//   Top flange — extends RIGHT from top of web
//   Bottom flange — extends LEFT from bottom of web
//   Lips — angled stiffener returns at each flange tip
export function ZPurlin() {
  const mat = useMetal('#d0d8e2', 0.09)
  const geo = useMemo(() => {
    const H   = 0.24   // web height
    const B   = 0.11   // flange width
    const t   = 0.012  // material thickness
    const lip = 0.035  // lip return length
    const L   = 1.00   // extrusion length

    const shape = new THREE.Shape()
    // Outer profile, starting at bottom-left of bottom flange
    shape.moveTo(-B, -H / 2)
    // Bottom flange outer edge → rightward to web
    shape.lineTo(0,  -H / 2)
    // Outer face of web — upward
    shape.lineTo(0,   H / 2)
    // Top flange outer edge → right
    shape.lineTo(B,   H / 2)
    // Top lip — angled stiffener (45° return)
    shape.lineTo(B + lip * 0.7,  H / 2 - lip * 0.7)
    // Inner edge of top flange → back toward web
    shape.lineTo(t,   H / 2 - lip * 0.7)
    // Inner face of web — downward
    shape.lineTo(t,  -H / 2 + lip * 0.7)
    // Inner edge of bottom flange → left
    shape.lineTo(-B + t, -H / 2 + lip * 0.7)
    // Bottom lip — angled stiffener (45° return)
    shape.lineTo(-B - lip * 0.7 + t, -H / 2)
    // Back to start
    shape.lineTo(-B, -H / 2)

    return new THREE.ExtrudeGeometry(shape, {
      depth: L,
      bevelEnabled: false,
    })
  }, [])

  return (
    <group position={[0, 0, -0.50]}>
      <mesh geometry={geo} material={mat} castShadow />
    </group>
  )
}

// ── Hex bolt ──────────────────────────────────────────────────────────────────
export function HexBolt() {
  const mat = useMetal('#9eaab4', 0.28)
  return (
    <group>
      <mesh material={mat} castShadow><cylinderGeometry args={[0.045, 0.045, 0.42, 6]} /></mesh>
      <mesh material={mat} position={[0,  0.26, 0]} castShadow><cylinderGeometry args={[0.095, 0.095, 0.09, 6]} /></mesh>
      <mesh material={mat} position={[0, -0.22, 0]} castShadow><cylinderGeometry args={[0.085, 0.085, 0.018, 24]} /></mesh>
    </group>
  )
}

// ── Static placement with floating bob ────────────────────────────────────────
// floatPhase offsets each object's sine wave so they bob independently
function StaticObject({ radius, angle, inclination = 0.20, rotY = 0, floatPhase = 0, children }) {
  const innerRef = useRef()
  const x = Math.cos(angle) * radius
  const z = Math.sin(angle) * radius

  useFrame(({ clock }) => {
    if (!innerRef.current) return
    innerRef.current.position.y = Math.sin(clock.elapsedTime * 0.6 + floatPhase) * 0.18
  })

  return (
    <group rotation={[inclination, 0, 0]}>
      <group ref={innerRef} position={[x, 0, z]} rotation={[0, rotY, 0]}>
        {children}
      </group>
    </group>
  )
}

// ── Orbital ring — rotates on Y driven by scroll progress ────────────────────
function OrbitalRing({ children }) {
  const ringRef = useRef()

  useFrame(() => {
    if (!ringRef.current) return
    // Map scroll 0→1 to one full revolution (2π)
    ringRef.current.rotation.y = scrollState.progress * Math.PI * 2
  })

  return <group ref={ringRef}>{children}</group>
}

// ── Full scene ────────────────────────────────────────────────────────────────
// Objects fixed on a shared tilted plane, evenly spread 60° apart.
// OrbitalRing rotates the whole arrangement on scroll.
function SceneContents() {
  const INCL = 0.20
  const PI   = Math.PI

  return (
    <>
      <Environment preset="warehouse" />
      <ambientLight intensity={0.60} />
      <directionalLight position={[5, 9, 4]}  intensity={1.8} color="#ffffff" castShadow />
      <directionalLight position={[-4, 2, -3]} intensity={0.55} color="#b8ccff" />
      <pointLight       position={[0, 0, 2]}   intensity={0.30} color="#e0eaff" />

      <OrbitalRing>
        {/* ── Hex bolt — ring 1 ── */}
        <StaticObject radius={1.8} angle={0.00} inclination={INCL} rotY={0.4} floatPhase={0.00}>
          <HexBolt />
        </StaticObject>

        {/* ── Z-Purlin — ring 2 ── */}
        <StaticObject radius={2.2} angle={PI / 3} inclination={INCL} rotY={0.8} floatPhase={1.05}>
          <ZPurlin />
        </StaticObject>

        {/* ── C-Purlin — ring 3 ── */}
        <StaticObject radius={2.6} angle={2 * PI / 3} inclination={INCL} rotY={-0.5} floatPhase={2.09}>
          <CPurlin />
        </StaticObject>

        {/* ── Small corrugated sheet — ring 4 ── */}
        <StaticObject radius={3.0} angle={PI} inclination={INCL} rotY={0.3} floatPhase={3.14}>
          <CorrugatedSheet width={1.00} height={0.44} />
        </StaticObject>

        {/* ── Large corrugated sheet — ring 5 ── */}
        <StaticObject radius={3.4} angle={4 * PI / 3} inclination={INCL} rotY={-0.3} floatPhase={4.19}>
          <CorrugatedSheet width={1.45} height={0.60} />
        </StaticObject>

        {/* ── Turbo ventilator — ring 6, outermost ── */}
        <StaticObject radius={3.8} angle={5 * PI / 3} inclination={INCL} rotY={0} floatPhase={5.24}>
          <group scale={0.58} position={[0, -0.42, 0]}>
            <TurboVentilator />
          </group>
        </StaticObject>
      </OrbitalRing>
    </>
  )
}

// ── Exported canvas ───────────────────────────────────────────────────────────
export default function HeroScene() {
  return (
    <Canvas
      camera={{ fov: 50, near: 0.1, far: 60, position: [0, 0, 5] }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      dpr={[1, 1.5]}
      style={{ width: '100%', height: '100%', background: 'transparent' }}
    >
      <SceneContents />
    </Canvas>
  )
}
