import { pageMetadata } from '@/lib/seo'

// The page is a client component, so it cannot export metadata itself.
export const metadata = pageMetadata({
  title: 'Bus routes',
  description: 'Find bus routes connecting towns, beaches and forts along the Kokan coast.',
  path: '/bus-routes',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
