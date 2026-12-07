import { pageMetadata } from '@/lib/seo'

// One prerendered page answers every address here, so it names none: a
// canonical (or the list page's, inherited) would point them all at one URL.
export const metadata = pageMetadata({
  title: 'Event',
  description: 'An event on the Kokan coast — when and where it happens, on Tourkokan.',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
