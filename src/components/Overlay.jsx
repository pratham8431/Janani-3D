/**
 * Overlay.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Full HTML/CSS layer that sits on top of the fixed Three.js Canvas.
 * All sections use sticky positioning synced to scroll phases so text is
 * always layered perfectly in front of the 3D scene.
 *
 * Sections
 *  1. Navbar        – sticky, blurs on scroll
 *  2. Hero          – "Start with AI" full-viewport header
 *  3. Transition    – pull-quote that appears during zoom phase
 *  4. Features      – Constraint / Keyframe / Style capability cards
 *  5. Testimonials  – social proof strip
 *  6. CTA           – call-to-action footer band
 */

import { useEffect, useRef, useState } from 'react'

// ─── Badge component ──────────────────────────────────────────────────────────
function Badge({ children, color = 'blue' }) {
  const colors = {
    blue:   'bg-blue-500/10 border-blue-500/30 text-blue-300',
    violet: 'bg-violet-500/10 border-violet-500/30 text-violet-300',
    cyan:   'bg-cyan-500/10 border-cyan-500/30 text-cyan-300',
  }
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${colors[color]}`}>
      {children}
    </span>
  )
}

// ─── Feature card ─────────────────────────────────────────────────────────────
function FeatureCard({ icon, title, description, tag, color, delay = 0 }) {
  const ref = useRef()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setVisible(true)
    }, { threshold: 0.15 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  const glows = {
    blue:   'hover:shadow-[0_0_0_1px_rgba(79,142,247,0.4),0_0_30px_rgba(79,142,247,0.15)]',
    violet: 'hover:shadow-[0_0_0_1px_rgba(139,92,246,0.4),0_0_30px_rgba(139,92,246,0.15)]',
    cyan:   'hover:shadow-[0_0_0_1px_rgba(34,211,238,0.4),0_0_30px_rgba(34,211,238,0.15)]',
  }

  const iconBg = {
    blue:   'bg-blue-500/15 text-blue-300',
    violet: 'bg-violet-500/15 text-violet-300',
    cyan:   'bg-cyan-500/15 text-cyan-300',
  }

  return (
    <div
      ref={ref}
      className={`
        relative rounded-2xl p-6
        bg-[rgba(5,5,20,0.65)]
        border border-white/[0.07]
        backdrop-blur-2xl
        transition-all duration-700 ease-out
        ${glows[color]}
        ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}
      `}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {/* Top-left corner accent */}
      <div className={`absolute top-0 left-0 w-12 h-12 rounded-tl-2xl overflow-hidden opacity-40`}>
        <div className={`w-full h-full bg-gradient-to-br ${
          color === 'blue'   ? 'from-blue-500'   :
          color === 'violet' ? 'from-violet-500' :
                               'from-cyan-500'
        } to-transparent opacity-30`} />
      </div>

      {/* Icon */}
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl mb-4 ${iconBg[color]}`}>
        {icon}
      </div>

      {/* Tag */}
      <Badge color={color}>{tag}</Badge>

      {/* Title */}
      <h3 className="mt-3 mb-2 text-xl font-bold text-white font-sora leading-tight">
        {title}
      </h3>

      {/* Description */}
      <p className="text-sm text-white/50 font-inter leading-relaxed">
        {description}
      </p>

      {/* Bottom gradient line */}
      <div className={`absolute bottom-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-${
        color === 'blue' ? 'blue' : color === 'violet' ? 'violet' : 'cyan'
      }-500/30 to-transparent`} />
    </div>
  )
}

// ─── Stat pill ────────────────────────────────────────────────────────────────
function StatPill({ value, label }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-3xl font-black font-sora gradient-text-blue">{value}</span>
      <span className="text-xs text-white/40 font-inter uppercase tracking-widest">{label}</span>
    </div>
  )
}

