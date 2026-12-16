import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react'
import { useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { pageForPath, pages, profile, roles } from '../../data/portfolio'
import { useViewport } from '../../hooks/useMediaQuery'
import { cn } from '../../lib/utils'
import { useUIStore } from '../../store/useUIStore'
import { ChevronLeft, ChevronRight, DownloadIcon, GithubIcon, LinkedinIcon, MailIcon } from '../ui/Icons'
import { mainRadius, sideRadius } from './orbitGeometry'
import { OrbitPanel, type OrbitItem, type OrbitSatellite } from './OrbitPanel'

export function OrbitNav() {
  const { menuOpen, roleOrbitOpen, activeRole, openFx, closeFx, toggleMenu, setMenuOpen, setRoleOrbitOpen, setActiveRole } =
    useUIStore()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const activePage = pageForPath(pathname)
  const [vw, vh] = useViewport()
  const R = mainRadius(vw, vh)
  const R2 = sideRadius(vw, R)
  const twoOrbits = R2 > 0
  const showRolesInPlace = roleOrbitOpen && !twoOrbits

  // Escape closes the innermost layer; lock page scroll while open
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const s = useUIStore.getState()
      if (s.roleOrbitOpen) s.setRoleOrbitOpen(false)
      else if (s.menuOpen) s.setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? 'hidden' : ''
  }, [menuOpen])

  // close the menu on any route change (browser back/forward included)
  useEffect(() => {
    useUIStore.getState().setMenuOpen(false)
  }, [pathname])

  const go = (path: string) => {
    setMenuOpen(false)
    if (path === pathname) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    // let the orbit start collapsing before the warp begins
    setTimeout(() => navigate(path), 160)
  }

  const pickRole = (id: (typeof roles)[number]['id']) => {
    setActiveRole(id)
    go('/about')
  }

  const rolesPill = (
    <motion.button
      type="button"
      onClick={() => setRoleOrbitOpen(!roleOrbitOpen)}
      aria-expanded={roleOrbitOpen}
      aria-controls={twoOrbits ? 'role-orbit' : undefined}
      className={cn(
        'flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-wider whitespace-nowrap uppercase transition-colors',
        roleOrbitOpen
          ? 'border-aqua-300 bg-aqua-300 text-space-950'
          : 'border-white/30 text-white/80 hover:border-aqua-300 hover:text-aqua-300',
      )}
      whileTap={{ scale: 0.92 }}
    >
      {roleOrbitOpen && twoOrbits ? <ChevronLeft size={12} /> : null}
      4 roles
      {!(roleOrbitOpen && twoOrbits) && <ChevronRight size={12} />}
    </motion.button>
  )

  const navItems: OrbitItem[] = pages.map((p, i) => ({
    key: p.id,
    label: p.label,
    index: String(i + 1).padStart(2, '0'),
    active: activePage?.id === p.id,
    onSelect: () => go(p.path),
    extra: p.id === 'about' ? rolesPill : undefined,
  }))

  const roleItems: OrbitItem[] = roles.map((r) => ({
    key: r.id,
    label: twoOrbits ? r.label : r.short,
    active: activeRole === r.id,
    onSelect: () => pickRole(r.id),
  }))

  const inPlaceItems: OrbitItem[] = [
    { key: 'back', label: '← Back', muted: true, onSelect: () => setRoleOrbitOpen(false) },
    ...roleItems,
  ]

  // socials sit on the outer edge of the main orbit
  const socials = [
    { href: profile.github, label: 'GitHub', icon: GithubIcon, external: true },
    { href: profile.linkedin, label: 'LinkedIn', icon: LinkedinIcon, external: true },
    { href: `mailto:${profile.email}`, label: 'Email', icon: MailIcon, external: false },
    { href: profile.resume, label: 'Résumé', icon: DownloadIcon, external: true },
  ]
  const socialSatellites: OrbitSatellite[] = socials.map((s, i) => ({
    key: s.label,
    angle: 60 + (24 * i) / (socials.length - 1),
    distance: 0.86,
    node: (
      <motion.a
        href={s.href}
        target={s.external ? '_blank' : undefined}
        rel={s.external ? 'noreferrer' : undefined}
        download={s.label === 'Résumé' ? 'MD-Danish-Resume.pdf' : undefined}
        aria-label={s.label}
        title={s.label}
        className="grid size-10 place-items-center rounded-full border border-white/20 bg-white/5 text-white/80 backdrop-blur transition-colors hover:border-aqua-300 hover:text-aqua-300"
        whileHover={{ scale: 1.15, rotate: -8 }}
        whileTap={{ scale: 0.9 }}
      >
        <s.icon size={17} />
      </motion.a>
    ),
  }))

  const current = activePage ? pages.indexOf(activePage) : -1

  return (
    <>
      {/* soft fade so fixed header items never collide with scrolling text */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 z-30 h-24 bg-gradient-to-b from-space-950/90 via-space-950/50 to-transparent sm:h-28"
      />

      {/* Logo */}
      <MotionLink
        to="/"
        onClick={(e) => {
          e.preventDefault()
          go('/')
        }}
        className="fixed top-4 left-4 z-40 flex items-center gap-3 sm:top-6 sm:left-6"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: roleOrbitOpen && twoOrbits ? 0 : 1, y: 0 }}
        transition={{ delay: 0.2 }}
        aria-label="MD Danish — home"
      >
        <span className="relative grid size-11 place-items-center rounded-full border border-white/15 bg-space-900/60 font-display text-sm font-bold text-white backdrop-blur-md">
          MD
          <motion.span
            className="absolute inset-[-4px] rounded-full border border-dashed border-aqua-300/40"
            animate={{ rotate: 360 }}
            transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
          />
        </span>
        <span className="hidden font-mono text-xs leading-tight text-slate-400 sm:block">
          <span className="block text-white">MD Danish</span>
          Full-stack · WebGL
        </span>
      </MotionLink>

      {/* Backdrop */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-40 bg-space-950/55 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { delay: 0.2 } }}
            onClick={() => setMenuOpen(false)}
            aria-hidden
          />
        )}
      </AnimatePresence>

      <OrbitPanel
        id="main-orbit"
        label="Main"
        corner="right"
        radius={R}
        open={menuOpen}
        listKey={showRolesInPlace ? 'roles' : 'nav'}
        items={showRolesInPlace ? inPlaceItems : navItems}
        satellites={socialSatellites}
        openFx={openFx}
        closeFx={closeFx}
        sourceSelector="#menu-toggle"
      />

      {twoOrbits && (
        <OrbitPanel
          id="role-orbit"
          label="Roles"
          corner="left"
          radius={R2}
          open={menuOpen && roleOrbitOpen}
          listKey="roles"
          items={roleItems}
          heading="Pick a lens"
          openFx={openFx}
          closeFx={closeFx}
        />
      )}

      {/* Top-right controls */}
      <div className="fixed top-4 right-4 z-[60] flex items-center gap-3 sm:top-6 sm:right-6">
        <AnimatePresence>
          {!menuOpen && (
            <motion.div
              className="hidden items-center gap-3 md:flex"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <div className="overflow-hidden font-mono text-xs text-slate-400">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={activePage?.id ?? 'none'}
                    className="block"
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '-100%' }}
                    transition={{ duration: 0.3 }}
                  >
                    {current >= 0 ? (
                      <>
                        <span className="text-aqua-300">{String(current + 1).padStart(2, '0')}</span> / {pages[current].label}
                        {pathname.startsWith('/work/') && <span className="text-slate-500"> · case study</span>}
                      </>
                    ) : (
                      <span className="text-slate-500">off the map</span>
                    )}
                  </motion.span>
                </AnimatePresence>
              </div>
              <motion.a
                href={profile.resume}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-full border border-white/15 bg-space-900/60 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:border-aqua-300/60"
                whileHover={{ y: -2 }}
              >
                <motion.span animate={{ y: [0, 3, 0] }} transition={{ duration: 1.4, repeat: Infinity }}>
                  <DownloadIcon size={14} />
                </motion.span>
                Résumé
              </motion.a>
            </motion.div>
          )}
        </AnimatePresence>

        <MenuToggle open={menuOpen} onClick={toggleMenu} squish={openFx === 'liquid' || closeFx === 'liquid'} />
      </div>
    </>
  )
}

