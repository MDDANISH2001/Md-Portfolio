import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { CLOSE_FX, FX_LABELS, OPEN_FX, PAIRED_CLOSE, menuFxFromEnv } from '../../config/menuFx'
import { cn } from '../../lib/utils'
import { useUIStore } from '../../store/useUIStore'

/**
 * Development only: try every open/close combination live without editing .env.
 * When you like one, copy the two lines it shows into .env.
 */
export function FxPicker() {
  const [expanded, setExpanded] = useState(false)
  const { openFx, closeFx, setMenuFx, menuOpen, setMenuOpen } = useUIStore()
  const envLines = `VITE_MENU_ANIMATION=${openFx}\nVITE_MENU_CLOSE_ANIMATION=${closeFx}`
  const changed = openFx !== menuFxFromEnv.open || closeFx !== menuFxFromEnv.close

  const replay = () => {
    if (menuOpen) {
      setMenuOpen(false)
      setTimeout(() => setMenuOpen(true), 1300)
    } else setMenuOpen(true)
  }

  return (
    <div className="fixed bottom-4 left-4 z-[70] font-mono text-[11px]">
      <AnimatePresence initial={false} mode="wait">
        {expanded ? (
          <motion.div
            key="panel"
            className="w-72 rounded-2xl border border-white/15 bg-space-950/90 p-4 text-slate-300 shadow-2xl backdrop-blur-xl"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="tracking-[0.2em] text-aqua-300 uppercase">Menu FX · dev</span>
              <button type="button" onClick={() => setExpanded(false)} className="text-slate-500 hover:text-white" aria-label="Hide picker">
                ✕
              </button>
            </div>

            <p className="mb-1.5 text-slate-500">Open</p>
            <div className="mb-3 grid grid-cols-2 gap-1.5">
              {OPEN_FX.map((fx) => (
                <button
                  key={fx}
                  type="button"
                  onClick={() => setMenuFx({ open: fx, close: PAIRED_CLOSE[fx] })}
                  className={cn(
                    'rounded-lg border px-2 py-1.5 text-left transition-colors',
                    openFx === fx ? 'border-aqua-300 bg-aqua-300/15 text-white' : 'border-white/10 hover:border-white/30',
                  )}
                >
                  {FX_LABELS[fx]}
                </button>
              ))}
            </div>

            <p className="mb-1.5 text-slate-500">Close</p>
            <div className="mb-4 grid grid-cols-2 gap-1.5">
              {CLOSE_FX.map((fx) => (
                <button
                  key={fx}
                  type="button"
                  onClick={() => setMenuFx({ close: fx })}
                  className={cn(
                    'rounded-lg border px-2 py-1.5 text-left transition-colors',
                    closeFx === fx ? 'border-nebula-400 bg-nebula-400/15 text-white' : 'border-white/10 hover:border-white/30',
                  )}
                >
                  {FX_LABELS[fx]}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={replay}
              className="mb-3 w-full rounded-lg bg-gradient-to-r from-aqua-400 to-nova-500 py-2 font-semibold text-white"
            >
              {menuOpen ? 'Close & reopen' : 'Open menu'}
            </button>

            <pre className="overflow-x-auto rounded-lg bg-white/[0.04] p-2.5 text-[10px] leading-relaxed text-slate-400">{envLines}</pre>
            <p className="mt-2 text-[10px] leading-snug text-slate-500">
              {changed ? 'Not saved — paste these lines into .env to keep them.' : 'Matches your .env.'} Hidden in production.
            </p>
          </motion.div>
        ) : (
          <motion.button
            key="chip"
            type="button"
            onClick={() => setExpanded(true)}
            className="rounded-full border border-white/15 bg-space-950/80 px-3 py-2 text-slate-300 backdrop-blur-md hover:border-aqua-300/60 hover:text-aqua-300"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
          >
            ✦ Menu FX: {FX_LABELS[openFx]} / {FX_LABELS[closeFx]}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
