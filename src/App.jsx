/**
 * App.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Root component that wires together:
 *   • Lenis  – smooth-scroll driver (replaces native scroll events)
 *   • GSAP ScrollTrigger – reads Lenis scroll position and drives scrollState
 *   • Mouse tracker – normalized -1..1 pointer position for parallax
 *   • Experience  – fixed Three.js Canvas (background)
 *   • Overlay     – scrollable HTML content (foreground)
 *
 * Scroll-Phase Map
 * ────────────────
 *  0.00 → 0.40   Phase 0 – Hero: astronaut floats, camera at z=8
 *  0.40 → 0.65   Phase 1 – Transition: astronaut zooms toward camera
 *  0.65 → 1.00   Phase 2 – Features: scene shifts left, cards enter right
 *
 * The GSAP timeline is purely a position driver; all the actual 3D animation
 * logic lives in Experience.jsx reading `scrollState.progress`.
 */

import { useEffect, useRef, useCallback } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

import Experience, { scrollState } from './components/Experience'
import Overlay from './components/Overlay'

// Register GSAP plugin
gsap.registerPlugin(ScrollTrigger)

export default function App() {
  // Normalized mouse position ref (shared with Experience via prop)
  const mousePos = useRef({ x: 0, y: 0 })
  const lenisRef = useRef(null)

  // ── Mouse tracker ──────────────────────────────────────────────────────────
  const handleMouseMove = useCallback((e) => {
    mousePos.current.x = (e.clientX / window.innerWidth  - 0.5) * 2
    mousePos.current.y = (e.clientY / window.innerHeight - 0.5) * 2
  }, [])

  // ── Lenis + GSAP ScrollTrigger setup ──────────────────────────────────────
  useEffect(() => {
    // 1. Init Lenis smooth scroll
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    })
    lenisRef.current = lenis

    // 2. Bridge Lenis → GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add((time) => lenis.raf(time * 1000))
    gsap.ticker.lagSmoothing(0)

    // 3. Master GSAP timeline driven by scroll
    //    The proxy element ensures ScrollTrigger uses Lenis' virtual scroll
    ScrollTrigger.scrollerProxy(document.documentElement, {
      scrollTop(value) {
        if (arguments.length) {
          lenis.scrollTo(value, { immediate: true })
        }
        return lenis.animatedScroll
      },
      getBoundingClientRect() {
        return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight }
      },
    })

    // 4. ScrollTrigger: update scrollState.progress on every scroll tick
    const trigger = ScrollTrigger.create({
      start: 'top top',
      end:   'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        scrollState.progress = self.progress

        // Phase classification
        if (self.progress < 0.4)       scrollState.phase = 0
        else if (self.progress < 0.65) scrollState.phase = 1
        else                           scrollState.phase = 2
      },
    })

    // 5. Mouse parallax listener
    window.addEventListener('mousemove', handleMouseMove, { passive: true })

    // 6. Refresh ScrollTrigger after layout
    ScrollTrigger.refresh()

    return () => {
      trigger.kill()
      lenis.destroy()
      ScrollTrigger.clearScrollMemory()
      window.removeEventListener('mousemove', handleMouseMove)
      gsap.ticker.remove((time) => lenis.raf(time * 1000))
    }
  }, [handleMouseMove])

  return (
    <div className="noise">
      {/* ── Fixed 3D background ───────────────────────────────────────────── */}
      <Experience mousePos={mousePos} />

      {/* ── Scrollable HTML overlay ──────────────────────────────────────── */}
      {/*
        This wrapper is the actual scrollable container. Its height defines
        the total scroll distance. Each 100vh section maps to a scroll phase.
        Total: ~500vh so each phase has ≈165vh of breathing room.
      */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          /* The page height drives all GSAP ScrollTrigger progress */
          minHeight: '500vh',
        }}
      >
        <Overlay />
      </div>
    </div>
  )
}
