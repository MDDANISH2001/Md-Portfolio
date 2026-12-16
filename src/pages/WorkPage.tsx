import { NextStop } from '../components/routing/NextStop'
import { pages } from '../data/portfolio'
import { usePageMeta } from '../hooks/usePageMeta'
import { Projects } from '../sections/Projects'

export function WorkPage() {
  const page = pages.find((p) => p.id === 'work')!
  usePageMeta(page.title, 'Case studies by MD Danish: a LiDAR multi-touch wall, real-time chat and marketplace platforms, a 3D periodic table and a security-first OS.')
  return (
    <>
      <Projects />
      <NextStop from="work" />
    </>
  )
}
