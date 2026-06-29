/**
 * Overlay.jsx  –  Light / White Theme
 */

import { useEffect, useRef, useState, useMemo } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, OrbitControls } from '@react-three/drei'
import HeroScene from './HeroScene'
import { CorrugatedSheet, CPurlin, ZPurlin, HexBolt } from './HeroScene'
import { TurboVentilator } from './VentilatorScene'

// ─── Badge ────────────────────────────────────────────────────────────────────
function Badge({ children, color = 'blue' }) {
  const colors = {
    blue:   'bg-blue-50 border-blue-200 text-blue-600',
    violet: 'bg-violet-50 border-violet-200 text-violet-600',
    cyan:   'bg-cyan-50 border-cyan-200 text-cyan-600',
    amber:  'bg-amber-50 border-amber-200 text-amber-600',
  }
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${colors[color]}`}>
      {children}
    </span>
  )
}

// ─── Product 3D Canvas ──────────────────────────────────────────────────────
function SpinningModel({ children }) {
  const ref = useRef()
  useFrame(() => { if (ref.current) ref.current.rotation.y += 0.007 })
  return <group ref={ref}>{children}</group>
}

// Maps each product number to the right 3D model + camera
function ProductCanvas({ num }) {
  const configs = {
    '01': { cam:[0,0.1,2.6], model:<CorrugatedSheet width={1.2} height={0.5}/> },
    '02': { cam:[0.3,0.1,1.8], model:<CPurlin /> },
    '03': { cam:[0,0.1,2.2], model:<CorrugatedSheet width={1.0} height={0.42}/> },
    '04': { cam:[0.3,0,1.8], model:<ZPurlin /> },
    '05': { cam:[0,0.1,2.6], model:<CorrugatedSheet width={1.1} height={0.46}/> },
    '06': { cam:[0,0,2.8], model:<group scale={0.55} position={[0,-0.3,0]}><TurboVentilator /></group> },
  }
  const { cam, model } = configs[num] || configs['01']
  return (
    <Canvas
      camera={{ fov:42, position:cam }}
      gl={{ antialias:true, alpha:true, powerPreference:'low-power' }}
      style={{ width:'100%', height:'100%' }}
      dpr={[1,1.2]}
    >
      <ambientLight intensity={0.65} />
      <directionalLight position={[4,8,4]} intensity={2.0} color="#ffffff" />
      <directionalLight position={[-3,2,-3]} intensity={0.5} color="#b8ccff" />
      <pointLight position={[0,2,2]} intensity={0.3} color="#e0eaff" />
      <Environment preset="warehouse" />
      <SpinningModel>{model}</SpinningModel>
    </Canvas>
  )
}


// ─── Product Card ─────────────────────────────────────────────────────────────
function ProductCard({ number, title, isKeyProduct, shortDesc, variants, fullDesc, specs, applications, availableFrom, color = 'blue', delay = 0 }) {
  const ref = useRef()
  const [visible, setVisible] = useState(false)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setVisible(true)
    }, { threshold: 0.08 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  const ACCENT = { blue:'#3b82f6', violet:'#8b5cf6', cyan:'#06b6d4' }
  const BG     = { blue:'linear-gradient(135deg,#eff6ff,#dbeafe)', violet:'linear-gradient(135deg,#f5f3ff,#ede9fe)', cyan:'linear-gradient(135deg,#ecfeff,#cffafe)' }
  const accent = ACCENT[color]

  return (
    <div
      ref={ref}
      style={{
        height: 300, borderRadius: 18, overflow:'hidden', cursor:'pointer', position:'relative',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(24px)',
        transitionDelay: `${delay}ms`,
        boxShadow: hovered ? `0 20px 60px rgba(0,0,0,0.13),0 0 0 1.5px ${accent}55` : '0 2px 16px rgba(0,0,0,0.06)',
        transition:'opacity 0.7s ease, transform 0.7s ease, box-shadow 0.4s ease',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={{
        display:'grid',
        gridTemplateColumns: hovered ? '38% 62%' : '100% 0%',
        transition:'grid-template-columns 0.55s cubic-bezier(0.22,1,0.36,1)',
        height:'100%',
      }}>

        {/* ── Visual panel ── */}
        <div style={{ background: BG[color], position:'relative', overflow:'hidden', minWidth:0 }}>
          <ProductCanvas num={number} />
          <div style={{ position:'absolute', bottom:0, left:0, right:0, padding:'12px 16px', background:'linear-gradient(to top,rgba(255,255,255,0.92),transparent)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:6 }}>
              <span style={{ fontFamily:'Sora,sans-serif', fontWeight:900, fontSize:26, color:accent, opacity:.22, lineHeight:1 }}>{number}</span>
              {isKeyProduct && <span style={{ fontSize:9, background:'#fef3c7', color:'#d97706', padding:'2px 7px', borderRadius:20, fontWeight:700 }}>★ Key</span>}
            </div>
            <p style={{ fontFamily:'Sora,sans-serif', fontWeight:700, fontSize:12, color:'#0f172a', lineHeight:1.3, marginTop:2, opacity: hovered ? 0 : 1, transition:'opacity 0.2s ease', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {title}
            </p>
          </div>
        </div>

        {/* ── Info panel ── */}
        <div style={{ background:'#fff', borderLeft:'1px solid rgba(0,0,0,0.06)', overflow:'hidden', minWidth:0 }}>
          <div style={{
            padding:'16px 14px', height:'100%', display:'flex', flexDirection:'column',
            opacity: hovered ? 1 : 0,
            transform: hovered ? 'translateX(0)' : 'translateX(14px)',
            transition:'opacity 0.3s ease 0.18s, transform 0.3s ease 0.18s',
          }}>
            <h3 style={{ fontFamily:'Sora,sans-serif', fontWeight:700, fontSize:12, color:'#0f172a', lineHeight:1.35, marginBottom:5 }}>
              {title}
            </h3>
            <p style={{ fontFamily:'Inter,sans-serif', fontSize:11, color:'#64748b', lineHeight:1.55, marginBottom:9, flexShrink:0 }}>
              {shortDesc}
            </p>
            <p style={{ fontFamily:'Sora,sans-serif', fontSize:9, fontWeight:700, color:'#94a3b8', letterSpacing:'.1em', textTransform:'uppercase', marginBottom:5 }}>Key Specs</p>
            <ul style={{ listStyle:'none', margin:0, padding:0, marginBottom:8 }}>
              {specs.slice(0,4).map((s,i) => (
                <li key={i} style={{ fontFamily:'Inter,sans-serif', fontSize:10.5, color:'#475569', display:'flex', gap:6, marginBottom:3, lineHeight:1.4 }}>
                  <span style={{ color:accent, fontWeight:700, flexShrink:0 }}>·</span>{s}
                </li>
              ))}
            </ul>
            <div style={{ display:'flex', flexWrap:'wrap', gap:3, marginBottom:'auto' }}>
              {applications.slice(0,4).map(a => (
                <span key={a} style={{ fontFamily:'Inter,sans-serif', fontSize:9.5, color:'#64748b', background:'#f1f5f9', padding:'2px 7px', borderRadius:6, border:'1px solid #e2e8f0' }}>{a}</span>
              ))}
            </div>
            <a href="#contact" style={{ display:'block', textAlign:'center', padding:'8px 0', background:`linear-gradient(135deg,${accent},#8b5cf6)`, color:'#fff', borderRadius:10, fontFamily:'Sora,sans-serif', fontSize:11, fontWeight:700, textDecoration:'none', marginTop:10 }}>
              Get a Quote →
            </a>
          </div>
        </div>

      </div>
    </div>
  )
}

