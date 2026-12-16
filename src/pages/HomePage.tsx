import { Destinations } from '../components/Destinations'
import { Footer } from '../components/routing/NextStop'
import { Marquee } from '../components/ui/Marquee'
import { pages } from '../data/portfolio'
import { usePageMeta } from '../hooks/usePageMeta'
import { Hero } from '../sections/Hero'

const ribbon = ['React', 'TypeScript', 'Three.js', 'Node.js', 'WebGL', 'Real-time', 'LiDAR', 'GLSL', 'MongoDB', 'AWS']

export function HomePage() {
  usePageMeta(
    pages[0].title,
    'MD Danish — full-stack engineer building real-time, interactive systems: LiDAR touch walls, WebGL experiences and production web platforms.',
  )
  return (
    <>
      <Hero />
      <Marquee items={ribbon} />
      <Destinations />
      <div className="px-5 pb-10 sm:px-8 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <Footer />
        </div>
      </div>
    </>
  )
}
