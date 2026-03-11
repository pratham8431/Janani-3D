/**
 * Overlay.jsx  –  Light / White Theme
 */

import { useEffect, useRef, useState } from 'react'
import HeroScene from './HeroScene'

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

// ─── Product Card ─────────────────────────────────────────────────────────────
function ProductCard({ number, title, isKeyProduct, shortDesc, variants, fullDesc, specs, applications, availableFrom, color = 'blue', delay = 0 }) {
  const ref = useRef()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setVisible(true)
    }, { threshold: 0.08 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  const borderGlow = {
    blue:   'hover:shadow-[0_0_0_1.5px_rgba(79,142,247,0.4),0_8px_40px_rgba(79,142,247,0.1)]',
    violet: 'hover:shadow-[0_0_0_1.5px_rgba(139,92,246,0.4),0_8px_40px_rgba(139,92,246,0.1)]',
    cyan:   'hover:shadow-[0_0_0_1.5px_rgba(34,211,238,0.4),0_8px_40px_rgba(34,211,238,0.1)]',
  }

  const accentFrom = {
    blue:   'from-blue-400',
    violet: 'from-violet-400',
    cyan:   'from-cyan-400',
  }

  const numColor = {
    blue:   'text-blue-400/30',
    violet: 'text-violet-400/30',
    cyan:   'text-cyan-400/30',
  }

  const dotColor = {
    blue:   'text-blue-400',
    violet: 'text-violet-400',
    cyan:   'text-cyan-400',
  }

  return (
    <div
      ref={ref}
      className={`
        relative rounded-2xl overflow-hidden
        bg-white border border-slate-200
        shadow-sm
        transition-all duration-700 ease-out
        flex flex-col
        ${borderGlow[color]}
        ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}
      `}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {/* Corner accent */}
      <div className="absolute top-0 left-0 w-16 h-16 overflow-hidden">
        <div className={`w-full h-full bg-gradient-to-br ${accentFrom[color]} to-transparent opacity-10`} />
      </div>

      {/* ── Card Header ── */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-start justify-between mb-4">
          <span className={`font-black font-sora text-6xl leading-none select-none ${numColor[color]}`}>
            {number}
          </span>
          <div className="flex gap-2 flex-wrap justify-end mt-1">
            {isKeyProduct && <Badge color="amber">★ Key Product</Badge>}
            <Badge color={color}>{color === 'blue' ? 'Roofing Sheet' : color === 'violet' ? 'Structural Steel' : 'Specialty Sheet'}</Badge>
          </div>
        </div>

        <h3 className="text-lg font-bold text-slate-900 font-sora leading-snug mb-2">
          {title}
        </h3>
        <p className="text-sm text-slate-500 font-inter leading-relaxed">
          {shortDesc}
        </p>

        {variants && variants.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {variants.map(v => (
              <span key={v} className="px-2.5 py-0.5 text-xs rounded-lg border border-slate-200 text-slate-500 font-inter bg-slate-50">
                {v}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* ── Card Body ── */}
      <div className="p-6 flex flex-col flex-1">
        <p className="text-sm text-slate-600 font-inter leading-relaxed mb-5">
          {fullDesc}
        </p>

        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-2.5 font-sora">
          Key Specifications
        </p>
        <ul className="space-y-1.5 mb-5">
          {specs.map((s, i) => (
            <li key={i} className="text-xs text-slate-500 font-inter flex gap-2 leading-snug">
              <span className={`mt-0.5 flex-shrink-0 font-bold ${dotColor[color]}`}>·</span>
              <span>{s}</span>
            </li>
          ))}
        </ul>

        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-2.5 font-sora">
          Applications
        </p>
        <div className="flex flex-wrap gap-1.5 mb-5">
          {applications.map(a => (
            <span key={a} className="px-2 py-0.5 text-[11px] rounded-md bg-slate-100 text-slate-500 font-inter border border-slate-200">
              {a}
            </span>
          ))}
        </div>

        {availableFrom && (
          <p className="text-xs text-slate-400 font-inter mb-5">
            Available from:{' '}
            <span className="text-slate-600 font-medium">{availableFrom.join(' · ')}</span>
          </p>
        )}

        <div className="flex-1" />

        <div className="flex gap-2 pt-4 border-t border-slate-100">
          <a
            href="#"
            className="flex-1 text-center py-2.5 rounded-xl text-xs font-semibold font-sora text-slate-600 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all"
          >
            View Specs
          </a>
          <a
            href="#"
            className="flex-1 text-center py-2.5 rounded-xl text-xs font-bold font-sora text-white flex items-center justify-center gap-1.5"
            style={{ background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)' }}
          >
            Get a Quote
            <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </a>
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
// ─────────────────────────────────────────────────────────────────────────────
function TransitionStatement() {
  return (
    <section
      className="relative h-screen flex items-center justify-start px-8 md:px-20"
      style={{ zIndex: 10 }}
    >
      <div className="max-w-2xl">
        <h2
          className="font-sora font-black text-slate-900 leading-[1.08]"
          style={{ fontSize: 'clamp(3rem, 6.5vw, 6rem)' }}
        >
          Engineered for{' '}
          <span
            style={{
              background: 'linear-gradient(135deg, #4f8ef7 0%, #8b5cf6 60%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            strength.
          </span>
          <br />
          Built for every{' '}
          <span
            style={{
              background: 'linear-gradient(135deg, #8b5cf6 0%, #22d3ee 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            season.
          </span>
        </h2>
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

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-5">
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
