/**
 * HeroScene.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Transparent Canvas rendered as hero section background.
 * Industrial objects (corrugated sheets, steel coils, C-purlins, hex bolts)
 * orbit the centre at different radii, inclinations and speeds.
 */

import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment } from '@react-three/drei'
import * as THREE from 'three'

// ── Material factory ──────────────────────────────────────────────────────────
function useMetal(color = '#c8d4dc', roughness = 0.12) {
  return useMemo(() => new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.94,
    roughness,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 2.6,
  }), [color, roughness])
}

// ── Corrugated roofing sheet panel ────────────────────────────────────────────
function CorrugatedSheet({ width = 1.3, height = 0.55 }) {
  const mat = useMetal('#c5cfd8', 0.14)
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(width, height, 90, 5)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      pos.setZ(i, Math.sin(x * Math.PI * 7) * 0.044)
    }
    g.computeVertexNormals()
    return g
  }, [width, height])

  return (
    <group>
      {/* Front face */}
      <mesh geometry={geo} material={mat} castShadow />
      {/* Back face (flipped) so sheet is visible from both sides */}
      <mesh geometry={geo} material={mat} rotation={[0, Math.PI, 0]} castShadow />
    </group>
  )
}

// ── Steel coil roll ───────────────────────────────────────────────────────────
function SteelCoil() {
  const mat = useMetal('#b8c4cc', 0.18)
  const innerMat = useMetal('#a0acb4', 0.30)

  return (
    <group>
      {/* Outer wound coil body */}
      <mesh material={mat} castShadow>
        <torusGeometry args={[0.22, 0.15, 10, 56]} />
      </mesh>
      {/* Inner hollow cylinder (bore) */}
      <mesh material={innerMat} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 0.30, 24]} />
      </mesh>
    </group>
  )
}

// ── C-Purlin cross-section ────────────────────────────────────────────────────
function CPurlin() {
  const mat = useMetal('#cdd5de', 0.11)
  const L  = 1.0   // length
  const t  = 0.04  // wall thickness
  const h  = 0.24  // section height
  const f  = 0.12  // flange width

  return (
    <group>
      {/* Web */}
      <mesh material={mat} castShadow>
        <boxGeometry args={[t, h, L]} />
      </mesh>
      {/* Top flange */}
      <mesh material={mat} position={[f / 2, h / 2 - t / 2, 0]} castShadow>
        <boxGeometry args={[f, t, L]} />
      </mesh>
      {/* Bottom flange */}
      <mesh material={mat} position={[f / 2, -(h / 2 - t / 2), 0]} castShadow>
        <boxGeometry args={[f, t, L]} />
      </mesh>
    </group>
  )
}

// ── Z-Purlin cross-section ────────────────────────────────────────────────────
function ZPurlin() {
  const mat = useMetal('#d0d8e2', 0.10)
  const L = 0.9
  const t = 0.04
  const h = 0.22
  const f = 0.10

  return (
    <group>
      {/* Web */}
      <mesh material={mat} castShadow>
        <boxGeometry args={[t, h, L]} />
      </mesh>
      {/* Top flange – right */}
      <mesh material={mat} position={[f / 2, h / 2 - t / 2, 0]} castShadow>
        <boxGeometry args={[f, t, L]} />
      </mesh>
      {/* Bottom flange – left (opposite side → Z shape) */}
      <mesh material={mat} position={[-f / 2, -(h / 2 - t / 2), 0]} castShadow>
        <boxGeometry args={[f, t, L]} />
      </mesh>
    </group>
  )
}

// ── Hex bolt ──────────────────────────────────────────────────────────────────
function HexBolt() {
  const mat = useMetal('#9eaab4', 0.28)

  return (
    <group>
      <mesh material={mat} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 0.42, 6]} />
      </mesh>
      {/* Hex head */}
      <mesh material={mat} position={[0, 0.26, 0]} castShadow>
        <cylinderGeometry args={[0.095, 0.095, 0.09, 6]} />
      </mesh>
      {/* Washer */}
      <mesh material={mat} position={[0, -0.22, 0]} castShadow>
        <cylinderGeometry args={[0.085, 0.085, 0.018, 24]} />
      </mesh>
    </group>
  )
}

// ── Orbit wrapper ─────────────────────────────────────────────────────────────
// outer <group> sets the orbit plane inclination + azimuth
// inner <group> moves along a circle of given radius at given speed
function OrbitObject({
  radius, speed, inclination, azimuth, phase,
  selfRotY = 0.010, selfRotX = 0.003, children,
}) {
  const objRef = useRef()

  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed + phase
    objRef.current.position.x = Math.cos(t) * radius
    objRef.current.position.z = Math.sin(t) * radius
    objRef.current.rotation.y += selfRotY
    objRef.current.rotation.x += selfRotX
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
      <ambientLight intensity={0.55} />
      <directionalLight position={[5, 9, 4]}  intensity={1.7} color="#ffffff" castShadow />
      <directionalLight position={[-4, 2, -3]} intensity={0.55} color="#b8ccff" />
      <pointLight       position={[0, 0, 2]}   intensity={0.3}  color="#e0eaff" />

      {/* 1 – Large corrugated sheet, slow, dominant left-right sweep */}
      <OrbitObject radius={3.2} speed={0.25} inclination={0.50} azimuth={0.0} phase={0.0} selfRotY={0.007}>
        <CorrugatedSheet width={1.45} height={0.60} />
      </OrbitObject>

      {/* 2 – Steel coil, medium speed, steeply inclined (top-bottom feel) */}
      <OrbitObject radius={2.6} speed={0.40} inclination={1.25} azimuth={1.05} phase={2.1} selfRotY={0.013} selfRotX={0.006}>
        <SteelCoil />
      </OrbitObject>

      {/* 3 – Smaller corrugated sheet, slow, opposite inclination */}
      <OrbitObject radius={3.5} speed={0.20} inclination={-0.65} azimuth={2.1} phase={4.0} selfRotY={0.005}>
        <CorrugatedSheet width={1.0} height={0.44} />
      </OrbitObject>

      {/* 4 – C-Purlin, medium speed */}
      <OrbitObject radius={2.85} speed={0.33} inclination={0.30} azimuth={3.6} phase={1.2} selfRotY={0.014} selfRotX={0.004}>
        <CPurlin />
      </OrbitObject>

      {/* 5 – Z-Purlin, similar plane offset by ~180° */}
      <OrbitObject radius={3.0} speed={0.30} inclination={-0.35} azimuth={1.8} phase={5.2} selfRotY={0.011}>
        <ZPurlin />
      </OrbitObject>

      {/* 6 – Hex bolt, small + fastest */}
      <OrbitObject radius={2.25} speed={0.55} inclination={-1.05} azimuth={0.9} phase={3.5} selfRotY={0.024} selfRotX={0.008}>
        <HexBolt />
      </OrbitObject>

      {/* 7 – Second steel coil, fills visual gap */}
      <OrbitObject radius={3.8} speed={0.18} inclination={0.80} azimuth={4.5} phase={6.0} selfRotY={0.009}>
        <SteelCoil />
      </OrbitObject>
    </>
  )
}

// ── Exported Canvas ───────────────────────────────────────────────────────────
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