// ─── FAQ Item ─────────────────────────────────────────────────────────────────
function FAQItem({ question, answer, isOpen, onToggle }) {
  return (
    <div className="border-b border-slate-100">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between py-5 text-left gap-6 group"
      >
        <span className="text-slate-700 group-hover:text-slate-900 font-sora font-semibold text-sm leading-snug transition-colors">
          {question}
        </span>
        <span className={`text-blue-400 text-2xl font-light flex-shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`}>
          +
        </span>
      </button>
      <div className={`overflow-hidden transition-all duration-300 ease-out ${isOpen ? 'max-h-60 pb-5' : 'max-h-0'}`}>
        <p className="text-sm text-slate-500 font-inter leading-relaxed">{answer}</p>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  NAVBAR
// ─────────────────────────────────────────────────────────────────────────────
function Navbar({ scrolled }) {
  return (
    <nav
      className={`
        fixed top-0 left-0 right-0 z-50
        flex items-center justify-between
        px-6 md:px-10 h-16
        transition-all duration-500
        ${scrolled
          ? 'bg-white/92 backdrop-blur-xl border-b border-slate-200 shadow-sm'
          : 'bg-white/60 backdrop-blur-md'
        }
      `}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 9.5V20h14V9.5" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 20v-5h6v5" />
          </svg>
        </div>
        <div className="flex flex-col leading-none">
          <span className="font-black text-base text-slate-900 font-sora tracking-tight">JANANI</span>
          <span className="text-[9px] text-slate-400 font-inter tracking-widest uppercase">Industries</span>
        </div>
      </div>

      {/* Center links */}
      <div className="hidden md:flex items-center gap-1">
        {['Products', 'About', 'Partners', 'Contact'].map(link => (
          <a
            key={link}
            href="#"
            className="px-4 py-2 text-sm text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-all duration-200 font-inter"
          >
            {link}
          </a>
        ))}
      </div>

      {/* CTA */}
      <a
        href="#"
        className="relative inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold font-sora text-white overflow-hidden group"
        style={{ background: 'linear-gradient(135deg, #4f8ef7 0%, #8b5cf6 100%)' }}
      >
        <span className="relative z-10">Get a Quote</span>
        <svg className="w-3.5 h-3.5 relative z-10 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
        </svg>
        <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
      </a>
    </nav>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  HERO SECTION
// ─────────────────────────────────────────────────────────────────────────────
function HeroSection() {
  return (
    <section
      className="relative h-screen flex flex-col items-center justify-center text-center px-6 overflow-hidden"
      style={{ zIndex: 10 }}
    >
      {/* ── 3D orbiting objects behind text ────────────────────────────────── */}
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <HeroScene />
      </div>

      {/* ── Text content ───────────────────────────────────────────────────── */}
      <div className="relative flex flex-col items-center" style={{ zIndex: 2 }}>
        {/* Eyebrow */}
        <div className="mb-6 opacity-0 animate-[fadeUp_0.8s_0.2s_ease_forwards]">
          <div className="inline-flex items-center gap-2 flex-wrap justify-center">
            <Badge color="blue">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              Roofing Sheet Supplier in Gujarat
            </Badge>
            <span className="hidden sm:flex items-center gap-2 text-xs text-slate-400 font-inter">
              <span>·</span> PPGL/PPGI
              <span>·</span> Purlins
              <span>·</span> Deck Sheets
            </span>
          </div>
        </div>

        {/* H1 */}
        <h1
          className="font-sora font-black text-slate-900 leading-[1.05] mb-6 opacity-0 animate-[fadeUp_0.8s_0.4s_ease_forwards] max-w-4xl"
          style={{ fontSize: 'clamp(1.6rem, 4.5vw, 3.8rem)' }}
        >
          Industrial Roofing Sheets &{' '}
          <span
            style={{
              background: 'linear-gradient(135deg, #4f8ef7 0%, #8b5cf6 50%, #22d3ee 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Hardware Supplier
          </span>
          {' '}in Gujarat
        </h1>

        {/* Subtext */}
        <p className="max-w-2xl text-base text-slate-500 font-inter leading-relaxed mb-10 opacity-0 animate-[fadeUp_0.8s_0.6s_ease_forwards]">
          Janani Industries supplies PPGL/PPGI roofing sheets, C&amp;Z purlins, deck sheets,
          UPVC, polycarbonate/FRP sheets, turbo ventilators, SDS fasteners and roofing
          accessories across Ankleshwar, Bharuch, Surat, Vapi and all over India. Get fast
          quotations for industrial, commercial and residential projects.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-3 opacity-0 animate-[fadeUp_0.8s_0.8s_ease_forwards]">
          <a
            href="#products"
            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl text-sm font-bold font-sora text-slate-700 border border-slate-300 hover:border-slate-400 hover:bg-slate-50 transition-all duration-200"
          >
            <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5M5 9.5V20h14V9.5M9 20v-5h6v5" />
            </svg>
            Explore Products
          </a>
          <a
            href="#contact"
            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl text-sm font-bold font-sora text-white"
            style={{ background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)' }}
          >
            Get a Quote
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </a>
        </div>
      </div>

      {/* Scroll hint */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-0 animate-[fadeUp_0.8s_1.2s_ease_forwards]" style={{ zIndex: 2 }}>
        <span className="text-[10px] text-slate-400 font-inter tracking-[0.3em] uppercase">Scroll</span>
        <div className="w-5 h-8 rounded-full border border-slate-300 flex items-start justify-center p-1.5">
          <div className="w-1 h-1.5 bg-slate-400 rounded-full animate-bounce" />
        </div>
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  TRANSITION STATEMENT
//  Effects: cursor-tracking glow · char stagger entrance · shimmer colored words
// ─────────────────────────────────────────────────────────────────────────────
// ─── SplitWords: wraps each word in nowrap container ────────────────────────
function SplitWords({ text, baseDelay, visible }) {
  const words = text.trimEnd().split(' ')
  let gIdx = 0
  return (
    <>
      {words.map((word, wi) => {
        const start = gIdx
        gIdx += word.length + 1
        return (
          <span key={wi} style={{ display:'inline-block', whiteSpace:'nowrap' }}>
            {word.split('').map((ch, ci) => (
              <span
                key={ci}
                style={{
                  display:'inline-block',
                  opacity: visible ? 1 : 0,
                  transform: visible ? 'translateY(0)' : 'translateY(52px)',
                  transition:`opacity 0.5s ease ${baseDelay+(start+ci)*26}ms,transform 0.6s cubic-bezier(0.22,1,0.36,1) ${baseDelay+(start+ci)*26}ms`,
                }}
              >{ch}</span>
            ))}
            {wi < words.length-1 && <span style={{ display:'inline-block' }}>&nbsp;</span>}
          </span>
        )
      })}
      {text.endsWith(' ') && <span style={{ display:'inline-block' }}>&nbsp;</span>}
    </>
  )
}

// ─── Clay material factory (for BuildingScene) ─────────────────────────────
function useClay(color = '#EBEBEB', roughness = 0.82, metalness = 0.05) {
  return useMemo(
    () => new THREE.MeshStandardMaterial({ color, roughness, metalness }),
    [color, roughness, metalness],
  )
}

function ClayFoundation() {
  const mat  = useClay('#CCC4B8', 0.88, 0.02)  // warm concrete
  const mat2 = useClay('#C4BDB0', 0.90, 0.02)
  return (
    <group>
      <mesh receiveShadow position={[0,-0.08,0]} material={mat}><boxGeometry args={[9.0,0.16,7.0]}/></mesh>
      <mesh receiveShadow position={[0,-0.18,0]} material={mat2}><boxGeometry args={[9.6,0.12,7.6]}/></mesh>
    </group>
  )
}

function ClaySawtoothBuilding({ position=[0,0,0] }) {
  const wallMat  = useClay('#F2EDE4', 0.80, 0.04)  // warm cream
  const roofMat  = useMemo(() => new THREE.MeshStandardMaterial({
    color:'#D8D4CC', roughness:0.65, metalness:0.12,
    polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2,
  }), [])
  const ridgeMat = useMemo(() => new THREE.MeshStandardMaterial({ color:'#A0A8B4', roughness:0.45, metalness:0.55 }), [])
  const glazeMat = useMemo(() => new THREE.MeshStandardMaterial({ color:'#7AAEC8', roughness:0.25, metalness:0.35, envMapIntensity:1.6 }), [])

  const roofGeo = useMemo(() => {
    const W=3.2, D=3.8, bays=3, bayW=W/bays
    const verts=[], idx=[]
    for (let b=0;b<bays;b++) {
      const x0=-W/2+b*bayW, x1=x0+bayW*0.72, x2=x0+bayW
      const yTop=0.70, y1=0.55
      const base=verts.length/3
      verts.push(x0,0,0, x1,yTop,0, x2,y1,0, x2,0,0)
      verts.push(x0,0,D, x1,yTop,D, x2,y1,D, x2,0,D)
      idx.push(base,base+1,base+5, base,base+5,base+4)
      idx.push(base+1,base+2,base+6, base+1,base+6,base+5)
      idx.push(base,base+4,base+7, base,base+7,base+3)
      idx.push(base+2,base+3,base+7, base+2,base+7,base+6)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }, [])

  return (
    <group position={position}>
      <mesh castShadow receiveShadow material={wallMat}><boxGeometry args={[3.2,1.10,3.8]}/></mesh>
      {/* 0.58 instead of 0.55 — lifts roof 30mm clear of wall top to prevent z-fight */}
      <mesh castShadow geometry={roofGeo} material={roofMat} position={[0,0.58,-1.9]}/>
      {[0,1,2].map(i=>(
        <mesh key={i} castShadow material={ridgeMat}
          position={[-1.6+i*(3.2/3)+(3.2/3)*0.72, 0.58+0.70+0.04, 0]}>
          <boxGeometry args={[0.06,0.08,3.82]}/>
        </mesh>
      ))}
      {[0,1,2].map(i=>(
        <mesh key={i} castShadow material={glazeMat}
          position={[-1.6+i*(3.2/3)+(3.2/3)*0.72-0.04, 0.58+0.35, 0]}
          rotation={[0,0,Math.atan2(0.70,(3.2/3)*0.28)]}>
          <boxGeometry args={[0.01,0.48,3.80]}/>
        </mesh>
      ))}
    </group>
  )
}

function ClayShed({ position=[0,0,0] }) {
  const wallMat  = useClay('#E8ECF0', 0.75, 0.06)  // cool blue-grey
  const roofMat  = useMemo(() => new THREE.MeshStandardMaterial({ color:'#B8C8D4', roughness:0.50, metalness:0.38, envMapIntensity:1.2 }), [])
  const ridgeMat = useMemo(() => new THREE.MeshStandardMaterial({ color:'#8AAABF', roughness:0.35, metalness:0.60 }), [])
  const slabMat  = useClay('#D4CFC8', 0.90, 0.02)  // warm concrete

  const shedWallGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(4.0,1.2,80,4)
    const pos = g.attributes.position
    for (let i=0;i<pos.count;i++) pos.setZ(i, Math.sin(pos.getX(i)*Math.PI*11)*0.028)
    g.computeVertexNormals()
    return g
  }, [])

  return (
    <group position={position}>
      <mesh receiveShadow material={slabMat}><boxGeometry args={[4.0,0.10,2.8]}/></mesh>
      {/* y=0.72 raises bottom to 0.72-0.6=0.12, clear of slab top at 0.05; z=±1.36 avoids end-wall edges */}
      <mesh castShadow geometry={shedWallGeo} material={wallMat} position={[0,0.72,1.36]}/>
      <mesh castShadow geometry={shedWallGeo} material={wallMat} position={[0,0.72,-1.36]} rotation={[0,Math.PI,0]}/>
      <mesh castShadow material={wallMat} position={[-2.0,0.65,0]}><boxGeometry args={[0.06,1.30,2.72]}/></mesh>
      <mesh castShadow material={wallMat} position={[ 2.0,0.65,0]}><boxGeometry args={[0.06,1.30,2.72]}/></mesh>
      <mesh castShadow material={roofMat} position={[-0.7,1.26,0]} rotation={[0,0,-0.38]}><boxGeometry args={[1.52,0.06,2.84]}/></mesh>
      <mesh castShadow material={roofMat} position={[ 0.7,1.26,0]} rotation={[0,0, 0.38]}><boxGeometry args={[1.52,0.06,2.84]}/></mesh>
      <mesh castShadow material={ridgeMat} position={[0,1.44,0]}><boxGeometry args={[0.10,0.10,2.88]}/></mesh>
    </group>
  )
}

function ClaySilo({ position=[0,0,0], height=2.8, radius=0.46 }) {
  const bodyMat  = useClay('#EDE8DC', 0.78, 0.06)  // warm cream
  // accent rings: steel blue, metallic
  const ringMat  = useMemo(() => new THREE.MeshStandardMaterial({ color:'#4A7FA0', roughness:0.28, metalness:0.72, envMapIntensity:1.8 }), [])
  const capMat   = useMemo(() => new THREE.MeshStandardMaterial({ color:'#C0CAD4', roughness:0.50, metalness:0.40 }), [])
  const skirtMat = useClay('#D8D4CC', 0.82, 0.04)
  const rings = useMemo(() => { const r=[]; for(let y=0.3;y<height-0.5;y+=0.45) r.push(y); return r }, [height])
  return (
    <group position={position}>
      <mesh castShadow receiveShadow material={bodyMat} position={[0,height/2,0]}><cylinderGeometry args={[radius,radius*1.04,height,32]}/></mesh>
      {rings.map((y,i)=>(
        <mesh key={i} castShadow material={ringMat} position={[0,y,0]}><torusGeometry args={[radius+0.01,0.025,8,32]}/></mesh>
      ))}
      <mesh castShadow material={capMat} position={[0,height+0.28,0]}><coneGeometry args={[radius+0.06,0.56,32]}/></mesh>
      <mesh castShadow material={skirtMat} position={[0,0.22,0]}><cylinderGeometry args={[radius*1.08,radius*1.14,0.44,32]}/></mesh>
    </group>
  )
}

// SpinningVent must be a top-level component so React identity is stable
function SpinningVent({ finMat, domeMat }) {
  const ref = useRef()
  useFrame(({ clock }) => { if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.9 })
  const fins = useMemo(() =>
    Array.from({length:16},(_,i)=>({
      angle:(i/16)*Math.PI*2,
      x:Math.cos((i/16)*Math.PI*2)*0.28,
      z:Math.sin((i/16)*Math.PI*2)*0.28,
    }))
  , [])
  return (
    <group ref={ref}>
      {fins.map((f,i)=>(
        <mesh key={i} castShadow material={finMat} position={[f.x,0.24,f.z]} rotation={[0.18,f.angle+0.4,-0.22]}>
          <boxGeometry args={[0.05,0.36,0.14]}/>
        </mesh>
      ))}
      <mesh castShadow material={domeMat} position={[0,0.50,0]}>
        <sphereGeometry args={[0.22,16,10,0,Math.PI*2,0,Math.PI*0.55]}/>
      </mesh>
    </group>
  )
}

function ClayVentilator({ position=[0,0,0], scale=1 }) {
  const baseMat = useClay('#D4D0C8', 0.82, 0.08)
  // fins: brushed steel blue
  const finMat  = useMemo(() => new THREE.MeshStandardMaterial({ color:'#6888A4', roughness:0.32, metalness:0.68, envMapIntensity:1.5 }), [])
  // dome: clearcoat gloss
  const domeMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color:'#D8E8F0', roughness:0.18, metalness:0.22, clearcoat:0.95, clearcoatRoughness:0.08, envMapIntensity:2.0 }), [])
  return (
    <group position={position} scale={scale}>
      <mesh castShadow material={baseMat} position={[0,0.06,0]}><cylinderGeometry args={[0.38,0.42,0.12,24]}/></mesh>
      <mesh castShadow material={baseMat} position={[0,0.16,0]}><cylinderGeometry args={[0.20,0.22,0.20,24]}/></mesh>
      <SpinningVent finMat={finMat} domeMat={domeMat}/>
    </group>
  )
}

function ClayIBeam({ position=[0,0,0], rotation=[0,0,0], length=1.8 }) {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color:'#7090AC', roughness:0.35, metalness:0.62, envMapIntensity:1.4 }), [])
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow material={mat}><boxGeometry args={[0.28,0.04,length]}/></mesh>
      <mesh castShadow material={mat} position={[0,-0.14,0]}><boxGeometry args={[0.04,0.28,length]}/></mesh>
      <mesh castShadow material={mat} position={[0,-0.28,0]}><boxGeometry args={[0.28,0.04,length]}/></mesh>
    </group>
  )
}

function ClayCChannel({ position=[0,0,0], rotation=[0,0,0], length=1.4 }) {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color:'#8AAABB', roughness:0.38, metalness:0.55, envMapIntensity:1.3 }), [])
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow material={mat}><boxGeometry args={[0.04,0.24,length]}/></mesh>
      <mesh castShadow material={mat} position={[0.12,0.10,0]}><boxGeometry args={[0.24,0.04,length]}/></mesh>
      <mesh castShadow material={mat} position={[0.12,-0.10,0]}><boxGeometry args={[0.24,0.04,length]}/></mesh>
    </group>
  )
}

