/**
 * Experience.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * The entire Three.js 3D world rendered via @react-three/fiber.
 *
 * Architecture:
 *  • Fixed Canvas (background)  – stays pinned while the page scrolls
 *  • CameraRig              – reads scrollProgress (0-1) and drives camera Z
 *  • IndustrialBuilding     – procedural factory shed with pitched roofline
 *  • SteelCoil              – stacked torus rings simulating a steel coil roll
 *  • BoltField              – InstancedMesh of hex bolt shapes (high-FPS)
 *  • PurlinShapes           – wireframe structural steel section outlines
 *  • NebulaCloud            – coloured soft particles for colour grading
 *  • StarField              – 3 000 instanced points for depth
 */

import { useRef, useMemo, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
  Environment,
  Sparkles,
  Trail,
} from '@react-three/drei'
import * as THREE from 'three'
import { TurboVentilator } from './VentilatorScene'

// ─── Shared scroll state (written by App.js via ref) ─────────────────────────
export const scrollState = { progress: 0, phase: 0 }

// ─────────────────────────────────────────────────────────────────────────────
//  CAMERA RIG
//  Lerps camera position based on scroll progress
//  Phase 0 → camera at z=8  (hero)
//  Phase 1 → camera at z=2  (zoom-in)
//  Phase 2 → camera at x=-3, z=5 (features: scene shifts right)
// ─────────────────────────────────────────────────────────────────────────────
function CameraRig({ mousePos }) {
  const { camera } = useThree()

  useFrame(() => {
    const p = scrollState.progress          // 0 → 1

    // Camera Z path: 8 → 2.2 over scroll 0→0.5, then stays
    const targetZ = THREE.MathUtils.lerp(8, 2.2, Math.min(p * 2, 1))
    // Camera X: stays 0 until p>0.6, then shifts to -2.5
    const featurePhase = Math.max((p - 0.6) / 0.3, 0)
    const targetX = THREE.MathUtils.lerp(0, -2.5, Math.min(featurePhase, 1))
    const targetY = THREE.MathUtils.lerp(0.2, -0.3, Math.min(p * 1.5, 1))

    // Mouse parallax (subtle – max ±0.3)
    const mx = mousePos.current.x * 0.3
    const my = mousePos.current.y * 0.2

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX + mx, 0.04)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY + my, 0.04)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.05)
    camera.lookAt(targetX * 0.3, 0, 0)
  })

  return null
}

