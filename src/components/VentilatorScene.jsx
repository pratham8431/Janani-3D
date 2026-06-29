/**
 * VentilatorScene.jsx  –  Wind-Driven Turbo Air Ventilator  v4
 * ─────────────────────────────────────────────────────────────────────────────
 * Key geometric improvements over v3
 *
 *  Blade spine    CubicBezierCurve3  P0(apex) → P1(shoulder) → P2(belly) → P3(base)
 *                 Creates the true S-curve / onion silhouette, not a hand-coded
 *                 lookup table.
 *
 *  Blade surface  2-D mesh (FIN_COLS × FIN_ROWS).  Each column is offset along
 *                 a PITCHED width direction so the blade appears aerodynamically
 *                 twisted (35° from tangential = wind-catching incidence angle).
 *
 *  Cup effect     Radial bow (FIN_BOW) is max at the blade's centreline and
 *                 zero at both edges → concave-toward-rotation cross-section.
 *
 *  Overlap        32 blades × FIN_HALF_W=0.058 → blades nearly overlap at the
 *                 equator, eliminating the see-through "wire cage" look.
 *
 *  Structure      Central shaft + bearing housing + bottom hub disc.
 *                 Three structural rings, each with 4 radial spoke arms, all
 *                 at radii derived directly from the same Bézier curve.
 *
 *  Material       MeshPhysicalMaterial  metalness=0.96  clearcoat=0.80
 *                 → spun-aluminium highlight character.
 */

import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment } from '@react-three/drei'
import * as THREE from 'three'

/* ── Adjustable constants ──────────────────────────────────────────────────── */
const SPIN_BASE   = 0.022   // calm-wind baseline
const GUST_A      = 0.018   // primary gust amplitude  (slow swell)
const GUST_F1     = 0.31    // primary gust frequency  (rad/s)
const GUST_A2     = 0.009   // secondary gust amplitude (faster flutter)
const GUST_F2     = 0.73    // secondary gust frequency
const N_FINS      = 32
const FIN_COLS    = 8      // vertices across blade width (8 cols = smooth cup)
const FIN_ROWS    = 52     // vertices along blade spine
const FIN_HALF_W  = 0.058  // blade half-width in tangential dir → 32 blades ≈ overlap
const FIN_BOW     = 0.040  // max radial (outward) bow at blade centre — the "cup"
const PITCH_DEG   = 35     // aerodynamic pitch: blade tilted 35° from horizontal
const FIN_H       = 1.02   // turbine dome height (metres in model units)
const SHAFT_R     = 0.040  // hub shaft radius

const FLASH_BOTTOM_Y = 0.04
const FLASH_H        = 0.30
const FLASH_R_BOT    = 0.40
const FLASH_R_TOP    = 0.28
const TURBINE_BASE_Y = FLASH_BOTTOM_Y + FLASH_H   // = 0.34

/* ── Blade spine — CatmullRomCurve3 (interpolates through every point) ──────── */
//
//  7-point profile matched to the real turbo-ventilator silhouette:
//   Crown  (P0→P2): dome opens smoothly from tight apex to peak width
//   Sides  (P2→P4): nearly straight, only 0.04 r-drop over 40% of height
//   Base   (P4→P6): sharp inward sweep to the collar
//
const BLADE_CURVE = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.04, FIN_H,         0),  // P0 — apex (tight at crown)
  new THREE.Vector3(0.38, FIN_H * 0.84,  0),  // P1 — dome begins opening
  new THREE.Vector3(0.54, FIN_H * 0.65,  0),  // P2 — peak width (upper-mid)
  new THREE.Vector3(0.52, FIN_H * 0.45,  0),  // P3 — near-straight upper side
  new THREE.Vector3(0.50, FIN_H * 0.25,  0),  // P4 — near-straight lower side
  new THREE.Vector3(0.36, FIN_H * 0.10,  0),  // P5 — base curve begins
  new THREE.Vector3(0.26, 0,             0),  // P6 — base collar
])

