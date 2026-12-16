import { animate, AnimatePresence, motion, useReducedMotion, type TargetAndTransition, type Variants } from 'motion/react'
import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router'
import { useTransitionStore, warp, type Intent, type Rect } from '../../lib/transition'
import { HomePage } from '../../pages/HomePage'
import { NotFoundPage } from '../../pages/NotFoundPage'

// every page but home is its own chunk; all of them are fetched in the background
// right after the first page settles, so a warp never waits on the network
const loaders = {
  about: () => import('../../pages/AboutPage').then((m) => ({ default: m.AboutPage })),
  journey: () => import('../../pages/JourneyPage').then((m) => ({ default: m.JourneyPage })),
  work: () => import('../../pages/WorkPage').then((m) => ({ default: m.WorkPage })),
  caseStudy: () => import('../../pages/CaseStudyPage').then((m) => ({ default: m.CaseStudyPage })),
  skills: () => import('../../pages/SkillsPage').then((m) => ({ default: m.SkillsPage })),
  contact: () => import('../../pages/ContactPage').then((m) => ({ default: m.ContactPage })),
}
const AboutPage = lazy(loaders.about)
const JourneyPage = lazy(loaders.journey)
const WorkPage = lazy(loaders.work)
const CaseStudyPage = lazy(loaders.caseStudy)
const SkillsPage = lazy(loaders.skills)
const ContactPage = lazy(loaders.contact)

function preloadPages() {
  const run = () => Object.values(loaders).forEach((load) => load().catch(() => {}))
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 3000 })
  else setTimeout(run, 1500)
}

type PageCustom = { dir: 1 | -1; intent: Intent; reduce: boolean }

const ease = [0.22, 1, 0.36, 1] as const
const easeIn = [0.55, 0, 0.75, 0.2] as const

/** transform origin at the middle of what is on screen, not the middle of a long page */
const viewportOrigin = () => `${window.scrollY + window.innerHeight / 2}px`

/** a clip-path that frames exactly the clicked card; the page then grows out of it */
function clipFrom(r: Rect) {
  const right = Math.max(0, document.documentElement.clientWidth - (r.left + r.width))
  return `inset(${r.top}px ${right}px calc(100% - ${r.top + r.height}px) ${r.left}px round 28px)`
}
const CLIP_FULL = 'inset(0px 0px calc(0% - 0px) 0px round 0px)'

const pageVariants: Variants = {
  initial: ({ dir, intent, reduce }: PageCustom): TargetAndTransition => {
    if (reduce) return { opacity: 0 }
    if (intent.kind === 'zoom') return { opacity: 1, clipPath: clipFrom(intent.rect) }
    // warp: arriving forwards the page flies in from far away; going back it comes from behind you
    return { opacity: 0, scale: dir > 0 ? 0.84 : 1.14, filter: 'blur(16px)', originY: `${window.innerHeight / 2}px` }
  },
  enter: ({ intent, reduce }: PageCustom): TargetAndTransition => {
    if (reduce) return { opacity: 1, transition: { duration: 0.2 } }
    if (intent.kind === 'zoom') {
      return {
        opacity: 1,
        clipPath: CLIP_FULL,
        transition: { duration: 0.75, ease: [0.65, 0, 0.35, 1] },
        transitionEnd: { clipPath: 'none' },
      }
    }
    return {
      opacity: 1,
      scale: 1,
      filter: 'blur(0px)',
      transition: { duration: 0.75, ease },
      transitionEnd: { filter: 'none' },
    }
  },
  exit: ({ dir, intent, reduce }: PageCustom): TargetAndTransition => {
    if (reduce) return { opacity: 0, transition: { duration: 0.15 } }
    if (intent.kind === 'zoom') {
      return { opacity: 0, scale: 0.96, filter: 'blur(6px)', originY: viewportOrigin(), transition: { duration: 0.35, ease: easeIn } }
    }
    // warp: forwards, the old page rushes past the camera; backwards, it falls away
    return {
      opacity: 0,
      scale: dir > 0 ? 1.16 : 0.86,
      filter: 'blur(14px)',
      originY: viewportOrigin(),
      transition: { duration: 0.45, ease: easeIn },
    }
  },
}

/**
 * Every route lives in one AnimatePresence. Leaving a page plays its exit, the
 * starfield jumps to hyperspace, and the next page flies in. Opening a case study
 * from a card grows the page out of that card instead.
 */
export function AnimatedRoutes() {
  const location = useLocation()
  const navType = useNavigationType()
  const intent = useTransitionStore((s) => s.intent)
  const reduce = useReducedMotion() ?? false
  const custom: PageCustom = { dir: navType === 'POP' ? -1 : 1, intent, reduce }

  // scroll memory: each history entry remembers where you were, so Back returns you there
  const positions = useRef(new Map<string, number>())
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    preloadPages()
  }, [])
  useEffect(() => {
    const key = location.key
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => positions.current.set(key, window.scrollY))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [location.key])

  // hyperspace while the pages swap (skipped on first load)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (reduce) return
    const peak = useTransitionStore.getState().intent.kind === 'zoom' ? 0.35 : 1
    const controls = animate(warp, [warp.get(), peak, peak, 0], { duration: 1.6, times: [0, 0.26, 0.42, 1], ease: 'easeInOut' })
    return () => controls.stop()
  }, [location.key, reduce])

  const restore = navType === 'POP' ? location.key : null
  const getScrollTarget = () => (restore ? (positions.current.get(restore) ?? 0) : 0)

  return (
    <AnimatePresence mode="wait" initial={false} custom={custom}>
      <motion.main
        key={location.pathname}
        custom={custom}
        variants={pageVariants}
        initial="initial"
        animate="enter"
        exit="exit"
        className="relative min-h-svh"
      >
        <Suspense fallback={null}>
          <PageMount getScrollTarget={getScrollTarget} />
          <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/journey" element={<JourneyPage />} />
          <Route path="/work" element={<WorkPage />} />
          <Route path="/work/:slug" element={<CaseStudyPage />} />
          <Route path="/skills" element={<SkillsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </motion.main>
    </AnimatePresence>
  )
}

/** Runs once per page: put the scroll position in place and reset the transition intent. */
function PageMount({ getScrollTarget }: { getScrollTarget: () => number }) {
  const getTarget = useRef(getScrollTarget)
  useLayoutEffect(() => {
    window.scrollTo({ top: getTarget.current(), behavior: 'instant' })
    useTransitionStore.getState().setIntent({ kind: 'warp' })
  }, [])
  return null
}