// ─── Testimonial card ─────────────────────────────────────────────────────────
function TestimonialCard({ text, name, role, avatar }) {
  return (
    <div className="glass-dark rounded-2xl p-5 border border-white/[0.06] min-w-[260px] max-w-[300px] flex-shrink-0">
      {/* Stars */}
      <div className="flex gap-0.5 mb-3">
        {[...Array(5)].map((_, i) => (
          <svg key={i} className="w-3.5 h-3.5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
      <p className="text-sm text-white/70 font-inter leading-relaxed mb-4">"{text}"</p>
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-xs font-bold text-white">
          {avatar}
        </div>
        <div>
          <p className="text-xs font-semibold text-white font-sora">{name}</p>
          <p className="text-xs text-white/40 font-inter">{role}</p>
        </div>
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
          ? 'bg-[rgba(2,2,8,0.85)] backdrop-blur-xl border-b border-white/[0.06]'
          : 'bg-transparent'
        }
      `}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <span className="font-black text-lg text-white font-sora tracking-tight">Janani</span>
      </div>

      {/* Center links */}
      <div className="hidden md:flex items-center gap-1">
        {['Templates', 'AI', 'Pricing', 'Docs'].map(link => (
          <a
            key={link}
            href="#"
            className="px-4 py-2 text-sm text-white/60 hover:text-white rounded-lg hover:bg-white/[0.06] transition-all duration-200 font-inter"
          >
            {link}
          </a>
        ))}
      </div>

      {/* CTA */}
      <div className="flex items-center gap-3">
        <a href="#" className="hidden md:block text-sm text-white/60 hover:text-white font-inter transition-colors">
          Sign in
        </a>
        <a
          href="#"
          className="relative inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold font-sora text-white overflow-hidden group"
          style={{ background: 'linear-gradient(135deg, #4f8ef7 0%, #8b5cf6 100%)' }}
        >
          <span className="relative z-10">Get started</span>
          <svg className="w-3.5 h-3.5 relative z-10 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
          </svg>
          <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
        </a>
      </div>
    </nav>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  HERO SECTION  (Phase 1 – scroll 0-40%)
// ─────────────────────────────────────────────────────────────────────────────
function HeroSection() {
  const ref = useRef()
  return (
    <section
      ref={ref}
      className="relative h-screen flex flex-col items-center justify-center text-center px-6"
      style={{ zIndex: 10 }}
    >
      {/* Eyebrow badge */}
      <div className="mb-6 opacity-0 animate-[fadeUp_0.8s_0.2s_ease_forwards]">
        <Badge color="blue">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
          AI-Powered Design Platform
        </Badge>
      </div>

      {/* Main headline */}
      <h1
        className="font-sora font-black text-white leading-[1.05] mb-6 opacity-0 animate-[fadeUp_0.8s_0.4s_ease_forwards]"
        style={{ fontSize: 'clamp(3rem, 8vw, 7rem)' }}
      >
        Start with{' '}
        <span
          style={{
            background: 'linear-gradient(135deg, #4f8ef7 0%, #8b5cf6 50%, #22d3ee 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          AI
        </span>
        <br />
        Ship with{' '}
        <span className="relative">
          confidence
          <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2 9 Q75 3 150 8 Q225 13 298 6" stroke="url(#underline-grad)" strokeWidth="2.5" strokeLinecap="round"/>
            <defs>
              <linearGradient id="underline-grad" x1="0" y1="0" x2="300" y2="0">
                <stop offset="0%" stopColor="#4f8ef7" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
          </svg>
        </span>
      </h1>

      {/* Sub-copy */}
      <p
        className="max-w-xl text-lg text-white/50 font-inter leading-relaxed mb-10 opacity-0 animate-[fadeUp_0.8s_0.6s_ease_forwards]"
      >
        Design, prototype and ship production-ready interfaces — with an AI that
        understands layout, motion, and your brand constraints.
      </p>

      {/* CTAs */}
      <div className="flex flex-col sm:flex-row gap-3 opacity-0 animate-[fadeUp_0.8s_0.8s_ease_forwards]">
        <a
          href="#"
          className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl text-sm font-bold font-sora text-white"
          style={{ background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)' }}
        >
          Start building free
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
          </svg>
        </a>
        <a
          href="#"
          className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl text-sm font-semibold font-sora text-white/80 border border-white/[0.12] hover:border-white/25 hover:bg-white/[0.04] transition-all duration-200"
        >
          <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
          Watch demo
        </a>
      </div>

      {/* Trusted-by strip */}
      <p className="mt-12 text-xs text-white/25 font-inter tracking-widest uppercase opacity-0 animate-[fadeUp_0.8s_1.0s_ease_forwards]">
        Trusted by teams at
      </p>
      <div className="mt-4 flex items-center gap-8 opacity-0 animate-[fadeUp_0.8s_1.1s_ease_forwards]">
        {['Vercel', 'Linear', 'Notion', 'Figma', 'Stripe'].map(brand => (
          <span key={brand} className="text-sm font-bold font-sora text-white/20 hover:text-white/40 transition-colors cursor-default">
            {brand}
          </span>
        ))}
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-0 animate-[fadeUp_0.8s_1.4s_ease_forwards]">
        <span className="text-xs text-white/25 font-inter tracking-widest uppercase">Scroll to explore</span>
        <div className="w-5 h-8 rounded-full border border-white/20 flex items-start justify-center p-1.5">
          <div className="w-1 h-1.5 bg-white/40 rounded-full animate-bounce" />
        </div>
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  TRANSITION QUOTE  (Phase 2 – scroll 40-60%, astronaut zooms in)
// ─────────────────────────────────────────────────────────────────────────────
function TransitionSection() {
  return (
    <section
      className="relative h-screen flex items-center justify-start px-8 md:px-20"
      style={{ zIndex: 10 }}
    >
      <div className="max-w-lg">
        <Badge color="violet">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
          The AI Layer
        </Badge>
        <h2
          className="mt-5 font-sora font-black text-white leading-tight"
          style={{ fontSize: 'clamp(2.5rem, 5vw, 4.5rem)' }}
        >
          Design faster than{' '}
          <span
            style={{
              background: 'linear-gradient(135deg, #8b5cf6, #22d3ee)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            you think
          </span>
        </h2>
        <p className="mt-5 text-white/50 font-inter text-lg leading-relaxed">
          Our AI doesn't just generate — it reasons about structure, semantics,
          and visual hierarchy to produce interfaces that actually make sense.
        </p>

        {/* Stat row */}
        <div className="mt-10 flex gap-10">
          <StatPill value="10×" label="faster iteration" />
          <StatPill value="98%" label="satisfaction" />
          <StatPill value="<2s" label="AI response" />
        </div>
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  FEATURES SECTION  (Phase 3 – scroll 60-100%)
// ─────────────────────────────────────────────────────────────────────────────
function FeaturesSection() {
  const features = [
    {
      icon: '⬡',
      title: 'Constraint Layout Engine',
      tag: 'Auto-Layout 3.0',
      color: 'blue',
      description:
        'Define relationships between elements using natural language. The AI maintains proportions, spacing, and alignment across every breakpoint automatically.',
      delay: 0,
    },
    {
      icon: '◈',
      title: 'Keyframe Intelligence',
      tag: 'Motion AI',
      color: 'violet',
      description:
        'Describe an animation and watch it come to life. Spring physics, easing curves, and sequencing — all generated from a single sentence.',
      delay: 80,
    },
    {
      icon: '◉',
      title: 'Advanced Style Capabilities',
      tag: 'Design Tokens',
      color: 'cyan',
      description:
        'Glass morphism, noise textures, gradient meshes — every visual trend built into a single token system that adapts to your brand in real time.',
      delay: 160,
    },
    {
      icon: '⬟',
      title: 'Component Intelligence',
      tag: 'Smart Variants',
      color: 'blue',
      description:
        'AI learns your component patterns and auto-generates variants, documentation, and even unit tests — all synced to your design system.',
      delay: 240,
    },
    {
      icon: '⬠',
      title: 'Collaborative Editing',
      tag: 'Real-time Sync',
      color: 'violet',
      description:
        'Multi-cursor editing with presence awareness. Comments, branching, and version history woven directly into the design canvas.',
      delay: 320,
    },
    {
      icon: '✦',
      title: 'Code Export Engine',
      tag: 'Production Ready',
      color: 'cyan',
      description:
        'Ship React, Vue, or Svelte components with Tailwind, CSS Modules, or Styled Components — pixel-perfect from design to production.',
      delay: 400,
    },
  ]

  return (
    <section
      className="relative min-h-screen py-32 px-6 md:px-12"
      style={{ zIndex: 10 }}
    >
      {/* Section header */}
      <div className="text-center mb-20">
        <Badge color="blue">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
          Features
        </Badge>
        <h2
          className="mt-5 font-sora font-black text-white leading-tight"
          style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)' }}
        >
          Everything you need to{' '}
          <br />
          <span
            style={{
              background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            ship great products
          </span>
        </h2>
        <p className="mt-5 max-w-xl mx-auto text-white/45 font-inter text-lg leading-relaxed">
          A unified platform that covers every phase of the design-to-development workflow.
        </p>
      </div>

      {/* Cards grid */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {features.map(f => (
          <FeatureCard key={f.title} {...f} />
        ))}
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  TESTIMONIALS
// ─────────────────────────────────────────────────────────────────────────────
function TestimonialsSection() {
  const testimonials = [
    {
      text: 'We replaced our entire design review cycle with Janani. What used to take two weeks now ships in two hours.',
      name: 'Aria Chen',
      role: 'Head of Product, Vercel',
      avatar: 'AC',
    },
    {
      text: 'The constraint layout system finally made responsive design feel intuitive. Our design-to-dev handoff is zero friction.',
      name: 'Marcus Webb',
      role: 'Design Eng, Linear',
      avatar: 'MW',
    },
    {
      text: 'The AI understands our brand tokens better than most junior designers. It\'s like having a senior design partner.',
      name: 'Sofia Reyes',
      role: 'Creative Director, Notion',
      avatar: 'SR',
    },
    {
      text: 'Shipping 10× faster isn\'t an exaggeration. Our team went from 3 iterations a week to 3 a day.',
      name: 'Dmitri Volkov',
      role: 'CTO, Loom',
      avatar: 'DV',
    },
  ]

  return (
    <section className="relative py-24 overflow-hidden" style={{ zIndex: 10 }}>
      {/* Header */}
      <div className="text-center mb-14 px-6">
        <Badge color="violet">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
          Testimonials
        </Badge>
        <h2
          className="mt-5 font-sora font-black text-white"
          style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
        >
          Loved by design teams
        </h2>
      </div>

      {/* Marquee row */}
      <div className="flex gap-5 w-max animate-[marquee_30s_linear_infinite]">
        {[...testimonials, ...testimonials].map((t, i) => (
          <TestimonialCard key={i} {...t} />
        ))}
      </div>

      {/* Edge fades */}
      <div className="absolute top-0 left-0 h-full w-32 bg-gradient-to-r from-[#020208] to-transparent pointer-events-none z-10" />
      <div className="absolute top-0 right-0 h-full w-32 bg-gradient-to-l from-[#020208] to-transparent pointer-events-none z-10" />
    </section>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  CTA SECTION
// ─────────────────────────────────────────────────────────────────────────────
function CTASection() {
  return (
    <section className="relative py-32 px-6 text-center" style={{ zIndex: 10 }}>
      {/* Glow orb */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse, rgba(79,142,247,0.12) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }}
      />

      <div className="relative max-w-2xl mx-auto">
        <Badge color="cyan">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
          Get started today
        </Badge>

        <h2
          className="mt-6 font-sora font-black text-white leading-tight"
          style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)' }}
        >
          Ready to design at{' '}
          <span
            style={{
              background: 'linear-gradient(135deg, #22d3ee, #8b5cf6)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            the speed of thought?
          </span>
        </h2>

        <p className="mt-5 text-white/50 font-inter text-lg leading-relaxed">
          Join 50,000+ designers and engineers building the future of product design.
          No credit card required.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href="#"
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl text-base font-bold font-sora text-white"
            style={{ background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)' }}
          >
            Start for free
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </a>
          <a
            href="#"
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl text-base font-semibold font-sora text-white/70 border border-white/10 hover:border-white/20 hover:bg-white/[0.04] transition-all"
          >
            View pricing
          </a>
        </div>

        {/* Social proof numbers */}
        <div className="mt-16 grid grid-cols-3 gap-6">
          <StatPill value="50K+" label="active users" />
          <StatPill value="2M+" label="designs shipped" />
          <StatPill value="4.9★" label="app store rating" />
        </div>
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  FOOTER
// ─────────────────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="relative border-t border-white/[0.06] py-12 px-6 md:px-12" style={{ zIndex: 10 }}>
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start justify-between gap-8">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="font-black text-white font-sora">Janani</span>
          </div>
          <p className="text-sm text-white/35 font-inter max-w-xs">
            AI-powered design platform for the next generation of product teams.
          </p>
        </div>

        {/* Link groups */}
        {[
          { heading: 'Product', links: ['Features', 'Templates', 'Pricing', 'Changelog'] },
          { heading: 'Company', links: ['About', 'Blog', 'Careers', 'Press'] },
          { heading: 'Legal', links: ['Privacy', 'Terms', 'Security', 'Cookies'] },
        ].map(group => (
          <div key={group.heading}>
            <p className="text-xs font-semibold font-sora text-white/40 uppercase tracking-widest mb-4">
              {group.heading}
            </p>
            <ul className="space-y-2.5">
              {group.links.map(link => (
                <li key={link}>
                  <a href="#" className="text-sm text-white/40 hover:text-white/80 font-inter transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="max-w-6xl mx-auto mt-12 pt-6 border-t border-white/[0.05] flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-xs text-white/25 font-inter">
          © 2026 Janani Inc. All rights reserved.
        </p>
        <p className="text-xs text-white/20 font-inter">
          Built with ♥ using Three.js, React & GSAP
        </p>
      </div>
    </footer>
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
        @keyframes marquee-reverse {
          from { transform: translateX(-50%); }
          to   { transform: translateX(0); }
        }
      `}</style>

      {/* The overlay stack sits above the Canvas (z-index 10+) */}
      <div className="relative" style={{ zIndex: 10 }}>
        <Navbar scrolled={scrolled} />
        <HeroSection />
        <TransitionSection />
        <FeaturesSection />
        <TestimonialsSection />
        <CTASection />
        <Footer />
      </div>
    </>
  )
}