function ClayChimney({ position=[0,0,0], height=1.6 }) {
  const mat  = useClay('#D4CCB8', 0.84, 0.03)  // warm sand
  const capM = useMemo(() => new THREE.MeshStandardMaterial({ color:'#8898A8', roughness:0.42, metalness:0.48 }), [])
  return (
    <group position={position}>
      <mesh castShadow material={mat} position={[0,height/2,0]}><cylinderGeometry args={[0.14,0.16,height,16]}/></mesh>
      <mesh castShadow material={capM} position={[0,height+0.06,0]}><cylinderGeometry args={[0.20,0.14,0.12,16]}/></mesh>
    </group>
  )
}

function FactoryContents() {
  const boxMat    = useMemo(() => new THREE.MeshStandardMaterial({ color:'#DDD8CC', roughness:0.88, metalness:0.02 }), [])
  const bridgeMat = useMemo(() => new THREE.MeshStandardMaterial({ color:'#8AAABB', roughness:0.40, metalness:0.52 }), [])
  const pillarMat = useMemo(() => new THREE.MeshStandardMaterial({ color:'#6888A0', roughness:0.38, metalness:0.58 }), [])
  return (
    <>
      <Environment preset="warehouse" />
      <ambientLight intensity={0.65} color="#FFF8F0"/>
      <directionalLight position={[6,9,5]} intensity={2.0} color="#FFF8EE" castShadow
        shadow-mapSize-width={2048} shadow-mapSize-height={2048}
        shadow-camera-near={0.5} shadow-camera-far={40}
        shadow-camera-left={-10} shadow-camera-right={10}
        shadow-camera-top={10} shadow-camera-bottom={-10}
        shadow-radius={10} shadow-bias={-0.001}/>
      <directionalLight position={[-5,2,-3]} intensity={0.55} color="#B8D4E8"/>
      <pointLight position={[0,4,2]} intensity={0.8} color="#4A90D0" distance={14}/>
      <hemisphereLight args={['#EEF2F8','#C8C4B8',0.40]}/>

      <ClayFoundation/>
      <ClaySawtoothBuilding position={[-1.2,0.08,0.2]}/>
      <ClayVentilator position={[-1.8,1.64,0.3]} scale={0.7}/>
      <ClayVentilator position={[-0.6,1.64,-0.2]} scale={0.55}/>
      <ClayShed position={[2.4,0.08,-0.1]}/>
      <ClayVentilator position={[2.4,1.56,0]} scale={0.6}/>
      <ClaySilo position={[-3.2,0.08,-1.8]} height={3.2} radius={0.52}/>
      <ClaySilo position={[-2.2,0.08,-2.0]} height={2.6} radius={0.42}/>
      <ClayChimney position={[-0.2,1.14,-1.60]} height={1.4}/>
      <ClayChimney position={[1.4,0.08,-2.2]} height={1.8}/>

      <mesh castShadow receiveShadow material={bridgeMat} position={[0.84,0.72,0.05]}><boxGeometry args={[1.40,0.08,0.80]}/></mesh>
      {[-0.5,0.5].map((x,i)=>(
        <mesh key={i} castShadow material={pillarMat} position={[0.84+x*0.5,0.38,0.05]}><boxGeometry args={[0.06,0.72,0.06]}/></mesh>
      ))}

      <ClayIBeam position={[3.8,0.80,1.8]}  rotation={[0.08, 0.3, 0.12]}  length={2.0}/>
      <ClayIBeam position={[-3.6,1.10,2.0]} rotation={[-0.06,-0.4,-0.08]} length={1.6}/>
      <ClayIBeam position={[0.4,1.50,3.0]}  rotation={[0.04, 0.18,0.06]}  length={1.4}/>
      <ClayCChannel position={[3.2,0.40,2.4]}  rotation={[0.10, 0.5, 0.18]} length={1.2}/>
      <ClayCChannel position={[-3.0,0.60,2.2]} rotation={[-0.08,-0.6,0.14]} length={1.4}/>

      {[[-2.8,0.16,0.8],[2.8,0.16,1.2],[1.6,0.16,-2.4],[-0.8,0.16,-2.6]].map(([x,y,z],i)=>(
        <mesh key={i} castShadow receiveShadow material={boxMat} position={[x,y,z]}><boxGeometry args={[0.36,0.32,0.44]}/></mesh>
      ))}
    </>
  )
}

