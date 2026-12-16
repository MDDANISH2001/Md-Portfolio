import { motion, useInView } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { ProjectVisual as Kind } from '../data/portfolio'

const HEX = '0123456789abcdef'
const rand = (n: number) => Array.from({ length: n }, () => HEX[(Math.random() * 16) | 0]).join('')

/** Ciphertext that keeps re-encrypting, with one line decrypting to plaintext. */
function Cipher({ active }: { active: boolean }) {
  const target = 'hey, only you can read this'
  const [rows, setRows] = useState(() => Array.from({ length: 5 }, () => rand(30)))
  const [plain, setPlain] = useState(() => rand(target.length))

  useEffect(() => {
    if (!active) return
    let reveal = 0
    const id = setInterval(() => {
      reveal = reveal >= target.length + 14 ? 0 : reveal + 1
      setRows((r) => r.map(() => rand(30)))
      setPlain(
        target
          .split('')
          .map((ch, i) => (i < reveal ? ch : HEX[(Math.random() * 16) | 0]))
          .join(''),
      )
    }, 90)
    return () => clearInterval(id)
  }, [active])

  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-1.5 px-6 font-mono text-[11px] sm:text-xs">
      {rows.map((r, i) =>
        i === 2 ? (
          <div key={i} className="flex items-center gap-2">
            <span className="text-emerald-300">🔓</span>
            <span className="truncate text-emerald-200">{plain}</span>
          </div>
        ) : (
          <div key={i} className="truncate text-slate-600">
            {r}
          </div>
        ),
      )}
    </div>
  )
}

/** People (nodes) connecting into a study group. */
function Graph() {
  const nodes = [
    [50, 50],
    [20, 25],
    [80, 22],
    [15, 72],
    [84, 74],
    [50, 12],
    [50, 88],
  ]
  const edges = [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [1, 5],
    [2, 5],
    [3, 6],
    [4, 6],
    [1, 3],
    [2, 4],
  ]
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 m-auto h-[85%] w-[85%]">
      {edges.map(([a, b], i) => (
        <motion.line
          key={i}
          x1={nodes[a][0]}
          y1={nodes[a][1]}
          x2={nodes[b][0]}
          y2={nodes[b][1]}
          stroke="rgba(96,165,250,0.5)"
          strokeWidth="0.4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: [0, 1, 1, 0] }}
          transition={{ duration: 4, times: [0, 0.4, 0.8, 1], repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
      {nodes.map(([x, y], i) => (
        <motion.circle
          key={i}
          cx={x}
          cy={y}
          r={i === 0 ? 4 : 2.6}
          fill={i === 0 ? '#67e8f9' : '#1e293b'}
          stroke={i === 0 ? '#67e8f9' : '#60a5fa'}
          strokeWidth="0.6"
          animate={{ scale: [1, 1.25, 1] }}
          transition={{ duration: 2, repeat: Infinity, delay: i * 0.25 }}
          style={{ transformOrigin: `${x}px ${y}px` }}
        />
      ))}
    </svg>
  )
}

/** A wireframe globe with spinning meridians. */
function Globe() {
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 m-auto h-[80%] w-[80%]">
      <circle cx="50" cy="50" r="34" fill="none" stroke="rgba(103,232,249,0.6)" strokeWidth="0.5" />
      {[-20, 0, 20].map((y) => (
        <ellipse
          key={y}
          cx="50"
          cy={50 + y}
          rx={Math.sqrt(34 * 34 - y * y)}
          ry={3}
          fill="none"
          stroke="rgba(103,232,249,0.25)"
          strokeWidth="0.4"
        />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <motion.ellipse
          key={i}
          cx="50"
          cy="50"
          ry="34"
          fill="none"
          stroke="rgba(167,139,250,0.55)"
          strokeWidth="0.45"
          animate={{ rx: [34, 0, 34] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear', delay: -i * 1.5 }}
        />
      ))}
      <motion.circle
        r="1.6"
        fill="#67e8f9"
        animate={{ cx: [24, 76, 24], cy: [38, 60, 38] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      />
    </svg>
  )
}

/** Atom with three electron orbits — a nod to the Three.js atom model. */
function Atom() {
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 m-auto h-[85%] w-[85%]">
      <circle cx="50" cy="50" r="5" fill="#f472b6" />
      <circle cx="50" cy="50" r="9" fill="rgba(244,114,182,0.15)" />
      {[0, 60, 120].map((rot, i) => (
        <g key={rot} transform={`rotate(${rot} 50 50)`}>
          <ellipse cx="50" cy="50" rx="38" ry="13" fill="none" stroke="rgba(167,139,250,0.45)" strokeWidth="0.5" />
          <motion.circle
            r="2"
            fill="#67e8f9"
            animate={{
              cx: [88, 50, 12, 50, 88],
              cy: [50, 63, 50, 37, 50],
            }}
            transition={{ duration: 3 + i, repeat: Infinity, ease: 'linear' }}
          />
        </g>
      ))}
    </svg>
  )
}

const BOOT = [
  '[ 0.000] linows: boot protocol ok',
  '[ 0.012] mm: paging enabled (4-level)',
  '[ 0.031] sched: isolation domains up',
  '[ 0.047] sec: capability table sealed',
  '[ 0.052] adr-0001: kernel track — open',
]

/** Kernel boot log typing out. */
function Kernel({ active }: { active: boolean }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!active) return
    const id = setInterval(() => setN((v) => (v >= BOOT.length + 3 ? 0 : v + 1)), 650)
    return () => clearInterval(id)
  }, [active])
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-1 px-6 font-mono text-[10px] text-emerald-300/90 sm:text-[11px]">
      {BOOT.slice(0, n).map((l) => (
        <motion.div key={l} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="truncate">
          {l}
        </motion.div>
      ))}
      <motion.span
        className="mt-0.5 inline-block h-3 w-1.5 bg-emerald-300"
        animate={{ opacity: [1, 0, 1] }}
        transition={{ duration: 1, repeat: Infinity }}
      />
    </div>
  )
}

export function ProjectVisual({ kind, className = 'h-44 sm:h-48' }: { kind: Kind; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: '50px' })
  return (
    <div
      ref={ref}
      aria-hidden
      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.18),transparent_70%)] bg-space-950/70 ${className}`}
    >
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:20px_20px]" />
      {kind === 'cipher' && <Cipher active={inView} />}
      {kind === 'graph' && <Graph />}
      {kind === 'globe' && <Globe />}
      {kind === 'atom' && <Atom />}
      {kind === 'kernel' && <Kernel active={inView} />}
    </div>
  )
}
