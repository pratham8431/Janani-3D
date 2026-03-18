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
function CorrugatedSheet({ width = 1.3, height = 0.55 }) {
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
function CPurlin() {
  const mat = useMetal('#cdd5de', 0.11)
  const L = 1.0, t = 0.04, h = 0.24, f = 0.12
  return (
    <group>
      <mesh material={mat} castShadow><boxGeometry args={[t, h, L]} /></mesh>
      <mesh material={mat} position={[f / 2,  h / 2 - t / 2, 0]} castShadow><boxGeometry args={[f, t, L]} /></mesh>
      <mesh material={mat} position={[f / 2, -(h / 2 - t / 2), 0]} castShadow><boxGeometry args={[f, t, L]} /></mesh>
    </group>
  )
}

// ── Z-Purlin ──────────────────────────────────────────────────────────────────
function ZPurlin() {
  const mat = useMetal('#d0d8e2', 0.10)
  const L = 0.9, t = 0.04, h = 0.22, f = 0.10
  return (
    <group>
      <mesh material={mat} castShadow><boxGeometry args={[t, h, L]} /></mesh>
      <mesh material={mat} position={[ f / 2,  h / 2 - t / 2, 0]} castShadow><boxGeometry args={[f, t, L]} /></mesh>
      <mesh material={mat} position={[-f / 2, -(h / 2 - t / 2), 0]} castShadow><boxGeometry args={[f, t, L]} /></mesh>
    </group>
  )
}

// ── Hex bolt ──────────────────────────────────────────────────────────────────
function HexBolt() {
  const mat = useMetal('#9eaab4', 0.28)
  return (
    <group>
      <mesh material={mat} castShadow><cylinderGeometry args={[0.045, 0.045, 0.42, 6]} /></mesh>
      <mesh material={mat} position={[0,  0.26, 0]} castShadow><cylinderGeometry args={[0.095, 0.095, 0.09, 6]} /></mesh>
      <mesh material={mat} position={[0, -0.22, 0]} castShadow><cylinderGeometry args={[0.085, 0.085, 0.018, 24]} /></mesh>
    </group>
  )
}

// ── Orbit wrapper ─────────────────────────────────────────────────────────────
// inclination ≤ 0.45  →  objects stay within visible viewport height
// selfRotX = 0        →  objects never tumble / flip upside-down
function OrbitObject({ radius, speed, inclination, azimuth, phase, selfRotY = 0.010, children }) {
  const objRef = useRef()

  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed + phase
    objRef.current.position.x = Math.cos(t) * radius
    objRef.current.position.z = Math.sin(t) * radius
    objRef.current.rotation.y += selfRotY
  })

  return (
    <group rotation={[inclination, azimuth, 0]}>
      <group ref={objRef}>{children}</group>
    </group>
  )
}

// ── Full scene ────────────────────────────────────────────────────────────────
function SceneContents() {
  return (
    <>
      <Environment preset="warehouse" />
      <ambientLight intensity={0.60} />
      <directionalLight position={[5, 9, 4]}  intensity={1.8} color="#ffffff" castShadow />
      <directionalLight position={[-4, 2, -3]} intensity={0.55} color="#b8ccff" />
      <pointLight       position={[0, 0, 2]}   intensity={0.30} color="#e0eaff" />

      {/* ── Large corrugated sheet — sweeps left-right slowly ── */}
      <OrbitObject radius={3.4} speed={0.22} inclination={0.18} azimuth={0.0} phase={0.0} selfRotY={0.006}>
        <CorrugatedSheet width={1.45} height={0.60} />
      </OrbitObject>

      {/* ── Smaller corrugated sheet — opposite side, slightly faster ── */}
      <OrbitObject radius={3.0} speed={0.28} inclination={-0.20} azimuth={3.14} phase={1.6} selfRotY={0.007}>
        <CorrugatedSheet width={1.00} height={0.44} />
      </OrbitObject>

      {/* ── C-Purlin — upper arc ── */}
      <OrbitObject radius={2.8} speed={0.34} inclination={0.28} azimuth={1.6} phase={0.8} selfRotY={0.012}>
        <CPurlin />
      </OrbitObject>

      {/* ── Z-Purlin — lower arc, opposite inclination ── */}
      <OrbitObject radius={2.9} speed={0.30} inclination={-0.24} azimuth={4.8} phase={3.8} selfRotY={0.010}>
        <ZPurlin />
      </OrbitObject>

      {/* ── Hex bolt — small, fastest, tight orbit ── */}
      <OrbitObject radius={2.2} speed={0.52} inclination={0.40} azimuth={2.4} phase={5.0} selfRotY={0.022}>
        <HexBolt />
      </OrbitObject>

      {/* ── Turbo ventilator — hero piece, slow wide orbit, stays upright ── */}
      <OrbitObject radius={3.2} speed={0.18} inclination={0.10} azimuth={0.8} phase={2.6} selfRotY={0.005}>
        <group scale={0.58} position={[0, -0.42, 0]}>
          <TurboVentilator />
        </group>
      </OrbitObject>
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
