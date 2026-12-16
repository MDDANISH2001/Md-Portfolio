import { AnimatePresence, MotionConfig } from 'motion/react'
import { useCallback, useState } from 'react'
import { BrowserRouter } from 'react-router'
import { CosmicBackground } from './components/background/CosmicBackground'
import { FxPicker } from './components/nav/FxPicker'
import { OrbitNav } from './components/nav/OrbitNav'
import { Preloader } from './components/Preloader'
import { AnimatedRoutes } from './components/routing/AnimatedRoutes'
import { CursorGlow } from './components/ui/CursorGlow'

const showFxPicker = import.meta.env.DEV && import.meta.env.VITE_MENU_FX_PICKER !== 'false'

export default function App() {
  const [loaded, setLoaded] = useState(false)
  const done = useCallback(() => setLoaded(true), [])

  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <CosmicBackground />
        <CursorGlow />
        <AnimatePresence>{!loaded && <Preloader key="preloader" onDone={done} />}</AnimatePresence>
        {loaded && (
          <>
            <OrbitNav />
            <AnimatedRoutes />
            {showFxPicker && <FxPicker />}
          </>
        )}
      </MotionConfig>
    </BrowserRouter>
  )
}