/* ── Radius-at-height lookup sampled from the Bézier ──────────────────────── */
const _SPINE_PTS = BLADE_CURVE.getPoints(300)   // Vector3[301]  x=r, y=h

function getRadiusAtHeight(targetY) {
  let best = _SPINE_PTS[0], minD = Infinity
  for (const pt of _SPINE_PTS) {
    const d = Math.abs(pt.y - targetY)
    if (d < minD) { minD = d; best = pt }
  }
  return best.x
}

/* ── Structural ring definitions (Y position + radius from curve) ──────────── */
const RING_DEFS = [
  { y: FIN_H * 0.04, r: getRadiusAtHeight(FIN_H * 0.04) + 0.015 }, // base hoop
  { y: FIN_H * 0.47, r: getRadiusAtHeight(FIN_H * 0.47) + 0.015 }, // equatorial
  { y: FIN_H * 0.77, r: getRadiusAtHeight(FIN_H * 0.77) + 0.015 }, // upper
]

/* ── Material helper ─────────────────────────────────────────────────────── */
function useMetal(hex, roughness = 0.20, clearcoat = 0.65) {
  return useMemo(
    () => new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(hex),
      metalness: 0.95,
      roughness,
      clearcoat,
      clearcoatRoughness: 0.12,
      envMapIntensity: 2.2,
    }),
    [hex, roughness, clearcoat],
  )
}