function BuildingScene() {
  return (
    <Canvas
      camera={{ fov:38, near:0.1, far:80, position:[9.5,6.0,9.5] }}
      gl={{ antialias:true, alpha:true, toneMapping:THREE.ACESFilmicToneMapping, toneMappingExposure:1.20, outputColorSpace:THREE.SRGBColorSpace, powerPreference:'low-power' }}
      shadows
      dpr={[1,1.5]}
      style={{ width:'100%', height:'100%' }}
    >
      <FactoryContents/>
      <OrbitControls autoRotate autoRotateSpeed={0.3} enablePan={false}
        minPolarAngle={Math.PI/6} maxPolarAngle={Math.PI/2.4}
        minDistance={8} maxDistance={22} target={[0,0.8,0]}/>
    </Canvas>
  )
}


function TransitionStatement() {
  const sectionRef = useRef()
  const glowRef    = useRef()
  const [visible,  setVisible]  = useState(false)
  const [wordIdx,  setWordIdx]  = useState(0)
  const [exiting,  setExiting]  = useState(false)

  const CYCLE = ['strength.', 'precision.', 'durability.', 'excellence.']

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true) },
      { threshold: 0.15 }
    )
    if (sectionRef.current) obs.observe(sectionRef.current)
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    if (!visible) return
    const t = setInterval(() => {
      setExiting(true)
      setTimeout(() => {
        setWordIdx(i => (i + 1) % CYCLE.length)
        setExiting(false)
      }, 340)
    }, 2800)
    return () => clearInterval(t)
  }, [visible])

  useEffect(() => {
    const section = sectionRef.current
    const glow    = glowRef.current
    if (!section || !glow) return
    const onMove = (e) => {
      const r = section.getBoundingClientRect()
      glow.style.background = `radial-gradient(700px circle at ${e.clientX-r.left}px ${e.clientY-r.top}px,rgba(79,142,247,0.10) 0%,rgba(139,92,246,0.05) 45%,transparent 70%)`
    }
    const onLeave = () => { glow.style.background = 'transparent' }
    section.addEventListener('mousemove', onMove)
    section.addEventListener('mouseleave', onLeave)
    return () => { section.removeEventListener('mousemove', onMove); section.removeEventListener('mouseleave', onLeave) }
  }, [])

  const L1 = 'Engineered for '
  const L2 = 'Built for every '
  const d1  = 0
  const dW1 = L1.length * 26
  const d2  = dW1 + 180
  const dW2 = d2 + L2.length * 26

  return (
    <section
      ref={sectionRef}
      className="relative h-screen flex items-center justify-start px-8 md:px-20 overflow-hidden"
      style={{ zIndex: 10 }}
    >
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="ts-orb ts-orb-1" />
        <div className="ts-orb ts-orb-2" />
        <div className="ts-orb ts-orb-3" />
      </div>
      <div ref={glowRef} className="absolute inset-0 pointer-events-none" style={{ transition:'background 0.15s ease' }} />
      <div className="relative w-full flex items-center gap-8 md:gap-16">
        <div className="flex-1" style={{ minWidth:0, maxWidth:'52%' }}>
        <h2
          className="font-sora font-black text-slate-900 leading-[1.08]"
          style={{ fontSize:'clamp(3rem,6.5vw,6rem)' }}
        >
          <SplitWords text={L1} baseDelay={d1} visible={visible} />
          <span style={{ display:'inline-block', overflow:'hidden', verticalAlign:'bottom', paddingBottom:'0.06em' }}>
            <span key={wordIdx} className={`shimmer-blue inline-block ${exiting ? 'ts-word-exit' : 'ts-word-enter'}`}>
              {CYCLE[wordIdx]}
            </span>
          </span>
          <br />
          <SplitWords text={L2} baseDelay={d2} visible={visible} />
          <span
            className="shimmer-cyan inline-block"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateY(0)' : 'translateY(52px)',
              transition:`opacity 0.5s ease ${dW2}ms,transform 0.6s cubic-bezier(0.22,1,0.36,1) ${dW2}ms`,
            }}
          >season.</span>
        </h2>
        </div>
        <div className="hidden md:flex flex-1 items-center justify-center" style={{ height:440, minWidth:0 }}>
          <BuildingScene />
        </div>
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  ABOUT SECTION
// ─────────────────────────────────────────────────────────────────────────────
function AboutSection() {
  const stats = [
    { value: '20+',  label: 'Product Lines' },
    { value: '4',    label: 'Brand Partners' },
    { value: 'B2B',  label: 'Commercial & Industrial' },
    { value: 'GUJ',  label: 'Based in Ankleshwar' },
  ]

  const ref = useRef()
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setVisible(true)
    }, { threshold: 0.1 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  return (
    <section
      className="relative min-h-screen flex items-center py-28 px-6 md:px-12 lg:px-20"
      style={{ zIndex: 10 }}
    >
      <div className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

        {/* Left – text */}
        <div ref={ref} className={`transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <Badge color="blue">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            About the Company
          </Badge>

          <h2
            className="mt-5 font-sora font-black text-slate-900 leading-tight"
            style={{ fontSize: 'clamp(1.9rem, 3.5vw, 3rem)' }}
          >
            Complete Roofing Materials for{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Warehouses, Factories &amp; Commercial Buildings
            </span>
          </h2>

          <p className="mt-6 text-slate-500 font-inter text-base leading-relaxed">
            Janani Industries is a Gujarat-based supplier of industrial roofing materials
            and structural components. We provide end-to-end roofing solutions for sheds,
            warehouses, pre-engineered buildings (PEB), factories and commercial projects.
          </p>

          <p className="mt-4 text-slate-400 font-inter text-base leading-relaxed">
            We stock and supply PPGL/PPGI roofing sheets (our key product), deck panels,
            C &amp; Z purlins, aluminium and UPVC sheets, polycarbonate/FRP daylighting
            sheets, turbo ventilators, SDS fasteners and roofing accessories. We support
            fast dispatch and reliable supply through leading brands such as Tata Steel,
            JSW, Jindal and AM/NS.
          </p>
        </div>

        {/* Right – stat grid */}
        <div className="grid grid-cols-2 gap-4">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`
                bg-white rounded-2xl p-6 border border-slate-200 shadow-sm
                transition-all duration-700 ease-out
                ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}
              `}
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <p
                className="font-black font-sora mb-2 leading-none"
                style={{
                  fontSize: s.value.length > 3 ? '1.6rem' : '2.5rem',
                  background: 'linear-gradient(135deg, #4f8ef7, #22d3ee)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                {s.value}
              </p>
              <p className="text-xs text-slate-400 font-inter uppercase tracking-widest leading-snug">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  PRODUCTS SECTION
// ─────────────────────────────────────────────────────────────────────────────
function ProductsSection() {
  const products = [
    {
      number: '01',
      title: 'PPGL / PPGI Roofing Sheets (Gujarat Supply)',
      isKeyProduct: true,
      shortDesc: 'Pre-painted Galvalume & galvanized steel roofing sheets in coils, profiles, corrugated and accessories — ideal for industrial and commercial roofing.',
      variants: ['RMP', 'SMP', 'SDP', 'PVDF'],
      fullDesc: 'Our primary offering — Pre-painted Galvalume (PPGL) and Pre-painted Galvanized Iron (PPGI) roofing sheets sourced from India\'s leading steel manufacturers. Available in coils, flat sheets and corrugated or trapezoidal profiles for every roofing configuration.',
      specs: [
        'Thickness: 0.35 mm – 1.00 mm',
        'Width: 750 mm – 1250 mm (custom slitting available)',
        'Coating: 60 – 275 GSM',
        'Yield strength ≥ 340 MPa',
        'Paint systems: RMP, SMP, SDP, PVDF',
        'UV-stable colour coat with multiple shades',
        'Corrugated and trapezoidal profiles stocked',
      ],
      applications: ['Industrial sheds', 'PEB buildings', 'Warehouses', 'Commercial roofing', 'Cold storage'],
      availableFrom: ['Tata Steel', 'JSW Steel', 'Jindal Steel', 'AM/NS'],
      color: 'blue',
      delay: 0,
    },
    {
      number: '02',
      title: 'C & Z Purlins (Secondary Steel Members)',
      isKeyProduct: false,
      shortDesc: 'Pre-galvanized C and Z purlins for strong, lightweight structural support with corrosion resistance for industrial builds.',
      variants: ['120 GSM', '180 GSM', '275 GSM'],
      fullDesc: 'Cold-formed C and Z section purlins — essential secondary members that support roof and wall cladding in pre-engineered and industrial buildings.',
      specs: [
        'Sections C80–C300 and Z100–Z300',
        'Galvanizing 120 / 180 / 275 GSM',
        'Yield strength ≥ 340 MPa',
        'Easy fixing with pre-drilled options',
        'Nested transport for efficient logistics',
        'Compatible with standard sheeting systems',
      ],
      applications: ['PEB sheds', 'Industrial structures', 'Cold storage', 'Agricultural buildings', 'Mezzanine support'],
      availableFrom: null,
      color: 'violet',
      delay: 80,
    },
    {
      number: '03',
      title: 'Deck Sheets / Deck Panels (Composite Floor System)',
      isKeyProduct: false,
      shortDesc: 'Steel deck sheets for mezzanine floors and composite slabs — available in common thicknesses for high load-span performance.',
      variants: ['0.8 mm', '1.0 mm', '1.2 mm'],
      fullDesc: 'Profiled steel deck panels engineered for mezzanine floors and composite slab construction in multi-storey industrial and commercial buildings.',
      specs: [
        'Thickness: 0.8 / 1.0 / 1.2 mm',
        'Ribbed profile for composite action',
        'High load-span ratio',
        'Galvanized / finished options',
        'Cut-to-length supply available',
        'Reduced site waste',
      ],
      applications: ['Mezzanine floors', 'Composite slabs', 'Multi-storey industrial', 'Parking structures', 'Warehouse platforms'],
      availableFrom: null,
      color: 'cyan',
      delay: 160,
    },
    {
      number: '04',
      title: 'UPVC Roofing Sheets & Aluminium Roofing Sheets',
      isKeyProduct: false,
      shortDesc: 'Corrosion-resistant and lightweight roofing options for chemical plants, coastal areas and harsh environments.',
      variants: ['UPVC', 'Bare Aluminium', 'Colour Aluminium'],
      fullDesc: 'UPVC and aluminium roofing solutions where steel may not be suitable — low maintenance and long service life for demanding industrial environments.',
      specs: [
        'UPVC: fully corrosion-proof',
        'Aluminium: bare and colour profiles',
        'Lightweight — reduces structural load',
        'Chemical resistance (UPVC)',
        'Service life 25+ years',
        'Multiple profiles and finishes',
      ],
      applications: ['Chemical / pharma plants', 'Coastal buildings', 'Fertilizer units', 'Factory canopies', 'Agricultural shade structures'],
      availableFrom: null,
      color: 'blue',
      delay: 240,
    },
    {
      number: '05',
      title: 'Polycarbonate Sheets & FRP Roofing Sheets',
      isKeyProduct: false,
      shortDesc: 'Light-transmitting sheets for daylighting — reduce energy costs with UV-protected roofing panels.',
      variants: ['PC Corrugated', 'PC Solid', 'FRP'],
      fullDesc: 'Transparent and translucent roofing for natural daylighting with UV protection for long life. Significantly reduces artificial lighting costs in large industrial spaces.',
      specs: [
        'Light transmission up to 82%',
        'UV-protective layer on all grades',
        'FRP: impact resistance & flame-retardant grades',
        'PC: high strength-to-weight ratio',
        'Corrugated and flat sheet options',
        'Colours: Clear / Opal / Bronze / Green',
      ],
      applications: ['Daylighting strips', 'Skylights', 'Greenhouses', 'Canopies', 'Sports halls'],
      availableFrom: null,
      color: 'violet',
      delay: 320,
    },
    {
      number: '06',
      title: 'Turbo Ventilators, SDS Fasteners & Roofing Accessories',
      isKeyProduct: false,
      shortDesc: 'Complete finishing range — ventilation, fixing, sealing and insulation accessories for roofing projects.',
      variants: ['Turbo Vent', 'SDS Fastener', 'PUF Panel'],
      fullDesc: 'Everything required to complete a roofing installation — from ventilation to insulation and weatherproofing. Single-source convenience for all accessories.',
      specs: [
        'Turbo ventilators: 300 / 450 / 600 mm',
        'Wind-driven — zero electricity consumption',
        'SDS self-drilling screws with sealing washer',
        'Sandwich PUF panels with PUF core, multiple thicknesses',
        'Gutters, ridge caps, flashings',
        'Colour-matched accessories for all sheet types',
      ],
      applications: ['Industrial ventilation', 'Weatherproof roofing', 'Insulated cold rooms', 'Clean rooms', 'Pharma facilities'],
      availableFrom: null,
      color: 'cyan',
      delay: 400,
    },
  ]

  return (
    <section className="relative py-28 px-6 md:px-12 bg-slate-50/60" style={{ zIndex: 10 }}>
      <div className="text-center mb-16">
        <Badge color="blue">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
          Our Product Range
        </Badge>
        <h2
          className="mt-5 font-sora font-black text-slate-900 leading-tight"
          style={{ fontSize: 'clamp(2rem, 4.5vw, 3.5rem)' }}
        >
          Complete roofing,{' '}
          <span
            style={{
              background: 'linear-gradient(135deg, #4f8ef7, #22d3ee)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            one trusted source.
          </span>
        </h2>
        <p className="mt-4 max-w-xl mx-auto text-slate-400 font-inter text-base leading-relaxed">
          From structural steel to the final sheet. Bulk supply available for Gujarat and
          pan-India projects. Share roof area / drawings to get a quotation.
        </p>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {products.map(p => (
          <ProductCard key={p.title} {...p} />
        ))}
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  PARTNERS SECTION
// ─────────────────────────────────────────────────────────────────────────────
function PartnersSection() {
  const brands = ['TATA STEEL', 'JSW STEEL', 'JINDAL', 'AM/NS']
  const ref = useRef()
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setVisible(true)
    }, { threshold: 0.2 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  return (
    <section className="relative py-20 px-6 border-y border-slate-100" style={{ zIndex: 10 }}>
      <div ref={ref} className={`max-w-5xl mx-auto text-center transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
        <p className="text-[10px] text-slate-400 font-inter uppercase tracking-[0.4em] mb-10">
          Authorised Dealer &amp; Distributor for
        </p>
        <div className="flex flex-wrap items-center justify-center gap-10 md:gap-16">
          {brands.map((brand, i) => (
            <span
              key={brand}
              className="font-black font-sora text-slate-300 hover:text-slate-600 transition-all duration-500 cursor-default tracking-wider"
              style={{ fontSize: 'clamp(1.1rem, 2.5vw, 1.8rem)', transitionDelay: `${i * 60}ms` }}
            >
              {brand}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  FAQ SECTION
// ─────────────────────────────────────────────────────────────────────────────
function FAQSection() {
  const [openIndex, setOpenIndex] = useState(null)

  const faqs = [
    {
      question: 'Do you supply roofing sheets in Gujarat?',
      answer: 'Yes. We supply roofing sheets across Gujarat including Ankleshwar, Bharuch, Surat, Vapi and nearby industrial areas. We also support pan-India dispatch depending on order size and product type.',
    },
    {
      question: 'What is the difference between PPGL and PPGI roofing sheets?',
      answer: 'PPGI is pre-painted galvanized steel (zinc coating), while PPGL is pre-painted galvalume steel (aluminium-zinc coating). PPGL generally offers higher corrosion resistance, especially in industrial or coastal environments.',
    },
    {
      question: 'What thickness is recommended for industrial roofing sheets?',
      answer: 'Common thicknesses are 0.35 mm to 0.60 mm depending on span and application. For warehouses/industrial sheds, 0.45–0.60 mm is frequently preferred. Final selection depends on purlin spacing and site conditions.',
    },
    {
      question: 'Do you provide complete roofing solutions with accessories?',
      answer: 'Yes. Along with sheets, we supply purlins, deck sheets, turbo ventilators, fasteners, flashings, gutters and other accessories required for a complete installation.',
    },
    {
      question: 'How do I get a quotation quickly?',
      answer: 'Share roof area (sq ft), location, preferred profile, thickness and quantity. You can also send drawings/layouts on WhatsApp for the fastest quote.',
    },
  ]

  const ref = useRef()
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setVisible(true)
    }, { threshold: 0.1 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  return (
    <section className="relative py-24 px-6 md:px-12" style={{ zIndex: 10 }}>
      <div className="max-w-3xl mx-auto">
        <div ref={ref} className={`text-center mb-12 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <Badge color="violet">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
            FAQ
          </Badge>
          <h2
            className="mt-5 font-sora font-black text-slate-900"
            style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)' }}
          >
            Roofing Materials in Gujarat
          </h2>
          <p className="mt-3 text-slate-400 font-inter text-sm">
            Common questions from contractors, builders and industrial buyers.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm px-6 md:px-8">
          {faqs.map((faq, i) => (
            <FAQItem
              key={i}
              question={faq.question}
              answer={faq.answer}
              isOpen={openIndex === i}
              onToggle={() => setOpenIndex(openIndex === i ? null : i)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  CONTACT + FOOTER
// ─────────────────────────────────────────────────────────────────────────────
function ContactFooter() {
  const ref = useRef()
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setVisible(true)
    }, { threshold: 0.1 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  return (
    <>
      {/* ── Contact Section ── */}
      <section className="relative py-24 px-6 md:px-12 border-t border-slate-100 bg-slate-50/50" style={{ zIndex: 10 }}>
        <div
          ref={ref}
          className={`max-w-5xl mx-auto transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
        >
          <Badge color="cyan">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
            Get in Touch
          </Badge>

          <h2
            className="mt-5 font-sora font-black text-slate-900"
            style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)' }}
          >
            We look forward to{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #22d3ee, #8b5cf6)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              work with you.
            </span>
          </h2>
          <p className="mt-3 text-slate-400 font-inter text-base max-w-lg">
            For bulk rates and dispatch timelines in Gujarat, contact our team in Ankleshwar.
          </p>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

            {/* CEO */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
              <p className="text-[10px] text-slate-400 font-inter uppercase tracking-widest mb-3">Chief Executive Officer</p>
              <p className="font-sora font-bold text-slate-900 text-base mb-1">Mr. Ramesh Rathod</p>
              <a href="tel:+919820082014" className="inline-flex items-center gap-2 text-blue-500 hover:text-blue-600 font-inter text-sm transition-colors">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                </svg>
                +91 98200 82014
              </a>
            </div>

            {/* MD */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
              <p className="text-[10px] text-slate-400 font-inter uppercase tracking-widest mb-3">Managing Director</p>
              <p className="font-sora font-bold text-slate-900 text-base mb-1">Mr. Yash Rathod</p>
              <a href="tel:+919869691035" className="inline-flex items-center gap-2 text-blue-500 hover:text-blue-600 font-inter text-sm transition-colors">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                </svg>
                +91 98696 91035
              </a>
            </div>

            {/* Email + Location */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
              <p className="text-[10px] text-slate-400 font-inter uppercase tracking-widest mb-3">Email &amp; Location</p>
              <a href="mailto:janani.industries39@gmail.com" className="inline-flex items-center gap-2 text-cyan-600 hover:text-cyan-700 font-inter text-sm transition-colors mb-3 break-all">
                <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                </svg>
                janani.industries39@gmail.com
              </a>
              <div className="flex items-center gap-2 text-slate-400 font-inter text-xs">
                <svg className="w-3.5 h-3.5 flex-shrink-0 text-violet-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                </svg>
                Ankleshwar, Gujarat, India
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="relative border-t border-slate-100 py-10 px-6 md:px-12 bg-white" style={{ zIndex: 10 }}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start justify-between gap-8">

          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
                <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 9.5V20h14V9.5" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 20v-5h6v5" />
                </svg>
              </div>
              <span className="font-black text-slate-900 font-sora tracking-tight">JANANI INDUSTRIES</span>
            </div>
            <p className="text-xs text-slate-400 font-inter max-w-[220px] leading-relaxed">
              Leading Suppliers in Industrial Hardware and Roofing Products
            </p>
            <p className="mt-2 text-xs text-slate-300 font-inter">Ankleshwar, Gujarat, India</p>
          </div>

          {[
            { heading: 'Products', links: ['PPGL Sheets', 'C&Z Purlins', 'PUF Panels', 'Accessories'] },
            { heading: 'Company', links: ['About Us', 'Our Projects', 'Careers', 'Contact'] },
            { heading: 'Legal', links: ['Privacy', 'Terms', 'Security', 'Cookies'] },
          ].map(group => (
            <div key={group.heading}>
              <p className="text-[10px] font-semibold font-sora text-slate-400 uppercase tracking-widest mb-4">
                {group.heading}
              </p>
              <ul className="space-y-2.5">
                {group.links.map(link => (
                  <li key={link}>
                    <a href="#" className="text-sm text-slate-400 hover:text-slate-700 font-inter transition-colors">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="max-w-6xl mx-auto mt-10 pt-6 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-400 font-inter">
            © 2025 Janani Industries. All rights reserved.
          </p>
          <p className="text-xs text-slate-300 font-inter">
            Built with ♥ using Three.js, React &amp; GSAP
          </p>
        </div>
      </footer>
    </>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  MAIN EXPORT
// ─────────────────────────────────────────────────────────────────────────────
export default function Overlay() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes marquee {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }
        .shimmer-blue {
          background: linear-gradient(90deg, #4f8ef7 0%, #8b5cf6 35%, #c4b5fd 50%, #8b5cf6 65%, #4f8ef7 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 4s linear infinite;
        }
        .shimmer-cyan {
          background: linear-gradient(90deg, #8b5cf6 0%, #22d3ee 35%, #a5f3fc 50%, #22d3ee 65%, #8b5cf6 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 4s linear infinite 0.8s;
        }
        @keyframes tsWordEnter {
          from { opacity:0; transform:translateY(90%) skewY(4deg); }
          to   { opacity:1; transform:translateY(0)   skewY(0);    }
        }
        @keyframes tsWordExit {
          from { opacity:1; transform:translateY(0)    skewY(0);   }
          to   { opacity:0; transform:translateY(-90%) skewY(-4deg); }
        }
        .ts-word-enter { animation: tsWordEnter 0.42s cubic-bezier(0.22,1,0.36,1) forwards; }
        .ts-word-exit  { animation: tsWordExit  0.32s ease-in forwards; }
        @keyframes orbFloat1 {
          0%,100% { transform:translate(0,0) scale(1); }
          33%     { transform:translate(80px,-60px) scale(1.08); }
          66%     { transform:translate(-40px,50px) scale(0.94); }
        }
        @keyframes orbFloat2 {
          0%,100% { transform:translate(0,0) scale(1); }
          33%     { transform:translate(-70px,40px) scale(0.92); }
          66%     { transform:translate(50px,-70px) scale(1.1); }
        }
        @keyframes orbFloat3 {
          0%,100% { transform:translate(0,0) scale(1); }
          50%     { transform:translate(60px,80px) scale(0.9); }
        }
        .ts-orb { position:absolute; border-radius:50%; pointer-events:none; }
        .ts-orb-1 { width:500px; height:500px; background:radial-gradient(circle,rgba(79,142,247,0.18) 0%,transparent 70%); filter:blur(72px); top:-8%; right:8%; animation:orbFloat1 14s ease-in-out infinite; }
        .ts-orb-2 { width:380px; height:380px; background:radial-gradient(circle,rgba(139,92,246,0.16) 0%,transparent 70%); filter:blur(60px); bottom:4%; right:4%; animation:orbFloat2 18s ease-in-out infinite; }
        .ts-orb-3 { width:300px; height:300px; background:radial-gradient(circle,rgba(34,211,238,0.13) 0%,transparent 70%); filter:blur(70px); top:38%; right:28%; animation:orbFloat3 11s ease-in-out infinite; }
      `}</style>

      <div className="relative" style={{ zIndex: 10 }}>
        <Navbar scrolled={scrolled} />
        <HeroSection />
        <TransitionStatement />
        <AboutSection />
        <ProductsSection />
        <PartnersSection />
        <FAQSection />
        <ContactFooter />
      </div>
    </>
  )
}
