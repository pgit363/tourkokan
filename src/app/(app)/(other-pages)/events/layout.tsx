import { pageMetadata } from '@/lib/seo'

// The page is a client component, so it cannot export metadata itself.
export const metadata = pageMetadata({
  title: 'Events in Kokan',
  description: 'Festivals, cultural events and local happenings across the Kokan coast.',
  path: '/events',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
