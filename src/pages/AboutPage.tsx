import { NextStop } from '../components/routing/NextStop'
import { pages } from '../data/portfolio'
import { usePageMeta } from '../hooks/usePageMeta'
import { About } from '../sections/About'

export function AboutPage() {
  const page = pages.find((p) => p.id === 'about')!
  usePageMeta(page.title, 'Who I am, how I work, and four lenses on what I do — full-stack, frontend, backend and creative technology.')
  return (
    <>
      <About />
      <NextStop from="about" />
    </>
  )
}