/* ── Blade geometry (2-D curved mesh, pitched + cupped) ───────────────────── */
//
//  For each spine sample i (0..FIN_ROWS):
//    spine[i].x = radius r,  spine[i].y = height y
//
//  For each cross-section column j (0..FIN_COLS):
//    s = j/FIN_COLS ∈ [0,1],  u = s−0.5 ∈ [−0.5, 0.5]
//    w = u × 2 × FIN_HALF_W                — distance along width direction
//
//    Pitched width direction (at θ=0):
//      Y-component = w × sin(PITCH)         — blade rises toward leading edge
//      Z-component = w × cos(PITCH)         — tangential offset
//
//    Cup (outward radial bow):
//      cup = FIN_BOW × (1 − 4u²)           — max at blade centre, 0 at edges
//
//    Vertex position = (r + cup,  y + w·sinP,  w·cosP)
//
//  After creation the blade lives at θ=0; each of the 32 fins is this same
//  geometry with a different Y-rotation applied at render time.
//
function useBladeGeo() {
  return useMemo(() => {
    const PITCH = PITCH_DEG * (Math.PI / 180)
    const sinP  = Math.sin(PITCH)   // 0.574
    const cosP  = Math.cos(PITCH)   // 0.819
    const C     = FIN_COLS
    const R     = FIN_ROWS

    const pos = []
    const idx = []

    const spine = BLADE_CURVE.getPoints(R)   // returns R+1 points

    for (let i = 0; i <= R; i++) {
      const { x: r, y } = spine[i]

      for (let j = 0; j <= C; j++) {
        const s   = j / C
        const u   = s - 0.5                      // −0.5 … 0.5
        const w   = u * 2 * FIN_HALF_W
        const cup = FIN_BOW * (1 - 4 * u * u)   // parabolic bowl

        pos.push(
          r + cup,      // X — radial (+ cup bow)
          y + w * sinP, // Y — height (+ pitch rise)
          w * cosP,     // Z — tangential
        )
      }
    }

    for (let i = 0; i < R; i++) {
      for (let j = 0; j < C; j++) {
        const a = i * (C + 1) + j
        const b = a + 1
        const c = a + (C + 1)
        const d = c + 1
        idx.push(a, c, b,   b, c, d)
      }
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    return geo
  }, [])
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  Part 1 – Corrugated Base Plate                                            */
/* ═══════════════════════════════════════════════════════════════════════════ */
function CorrugatedBase() {
  const mat = useMetal('#b0bcc4', 0.44, 0.20)
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(2.4, 2.0, 120, 8)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      // z = A · sin(k · x)   — standard corrugation
      p.setZ(i, Math.sin(p.getX(i) * Math.PI * 6.5) * 0.055)
    }
    g.computeVertexNormals()
    return g
  }, [])

  return (
    <mesh geometry={geo} material={mat} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
  )
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  Part 2 – Conical Flashing  (skirt / transition apron)                     */
/* ═══════════════════════════════════════════════════════════════════════════ */
function ConicalFlashing() {
  const coneMat = useMetal('#c8d4dc', 0.22, 0.52)
  const ringMat = useMetal('#a0acb4', 0.46, 0.28)
  const midY    = FLASH_BOTTOM_Y + FLASH_H / 2

  return (
    <group>
      {/* Frustum body — larger base radius → smaller top collar */}
      <mesh material={coneMat} position={[0, midY, 0]} castShadow>
        <cylinderGeometry args={[FLASH_R_TOP, FLASH_R_BOT, FLASH_H, 64, 1, false]} />
      </mesh>
      {/* Bottom skirt ring */}
      <mesh material={ringMat} position={[0, FLASH_BOTTOM_Y, 0]} castShadow>
        <torusGeometry args={[FLASH_R_BOT, 0.016, 10, 72]} />
      </mesh>
      {/* Top collar */}
      <mesh material={ringMat} position={[0, FLASH_BOTTOM_Y + FLASH_H, 0]} castShadow>
        <torusGeometry args={[FLASH_R_TOP, 0.013, 10, 72]} />
      </mesh>
    </group>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  Part 3 – Turbine Head  (the rotating whirlybird)                          */
/* ═══════════════════════════════════════════════════════════════════════════ */
function TurbineHead() {
  const ref = useRef()

  const hubMat = useMetal('#ccd8e4', 0.18, 0.72)
  const bladeMat = useMemo(
    () => new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#bccad6'),
      metalness: 0.96,
      roughness: 0.15,
      clearcoat: 0.82,
      clearcoatRoughness: 0.10,
      side: THREE.DoubleSide,
      envMapIntensity: 2.6,
      // Anisotropy: light streaks vertically along the vane length
      anisotropy: 1.0,
      anisotropyRotation: Math.PI / 2,
    }),
    [],
  )

  const bladeGeo = useBladeGeo()

  // Solid dome body — LatheGeometry spun from the blade spine curve.
  // Sits at ~94% of the spine radius so the vanes protrude visibly outward.
  // Capped at the top with a (0, FIN_H) point and closed at the base collar.
  const bodyGeo = useMemo(() => {
    const spine = BLADE_CURVE.getPoints(80)
    const pts = [
      new THREE.Vector2(0,             FIN_H + 0.006),   // top cap centre
      new THREE.Vector2(SHAFT_R,       FIN_H),            // apex ring around shaft
      ...spine.map(p => new THREE.Vector2(p.x * 0.94, p.y)),
      new THREE.Vector2(FLASH_R_TOP,   0),                // seat on base collar
    ]
    return new THREE.LatheGeometry(pts, 80)
  }, [])

  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.elapsedTime
    // Two overlapping sine waves → irregular wind-gust rhythm
    const gust = SPIN_BASE
      + Math.sin(t * GUST_F1) * GUST_A
      + Math.sin(t * GUST_F2) * GUST_A2
    ref.current.rotation.y += Math.max(0.004, gust)
  })

  return (
    <group ref={ref} position={[0, TURBINE_BASE_Y, 0]}>

      {/* ── Central hub shaft (prominent vertical axle column) ── */}
      <mesh material={hubMat} position={[0, FIN_H / 2, 0]} castShadow>
        <cylinderGeometry args={[SHAFT_R, SHAFT_R + 0.010, FIN_H, 28]} />
      </mesh>

      {/* ── Bearing housing collar near apex ── */}
      <mesh material={hubMat} position={[0, FIN_H * 0.88, 0]} castShadow>
        <cylinderGeometry args={[SHAFT_R + 0.026, SHAFT_R + 0.026, 0.050, 28]} />
      </mesh>

      {/* ── Bottom hub disc — seals against flashing collar ── */}
      <mesh material={hubMat} position={[0, 0.012, 0]} castShadow>
        <cylinderGeometry args={[FLASH_R_TOP - 0.005, FLASH_R_TOP + 0.004, 0.022, 56]} />
      </mesh>

      {/* ── Solid dome body (blades protrude from this surface) ── */}
      <mesh geometry={bodyGeo} material={hubMat} castShadow />

      {/* ── 32 S-curve pitched blades ── */}
      {Array.from({ length: N_FINS }, (_, i) => (
        <mesh
          key={i}
          geometry={bladeGeo}
          material={bladeMat}
          rotation={[0, (i / N_FINS) * Math.PI * 2, 0]}
          castShadow
        />
      ))}


      {/* ── Top dome cap (hemisphere) ── */}
      <mesh material={hubMat} position={[0, FIN_H, 0]} castShadow>
        <sphereGeometry args={[0.072, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>

      {/* ── Finial sphere at apex ── */}
      <mesh material={hubMat} position={[0, FIN_H + 0.072, 0]} castShadow>
        <sphereGeometry args={[0.026, 18, 12]} />
      </mesh>

      {/* ── Top-cap rivet ring — 16 rivets around the dome base ── */}
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2
        const r = 0.084   // just outside the dome sphere radius (0.072)
        return (
          <mesh key={`rtop-${i}`} material={hubMat}
            position={[Math.cos(a) * r, FIN_H - 0.008, Math.sin(a) * r]}
            castShadow
          >
            <cylinderGeometry args={[0.007, 0.007, 0.014, 8]} />
          </mesh>
        )
      })}

      {/* ── Bottom hub rivet ring — 24 rivets around the base hoop ── */}
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2
        const r = RING_DEFS[0].r   // matches the base structural ring radius
        return (
          <mesh key={`rbot-${i}`} material={hubMat}
            position={[Math.cos(a) * r, RING_DEFS[0].y + 0.018, Math.sin(a) * r]}
            castShadow
          >
            <cylinderGeometry args={[0.007, 0.007, 0.014, 8]} />
          </mesh>
        )
      })}

    </group>
  )
}

