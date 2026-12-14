import { pageMetadata } from '@/lib/seo'

// The page is a client component, so it cannot export metadata itself.
export const metadata = pageMetadata({
  title: 'Photo gallery',
  description: 'Photos from across the Kokan coast.',
  path: '/gallery',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
