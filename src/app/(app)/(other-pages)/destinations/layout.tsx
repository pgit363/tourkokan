import { pageMetadata } from '@/lib/seo'

// The page's browser part is a client component; its metadata lives here.
export const metadata = pageMetadata({
  title: 'Destinations',
  description: 'Beaches, forts, temples and villages of Sindhudurg on the Konkan coast — every place with its own page, photos and what is nearby.',
  path: '/destinations',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
