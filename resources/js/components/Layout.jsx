import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { FiArrowUpRight } from 'react-icons/fi'
import { nav, navHref, profile } from '../data/content'
import { Magnetic } from './ui'

const ease = [0.76, 0, 0.24, 1]

export function Preloader({ onDone }) {
  const [count, setCount] = useState(0)

  // Eased count-up driven by the clock (not random ticks) so it feels smooth at any frame rate.
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const duration = reduce ? 400 : 1800
    const start = performance.now()
    let raf
    let timer
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      setCount(Math.round((1 - Math.pow(1 - t, 3)) * 100))
      if (t < 1) raf = requestAnimationFrame(tick)
      else timer = setTimeout(onDone, 300)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
    }
  }, [onDone])

  // Keep the page from scrolling underneath while the curtain is up.
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  const words = ['Design', 'Build', 'Ship', 'Repeat']
  const [w, setW] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setW((x) => (x + 1) % words.length), 450)
    return () => clearInterval(id)
  }, [])

  const dots = Array.from({ length: 14 }, (_, i) => ({
    left: `${(i * 37 + 8) % 96}%`,
    size: 4 + ((i * 5) % 9),
    delay: (i % 7) * 0.35,
    dur: 3.5 + (i % 5) * 0.8,
  }))
  const glyph = 'font-display text-[clamp(4rem,min(26vw,34vh),16rem)] font-extrabold leading-none tracking-tight'

  return (
    <motion.div
      id="preloader"
      role="status"
      aria-label={`Loading ${count}%`}
      className="fixed inset-0 z-[90] overflow-hidden bg-ink text-paper"
      initial={{ clipPath: 'circle(150% at 50% 50%)' }}
      animate={{ clipPath: 'circle(150% at 50% 50%)' }}
      exit={{ clipPath: 'circle(0% at 50% 50%)' }}
      transition={{ duration: 1, ease }}
    >
      {/* rising particles */}
      {dots.map((d, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className={`absolute bottom-0 rounded-full bg-accent/40 ${i % 2 ? 'hidden sm:block' : ''}`}
          style={{ left: d.left, width: d.size, height: d.size }}
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: '-100vh', opacity: [0, 1, 0] }}
          transition={{ duration: d.dur, delay: d.delay, repeat: Infinity, ease: 'linear' }}
        />
      ))}

      <div className="relative flex h-full flex-col items-center justify-center">
        {/* orbiting rings */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <motion.div
            className="absolute h-[min(86vw,58vmin)] w-[min(86vw,58vmin)] rounded-full border border-paper/10"
            animate={{ rotate: 360 }}
            transition={{ duration: 14, ease: 'linear', repeat: Infinity }}
          >
            <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-accent" />
          </motion.div>
          <motion.div
            className="absolute h-[min(110vw,78vmin)] w-[min(110vw,78vmin)] rounded-full border border-dashed border-paper/10"
            animate={{ rotate: -360 }}
            transition={{ duration: 22, ease: 'linear', repeat: Infinity }}
          >
            <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-paper/60" />
          </motion.div>
        </div>

        {/* outlined wordmark that fills with accent as it loads */}
        <motion.div
          aria-hidden="true"
          className="relative"
          initial={{ scale: 0.8, opacity: 0, rotateX: 40 }}
          animate={{ scale: 1, opacity: 1, rotateX: 0 }}
          transition={{ duration: 1, ease }}
          style={{ perspective: 800 }}
        >
          <div className={glyph} style={{ WebkitTextStroke: '2px rgba(255,255,255,0.35)', color: 'transparent' }}>
            KON<span>.</span>
          </div>
          <div
            className={`${glyph} absolute inset-0 text-accent`}
            style={{ clipPath: `inset(${100 - count}% 0 0 0)` }}
          >
            KON<span className="text-paper">.</span>
          </div>
        </motion.div>

        {/* word ticker */}
        <div aria-hidden="true" className="relative mt-4 h-6 overflow-hidden text-[11px] font-semibold uppercase tracking-[0.3em] sm:mt-6 sm:text-xs sm:tracking-[0.4em] text-paper/70">
          <AnimatePresence mode="wait">
            <motion.span
              key={w}
              className="block"
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '-100%', opacity: 0 }}
              transition={{ duration: 0.25, ease }}
            >
              {words[w]}
            </motion.span>
          </AnimatePresence>
        </div>

        <motion.p
          className="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-6 max-w-[55%] truncate text-[10px] font-semibold uppercase tracking-[0.25em] text-paper/50 sm:text-[11px] sm:tracking-[0.3em] md:bottom-10 md:left-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {profile.name}
        </motion.p>
        <span
          aria-hidden="true"
          className="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-6 font-display text-xs font-bold tabular-nums text-accent sm:text-sm md:bottom-10 md:right-10"
        >
          {String(count).padStart(3, '0')}%
        </span>
      </div>
    </motion.div>
  )
}


export function Header({ home = true }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
  }, [open])

  return (
    <>
      <motion.div className="fixed inset-x-0 top-0 z-[70] h-0.5 print:hiddenorigin-left bg-accent" style={{ scaleX: progress }} />
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all print:hidden duration-500 ${
          scrolled && !open ? 'bg-ink/80 py-3 backdrop-blur-md' : 'py-6'
        }`}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 md:px-10">
          <a href={home ? '#top' : '/'} className="font-display text-xl font-extrabold tracking-tight" onClick={() => setOpen(false)}>
            KON<span className="text-accent">.</span>AKECH
          </a>

          <nav className="hidden items-center gap-6 xl:flex 2xl:gap-8">
            {nav.map((n) => (
              <a key={n.href} href={navHref(n.href, home)} className="group relative text-sm font-medium text-paper/80 hover:text-paper">
                {n.label}
                <span className="absolute -bottom-1 left-0 h-px w-0 bg-accent transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Magnetic>
              <a
                href="#contact"
                className="hidden items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-paper sm:inline-flex"
              >
                Let’s Talk <FiArrowUpRight />
              </a>
            </Magnetic>
            <button
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((o) => !o)}
              className="relative z-[80] grid size-12 place-items-center rounded-full border border-line bg-panel xl:hidden"
            >
              <span className={`absolute h-0.5 w-5 bg-paper transition-transform duration-300 ${open ? 'rotate-45' : '-translate-y-1'}`} />
              <span className={`absolute h-0.5 w-5 bg-paper transition-transform duration-300 ${open ? '-rotate-45' : 'translate-y-1'}`} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[45] flex flex-col justify-between gap-8 overflow-y-auto bg-panel px-4 pb-10 pt-28 md:px-10"
            initial={{ clipPath: 'circle(0% at 100% 0%)' }}
            animate={{ clipPath: 'circle(150% at 100% 0%)' }}
            exit={{ clipPath: 'circle(0% at 100% 0%)' }}
            transition={{ duration: 0.8, ease }}
          >
            <nav className="flex flex-col">
              {nav.map((n, i) => (
                <motion.a
                  key={n.href}
                  href={navHref(n.href, home)}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.06, duration: 0.6 }}
                  className="flex items-baseline gap-4 border-b border-line py-3 font-display text-4xl font-bold hover:text-accent sm:text-5xl"
                >
                  <span className="text-xs text-muted">0{i + 1}</span>
                  {n.label}
                </motion.a>
              ))}
            </nav>
            <div className="text-sm text-muted">
              <a href={`mailto:${profile.email}`} className="block text-paper">{profile.email}</a>
              {profile.location}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
