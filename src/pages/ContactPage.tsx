import { NextStop } from '../components/routing/NextStop'
import { pages } from '../data/portfolio'
import { usePageMeta } from '../hooks/usePageMeta'
import { Contact } from '../sections/Contact'

export function ContactPage() {
  const page = pages.find((p) => p.id === 'contact')!
  usePageMeta(page.title, 'Get in touch with MD Danish — open to remote roles worldwide and relocation.')
  return (
    <>
      <Contact />
      <NextStop from="contact" />
    </>
  )
}
