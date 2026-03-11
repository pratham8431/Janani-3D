/**
 * VentilatorScene.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Standalone Three.js Canvas rendering a procedural Turbo Air Ventilator.
 *
 * Three-part anatomy:
 *  1. Corrugated Base Plate   – sine-wave displaced PlaneGeometry
 *  2. Conical Neck / Stand    – CylinderGeometry frustum + flange rings
 *  3. Turbine Dome            – 18 curved vanes (TubeGeometry rotated around Y)
 *                              + bottom ring + top cap — spins continuously
 */

import { useRef, useMemo, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment } from '@react-three/drei'
import * as THREE from 'three'

// ─────────────────────────────────────────────────────────────────────────────
//  TURBO VENTILATOR – procedural 3D model
// ─────────────────────────────────────────────────────────────────────────────
function TurboVentilator() {
  const groupRef   = useRef()
  const turbineRef = useRef()
  const mousePos   = useRef({ x: 0, y: 0 })

  // Track mouse for tilt parallax
  useEffect(() => {
    const onMove = (e) => {
      mousePos.current.x = (e.clientX / window.innerWidth  - 0.5) * 2
      mousePos.current.y = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  // ── Materials ──────────────────────────────────────────────────────────────

  // Polished silver metal – for vanes, neck, rings
  const metalMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#cdd4dc',
    metalness: 0.94,
    roughness: 0.09,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 2.4,
  }), [])

  // Slightly matte for the base plate (galvanized look)
  const plateMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#b8c4cc',
    metalness: 0.72,
    roughness: 0.38,
    envMapIntensity: 1.0,
  }), [])

  // ── Geometry: Corrugated base plate ───────────────────────────────────────
  // PlaneGeometry with vertices displaced in Z to form sine-wave ridges
  const corrugatedGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(2.1, 1.85, 120, 8)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      // 6 corrugation cycles with sharp-ish trapezoidal profile
      const wave = Math.sin(x * Math.PI * 6)
      pos.setZ(i, wave * 0.058)
    }
    geo.computeVertexNormals()
    return geo
  }, [])

  // ── Geometry: Single vane tube (cloned + rotated for all 18 vanes) ────────
  // CubicBezierCurve3 tracing the S-curve path of one vane from base to apex.
  //   x  = radial distance from axis
  //   y  = vertical height (upward)
  const vaneGeo = useMemo(() => {
    const curve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(0.38, -0.20, 0),   // base of dome (outer rim)
      new THREE.Vector3(0.46,  0.06, 0),   // bulges slightly outward
      new THREE.Vector3(0.31,  0.30, 0),   // curves back inward
      new THREE.Vector3(0.055, 0.45, 0),   // arrives near the top axis
    )
    // Tube radius 0.018 with 6 radial segments → slightly flat cross-section
    return new THREE.TubeGeometry(curve, 28, 0.018, 6, false)
  }, [])

  const VANE_COUNT = 18

  // ── Animation ──────────────────────────────────────────────────────────────
  useFrame((state) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime

    // Gentle float
    groupRef.current.position.y = 0.15 + Math.sin(t * 0.55) * 0.065

    // Soft mouse tilt (lerped for smoothness)
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      mousePos.current.x * 0.32,
      0.035
    )
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      mousePos.current.y * 0.14,
      0.035
    )

    // Turbine dome spins continuously
    if (turbineRef.current) {
      turbineRef.current.rotation.y += 0.022
    }
  })

  return (
    <group ref={groupRef}>

      {/* ══════════════════════════════════════════════════════════════
          PART 3 – Corrugated Base Plate
          Rotated flat (horizontal). Sits at the bottom of the model.
      ══════════════════════════════════════════════════════════════ */}
      <mesh
        geometry={corrugatedGeo}
        material={plateMat}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -1.02, 0]}
        receiveShadow
        castShadow
      />

      {/* ══════════════════════════════════════════════════════════════
          PART 2 – Conical Neck / Stand
          Frustum + two flange rings (top and bottom)
      ══════════════════════════════════════════════════════════════ */}

      {/* Main frustum: wider at base, narrower at top */}
      <mesh material={metalMat} position={[0, -0.62, 0]} castShadow>
        <cylinderGeometry args={[0.21, 0.48, 0.50, 32]} />
      </mesh>

      {/* Bottom flange ring (sits on the base plate) */}
      <mesh material={metalMat} position={[0, -0.87, 0]}>
        <torusGeometry args={[0.47, 0.028, 12, 64]} />
      </mesh>

      {/* Top collar ring (transitions into turbine) */}
      <mesh material={metalMat} position={[0, -0.36, 0]}>
        <torusGeometry args={[0.22, 0.026, 12, 64]} />
      </mesh>

      {/* ══════════════════════════════════════════════════════════════
          PART 1 – Turbine Dome (spinning group)
          18 curved TubeMesh vanes + bottom ring + top cap
      ══════════════════════════════════════════════════════════════ */}
      <group ref={turbineRef} position={[0, -0.35, 0]}>

        {/* Bottom ring (outer rim of dome base) */}
        <mesh material={metalMat} position={[0, -0.02, 0]}>
          <torusGeometry args={[0.38, 0.028, 12, 64]} />
        </mesh>

        {/* 18 vanes – each is the same geometry rotated around Y axis */}
        {Array.from({ length: VANE_COUNT }, (_, i) => (
          <mesh
            key={i}
            geometry={vaneGeo}
            material={metalMat}
            rotation={[0, (i / VANE_COUNT) * Math.PI * 2, 0]}
            castShadow
          />
        ))}

        {/* Top cap stem (vertical cylinder) */}
        <mesh material={metalMat} position={[0, 0.43, 0]}>
          <cylinderGeometry args={[0.015, 0.034, 0.10, 12]} />
        </mesh>

        {/* Top cap sphere (rounded finial) */}
        <mesh material={metalMat} position={[0, 0.49, 0]}>
          <sphereGeometry args={[0.062, 22, 22]} />
        </mesh>

      </group>

      {/* ── Product accent lighting ── */}
      <pointLight color="#b0cce8" intensity={1.4} distance={5} position={[2.0, 2.0, 1.5]} />
      <pointLight color="#ffe0b0" intensity={0.35} distance={4} position={[-1.8, 0.5, 0.5]} />
    </group>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  EXPORTED CANVAS
//  alpha:true → transparent so white page background shows through
// ─────────────────────────────────────────────────────────────────────────────
export default function VentilatorScene() {
  return (
    <Canvas
      camera={{ fov: 42, near: 0.1, far: 50, position: [0, 0.3, 4.2] }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.18,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      shadows
      dpr={[1, 1.5]}
      style={{ background: 'transparent' }}
    >
      <Environment preset="studio" />
      <ambientLight intensity={0.75} />
      <directionalLight
        position={[4, 8, 4]}
        intensity={2.4}
        color="#ffffff"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-3, 2, -2]} intensity={0.55} color="#c8d8ff" />
      <TurboVentilator />
    </Canvas>
  )
}