// ─────────────────────────────────────────────────────────────────────────────
//  INDUSTRIAL BUILDING  (procedural factory shed – no external GLTF needed)
//  Built from primitive box/ring shapes → MeshPhysicalMaterial for steel sheen
// ─────────────────────────────────────────────────────────────────────────────
function IndustrialBuilding({ mousePos, groupRef }) {

  // Structural steel – silver metallic
  const steelMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#b0bece',
    metalness: 0.75,
    roughness: 0.25,
    clearcoat: 0.5,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.2,
  }), [])

  // Colour-coated roof sheet – PPGL blue (iconic industrial colour)
  const roofMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#3a78d4',
    metalness: 0.5,
    roughness: 0.4,
    clearcoat: 0.6,
    clearcoatRoughness: 0.15,
    envMapIntensity: 0.9,
  }), [])

  // Wall panel – lighter steel white
  const wallMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#ccd8e6',
    metalness: 0.3,
    roughness: 0.5,
    envMapIntensity: 0.7,
  }), [])

  // Dark accent for door / openings
  const darkMat = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#080818',
  }), [])

  useFrame((state) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime
    const p = scrollState.progress

    // Very slow idle rotation – like examining the building
    groupRef.current.rotation.y = Math.sin(t * 0.18) * 0.12 + mousePos.current.x * 0.08
    groupRef.current.rotation.x = Math.sin(t * 0.12) * 0.025 + mousePos.current.y * 0.03

    // Phase 1: building scales up slightly as camera zooms in
    const zoomPhase = Math.min(p * 2.5, 1)
    const targetScale = THREE.MathUtils.lerp(
      1,
      1.6,
      zoomPhase > 0.8 ? 1 - (zoomPhase - 0.8) * 5 : zoomPhase
    )
    // Shrink + dim building as ventilator extracts (scroll 0.58 → 0.83)
    const extractFade = Math.min(Math.max((p - 0.58) / 0.25, 0), 1)
    const finalScale = targetScale * THREE.MathUtils.lerp(1.0, 0.50, extractFade * extractFade)
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(groupRef.current.scale.x, finalScale, 0.05)
    )

    // Phase 2: drift to the right so product cards can appear on the left
    const featureP = Math.max((p - 0.6) / 0.35, 0)
    const targetXOffset = THREE.MathUtils.lerp(0, 2.0, Math.min(featureP, 1))
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      targetXOffset,
      0.05
    )
  })

  return (
    <group ref={groupRef} position={[0, -0.25, 0]}>

      {/* ── Foundation / floor slab ── */}
      <mesh material={steelMat} position={[0, -0.85, 0]} receiveShadow>
        <boxGeometry args={[4.2, 0.08, 2.7]} />
      </mesh>

      {/* ── Front wall ── */}
      <mesh material={wallMat} position={[0, -0.15, 1.35]} castShadow>
        <boxGeometry args={[4.2, 1.4, 0.06]} />
      </mesh>

      {/* ── Back wall ── */}
      <mesh material={wallMat} position={[0, -0.15, -1.35]} castShadow>
        <boxGeometry args={[4.2, 1.4, 0.06]} />
      </mesh>

      {/* ── Left wall ── */}
      <mesh material={wallMat} position={[-2.1, -0.15, 0]} castShadow>
        <boxGeometry args={[0.06, 1.4, 2.7]} />
      </mesh>

      {/* ── Right wall ── */}
      <mesh material={wallMat} position={[2.1, -0.15, 0]} castShadow>
        <boxGeometry args={[0.06, 1.4, 2.7]} />
      </mesh>

      {/* ── Left roof panel (angled ~16°) ── */}
      <mesh material={roofMat} position={[-1.05, 0.72, 0]} rotation={[0, 0, -0.28]} castShadow>
        <boxGeometry args={[2.2, 0.07, 2.85]} />
      </mesh>

      {/* ── Right roof panel (angled ~16°) ── */}
      <mesh material={roofMat} position={[1.05, 0.72, 0]} rotation={[0, 0, 0.28]} castShadow>
        <boxGeometry args={[2.2, 0.07, 2.85]} />
      </mesh>

      {/* ── Ridge cap ── */}
      <mesh material={steelMat} position={[0, 1.02, 0]} castShadow>
        <boxGeometry args={[0.14, 0.14, 2.9]} />
      </mesh>

      {/* ── Structural columns – front face ── */}
      {[-1.8, 0, 1.8].map((x, i) => (
        <mesh key={`col-front-${i}`} material={steelMat} position={[x, -0.15, 1.35]} castShadow>
          <boxGeometry args={[0.07, 1.42, 0.07]} />
        </mesh>
      ))}

      {/* ── Structural columns – back face ── */}
      {[-1.8, 0, 1.8].map((x, i) => (
        <mesh key={`col-back-${i}`} material={steelMat} position={[x, -0.15, -1.35]} castShadow>
          <boxGeometry args={[0.07, 1.42, 0.07]} />
        </mesh>
      ))}

      {/* ── Door opening (front centre) ── */}
      <mesh material={darkMat} position={[0, -0.37, 1.38]}>
        <boxGeometry args={[0.65, 0.65, 0.04]} />
      </mesh>

      {/* ── Eave purlins (horizontal beams at roof edge) ── */}
      <mesh material={steelMat} position={[-2.1, 0.55, 0]} castShadow>
        <boxGeometry args={[0.07, 0.07, 2.7]} />
      </mesh>
      <mesh material={steelMat} position={[2.1, 0.55, 0]} castShadow>
        <boxGeometry args={[0.07, 0.07, 2.7]} />
      </mesh>

      {/* ── Building accent lights ── */}
      <pointLight color="#4f8ef7" intensity={1.0} distance={4} position={[0, 0.6, 1.0]} />
      <pointLight color="#22d3ee" intensity={0.5} distance={3} position={[0, 1.1, 0]} />
    </group>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  STEEL COIL  – stacked torus rings simulating a rolled steel coil
//  Replaces the Saturn-like planet
// ─────────────────────────────────────────────────────────────────────────────
function SteelCoil() {
  const groupRef = useRef()

  const coilMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#9ab0c8',
    metalness: 0.88,
    roughness: 0.12,
    clearcoat: 0.8,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.8,
  }), [])

  useFrame((state) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime
    const p = scrollState.progress

    groupRef.current.rotation.y += 0.004
    groupRef.current.rotation.x = Math.sin(t * 0.08) * 0.06

    // Drift away as user scrolls past hero
    const drift = Math.min(p * 2.5, 1)
    groupRef.current.position.x = THREE.MathUtils.lerp(-3.5, -8, drift)
    groupRef.current.position.y = THREE.MathUtils.lerp(-0.5, -2.5, drift)
    groupRef.current.position.z = THREE.MathUtils.lerp(-4, -14, drift)
    groupRef.current.scale.setScalar(THREE.MathUtils.lerp(1, 0.25, drift))
  })

  // 10 torus rings stacked to simulate a steel coil
  const rings = useMemo(() =>
    Array.from({ length: 10 }, (_, i) => ({
      y: (i - 4.5) * 0.22,
      radius: 1.1 + i * 0.008,
    }))
  , [])

  return (
    <group ref={groupRef} position={[-3.5, -0.5, -4]}>
      {rings.map((r, i) => (
        <mesh key={i} material={coilMat} position={[0, r.y, 0]} castShadow>
          <torusGeometry args={[r.radius, 0.09, 12, 80]} />
        </mesh>
      ))}
      {/* Inner core cylinder */}
      <mesh material={coilMat} castShadow>
        <cylinderGeometry args={[0.32, 0.32, 2.0, 24]} />
      </mesh>
      <pointLight color="#a0c0e0" intensity={1.2} distance={10} />
    </group>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  BOLT FIELD  – InstancedMesh of hex-bolt cylinder shapes (high FPS)
//  Replaces the asteroid field
// ─────────────────────────────────────────────────────────────────────────────
function BoltField() {
  const meshRef = useRef()
  const COUNT   = 90

  const { positions, rotations, scales, speeds } = useMemo(() => {
    const positions = []; const rotations = []; const scales = []; const speeds = []
    for (let i = 0; i < COUNT; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi   = Math.random() * Math.PI
      const r     = 4 + Math.random() * 12
      positions.push(
        r * Math.sin(phi) * Math.cos(theta),
        (Math.random() - 0.5) * 6,
        r * Math.sin(phi) * Math.sin(theta) - 5
      )
      rotations.push(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI)
      scales.push(0.05 + Math.random() * 0.14)
      speeds.push({ rot: (Math.random() - 0.5) * 0.007, drift: Math.random() * 0.002 })
    }
    return { positions, rotations, scales, speeds }
  }, [])

  useEffect(() => {
    if (!meshRef.current) return
    const mat4 = new THREE.Matrix4()
    const quat = new THREE.Quaternion()
    const pos  = new THREE.Vector3()
    const scl  = new THREE.Vector3()
    for (let i = 0; i < COUNT; i++) {
      pos.set(positions[i*3], positions[i*3+1], positions[i*3+2])
      quat.setFromEuler(new THREE.Euler(rotations[i*3], rotations[i*3+1], rotations[i*3+2]))
      scl.setScalar(scales[i])
      mat4.compose(pos, quat, scl)
      meshRef.current.setMatrixAt(i, mat4)
    }
    meshRef.current.instanceMatrix.needsUpdate = true
  }, [positions, rotations, scales])

  useFrame(() => {
    if (!meshRef.current) return
    const p = scrollState.progress
    const mat4 = new THREE.Matrix4()
    const quat = new THREE.Quaternion()
    const pos  = new THREE.Vector3()
    const scl  = new THREE.Vector3()
    const euler = new THREE.Euler()

    for (let i = 0; i < COUNT; i++) {
      meshRef.current.getMatrixAt(i, mat4)
      mat4.decompose(pos, quat, scl)

      euler.setFromQuaternion(quat)
      euler.y += speeds[i].rot
      euler.x += speeds[i].rot * 0.6

      pos.z += speeds[i].drift + p * 0.012
      if (pos.z > 5) pos.z = -18

      quat.setFromEuler(euler)
      mat4.compose(pos, quat, scl)
      meshRef.current.setMatrixAt(i, mat4)
    }
    meshRef.current.instanceMatrix.needsUpdate = true
  })

  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#3a4a5a',
    metalness: 0.92,
    roughness: 0.18,
    envMapIntensity: 1.3,
  }), [])

  return (
    <instancedMesh ref={meshRef} args={[null, null, COUNT]} castShadow material={mat}>
      {/* 6-sided cylinder → hex bolt shape */}
      <cylinderGeometry args={[0.5, 0.5, 1.4, 6]} />
    </instancedMesh>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  PURLIN SHAPES  – wireframe structural steel section outlines
//  Replaces the geometric wireframe shapes
// ─────────────────────────────────────────────────────────────────────────────
function PurlinShapes() {
  const shapes = useRef([])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const p = scrollState.progress
    shapes.current.forEach((mesh, i) => {
      if (!mesh) return
      mesh.rotation.x = t * (0.05 + i * 0.015)
      mesh.rotation.y = t * (0.035 + i * 0.012)
      mesh.position.z = Math.sin(t * 0.1 + i) - p * 3
    })
  })

  const edgeMat = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#3a6fd4',
    wireframe: true,
    transparent: true,
    opacity: 0.18,
  }), [])

  // Mix of C-purlin approximations (tall thin boxes) and hollow octahedrons
  const data = [
    { pos: [-5.5, 1.5, -3],  geo: <boxGeometry args={[0.12, 1.8, 0.7]} /> },
    { pos: [4.5, -1.0, -5],  geo: <boxGeometry args={[1.8, 0.12, 0.7]} /> },
    { pos: [2.0, 2.2, -8],   geo: <octahedronGeometry args={[1.1, 0]} />  },
    { pos: [-3.5, -2.5, -6], geo: <boxGeometry args={[0.12, 1.4, 0.6]} /> },
  ]

  return (
    <>
      {data.map((d, i) => (
        <mesh
          key={i}
          ref={el => shapes.current[i] = el}
          position={d.pos}
          material={edgeMat}
        >
          {d.geo}
        </mesh>
      ))}
    </>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  NEBULA / GLOW PARTICLES  – soft coloured clouds (unchanged)
// ─────────────────────────────────────────────────────────────────────────────
function NebulaCloud({ position, color, size }) {
  const meshRef = useRef()
  useFrame((state) => {
    if (!meshRef.current) return
    meshRef.current.material.opacity = 0.06 + Math.sin(state.clock.elapsedTime * 0.4) * 0.02
  })
  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[size, 8, 8]} />
      <meshBasicMaterial color={color} transparent opacity={0.07} side={THREE.BackSide} depthWrite={false} />
    </mesh>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  STEEL BEAM STREAK  – a metallic beam streaking across the scene
//  Replaces the comet trail
// ─────────────────────────────────────────────────────────────────────────────
function SteelBeam() {
  const ref = useRef()
  const start = useMemo(() => new THREE.Vector3(-12, 4, -10), [])
  const end   = useMemo(() => new THREE.Vector3(8, -3, 2), [])

  useFrame((state) => {
    if (!ref.current) return
    const t = (state.clock.elapsedTime * 0.22) % 1
    ref.current.position.lerpVectors(start, end, t)
  })

  return (
    <Trail width={0.06} length={7} color="#a0b8d0" attenuation={t => t * t}>
      <mesh ref={ref}>
        <boxGeometry args={[0.14, 0.1, 0.35]} />
        <meshPhysicalMaterial color="#c8d8e8" metalness={0.92} roughness={0.08} />
      </mesh>
    </Trail>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  EXTRACTION VENTILATOR
//  Lives at scene root so it can break free of the building group.
//
//  Phase 0  (scroll < 0.58)  : sits on the factory ridge cap, tracks the
//                               building group's world transform every frame.
//  Phase 1  (scroll 0.58→0.83): flies toward camera centre, scales up to hero.
//  Smoothstep easing on the transition keeps it from snapping.
// ─────────────────────────────────────────────────────────────────────────────
function ExtractionVentilator({ buildingRef }) {
  const ref  = useRef()
  const _tmp = useMemo(() => new THREE.Vector3(), [])

  useFrame(() => {
    if (!ref.current || !buildingRef.current) return

    const p   = scrollState.progress
    const raw = Math.max((p - 0.58) / 0.25, 0)
    const t   = Math.min(raw, 1)
    const e   = t * t * (3 - 2 * t)   // smoothstep

    if (e < 0.01) {
      // ── Track ridge cap in world space ──────────────────────────────────
      // Ridge cap local position inside the building group is [0, 1.02, 0]
      _tmp.set(0, 1.02, 0)
      buildingRef.current.localToWorld(_tmp)
      ref.current.position.copy(_tmp)
      ref.current.rotation.y = buildingRef.current.rotation.y
      ref.current.scale.setScalar(0.18)
    } else {
      // ── Fly toward camera centre ─────────────────────────────────────────
      const LF = 0.055   // lerp factor (smooth deceleration)
      ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x,  0.0,  LF)
      ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, -0.15, LF)
      ref.current.position.z = THREE.MathUtils.lerp(ref.current.position.z,  2.2,  LF)
      // Rotate back to neutral while flying in
      ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y,  0.0,  0.04)
      // Scale from rooftop-tiny (0.18) up to hero size (0.72)
      const tgtScale = THREE.MathUtils.lerp(0.18, 0.72, e)
      ref.current.scale.setScalar(
        THREE.MathUtils.lerp(ref.current.scale.x, tgtScale, LF)
      )
    }
  })

  return (
    <group ref={ref}>
      <TurboVentilator />
    </group>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  MAIN SCENE CONTENTS
// ─────────────────────────────────────────────────────────────────────────────
function SceneContents({ mousePos }) {
  const buildingRef = useRef()
  return (
    <>
      {/* ── Environment (baked HDR for reflections) ── */}
      <Environment preset="city" />

      {/* ── Lighting – brighter for white background ── */}
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[5, 8, 3]}
        intensity={1.8}
        color="#ffffff"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-5, -3, -5]} intensity={0.6} color="#dde8ff" />
      <pointLight position={[0, 5, 5]} color="#4f8ef7" intensity={0.8} distance={20} />

      {/* ── Purlin wireframe outlines ── */}
      <PurlinShapes />

      {/* ── Bolt field (instanced – high FPS) ── */}
      <BoltField />

      {/* ── Sparkles (metal dust particles – dark for white bg) ── */}
      <Sparkles count={120} size={0.8} scale={[20, 10, 15]} speed={0.2} color="#6080a8" opacity={0.4} />

      {/* ── Steel beam streak ── */}
      <SteelBeam />

      {/* ── Steel coil ── */}
      <SteelCoil />

      {/* ── Industrial Building ── */}
      <IndustrialBuilding mousePos={mousePos} groupRef={buildingRef} />

      {/* ── Ventilator: sits on ridge, then extracts toward camera on scroll ── */}
      <ExtractionVentilator buildingRef={buildingRef} />

      {/* ── Camera Rig (no DOM element) ── */}
      <CameraRig mousePos={mousePos} />
    </>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  EXPORTED: Experience
//  The <Canvas> is position:fixed so it stays behind the scrolling overlay
// ─────────────────────────────────────────────────────────────────────────────
export default function Experience({ mousePos }) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        background: 'radial-gradient(ellipse at 35% 40%, #e8eef8 0%, #f5f7fc 55%, #ffffff 100%)',
      }}
    >
      <Canvas
        camera={{ fov: 55, near: 0.1, far: 200, position: [0, 0.2, 8] }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        shadows
        dpr={[1, 1.5]}
      >
        <SceneContents mousePos={mousePos} />
      </Canvas>
    </div>
  )
}