/* ── Named export — embed in any R3F scene (used by HeroScene) ────────────── */
export function TurboVentilator() {
  return (
    <>
      <CorrugatedBase />
      <ConicalFlashing />
      <TurbineHead />
    </>
  )
}

/* ── Scene wrapper — float + mouse parallax tilt ─────────────────────────── */
function SceneWrapper() {
  const groupRef = useRef()
  const tilt     = useRef([0, 0])

  useFrame(({ pointer, clock }) => {
    tilt.current[0] += (pointer.y * 0.16 - tilt.current[0]) * 0.06
    tilt.current[1] += (pointer.x * 0.20 - tilt.current[1]) * 0.06
    if (groupRef.current) {
      groupRef.current.rotation.x = 0.10 + tilt.current[0]
      groupRef.current.rotation.y = 0.45 + tilt.current[1]
      groupRef.current.position.y = -0.28 + Math.sin(clock.elapsedTime * 0.5) * 0.026
    }
  })

  return (
    <group ref={groupRef} rotation={[0.10, 0.45, 0]} position={[0, -0.28, 0]}>
      <TurboVentilator />
    </group>
  )
}

/* ── Default export — standalone transparent Canvas ─────────────────────── */
export default function VentilatorScene() {
  return (
    <Canvas
      camera={{ fov: 44, near: 0.1, far: 60, position: [0, 0.5, 3.4] }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.2,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      dpr={[1, 1.8]}
      shadows
      style={{ width: '100%', height: '100%', background: 'transparent' }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight
        position={[4, 8, 4]}
        intensity={2.4}
        color="#ffffff"
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[-3, 4, -2]} intensity={1.0} color="#c8daff" />
      <pointLight position={[0, 3, 2]} intensity={0.5} color="#f0f4ff" />
      <Environment preset="city" />
      <SceneWrapper />
    </Canvas>
  )
}
