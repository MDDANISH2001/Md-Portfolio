import { NextStop } from '../components/routing/NextStop'
import { pages } from '../data/portfolio'
import { usePageMeta } from '../hooks/usePageMeta'
import { Experience } from '../sections/Experience'

export function JourneyPage() {
  const page = pages.find((p) => p.id === 'journey')!
  usePageMeta(page.title, 'Experience at Tagglabs, the ET Panache × EVENTFAQS “35 Under 35” recognition, and a B.Tech in CSE.')
  return (
    <>
      <Experience />
      <NextStop from="journey" />
    </>
  )
}
