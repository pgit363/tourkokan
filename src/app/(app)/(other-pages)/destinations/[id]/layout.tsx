import { pageMetadata } from '@/lib/seo'

// One prerendered page answers every address here, so it names none: a
// canonical (or the list page's, inherited) would point them all at one URL.
export const metadata = pageMetadata({
  title: 'Place to visit',
  description: 'A place to visit on the Kokan coast — photos, details and what is nearby, on Tourkokan.',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
