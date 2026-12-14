import { pageMetadata } from '@/lib/seo'

// The page is a client component, so it cannot export metadata itself.
export const metadata = pageMetadata({
  title: 'Destinations',
  description: 'Beaches, forts, temples and hidden gems along the Kokan coast — browse places to visit by category.',
  path: '/destinations',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
