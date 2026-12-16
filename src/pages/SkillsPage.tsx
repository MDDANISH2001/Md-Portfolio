import { NextStop } from '../components/routing/NextStop'
import { pages } from '../data/portfolio'
import { usePageMeta } from '../hooks/usePageMeta'
import { Skills } from '../sections/Skills'

export function SkillsPage() {
  const page = pages.find((p) => p.id === 'skills')!
  usePageMeta(page.title, 'The toolkit — React, TypeScript, Three.js, GLSL, Node.js, real-time systems, security and cloud.')
  return (
    <>
      <Skills />
      <NextStop from="skills" />
    </>
  )
}