const MotionLink = motion.create(Link)

function MenuToggle({ open, onClick, squish }: { open: boolean; onClick: () => void; squish: boolean }) {
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 25 })

  return (
    <motion.button
      id="menu-toggle"
      type="button"
      onClick={onClick}
      aria-expanded={open}
      aria-controls="main-orbit"
      aria-label={open ? 'Close menu' : 'Open menu'}
      className={cn(
        'relative grid size-14 place-items-center rounded-full border backdrop-blur-md transition-colors',
        open ? 'border-white/30 bg-white/10' : 'border-white/15 bg-space-900/60 hover:border-aqua-300/50',
      )}
      // the liquid effect pours out of / drains into this button, so it wobbles like a droplet
      initial={false}
      animate={squish ? { scale: open ? [1, 1.18, 0.9, 1.04, 1] : [1, 0.86, 1.12, 1] } : undefined}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.92 }}
    >
      {/* scroll progress ring */}
      <svg className="absolute inset-0 -rotate-90" viewBox="0 0 56 56" aria-hidden>
        <motion.circle
          cx="28"
          cy="28"
          r="26"
          fill="none"
          stroke="url(#ring)"
          strokeWidth="2"
          strokeLinecap="round"
          style={{ pathLength: progress, opacity: open ? 0 : 1 }}
        />
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#67e8f9" />
            <stop offset="1" stopColor="#a78bfa" />
          </linearGradient>
        </defs>
      </svg>
      <span className="relative block h-3.5 w-5" aria-hidden>
        <motion.span
          className="absolute left-0 h-0.5 w-5 rounded-full bg-white"
          animate={open ? { top: 6, rotate: 45 } : { top: 0, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 28 }}
        />
        <motion.span
          className="absolute right-0 h-0.5 rounded-full bg-white"
          animate={open ? { top: 6, rotate: -45, width: 20 } : { top: 12, rotate: 0, width: 12 }}
          transition={{ type: 'spring', stiffness: 400, damping: 28 }}
        />
      </span>
    </motion.button>
  )
}
